# Publish WinRizz on the web (PWA)

One Cloudflare Worker serves both the web app and the API at the same address, for example
`https://winrizz.<your-subdomain>.workers.dev`. People open the link; on a phone they can add it to the home screen and it opens like an app.

## You need
- A free Cloudflare account.
- An Anthropic API key with a **monthly spend limit** set in the Claude Console (the link is public, so this cap is the real cost protection).
- Node.js 22+ and the repo installed (`npm install` at the root).

## First publish

```bash
cd apps/api
```
```bash
npx wrangler login
```
```bash
npm run deploy
```
```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

- `wrangler login` opens the browser to sign in to Cloudflare.
- `npm run deploy` builds the web app and publishes it with the API. On the first run Cloudflare may ask you to pick a `workers.dev` subdomain.
- `wrangler secret put` asks for the Anthropic key; it is stored only in Cloudflare.
- The last lines of `npm run deploy` print the address.

## Updating
Run `npm run deploy` again in `apps/api`. Everyone gets the new version on their next visit.

## Install on a phone
- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app / Add to Home screen.

## Notes
- The daily limit is counted in the browser (decision D3); the per-IP rate limit (20/min) and the Anthropic spend limit protect costs.
- Model and effort are set in `apps/api/wrangler.jsonc` (`CLAUDE_MODEL`, `CLAUDE_EFFORT`); change and redeploy, no app update needed.
- Before sharing the link publicly: privacy notice and terms page (KVKK), see the decision log.
