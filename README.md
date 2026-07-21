# LexiMate

Take a photo of a legal document (lease, court notice, contract) and get an
AI-generated plain-language translation, risk score, and flagged-clause
review. Not legal advice.

- **Mobile app** — this directory. Expo + Expo Router.
- **Backend** — [`backend/`](backend/README.md): three independent Spring
  Boot microservices (auth, document/Groq, payments/Paystack).

## Run the app

1. Start the backend first (see [`backend/README.md`](backend/README.md)).
2. Copy `.env.example` to `.env` and point it at your backend (defaults to
   `localhost:8091`/`8092`/`8093`; on a physical device use your machine's
   LAN IP instead of `localhost`).
3. Install dependencies and start Expo:

   ```bash
   npm install
   npx expo start
   ```

Open in a [development build](https://docs.expo.dev/develop/development-builds/introduction/),
an Android emulator, an iOS simulator, or [Expo Go](https://expo.dev/go).
Camera capture requires a real device or simulator with camera support — it
won't work in the web preview.

## Project layout

- `app/(auth)/` — welcome, login, signup (shown when logged out)
- `app/(tabs)/` — home, history, profile (shown when logged in)
- `app/scan.tsx`, `app/result/[id].tsx`, `app/paywall.tsx` — scan flow
- `lib/` — API client, auth context, shared types
- `components/` — shared UI (themed text/view, form input, buttons, badges)

This project uses [file-based routing](https://docs.expo.dev/router/introduction).
