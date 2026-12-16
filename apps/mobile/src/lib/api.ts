// Backend client. The app never talks to the AI provider directly and holds no secrets.
import { Platform } from "react-native";
import { AnalyzeResponse, ApiError, type Analysis, type AnalyzeRequest } from "@winrizz/shared";

// Web (PWA) is served by the same Worker as the API, so it always calls its own origin
// (a local .env.local meant for phone testing must not leak into the web build). Native apps need the URL.
const API_URL = Platform.OS === "web" ? "" : (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787");
// The server gives Claude up to 60s plus one retry; past this the user is better off retrying.
const TIMEOUT_MS = 75_000;

export type AnalyzeErrorCode = ApiError["error"]["code"] | "network" | "timeout" | "bad_response";

export class AnalyzeError extends Error {
  constructor(readonly code: AnalyzeErrorCode) {
    super(code);
  }
}

export async function analyze(req: AnalyzeRequest, signal?: AbortSignal, timeoutMs = TIMEOUT_MS): Promise<Analysis> {
  // One controller for both the caller's cancel and our timeout (AbortSignal.any is not available everywhere).
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onCancel = () => controller.abort();
  signal?.addEventListener("abort", onCancel);

  let res: Response;
  let body: unknown;
  try {
    res = await fetch(`${API_URL}/v1/analyze`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    body = await res.json().catch(() => null);
  } catch {
    throw new AnalyzeError(timedOut ? "timeout" : "network");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onCancel);
  }
  if (timedOut) throw new AnalyzeError("timeout");
  if (!res.ok) {
    const err = ApiError.safeParse(body);
    throw new AnalyzeError(err.success ? err.data.error.code : "bad_response");
  }
  const parsed = AnalyzeResponse.safeParse(body);
  if (!parsed.success) throw new AnalyzeError("bad_response");
  return parsed.data.analysis;
}
