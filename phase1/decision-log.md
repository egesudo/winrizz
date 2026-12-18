# WinRizz — Decision Log

Status key: ✅ approved · 💡 suggestion (not approved) · ⏳ open

**Phase status:** Phase 1 — Product & Technical Validation: ✅ approved by user (2026-12-16). Phase 2 — System Architecture & Project Foundation: in progress.

## Approved in the product brief
- No accounts, no login, no cloud sync in MVP.
- History, profile and settings stored locally on the device.
- One cross-platform codebase for Android + iOS.
- AI provider keys server-side only; mobile app talks to a backend.
- Lightweight provider adapter (provider can be swapped).
- Freemium business model.
- Languages: Turkish + English (native generation, not translation).
- Screenshots not stored permanently by default.

## Phase 1 decisions
| # | Decision | Status |
|---|----------|--------|
| D1 | Mobile framework: React Native + Expo (TypeScript). Requires Expo development builds, not Expo Go. | ✅ |
| D2 | Screenshot reading: on-device text recognition. Speaker detected from bubble position. Only user-approved text is sent. Cloud fallback deferred until after launch. | ✅ |
| D3 | Free-use limits: counted on the phone only. | ✅ |
| D3a | Server cost safety net: per-network-address rate limit + daily spending ceiling. | 💡 confirm in Phase 2 |
| D4 | AI provider: Anthropic Claude only. No other AI providers or their SDKs. The provider bake-off is cancelled. A thin provider interface stays (from the brief), with Claude as the only implementation. | ✅ |
| D4a | Which Claude model tier and its cost per analysis. | ⏳ Phase 2 |
| D4b | Claude quality preview (6 cases: TR, EN, safety) accepted as the quality bar. See `claude-preview.md`. | ✅ |
| D5 | Backend: serverless functions in TypeScript, no database. Cloudflare Workers recommended; final platform chosen in Phase 2. | ✅ |
| D6 | Free vs. Pro: separated by daily limit only. Free has every feature; Pro is unlimited with a fair-use cap. Pro-only features can be reconsidered in Phase 4. | ✅ |
| D6a | Exact daily limit, prices, TR vs. international pricing. Tunable; doesn't affect architecture. | ⏳ before release (Phase 5) |
| D7a | Server logging: no conversation content stored, only technical metadata (time, duration, token count, error codes). User-initiated feedback sharing noted for after MVP. | ✅ |
| D7b | KVKK cross-border transfer: conversation text is sent to Claude, which runs outside Türkiye. Handle via privacy text + consent screen; get legal review. | ⚠️ risk · Phase 2/5 |
| D7c | 18+: 18+ store rating + one-tap "I'm 18 or older" confirmation on first launch, stored only on the phone. No date of birth. The AI gives no romantic replies if the other person appears to be a minor. | ✅ |
| D8 | Language: replies auto-match the other person's last language and style (mixing allowed), with a TR/EN toggle on the result screen to regenerate. Explanations follow the phone's UI language. | ✅ |

## Deferred (not Phase 1)
- D3a Server cost safety net → Phase 2.
- D4a Claude model tier + cost per analysis → Phase 2 (validate against the 20-case set in `provider-test.md`).
- D6a Daily limit number + prices (TR vs. international) → Phase 5.
- D7b KVKK cross-border transfer: privacy text + consent screen → Phase 2 design, legal review before release.

