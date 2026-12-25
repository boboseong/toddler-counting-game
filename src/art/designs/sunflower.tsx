import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path
        d="M45 60 Q49 75 45 92 C44 98 53 99 54 93 Q57 76 53 60Z"
        fill="#72c455"
        {...stroke}
      />
      <path
        d="M48 87 C43 76 30 73 16 75 Q12 76 15 80 C22 91 35 94 48 87Z"
        fill="#91d75c"
        {...stroke}
      />
      <path
        d="M54 86 C60 75 73 71 86 71 Q90 71 88 75 C82 87 68 93 54 86Z"
        fill="#73cc5e"
        {...stroke}
      />
      <path
        d="M46 87 Q37 82 27 81 M56 86 Q65 80 76 79"
        fill="none"
        stroke="#36904b"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <g className="sway-part">
        <path
          d="M40 11.5 C41 0 57 0 58 11.5
             C66 3 79 12 72.5 22 C84 20 89 35 78 39
             C89 43 84 58 72.5 56 C79 66 66 75 58 66.5
             C57 78 41 78 40 66.5 C32 75 19 66 25.5 56
             C14 58 9 43 20 39 C9 35 14 20 25.5 22
             C19 12 32 3 40 11.5Z"
          fill="#ffda39"
          {...stroke}
        />
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d="M34 22 Q40 21 40.6 13.4 Q45 19 51 17 L49 28Z"
            transform={`rotate(${36 * i} 49 39)`}
            fill="#ffac26"
          />
        ))}
        <path
          d="M44.5 11 Q45.5 7.5 49 7.5 M27.5 18 Q27 14 31 13 M19 33 Q18 29 21 28"
          fill="none"
          stroke="#fff5ab"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="49" cy="39" r="21.5" fill="#b56a37" {...stroke} />
        <ellipse cx="49" cy="37.2" rx="19.6" ry="17.9" fill="#e49a54" />
        <path
          d="M40 26 L41 25 M48 23 H49 M56 24 L57 25"
          fill="none"
          stroke="#b56a37"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <Face x={49} y={36.5} s={0.7} eyeScale={1.08} mood={mood} look={look} />
      </g>
    </Svg>
  );
}
