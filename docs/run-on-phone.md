# Run WinRizz on your phone (with real Claude replies)

This runs the backend on your computer, so no Cloudflare account is needed. Your phone and computer must be on the same Wi-Fi.

## You need
- Node.js 22 or newer on your computer.
- The **Expo Go** app on your phone (App Store / Google Play).
- An Anthropic API key from the Claude Console. Set a monthly spend limit on its workspace.

## Steps

1. Get the code and install packages (once):

   ```bash
   git clone https://github.com/egesudo/winrizz.git
   cd winrizz
   npm install
   ```

2. Put the key in `apps/api/.dev.vars` (this file is git-ignored and never leaves your computer):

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
- Every analysis is a real Claude call and costs money (default model: Opus 5.5, effort medium).
- The free daily limit in the app is 3 analyses (a placeholder number). To reset it during testing, delete and reinstall Expo Go's data for the app, or wait until the next day.
- Screenshot reading (Phase 4) will need a development build; Expo Go is enough until then.
