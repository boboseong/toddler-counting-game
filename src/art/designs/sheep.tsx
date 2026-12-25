import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";

const wool = "#fffcf3";
const ear = (
  <g>
    <path d="M28 25 C18 22 3 30 3 41 C3 49 16 49 26 39 Z" fill="#ffdbb6" {...stroke} />
    <path d="M23 30 C16 29 6 37 7 41 C8 46 19 41 24 35 Z" fill="#fb968c" />
  </g>
);

export const spec: CritterSpec = {
  fur: wool,
  light: "#fff",
  limbs: "#a47c64",
  ears: "none",
  nose: "none",
  mouthDy: 3.8,
  crown: (
    <>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </>
  ),
  head: (
    <g>
      <path
        d="M36 13 C41 3 59 3 64 13
           C73 9 82 18 79 28 C86 31 86 40 82 44
           C91 53 84 68 73 67 C70 76 58 79 50 74
           C42 79 30 76 27 67 C16 68 9 53 18 44
           C14 40 14 31 21 28 C18 18 27 9 36 13 Z"
        fill="#f2e4d7"
        {...stroke}
      />
      <path
        d="M36.8 15 C42 5 58 5 63.2 15
           C72 11 80 19 77 29 C83 32 84 40 79 44
           C87 51 82 63 71 61 C67 70 57 72 50 69
           C42 73 31 71 29 63 C18 65 12 52 21 44
           C16 40 17 32 23 29 C20 19 28 11 36.8 15 Z"
        fill={wool}
      />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M29 29 Q35 32 41 26 Q50 35 59 26 Q65 32 71 29
           C81 39 78 59 64 66 Q50 73 36 66 C22 59 19 39 29 29 Z"
        fill="#f2bd91"
      />
      <path
        d="M28 32 Q35 35 41 29 Q50 38 59 29 Q65 35 72 32
           C79 41 76 58 63 64 Q50 70 37 64 C24 58 21 41 28 32 Z"
        fill="#ffdbb6"
      />
      <path d="M43 19 C43 10 57 10 56 18 C55 23 48 23 49 18" fill="none" stroke="#e5c8a8" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M45.5 49 C46 47 54 47 54.5 49 C55 51 52 53.4 50 53.4 C48 53.4 45 51 45.5 49 Z" fill="#a95459" />
    </g>
  ),
};
