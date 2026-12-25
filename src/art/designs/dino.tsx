import { type CritterSpec } from "../Critter";
import { BLUSH, stroke } from "../palette";

const green = "#82d87b";
const cream = "#f2f9c3";
const orange = "#ffad4a";
const chin = "M17 51 C17 64 29 72 50 72 C71 72 83 64 83 51";
const head = `${chin} Q83 45 79 40 C77 26 68 17 50 17 C32 17 23 26 21 40 Q17 45 17 51 Z`;

export const spec: CritterSpec = {
  fur: green,
  light: cream,
  ears: "none",
  nose: "none",
  faceY: 39,
  faceS: 1.04,
  eyeGap: 13,
  mouthDy: 6.5,
  cheeks: false,
  back: (
    <g>
      <path
        d="M61 72 C76 74 86 68 92 58 Q96 52 97 59 C99 77 86 91 63 91 Z"
        fill={green}
        {...stroke}
      />
      <path d="M72 84 Q88 82 94 67 Q90 85 72 88 Z" fill={cream} />
    </g>
  ),
  crown: (
    <g>
      <path
        d="M30 23 C31 17 34 8 39 5 Q44 2 50 14 C55 7 60 3 64 5 Q69 7 69 18
           C76 14 83 14 84 19 Q85 24 80 31 C87 31 92 33 91 37 Q90 43 77 48 Z"
        fill={orange}
        {...stroke}
      />
      <path d="M37 13 Q40 8 42 9 M57 13 Q60 9 62 9" fill="none" stroke="#ffe39a" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  head: (
    <g>
      <path d={head} fill={green} />
      <path d={`${chin} C74 44 63 48 57 44 Q50 41 43 44 C37 48 26 44 17 51 Z`} fill={cream} />
      <path d={head} fill="none" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <path d="M33 27 Q36 24 41 23" fill="none" stroke="#d0f7ac" strokeWidth="3.6" strokeLinecap="round" />
      <g fill="#4bb36a">
        <ellipse cx="51.5" cy="26" rx="3.6" ry="3" />
        <circle cx="59.5" cy="23.5" r="2.1" />
      </g>
      <g fill={BLUSH} opacity="0.68">
        <ellipse cx="28" cy="52.5" rx="5.5" ry="3.5" />
        <ellipse cx="72" cy="52.5" rx="5.5" ry="3.5" />
      </g>
      <g fill="#687947">
        <ellipse cx="45.5" cy="47.5" rx="1.6" ry="2.1" transform="rotate(-24 45.5 47.5)" />
        <ellipse cx="54.5" cy="47.5" rx="1.6" ry="2.1" transform="rotate(24 54.5 47.5)" />
      </g>
    </g>
  ),
};
