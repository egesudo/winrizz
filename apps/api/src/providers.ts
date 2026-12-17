// Chooses the AI provider from settings (P3-7). AI_PROVIDER ("claude" | "gemini") wins if set;
// otherwise Claude when its key is set, else Gemini when its key is set.
import { ClaudeProvider } from "./claude";
import { GeminiProvider, parseModels, type ThinkingLevel } from "./gemini";
import type { AiProvider } from "./provider";

export type ProviderEnv = {
  AI_PROVIDER?: string;
  ANTHROPIC_API_KEY?: string;
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  GEMINI_API_KEY?: string;
  /** One model or a comma-separated list tried in order (P3-8). */
  GEMINI_MODEL?: string;
  GEMINI_THINKING?: string;
};

/**
 * Default Gemini models, tried in order. Each has its own free daily quota, and when Google's newest
 * Flash is overloaded ("high demand") an older Flash or Flash-Lite usually still answers (P3-8).
 */
export const DEFAULT_GEMINI_MODELS = ["gemini-flash-latest", "gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.1-flash-lite"];
const THINKING_LEVELS = ["MINIMAL", "LOW", "MEDIUM", "HIGH"] as const;

export function chooseProvider(env: ProviderEnv): "claude" | "gemini" {
  const explicit = env.AI_PROVIDER?.trim().toLowerCase();
  if (explicit === "claude" || explicit === "gemini") return explicit;
  if (env.ANTHROPIC_API_KEY) return "claude";
  if (env.GEMINI_API_KEY) return "gemini";
  return "claude";
}

export function createProvider(env: ProviderEnv): AiProvider {
  if (chooseProvider(env) === "gemini") {
    const thinking = env.GEMINI_THINKING?.trim().toUpperCase() as ThinkingLevel | undefined;
    return new GeminiProvider({
      apiKey: env.GEMINI_API_KEY ?? "",
      models: parseModels(env.GEMINI_MODEL, DEFAULT_GEMINI_MODELS),
      thinkingLevel: thinking && THINKING_LEVELS.includes(thinking) ? thinking : "LOW",
    });
  }
  const effort = env.CLAUDE_EFFORT === "low" || env.CLAUDE_EFFORT === "high" ? env.CLAUDE_EFFORT : "medium";
  return new ClaudeProvider({ apiKey: env.ANTHROPIC_API_KEY ?? "", model: env.CLAUDE_MODEL || "claude-opus-5-5", effort });
}
