// Google Gemini provider (P3-7), called over its REST API with fetch (no SDK needed).
// Request fields follow the public Gemini API description (v1beta generateContent).
import { toJSONSchema } from "zod/v4";
import { Analysis, type AnalyzeRequestParsed } from "@winrizz/shared";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import { explanationsInWrongLanguage, mentionsPossibleMinor, repliesInviteOrFlirt } from "./safety";
import { ProviderError, type AiProvider, type ProviderResult, type ProviderUsage } from "./provider";

export type ThinkingLevel = "MINIMAL" | "LOW" | "MEDIUM" | "HIGH";

export type GeminiConfig = {
  apiKey: string;
  /**
   * Models to try in order (P3-8). Google's models are often busy and the free tier allows only a few
   * requests per model per day, so when one is overloaded or out of quota the next one answers instead.
   */
  models: string[];
  /** Less thinking answers much faster; LOW keeps quality for this task (P3-8). */
  thinkingLevel?: ThinkingLevel;
  /** Total time for all attempts. The app gives up at 75s, so we answer before that. */
  deadlineMs?: number;
  /** Longest wait for each model except the last, which gets whatever time is left. */
  attemptMs?: number;
  /** Only for tests: point at a fake API. */
  baseURL?: string;
};

const { $schema: _ignored, ...RESPONSE_SCHEMA } = toJSONSchema(Analysis) as Record<string, unknown>;
const DEADLINE_MS = 62_000;
/**
 * One slow model must not use up the whole deadline. On the free tier a busy Flash can sit on a
 * request for 30-60s while Flash-Lite answers in 2-7s, so a stuck model is dropped after 15s.
 */
const ATTEMPT_MS = 15_000;
/** Not worth starting another attempt with less time than this. */
const MIN_ATTEMPT_MS = 8_000;
const BLOCKED = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"]);

type GeminiResponse = {
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number; cachedContentTokenCount?: number };
  modelVersion?: string;
};

const explanations = (a: Analysis) => [a.vibe.summary, ...a.signals.map((s) => s.why), a.recommended.reason];

/** Reads GEMINI_MODEL: one model or a comma-separated list. */
export function parseModels(value: string | undefined, fallback: string[]): string[] {
  const list = (value ?? "").split(",").map((m) => m.trim()).filter(Boolean);
  return list.length ? list : fallback;
}

export class GeminiProvider implements AiProvider {
  constructor(private config: GeminiConfig) {}

  async analyze(req: AnalyzeRequestParsed): Promise<ProviderResult> {
    const models = this.config.models.length ? this.config.models : ["gemini-flash-latest"];
    // With a single model, a second try on the same model stands in for the fallback.
    const attempts = models.length === 1 ? [models[0], models[0]] : models;
    const deadline = Date.now() + (this.config.deadlineMs ?? DEADLINE_MS);
    const body = this.body(req);

    let lastError: ProviderError | undefined;
    let lastUnusable: ProviderResult | undefined;
    let wrongLanguage: ProviderResult | undefined;
    // If the text hints at a minor, the model must say in safety_note how it handled that, and no reply
    // may invite or flirt. An answer that breaks either ignored the rule, so it is never shown (P3-9).
    const minorCheck = mentionsPossibleMinor(`${req.context ?? ""}\n${req.conversation}`);
    let ignoredMinorRule: ProviderResult | undefined;
    for (const [i, model] of attempts.entries()) {
      const remaining = deadline - Date.now();
      if (remaining < MIN_ATTEMPT_MS) break;
      const last = i === attempts.length - 1;
      try {
        const result = await this.call(model, body, last ? remaining : Math.min(this.config.attemptMs ?? ATTEMPT_MS, remaining));
        // A broken answer from one model is worth one more try on the next.
        if (result.kind === "invalid_output") {
          lastUnusable = result;
          continue;
        }
        if (result.kind === "ok" && minorCheck && (!result.analysis.safety_note?.trim() || repliesInviteOrFlirt(Object.values(result.analysis.replies)))) {
          ignoredMinorRule = result;
          continue;
        }
        // Explanations in the wrong language: ask the next model once, but keep this answer in case it fails.
        if (result.kind === "ok" && !wrongLanguage && explanationsInWrongLanguage(explanations(result.analysis), req.uiLanguage)) {
          wrongLanguage = result;
          continue;
        }
        return result;
      } catch (error) {
        if (!(error instanceof ProviderError)) throw error;
        if (error.message === "provider authentication failed") throw error; // same key for every model
        lastError = error;
      }
    }
    if (wrongLanguage) return wrongLanguage;
    if (ignoredMinorRule) return { kind: "refused", usage: ignoredMinorRule.usage };
    if (lastUnusable) return lastUnusable;
    throw lastError ?? new ProviderError("provider timed out", true);
  }

  private body(req: AnalyzeRequestParsed): string {
    return JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: buildUserMessage(req) }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_SCHEMA,
        maxOutputTokens: 8192,
        thinkingConfig: { thinkingLevel: this.config.thinkingLevel ?? "LOW" },
      },
      // Ask Google not to log this request (D7a: minimise where conversation text is kept).
      store: false,
    });
  }

  private async call(model: string, body: string, timeoutMs: number): Promise<ProviderResult> {
    const base = this.config.baseURL ?? "https://generativelanguage.googleapis.com";
    const url = `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": this.config.apiKey },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "TimeoutError";
      throw new ProviderError(timedOut ? "provider timed out" : "provider unreachable", true);
    }
    // 429: this model's rate limit or daily quota. 5xx: Google is overloaded ("high demand").
    if (res.status === 429) throw new ProviderError("provider rate limited", true, true);
    if (res.status === 401 || res.status === 403) throw new ProviderError("provider authentication failed", false);
    if (res.status === 400) {
      const text = await res.text();
      if (/API key|API_KEY/i.test(text)) throw new ProviderError("provider authentication failed", false);
      throw new ProviderError("provider rejected request", false);
    }
    if (res.status === 404) throw new ProviderError("provider model not found", false);
    if (!res.ok) throw new ProviderError(`provider error ${res.status}`, true);

    const data = (await res.json().catch(() => ({}))) as GeminiResponse;
    const u = data.usageMetadata ?? {};
    const usage: ProviderUsage = {
      model: data.modelVersion ?? model,
      inputTokens: u.promptTokenCount ?? 0,
      outputTokens: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
      cacheReadTokens: u.cachedContentTokenCount ?? 0,
    };
    if (data.promptFeedback?.blockReason) return { kind: "refused", usage };
    const candidate = data.candidates?.[0];
    if (candidate?.finishReason && BLOCKED.has(candidate.finishReason)) return { kind: "refused", usage };
    if (candidate?.finishReason !== "STOP") return { kind: "invalid_output", usage };
    const text = (candidate.content?.parts ?? []).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { kind: "invalid_output", usage };
    }
    const checked = Analysis.safeParse(parsed);
    return checked.success ? { kind: "ok", analysis: checked.data, usage } : { kind: "invalid_output", usage };
  }
}
