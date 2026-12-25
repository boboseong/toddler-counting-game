import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#9c5b36";
const cream = "#ffdfab";
const ear = (
  <g>
    <circle cx="26" cy="21" r="11.5" fill={fur} {...stroke} />
    <circle cx="26" cy="21" r="6.8" fill="#763e28" />
    <ellipse cx="26.3" cy="22.8" rx="6.1" ry="5.2" fill="#ffbb84" />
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
      {/* 모자챙이 닿는 머리 윗선은 원래의 반지름 28을 유지한다. */}
      <path
        d="M22 44 A28 28 0 0 1 78 44 C78 47 80.5 49 80.5 53 C80.5 65 66 71 50 71 C34 71 19.5 65 19.5 53 C19.5 49 22 47 22 44Z"
        fill={fur}
        {...stroke}
      />
      <path
        d="M23.6 44 A26.4 26.4 0 0 1 50 17.6 C63 17.6 73.5 29 73.5 44 C73.5 61 59 65 44 65 C31 65 21.1 60 21.1 53 C21.1 49 23.6 47 23.6 44Z"
        fill="#b97445"
      />
      <path d="M30.5 32 Q34 25.5 42.5 23" stroke="#f6b87b" strokeWidth="3.8" strokeLinecap="round" fill="none" />
    </g>
  ),
  nose: "none",
  faceS: 1,
  eyeGap: 13.5,
  mouthDy: 3.5,
  marks: (
    <g>
      <path d="M50 43 C42 43 35 50 35 57 C35 64.5 41.5 67.5 50 67.5 C58.5 67.5 65 64.5 65 57 C65 50 58 43 50 43Z" fill={cream} />
      <path d="M44 49 C44 44.6 56 44.6 56 49 C56 51.4 52.4 53.6 50 53.6 C47.6 53.6 44 51.4 44 49Z" fill={INK} />
      <ellipse cx="48" cy="48.2" rx="1.8" ry="1" fill="#ffedce" opacity=".75" />
    </g>
  ),
  belly: (
    <g>
      <path
        d="M50 78 C40 72 37.5 72 37.5 81 S40 90 50 84 C60 90 62.5 90 62.5 81 S60 72 50 78Z"
        fill="#3983eb"
        {...stroke}
        strokeWidth="2.3"
      />
      <path d="M39.3 81 Q39.3 72 49 79 L49 82 Q44 79 39.3 81 M60.7 81 Q60.7 72 51 79 L51 82 Q56 79 60.7 81" fill="#71bcff" />
      <rect x="46" y="76.8" width="8" height="8.4" rx="3.3" fill="#acdeff" stroke="#2257a9" strokeWidth="1.8" />
    </g>
  ),
};
