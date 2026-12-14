export type Letter = "C" | "D" | "E" | "F" | "G" | "A" | "B";
export type Accidental = "bb" | "b" | "" | "#" | "##";
export type TriadQuality =
  | "Major"
  | "Minor"
  | "Augmented"
  | "Diminished"
  | "Major7"
  | "Minor7"
  | "Dominant7";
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

export type DiatonicChordKind = "triad" | "seventh";

export interface DiatonicChordCard {
  type: "diatonicChord";
  keyRoot: ParsedNote;
  keyMode: KeyMode;
  degree: number;
  kind: DiatonicChordKind;
  prompt: string;
  answer: string[];
  answerDisplay: string;
}

export interface ScaleDegreeCard {
  type: "scaleDegree";
  keyRoot: ParsedNote;
  keyMode: KeyMode;
  degree: number;
  prompt: string;
  answer: string;
}

export type KeySignatureKind = "sharp" | "flat" | "natural";
export type KeySignaturePromptKind = "identify" | "spell";

export interface KeySignatureInfo {
  type: KeySignatureKind;
  count: number;
  notes: ParsedNote[];
}

export interface KeySignatureCard {
  type: "keySignature";
  promptKind: KeySignaturePromptKind;
  keyRoot: ParsedNote;
  keyMode: KeyMode;
  prompt: string;
  answer: string[];
  answerDisplay: string;
  signature: KeySignatureInfo;
  relativeKey: ParsedNote;
  relativeMode: KeyMode;
}

export type ChurchMode =
  | "Ionian"
  | "Dorian"
  | "Phrygian"
  | "Lydian"
  | "Mixolydian"
  | "Aeolian"
  | "Locrian";

export type ModeFormulaPromptKind =
  | "identifySteps"
  | "identifyDegrees"
  | "spellSteps"
  | "spellDegrees";

export interface ModeFormulaCard {
  type: "modeFormula";
  mode: ChurchMode;
  promptKind: ModeFormulaPromptKind;
  prompt: string;
  answer: string;
  answerDisplay: string;
  steps: string[];
  degrees: string[];
  majorDegree: number;
}

export type StaffClef = "treble" | "bass";

export interface LedgerLineCard {
  type: "ledgerLine";
  clef: StaffClef;
  letter: Letter;
  octave: number;
  staffStep: number;
  prompt: string;
  answer: string;
  answerDisplay: string;
}

export type FlashcardContent =
  | TriadCard
  | DiatonicChordCard
  | ScaleDegreeCard
  | KeySignatureCard
  | ModeFormulaCard
  | LedgerLineCard;

export type ChordStage = TriadQuality | "KeyTriads" | "KeySevenths";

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

