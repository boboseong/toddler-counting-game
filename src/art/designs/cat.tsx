import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const ginger = "#ffb451";
const cream = "#fff6df";
const stripe = "#dc762c";
const chin = "C85 64 69 72 50 72S15 64 15 48";
const head = `M15 48 Q15 40 19 32
  C17 23 17 14 20 7 Q21.5 3 26 5.5 Q34 10 40 17
  Q50 14.5 60 17 Q66 10 74 5.5 Q78.5 3 80 7
  C83 14 83 23 81 32 Q85 40 85 48 ${chin} Z`;
const tail = "M65 79 C75 84 84 80 84 72 C84 64 95 64 95 72 C95 89 78 96 63 89 Z";

export const spec: CritterSpec = {
  fur: ginger,
  light: cream,
  feet: cream,
  ears: "none",
  nose: "none",
  faceS: 1,
  faceY: 43,
  mouthDy: 3,
  back: (
    <g>
      <path d={tail} fill={ginger} />
      <path d="M83 77 Q88 75 94 79 Q95 76 95 72 C95 64 84 64 84 72 Q84 75 83 77" fill={cream} />
      <path d="M77 81 Q82 83 84 90 L89 86 Q86 81 81 79Z" fill={stripe} />
      <path d={tail} fill="none" {...stroke} />
    </g>
  ),
  head: (
    <g>
      <path d={head} fill={ginger} />
      <path
        d="M24 26 Q22 19 24 13 Q25 10 28 13 Q32 16 35 20 Q36 21 34 22 Q30 23 26 27 Q24.5 28.5 24 26
           M76 26 Q78 19 76 13 Q75 10 72 13 Q68 16 65 20 Q64 21 66 22 Q70 23 74 27 Q75.5 28.5 76 26"
        fill="#ff8686"
      />
      <path
        d="M38 17 Q40 28 44 26 Q46 25 43 16
           M47 16 Q47 30 50 30 Q53 30 53 16
           M57 16 Q54 25 56 26 Q60 28 62 17"
        fill={stripe}
      />
      <path d={`M15 44 C21 44 26 47 34 47 S43 41 50 41 S58 47 66 47 S79 44 85 44 V48 ${chin}Z`} fill={cream} />
      <path d={head} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M25 37 Q27 32 32 30" fill="none" stroke="#ffe1a1" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 47 Q46 45.5 50 45.5 T54 47 C54 49 51 51 50 51 S46 49 46 47" fill="#e57276" />
    </g>
  ),
  front: (
    <path
      d="M25 50 Q17 47 7 47 M26 56 Q17 56 9 60 M75 50 Q83 47 93 47 M74 56 Q83 56 91 60"
      {...stroke}
      strokeWidth={2.2}
      fill="none"
    />
  ),
};
