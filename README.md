# SDFlash

An Anki-inspired spaced repetition flashcard app for music theory speed-drilling.

## Features

- **Triads**: Spell major, minor, diminished, and augmented triads with correct enharmonic spelling
- **Scale Degrees**: Identify diatonic degrees in major and minor keys
- **SRS Engine**: SM-2-style scheduler with New, Learning, Review, and Relearning states
- **Review Modes**: Self-grade or typed input with an interactive pitch keyboard
- **Keyboard Shortcuts**: Space to reveal, 1–4 to grade
- **Persistence**: Review progress in LocalStorage, with optional Firebase cloud sync

## Firebase setup

1. Create a Firebase project and enable **Google** sign-in (Authentication → Sign-in method → Google).
2. Create a Firestore database.
3. Paste rules from `firebase/firestore.rules` into Firestore → Rules → Publish
   (must allow each user to read/write only `users/{theirUid}`).
4. Copy `.env.example` to `.env.local` and fill in your web app config from Firebase console.
5. Under Authentication → Settings → Authorized domains, keep `localhost` for local development.

Without env vars (or while signed out), the app saves progress in LocalStorage only.

### Sign in & transfer progress

- Use **Sign in** in the nav to sign in with Google.
- Your on-device progress is merged into that Firebase account (card-by-card, newest wins).
- After sign-in, reviews sync to the cloud. **Sign out** keeps local data on this device but stops cloud sync.

### Where to find data in Firebase Console

1. Open **Firestore Database** → **Data** (not Realtime Database).
2. Look for collection **`users`**.
3. Open the document whose ID is your Auth UID (Authentication → Users → copy UID).
4. You should see fields: `cards`, `settings`, `updatedAt`.

If the nav says **Sync error**, hover/read the red message and check the browser console for `[sdflash]` logs.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run test` — run Vitest unit tests
- `npm run lint` — ESLint

## Architecture

- `src/lib/musicTheory.ts` — note parsing, triad spelling, scale degree generation
- `src/lib/srsEngine.ts` — spaced repetition scheduling
- `src/store/deckStore.ts` — Zustand store with persistence
- `src/components/flashcard/` — review UI and pitch keyboard

## Keyboard Shortcuts (Review Session)

| Key | Action |
|-----|--------|
| Space | Reveal answer |
| 1 | Again |
| 2 | Hard |
| 3 | Good |
| 4 | Easy |
