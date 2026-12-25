import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#be7945";
const cream = "#ffe5b7";

const ear = (
  <g>
    <circle cx="25" cy="20" r="12" fill={fur} {...stroke} />
    <circle cx="25.5" cy="20.5" r="6.8" fill="#8d4d2d" />
    <ellipse cx="26" cy="22.4" rx="6.1" ry="5.2" fill="#ffc78e" />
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
      <path
        d="M50 15 C30 15 21.5 27 17.8 43 C13.7 61 27 72 50 72 C73 72 86.3 61 82.2 43 C78.5 27 70 15 50 15Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M50 16.6 C32 16.6 23.3 26.4 19.4 43.5 C17.3 54.8 25 64 44 64 C62 64 76.5 57 76.5 40 C76.5 27 66.2 16.6 50 16.6Z"
        fill="#ce8a51"
      />
      <path d="M28 32 Q32 24.5 41 22.8" fill="none" stroke="#ffcc90" strokeWidth="3.6" strokeLinecap="round" />
    </g>
  ),
  faceY: 41,
  faceS: 1,
  eyeGap: 14,
  mouthDy: 6,
  nose: "none",
  marks: (
    <g>
      <path
        d="M50 40 C42 40 35 48 35 56 C35 64 41.5 68 50 68 C58.5 68 65 64 65 56 C65 48 58 40 50 40Z"
        fill={cream}
      />
      <path d="M43.8 46.6 C43.8 42 56.2 42 56.2 46.6 C56.2 49.2 52.4 51.4 50 51.4 C47.6 51.4 43.8 49.2 43.8 46.6Z" fill={INK} />
      <ellipse cx="48" cy="45.7" rx="2" ry="1" fill="#fff2d5" opacity=".75" />
    </g>
  ),
};
