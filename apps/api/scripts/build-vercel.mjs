// Builds Vercel's Build Output API folder (.vercel/output at the repo root) from the web app and the API.
// Run via `npm run build:vercel` at the repo root (it builds the web app first).
import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const out = join(root, ".vercel/output");
const web = join(root, "apps/mobile/dist");

rmSync(out, { recursive: true, force: true });

// 1. Static web app (PWA). Cloudflare-only files are left out; their headers are set in config.json below.
const skip = new Set(["_headers", "metadata.json"]);
mkdirSync(join(out, "static"), { recursive: true });
for (const name of readdirSync(web)) {
  if (!skip.has(name)) cpSync(join(web, name), join(out, "static", name), { recursive: true });
}

// 2. Functions: /v1/analyze (bundled API) and /health (tiny).
const fn = (path, file, code) => {
  const dir = join(out, "functions", `${path}.func`);
  mkdirSync(dir, { recursive: true });
  if (code) writeFileSync(join(dir, file), code);
  writeFileSync(
    join(dir, ".vc-config.json"),
    JSON.stringify({ runtime: "nodejs22.x", handler: file, launcherType: "Nodejs", shouldAddHelpers: false, maxDuration: 120 }, null, 2),
  );
  return dir;
};
const analyzeDir = fn("v1/analyze", "index.mjs");
await build({
  entryPoints: [join(root, "apps/api/src/vercel.ts")],
  outfile: join(analyzeDir, "index.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  minify: true,
  legalComments: "none",
  // Some bundled CommonJS code calls require(); give ESM a require for Node built-ins.
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
fn(
  "health",
  "index.mjs",
  `export default function (req, res) { res.setHeader("content-type", "application/json; charset=utf-8"); res.end('{"ok":true}'); }\n`,
);

// 3. Routing and headers (same rules as apps/mobile/public/_headers for Cloudflare).
const security = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'",
};
const config = {
  version: 3,
  routes: [
    { src: "^/_expo/static/(.*)$", headers: { "Cache-Control": "public, max-age=31536000, immutable" }, continue: true },
    { src: "^/(.*)$", headers: security, continue: true },
    { handle: "filesystem" },
    // Single-page app: any other path (not the API) opens the app.
    { src: "^/(?!v1/|health$).*$", dest: "/index.html" },
  ],
};
writeFileSync(join(out, "config.json"), JSON.stringify(config, null, 2));
console.log("Vercel output ready:", out);
