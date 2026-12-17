# WinRizz

**Your AI Wingman. Less overthinking. More rizz.**

WinRizz is a cross-platform mobile app (Android + iOS) that helps young adults (18–24) read romantic conversations and decide what to say next. Users paste a conversation or pick a screenshot. The app returns a short vibe check, possible flirting signals, and four reply styles: Smooth Operator, Funny & Unhinged, Bold & Fearless, Natural & Effortless. It works in Turkish and English.

## Status

| Phase | Status |
|---|---|
| 1. Product & Technical Validation | ✅ Approved |
| 2. System Architecture & Project Foundation | ✅ Approved |
| 3. Core MVP Development | In progress |
| 4. Advanced Features & Product Integration | Not started |
| 5. Testing, Optimization & Release | Not started |

## Documents

- [`phase1/decision-log.md`](phase1/decision-log.md): approved decisions, deferred items and technical risks.
- [`phase1/provider-test.md`](phase1/provider-test.md): a 20-conversation quality test set (Turkish, English, mixed, safety).
- [`phase1/claude-preview.md`](phase1/claude-preview.md): the reply-quality preview accepted as the quality bar.
- [`docs/run-on-phone.md`](docs/run-on-phone.md): run the app on your phone with real Claude replies.
- [`docs/deploy.md`](docs/deploy.md): publish the web app (PWA) and API on Vercel (or Cloudflare).
- [`docs/test-report/`](docs/test-report/): latest Gemini test results and screenshots (Turkish).

## Key decisions so far

- Mobile app: React Native + Expo (TypeScript).
- AI: Anthropic Claude or Google Gemini (chosen by a server setting), called from a serverless backend. Keys never ship in the app.
- No accounts. History and profile stay on the device. The server stores no conversation content.
- Screenshots are read on the phone; only the text the user approves is sent.
