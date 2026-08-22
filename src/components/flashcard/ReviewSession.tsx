"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatContentAnswer,
  getContentNotes,
  PitchKeyboard,
  useAudioOnReveal,
} from "@/components/flashcard/PitchKeyboard";
import { validateFlashcardAnswer } from "@/lib/musicTheory";
import { previewIntervals, type Rating } from "@/lib/srsEngine";
import { useDeckStore } from "@/store/deckStore";

const GRADE_LABELS: Record<Rating, string> = {
  1: "Again",
  2: "Hard",
  3: "Good",
  4: "Easy",
};

export function ReviewSession({ deckId }: { deckId: string }) {
  const router = useRouter();
  const startSession = useDeckStore((s) => s.startSession);
  const endSession = useDeckStore((s) => s.endSession);
  const revealAnswer = useDeckStore((s) => s.revealAnswer);
  const gradeCurrent = useDeckStore((s) => s.gradeCurrent);
  const settings = useDeckStore((s) => s.settings);
  const session = useDeckStore((s) => s.session);
  const getCurrentContent = useDeckStore((s) => s.getCurrentContent);
  const getCurrentCard = useDeckStore((s) => s.getCurrentCard);

  const [inputNotes, setInputNotes] = useState<string[]>([]);
  const [inputSubmitted, setInputSubmitted] = useState(false);
  const [inputCorrect, setInputCorrect] = useState<boolean | null>(null);

  const content = getCurrentContent();
  const card = getCurrentCard();
  const deck = useDeckStore((s) => s.decks.find((d) => d.id === deckId));

  useEffect(() => {
    startSession(deckId);
    return () => endSession();
  }, [deckId, startSession, endSession]);

  const answerNotes = useMemo(
    () => (content ? getContentNotes(content) : []),
    [content]
  );

  useAudioOnReveal(answerNotes, settings.playAudioOnReveal, session.revealed);

  const intervals = useMemo(
    () => (card ? previewIntervals(card) : null),
    [card]
  );

  const resetInput = useCallback(() => {
    setInputNotes([]);
    setInputSubmitted(false);
    setInputCorrect(null);
  }, []);

  useEffect(() => {
    resetInput();
  }, [content, resetInput]);

  const handleGrade = useCallback(
    (rating: Rating) => {
      gradeCurrent(rating);
      resetInput();
    },
    [gradeCurrent, resetInput]
  );

  const handleReveal = useCallback(() => {
    if (settings.reviewMode === "input" && !inputSubmitted && content) {
      const correct = validateFlashcardAnswer(inputNotes, content);
      setInputSubmitted(true);
      setInputCorrect(correct);
    }
    revealAnswer();
  }, [
    content,
    inputNotes,
    inputSubmitted,
    revealAnswer,
    settings.reviewMode,
  ]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement) return;

      if (event.code === "Space") {
        event.preventDefault();
        if (!session.revealed) {
          handleReveal();
        }
        return;
      }

      if (session.revealed && ["1", "2", "3", "4"].includes(event.key)) {
        event.preventDefault();
        handleGrade(Number(event.key) as Rating);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleGrade, handleReveal, session.revealed]);

  if (!content || !card) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">Session Complete</h1>
        <p className="mt-3 text-zinc-400">
          You reviewed {session.reviewedCount} cards in {deck?.name ?? "this deck"}.
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-8 rounded-lg bg-indigo-500 px-5 py-3 font-medium hover:bg-indigo-400"
        >
          Back to Decks
        </button>
      </div>
    );
  }

  const slots = content.type === "triad" ? 3 : 1;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col px-4 py-8">
      <div className="mb-6 flex items-center justify-between text-sm text-zinc-400">
        <span>{deck?.name}</span>
        <span>{session.reviewedCount} reviewed</span>
      </div>

      <div className="flex flex-1 flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-8 shadow-xl">
        <p className="text-sm uppercase tracking-widest text-indigo-300">
          {content.type === "triad" ? "Triad Spelling" : "Scale Degree"}
        </p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">
          {content.prompt}
        </h1>

        {settings.reviewMode === "input" && !session.revealed && (
          <div className="mt-10 space-y-6">
            <PitchKeyboard
              value={inputNotes}
              onChange={setInputNotes}
              slots={slots}
            />
            <button
              type="button"
              onClick={handleReveal}
              className="rounded-lg bg-indigo-500 px-5 py-3 font-medium hover:bg-indigo-400"
            >
              Check Answer (Space)
            </button>
          </div>
        )}

        {settings.reviewMode === "selfGrade" && !session.revealed && (
          <div className="mt-auto pt-16">
            <button
              type="button"
              onClick={handleReveal}
              className="w-full rounded-lg border border-zinc-700 px-5 py-4 text-lg hover:bg-zinc-900"
            >
              Show Answer (Space)
            </button>
          </div>
        )}

        {session.revealed && (
          <div className="mt-10 space-y-6">
            {settings.reviewMode === "input" && inputCorrect != null && (
              <p
                className={`text-lg font-medium ${
                  inputCorrect ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {inputCorrect
                  ? content.type === "triad"
                    ? "Correct spelling."
                    : "Correct."
                  : content.type === "triad"
                    ? "Incorrect spelling."
                    : "Incorrect."}
              </p>
            )}

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
              <p className="text-sm text-zinc-400">Answer</p>
              <p className="mt-2 font-mono text-3xl text-indigo-200">
                {formatContentAnswer(content)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {([1, 2, 3, 4] as Rating[]).map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleGrade(rating)}
                  className="rounded-lg border border-zinc-700 px-4 py-4 text-left hover:bg-zinc-900"
                >
                  <span className="block text-sm text-zinc-400">{rating}</span>
                  <span className="block font-semibold">{GRADE_LABELS[rating]}</span>
                  {intervals && (
                    <span className="mt-1 block text-xs text-zinc-500">
                      {intervals[rating]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Space to reveal · 1–4 to grade
      </p>
    </div>
  );
}
