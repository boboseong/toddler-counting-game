import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#e9a561";
const cream = "#fff0d1";

const ear = (
  <g>
    <circle cx="25.5" cy="21" r="12.5" fill={fur} {...stroke} />
    <circle cx="25.5" cy="21" r="7.5" fill="#bd6c3d" />
    <ellipse cx="26" cy="23" rx="6.8" ry="5.7" fill="#ffcf99" />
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
      {/* 모자 챙이 닿는 윗부분은 원래 머리의 반지름을 유지한다. */}
      <path
        d="M22 44 A28 28 0 0 1 78 44 C86 59 74 72 50 72 C26 72 14 59 22 44Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M23.6 44.5 A26.4 26.4 0 0 1 50 17.6 C64 17.6 74 29 74 43 C78 57 65 65 46 65 C28 65 17 57 23.6 44.5Z"
        fill="#f6b973"
      />
      <path d="M31 31 Q34 25.8 40 24" fill="none" stroke="#ffe0a5" strokeWidth="3.8" strokeLinecap="round" />
    </g>
  ),
  faceS: 1,
  faceY: 44.5,
  eyeGap: 13.5,
  eyeScale: 1.1,
  mouthDy: 3.5,
  nose: "none",
  marks: (
    <g>
      <path d="M50 43 C41 43 35 50 35 57 C35 64 42 68 50 68 C58 68 65 64 65 57 C65 50 59 43 50 43Z" fill={cream} />
      <path d="M44.8 49 C44.8 45 55.2 45 55.2 49 C55.2 51 52.2 53 50 53 C47.8 53 44.8 51 44.8 49Z" fill={INK} />
      <ellipse cx="48.5" cy="48.5" rx="1.6" ry="0.9" fill={cream} opacity="0.8" />
    </g>
  ),
  bellyColor: "none",
  belly: (
    <g>
      <path d="M37 68 H63 V76 C63 85 58 90 50 90 C42 90 37 85 37 76Z" fill="#ffda3e" {...stroke} strokeWidth={2.5} />
      <path d="M39 73 C40 83 45 87 50 87 C55 87 60 83 61 73Z" fill="#ffeb79" />
      <circle cx="50" cy="80" r="3.5" fill="#f47a27" />
    </g>
  ),
};
