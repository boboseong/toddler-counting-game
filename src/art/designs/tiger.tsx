import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const orange = "#ffa238";
const cream = "#fff7e7";
const stripe = "#683b24";
const head = `M50 14 C31 14 20 24 18 39
  C17 44 13 46 14 51 Q14 54 18 54
  C16 63 33 72 50 72 C67 72 84 63 82 54 Q86 54 86 51
  C87 46 83 44 82 39 C80 24 69 14 50 14 Z`;
const tail = "M62 90 C83 95 96 86 96 70 C96 59 83 59 84 70 C85 79 76 82 63 79 Z";
const ear = (
  <g>
    <path d="M19 33 C10 23 13 9 24 9 Q34 9 39 22 L27 35 Z" fill={stripe} {...stroke} />
    <path d="M22 30 C15 22 18 14 25 14 Q31 14 34 23 Z" fill={cream} />
  </g>
);
const sideMarks = (
  <g fill={stripe}>
    <path d="M32 18 Q35 16 40 15 C40 20 44 27 41 27 Q36 27 32 18 Z" />
    <path d="M21 29 Q29 32 30 36 C30.5 39 23 37 18 35 Z" />
    <path d="M18 40 Q28 42 28 45 Q27 47 16 46 Z" />
    <g fill="#d59a66">
      <circle cx="34" cy="57.5" r="1.25" />
      <circle cx="38.5" cy="55.5" r="1.25" />
    </g>
  </g>
);

export const spec: CritterSpec = {
  fur: orange,
  light: cream,
  ears: "none",
  nose: "none",
  faceS: 1,
  faceY: 43,
  eyeGap: 12.5,
  mouthDy: 5,
  back: (
    <g>
      <path d={tail} fill={orange} />
      <path d="M84 70 C83 59 96 59 96 70 Q90 73 84 70 Z M83 75 Q87 79 94 80 L90 85 Q83 84 79 79 Z" fill={stripe} />
      <path d={tail} fill="none" {...stroke} />
    </g>
  ),
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <>
      <path d={head} fill={orange} />
      <path d="M20 38 Q24 15 50 15 C64 15 74 22 78 33 C56 25 36 37 20 38 Z" fill="#ffb947" />
      <path d="M14 50 C17 45 24 49 32 49 C41 49 42 44 50 46 C58 44 59 49 68 49 C76 49 83 45 86 50
        Q86 54 82 54 C84 63 67 72 50 72 C33 72 16 63 18 54 Q14 54 14 50 Z" fill={cream} />
      {sideMarks}
      <g transform="translate(100 0) scale(-1 1)">{sideMarks}</g>
      <path d="M45 14 H55 C55 20 53 30 50 30 C47 30 45 20 45 14 Z" fill={stripe} />
      <path d={head} fill="none" {...stroke} />
    </>
  ),
  marks: (
    <>
      <path d="M45.3 48.5 C46.2 46.8 53.8 46.8 54.7 48.5 C55.5 50.3 51.6 52.7 50 52.7 C48.4 52.7 44.5 50.3 45.3 48.5 Z" fill="#c55d50" />
      <ellipse cx="48.4" cy="49.1" rx="1.45" ry=".8" fill="#ffa58f" />
      <path d="M26 28 Q27.5 24.8 30.5 23" fill="none" stroke="#fff2be" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
};
