import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#bb7747";
const cream = "#ffe6bc";

const ear = (
  <g>
    <circle cx="26" cy="21" r="11.5" fill={fur} {...stroke} />
    <circle cx="26" cy="21" r="6.8" fill="#964f36" />
    <ellipse cx="26.5" cy="22.5" rx="6.1" ry="5.4" fill="#ffc29a" />
  </g>
);

export const spec: CritterSpec = {
  fur,
  light: cream,
  ears: "none",
  crown: (
    <g>
      {ear}
      <g transform="translate(100 0) scale(-1 1)">{ear}</g>
    </g>
  ),
  head: (
    <g>
      {/* 모자챙이 닿는 윗부분은 원래 머리의 반지름을 유지한다. */}
      <path
        d="M22 44 A28 28 0 0 1 78 44 C78 47 80 49.5 80 53
           C80 65 68 72 50 72 C32 72 20 65 20 53 C20 49.5 22 47 22 44Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M23.6 44 A26.4 26.4 0 0 1 50 17.6 C65 17.6 74 29 74 44
           C74 57 65 65 48 65 C32 65 21.6 60 21.6 53 C21.6 49.5 23.6 47 23.6 44Z"
        fill="#ce8a56"
      />
      <path d="M32 31 Q35.5 25.5 42 23.5" fill="none" stroke="#ffce94" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  faceS: 1,
  eyeGap: 13,
  mouthDy: 3.5,
  nose: "none",
  marks: (
    <g>
      <path d="M50 43 C42 43 35 50 35 57 C35 64 42 68 50 68 C58 68 65 64 65 57 C65 50 58 43 50 43Z" fill={cream} />
      <path d="M44.5 48.7 C44.5 44.9 55.5 44.9 55.5 48.7 C55.5 51 52 53 50 53 C48 53 44.5 51 44.5 48.7Z" fill={INK} />
      <ellipse cx="48.3" cy="48.1" rx="1.7" ry=".95" fill="#ffe5c7" />
    </g>
  ),
  bellyColor: "none",
  belly: (
    <g>
      <path
        d="M39 69 H61 C61 77 67 84 66 87 C64 91 58 92 50 92 C42 92 36 91 34 87 C33 84 39 77 39 69Z"
        fill="#fffaf3"
      />
      <path d="M50 89 C47 87 42 84 42 80 C42 75 48 74 50 78 C52 74 58 75 58 80 C58 84 53 87 50 89Z" fill="#f45676" />
    </g>
  ),
};
