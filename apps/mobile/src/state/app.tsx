// App state: settings (consent, profile) and the current analysis (Analysis Orchestrator + Usage Limit Manager).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Analysis, AnalyzeRequest } from "@winrizz/shared";
import { AnalyzeError, analyze } from "@/lib/api";
import { getSettings, getUsageToday, recordUsage, setSetting, type Settings } from "@/lib/db";

export type ErrorCode = "network" | "timeout" | "rate_limited" | "busy" | "refused" | "invalid_request" | "limit" | "generic";

export type AnalysisStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; analysis: Analysis }
  | { kind: "error"; code: ErrorCode };

type Usage = { used: number; limit: number | null };

type AppContextValue = {
  settings: Settings | null;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  usage: Usage | null;
  request: AnalyzeRequest | null;
  status: AnalysisStatus;
  /** languageSwitch: the result screen's TR/EN switch (or its retry); free for an already counted conversation. */
  run: (req: AnalyzeRequest, options?: { languageSwitch?: boolean }) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

/** The same conversation and settings, ignoring the reply language (P3-17). */
function baseKey(req: AnalyzeRequest): string {
  const { replyLanguage: _ignored, ...rest } = req;
  return JSON.stringify(rest);
}

function toErrorCode(error: unknown): ErrorCode {
  if (!(error instanceof AnalyzeError)) return "generic";
  switch (error.code) {
    case "network":
    case "timeout":
    case "rate_limited":
    case "refused":
    case "invalid_request":
      return error.code;
    case "upstream_error":
      return "busy"; // the AI service is overloaded, out of quota or gave an unusable answer
    default:
      return "generic";
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [request, setRequest] = useState<AnalyzeRequest | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>({ kind: "idle" });
  const inFlight = useRef<AbortController | null>(null);
  // P3-17: switching TR/EN on a result re-asks the AI for the same conversation. That is free: only the
  // first successful analysis of a conversation uses a daily credit. Each language's answer is kept, so
  // switching back costs no AI call either (at most one extra call per language).
  const counted = useRef<{ base: string; answers: Map<string, Analysis> } | null>(null);

  useEffect(() => {
    getSettings().then(setSettings);
    getUsageToday().then(setUsage);
  }, []);

  const updateSetting = useCallback(async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    await setSetting(key, value);
    setSettings((s) => (s ? { ...s, [key]: value } : s));
  }, []);

  const run = useCallback(async (req: AnalyzeRequest, options?: { languageSwitch?: boolean }) => {
    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    setRequest(req);
    const base = baseKey(req);
    const languageSwitch = options?.languageSwitch === true && counted.current?.base === base;
    const kept = languageSwitch ? counted.current?.answers.get(req.replyLanguage ?? "auto") : undefined;
    if (kept) {
      setStatus({ kind: "done", analysis: kept });
      return;
    }
    const current = await getUsageToday();
    if (!languageSwitch && current.limit !== null && current.used >= current.limit) {
      setUsage(current);
      setStatus({ kind: "error", code: "limit" });
      return;
    }
    setStatus({ kind: "loading" });
    try {
      const analysis = await analyze(req, controller.signal);
      if (controller.signal.aborted) return;
      if (!languageSwitch) {
        await recordUsage(); // only successful new analyses count against the daily limit
        setUsage(await getUsageToday());
        counted.current = { base, answers: new Map() };
      }
      counted.current?.answers.set(req.replyLanguage ?? "auto", analysis);
      setStatus({ kind: "done", analysis });
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus({ kind: "error", code: toErrorCode(error) });
    }
  }, []);

  const value = useMemo(
    () => ({ settings, updateSetting, usage, request, status, run }),
    [settings, updateSetting, usage, request, status, run],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
