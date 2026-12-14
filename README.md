# SDFlash

An Anki-inspired spaced repetition flashcard app for music theory speed-drilling.

## Features

- **Triads**: Major, minor, augmented, and diminished triads on every root, then every degree's triad in each major and minor key
- **7ths**: Major 7, minor 7, and dominant 7 chords on every root, then every degree's seventh chord in each major and minor key
- **Combined Drill**: Every exercise in the app, mixed together
- **Scale Degrees**: Identify diatonic degrees in major and minor keys
- **Key Signatures**: Read signatures on a treble staff and name the accidental notes on those same lines and spaces
- **Mode Formulas**: Identify and spell church-mode whole/half-step and scale-degree formulas
- **Ledger Lines**: Name notes on ledger lines above and below the treble and bass staves
- **SRS Engine**: SM-2-style scheduler with New, Learning, Review, and Relearning states
- **Review Modes**: Self-grade or typed input with an interactive pitch keyboard
- **Keyboard Shortcuts**: Space to reveal, 1–4 to grade
- **Persistence**: Review progress is stored on this device (browser LocalStorage / app storage)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start development server
- `npm run build` — production static export to `out/`
- `npm start` — serve the exported `out/` folder (this app uses `output: "export"`, so `next start` cannot be used)
- `npm run test` — run Vitest unit tests
- `npm run lint` — ESLint

## Architecture

- `src/lib/musicTheory.ts` — note parsing, triad spelling, scale degree, key signature, mode, and ledger-line generation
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