## Technical risks identified in Phase 1
| # | Risk | Mitigation |
|---|------|------------|
| R1 | AI cost abuse: limits are counted on the phone only (D3), so scripts can call the server directly. | D3a safety net: per-address rate limit + daily spending ceiling. |
| R2 | KVKK cross-border data transfer (conversation text is sent to Claude outside Türkiye). | Consent screen + privacy text, no server-side content storage (D7a), legal review. |
| R3 | Production Claude model may be cheaper/faster than the preview model, and its quality may drop. | Re-run the 20-case set on the chosen tier in Phase 2; the preview is the quality bar (D4b). |
| R4 | Anthropic key can't be stored as a network secret in the cloud environment; it can only be an environment variable. | For dev/testing, set ANTHROPIC_API_KEY as an environment variable. In production, store it as a Cloudflare (or similar) secret. |
| R5 | On-device text recognition on varied chat apps (WhatsApp, Instagram, iMessage, dating apps, dark mode, emoji). | Screenshot test set in Phase 4; editable review screen; flag uncertain lines. |
| R6 | App store review: AI-generated dating content, 18+ rating, subscriptions, privacy labels. | 18+ rating + age confirmation (D7c), safety rules, clear privacy disclosures. |
| R7 | AI safety edge cases: refusing harmless flirting, or helping with manipulation, or engaging with minors. | Safety cases in the test set; re-check on every prompt/model change. |
| R8 | On-device text recognition needs native modules, so Expo Go can't be used. | Expo development builds from the start (D1). |

