import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

export const spec: CritterSpec = {
  fur: "#f1c899",
  light: "#fff2d9",
  limbs: "#e5aa78",
  ears: "none",
  nose: "none",
  eyeGap: 13.5,
  mouthDy: 4,
  crown: (
    <g>
      <path
        d="M50 66 Q34 70 15 63 Q12 62 17 54
           C4 52 3 51 12 41 C2 31 4 30 17 30
           C10 17 12 16 26 21 C24 7 26 6 38 14
           C39 2 41 1 50 11 C62 0 63 1 63 14 C76 6 78 8 75 22
           C89 18 90 19 83 31 C97 32 97 34 88 42
           C98 52 96 54 83 55 Q88 63 82 64 Q63 69 50 66Z"
        fill="#966042"
        {...stroke}
      />
      <path
        d="M15 39 Q19 34 26 35 Q25 28 32 29 Q32 22 39 24
           Q42 16 50 23 Q59 15 62 25 Q69 22 69 30
           Q78 28 76 37 Q83 34 85 43 L73 60 H25Z"
        fill="#79462f"
      />
      <path
        d="M31 16l4 3 M43 12l2 4 M57 12l-2 4 M70 16l-3 3"
        stroke="#da9964"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 33 Q42 25 34 28 C29 17 14 28 23 38
           C13 57 30 73 50 73 S87 57 77 38
           C86 28 71 17 66 28 Q58 25 50 33Z"
        fill="#f1c899"
        {...stroke}
      />
      <path
        d="M50 35 C36 22 23 36 23 49 C23 61 37 69.5 50 69.5
           S77 61 77 49 C77 36 64 22 50 35Z"
        fill="#fff2d9"
      />
      <path d="M24 34 C21 30 26 25 30 29 Q26 31 24 34Z M76 34 C79 30 74 25 70 29 Q74 31 76 34Z" fill="#d78865" />
    </g>
  ),
  marks: (
    <g>
      <path d="M44.6 48 C44.6 43.7 55.4 43.7 55.4 48 C55.4 50.5 52 52 50 52 S44.6 50.5 44.6 48Z" fill={INK} />
      <ellipse cx="48.3" cy="47.2" rx="1.6" ry="1" fill="#fff" opacity=".85" />
    </g>
  ),
};
