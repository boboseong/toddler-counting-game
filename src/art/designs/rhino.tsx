import { type CritterSpec } from "../Critter";
import { Shine } from "../Face";
import { INK, stroke } from "../palette";

const fur = "#acb7ca";
const light = "#e1e7f1";
const chin = "C69 70 61 74 50 74C39 74 31 70 28 62";
const head = `M50 15C70 15 83 25 83 43C83 53 78 58 72 62${chin}C22 58 17 53 17 43C17 25 30 15 50 15Z`;

const ear = (
  <g>
    <path d="M28 31C26 25 15 25 15 12C15 4 22 3 29 7C36 11 35 19 38 25Z" fill={fur} {...stroke} />
    <path d="M30 25C28 21 20 20 20 12C20 9 25 10 28 14C30 17 29 21 30 25Z" fill="#ffaeb7" />
  </g>
);

export const spec: CritterSpec = {
  fur,
  light,
  ears: "none",
  nose: "none",
  faceY: 38,
  eyeGap: 18,
  mouthDy: 13,
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <g>
      <path d={head} fill={fur} />
      <path d={`M50 45C65 45 75 50 72 62${chin}C25 50 35 45 50 45Z`} fill={light} />
      <path d={head} fill="none" {...stroke} />
      <Shine x={35} y={24} rx={6} ry={2.6} />
    </g>
  ),
  marks: (
    <>
      <g fill={INK} opacity=".76">
        <ellipse cx="37" cy="56" rx="2.6" ry="3.6" transform="rotate(24 37 56)" />
        <ellipse cx="63" cy="56" rx="2.6" ry="3.6" transform="rotate(-24 63 56)" />
      </g>
      <path d="M41 47C42 42 48 37 51 26C52 23 55 23 55 27C55 37 58 41 59 47C60 54 40 54 41 47Z" fill="#fff5d8" {...stroke} />
      <path d="M44 49C50 49 54 46 54 38L57 47C57 50 48 52 44 49Z" fill="#efcf9a" />
    </>
  ),
};
