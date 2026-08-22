export type Letter = "C" | "D" | "E" | "F" | "G" | "A" | "B";
export type Accidental = "bb" | "b" | "" | "#" | "##";
export type TriadQuality = "Major" | "Minor" | "Diminished" | "Augmented";
export type KeyMode = "Major" | "Minor";

export interface ParsedNote {
  letter: Letter;
  accidental: Accidental;
  semitone: number;
}

export interface TriadCard {
  type: "triad";
  root: ParsedNote;
  quality: TriadQuality;
  prompt: string;
  answer: string[];
  answerDisplay: string;
}

export interface ScaleDegreeCard {
  type: "scaleDegree";
  keyRoot: ParsedNote;
  keyMode: KeyMode;
  degree: number;
  degreeLabel: string;
  prompt: string;
  answer: string;
}

export type FlashcardContent = TriadCard | ScaleDegreeCard;

const LETTERS: Letter[] = ["C", "D", "E", "F", "G", "A", "B"];

const LETTER_SEMITONES: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const ACCIDENTAL_OFFSET: Record<Accidental, number> = {
  bb: -2,
  b: -1,
  "": 0,
  "#": 1,
  "##": 2,
};

const TRIAD_INTERVALS: Record<TriadQuality, [number, number]> = {
  Major: [4, 3],
  Minor: [3, 4],
  Diminished: [3, 3],
  Augmented: [4, 4],
};

const MAJOR_KEY_SIGNATURES: Record<number, Accidental[]> = {
  0: [],
  1: ["#"],
  2: ["#", "#"],
  3: ["#", "#", "#"],
  4: ["#", "#", "#", "#"],
  5: ["#", "#", "#", "#", "#"],
  6: ["#", "#", "#", "#", "#", "#"],
  7: ["#", "#", "#", "#", "#", "#", "#"],
  [-1]: ["b"],
  [-2]: ["b", "b"],
  [-3]: ["b", "b", "b"],
  [-4]: ["b", "b", "b", "b"],
  [-5]: ["b", "b", "b", "b", "b"],
  [-6]: ["b", "b", "b", "b", "b", "b"],
  [-7]: ["b", "b", "b", "b", "b", "b", "b"],
};

const SCALE_DEGREE_NAMES: Record<number, string> = {
  1: "Tonic",
  2: "Supertonic",
  3: "Mediant",
  4: "Subdominant",
  5: "Dominant",
  6: "Submediant",
  7: "Leading Tone",
};

const ROOTS: ParsedNote[] = [
  parseNote("C"),
  parseNote("C#"),
  parseNote("D"),
  parseNote("Eb"),
  parseNote("E"),
  parseNote("F"),
  parseNote("F#"),
  parseNote("G"),
  parseNote("Ab"),
  parseNote("A"),
  parseNote("Bb"),
  parseNote("B"),
];

const TRIAD_QUALITIES: TriadQuality[] = [
  "Major",
  "Minor",
  "Diminished",
  "Augmented",
];

const KEY_ROOTS: ParsedNote[] = ROOTS;
const KEY_MODES: KeyMode[] = ["Major", "Minor"];
const SCALE_DEGREES = [1, 2, 3, 4, 5, 6, 7] as const;