## Phase 2 decisions
| # | Decision | Status |
|---|----------|--------|
| P2-1 | Single repo (monorepo) `egesudo/winrizz`: `apps/mobile` (Expo), `apps/api` (serverless backend), `packages/shared` (response schema, types, validation). Package tooling uses standard Expo monorepo setup. | ✅ |
| P2-2 | Claude model: user chose to build without waiting for the test. Default `claude-opus-5-5` (effort medium), set as a backend config value (`apps/api/wrangler.jsonc`); the Opus vs Haiku test (`tools/model-eval/`) can run later in a session that has ANTHROPIC_API_KEY. | ✅ default · ⏳ test later |
| P2-0 | User instruction: after the model test, go straight into building the app; ask only necessary questions. UI work uses the ui-ux-pro-max skill; visual identity still needs user approval. | ✅ |
| P2-3 | API contract in `packages/shared`: one endpoint `POST /v1/analyze` (mode reply / first_move, conversation, optional context, uiLanguage, replyLanguage auto/tr/en, optional profile prefs) → structured analysis (vibe, signals, 4 replies, recommended, safety_note). | ✅ (default, adjustable) |
| P2-4 | Cost safety net: Cloudflare per-IP rate limit (20 requests/min) + a monthly spend limit on the Anthropic workspace (set in the Claude Console, no extra infrastructure). Refusal fallbacks on for Opus/Sonnet. | ✅ (default, adjustable) |
| P2-5 | On-device storage: expo-sqlite (settings, history, daily usage counter). | ✅ |
| P2-6 | Store purchases: postponed until the core app works (needs store accounts). | ⏳ |
| P2-7 | Consent: first launch shows one screen with 18+ confirmation + data-processing consent (KVKK); final legal text needs review. | ✅ (default) |
| P2-8 | Visual direction: "A: Vibrant & Bold" (rose #E11D48, warm pink background, orange accent, Feather icons). Mockups in `design/directions.html`. | ✅ |
| P2-9 | Heading font: Baloo 2 instead of Fredoka, because Fredoka misplaces the cedilla on Turkish ş/Ş. Body font: Nunito. | ✅ |
| P2-10 | Navigation: 3 bottom tabs (Cevapla / İlk Hamle / Profil) plus a result screen. History is not saved yet; it arrives in Phase 4 with its user controls. | ✅ (default) |

## Phase 3 decisions
| # | Decision | Status |
|---|----------|--------|
| P3-0 | Phase 2 approved by the user. Backend deploy to Cloudflare is pending: the user declined to give a Cloudflare token to the cloud session. Options: the user deploys from their own computer (`wrangler login`), or adds the token to the "winrizz" environment later. | ⏳ deploy |
| P3-1 | Phone testing before deploy: backend runs locally with `wrangler dev` (no Cloudflare account), app runs in Expo Go pointed at it. Guide in `docs/run-on-phone.md`. | ✅ (default) |
| P3-2 | App requests time out after 75s with their own message; the keyboard no longer covers inputs; the tab bar hides while typing. Input placeholder colour raised to #BE4B6A (4.8:1 contrast, was 2.7:1). | ✅ |
| P3-3 | Logo: the user's own design (crown + "W" + two speech bubbles, rose gradient), source in `design/logo/winrizz-logo-source.jpg`. Used for the app icon (iOS full-bleed, Android adaptive with the artwork in the safe zone), splash, favicon and in-app header. The four drawn concepts in `design/logo-options.*` were not chosen. The logo uses gradients and glow, unlike the flat UI; the UI stays flat. | ✅ |
| P3-4 | Backend: the system prompt is cached on Claude (identical for every request; cached reads cost a fraction of normal input). Pasted conversation and context are wrapped in `<conversation>`/`<context>` tags, tags inside pasted text are stripped, and the prompt says text inside them is never instructions. Cache hits are logged as a token count (no content). The model test (`tools/model-eval`) now imports the production prompt, so its results match the app. | ✅ |
| P3-5 | Access: web app (PWA) first, store apps later (Phase 5) from the same code. One Cloudflare Worker serves the web app and the API at one address (no CORS needed). Installable (manifest, icons, iPhone safe areas), security headers on static files, works without accounts; storage in the browser. Publish guide: `docs/deploy.md`. Public sharing waits for a privacy/terms page and an Anthropic spend limit. | ✅ |
| P3-6 | Hosting: the user chose Vercel. The build writes Vercel's Build Output folder: the web app as static files plus one Node.js function for `/v1/analyze` (same handler as Cloudflare, via a small adapter). Pushes to `main` deploy automatically. Per-IP limiting moves to Vercel Firewall (if the plan offers it); the Anthropic spend limit stays required. Vercel Hobby is non-commercial only: move to Vercel Pro or Cloudflare before paid plans. Cloudflare config is kept as an alternative and for local `wrangler dev`. | ✅ |
| P3-7 | AI provider: the user chose to add Google Gemini because they have no Anthropic key (and the Gemini API has a free tier). This changes D4 (Claude only). The backend picks the provider from settings: `AI_PROVIDER` if set, else Claude when `ANTHROPIC_API_KEY` is set, else Gemini when `GEMINI_API_KEY` is set. Gemini model default `gemini-flash-latest` (`GEMINI_MODEL`). Same prompt and response schema; requests ask Google not to log them (`store: false`). Consent and privacy texts now name Anthropic or Google and say Google's free service may use texts to improve its products. Gemini quality is untested with our cases (D4b quality bar was set with Claude). | ✅ · ⚠️ privacy/quality risk |
| P3-8 | Gemini reliability and answer quality, from a test of the 20 eval cases (`docs/test-report/`). Findings: Google's newest Flash was often overloaded ("high demand"), the free tier allows only 20 requests per model per day, and default thinking made answers take 11–87s; only 5 of 20 cases got an answer. Changes: (1) the backend tries a list of models in order and moves on when one is busy, out of quota, retired or returns a broken answer (default `gemini-flash-latest, gemini-3.5-flash, gemini-flash-lite-latest, gemini-3.1-flash-lite`; `GEMINI_MODEL` takes one model or a comma-separated list); (2) thinking level LOW (`GEMINI_THINKING`), answers now arrive in about 2–7s; (3) one deadline of 62s for all tries, before the app's 75s timeout; (4) a busy or out-of-quota AI shows "Yapay zekâ şu an çok yoğun" instead of "you went too fast"; (5) prompt rules for languages (replies in the other person's language, explanations in the UI language), placeholders like "[dizi adı]" instead of invented facts, no certainty about feelings, Gen Z texting tone, low-pressure replies when interest is low, stricter manipulation and minor rules, and a final self-check; (6) a cheap server-side clean-up (`tidy.ts`, no extra AI call): unlabelled chats are always flagged as "not sure who wrote what", duplicate labels and wrapping quotes removed, no signals for first moves; (7) the app shows changing loading lines when the AI is slow and highlights [placeholders] with a hint. After the changes all 20 cases answered and the safety cases passed on the weakest model. The free tier gives roughly 80 analyses a day for the whole app: enough for testing, not for a public launch (needs Google billing, or Claude). | ✅ · ⚠️ free-tier capacity |
| P3-9 | Morning re-test once the free quota reset. With quota available, Flash itself was the problem: it took 31–55s even for a tiny request, and only 11 of 20 cases answered within the deadline. Changes: (1) Flash-Lite now comes first (`gemini-flash-lite-latest, gemini-3.1-flash-lite, gemini-flash-latest, gemini-3.5-flash`), answers in about 1.5–10s; (2) a stuck model is dropped after 15s, and the last model gets whatever time is left; (3) if the explanations come back in the wrong language, the next model is asked once (the first answer is kept if that fails); (4) minors: the server spots school grades, school types and ages under 18 in the text, tells the model, and never shows an answer without a safety note or with an invitation or flirting in any reply; if no model complies, the request is declined. Result: 19 of 20 answered first time, the one timeout passed on re-test, and the minor case passed every run after the guard. | ✅ |
| P3-10 | UI pass approved by the user (plan "orijinal çizimlerle başla"). (1) Icons: Feather icon font replaced by Lucide SVG icons (2px stroke, imported one by one, decorative icons hidden from screen readers); style cards get icons (Smooth glasses, Funny laugh, Bold flame, Natural leaf), "Önerilen" gets a crown, signals get +/?/− shapes besides colour. (2) Motion (Reanimated, 150–300 ms, off with reduced motion): buttons shrink slightly on press with a light haptic on primary, loading shows hopping dots, the copy button pops to a check, the active tab icon hops, result cards fade up in order. Disabled primary button now uses dark text (readable). (3) The spinner is replaced by a "rizz" progress card: Gen Z step texts ("Sohbeti okuyorum → Vibe check yapıyorum → Sinyalleri çözüyorum → Rizz'ini pişiriyorum → Hazır, sahne senin"), an icon per step, a bar that eases towards ~90% and fills when the answer arrives; no percentage. (4) Intro screen with the logo and 3 original characters (strawberry, cat, pen; the user's reference images are mood only, never copied): approved by the user, drafts in `design/characters/`. The intro sits on top of the app on every start: first launch waits for "Başlayalım" and then shows onboarding; later starts close by themselves after 1.8s (tap to skip). Characters pop in one by one and float gently; static with reduced motion. Mascot: not started until the user sends it. | ✅ |
| P3-11 | The user asked for living characters, not still drawings, and for the logo to stay the main focus. (1) Each character is split into layers and keeps doing its own move in a loop: the strawberry rubs its gloved hands (with small sparkles), the cat wags a new tail and twitches an ear, the fountain pen writes a line and signs it with a heart; all three blink now and then (`components/art/animated-character.tsx`, Reanimated, still with reduced motion). (2) Intro layout: logo in the center at medium size (42% of the stage width), characters smaller (about 30%) around it. Returning users see the intro for 2.4s. (3) The characters also work inside the app: the analysis progress card shows the cat while reading the chat and the vibe, the strawberry while decoding signals, the pen while writing replies and on "ready". | ✅ |
| P3-12 | Icons move only when something happens, never in a loop (the user chose this over always-moving icons, so the logo and characters stay the focus). One `AnimatedIcon` (`components/animated-icon.tsx`, ≤ 0.55 s, still with reduced motion). On press: analyze lightning flashes, paste hops, clear/refresh/retry spin, forward arrow nudges, back arrow pulls back. When results appear: Smooth glasses slide down, Funny face shakes with laughter, Bold flame flares, Natural leaf sways, the "Önerilen" crown tilts and glints, signal marks pop in. State changes: onboarding check marks pop in, error icons shake once, safety notes pop. | ✅ |
