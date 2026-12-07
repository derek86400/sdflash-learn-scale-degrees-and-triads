import type { KeySignatureInfo, ParsedNote } from "@/lib/musicTheory";
import { formatNotePretty, simplifyEnharmonic } from "@/lib/musicTheory";

const LINE_GAP = 14;
const STAFF_TOP = 40;
const STAFF_STEPS_AT_TOP = 10;
const CLEF_X = 8;
const SIGNATURE_X = 50;
const ACCIDENTAL_GAP = 16;
const NOTES_GAP = 34;
const NOTE_SPACING = 54;
const RIGHT_PAD = 28;
const MIN_WIDTH = 200;
const HEIGHT = 148;

const SHARP_STEPS: Record<ParsedNote["letter"], number> = {
  F: 10,
  C: 7,
  G: 11,
  D: 8,
  A: 5,
  E: 9,
  B: 6,
};

const FLAT_STEPS: Record<ParsedNote["letter"], number> = {
  B: 6,
  E: 9,
  A: 5,
  D: 8,
  G: 4,
  C: 7,
  F: 3,
};

function staffY(step: number): number {
  return STAFF_TOP + (STAFF_STEPS_AT_TOP - step) * (LINE_GAP / 2);
}

function stepForNote(
  letter: ParsedNote["letter"],
  kind: KeySignatureInfo["type"]
): number {
  if (kind === "flat") {
    return FLAT_STEPS[letter];
  }
  return SHARP_STEPS[letter];
}

function SharpMark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} aria-hidden>
      <path
        d="M -4.2 -9.5 L -4.2 8.8 M 3.4 -8.8 L 3.4 9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M -7.4 -2.6 L 7.6 -6.2 L 7.6 -3.4 L -7.4 0.2 Z M -7.4 3.6 L 7.6 0 L 7.6 2.8 L -7.4 6.4 Z"
        fill="currentColor"
      />
    </g>
  );
}

function FlatMark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} aria-hidden>
      <path
        d="M -3.2 -13 L -3.2 6.4 C -3.2 10.6 5.8 10.2 5.8 4.6 C 5.8 -0.4 -3.2 0.6 -3.2 4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M -3.2 5.8 C -3.2 1.2 5.6 0.2 5.6 4.8 C 5.6 9.4 -3.2 10.2 -3.2 5.8 Z"
        fill="currentColor"
      />
    </g>
  );
}

/** Public-domain G-clef from Wikimedia Commons File:GClef.svg. */
export const G_CLEF_PATH =
  "m12.049 3.5296c0.305 3.1263-2.019 5.6563-4.0772 7.7014-0.9349 0.897-0.155 0.148-0.6437 0.594-0.1022-0.479-0.2986-1.731-0.2802-2.11 0.1304-2.6939 2.3198-6.5875 4.2381-8.0236 0.309 0.5767 0.563 0.6231 0.763 1.8382zm0.651 16.142c-1.232-0.906-2.85-1.144-4.3336-0.885-0.1913-1.255-0.3827-2.51-0.574-3.764 2.3506-2.329 4.9066-5.0322 5.0406-8.5394 0.059-2.232-0.276-4.6714-1.678-6.4836-1.7004 0.12823-2.8995 2.156-3.8019 3.4165-1.4889 2.6705-1.1414 5.9169-0.57 8.7965-0.8094 0.952-1.9296 1.743-2.7274 2.734-2.3561 2.308-4.4085 5.43-4.0046 8.878 0.18332 3.334 2.5894 6.434 5.8702 7.227 1.2457 0.315 2.5639 0.346 3.8241 0.099 0.2199 2.25 1.0266 4.629 0.0925 6.813-0.7007 1.598-2.7875 3.004-4.3325 2.192-0.5994-0.316-0.1137-0.051-0.478-0.252 1.0698-0.257 1.9996-1.036 2.26-1.565 0.8378-1.464-0.3998-3.639-2.1554-3.358-2.262 0.046-3.1904 3.14-1.7356 4.685 1.3468 1.52 3.833 1.312 5.4301 0.318 1.8125-1.18 2.0395-3.544 1.8325-5.562-0.07-0.678-0.403-2.67-0.444-3.387 0.697-0.249 0.209-0.059 1.193-0.449 2.66-1.053 4.357-4.259 3.594-7.122-0.318-1.469-1.044-2.914-2.302-3.792zm0.561 5.757c0.214 1.991-1.053 4.321-3.079 4.96-0.136-0.795-0.172-1.011-0.2626-1.475-0.4822-2.46-0.744-4.987-1.116-7.481 1.6246-0.168 3.4576 0.543 4.0226 2.184 0.244 0.577 0.343 1.197 0.435 1.812zm-5.1486 5.196c-2.5441 0.141-4.9995-1.595-5.6343-4.081-0.749-2.153-0.5283-4.63 0.8207-6.504 1.1151-1.702 2.6065-3.105 4.0286-4.543 0.183 1.127 0.366 2.254 0.549 3.382-2.9906 0.782-5.0046 4.725-3.215 7.451 0.5324 0.764 1.9765 2.223 2.7655 1.634-1.102-0.683-2.0033-1.859-1.8095-3.227-0.0821-1.282 1.3699-2.911 2.6513-3.198 0.4384 2.869 0.9413 6.073 1.3797 8.943-0.5054 0.1-1.0211 0.143-1.536 0.143z";

