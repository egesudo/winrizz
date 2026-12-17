# Publish WinRizz on the web (PWA)

The web app and the API are published together at one address. Vercel is the main option (P3-6); Cloudflare still works (see the end).

## Vercel (main)

### You need
- A Vercel account (sign up with GitHub).
- An AI key, one of:
  - **Gemini** (free tier, no card): create a key at aistudio.google.com → Get API key. Free-tier limits apply, and Google may use texts sent on the free tier to improve its products.
  - **Anthropic** (paid, prepaid credits): console.anthropic.com; set a **monthly spend limit**.

### First publish (in the browser, no terminal needed)
1. vercel.com → **Add New… → Project** → import the `egesudo/winrizz` GitHub repository (allow Vercel access to it).
2. Leave **Root Directory** as the repository root. Build settings come from `vercel.json` (build command `npm run build:vercel`).
3. **Environment Variables:** add `GEMINI_API_KEY` **or** `ANTHROPIC_API_KEY` with your key (mark it Sensitive). The app uses whichever key is set (Claude if both; force one with `AI_PROVIDER=gemini` or `claude`). Optional: `GEMINI_MODEL` (one model or a comma-separated list tried in order; leave it unset to use the built-in list `gemini-flash-lite-latest, gemini-3.1-flash-lite, gemini-flash-latest, gemini-3.5-flash`), `GEMINI_THINKING` (default `LOW`), `CLAUDE_MODEL` (default `claude-opus-5-5`), `CLAUDE_EFFORT` (default `medium`).
4. **Deploy.** The address looks like `https://winrizz-xxxx.vercel.app`.

### Updates
Every push to `main` deploys automatically. Changing an environment variable needs a redeploy (Deployments → … → Redeploy).

### Costs and limits
- **Hobby plan is for personal, non-commercial use.** It is fine for testing and a free beta; once Pro subscriptions start, move to Vercel Pro or to Cloudflare (code is ready for both).
- Per-IP rate limiting: add a rate-limit rule in **Firewall** for `/v1/analyze` (for example 20 requests per minute per IP) if your plan offers it. The Anthropic spend limit is required either way.
- The function may run up to 120 s (`maxDuration`); one analysis normally takes far less.

### How it works
`npm run build:vercel` builds the web app, bundles the API into one Node.js function and writes Vercel's Build Output folder (`.vercel/output`) with routing and security headers (`apps/api/scripts/build-vercel.mjs`).

## Install on a phone
- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app / Add to Home screen.

## Cloudflare (alternative)
In `apps/api`: `npx wrangler login`, `npm run deploy`, then `npx wrangler secret put ANTHROPIC_API_KEY`. One Worker serves the app and the API (`wrangler.jsonc`), with a built-in per-IP limit of 20 requests per minute. The free plan allows commercial use.

## Notes
- The daily limit is counted in the browser (decision D3).
- Before sharing the link publicly: privacy notice and terms page (KVKK), see the decision log.

## Gemini free tier: what to expect (P3-8)

- Each Gemini model allows about **20 requests a day** on the free tier, and Flash is often overloaded or slow (30–60s). The backend therefore tries several models in order, fastest first (Flash-Lite); together they give roughly 80 analyses a day for the whole app.
- If you set `GEMINI_MODEL` to a single model in Vercel earlier, **delete it** so the built-in list is used, then redeploy.
- For a public launch, turn on billing for the Google project (paid tier limits are far higher) or switch to Claude.
