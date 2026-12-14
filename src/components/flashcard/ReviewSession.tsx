"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { KeySignatureStaff } from "@/components/flashcard/KeySignatureStaff";
import { LedgerLineStaff } from "@/components/flashcard/LedgerLineStaff";
import {
  formatContentAnswer,
  PitchKeyboard,
} from "@/components/flashcard/PitchKeyboard";
import {
  CHURCH_MODES,
  validateFlashcardAnswer,
  type ChurchMode,
  type FlashcardContent,
} from "@/lib/musicTheory";
import { previewIntervals, type Rating } from "@/lib/srsEngine";
import { formatStudyDuration } from "@/lib/studyTime";
import { useDeckStore, useStoreHydrated } from "@/store/deckStore";
import { useStudyTimer } from "@/store/useStudyTimer";

const GRADE_LABELS: Record<Rating, string> = {
  1: "Again",
  2: "Hard",
  3: "Good",
  4: "Easy",
};

function canCheckInput(content: FlashcardContent): boolean {
  if (content.type === "modeFormula") {
    return (
      content.promptKind === "identifySteps" ||
      content.promptKind === "identifyDegrees"
    );
  }
  return true;
}

function contentTypeLabel(content: FlashcardContent): string {
  if (content.type === "triad") {
    return content.answer.length === 4 ? "Seventh Spelling" : "Triad Spelling";
  }
  if (content.type === "diatonicChord") {
    return content.kind === "seventh" ? "Seventh in Key" : "Triad in Key";
  }
  if (content.type === "keySignature") return "Key Signature";
  if (content.type === "modeFormula") return "Mode Formula";
  if (content.type === "ledgerLine") return "Ledger Lines";
  return "Scale Degree";
}

