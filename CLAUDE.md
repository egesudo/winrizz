# WinRizz: working notes for Claude

## How to work with the user
- Talk to the user in Turkish. Keep messages short and plain, without heavy technical jargon.
- Ask one important question at a time. Explain why it matters, show the options with trade-offs, and give a recommendation.
- Don't ask anything already decided. Decisions live in `phase1/decision-log.md` (Phase 1 and Phase 2 sections). Record every new decision there.
- Phase control: work only on the phase the user has started. Current status is in `README.md`.
- No unnecessary features, infrastructure or AI token use. No over-engineering.
- So far, commits have gone straight to `main` at the user's request, with no pull requests.

## Product rules that must not be broken
- No accounts. History and profile stay on the device. The server stores no conversation content.
- AI providers: Anthropic Claude, plus Google Gemini added by the user's decision (P3-7). Keys stay server-side and never ship in the app.
- Don't store screenshots. Text recognition runs on the device, and only the text the user approves is sent.
- No manipulative suggestions, and never claim to know what the other person feels.
- 18+ only. If the other person appears to be a minor, give no romantic replies.

## Current state
- Phase 2 is approved. Phase 3 (core MVP) is in progress. Ask only questions that are actually needed.
- P2-2 model test: the tool is ready in `tools/model-eval/`, waiting for `ANTHROPIC_API_KEY`.
- UI work must use the `ui-ux-pro-max:ui-ux-pro-max` skill. Visual direction A (Vibrant & Bold) is approved, now with the dark "Siyah & Bordo" palette (P3-16); design system in `design-system/winrizz/MASTER.md`, app theme in `apps/mobile/src/theme`. The logo is the user's own design (P3-3); app icons are generated from `design/logo/winrizz-logo-source.jpg`.
- Gemini runs with a fallback list of models (Flash-Lite first), LOW thinking, a server-side clean-up step and safety/language checks (P3-8, P3-9). Latest test results and screenshots: `docs/test-report/`. Free tier ≈ 80 analyses a day in total, so a public launch needs Google billing or Claude.
- UI pass P3-10/P3-11: intro screen (logo is the focus; 3 original animated characters in `apps/mobile/src/components/art/`, also used in the progress card), Lucide SVG icons (`components/icon.tsx`), Reanimated motion (`components/motion.tsx`), rizz progress card, event-only icon motion (P3-12, `components/animated-icon.tsx`). The mascot waits until the user sends it.
- Mobile app screens are built (onboarding, reply, first move, profile, result) and checked through a web preview against a mock API. The first public channel is a PWA published with the API on Vercel (P3-5, P3-6, `docs/deploy.md`); pushes to main deploy automatically once the user connects the repo. `docs/run-on-phone.md` runs things locally for phone tests.
