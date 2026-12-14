import { describe, expect, it } from "vitest";
import {
  formatNote,
  formatNotePretty,
  chordIntroductionRank,
  generateAllDiatonicChordCards,
  generateAllKeySignatureCards,
  generateAllLedgerLineCards,
  generateAllModeFormulaCards,
  generateAllTriadCards,
  generateDiatonicChordCard,
  generateTriadCard,
  selectActiveChordCards,
  generateScaleDegreeCard,
  generateKeySignatureCard,
  generateModeFormulaCard,
  getKeySignatureInfo,
  getRelativeKey,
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
    expect(triad.map(formatNote)).toEqual(["Ab", "B", "Ebb"]);
  });

  it("respells E#, B#, Fb, and Cb as F, C, E, and B", () => {
    expect(spellTriad("C#", "Major").map(formatNote)).toEqual(["C#", "F", "G#"]);
    expect(spellTriad("E", "Augmented").map(formatNote)).toEqual(["E", "G#", "C"]);
    expect(spellTriad("Ab", "Minor").map(formatNote)).toEqual(["Ab", "B", "Eb"]);
    expect(spellTriad("Bb", "Diminished").map(formatNote)).toEqual([
      "Bb",
      "Db",
      "E",
    ]);
    expect(formatNote(getScaleDegree("C#", "Major", 3))).toBe("F");
    expect(formatNote(getScaleDegree("C#", "Major", 7))).toBe("C");
    expect(formatNote(getScaleDegree("F#", "Major", 7))).toBe("F");
    expect(formatNote(getScaleDegree("Eb", "Minor", 6))).toBe("B");
    expect(formatNote(getScaleDegree("Ab", "Minor", 6))).toBe("E");
  });

  it("spells B Augmented", () => {
    const triad = spellTriad("B", "Augmented");
    expect(triad.map(formatNote)).toEqual(["B", "D#", "F##"]);
  });

  it("spells dominant and major sevenths with four notes", () => {
    expect(spellTriad("C", "Dominant7").map(formatNote)).toEqual([
      "C",
      "E",
      "G",
      "Bb",
    ]);
    expect(spellTriad("C", "Major7").map(formatNote)).toEqual([
      "C",
      "E",
      "G",
      "B",
    ]);
    expect(spellTriad("C", "Minor7").map(formatNote)).toEqual([
      "C",
      "Eb",
      "G",
      "Bb",
    ]);
    expect(spellTriad("F#", "Dominant7").map(formatNote)).toEqual([
      "F#",
      "A#",
      "C#",
      "E",
    ]);
    expect(spellTriad("Eb", "Major7").map(formatNote)).toEqual([
      "Eb",
      "G",
      "Bb",
      "D",
    ]);
    expect(spellTriad("C#", "Major7").map(formatNote)).toEqual([
      "C#",
      "F",
      "G#",
      "C",
    ]);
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

  it("generates 84 triad and seventh cards in learning order", () => {
    const cards = generateAllTriadCards();
    expect(cards).toHaveLength(84);
    expect(cards.slice(0, 12).every((card) => card.quality === "Major")).toBe(
      true
    );
    expect(cards.slice(12, 24).every((card) => card.quality === "Minor")).toBe(
      true
    );
    expect(
      cards.slice(24, 36).every((card) => card.quality === "Augmented")
    ).toBe(true);
    expect(
      cards.slice(36, 48).every((card) => card.quality === "Diminished")
    ).toBe(true);
    expect(cards.slice(48, 60).every((card) => card.quality === "Major7")).toBe(
      true
    );
    expect(cards.slice(60, 72).every((card) => card.quality === "Minor7")).toBe(
      true
    );
    expect(cards.slice(72).every((card) => card.quality === "Dominant7")).toBe(
      true
    );
    expect(cards[0].prompt).toBe("Spell C Major");
    expect(cards[48].prompt).toBe("Spell C Major 7");
    expect(cards[60].prompt).toBe("Spell C Minor 7");
    expect(cards[60].answer).toEqual(["C", "Eb", "G", "Bb"]);
    expect(cards[72].prompt).toBe("Spell C Dominant 7");
    expect(cards[72].answer).toHaveLength(4);
  });

  it("shuffles cards inside a chord group instead of starting on C", () => {
    const majors = generateAllTriadCards().filter(
      (card) => card.quality === "Major"
    );
    const roots = [...majors]
      .sort(
        (a, b) =>
          (chordIntroductionRank(a) ?? 0) - (chordIntroductionRank(b) ?? 0)
      )
      .map((card) => formatNote(card.root));
    expect(roots).not.toEqual([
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
    ]);
    expect(new Set(roots).size).toBe(12);

    const keyTriads = generateAllDiatonicChordCards().filter(
      (card) => card.kind === "triad"
    );
    const keyOrder = [...keyTriads]
      .sort(
        (a, b) =>
          (chordIntroductionRank(a) ?? 0) - (chordIntroductionRank(b) ?? 0)
      )
      .slice(0, 4)
      .map((card) => card.prompt);
    expect(keyOrder).not.toEqual([
      "What is the I chord in C Major?",
      "What is the ii chord in C Major?",
      "What is the iii chord in C Major?",
      "What is the IV chord in C Major?",
    ]);
  });

  it("spells every diatonic triad and seventh in each major and minor key", () => {
    expect(generateDiatonicChordCard("C", "Major", 1, "triad")).toMatchObject({
      prompt: "What is the I chord in C Major?",
      answer: ["C", "E", "G"],
      answerDisplay: "C E G (C Major)",
    });
    expect(generateDiatonicChordCard("C", "Major", 2, "triad").answer).toEqual([
      "D",
      "F",
      "A",
    ]);
    expect(generateDiatonicChordCard("C", "Major", 7, "triad").answer).toEqual([
      "B",
      "D",
      "F",
    ]);
    expect(generateDiatonicChordCard("C", "Major", 5, "seventh")).toMatchObject({
      prompt: "What is the V7 chord in C Major?",
      answer: ["G", "B", "D", "F"],
      answerDisplay: "G B D F (G Dominant 7)",
    });
    expect(generateDiatonicChordCard("C", "Major", 7, "seventh").answer).toEqual([
      "B",
      "D",
      "F",
      "A",
    ]);
    expect(generateDiatonicChordCard("A", "Minor", 1, "triad").answer).toEqual([
      "A",
      "C",
      "E",
    ]);
    expect(generateDiatonicChordCard("A", "Minor", 2, "triad")).toMatchObject({
      prompt: "What is the ii° chord in A Minor?",
      answer: ["B", "D", "F"],
    });
    expect(generateDiatonicChordCard("A", "Minor", 5, "seventh").answer).toEqual([
      "E",
      "G",
      "B",
      "D",
    ]);
    expect(generateDiatonicChordCard("A", "Minor", 7, "seventh")).toMatchObject({
      prompt: "What is the VII7 chord in A Minor?",
      answer: ["G", "B", "D", "F"],
    });
    expect(generateDiatonicChordCard("Eb", "Major", 4, "triad").answer).toEqual([
      "Ab",
      "C",
      "Eb",
    ]);
    expect(generateDiatonicChordCard("F#", "Major", 7, "seventh").answer).toEqual([
      "F",
      "G#",
      "B",
      "D#",
    ]);

    const cards = generateAllDiatonicChordCards();
    expect(cards).toHaveLength(336);
    expect(cards.slice(0, 168).every((card) => card.kind === "triad")).toBe(true);
    expect(cards.slice(168).every((card) => card.kind === "seventh")).toBe(true);
    expect(cards[0].prompt).toBe("What is the I chord in C Major?");
    expect(cards[84].prompt).toBe("What is the i chord in C Minor?");
    expect(cards[168].prompt).toBe("What is the Imaj7 chord in C Major?");

    for (const card of cards) {
      expect(card.answer).toHaveLength(card.kind === "seventh" ? 4 : 3);
      expect(card.answer.join(" ")).not.toMatch(/bb|##/);
      const semitones = card.answer.map((note) => parseNote(note).semitone);
      expect(new Set(semitones).size).toBe(card.answer.length);
    }
  });

  it("keeps key triads locked until major 7ths are learned", () => {
    const chromatic = generateAllTriadCards().map((card) => ({
      contentId: `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
      state: "review" as const,
    }));
    const diatonic = generateAllDiatonicChordCards().map((card) => ({
      contentId: `diatonic:${card.keyRoot.letter}${card.keyRoot.accidental}:${card.keyMode}:${card.degree}:${card.kind}`,
      state: "new" as const,
      kind: card.kind,
    }));
    const content = {
      ...Object.fromEntries(
        generateAllTriadCards().map((card) => [
          `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
          card,
        ])
      ),
      ...Object.fromEntries(
        generateAllDiatonicChordCards().map((card) => [
          `diatonic:${card.keyRoot.letter}${card.keyRoot.accidental}:${card.keyMode}:${card.degree}:${card.kind}`,
          card,
        ])
      ),
    };

    const open = selectActiveChordCards([...chromatic, ...diatonic], content);
    expect(open.some((card) => "kind" in card && card.kind === "triad")).toBe(
      true
    );
    expect(open.some((card) => "kind" in card && card.kind === "seventh")).toBe(
      false
    );

    const majorsStillNew = chromatic.map((card) =>
      card.contentId.endsWith(":Major") ? { ...card, state: "new" } : card
    );
    const locked = selectActiveChordCards(
      [...majorsStillNew, ...diatonic],
      content
    );
    expect(locked.some((card) => card.contentId.startsWith("diatonic:"))).toBe(
      false
    );
  });

  it("keeps later chord qualities locked until the previous group is learned", () => {
    const cards = generateAllTriadCards().map((card) => ({
      contentId: `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
      state: "new",
      quality: card.quality,
    }));
    const content = Object.fromEntries(
      generateAllTriadCards().map((card) => [
        `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
        card,
      ])
    );

    const fresh = selectActiveChordCards(cards, content);
    expect(fresh.every((card) => card.quality === "Major")).toBe(true);
    expect(fresh).toHaveLength(12);

    const majorsLearned = cards.map((card) =>
      card.quality === "Major" ? { ...card, state: "review" } : card
    );
    const minorsOpen = selectActiveChordCards(majorsLearned, content);
    expect(minorsOpen.some((card) => card.quality === "Minor")).toBe(true);
    expect(minorsOpen.some((card) => card.quality === "Augmented")).toBe(false);

    const throughDiminished = cards.map((card) =>
      card.quality === "Major7" ||
      card.quality === "Minor7" ||
      card.quality === "Dominant7"
        ? card
        : { ...card, state: "review" }
    );
    const seventhsOpen = selectActiveChordCards(throughDiminished, content);
    expect(seventhsOpen.some((card) => card.quality === "Major7")).toBe(true);
    expect(seventhsOpen.some((card) => card.quality === "Minor7")).toBe(false);
    expect(seventhsOpen.some((card) => card.quality === "Dominant7")).toBe(false);
  });

  it("starts a sevenths-only set on major 7ths", () => {
    const cards = generateAllTriadCards()
      .filter((card) => card.answer.length === 4)
      .map((card) => ({
        contentId: `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
        state: "new",
        quality: card.quality,
      }));
    const content = Object.fromEntries(
      generateAllTriadCards()
        .filter((card) => card.answer.length === 4)
        .map((card) => [
          `triad:${card.root.letter}${card.root.accidental}:${card.quality}`,
          card,
        ])
    );

    const open = selectActiveChordCards(cards, content);
    expect(open.every((card) => card.quality === "Major7")).toBe(true);
    expect(open).toHaveLength(12);
  });

  it("generates key signature identify and spell cards", () => {
    const identify = generateKeySignatureCard("D", "Major", "identify");
    expect(identify.prompt).toBe("What major key is this?");
    expect(identify.answer).toEqual(["D"]);
    expect(identify.answerDisplay).toContain("D Major");
    expect(identify.answerDisplay).toContain("B Minor");
    expect(identify.signature.notes.map(formatNote)).toEqual(["F#", "C#"]);

    const spell = generateKeySignatureCard("Bb", "Major", "spell");
    expect(spell.prompt).toBe("Which notes are accidentals in B♭ Major?");
    expect(spell.answer).toEqual(["Bb", "Eb"]);
  });

  it("generates 60 key signature cards", () => {
    expect(generateAllKeySignatureCards()).toHaveLength(60);
  });

  it("generates mode formula identify and spell cards", () => {
    const identify = generateModeFormulaCard("Dorian", "identifySteps");
    expect(identify.prompt).toBe("Which mode has the formula W H W W W H W?");
    expect(identify.answer).toBe("Dorian");
    expect(identify.degrees).toEqual(["1", "2", "♭3", "4", "5", "6", "♭7"]);

    const spell = generateModeFormulaCard("Lydian", "spellDegrees");
    expect(spell.prompt).toBe("What is the scale-degree formula for Lydian?");
    expect(spell.answer).toBe("1 2 3 ♯4 5 6 7");
  });

  it("generates 28 mode formula cards", () => {
    expect(generateAllModeFormulaCards()).toHaveLength(28);
  });

  it("generates ledger line cards for treble and bass", () => {
    const cards = generateAllLedgerLineCards();
    expect(cards).toHaveLength(20);
    expect(cards.some((card) => card.answer === "C4" && card.clef === "treble")).toBe(
      true
    );
    expect(cards.some((card) => card.answer === "C4" && card.clef === "bass")).toBe(
      true
    );
    expect(cards.some((card) => card.answer === "A5")).toBe(true);
    expect(cards.some((card) => card.answer === "C2")).toBe(true);
  });
});

describe("key signatures", () => {
  it("returns sharps in circle-of-fifths order", () => {
    expect(getKeySignatureInfo("A", "Major").notes.map(formatNote)).toEqual([
      "F#",
      "C#",
      "G#",
    ]);
  });

  it("returns flats in circle-of-fourths order", () => {
    expect(getKeySignatureInfo("Ab", "Major").notes.map(formatNote)).toEqual([
      "Bb",
      "Eb",
      "Ab",
      "Db",
    ]);
  });

  it("shows E#, B#, Fb, and Cb as F, C, E, and B", () => {
    const sharp = generateKeySignatureCard("F#", "Major", "spell");
    expect(sharp.answer).toEqual(["F#", "C#", "G#", "D#", "A#", "F"]);

    const flat = generateKeySignatureCard("Cb", "Major", "spell");
    expect(flat.prompt).toBe("Which notes are accidentals in C♭ Major?");
    expect(flat.answer).toEqual(["Bb", "Eb", "Ab", "Db", "Gb", "B", "E"]);
  });

  it("uses the relative major signature for minor keys", () => {
    expect(getKeySignatureInfo("F#", "Minor").notes.map(formatNote)).toEqual([
      "F#",
      "C#",
      "G#",
    ]);
  });

  it("has no accidentals for C Major and A Minor", () => {
    expect(getKeySignatureInfo("C", "Major")).toEqual({
      type: "natural",
      count: 0,
      notes: [],
    });
    expect(getKeySignatureInfo("A", "Minor").count).toBe(0);
  });

  it("finds relative keys", () => {
    expect(formatNote(getRelativeKey("Eb", "Major").root)).toBe("C");
    expect(getRelativeKey("Eb", "Major").mode).toBe("Minor");
    expect(formatNote(getRelativeKey("F#", "Minor").root)).toBe("A");
    expect(formatNotePretty(getRelativeKey("C#", "Major").root)).toBe("A♯");
    expect(formatNotePretty(getRelativeKey("Cb", "Major").root)).toBe("A♭");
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

  it("validates key signature identification by exact tonic spelling", () => {
    const card = generateKeySignatureCard("Eb", "Major", "identify");
    expect(validateFlashcardAnswer(["Eb"], card)).toBe(true);
    expect(validateFlashcardAnswer(["D#"], card)).toBe(false);
  });

  it("validates key signature accidental order", () => {
    const card = generateKeySignatureCard("E", "Major", "spell");
    expect(validateFlashcardAnswer(["F#", "C#", "G#", "D#"], card)).toBe(true);
    expect(validateFlashcardAnswer(["C#", "F#", "G#", "D#"], card)).toBe(false);
  });

  it("accepts an empty answer for C Major accidentals", () => {
    const card = generateKeySignatureCard("C", "Major", "spell");
    expect(validateFlashcardAnswer([], card)).toBe(true);
    expect(validateFlashcardAnswer([""], card)).toBe(true);
    expect(validateFlashcardAnswer(["F#"], card)).toBe(false);
  });

  it("validates mode names and formulas", () => {
    const identify = generateModeFormulaCard("Phrygian", "identifyDegrees");
    expect(validateFlashcardAnswer(["Phrygian"], identify)).toBe(true);
    expect(validateFlashcardAnswer(["Dorian"], identify)).toBe(false);

    const spell = generateModeFormulaCard("Mixolydian", "spellSteps");
    expect(validateFlashcardAnswer(["W W H W W H W"], spell)).toBe(true);
    expect(validateFlashcardAnswer(["W H W W W H W"], spell)).toBe(false);
  });

  it("validates ledger line answers with octave", () => {
    const cards = generateAllLedgerLineCards();
    const middleC = cards.find(
      (card) => card.answer === "C4" && card.clef === "treble"
    );
    expect(middleC).toBeDefined();
    expect(validateFlashcardAnswer(["C4"], middleC!)).toBe(true);
    expect(validateFlashcardAnswer(["C5"], middleC!)).toBe(false);
    expect(validateFlashcardAnswer(["C"], middleC!)).toBe(false);
  });
});
