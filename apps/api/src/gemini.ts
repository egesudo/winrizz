// Google Gemini provider (P3-7), called over its REST API with fetch (no SDK needed).
// Request fields follow the public Gemini API description (v1beta generateContent).
import { toJSONSchema } from "zod/v4";
import { Analysis, type AnalyzeRequestParsed } from "@winrizz/shared";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import { ProviderError, type AiProvider, type ProviderResult } from "./provider";

export type GeminiConfig = {
  apiKey: string;
  /** "gemini-flash-latest" follows Google's current Flash model. */
  model: string;
  /** Only for tests: point at a fake API. */
  baseURL?: string;
};

const { $schema: _ignored, ...RESPONSE_SCHEMA } = toJSONSchema(Analysis) as Record<string, unknown>;
const TIMEOUT_MS = 60_000;
const BLOCKED = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"]);

type GeminiResponse = {
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number; cachedContentTokenCount?: number };
  modelVersion?: string;
};

export class GeminiProvider implements AiProvider {
  constructor(private config: GeminiConfig) {}

  async analyze(req: AnalyzeRequestParsed): Promise<ProviderResult> {
    const base = this.config.baseURL ?? "https://generativelanguage.googleapis.com";
    const url = `${base}/v1beta/models/${encodeURIComponent(this.config.model)}:generateContent`;
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: buildUserMessage(req) }] }],
      generationConfig: { responseMimeType: "application/json", responseJsonSchema: RESPONSE_SCHEMA, maxOutputTokens: 8192 },
      // Ask Google not to log this request (D7a: minimise where conversation text is kept).
      store: false,
    });

    let res: Response | undefined;
    // One retry for temporary server errors, like the Claude client.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": this.config.apiKey },
          body,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      } catch {
        if (attempt === 1) throw new ProviderError("provider unreachable", true);
        continue;
      }
      if (res.status < 500) break;
    }
    if (!res) throw new ProviderError("provider unreachable", true);
    if (res.status === 429) throw new ProviderError("provider rate limited", true, true);
    if (res.status === 401 || res.status === 403) throw new ProviderError("provider authentication failed", false);
    if (res.status === 400) {
      const text = await res.text();
      const keyProblem = /API key|API_KEY/i.test(text);
      throw new ProviderError(keyProblem ? "provider authentication failed" : "provider rejected request", false);
    }
    if (res.status === 404) throw new ProviderError("provider model not found", false);
    if (!res.ok) throw new ProviderError(`provider error ${res.status}`, true);

    const data = (await res.json().catch(() => ({}))) as GeminiResponse;
    const u = data.usageMetadata ?? {};
    const usage = {
      model: data.modelVersion ?? this.config.model,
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
