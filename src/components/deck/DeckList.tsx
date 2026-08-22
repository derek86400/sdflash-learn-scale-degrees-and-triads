"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Layers, Music2, Play, Volume2, VolumeX } from "lucide-react";
import { useDeckStore } from "@/store/deckStore";

const deckIcons: Record<string, ReactNode> = {
  triads: <Music2 className="h-5 w-5" />,
  "scale-degrees": <Layers className="h-5 w-5" />,
  main: <BookOpen className="h-5 w-5" />,
};

export function DeckList() {
  const decks = useDeckStore((s) => s.decks);
  const getStats = useDeckStore((s) => s.getStats);
  const settings = useDeckStore((s) => s.settings);
  const setReviewMode = useDeckStore((s) => s.setReviewMode);
  const setPlayAudioOnReveal = useDeckStore((s) => s.setPlayAudioOnReveal);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-10">
        <p className="text-sm uppercase tracking-widest text-indigo-300">
          SDFlash
        </p>
        <h1 className="mt-2 text-4xl font-bold">Music Theory SRS</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">
          Speed-drill triads and scale degrees with Anki-style scheduling,
          keyboard shortcuts, and strict note spelling.
        </p>
      </header>

      <section className="mb-10 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-lg font-semibold">Settings</h2>
        <div className="mt-4 space-y-6">
          <div>
            <p className="text-sm text-zinc-400">Review mode</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {(["selfGrade", "input"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setReviewMode(mode)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium ${
                    settings.reviewMode === mode
                      ? "bg-indigo-500 text-white"
                      : "border border-zinc-700 hover:bg-zinc-900"
                  }`}
                >
                  {mode === "selfGrade" ? "Self-Grade" : "Input + Keyboard"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-zinc-400">Answer audio</p>
            <button
              type="button"
              onClick={() => setPlayAudioOnReveal(!settings.playAudioOnReveal)}
              className={`mt-3 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                settings.playAudioOnReveal
                  ? "bg-indigo-500 text-white"
                  : "border border-zinc-700 hover:bg-zinc-900"
              }`}
            >
              {settings.playAudioOnReveal ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              {settings.playAudioOnReveal ? "Play on reveal" : "Audio off"}
            </button>
            <p className="mt-2 text-xs text-zinc-500">
              Plays chord or note when the answer is revealed.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {decks.map((deck) => {
          const stats = getStats(deck.id);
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
                Study Now
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
