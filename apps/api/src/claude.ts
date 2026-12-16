import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Analysis, type AnalyzeRequestParsed } from "@winrizz/shared";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import { ProviderError, type AiProvider, type ProviderResult } from "./provider";

export type ClaudeConfig = {
  apiKey: string;
  model: string;
  effort: "low" | "medium" | "high";
  /** Only for tests: point the client at a fake API. */
  baseURL?: string;
};

const format = betaZodOutputFormat(Analysis);

/** Haiku has no server-side refusal fallback; the 5.5 Opus/Sonnet models do. */
function supportsServerFallback(model: string): boolean {
  return model.startsWith("claude-opus-") || model.startsWith("claude-sonnet-");
}

export class ClaudeProvider implements AiProvider {
  private client: Anthropic;

  constructor(private config: ClaudeConfig) {
    // One retry: a mobile user should not wait through several.
    this.client = new Anthropic({ apiKey: config.apiKey, baseURL: config.baseURL, maxRetries: 1, timeout: 60_000 });
  }

  async analyze(req: AnalyzeRequestParsed): Promise<ProviderResult> {
    const { model, effort } = this.config;
    const fallback = supportsServerFallback(model);
    try {
      const response = await this.client.beta.messages.parse({
        model,
        max_tokens: 16000,
        // The system prompt is identical for every request, so it is cached (reads cost a fraction of normal input).
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: buildUserMessage(req) }],
        output_config: { effort, format },
        ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      });
      const usage = {
        model: response.model,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
        cacheReadTokens: response.usage.cache_read_input_tokens ?? 0,
      };
      if (response.stop_reason === "refusal") return { kind: "refused", usage };
      const checked = response.parsed_output ? Analysis.safeParse(response.parsed_output) : null;
      if (response.stop_reason !== "end_turn" || !checked?.success) return { kind: "invalid_output", usage };
      return { kind: "ok", analysis: checked.data, usage };
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) throw new ProviderError("provider rate limited", true, true);
      if (error instanceof Anthropic.AuthenticationError) throw new ProviderError("provider authentication failed", false);
      if (error instanceof Anthropic.APIError) throw new ProviderError(`provider error ${error.status}`, (error.status ?? 500) >= 500);
      throw new ProviderError(error instanceof Error ? error.message : "provider call failed", true);
    }
  }
}