export function parseNote(input: string): ParsedNote {
  const trimmed = input.trim();
  const match = trimmed.match(/^([A-Ga-g])(bb|##|b|#)?$/);
  if (!match) {
    throw new Error(`Invalid note: ${input}`);
  }

  const letter = match[1].toUpperCase() as Letter;
  const accidental = (match[2] ?? "") as Accidental;
  const semitone =
    (LETTER_SEMITONES[letter] + ACCIDENTAL_OFFSET[accidental] + 12) % 12;

  return { letter, accidental, semitone };
}

export function formatNote(note: ParsedNote): string {
  return `${note.letter}${note.accidental}`;
}

export function normalizeNoteInput(input: string): string {
  return input.trim().replace(/\s+/g, "");
}

export function notesMatch(userInput: string, expected: string): boolean {
  try {
    const user = parseNote(normalizeNoteInput(userInput));
    const target = parseNote(normalizeNoteInput(expected));
    return user.semitone === target.semitone && user.letter === target.letter;
  } catch {
    return false;
  }
}

export function noteNamesMatch(userInput: string, expected: string): boolean {
  try {
    const user = parseNote(normalizeNoteInput(userInput));
    const target = parseNote(normalizeNoteInput(expected));
    return user.semitone === target.semitone;
  } catch {
    return false;
  }
}

function letterIndex(letter: Letter): number {
  return LETTERS.indexOf(letter);
}

function letterAt(index: number): Letter {
  return LETTERS[((index % 7) + 7) % 7];
}

function accidentalForLetter(
  letter: Letter,
  targetSemitone: number,
  preferFlats: boolean
): Accidental {
  const natural = LETTER_SEMITONES[letter];
  const options: Accidental[] = ["bb", "b", "", "#", "##"];

  const valid = options.filter((acc) => {
    const semitone = (natural + ACCIDENTAL_OFFSET[acc] + 12) % 12;
    return semitone === targetSemitone;
  });

  if (valid.length === 0) {
    throw new Error(`Cannot spell ${targetSemitone} on letter ${letter}`);
  }

  if (valid.length === 1) {
    return valid[0];
  }

  const flatPreference: Accidental[] = ["b", "bb", "", "#", "##"];
  const sharpPreference: Accidental[] = ["#", "##", "", "b", "bb"];
  const order = preferFlats ? flatPreference : sharpPreference;

  for (const acc of order) {
    if (valid.includes(acc)) {
      return acc;
    }
  }

  return valid[0];
}

function preferFlatsForRoot(root: ParsedNote): boolean {
  if (root.accidental === "b" || root.accidental === "bb") {
    return true;
  }
  if (root.accidental === "#" || root.accidental === "##") {
    return false;
  }
  return ["F", "Bb", "Eb", "Ab", "Db", "Gb"].some((name) => {
    try {
      return parseNote(name).semitone === root.semitone;
    } catch {
      return false;
    }
  }) || [5, 10, 3, 8, 1, 6].includes(root.semitone);
}

function spellPitchClass(
  letter: Letter,
  targetSemitone: number,
  preferFlats: boolean
): ParsedNote {
  const accidental = accidentalForLetter(letter, targetSemitone, preferFlats);
  return {
    letter,
    accidental,
    semitone: targetSemitone,
  };
}

export function spellTriad(rootInput: string, quality: TriadQuality): ParsedNote[] {
  const root = parseNote(rootInput);
  const preferFlats = preferFlatsForRoot(root);
  const [thirdInterval, fifthInterval] = TRIAD_INTERVALS[quality];

  const rootLetterIndex = letterIndex(root.letter);
  const thirdLetter = letterAt(rootLetterIndex + 2);
  const fifthLetter = letterAt(rootLetterIndex + 4);

  const thirdSemitone = (root.semitone + thirdInterval) % 12;
  const fifthSemitone = (root.semitone + thirdInterval + fifthInterval) % 12;

  return [
    root,
    spellPitchClass(thirdLetter, thirdSemitone, preferFlats),
    spellPitchClass(fifthLetter, fifthSemitone, preferFlats),
  ];
}

function getKeySignature(root: ParsedNote, mode: KeyMode): Accidental[] {
  const majorRoot = mode === "Major" ? root : relativeMajor(root);
  const signatureIndex = majorKeySignatureIndex(majorRoot);
  return MAJOR_KEY_SIGNATURES[signatureIndex] ?? [];
}

function relativeMajor(minorRoot: ParsedNote): ParsedNote {
  const majorLetter = letterAt(letterIndex(minorRoot.letter) + 2);
  const targetSemitone = (minorRoot.semitone + 3) % 12;
  const preferFlats = preferFlatsForRoot(minorRoot);
  return spellPitchClass(majorLetter, targetSemitone, preferFlats);
}

function majorKeySignatureIndex(root: ParsedNote): number {
  const sharpRoots = ["C", "G", "D", "A", "E", "B", "F#", "C#"];
  const flatRoots = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];

  const asString = formatNote(root);
  const sharpIndex = sharpRoots.indexOf(asString);
  if (sharpIndex >= 0) {
    return sharpIndex;
  }

  const flatIndex = flatRoots.indexOf(asString);
  if (flatIndex >= 0) {
    return flatIndex === 0 ? 0 : -flatIndex;
  }

  return root.accidental === "b" || root.accidental === "bb" ? -1 : 1;
}

function scalePattern(mode: KeyMode): number[] {
  if (mode === "Major") {
    return [0, 2, 4, 5, 7, 9, 11];
  }
  return [0, 2, 3, 5, 7, 8, 10];
}

export function getScaleNotes(rootInput: string, mode: KeyMode): ParsedNote[] {
  const root = parseNote(rootInput);
  const pattern = scalePattern(mode);
  const signature = getKeySignature(root, mode);
  const preferFlats = signature.includes("b") || preferFlatsForRoot(root);

  return pattern.map((interval, index) => {
    const letter = letterAt(letterIndex(root.letter) + index);
    const semitone = (root.semitone + interval) % 12;
    return spellPitchClass(letter, semitone, preferFlats);
  });
}

export function getScaleDegree(
  keyRootInput: string,
  mode: KeyMode,
  degree: number
): ParsedNote {
  if (degree < 1 || degree > 7 || !Number.isInteger(degree)) {
    throw new Error(`Invalid scale degree: ${degree}`);
  }

  const scale = getScaleNotes(keyRootInput, mode);
  return scale[degree - 1];
}

export function formatDegreeLabel(degree: number): string {
  return SCALE_DEGREE_NAMES[degree] ?? `Degree ${degree}`;
}

export function generateTriadCard(
  rootInput: string,
  quality: TriadQuality
): TriadCard {
  const root = parseNote(rootInput);
  const notes = spellTriad(rootInput, quality);
  const answer = notes.map(formatNote);

  return {
    type: "triad",
    root,
    quality,
    prompt: `Spell ${formatNote(root)} ${quality}`,
    answer,
    answerDisplay: answer.join(" "),
  };
}

export function generateScaleDegreeCard(
  keyRootInput: string,
  mode: KeyMode,
  degree: number
): ScaleDegreeCard {
  const keyRoot = parseNote(keyRootInput);
  const note = getScaleDegree(keyRootInput, mode, degree);
  const degreeLabel = formatDegreeLabel(degree);
  const ordinal = degree === 1 ? "1st" : degree === 2 ? "2nd" : degree === 3 ? "3rd" : `${degree}th`;

  return {
    type: "scaleDegree",
    keyRoot,
    keyMode: mode,
    degree,
    degreeLabel,
    prompt: `What is the ${ordinal} (${degreeLabel}) of ${formatNote(keyRoot)} ${mode}?`,
    answer: formatNote(note),
  };
}

export function generateAllTriadCards(): TriadCard[] {
  const cards: TriadCard[] = [];
  for (const root of ROOTS) {
    for (const quality of TRIAD_QUALITIES) {
      cards.push(generateTriadCard(formatNote(root), quality));
    }
  }
  return cards;
}

export function generateAllScaleDegreeCards(): ScaleDegreeCard[] {
  const cards: ScaleDegreeCard[] = [];
  for (const keyRoot of KEY_ROOTS) {
    for (const mode of KEY_MODES) {
      for (const degree of SCALE_DEGREES) {
        cards.push(generateScaleDegreeCard(formatNote(keyRoot), mode, degree));
      }
    }
  }
  return cards;
}

export function validateTriadAnswer(
  userNotes: string[],
  expectedNotes: string[]
): boolean {
  if (userNotes.length !== expectedNotes.length) {
    return false;
  }

  return expectedNotes.every((expected, index) =>
    notesMatch(userNotes[index] ?? "", expected)
  );
}

export function validateFlashcardAnswer(
  userNotes: string[],
  content: FlashcardContent
): boolean {
  if (content.type === "triad") {
    return validateTriadAnswer(userNotes, content.answer);
  }

  const userAnswer = userNotes[0] ?? "";
  if (!userAnswer.trim()) {
    return false;
  }

  return noteNamesMatch(userAnswer, content.answer);
}

export function getPitchClasses(notes: ParsedNote[]): number[] {
  return notes.map((note) => note.semitone);
}

export { ROOTS, TRIAD_QUALITIES, KEY_ROOTS, KEY_MODES, SCALE_DEGREES };
