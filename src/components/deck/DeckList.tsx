"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { AlignJustify, BookOpen, Clock, Layers, ListMusic, Music2, Play, Repeat } from "lucide-react";
import { SDFlashLogo } from "@/components/brand/SDFlashLogo";
import { TrebleClefIcon } from "@/components/flashcard/KeySignatureStaff";
import { formatStudyDuration, studyTimeForDay } from "@/lib/studyTime";
import { useDeckStore, useStoreHydrated } from "@/store/deckStore";

const deckIcons: Record<string, ReactNode> = {
  triads: <Music2 className="h-5 w-5" />,
  "chords-in-keys": <ListMusic className="h-5 w-5" />,
  "scale-degrees": <Layers className="h-5 w-5" />,
  "key-signatures": <TrebleClefIcon className="h-6 w-2.5" />,
  "mode-formulas": <Repeat className="h-5 w-5" />,
  "ledger-lines": <AlignJustify className="h-5 w-5" />,
  main: <BookOpen className="h-5 w-5" />,
};

const DEFAULT_REVIEW_MODE = "selfGrade" as const;

const EMPTY_STATS = {
  due: 0,
  new: 0,
  learning: 0,
  review: 0,
  total: 0,
};

export function DeckList() {
  const hydrated = useStoreHydrated();
  const decks = useDeckStore((s) => s.decks);
  const getStats = useDeckStore((s) => s.getStats);
  const settings = useDeckStore((s) => s.settings);
  const setReviewMode = useDeckStore((s) => s.setReviewMode);
  const studyTime = useDeckStore((s) => s.studyTime);

  const reviewMode = hydrated ? settings.reviewMode : DEFAULT_REVIEW_MODE;
  const todayStudyMs = hydrated ? studyTimeForDay(studyTime) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-10">
        <div className="mb-4">
          <SDFlashLogo size="lg" />
        </div>
        <p className="text-sm uppercase tracking-widest text-indigo-300">
          SDFlash
        </p>
        <h1 className="mt-2 text-xl font-bold leading-tight md:text-2xl">
          Music Theory Speed Drill
        </h1>
        <p className="mt-1.5 text-base font-bold tracking-wide text-zinc-300 md:text-lg">
          Spaced Repetition
        </p>
        <p className="mt-3 max-w-2xl text-zinc-400">
          Speed-drill chord spelling, triads and sevenths in every key, scale degrees,
          key signatures, mode formulas, and ledger lines.
        </p>
      </header>

      <section className="mb-10 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="mb-6 flex items-center gap-3 text-indigo-300">
          <Clock className="h-5 w-5" />
          <div>
            <p className="text-sm uppercase tracking-widest">Studied today</p>
            <p className="mt-1 font-mono text-3xl font-semibold text-white">
              {formatStudyDuration(todayStudyMs)}
            </p>
          </div>
        </div>
        <h2 className="text-lg font-semibold">Review Mode</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {(["selfGrade", "input"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setReviewMode(mode)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                reviewMode === mode
                  ? "bg-indigo-500 text-white"
                  : "border border-zinc-700 hover:bg-zinc-900"
              }`}
            >
              {mode === "selfGrade" ? "Self-Grade" : "Input + Keyboard"}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {decks.map((deck) => {
          const stats = hydrated ? getStats(deck.id) : EMPTY_STATS;
          return (
            <article
              key={deck.id}
              className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-6"
            >
              <div className="flex items-center gap-3 text-indigo-300">
                {deckIcons[deck.id]}
                <h2 className="text-xl font-semibold text-white">{deck.name}</h2>
              </div>
              <p className="mt-3 flex-1 text-sm text-zinc-400">{deck.description}</p>

              <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-zinc-500">Due</dt>
                  <dd className="text-lg font-semibold">{stats.due}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">New</dt>
                  <dd className="text-lg font-semibold">{stats.new}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Learning</dt>
                  <dd className="text-lg font-semibold">{stats.learning}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Review</dt>
                  <dd className="text-lg font-semibold">{stats.review}</dd>
                </div>
              </dl>

              <Link
                href={`/review/${deck.id}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 font-medium hover:bg-indigo-400"
              >
                <Play className="h-4 w-4" />
                {hydrated && stats.due === 0 ? "Caught Up" : "Study Now"}
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