const G_CLEF_STAFF_SPACE = 6;
const G_CLEF_G_LINE_Y = 26;

export function TrebleClef({ x, gLineY }: { x: number; gLineY: number }) {
  const scale = LINE_GAP / G_CLEF_STAFF_SPACE;
  return (
    <g
      transform={`translate(${x}, ${gLineY - G_CLEF_G_LINE_Y * scale}) scale(${scale})`}
      aria-hidden
    >
      <path d={G_CLEF_PATH} fill="currentColor" fillRule="evenodd" />
    </g>
  );
}

export function TrebleClefIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 15.186 40.768"
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden
    >
      <path d={G_CLEF_PATH} />
    </svg>
  );
}

export function NoteHead({
  x,
  y,
  stemDown,
}: {
  x: number;
  y: number;
  stemDown: boolean;
}) {
  const stemX = stemDown ? x - 6.2 : x + 6.2;
  const stemY2 = stemDown ? y + 28 : y - 28;

  return (
    <g aria-hidden>
      <ellipse
        cx={x}
        cy={y}
        rx="7.2"
        ry="5.1"
        transform={`rotate(-20 ${x} ${y})`}
        fill="currentColor"
      />
      <path
        d={`M ${stemX} ${y} L ${stemX} ${stemY2}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

interface KeySignatureStaffProps {
  signature: KeySignatureInfo;
  showAccidentalNotes?: boolean;
  className?: string;
}

export function KeySignatureStaff({
  signature,
  showAccidentalNotes = false,
  className = "",
}: KeySignatureStaffProps) {
  const count = signature.notes.length;
  const notesWidth =
    showAccidentalNotes && count > 0 ? NOTES_GAP + count * NOTE_SPACING : 20;
  const width = Math.max(
    MIN_WIDTH,
    SIGNATURE_X + count * ACCIDENTAL_GAP + notesWidth + RIGHT_PAD
  );

  const description =
    count === 0
      ? "Treble staff with no sharps or flats"
      : `Treble staff with ${count} ${
          signature.type === "sharp" ? "sharps" : "flats"
        }: ${signature.notes.map((note) => formatNotePretty(simplifyEnharmonic(note))).join(", ")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${HEIGHT}`}
      className={`w-full max-w-xl text-zinc-100 ${className}`}
      role="img"
      aria-label={description}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const y = STAFF_TOP + index * LINE_GAP;
        return (
          <line
            key={y}
            x1="8"
            x2={width - 8}
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeWidth="1.15"
            opacity="0.72"
          />
        );
      })}

      <TrebleClef x={CLEF_X} gLineY={staffY(4)} />

      {signature.notes.map((note, index) => {
        const step = stepForNote(note.letter, signature.type);
        const x = SIGNATURE_X + index * ACCIDENTAL_GAP;
        const y = staffY(step);

        return signature.type === "flat" ? (
          <FlatMark key={`sig-${note.letter}-${index}`} x={x} y={y} />
        ) : (
          <SharpMark key={`sig-${note.letter}-${index}`} x={x} y={y} />
        );
      })}

      {showAccidentalNotes && count > 0 && (
        <line
          x1={SIGNATURE_X + count * ACCIDENTAL_GAP + 10}
          x2={SIGNATURE_X + count * ACCIDENTAL_GAP + 10}
          y1={STAFF_TOP - 6}
          y2={STAFF_TOP + LINE_GAP * 4 + 6}
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.28"
        />
      )}

      {showAccidentalNotes &&
        signature.notes.map((note, index) => {
          const step = stepForNote(note.letter, signature.type);
          const x =
            SIGNATURE_X +
            count * ACCIDENTAL_GAP +
            NOTES_GAP +
            index * NOTE_SPACING;
          const y = staffY(step);

          return (
            <g key={`note-${note.letter}-${index}`} className="text-indigo-200">
              <NoteHead x={x} y={y} stemDown={step >= 6} />
              <text
                x={x + 14}
                y={y + 4}
                fill="currentColor"
                fontSize="13"
                fontWeight="600"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {formatNotePretty(simplifyEnharmonic(note))}
              </text>
            </g>
          );
        })}

      <line
        x1={width - 8}
        x2={width - 8}
        y1={STAFF_TOP}
        y2={STAFF_TOP + LINE_GAP * 4}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}
