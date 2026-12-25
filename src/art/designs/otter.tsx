import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#a96d46";
const light = "#fff0d5";

export const spec: CritterSpec = {
  fur,
  light,
  ears: "none",
  nose: "none",
  mouthDy: 5,
  mouthScale: [1, 0.92],
  eyeGap: 14,
  back: (
    <path
      d="M61 77 C78 82 87 77 91 69 C93 65 97 67 96 72 C94 88 78 95 59 91 Z"
      fill="#905735"
      {...stroke}
    />
  ),
  crown: (
    <g>
      <g fill={fur} {...stroke}>
        <circle cx="20" cy="32" r="7.6" />
        <circle cx="80" cy="32" r="7.6" />
      </g>
      <g fill="#713f28">
        <circle cx="19.5" cy="31.5" r="3.7" />
        <circle cx="80.5" cy="31.5" r="3.7" />
      </g>
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 15 C72 15 83 30 83 47 C83 63 68 73 50 73 C32 73 17 63 17 47 C17 30 28 15 50 15 Z"
        fill={fur}
        {...stroke}
      />
      <path d="M31 27 Q36 22 44 21" fill="none" stroke="#ffd4a3" strokeWidth="3.7" strokeLinecap="round" opacity=".6" />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M21 49 C21 35 32 29 44 36 Q50 40 56 36 C68 29 79 35 79 49 C79 61 65 71 50 71 C35 71 21 61 21 49 Z"
        fill="#edb980"
      />
      <path
        d="M21 50 C38 56 41 44 50 44 C59 44 62 56 79 50 C77 63 64 71 50 71 C36 71 23 63 21 50 Z"
        fill={light}
      />
      <path d="M43.5 49 C43.5 45.5 56.5 45.5 56.5 49 C56.5 51.5 52.5 53 50 53 C47.5 53 43.5 51.5 43.5 49 Z" fill="#40291e" />
      <ellipse cx="48" cy="48.8" rx="2.3" ry="1.1" fill="#fff" opacity=".62" />
    </g>
  ),
  front: (
    <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M33 56 Q22 54 11 55 M34 60 Q24 60 15 65" />
      <path d="M67 56 Q78 54 89 55 M66 60 Q76 60 85 65" />
    </g>
  ),
};
