import { describe, expect, it } from "vitest";
import type { Analysis, AnalyzeRequestParsed } from "@winrizz/shared";
import { createHandler } from "../src/handler";
import { buildUserMessage } from "../src/prompt";
import { ProviderError, type AiProvider, type ProviderResult } from "../src/provider";

const analysis: Analysis = {
  language: "tr",
  speakers: { uncertain: false, note: "" },
  vibe: { labels: ["playful"], summary: "Oyuncu." },
  signals: [{ kind: "positive", quote: "bi dahakine sen ver", why: "Kapı açıyor." }],
  replies: { smooth: "a", funny: "b", bold: "c", natural: "d" },
  recommended: { style: "bold", reason: "r" },
  safety_note: null,
};
const usage = { model: "test-model", inputTokens: 10, outputTokens: 20 };
const SECRET = "çok gizli konuşma içeriği";

function provider(result: ProviderResult | Error): AiProvider & { calls: AnalyzeRequestParsed[] } {
  const calls: AnalyzeRequestParsed[] = [];
  return {
    calls,
    async analyze(req) {
      calls.push(req);
      if (result instanceof Error) throw result;
      return result;
    },
  };
}

function post(body: unknown, raw?: string) {
  return new Request("https://api.test/v1/analyze", {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": "1.2.3.4" },
    body: raw ?? JSON.stringify(body),
  });
}

const valid = { mode: "reply", conversation: `O: ${SECRET}`, uiLanguage: "tr" };

describe("analyze handler", () => {
  it("answers health checks", async () => {
    const res = await createHandler({ provider: provider({ kind: "ok", analysis, usage }) })(new Request("https://api.test/health"));
    expect(res.status).toBe(200);
  });

  it("returns the analysis and fills defaults", async () => {
    const p = provider({ kind: "ok", analysis, usage });
    const res = await createHandler({ provider: p, log: () => {} })(post(valid));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ analysis });
    expect(p.calls[0].replyLanguage).toBe("auto");
  });

  it("rejects bad input before calling the AI", async () => {
    const p = provider({ kind: "ok", analysis, usage });
    const handle = createHandler({ provider: p, log: () => {} });
    expect((await handle(post(null, "{not json"))).status).toBe(400);
    expect((await handle(post({ ...valid, conversation: "   " }))).status).toBe(400);
    expect((await handle(post({ ...valid, uiLanguage: "de" }))).status).toBe(400);
    expect((await handle(post({ mode: "first_move", uiLanguage: "tr" }))).status).toBe(400);
    expect((await handle(post({ ...valid, conversation: "x".repeat(40_000) }))).status).toBe(413);
    expect(p.calls).toHaveLength(0);
  });

  it("applies the per-IP rate limit", async () => {
    const p = provider({ kind: "ok", analysis, usage });
    const keys: string[] = [];
    const limiter = { limit: async ({ key }: { key: string }) => (keys.push(key), { success: false }) };
    const res = await createHandler({ provider: p, limiter, log: () => {} })(post(valid));
    expect(res.status).toBe(429);
    expect(keys).toEqual(["1.2.3.4"]);
    expect(p.calls).toHaveLength(0);
  });

  it("maps refusals, unusable output and provider failures", async () => {
    const run = async (r: ProviderResult | Error) => (await createHandler({ provider: provider(r), log: () => {} })(post(valid))).status;
    expect(await run({ kind: "refused", usage })).toBe(422);
    expect(await run({ kind: "invalid_output", usage })).toBe(502);
    expect(await run(new ProviderError("down", true))).toBe(503);
    // A busy AI service is not the user's fault, so it is not reported as their own rate limit.
    expect(await run(new ProviderError("provider rate limited", true, true))).toBe(503);
  });

  it("never logs conversation content (D7a)", async () => {
    const lines: string[] = [];
    const handle = createHandler({ provider: provider({ kind: "ok", analysis, usage }), log: (e) => lines.push(JSON.stringify(e)) });
    await handle(post(valid));
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.join("\n")).not.toContain(SECRET);
  });
});

describe("prompt builder", () => {
  it("includes reply language, preferences, context and conversation", () => {
    const text = buildUserMessage({
      mode: "reply", conversation: "O: selam", context: "ilk buluşma", uiLanguage: "en", replyLanguage: "tr",
      profile: { preferredStyle: "funny", messageLength: "short" },
    });
    expect(text).toContain("UI language: English");
    expect(text).toContain("Reply language: Turkish");
    expect(text).toContain("favourite style: funny");
    expect(text).toContain("ilk buluşma");
    expect(text).toContain("O: selam");
  });
});
