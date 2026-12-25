import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const fur = "#fff8f0";
const cheeks = "M80 47C88 63 73 73 50 73C27 73 12 63 20 47";
const outline = `${cheeks}
  C22.4 42 23 38 27 34
  C21 22 19.5 6 27 3.4
  C35.5 .5 41 14 43 27
  Q50 25.5 57 27
  C61 14 72 2.7 78.4 7.6
  C85 12.5 79 25 73 34
  C77 38 77.6 42 80 47Z`;

export const spec: CritterSpec = {
  fur,
  light: "#ffffff",
  ears: "none",
  nose: "none",
  faceY: 47,
  faceS: 1,
  mouthDy: 2,
  head: (
    <g>
      <path d={outline} fill={fur} />
      <path d={`${cheeks}C14 63 35 69 50 69S86 63 80 47Z`} fill="#f7e4da" />
      <path d={outline} fill="none" {...stroke} />
      <g fill="#ff9eb2">
        <path d="M31 29C27 21 25.5 10 29.4 9C33.3 8 37.6 20 37.4 26C37.3 29.6 32.6 32 31 29Z" />
        <path d="M62.8 26C64.8 19 72.5 10.2 75 13C77.6 16 72.6 25.3 69 29.6C66 32.5 61.5 29.8 62.8 26Z" />
      </g>
      <path d="M31 38Q34 34 39 33" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </g>
  ),
  marks: (
    <g>
      <path d="M50 51C38 46 31 66 50 66S62 46 50 51Z" fill="#fff" />
      <path d="M46 52C46 49.5 54 49.5 54 52C54 53.4 51.3 55.5 50 55.5S46 53.4 46 52Z" fill="#ed7893" />
    </g>
  ),
};
