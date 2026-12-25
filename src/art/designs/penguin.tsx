import { type CritterSpec } from "../Critter";
import { MOUTH, stroke, TONGUE } from "../palette";
import type { Mood } from "../types";

const plumage = "#405579";
const snow = "#fffefd";

function beak(mood: Mood) {
  const motion = mood === "eating" ? "chew" : mood === "talk" ? "talk" : undefined;
  const open = !!motion || mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  return (
    <g {...stroke} strokeWidth={2.1}>
      {open ? (
        <g className={motion}>
          <path d="M43 52 Q50 50 57 52 C56 64 44 64 43 52Z" fill={MOUTH} />
          <path d="M46.8 58 Q50 55 53.2 58 Q50 61.5 46.8 58Z" fill={TONGUE} stroke="none" />
        </g>
      ) : null}
      <path
        d={open
          ? "M42 51.5 Q50 42 58 51.5 C60 54 40 54 42 51.5Z"
          : "M42 51.5 Q50 42 58 51.5 C59 53 53 57.5 50 57.5 C47 57.5 41 53 42 51.5Z"}
        fill="#ffb338"
      />
      {!open ? <path d="M43 52 Q50 54.5 57 52" strokeWidth={1.5} fill="none" /> : null}
    </g>
  );
}

export const spec: CritterSpec = {
  fur: plumage,
  light: snow,
  ears: "none",
  nose: "beak",
  feet: "#ffa62b",
  eyeGap: 14,
  eyeScale: 1.08,
  mouth: beak,
  head: (
    <path
      d="M41 15 C42 9 50 4 57 6 C62 8 56 10 55 14 C71 15 81 29 82 46
         C83 64 68 72 50 72 C32 72 17 64 18 46 C19 31 26 19 41 15Z"
      fill={plumage}
      {...stroke}
    />
  ),
  marks: (
    <>
      <path d="M28 29 Q32 22 40 20 C43 19 44 22 41 23 Q35 25 30 31 Q27 33 28 29Z" fill="#98bada" />
      <path
        d="M50 34 C40 21 24 31 24 48 C24 60 34 68 50 68 C66 68 76 60 76 48
           C76 31 60 21 50 34Z"
        fill={snow}
      />
    </>
  ),
  belly: <ellipse cx="50" cy="80" rx="16.5" ry="12.8" fill={snow} />,
};
