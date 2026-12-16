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
| P2-2 | Claude model: choose by blind test of Opus 5.5 vs Haiku 5.5 on the 20-case set (`tools/model-eval/`). | ✅ method · ⏳ waiting for ANTHROPIC_API_KEY |
| P2-0 | User instruction: after the model test, go straight into building the app; ask only necessary questions. UI work uses the ui-ux-pro-max skill; visual identity still needs user approval. | ✅ |
