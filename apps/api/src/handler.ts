import { AnalyzeRequest, type ApiError } from "@winrizz/shared";
import { ProviderError, type AiProvider } from "./provider";
import { tidyAnalysis } from "./tidy";

export type RateLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> };

export type HandlerDeps = {
  provider: AiProvider;
  limiter?: RateLimiter;
  /** Metadata-only logger (D7a: never log conversation content). */
  log?: (entry: Record<string, string | number | boolean>) => void;
};

const MAX_BODY_BYTES = 32 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

const fail = (code: ApiError["error"]["code"], message: string, status: number) => json({ error: { code, message } }, status);

export function createHandler(deps: HandlerDeps) {
  const log = deps.log ?? ((entry) => console.log(JSON.stringify(entry)));

  return async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") return json({ ok: true });
    if (url.pathname !== "/v1/analyze") return fail("invalid_request", "not found", 404);
    if (request.method !== "POST") return fail("invalid_request", "method not allowed", 405);

    const started = Date.now();
    const ip =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    if (deps.limiter && !(await deps.limiter.limit({ key: ip })).success) {
      log({ route: "analyze", status: 429, reason: "ip_rate_limit" });
      return fail("rate_limited", "too many requests", 429);
    }

    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return fail("invalid_request", "request too large", 413);
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail("invalid_request", "invalid JSON", 400);
    }
    const parsed = AnalyzeRequest.safeParse(body);
    if (!parsed.success) return fail("invalid_request", "invalid request fields", 400);
    const req = parsed.data;
    if (req.mode === "reply" && !req.conversation.trim()) return fail("invalid_request", "conversation is empty", 400);
    if (req.mode === "first_move" && !req.context?.trim() && !req.conversation.trim()) {
      return fail("invalid_request", "first move needs some context", 400);
    }

    try {
      const result = await deps.provider.analyze(req);
      const meta = {
        route: "analyze", mode: req.mode, ms: Date.now() - started, model: result.usage.model,
        inTokens: result.usage.inputTokens, outTokens: result.usage.outputTokens, cacheReadTokens: result.usage.cacheReadTokens ?? 0,
      };
      if (result.kind === "refused") {
        log({ ...meta, status: 422, outcome: "refused" });
        return fail("refused", "the AI declined this request", 422);
      }
      if (result.kind === "invalid_output") {
        log({ ...meta, status: 502, outcome: "invalid_output" });
        return fail("upstream_error", "the AI returned an unusable answer", 502);
      }
      log({ ...meta, status: 200, outcome: "ok" });
      return json({ analysis: tidyAnalysis(result.analysis, req) });
    } catch (error) {
      const retryable = error instanceof ProviderError ? error.retryable : true;
      // ProviderError messages are our own fixed strings (e.g. "provider authentication failed"), never user content.
      const reason = error instanceof ProviderError ? error.message : "unexpected";
      // The AI service being busy or out of quota is not the user's fault: "rate_limited" is kept for
      // our own per-user limit, and the app shows a "busy, try again in a minute" message for this one.
      if (error instanceof ProviderError && error.rateLimited) {
        log({ route: "analyze", status: 503, outcome: "provider_rate_limited", reason, ms: Date.now() - started });
        return fail("upstream_error", "the AI service is busy, try again shortly", 503);
      }
      log({ route: "analyze", status: 503, outcome: "provider_error", reason, retryable, ms: Date.now() - started });
      return fail(retryable ? "upstream_error" : "internal_error", "the AI service is unavailable", 503);
    }
  };
}
