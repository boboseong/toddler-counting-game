import { type CritterSpec } from "../Critter";
import { Shine } from "../Face";
import { INK, stroke } from "../palette";

const lilac = "#bba3df";
const ear = (
  <g>
    <path d="M27 26 C18 23 13 14 19 9 C25 4 34 10 33 21 Z" fill={lilac} {...stroke} />
    <ellipse cx="25" cy="16" rx="3.8" ry="5.2" transform="rotate(-37 25 16)" fill="#ffb7c9" />
  </g>
);

export const spec: CritterSpec = {
  fur: lilac,
  light: "#eee1fa",
  ears: "none",
  nose: "none",
  cheeks: false,
  faceY: 30.5,
  eyeGap: 15,
  mouthDy: 18,
  mouthScale: [1.2, 1],
  crown: (
    <g>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </g>
  ),
  head: (
    <path
      d="M50 17 C44 17 43 14 36 14 C25 14 21 24 21 40
         C16 43 13 48 13 55 C13 69 26 74 50 74
         C74 74 87 69 87 55 C87 48 84 43 79 40
         C79 24 75 14 64 14 C57 14 56 17 50 17 Z"
      fill={lilac}
      {...stroke}
    />
  ),
  marks: (
    <g>
      <Shine x={27.8} y={23.8} rx={2.1} ry={4.2} rot={32} />
      <path
        d="M14.6 55 C14.6 45 23 38.5 32 39 C39 39 43 42 50 42
           C57 42 61 39 68 39 C77 38.5 85.4 45 85.4 55
           C85.4 62 74 64 50 64 C26 64 14.6 62 14.6 55 Z"
        fill="#e8d5f6"
      />
      <Shine x={24.8} y={45.5} rx={1.7} ry={3.7} rot={54} />
      <g fill={INK} opacity="0.84">
        <ellipse cx="35" cy="48" rx="3.3" ry="4.4" transform="rotate(-24 35 48)" />
        <ellipse cx="65" cy="48" rx="3.3" ry="4.4" transform="rotate(24 65 48)" />
      </g>
      <g fill="#f69bb8">
        <ellipse cx="24" cy="55" rx="5" ry="3" />
        <ellipse cx="76" cy="55" rx="5" ry="3" />
      </g>
      <g fill="#fffdf5" {...stroke} strokeWidth={1.8}>
        <path d="M32 61 Q36 62 40 62 V65 C40 70.5 32 70 32 64 Z" />
        <path d="M68 61 Q64 62 60 62 V65 C60 70.5 68 70 68 64 Z" />
      </g>
    </g>
  ),
};
