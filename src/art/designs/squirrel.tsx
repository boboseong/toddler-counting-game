import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";

const fur = "#dc8944";
const cream = "#fff0ce";
const chestnut = "#a9572b";
const head = `M38 18 Q50 14 62 18 C65 9 72 5 76 9 C80 13 78 25 74 30
  C77 35 76 39 79 44 C87 57 77 72 50 72 C23 72 13 57 21 44
  C24 39 23 35 26 30 C22 25 20 13 24 9 C28 5 35 9 38 18 Z`;

export const spec: CritterSpec = {
  fur,
  light: cream,
  ears: "none",
  nose: "none",
  mouthDy: 4,
  back: (
    <g>
      <path
        d="M60 89 C86 94 98 75 98 52 C98 31 92 22 82 22 C70 22 66 34 72 44 C79 55 76 64 61 71 Z"
        fill={chestnut}
        {...stroke}
      />
      <path
        d="M70 84 C96 78 98 47 91 33 C88 26 80 25 78 31 C76 36 81 40 84 37
           C86 35 84 33 82 33 C86 30 89 36 90 41 C94 62 84 72 70 84 Z"
        fill="#f7bb69"
      />
    </g>
  ),
  head: <path d={head} fill={fur} />,
  marks: (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={side === 1 ? "translate(100 0) scale(-1 1)" : undefined}>
          <path d="M28 25 C25 20 25 13 27 13 C30 13 32 16 33 20 Q30 22 28 25 Z" fill="#ffcd98" />
          <path d="M40 19 Q42 18 44 18 C43 26 39 31 33 33 C30 34 29 31 31 29 Q38 24 40 19 Z" fill="#ffce84" />
        </g>
      ))}
      <path d="M45 16 Q50 15 55 16 C55 26 52.5 33 50 33 C47.5 33 45 26 45 16 Z" fill={chestnut} />
      <path
        d="M21 44 C24 44 27 45 32 48 C39 53 43 45 50 45 C57 45 61 53 68 48
           C73 45 76 44 79 44 C87 57 77 72 50 72 C23 72 13 57 21 44 Z"
        fill={cream}
      />
      <path d={head} fill="none" {...stroke} />
      <ellipse cx="34" cy="28.8" rx="3.1" ry="1.7" transform="rotate(-41 34 28.8)" fill="#fff" opacity=".65" />
      <path d="M45.5 49.8 C45.5 46.7 54.5 46.7 54.5 49.8 C54.5 51.4 51.5 53.2 50 53.2 C48.5 53.2 45.5 51.4 45.5 49.8 Z" fill={INK} />
      <ellipse cx="48.5" cy="49.2" rx="1.3" ry=".75" fill="#fff" opacity=".65" />
    </g>
  ),
};
