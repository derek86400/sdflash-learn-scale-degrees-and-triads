import { describe, expect, it } from "vitest";
import {
  formatNote,
  generateAllTriadCards,
  generateTriadCard,
  generateScaleDegreeCard,
  getScaleDegree,
  getScaleNotes,
  notesMatch,
  parseNote,
  spellTriad,
  validateTriadAnswer,
  validateFlashcardAnswer,
} from "./musicTheory";

describe("parseNote", () => {
  it("parses natural and accidental notes", () => {
    expect(formatNote(parseNote("C"))).toBe("C");
    expect(formatNote(parseNote("F#"))).toBe("F#");
    expect(formatNote(parseNote("Bb"))).toBe("Bb");
    expect(formatNote(parseNote("Cb"))).toBe("Cb");
  });
});

describe("spellTriad", () => {
  it("spells C Major correctly", () => {
    const triad = spellTriad("C", "Major");
    expect(triad.map(formatNote)).toEqual(["C", "E", "G"]);
  });

  it("spells F# Minor with sharps", () => {
    const triad = spellTriad("F#", "Minor");
    expect(triad.map(formatNote)).toEqual(["F#", "A", "C#"]);
  });

  it("spells C Minor with Eb not D#", () => {
    const triad = spellTriad("C", "Minor");
    expect(triad.map(formatNote)).toEqual(["C", "Eb", "G"]);
  });

  it("spells Ab Diminished with flats", () => {
    const triad = spellTriad("Ab", "Diminished");
    expect(triad.map(formatNote)).toEqual(["Ab", "Cb", "Ebb"]);
  });

  it("spells B Augmented", () => {
    const triad = spellTriad("B", "Augmented");
    expect(triad.map(formatNote)).toEqual(["B", "D#", "F##"]);
  });

  it("covers all 12 roots for major triads with three distinct letter names", () => {
    const roots = [
      "C",
      "C#",
      "D",
      "Eb",
      "E",
      "F",
      "F#",
      "G",
      "Ab",
      "A",
      "Bb",
      "B",
    ];

    for (const root of roots) {
      const triad = spellTriad(root, "Major");
      expect(triad).toHaveLength(3);
      const letters = triad.map((n) => n.letter);
      expect(new Set(letters).size).toBe(3);
    }
  });
});

describe("scale degrees", () => {
  it("returns Bb as dominant of Eb Major", () => {
    const note = getScaleDegree("Eb", "Major", 5);
    expect(formatNote(note)).toBe("Bb");
  });

  it("returns Eb as flat sixth of G Minor", () => {
    const note = getScaleDegree("G", "Minor", 6);
    expect(formatNote(note)).toBe("Eb");
  });

  it("builds G Major scale", () => {
    expect(getScaleNotes("G", "Major").map(formatNote)).toEqual([
      "G",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F#",
    ]);
  });
});

describe("card generators", () => {
  it("generates triad card content", () => {
    const card = generateTriadCard("F#", "Minor");
    expect(card.prompt).toBe("Spell F# Minor");
    expect(card.answerDisplay).toBe("F# A C#");
  });

  it("generates scale degree card content", () => {
    const card = generateScaleDegreeCard("Eb", "Major", 5);
    expect(card.prompt).toBe("What is the 5th of Eb Major?");
    expect(card.answer).toBe("Bb");
  });

  it("omits functional degree names from prompts", () => {
    const card = generateScaleDegreeCard("D", "Major", 4);
    expect(card.prompt).toBe("What is the 4th of D Major?");
    expect(card.prompt).not.toMatch(/Mediant|Subdominant|Dominant|Tonic/i);
  });

  it("generates 48 triad cards", () => {
    expect(generateAllTriadCards()).toHaveLength(48);
  });
});

describe("answer validation", () => {
  it("matches exact spellings", () => {
    expect(notesMatch("Eb", "Eb")).toBe(true);
    expect(notesMatch("D#", "Eb")).toBe(false);
  });

  it("validates triad answers strictly", () => {
    expect(validateTriadAnswer(["C", "Eb", "G"], ["C", "Eb", "G"])).toBe(true);
    expect(validateTriadAnswer(["C", "D#", "G"], ["C", "Eb", "G"])).toBe(false);
  });

  it("accepts enharmonic equivalents for scale degrees", () => {
    const card = generateScaleDegreeCard("Eb", "Major", 5);
    expect(validateFlashcardAnswer(["A#"], card)).toBe(true);
    expect(validateFlashcardAnswer(["Bb"], card)).toBe(true);
    expect(validateFlashcardAnswer(["A"], card)).toBe(false);
  });

  it("keeps triad spelling strict in flashcard validation", () => {
    const card = generateTriadCard("C", "Minor");
    expect(validateFlashcardAnswer(["C", "Eb", "G"], card)).toBe(true);
    expect(validateFlashcardAnswer(["C", "D#", "G"], card)).toBe(false);
  });
});
