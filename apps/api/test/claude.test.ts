import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ClaudeProvider } from "../src/claude";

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
let lastBody: any;

beforeAll(async () => {
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      lastBody = JSON.parse(raw);
      res.setHeader("content-type", "application/json");
      res.end(
        JSON.stringify({
          id: "msg_test", type: "message", role: "assistant", model: lastBody.model,
          content: [{ type: "text", text: JSON.stringify(analysis) }],
          stop_reason: "end_turn", stop_sequence: null,
          usage: { input_tokens: 40, output_tokens: 120, cache_read_input_tokens: 1300, cache_creation_input_tokens: 0 },
        }),
      );
    });
  });
  await new Promise<void>((r) => server.listen(0, r));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

describe("ClaudeProvider", () => {
  it("sends a cached system prompt, tagged user text and fallbacks, and reads the result", async () => {
    const provider = new ClaudeProvider({ apiKey: "test", model: "claude-opus-5-5", effort: "medium", baseURL });
    const result = await provider.analyze({ mode: "reply", conversation: "O: selam", uiLanguage: "tr", replyLanguage: "auto" });

    expect(lastBody.system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(lastBody.messages[0].content).toContain("<conversation>\nO: selam\n</conversation>");
    expect(lastBody.output_config.effort).toBe("medium");
    expect(lastBody.output_config.format.type).toBe("json_schema");
    expect(lastBody.fallbacks).toBe("default");
    expect(result).toMatchObject({ kind: "ok", usage: { cacheReadTokens: 1300 } });
  });
});
