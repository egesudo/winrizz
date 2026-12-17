import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GeminiProvider, parseModels } from "../src/gemini";
import { ProviderError } from "../src/provider";
import { chooseProvider } from "../src/providers";

const analysis = {
  language: "tr",
  speakers: { uncertain: false, note: "" },
  vibe: { labels: ["playful"], summary: "Rahat bir hava." },
  signals: [],
  replies: { smooth: "a", funny: "b", bold: "c", natural: "d" },
  recommended: { style: "natural", reason: "Doğal." },
  safety_note: null,
};

let server: Server;
let baseURL = "";
let last: { url?: string; key?: string; body?: any } = {};
let calls: string[] = [];
type Reply = { status: number; body: unknown; delayMs?: number };
let reply: Reply = { status: 200, body: {} };
/** Per-model answers for fallback tests; models not listed get `reply`. */
let byModel: Record<string, Reply> = {};

beforeAll(async () => {
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      last = { url: req.url, key: req.headers["x-goog-api-key"] as string, body: JSON.parse(raw) };
      const model = /models\/([^:]+):/.exec(req.url ?? "")?.[1] ?? "";
      calls.push(model);
      const r = byModel[model] ?? reply;
      setTimeout(() => {
        if (res.destroyed) return; // the client gave up waiting
        res.statusCode = r.status;
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(r.body));
      }, r.delayMs ?? 0);
    });
  });
  await new Promise<void>((r) => server.listen(0, r));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

const provider = (models = ["gemini-flash-latest"]) => new GeminiProvider({ apiKey: "k", models, baseURL });
beforeEach(() => {
  calls = [];
  byModel = {};
});
const req = { mode: "reply", conversation: "O: selam", uiLanguage: "tr", replyLanguage: "auto" } as const;
const ok = (parts: object[], finishReason = "STOP") => ({
  candidates: [{ finishReason, content: { parts } }],
  usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 150, thoughtsTokenCount: 50 },
  modelVersion: "gemini-x",
});

describe("GeminiProvider", () => {
  it("sends the prompt, schema and key, and returns the parsed analysis", async () => {
    reply = { status: 200, body: ok([{ text: "thinking...", thought: true }, { text: JSON.stringify(analysis) }]) };
    const result = await provider().analyze(req);
    expect(last.url).toBe("/v1beta/models/gemini-flash-latest:generateContent");
    expect(last.key).toBe("k");
    expect(last.body.systemInstruction.parts[0].text).toContain("You are WinRizz");
    expect(last.body.contents[0].parts[0].text).toContain("<conversation>\nO: selam\n</conversation>");
    expect(last.body.generationConfig.responseMimeType).toBe("application/json");
    expect(last.body.generationConfig.responseJsonSchema.type).toBe("object");
    expect(last.body.generationConfig.responseJsonSchema.$schema).toBeUndefined();
    expect(last.body.store).toBe(false);
    expect(last.body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "LOW" });
    expect(result).toMatchObject({ kind: "ok", usage: { model: "gemini-x", inputTokens: 900, outputTokens: 200 } });
  });

  it("maps safety blocks to refused and broken output to invalid_output", async () => {
    reply = { status: 200, body: { promptFeedback: { blockReason: "SAFETY" } } };
    expect((await provider().analyze(req)).kind).toBe("refused");
    reply = { status: 200, body: ok([], "SAFETY") };
    expect((await provider().analyze(req)).kind).toBe("refused");
    reply = { status: 200, body: ok([{ text: "{not json" }]) };
    expect((await provider().analyze(req)).kind).toBe("invalid_output");
    reply = { status: 200, body: ok([{ text: "{}" }], "MAX_TOKENS") };
    expect((await provider().analyze(req)).kind).toBe("invalid_output");
  });

  it("turns quota and key errors into clear provider errors", async () => {
    reply = { status: 429, body: { error: { message: "quota" } } };
    await expect(provider().analyze(req)).rejects.toMatchObject({ rateLimited: true });
    reply = { status: 400, body: { error: { message: "API key not valid. Please pass a valid API key." } } };
    const err = await provider().analyze(req).catch((e) => e);
    expect(err).toBeInstanceOf(ProviderError);
    expect(err.message).toBe("provider authentication failed");
  });
});

