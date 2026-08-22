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

1. Create a Firebase project and enable **Anonymous** sign-in (Authentication → Sign-in method).
2. Create a Firestore database.
3. Deploy rules from `firebase/firestore.rules` (users can only read/write their own progress).
4. Copy `.env.example` to `.env.local` and fill in your web app config from Firebase console.

Without env vars, the app runs locally with LocalStorage only.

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
