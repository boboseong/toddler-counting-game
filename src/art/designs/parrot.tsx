import { type CritterSpec } from "../Critter";
import { MOUTH, TONGUE, stroke } from "../palette";
import type { Mood } from "../types";

const red = "#ff554b";
const blue = "#42acf4";
const yellow = "#ffda59";
const tail = "M63 75 C76 74 84 78 93 83 C98 86 95 90 86 90 Q91 98 81 96 Q69 94 61 87Z";

function beak(mood: Mood) {
  const motion = mood === "talk" ? "talk" : mood === "eating" ? "chew" : undefined;
  const open = motion || mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  const outline = { ...stroke, strokeWidth: 2.4 };
  return (
    <g>
      {open && (
        <g className={motion}>
          <path d="M41 51 C42 67 58 67 59 51 Z" fill={MOUTH} {...outline} />
          <path d="M45 59 Q50 55 55 59 Q50 64 45 59" fill={TONGUE} />
        </g>
      )}
      <g transform={open ? "translate(0 -1.5)" : undefined}>
        <path
          d={open
            ? "M40.5 53 C40.5 43 59.5 43 59.5 53 Q59.5 54 58 54 Q54 54 51 56.5 Q50 57.5 49 56.5 Q46 54 42 54 Q40.5 54 40.5 53Z"
            : "M40.5 52.5 C40.5 42 59.5 42 59.5 52.5 Q59.5 54 57 55 Q53 56 51 60 Q50 62 48 60 Q40.5 57 40.5 52.5Z"}
          fill="#ffba32"
          {...outline}
        />
        <path d="M44.5 51.5 Q46 49 49.5 49" fill="none" stroke="#fff1a2" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  );
}

export const spec: CritterSpec = {
  fur: red,
  light: yellow,
  limbs: blue,
  feet: "#a8a4bb",
  ears: "none",
  nose: "beak",
  mouth: beak,
  faceY: 40,
  eyeGap: 13,
  back: (
    <g>
      <path d={tail} fill={blue} />
      <path d="M62 79 Q72 88 86 90 Q91 98 81 96 Q69 94 61 87Z" fill={yellow} />
      <path d={tail} fill="none" {...stroke} />
    </g>
  ),
  head: (
    <path
      d="M20 45 C20 30 28 20 40 16 C44 7 54 2 61 4 Q65 5 62 8 L57 13 C70 9 78 13 74 17 Q71 19 66 20 C76 25 80 34 80 45 C80 62 67 72 50 72 C33 72 20 62 20 45Z"
      fill={red}
      {...stroke}
    />
  ),
  marks: (
    <g>
      <path d="M33 27 Q36 23 41 22" fill="none" stroke="#ffaaa0" strokeWidth="3.4" strokeLinecap="round" />
      <path
        d="M50 38 C43 24 25 29 25 43 C25 55 37 59 50 59 C63 59 75 55 75 43 C75 29 57 24 50 38Z"
        fill="#fff9e9"
      />
    </g>
  ),
};