const TRIAD_INTERVALS: Record<TriadQuality, number[]> = {
  Major: [4, 3],
  Minor: [3, 4],
  Augmented: [4, 4],
  Diminished: [3, 3],
  Major7: [4, 3, 4],
  Minor7: [3, 4, 3],
  Dominant7: [4, 3, 3],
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

export const CHORD_STAGE_ORDER: ChordStage[] = [
  "Major",
  "Minor",
  "Augmented",
  "Diminished",
  "KeyTriads",
  "Major7",
  "Minor7",
  "Dominant7",
  "KeySevenths",
];

const TRIAD_QUALITIES: TriadQuality[] = [
  "Major",
  "Minor",
  "Augmented",
  "Diminished",
  "Major7",
  "Minor7",
  "Dominant7",
];

const DIATONIC_NUMERALS: Record<KeyMode, Record<DiatonicChordKind, string[]>> = {
  Major: {
    triad: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
    seventh: ["Imaj7", "ii7", "iii7", "IVmaj7", "V7", "vi7", "viiø7"],
  },
  Minor: {
    triad: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
    seventh: ["i7", "iiø7", "IIImaj7", "iv7", "v7", "VImaj7", "VII7"],
  },
};

const DIATONIC_QUALITY_LABELS: Record<
  KeyMode,
  Record<DiatonicChordKind, string[]>
> = {
  Major: {
    triad: [
      "Major",
      "Minor",
      "Minor",
      "Major",
      "Major",
      "Minor",
      "Diminished",
    ],
    seventh: [
      "Major 7",
      "Minor 7",
      "Minor 7",
      "Major 7",
      "Dominant 7",
      "Minor 7",
      "Half-diminished 7",
    ],
  },
  Minor: {
    triad: [
      "Minor",
      "Diminished",
      "Major",
      "Minor",
      "Minor",
      "Major",
      "Major",
    ],
    seventh: [
      "Minor 7",
      "Half-diminished 7",
      "Major 7",
      "Minor 7",
      "Minor 7",
      "Major 7",
      "Dominant 7",
    ],
  },
};

export function chordQualityLabel(quality: TriadQuality): string {
  if (quality === "Dominant7") return "Dominant 7";
  if (quality === "Major7") return "Major 7";
  if (quality === "Minor7") return "Minor 7";
  return quality;
}

export function isSeventhChord(quality: TriadQuality): boolean {
  return quality === "Dominant7" || quality === "Major7" || quality === "Minor7";
}

const KEY_ROOTS: ParsedNote[] = ROOTS;
const KEY_MODES: KeyMode[] = ["Major", "Minor"];
const SCALE_DEGREES = [1, 2, 3, 4, 5, 6, 7] as const;

const SHARP_ORDER = ["F#", "C#", "G#", "D#", "A#", "E#", "B#"] as const;
const FLAT_ORDER = ["Bb", "Eb", "Ab", "Db", "Gb", "Cb", "Fb"] as const;

const KEY_SIGNATURE_MAJORS = [
  "C",
  "G",
  "D",
  "A",
  "E",
  "B",
  "F#",
  "C#",
  "F",
  "Bb",
  "Eb",
  "Ab",
  "Db",
  "Gb",
  "Cb",
] as const;

const KEY_SIGNATURE_MINORS = [
  "A",
  "E",
  "B",
  "F#",
  "C#",
  "G#",
  "D#",
  "A#",
  "D",
  "G",
  "C",
  "F",
  "Bb",
  "Eb",
  "Ab",
] as const;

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

const ACCIDENTAL_SYMBOLS: Record<Accidental, string> = {
  bb: "♭♭",
  b: "♭",
  "": "",
  "#": "♯",
  "##": "♯♯",
};

export function formatNotePretty(note: ParsedNote): string {
  return `${note.letter}${ACCIDENTAL_SYMBOLS[note.accidental]}`;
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

/** E#, B#, Fb, and Cb are shown as F, C, E, and B. */
export function simplifyEnharmonic(note: ParsedNote): ParsedNote {
  if (note.letter === "E" && note.accidental === "#") {
    return { letter: "F", accidental: "", semitone: note.semitone };
  }
  if (note.letter === "B" && note.accidental === "#") {
    return { letter: "C", accidental: "", semitone: note.semitone };
  }
  if (note.letter === "F" && note.accidental === "b") {
    return { letter: "E", accidental: "", semitone: note.semitone };
  }
  if (note.letter === "C" && note.accidental === "b") {
    return { letter: "B", accidental: "", semitone: note.semitone };
  }
  return note;
}

export function spellTriad(rootInput: string, quality: TriadQuality): ParsedNote[] {
  const root = parseNote(rootInput);
  const preferFlats = preferFlatsForRoot(root);
  const notes: ParsedNote[] = [root];
  let semitone = root.semitone;

  TRIAD_INTERVALS[quality].forEach((interval, index) => {
    semitone = (semitone + interval) % 12;
    const letter = letterAt(letterIndex(root.letter) + (index + 1) * 2);
    notes.push(spellPitchClass(letter, semitone, preferFlats));
  });

  return notes.map(simplifyEnharmonic);
}

function getKeySignature(root: ParsedNote, mode: KeyMode): Accidental[] {
  const majorRoot = mode === "Major" ? root : relativeMajor(root);
  const signatureIndex = majorKeySignatureIndex(majorRoot);
  return MAJOR_KEY_SIGNATURES[signatureIndex] ?? [];
}

export function getKeySignatureInfo(
  rootInput: string,
  mode: KeyMode
): KeySignatureInfo {
  const root = parseNote(rootInput);
  const majorRoot = mode === "Major" ? root : relativeMajor(root);
  const index = majorKeySignatureIndex(majorRoot);

  if (index > 0) {
    return {
      type: "sharp",
      count: index,
      notes: SHARP_ORDER.slice(0, index).map(parseNote),
    };
  }

  if (index < 0) {
    return {
      type: "flat",
      count: -index,
      notes: FLAT_ORDER.slice(0, -index).map(parseNote),
    };
  }

  return { type: "natural", count: 0, notes: [] };
}

function relativeMajor(minorRoot: ParsedNote): ParsedNote {
  const majorLetter = letterAt(letterIndex(minorRoot.letter) + 2);
  const targetSemitone = (minorRoot.semitone + 3) % 12;
  const preferFlats = preferFlatsForRoot(minorRoot);
  return spellPitchClass(majorLetter, targetSemitone, preferFlats);
}

function relativeMinor(majorRoot: ParsedNote): ParsedNote {
  const minorLetter = letterAt(letterIndex(majorRoot.letter) + 5);
  const targetSemitone = (majorRoot.semitone + 9) % 12;
  const preferFlats = preferFlatsForRoot(majorRoot);
  return spellPitchClass(minorLetter, targetSemitone, preferFlats);
}

export function getRelativeKey(
  rootInput: string,
  mode: KeyMode
): { root: ParsedNote; mode: KeyMode } {
  const root = parseNote(rootInput);
  if (mode === "Major") {
    return { root: relativeMinor(root), mode: "Minor" };
  }
  return { root: relativeMajor(root), mode: "Major" };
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
    return simplifyEnharmonic(spellPitchClass(letter, semitone, preferFlats));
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

function formatOrdinal(degree: number): string {
  if (degree === 1) return "1st";
  if (degree === 2) return "2nd";
  if (degree === 3) return "3rd";
  return `${degree}th`;
}

export function getDiatonicChordNotes(
  keyRootInput: string,
  mode: KeyMode,
  degree: number,
  kind: DiatonicChordKind
): ParsedNote[] {
  if (degree < 1 || degree > 7 || !Number.isInteger(degree)) {
    throw new Error(`Invalid scale degree: ${degree}`);
  }

  const scale = getScaleNotes(keyRootInput, mode);
  const steps = kind === "seventh" ? [0, 2, 4, 6] : [0, 2, 4];
  return steps.map((step) => scale[(degree - 1 + step) % 7]);
}

export function generateDiatonicChordCard(
  keyRootInput: string,
  mode: KeyMode,
  degree: number,
  kind: DiatonicChordKind
): DiatonicChordCard {
  const keyRoot = parseNote(keyRootInput);
  const notes = getDiatonicChordNotes(keyRootInput, mode, degree, kind);
  const answer = notes.map(formatNote);
  const numeral = DIATONIC_NUMERALS[mode][kind][degree - 1];
  const quality = DIATONIC_QUALITY_LABELS[mode][kind][degree - 1];

  return {
    type: "diatonicChord",
    keyRoot,
    keyMode: mode,
    degree,
    kind,
    prompt: `What is the ${numeral} chord in ${formatNote(keyRoot)} ${mode}?`,
    answer,
    answerDisplay: `${answer.join(" ")} (${formatNote(notes[0])} ${quality})`,
  };
}

export function generateAllDiatonicChordCards(): DiatonicChordCard[] {
  const cards: DiatonicChordCard[] = [];
  const kinds: DiatonicChordKind[] = ["triad", "seventh"];

  for (const kind of kinds) {
    for (const mode of KEY_MODES) {
      for (const keyRoot of KEY_ROOTS) {
        for (const degree of SCALE_DEGREES) {
          cards.push(
            generateDiatonicChordCard(formatNote(keyRoot), mode, degree, kind)
          );
        }
      }
    }
  }

  return cards;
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
    prompt: `Spell ${formatNote(root)} ${chordQualityLabel(quality)}`,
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

  return {
    type: "scaleDegree",
    keyRoot,
    keyMode: mode,
    degree,
    prompt: `What is the ${formatOrdinal(degree)} of ${formatNote(keyRoot)} ${mode}?`,
    answer: formatNote(note),
  };
}

export function generateAllTriadCards(): TriadCard[] {
  const cards: TriadCard[] = [];
  for (const quality of TRIAD_QUALITIES) {
    for (const root of ROOTS) {
      cards.push(generateTriadCard(formatNote(root), quality));
    }
  }
  return cards;
}

function chordStageIndex(content: FlashcardContent): number | null {
  if (content.type === "triad") {
    return CHORD_STAGE_ORDER.indexOf(content.quality);
  }
  if (content.type === "diatonicChord") {
    return CHORD_STAGE_ORDER.indexOf(
      content.kind === "seventh" ? "KeySevenths" : "KeyTriads"
    );
  }
  return null;
}

/** Stable shuffle key so a group is not always introduced from C upward. */
export function cardMixKey(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function chordIntroductionRank(content: FlashcardContent): number | null {
  const stage = chordStageIndex(content);
  if (stage == null || stage < 0) return null;

  const id =
    content.type === "diatonicChord"
      ? `diatonic:${content.keyRoot.letter}${content.keyRoot.accidental}:${content.keyMode}:${content.degree}:${content.kind}`
      : content.type === "triad"
        ? `triad:${content.root.letter}${content.root.accidental}:${content.quality}`
        : "";
  if (!id) return null;

  return stage * 4_294_967_296 + cardMixKey(id);
}

function chordStageLearned(state: string): boolean {
  return state === "review" || state === "relearning";
}

export function selectActiveChordCards<T extends { contentId: string; state: string }>(
  cards: T[],
  contentById: Record<string, FlashcardContent>
): T[] {
  const byStage = new Map<number, T[]>();

  for (const card of cards) {
    const content = contentById[card.contentId];
    const stage = content ? chordStageIndex(content) : null;
    if (stage == null || stage < 0) continue;
    const group = byStage.get(stage) ?? [];
    group.push(card);
    byStage.set(stage, group);
  }

  if (byStage.size === 0) return cards;

  let unlockedThrough = -1;
  for (let stage = 0; stage < CHORD_STAGE_ORDER.length; stage++) {
    const group = byStage.get(stage);
    if (!group || group.length === 0) {
      unlockedThrough = stage;
      continue;
    }
    if (!group.every((card) => chordStageLearned(card.state))) break;
    unlockedThrough = stage;
  }

  const allowedStage = unlockedThrough + 1;

  return cards.filter((card) => {
    const content = contentById[card.contentId];
    const stage = content ? chordStageIndex(content) : null;
    if (stage == null || stage < 0) return true;
    return stage <= allowedStage;
  });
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

function formatAccidentalsDisplay(signature: KeySignatureInfo): string {
  if (signature.notes.length === 0) {
    return "no sharps or flats";
  }
  return signature.notes.map((note) => formatNotePretty(simplifyEnharmonic(note))).join(" ");
}

export function generateKeySignatureCard(
  keyRootInput: string,
  mode: KeyMode,
  promptKind: KeySignaturePromptKind
): KeySignatureCard {
  const keyRoot = parseNote(keyRootInput);
  const signature = getKeySignatureInfo(keyRootInput, mode);
  const relative = getRelativeKey(keyRootInput, mode);
  const keyName = `${formatNotePretty(keyRoot)} ${mode}`;
  const accidentalsDisplay = formatAccidentalsDisplay(signature);

  if (promptKind === "identify") {
    const relativeName = `${formatNotePretty(relative.root)} ${relative.mode}`;
    return {
      type: "keySignature",
      promptKind,
      keyRoot,
      keyMode: mode,
      prompt: `What ${mode.toLowerCase()} key is this?`,
      answer: [formatNote(keyRoot)],
      answerDisplay: `${keyName} / ${relativeName} · ${accidentalsDisplay}`,
      signature,
      relativeKey: relative.root,
      relativeMode: relative.mode,
    };
  }

  return {
    type: "keySignature",
    promptKind,
    keyRoot,
    keyMode: mode,
    prompt: `Which notes are accidentals in ${keyName}?`,
    answer: signature.notes.map((note) => formatNote(simplifyEnharmonic(note))),
    answerDisplay: `${keyName} · ${accidentalsDisplay}`,
    signature,
    relativeKey: relative.root,
    relativeMode: relative.mode,
  };
}

const CHURCH_MODES: ChurchMode[] = [
  "Ionian",
  "Dorian",
  "Phrygian",
  "Lydian",
  "Mixolydian",
  "Aeolian",
  "Locrian",
];

const MODE_FORMULAS: Record<
  ChurchMode,
  { steps: string[]; degrees: string[]; majorDegree: number }
> = {
  Ionian: {
    steps: ["W", "W", "H", "W", "W", "W", "H"],
    degrees: ["1", "2", "3", "4", "5", "6", "7"],
    majorDegree: 1,
  },
  Dorian: {
    steps: ["W", "H", "W", "W", "W", "H", "W"],
    degrees: ["1", "2", "♭3", "4", "5", "6", "♭7"],
    majorDegree: 2,
  },
  Phrygian: {
    steps: ["H", "W", "W", "W", "H", "W", "W"],
    degrees: ["1", "♭2", "♭3", "4", "5", "♭6", "♭7"],
    majorDegree: 3,
  },
  Lydian: {
    steps: ["W", "W", "W", "H", "W", "W", "H"],
    degrees: ["1", "2", "3", "♯4", "5", "6", "7"],
    majorDegree: 4,
  },
  Mixolydian: {
    steps: ["W", "W", "H", "W", "W", "H", "W"],
    degrees: ["1", "2", "3", "4", "5", "6", "♭7"],
    majorDegree: 5,
  },
  Aeolian: {
    steps: ["W", "H", "W", "W", "H", "W", "W"],
    degrees: ["1", "2", "♭3", "4", "5", "♭6", "♭7"],
    majorDegree: 6,
  },
  Locrian: {
    steps: ["H", "W", "W", "H", "W", "W", "W"],
    degrees: ["1", "♭2", "♭3", "4", "♭5", "♭6", "♭7"],
    majorDegree: 7,
  },
};

function formatSteps(steps: string[]): string {
  return steps.join(" ");
}

function formatDegrees(degrees: string[]): string {
  return degrees.join(" ");
}

function modeAnswerDisplay(mode: ChurchMode): string {
  const formula = MODE_FORMULAS[mode];
  return `${mode} · ${formatSteps(formula.steps)} · ${formatDegrees(formula.degrees)}`;
}

export function generateModeFormulaCard(
  mode: ChurchMode,
  promptKind: ModeFormulaPromptKind
): ModeFormulaCard {
  const formula = MODE_FORMULAS[mode];
  const steps = formatSteps(formula.steps);
  const degrees = formatDegrees(formula.degrees);
  const answerDisplay = modeAnswerDisplay(mode);

  if (promptKind === "identifySteps") {
    return {
      type: "modeFormula",
      mode,
      promptKind,
      prompt: `Which mode has the formula ${steps}?`,
      answer: mode,
      answerDisplay,
      steps: formula.steps,
      degrees: formula.degrees,
      majorDegree: formula.majorDegree,
    };
  }

  if (promptKind === "identifyDegrees") {
    return {
      type: "modeFormula",
      mode,
      promptKind,
      prompt: `Which mode has the formula ${degrees}?`,
      answer: mode,
      answerDisplay,
      steps: formula.steps,
      degrees: formula.degrees,
      majorDegree: formula.majorDegree,
    };
  }

  if (promptKind === "spellSteps") {
    return {
      type: "modeFormula",
      mode,
      promptKind,
      prompt: `What is the whole/half-step formula for ${mode}?`,
      answer: steps,
      answerDisplay,
      steps: formula.steps,
      degrees: formula.degrees,
      majorDegree: formula.majorDegree,
    };
  }

  return {
    type: "modeFormula",
    mode,
    promptKind,
    prompt: `What is the scale-degree formula for ${mode}?`,
    answer: degrees,
    answerDisplay,
    steps: formula.steps,
    degrees: formula.degrees,
    majorDegree: formula.majorDegree,
  };
}

export function generateAllModeFormulaCards(): ModeFormulaCard[] {
  const kinds: ModeFormulaPromptKind[] = [
    "identifySteps",
    "identifyDegrees",
    "spellSteps",
    "spellDegrees",
  ];
  return CHURCH_MODES.flatMap((mode) =>
    kinds.map((kind) => generateModeFormulaCard(mode, kind))
  );
}

function letterAndOctaveFromStep(step: number): { letter: Letter; octave: number } {
  const letter = LETTERS[((step % 7) + 7) % 7];
  const octave = 4 + Math.floor(step / 7);
  return { letter, octave };
}

const TREBLE_LEDGER_STEPS = [-4, -3, -2, -1, 0, 1, 11, 12, 13, 14, 15, 16];
const BASS_LEDGER_STEPS = [-14, -13, -12, -11, -1, 0, 1, 2];

function generateLedgerLineCard(
  clef: StaffClef,
  staffStep: number
): LedgerLineCard {
  const { letter, octave } = letterAndOctaveFromStep(staffStep);
  const name = `${letter}${octave}`;
  const middleC = name === "C4" ? " · middle C" : "";

  return {
    type: "ledgerLine",
    clef,
    letter,
    octave,
    staffStep,
    prompt: `What note is this?`,
    answer: name,
    answerDisplay: `${name}${middleC}`,
  };
}

export function generateAllLedgerLineCards(): LedgerLineCard[] {
  return [
    ...TREBLE_LEDGER_STEPS.map((step) => generateLedgerLineCard("treble", step)),
    ...BASS_LEDGER_STEPS.map((step) => generateLedgerLineCard("bass", step)),
  ];
}

export function generateAllKeySignatureCards(): KeySignatureCard[] {
  const cards: KeySignatureCard[] = [];
  const keys: Array<{ root: string; mode: KeyMode }> = [
    ...KEY_SIGNATURE_MAJORS.map((root) => ({ root, mode: "Major" as const })),
    ...KEY_SIGNATURE_MINORS.map((root) => ({ root, mode: "Minor" as const })),
  ];

  for (const { root, mode } of keys) {
    cards.push(generateKeySignatureCard(root, mode, "identify"));
    cards.push(generateKeySignatureCard(root, mode, "spell"));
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
  if (content.type === "triad" || content.type === "diatonicChord") {
    return validateTriadAnswer(userNotes, content.answer);
  }

  if (content.type === "keySignature") {
    if (content.promptKind === "spell") {
      if (content.answer.length === 0) {
        return userNotes.every((note) => !note.trim());
      }
      return validateTriadAnswer(userNotes, content.answer);
    }

    const userAnswer = userNotes[0] ?? "";
    if (!userAnswer.trim()) {
      return false;
    }
    return notesMatch(userAnswer, content.answer[0] ?? "");
  }

  if (content.type === "modeFormula") {
    const userAnswer = userNotes[0] ?? "";
    if (!userAnswer.trim()) {
      return false;
    }
    return (
      normalizeFormula(userAnswer) === normalizeFormula(content.answer)
    );
  }

  if (content.type === "ledgerLine") {
    const userAnswer = userNotes[0] ?? "";
    if (!userAnswer.trim()) {
      return false;
    }
    return userAnswer.replace(/\s+/g, "").toUpperCase() === content.answer;
  }

  const userAnswer = userNotes[0] ?? "";
  if (!userAnswer.trim()) {
    return false;
  }

  return noteNamesMatch(userAnswer, content.answer);
}

function normalizeFormula(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[–—]/g, " ")
    .replace(/b(?=\d)/g, "♭")
    .replace(/#/g, "♯")
    .replace(/\s+/g, " ");
}

export function getPitchClasses(notes: ParsedNote[]): number[] {
  return notes.map((note) => note.semitone);
}

export {
  ROOTS,
  TRIAD_QUALITIES,
  KEY_ROOTS,
  KEY_MODES,
  SCALE_DEGREES,
  KEY_SIGNATURE_MAJORS,
  KEY_SIGNATURE_MINORS,
  CHURCH_MODES,
};
