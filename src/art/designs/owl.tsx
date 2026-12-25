import { type CritterSpec } from "../Critter";
import { BLUSH, MOUTH, TONGUE, stroke } from "../palette";
import type { Mood } from "../types";

const cinnamon = "#b97947";
const cream = "#ffedc9";

function beak(mood: Mood) {
  const moving = mood === "talk" || mood === "eating";
  const open = moving || mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  return (
    <g>
      {open && (
        <g className={moving ? (mood === "talk" ? "talk" : "chew") : undefined}>
          <path d="M43.5 52 Q50 72 56.5 52 Z" fill={MOUTH} {...stroke} strokeWidth={2.2} />
          <ellipse cx="50" cy="58.6" rx="2.6" ry="1.7" fill={TONGUE} />
        </g>
      )}
      <path
        d={open
          ? "M43 52 Q50 42 57 52 Q50 55 43 52 Z"
          : "M43 52 Q50 42 57 52 Q50 66 43 52 Z"}
        fill="#ffb52c"
        {...stroke}
        strokeWidth={2.2}
      />
    </g>
  );
}

export const spec: CritterSpec = {
  fur: cinnamon,
  light: cream,
  ears: "none",
  nose: "beak",
  feet: "#ffad36",
  limbs: "#945432",
  faceY: 41,
  eyeGap: 14.5,
  eyeScale: 1.5,
  mouth: beak,
  cheeks: false,
  head: (
    <path
      d="M50 15 C43 15 40 17 36 15 C29 12 24 6 19 7
         C15 8 18 20 21 27 C17 32 15 37 15 44
         C15 63 31 72 50 72 C69 72 85 63 85 44
         C85 37 83 32 79 27 C82 20 85 8 81 7
         C76 6 71 12 64 15 C60 17 57 15 50 15 Z"
      fill={cinnamon}
      {...stroke}
    />
  ),
  marks: (
    <g>
      <path
        d="M22 13 Q27 15 32 20 Q27 20 25 23 Q22 19 22 13 Z
           M78 13 Q73 15 68 20 Q73 20 75 23 Q78 19 78 13 Z"
        fill="#ffd391"
      />
      <path
        d="M50 31 C39 17 20 25 20 42 C20 56 34 64 50 67
           C66 64 80 56 80 42 C80 25 61 17 50 31 Z"
        fill={cream}
      />
      {[36.2, 63.8].map((x) => (
        <g key={x}>
          <circle cx={x} cy="40.5" r="13.1" fill="#f6bf64" />
          <circle cx={x} cy="41" r="10.8" fill="#fffdf5" />
          <ellipse cx={x < 50 ? 30 : 70} cy="55" rx="4.4" ry="2.8" fill={BLUSH} opacity="0.72" />
        </g>
      ))}
      <path d="M46 20 Q50 19 54 20 Q50 29 46 20 Z" fill="#f4b875" />
    </g>
  ),
  belly: (
    <path
      d="M40 77 Q44 79 48 77 Q44 87 40 77 Z
         M52 77 Q56 79 60 77 Q56 87 52 77 Z
         M46 84 Q50 86 54 84 Q50 94 46 84 Z"
      fill="#e3a25e"
    />
  ),
};
