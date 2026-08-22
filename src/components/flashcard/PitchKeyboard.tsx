"use client";

import { useEffect, useMemo, useState } from "react";
import type { FlashcardContent, ParsedNote } from "@/lib/musicTheory";
import { formatNote } from "@/lib/musicTheory";

const WHITE_KEYS: ParsedNote["letter"][] = ["C", "D", "E", "F", "G", "A", "B"];
const ACCIDENTALS = ["", "b", "#"] as const;

interface PitchKeyboardProps {
  value: string[];
  onChange: (notes: string[]) => void;
  slots?: number;
  disabled?: boolean;
}

export function PitchKeyboard({
  value,
  onChange,
  slots = 3,
  disabled = false,
}: PitchKeyboardProps) {
  const [activeSlot, setActiveSlot] = useState(0);

  const paddedValue = useMemo(() => {
    const next = [...value];
    while (next.length < slots) next.push("");
    return next.slice(0, slots);
  }, [value, slots]);

  function updateSlot(index: number, note: string) {
    const next = [...paddedValue];
    next[index] = note;
    onChange(next);
  }

  function handleKeyPress(letter: ParsedNote["letter"], accidental: "" | "b" | "#") {
    if (disabled) return;
    updateSlot(activeSlot, `${letter}${accidental}`);
    if (activeSlot < slots - 1) {
      setActiveSlot(activeSlot + 1);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {paddedValue.map((note, index) => (
          <button
            key={index}
            type="button"
            disabled={disabled}
            onClick={() => setActiveSlot(index)}
            className={`min-w-16 rounded-lg border px-3 py-2 text-center font-mono text-lg ${
              activeSlot === index
                ? "border-indigo-400 bg-indigo-500/20"
                : "border-zinc-700 bg-zinc-900"
            }`}
          >
            {note || "?"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {WHITE_KEYS.map((letter) => (
          <button
            key={letter}
            type="button"
            disabled={disabled}
            onClick={() => handleKeyPress(letter, "")}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-3 font-semibold hover:bg-zinc-800"
          >
            {letter}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {ACCIDENTALS.filter((acc) => acc !== "").map((accidental) => (
          <button
            key={accidental}
            type="button"
            disabled={disabled}
            onClick={() => {
              const letter = paddedValue[activeSlot]?.match(/^([A-G])/)?.[1] as
                | ParsedNote["letter"]
                | undefined;
              if (letter) {
                handleKeyPress(letter, accidental);
              }
            }}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 hover:bg-zinc-800"
          >
            {accidental === "#" ? "♯" : "♭"} apply
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={() => updateSlot(activeSlot, "")}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 hover:bg-zinc-800"
        >
          Clear slot
        </button>
      </div>
    </div>
  );
}

export function useAudioOnReveal(notes: string[], enabled: boolean, revealed: boolean) {
  useEffect(() => {
    if (!enabled || !revealed || notes.length === 0) return;

    const rootNote = notes[0];
    if (!rootNote) return;

    let cancelled = false;
    let synth: import("tone").Synth | null = null;

    async function play() {
      try {
        const Tone = await import("tone");
        if (cancelled) return;
        await Tone.start();
        synth = new Tone.Synth().toDestination();
        const freq = Tone.Frequency(rootNote).toFrequency();
        synth.triggerAttackRelease(freq, 5);
      } catch {
        // Audio is optional for MVP
      }
    }

    void play();

    return () => {
      cancelled = true;
      if (synth) {
        synth.triggerRelease();
        synth.dispose();
      }
    };
  }, [enabled, notes, revealed]);
}

export function formatContentAnswer(content: FlashcardContent): string {
  if (content.type === "triad") {
    return content.answerDisplay;
  }
  return content.answer;
}

export function getContentNotes(content: FlashcardContent): string[] {
  if (content.type === "triad") {
    return content.answer;
  }
  return [content.answer];
}

export { formatNote };
