import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#f2ba70";
const cream = "#fff4de";
const chestnut = "#a65c35";
const head = "M50 14 C68 14 76 25 79 40 C80 45 82 48 81 53 C79 66 65 73 50 73 C35 73 21 66 19 53 C18 48 20 45 21 40 C24 25 32 14 50 14Z";

export const spec: CritterSpec = {
  fur,
  light: cream,
  feet: cream,
  ears: "none",
  nose: "none",
  faceY: 42,
  faceS: 0.98,
  eyeGap: 13.5,
  mouthDy: 4.8,
  back: (
    <g>
      <path d="M65 80 C76 81 80 76 83 69 C85 63 92 63 93 70 C95 85 81 93 65 90Z" fill={fur} {...stroke} />
      <path d="M82 74 C84 72 84 66 88 66 C91 66 92 71 91 75 Q87 73 82 74Z" fill={cream} />
    </g>
  ),
  crown: (
    <g fill={chestnut}>
      <path d="M36 21 C28 14 19 18 12 29 C6 38 3 56 12 60 C22 65 30 48 36 21Z" {...stroke} />
      <path d="M65 21 C73 13 82 19 90 28 C99 38 98 49 90 51 C80 54 72 41 65 21Z" {...stroke} />
      <path d="M12 40 Q14 31 21 26 M80 25 Q85 28 88 33" fill="none" stroke="#d78a54" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  head: <path d={head} fill={fur} />,
  marks: (
    <g>
      <path d="M61 28 C71 26 77 37 75 44 C73 52 67 55 60 52 C51 49 50 31 61 28Z" fill="#d18547" />
      <path
        d="M44 15 Q50 14 56 15 C56 26 52 31 54 38 C56 45 67 45 67 56 C67 65 59 72 50 72 C41 72 33 65 33 56 C33 45 44 45 46 38 C48 31 44 26 44 15Z"
        fill={cream}
      />
      <path d={head} fill="none" {...stroke} />
      <path d="M30 30 Q33 25 38 23" fill="none" stroke="#ffdf9e" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 47 C44 43 56 43 56 47 C56 49 52 51 50 51 C48 51 44 49 44 47Z" fill={INK} />
      <ellipse cx="48" cy="46.5" rx="1.8" ry="0.85" fill="#fff" opacity=".7" />
    </g>
  ),
};
