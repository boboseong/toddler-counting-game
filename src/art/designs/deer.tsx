import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#d99050";
const cream = "#fff0d3";

function AntlerAndEar() {
  return (
    <g>
      <path
        d="M36 27 Q34 19 27 17 C21 15 18 10 19 7 C20 3 25 3 26 7 Q27 11 33 11 L32 6 C31 1 39 1 39 6 Q39 14 45 24 Z"
        fill="#ae7148"
        {...stroke}
      />
      <path
        d="M33 29 C27 22 16 19 7 21 Q3 22 5 27 C8 37 17 43 28 40 Z"
        fill={fur}
        {...stroke}
      />
      <path d="M28 35 Q22 26 11 26 Q15 37 26 37 Z" fill="#ffc4ae" />
    </g>
  );
}

export const spec: CritterSpec = {
  fur,
  light: cream,
  ears: "none",
  nose: "none",
  feet: "#955933",
  faceS: 1,
  eyeGap: 13,
  mouthDy: 4.8,
  mouthScale: [1, 0.95],
  crown: (
    <g>
      <AntlerAndEar />
      <g transform="translate(100 0) scale(-1 1)">
        <AntlerAndEar />
      </g>
    </g>
  ),
  head: (
    <path
      d="M50 18 C31 18 21 31 21 47 C21 63 36 72 50 72 C64 72 79 63 79 47 C79 31 69 18 50 18 Z"
      fill={fur}
      {...stroke}
    />
  ),
  marks: (
    <g>
      <path
        d="M50 44 C45 44 45 33 36 34 C29 35 25 43 25 50 C25 60 39 69 50 69 C61 69 75 60 75 50 C75 43 71 35 64 34 C55 33 55 44 50 44 Z"
        fill={cream}
      />
      <g fill="#fffaf0">
        <circle cx="42" cy="29" r="2.3" />
        <circle cx="50" cy="25.5" r="2.7" />
        <circle cx="58" cy="29" r="2.3" />
      </g>
      <path d="M44.5 49.6 C44.5 45.6 55.5 45.6 55.5 49.6 C55.5 52 52.5 53.2 50 53.2 C47.5 53.2 44.5 52 44.5 49.6 Z" fill={INK} />
      <ellipse cx="48" cy="49" rx="1.6" ry="1" fill="#fff" opacity=".7" />
    </g>
  ),
};