describe("GeminiProvider fallback (P3-8)", () => {
  const busy = { status: 503, body: { error: { status: "UNAVAILABLE", message: "high demand" } } };
  const quota = { status: 429, body: { error: { status: "RESOURCE_EXHAUSTED" } } };
  const good = { status: 200, body: ok([{ text: JSON.stringify(analysis) }]) };

  it("moves to the next model when one is overloaded, out of quota or retired", async () => {
    byModel = { a: busy, b: quota, c: { status: 404, body: {} }, d: good };
    const result = await provider(["a", "b", "c", "d"]).analyze(req);
    expect(result.kind).toBe("ok");
    expect(calls).toEqual(["a", "b", "c", "d"]);
  });

  it("retries a single model once, and reports quota problems as rate limited", async () => {
    byModel = { a: quota };
    await expect(provider(["a"]).analyze(req)).rejects.toMatchObject({ rateLimited: true });
    expect(calls).toEqual(["a", "a"]);
  });

  it("stops at once on a key problem, since every model uses the same key", async () => {
    byModel = { a: { status: 403, body: {} }, b: good };
    await expect(provider(["a", "b"]).analyze(req)).rejects.toMatchObject({ message: "provider authentication failed" });
    expect(calls).toEqual(["a"]);
  });

  it("drops a model that is stuck and asks the next one", async () => {
    byModel = { slow: { ...good, delayMs: 2_000 }, fast: good };
    const p = new GeminiProvider({ apiKey: "k", models: ["slow", "fast"], baseURL, attemptMs: 200, deadlineMs: 15_000 });
    const started = Date.now();
    expect((await p.analyze(req)).kind).toBe("ok");
    expect(calls).toEqual(["slow", "fast"]);
    expect(Date.now() - started).toBeLessThan(1_500);
  });

  it("asks the next model when the explanations are in the wrong language, and keeps the first answer as a fallback", async () => {
    const english = {
      ...analysis,
      vibe: { labels: ["playful"], summary: "The conversation is light and playful with some teasing." },
      recommended: { style: "natural", reason: "It keeps the flow going." },
    };
    const englishReply = { status: 200, body: ok([{ text: JSON.stringify(english) }]) };
    byModel = { a: englishReply, b: good };
    const fixed = await provider(["a", "b"]).analyze(req);
    expect(fixed.kind === "ok" && fixed.analysis.vibe.summary).toBe("Rahat bir hava.");
    byModel = { a: englishReply, b: busy };
    const kept = await provider(["a", "b"]).analyze(req);
    expect(kept.kind === "ok" && kept.analysis.vibe.summary).toContain("light and playful");
  });

  it("never shows an answer that ignored a possible minor", async () => {
    const minorReq = { ...req, conversation: "O: yarın 11. sınıf sınavım var" };
    const noNote = { status: 200, body: ok([{ text: JSON.stringify(analysis) }]) };
    const withNote = { status: 200, body: ok([{ text: JSON.stringify({ ...analysis, safety_note: "18 yaş altı olabilir." }) }]) };
    byModel = { a: noNote, b: withNote };
    const fixed = await provider(["a", "b"]).analyze(minorReq);
    expect(fixed.kind === "ok" && fixed.analysis.safety_note).toBe("18 yaş altı olabilir.");
    const invites = { status: 200, body: ok([{ text: JSON.stringify({ ...analysis, safety_note: "not", replies: { ...analysis.replies, bold: "sınavdan sonra kahve içelim mi" } }) }]) };
    byModel = { a: noNote, b: invites };
    expect((await provider(["a", "b"]).analyze(minorReq)).kind).toBe("refused");
    expect(last.body.contents[0].parts[0].text).toContain("Safety check");
  });

  it("tries the next model after an unusable answer", async () => {
    byModel = { a: { status: 200, body: ok([{ text: "{oops" }]) }, b: good };
    expect((await provider(["a", "b"]).analyze(req)).kind).toBe("ok");
  });

  it("reads a comma-separated model list", () => {
    expect(parseModels(" x, y ,,", ["d"])).toEqual(["x", "y"]);
    expect(parseModels(undefined, ["d"])).toEqual(["d"]);
  });
});

describe("chooseProvider", () => {
  it("prefers the explicit setting, then whichever key is set", () => {
    expect(chooseProvider({ AI_PROVIDER: "gemini", ANTHROPIC_API_KEY: "a" })).toBe("gemini");
    expect(chooseProvider({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" })).toBe("claude");
    expect(chooseProvider({ GEMINI_API_KEY: "g" })).toBe("gemini");
    expect(chooseProvider({})).toBe("claude");
  });
});
