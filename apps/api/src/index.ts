import { ClaudeProvider } from "./claude";
import { createHandler, type RateLimiter } from "./handler";

export interface Env {
  ANTHROPIC_API_KEY: string;
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: "low" | "medium" | "high";
  ANALYZE_LIMITER?: RateLimiter;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const handle = createHandler({
      provider: new ClaudeProvider({
        apiKey: env.ANTHROPIC_API_KEY,
        model: env.CLAUDE_MODEL ?? "claude-opus-5-5",
        effort: env.CLAUDE_EFFORT ?? "medium",
      }),
      limiter: env.ANALYZE_LIMITER,
    });
    return handle(request);
  },
};
