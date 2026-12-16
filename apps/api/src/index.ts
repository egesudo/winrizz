// Cloudflare Worker entry (alternative host and local `wrangler dev`).
import { createHandler, type RateLimiter } from "./handler";
import { createProvider, type ProviderEnv } from "./providers";

export interface Env extends ProviderEnv {
  ANALYZE_LIMITER?: RateLimiter;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const handle = createHandler({ provider: createProvider(env), limiter: env.ANALYZE_LIMITER });
    return handle(request);
  },
};
