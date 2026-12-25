import { type CritterSpec } from "../Critter";
import { Shine } from "../Face";
import { stroke } from "../palette";

const honey = "#f5b66a";
const cream = "#fff7e6";
const head = `M50 14 C33 14 23.5 24 21.5 36.5
  C21 40 13 42 13 54 C13 66 23.5 75.5 39 72
  C44 71 45 73 50 73 C55 73 56 71 61 72
  C76.5 75.5 87 66 87 54
  C87 42 79 40 78.5 36.5 C76.5 24 67 14 50 14 Z`;
const ear = (
  <g>
    <path d="M25 32 C15 25 15 13 23 10 C30 7.5 36 13 37 21 Z" fill={honey} {...stroke} />
    <path d="M26 28 C20 23 20 16 25 15 C29 14 32 17 33 22 Z" fill="#ff9e9c" />
  </g>
);

export const spec: CritterSpec = {
  fur: honey,
  light: cream,
  ears: "none",
  nose: "none",
  faceY: 42,
  eyeGap: 13.5,
  eyeScale: 1.06,
  mouthDy: 4,
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <>
      <path d={head} fill={cream} />
      <path
        d="M50 14 C33 14 23.5 24 21.5 36.5 C21 40 13 42 13 54
          C19 44 28 45 36 47 C48 50 47 32 43 20
          C42 13 58 13 57 20 C53 32 52 50 64 47
          C72 45 81 44 87 54 C87 42 79 40 78.5 36.5
          C76.5 24 67 14 50 14 Z"
        fill={honey}
      />
      <path d={head} fill="none" {...stroke} />
      <Shine x={33.5} y={26} rx={2.8} ry={5.2} rot={42} />
    </>
  ),
  marks: (
    <>
      <path d="M46 47 C46 44 54 44 54 47 C54 49 51.5 50.5 50 50.5 C48.5 50.5 46 49 46 47Z" fill="#ed8086" />
      <path
        d="M20 53 Q23 53 26 54 M21 59 Q24 57 27 57 M80 53 Q77 53 74 54 M79 59 Q76 57 73 57"
        fill="none"
        stroke="#ac775b"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </>
  ),
};
