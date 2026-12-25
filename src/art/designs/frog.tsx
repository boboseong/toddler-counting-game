import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const green = "#82d968";
const cream = "#f7f8c8";
const chin = "M11 47 C11 63 29 71 50 71 S89 63 89 47";
const outline = `${chin} C89 38 83 34 84.5 25 C86.5 12 77 5 69 5
  C57 5 56 15 50 15 S43 5 31 5
  C23 5 13.5 12 15.5 25 C17 34 11 38 11 47 Z`;

export const spec: CritterSpec = {
  fur: green,
  light: cream,
  ears: "none",
  nose: "none",
  faceS: 1,
  faceY: 24,
  eyeGap: 19,
  eyeScale: 1.08,
  mouthDy: 15,
  mouthScale: [1.95, 1.35],
  cheeks: false,
  head: (
    <g>
      <path d={outline} fill={green} />
      <path d={`${chin} C71 41 29 41 11 47 Z`} fill={cream} />
      <path d={outline} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M20 17 Q21 13 25 11" fill="none" stroke="#d8ffa4" strokeWidth={2.6} strokeLinecap="round" />
      <circle cx="31" cy="24" r="10.6" fill="#fff" />
      <circle cx="69" cy="24" r="10.6" fill="#fff" />
      <ellipse cx="24" cy="45" rx="7" ry="4.5" fill="#ff9b90" />
      <ellipse cx="76" cy="45" rx="7" ry="4.5" fill="#ff9b90" />
      <g fill={INK} opacity={0.75}>
        <ellipse cx="46" cy="37" rx="1.5" ry="1.9" />
        <ellipse cx="54" cy="37" rx="1.5" ry="1.9" />
      </g>
    </g>
  ),
};
