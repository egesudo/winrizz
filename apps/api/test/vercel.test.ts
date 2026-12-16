import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import vercelHandler from "../src/vercel";

let server: Server;
let base = "";
beforeAll(async () => {
  server = createServer((req, res) => void vercelHandler(req, res));
  await new Promise<void>((r) => server.listen(0, r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

describe("Vercel adapter", () => {
  it("passes method, path and body through to the handler", async () => {
    const health = await fetch(`${base}/health`);
    expect(await health.json()).toEqual({ ok: true });

    const bad = await fetch(`${base}/v1/analyze`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "reply" }),
    });
    expect(bad.status).toBe(400);
    expect(bad.headers.get("content-type")).toContain("application/json");
    expect(((await bad.json()) as { error: { code: string } }).error.code).toBe("invalid_request");
  });
});
