// Models compared in the test. Prices are USD per 1M tokens (Anthropic list prices,
// Haiku 5.5 price applies to prompts up to 100K tokens). Thinking tokens bill as output.
export type Effort = "low" | "medium" | "high";

export type ModelConfig = {
  key: string;
  model: string;
  effort: Effort;
  inputPerM: number;
  outputPerM: number;
};

export const MODELS: Record<string, ModelConfig> = {
  opus: { key: "opus", model: "claude-opus-5-5", effort: "medium", inputPerM: 4, outputPerM: 20 },
  haiku: { key: "haiku", model: "claude-haiku-5-5", effort: "medium", inputPerM: 0.1, outputPerM: 0.5 },
  sonnet: { key: "sonnet", model: "claude-sonnet-5-5", effort: "medium", inputPerM: 2, outputPerM: 10 },
  // Google Gemini (P3-7). Free tier: no cost, but rate limits. Runs through the production GeminiProvider.
  gemini: { key: "gemini", model: process.env.GEMINI_MODEL || "gemini-flash-latest", effort: "medium", inputPerM: 0, outputPerM: 0 },
};

export function costUsd(m: ModelConfig, inputTokens: number, outputTokens: number): number {
  return (inputTokens * m.inputPerM + outputTokens * m.outputPerM) / 1_000_000;
}
