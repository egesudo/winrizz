// Thin provider interface (from the product brief). Claude is the only implementation (D4).
import type { Analysis, AnalyzeRequestParsed } from "@winrizz/shared";

export type ProviderUsage = { model: string; inputTokens: number; outputTokens: number; cacheReadTokens?: number };

export type ProviderResult =
  | { kind: "ok"; analysis: Analysis; usage: ProviderUsage }
  | { kind: "refused"; usage: ProviderUsage }
  | { kind: "invalid_output"; usage: ProviderUsage };

export interface AiProvider {
  analyze(req: AnalyzeRequestParsed): Promise<ProviderResult>;
}

/** Thrown for provider failures that are not the user's fault (network, overload, auth, quota). */
export class ProviderError extends Error {
  /** rateLimited: the provider's quota or rate limit was hit; the app tells the user to try again shortly. */
  constructor(message: string, readonly retryable: boolean, readonly rateLimited = false) {
    super(message);
  }
}
