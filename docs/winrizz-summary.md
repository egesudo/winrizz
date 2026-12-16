# WinRizz project summary (cloud session)

## Product
- WinRizz: an AI dating wingman mobile app (Android and iOS, Expo/React Native) for ages 18-24, Turkey plus international, Turkish and English.
- Features: Vibe Check, Flirting Signals, a Reply Generator with 4 styles (smooth, funny, bold, natural) plus a recommended pick, a First Move generator, and a Personal Rizz Profile of preferences.
- Rules:
  - No accounts; data stays on the device.
  - The server stores no conversation content.
  - AI is Anthropic Claude only, and the key stays server-side.
  - No stored screenshots; text recognition runs on the device (Phase 4).
  - No manipulative suggestions, and no claims about what the other person feels.
  - 18+ only, with no romantic replies if the other person appears to be a minor.
- Process:
  - Talk to the user in Turkish.
  - Ask one question at a time, with a recommendation.
  - 5 phases, each started only with the user's approval.
  - Commits go straight to main; no pull requests so far, at the user's request.

## Repo
- github.com/egesudo/winrizz, branch `main`, latest commit 014ed94. No PRs.
- Monorepo with npm workspaces:
  - `apps/mobile`: Expo SDK 58, expo-router.
  - `apps/api`: Cloudflare Worker, @anthropic-ai/sdk, zod.
  - `packages/shared`: API contract.
  - `tools/model-eval`: a 20-case quality test that imports the production prompt; never run against the real API.
- Docs and design:
  - `CLAUDE.md`: working notes.
  - `phase1/decision-log.md`: every decision (D1-D8, P2-*, P3-*).
  - `docs/run-on-phone.md`.
  - `design/` (direction mockups, logo files) and `design-system/winrizz/MASTER.md`.

## Decisions (highlights)
- Phase 1:
  - Expo app; on-device text recognition; daily usage counted on the phone.
  - Claude only.
  - Serverless Cloudflare Workers with no database.
  - Free vs Pro differ only by the daily limit; exact numbers and prices are set in Phase 5.
  - The 18+ age check is a store age rating plus a one-tap confirmation.
  - Language is automatic, with a TR/EN toggle.
- Phase 2 (approved):
  - Default model `claude-opus-5-5` at effort medium, with refusal fallbacks.
  - Cost safety net: a per-IP rate limit of 20 requests/min, plus a monthly spend limit on the Anthropic side.
  - expo-sqlite for on-device storage.
  - One-screen consent for 18+ and data processing.
  - Visual direction "A: Vibrant & Bold": rose #E11D48, Baloo 2 headings (Fredoka dropped because it draws Turkish ş wrong), Nunito body text.
  - Navigation: 3 tabs.
- Phase 3 (in progress):
  - The logo is the user's own image (crown + W + speech bubbles); app icons are generated from `design/logo/winrizz-logo-source.jpg`.
  - Requests time out after 75s; the screens avoid the keyboard.
  - Placeholder text contrast raised to 4.8:1.
  - The system prompt is cached on Claude; pasted text is wrapped in tags so instructions inside it are ignored.
  - In dev builds (Expo Go) the daily limit is 50 analyses, so testing isn't blocked.

## Work completed
- Mobile screens: onboarding, reply input, first move, profile, and the result screen (vibe, signals, 4 reply cards with copy, language toggle).
- API: `POST /v1/analyze` and `GET /health`, with 11 tests passing.
- Checks: TypeScript checks pass, and browser QA against a mock API passes.
- A personal cloud environment named "winrizz" was created for this repo.

## Open tasks / next steps
1. The user is about to test on their phone: the backend runs locally with `wrangler dev` and their Anthropic key, and the app runs in Expo Go via a QR code. Steps are in `docs/run-on-phone.md`. They chose Opus. Waiting for their feedback on reply quality, speed, keyboard handling and how the logo looks.
2. Backend deploy to Cloudflare is pending. The user declined to give a Cloudflare token to the cloud session; they can deploy from their own computer.
3. The model test (`tools/model-eval`) needs ANTHROPIC_API_KEY in an environment; about $2 for 80 calls.
4. Later:
   - Close Phase 3 after the real-AI check.
   - Phase 4: screenshot text recognition, history, adaptive personalization.
   - Phase 5: limits and prices, store purchases, KVKK legal review, release.
