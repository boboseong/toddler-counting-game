import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";
import { EDDY } from "../guestBase";

const gold = EDDY.fur;
const denim = "#3f82d8";
const cream = "#fff9ec";

export const spec: CritterSpec = {
  ...EDDY,
  faceY: 41.5,
  eyeGap: 14,
  mouthDy: 7.6,
  back: (
    <g>
      <path
        d="M65 82 C82 82 80 68 91 59 Q94 56 95.5 60.5 C103 87 84 99 63 93 Z"
        fill={gold}
        {...stroke}
      />
      <path d="M84.2 72 C87 67.6 89 64 93.5 60.2 Q96.8 69 94.2 77.9 Q91.8 75.6 89.2 76.4 Q88.5 73.5 84.2 72" fill={cream} />
    </g>
  ),
  // 귀부터 볼까지 한 선으로 이어 귀밑의 털이 얼굴과 자연스레 이어진다.
  crown: null,
  head: (
    <path
      d="M50 20 Q54 20 58 20.8
         C65 11 78 1.2 85 3 C92 4.8 90 25 79.8 38
         C81.5 44 84 47 85 49 Q86.7 52 82 57
         C75 65 59.5 71.5 50 71.5 C40.5 71.5 25 65 18 57
         Q13.3 52 15 49 C16 47 18.5 44 20.2 38
         C10 25 8 4.8 15 3 C22 1.2 35 11 42 20.8 Q46 20 50 20 Z"
      fill={gold}
      {...stroke}
    />
  ),
  marks: (
    <g>
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? "translate(100 0) scale(-1 1)" : undefined}>
          <path d="M23.3 33.2 C18 26 14.5 10.6 17.9 9 C21.2 7.5 30.8 16 35.5 23.2 Q27.7 26.3 23.3 33.2" fill="#f5a038" />
          <path d="M23.3 33.2 C19.3 26 17 14.3 19.7 13 Q22.5 11.5 33.7 24 Q27 27 23.3 33.2" fill={cream} />
          <ellipse cx="26" cy="50" rx="4.4" ry="2.5" fill="#ff965c" />
        </g>
      ))}
      <path d="M33 30.3 Q36 27.4 41.5 26.5" fill="none" stroke="#ffe98f" strokeWidth={3} strokeLinecap="round" />
      <path
        d="M50 46.5 C42.5 46.5 40 55 25 56.5 C28 63 42 69.5 50 69.5 C58 69.5 72 63 75 56.5 C60 55 57.5 46.5 50 46.5"
        fill="#fff"
      />
      <path d="M44.2 49.4 C44.2 45 55.8 45 55.8 49.4 C55.8 51.6 52 53.7 50 53.7 C48 53.7 44.2 51.6 44.2 49.4" fill="#231a16" />
      <ellipse cx="48" cy="48.7" rx="1.85" ry="0.95" fill="#fff" opacity={0.8} />
    </g>
  ),
  belly: (
    <g>
      <path d="M27.4 82 H38 V68 H62 V82 H72.6 A23 16 0 0 1 27.4 82 Z" fill={denim} {...stroke} />
      <circle cx="42.5" cy="75.4" r="2" fill="#ffe582" />
      <circle cx="57.5" cy="75.4" r="2" fill="#ffe582" />
      <path d="M44 80 H56 V84 Q50 90 44 84 Z" fill="#7bb9f9" />
      {[40, 60].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="93.5" rx="8" ry="4.8" fill={gold} {...stroke} />
          <ellipse cx={x} cy="95" rx="4.8" ry="1.6" fill={cream} />
        </g>
      ))}
    </g>
  ),
};
