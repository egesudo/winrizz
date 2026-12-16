// Chooses the AI provider from settings (P3-7). AI_PROVIDER ("claude" | "gemini") wins if set;
// otherwise Claude when its key is set, else Gemini when its key is set.
import { ClaudeProvider } from "./claude";
import { GeminiProvider } from "./gemini";
import type { AiProvider } from "./provider";

export type ProviderEnv = {
  AI_PROVIDER?: string;
  ANTHROPIC_API_KEY?: string;
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};

export function chooseProvider(env: ProviderEnv): "claude" | "gemini" {
  const explicit = env.AI_PROVIDER?.trim().toLowerCase();
  if (explicit === "claude" || explicit === "gemini") return explicit;
  if (env.ANTHROPIC_API_KEY) return "claude";
  if (env.GEMINI_API_KEY) return "gemini";
  return "claude";
}

export function createProvider(env: ProviderEnv): AiProvider {
  if (chooseProvider(env) === "gemini") {
    return new GeminiProvider({ apiKey: env.GEMINI_API_KEY ?? "", model: env.GEMINI_MODEL || "gemini-flash-latest" });
  }
  const effort = env.CLAUDE_EFFORT === "low" || env.CLAUDE_EFFORT === "high" ? env.CLAUDE_EFFORT : "medium";
  return new ClaudeProvider({ apiKey: env.ANTHROPIC_API_KEY ?? "", model: env.CLAUDE_MODEL || "claude-opus-5-5", effort });
}
