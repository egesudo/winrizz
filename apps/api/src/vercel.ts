// Vercel entry (Node.js function). Adapts Node's request/response to the shared fetch-style handler.
// Bundled into .vercel/output by scripts/build-vercel.mjs. Settings come from Vercel environment variables.
import type { IncomingMessage, ServerResponse } from "node:http";
import { createHandler } from "./handler";
import { createProvider } from "./providers";

const handle = createHandler({ provider: createProvider(process.env) });

export default async function vercelHandler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
    else if (value !== undefined) headers.set(key, value);
  }
  const method = req.method ?? "GET";
  const request = new Request(`https://${req.headers.host ?? "localhost"}${req.url ?? "/"}`, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : Buffer.concat(chunks),
  });
  const response = await handle(request);
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}
