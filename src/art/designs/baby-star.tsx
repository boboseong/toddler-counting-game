import { Face } from "../Face";
import { stroke } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

const top = `M13 37 C21 36 28 38 31 34 C37 26 40 13 50 13
  C60 13 63 26 69 34 C72 38 79 36 87 37`;

const body = `${top}
  C97 38 99 46 93 53 C88 59 81 61 79 65
  C77 68 81 77 80 84 Q77 96 61 89
  C56 87 54 84 50 84 C46 84 44 87 39 89
  Q23 96 20 84 C19 77 23 68 21 65
  C19 61 12 59 7 53 C1 46 3 38 13 37Z`;

const sock = `M20 74 C22 70 27 75 32 77
  C38 80 46 78 44 85 C42 92 35 96 28 96
  C17 96 15 84 20 74Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g data-part="body">
        <path d={body} fill="#ffbd33" />
        <path
          d={`${top}
            C96 38 97 45 90 52 Q82 58 77 60
            C71 63 75 74 72 80 Q67 84 58 80 Q50 76 42 80
            Q33 84 28 80 C25 74 29 63 23 60 Q18 58 10 52
            C3 45 4 38 13 37Z`}
          fill="#ffdf56"
        />
        <path d={body} fill="none" {...stroke} />
        <path d="M12 47 Q13 43 21 43" fill="none" stroke="#fff7c5" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <g data-part="props">
        {["left", "right"].map((side) => (
          <g key={side} transform={side === "right" ? "translate(100) scale(-1 1)" : undefined}>
            <path d={sock} fill="#ff9dbf" />
            <path d="M20 74 C22 70 27 75 32 77 C38 80 46 78 44 85 L43 87 Q30 87 18 79Z" fill="#fff7df" />
            <path d={sock} fill="none" {...stroke} />
            <path d="M23 86 Q23 89 26 90" stroke="#ffdeeb" fill="none" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <Face x={50} y={54} s={1.04} eyeGap={13.5} eyeScale={1.3} mood={mood} look={look} />
      <g data-part="cap" transform="rotate(9 51 25)">
        <path
          d="M32 26 C32 13 40 5 51 5 C62 5 70 13 70 26
            Q70 29 67 27 L64 24 Q63 23 62 24 L58 28 Q57 29 56 28
            L52 24 Q51 23 50 24 L46 28 Q45 29 44 28 L40 24
            Q39 23 38 24 L35 27 Q32 29 32 26Z"
          fill="#8975eb" {...stroke}
        />
        <path d="M48 10 L50 14 54.5 14.5 51 17.5 51.5 21 48 19 44 21.5 45 17.5 41.5 14.5 46 14Z"
          fill="#ffe477" stroke="#ffe477" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="60" cy="17" r="2.6" fill="#fff7df" />
        <circle cx="38" cy="19" r="1.5" fill="#fff7df" />
      </g>
    </Svg>
  );
}
