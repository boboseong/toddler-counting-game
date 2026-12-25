import { type CritterSpec } from "../Critter";
import { INK, stroke } from "../palette";
import { Tube } from "../Svg";

const fur = "#b96e41";
const light = "#ffdfb2";

export const spec: CritterSpec = {
  fur,
  light,
  ears: "none",
  nose: "none",
  faceY: 43,
  mouthDy: 4.3,
  mouthScale: [1.18, 1],
  back: <Tube d="M62 86 C79 95 93 87 93 74 C93 64 84 62 81.5 68" color={fur} w={4.4} />,
  crown: (
    <g>
      {[16, 84].map((x) => (
        <g key={x}>
          <circle cx={x} cy="43" r="12.5" fill={fur} {...stroke} />
          <circle cx={x} cy="43.5" r="8" fill="#ffb288" />
        </g>
      ))}
    </g>
  ),
  head: (
    <g>
      <path
        d="M18 44 C18 30 26 19 39 16 C38 10 44 5 51 5 C54 5 54 7 52 9
           C50 12 52 13 56 13 C71 15 82 27 82 44 C82 62 69 72 50 72
           C31 72 18 62 18 44 Z"
        fill={fur}
        {...stroke}
      />
      <path d="M26.8 30 Q30.5 24 38 22" fill="none" stroke="#ffd196" strokeWidth={3.2} strokeLinecap="round" />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M50 33 C58 24 73 27 73 39 C73 43 72 44 74 47
           C80 59 64 67.5 50 67.5 C36 67.5 20 59 26 47
           C28 44 27 43 27 39 C27 27 42 24 50 33 Z"
        fill={light}
      />
      <g fill={INK}>
        <ellipse cx="47.7" cy="49.5" rx="1.25" ry="1.65" transform="rotate(24 47.7 49.5)" />
        <ellipse cx="52.3" cy="49.5" rx="1.25" ry="1.65" transform="rotate(-24 52.3 49.5)" />
      </g>
    </g>
  ),
};
