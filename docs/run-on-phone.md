# Run WinRizz on your phone (with real Claude replies)

This runs the backend on your computer, so no Cloudflare account is needed. Your phone and computer must be on the same Wi-Fi.

## You need
- Node.js 22 or newer on your computer.
- The **Expo Go** app on your phone (App Store / Google Play).
- An AI key: a free Gemini key (aistudio.google.com) or an Anthropic key (Claude Console, set a monthly spend limit).

## Steps

1. Get the code and install packages (once):

   ```bash
   git clone https://github.com/egesudo/winrizz.git
   cd winrizz
   npm install
   ```

2. Put the key in `apps/api/.dev.vars` (this file is git-ignored and never leaves your computer). One line, either:

   ```
   GEMINI_API_KEY=your-key-here
   ```
   or
   ```
   ANTHROPIC_API_KEY=your-key-here
   ```

3. Start the backend (keep this terminal open):

   ```bash
   npm run dev --workspace @winrizz/api
   ```

4. Find your computer's local IP address (for example `192.168.1.20`):
   - macOS: `ipconfig getifaddr en0`
   - Windows: `ipconfig` → "IPv4 Address"

5. Tell the app where the backend is. Create `apps/mobile/.env.local` (git-ignored):

   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.20:8787
   ```

6. Start the app in a second terminal:

   ```bash
   npm start --workspace @winrizz/mobile
   ```

7. Scan the QR code: with the Expo Go app on Android, or with the Camera app on iPhone.

## Notes
- Every analysis is a real Claude call and costs money (default model: Opus 5.5, effort medium, roughly $0.02-0.06 per analysis).
- Cheaper testing: add `CLAUDE_MODEL=claude-haiku-5-5` to `apps/api/.dev.vars` and restart the backend. Haiku 5.5 costs about $0.001 per analysis but writes weaker replies; judge reply quality on Opus.
- In Expo Go (development mode) the daily limit is 50 analyses so testing isn't blocked. Store builds use the real limit (3 for now, a placeholder).
- **"Bağlantı kurulamadı" / "Couldn't connect"**: the phone can't reach the backend. Check that both are on the same Wi-Fi, the IP in `.env.local` is right, the backend terminal is still running, and restart the app with `npm start --workspace @winrizz/mobile -- --clear` after changing `.env.local`. Some routers and guest networks block devices from seeing each other.
- If macOS or Windows asks whether Node may accept incoming connections, allow it on private networks; otherwise the phone can't connect.
- If Expo Go says the project is incompatible with its version, update Expo Go from the store.
- **"Bir şeyler ters gitti" / "Something went wrong"**: look at the backend terminal. `"reason":"provider authentication failed"` means the key in `.dev.vars` is wrong; `"provider model not found"` means `GEMINI_MODEL` names a model that doesn't exist; `"provider rate limited"` means every Gemini model in the list is out of its free daily quota (it resets at midnight Pacific time); restart the backend after fixing it.
- The backend terminal shows one line per analysis (time, tokens, outcome). It never prints the conversation.
- Screenshot reading (Phase 4) will need a development build; Expo Go is enough until then.
