import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const fur = "#fff0a8";
const light = "#fffce9";
const outline = `M50 72.5
  C29 72.5 16.5 64.5 17.5 49.5
  Q18 40 26 31.5
  C15.5 23 9.5 9 16.5 4.5
  C24 -0.5 36 9 41 21
  Q50 18.5 59 21
  C67.5 10 82.5 4 87 11
  C91.5 18 82 27 73.5 31.5
  Q82 40 82.5 49.5
  C83.5 64.5 71 72.5 50 72.5Z`;

export const spec: CritterSpec = {
  fur,
  light,
  ears: "none",
  nose: "none",
  faceY: 46,
  faceS: 1,
  eyeGap: 13,
  mouthDy: 2,
  head: (
    <g>
      <path d={outline} fill={fur} />
      <g fill="#ffb96d">
        <path d="M29 27C23 22 17 12 20 10C23 7.5 32 17 35 23Q36 25 33 27Q31 29 29 27Z" />
        <path d="M65 23C69 18 80 12 82 15C84 18 75 25 70 27Q67 28.5 65 26Q64 25 65 23Z" />
      </g>
      <path d="M19 53Q28 44 40 49Q50 44 60 49Q72 44 81 53C80 65 68 72 50 72S20 65 19 53Z" fill={light} />
      <path d="M26 38Q28.5 33.5 33 32" fill="none" stroke="#fffce8" strokeWidth="4" strokeLinecap="round" />
      <path d={outline} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M51 24C44 22.5 39.5 30.5 44.5 36C49 40.5 56.5 38.5 57.8 32.5Q58 31.5 57 32C51 34 47.5 28.5 51.5 25Q52 24.2 51 24Z"
        fill="#ffb523" stroke="#ed8c24" strokeWidth="1.2" strokeLinejoin="round"
      />
      <path d="M46.2 51C46.2 48.6 53.8 48.6 53.8 51Q53.8 52.4 51.2 54Q50 54.7 48.8 54Q46.2 52.4 46.2 51Z" fill="#ee7885" />
    </g>
  ),
  belly: (
    <path
      d="M49 77Q50 75 51 77L52.5 80L56 80.6Q57.8 81 56.4 82.5L54 85L54.4 88Q54.6 90 53 89L50 87.5L47 89Q45.4 90 45.6 88L46 85L43.6 82.5Q42.2 81 44 80.6L47.5 80Z"
      fill="#ffbd2c"
    />
  ),
};