export function ReviewSession({ deckId }: { deckId: string }) {
  const router = useRouter();
  const hydrated = useStoreHydrated();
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
  const [octave, setOctave] = useState(4);

  const content = getCurrentContent();
  const card = getCurrentCard();
  const deck = useDeckStore((s) => s.decks.find((d) => d.id === deckId));
  const studying =
    hydrated &&
    session.activeDeckId === deckId &&
    session.currentCardId != null;
  const todayStudyMs = useStudyTimer(studying);

  useEffect(() => {
    if (!hydrated) return;
    startSession(deckId);
    return () => endSession();
  }, [deckId, startSession, endSession, hydrated]);

  const intervals = useMemo(
    () => (card ? previewIntervals(card) : null),
    [card]
  );

  const resetInput = useCallback(() => {
    setInputNotes([]);
    setInputSubmitted(false);
    setInputCorrect(null);
    setOctave(4);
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
    if (
      settings.reviewMode === "input" &&
      content?.type !== "diatonicChord" &&
      !inputSubmitted &&
      content
    ) {
      if (canCheckInput(content)) {
        const notes =
          content.type === "ledgerLine"
            ? [`${(inputNotes[0] ?? "").replace(/\d/g, "")}${octave}`]
            : inputNotes;
        setInputCorrect(validateFlashcardAnswer(notes, content));
      }
      setInputSubmitted(true);
    }
    revealAnswer();
  }, [
    content,
    inputNotes,
    inputSubmitted,
    octave,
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

  if (!hydrated || session.activeDeckId !== deckId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-zinc-400">
        Loading review…
      </div>
    );
  }

  if (!content || !card) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold">
          {session.reviewedCount === 0 ? "You're Caught Up" : "Session Complete"}
        </h1>
        <p className="mt-3 text-zinc-400">
          {session.reviewedCount === 0
            ? `No cards are due in ${deck?.name ?? "this deck"} right now.`
            : `You reviewed ${session.reviewedCount} cards in ${deck?.name ?? "this deck"}.`}
        </p>
        <p className="mt-2 font-mono text-sm text-indigo-300">
          Today {formatStudyDuration(todayStudyMs)}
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

  const recallOnly =
    settings.reviewMode === "selfGrade" || content.type === "diatonicChord";
  const slots =
    content.type === "triad"
      ? content.answer.length
      : content.type === "keySignature" && content.promptKind === "spell"
        ? content.signature.notes.length
        : content.type === "modeFormula"
          ? 0
          : 1;
  const showPromptStaff =
    (content.type === "keySignature" && content.promptKind === "identify") ||
    content.type === "ledgerLine";
  const showModeChips =
    content.type === "modeFormula" &&
    (content.promptKind === "identifySteps" ||
      content.promptKind === "identifyDegrees");
  const typeLabel = contentTypeLabel(content);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col px-4 py-8">
      <div className="mb-6 flex items-center justify-between text-sm text-zinc-400">
        <span>{deck?.name}</span>
        <span className="font-mono">
          {formatStudyDuration(todayStudyMs)} today · {session.reviewedCount}{" "}
          reviewed
        </span>
      </div>

      <div className="flex flex-1 flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-8 shadow-xl">
        <p className="text-sm uppercase tracking-widest text-indigo-300">
          {typeLabel}
        </p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">
          {content.prompt}
        </h1>

        {showPromptStaff && (
          <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-5">
            {content.type === "keySignature" ? (
              <KeySignatureStaff signature={content.signature} />
            ) : content.type === "ledgerLine" ? (
              <LedgerLineStaff
                clef={content.clef}
                staffStep={content.staffStep}
              />
            ) : null}
          </div>
        )}

        {!recallOnly && !session.revealed && (
          <div className="mt-10 space-y-6">
            {slots > 0 && (
              <PitchKeyboard
                value={inputNotes}
                onChange={setInputNotes}
                slots={slots}
              />
            )}
            {content.type === "ledgerLine" && (
              <div className="flex flex-wrap gap-2">
                {[2, 3, 4, 5, 6].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setOctave(value)}
                    className={`rounded-md px-3 py-2 text-sm font-medium ${
                      octave === value
                        ? "bg-indigo-500 text-white"
                        : "border border-zinc-700 hover:bg-zinc-900"
                    }`}
                  >
                    {value}
                  </button>
                ))}
                <span className="self-center text-sm text-zinc-500">octave</span>
              </div>
            )}
            {showModeChips && (
              <div className="flex flex-wrap gap-2">
                {CHURCH_MODES.map((mode: ChurchMode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setInputNotes([mode])}
                    className={`rounded-md px-3 py-2 text-sm font-medium ${
                      inputNotes[0] === mode
                        ? "bg-indigo-500 text-white"
                        : "border border-zinc-700 hover:bg-zinc-900"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            )}
            {content.type === "modeFormula" && !showModeChips && (
              <p className="text-sm text-zinc-400">
                Recite the formula, then check to reveal it.
              </p>
            )}
            {content.type === "keySignature" &&
              content.promptKind === "spell" &&
              content.signature.notes.length === 0 && (
                <p className="text-sm text-zinc-400">
                  This key has no accidentals. Check to confirm.
                </p>
              )}
            <button
              type="button"
              onClick={handleReveal}
              className="rounded-lg bg-indigo-500 px-5 py-3 font-medium hover:bg-indigo-400"
            >
              Check Answer (Space)
            </button>
          </div>
        )}

        {recallOnly && !session.revealed && (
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
            {!recallOnly && inputCorrect != null && (
              <p
                className={`text-lg font-medium ${
                  inputCorrect ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {content.type === "triad"
                  ? inputCorrect
                    ? "Correct spelling."
                    : "Incorrect spelling."
                  : inputCorrect
                    ? "Correct."
                    : "Incorrect."}
              </p>
            )}

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
              <p className="text-sm text-zinc-400">Answer</p>
              <p className="mt-2 font-mono text-3xl text-indigo-200">
                {formatContentAnswer(content)}
              </p>
              {content.type === "modeFormula" && (
                <div className="mt-4 space-y-1 font-mono text-lg text-zinc-300">
                  <p>{content.steps.join(" – ")}</p>
                  <p>{content.degrees.join(" ")}</p>
                  <p className="text-sm text-zinc-500">
                    {content.majorDegree === 1
                      ? "1st"
                      : content.majorDegree === 2
                        ? "2nd"
                        : content.majorDegree === 3
                          ? "3rd"
                          : `${content.majorDegree}th`}{" "}
                    mode of major
                  </p>
                </div>
              )}
              {content.type === "keySignature" && (
                <div className="mt-5">
                  <KeySignatureStaff
                    signature={content.signature}
                    showAccidentalNotes
                  />
                </div>
              )}
              {content.type === "ledgerLine" && (
                <div className="mt-5">
                  <LedgerLineStaff
                    clef={content.clef}
                    staffStep={content.staffStep}
                    label={content.answer}
                  />
                </div>
              )}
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
