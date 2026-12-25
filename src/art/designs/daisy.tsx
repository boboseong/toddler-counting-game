import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const petals = `
  M37 15
  C39 0 58 0 59 15
  C72 5 86 19 75 30
  C92 31 92 48 75 50
  C86 61 71 73 59 64
  C56 79 39 78 37 64
  C24 74 11 61 21 50
  C4 49 4 30 21 29
  C11 17 25 5 37 15 Z
`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path
        d="M43 62 Q48 73 48 85
           C42 77 32 73 20 74 Q17 74 18 77
           C22 91 36 96 48 91 L48 93
           C48 98 56 98 56 93 L56 89
           C70 93 82 86 85 75 Q86 72 82 72
           Q65 72 56 82 Q55 70 51 61 Z"
        fill="#79ca58"
        {...stroke}
      />
      <path
        d="M20 76 Q32 80 45 90 C33 93 24 87 20 76 Z
           M57 87 Q70 84 83 74 C79 84 70 90 57 87 Z"
        fill="#46af62"
      />
      <path d={petals} fill="#fff9cc" {...stroke} />
      <g fill="#ffe190">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path key={angle} transform={`rotate(${angle} 48 39)`} d="M30 28 Q37 21 38.5 15 Q44 19 55 20 L48 34 Z" />
        ))}
      </g>
      <circle cx="48" cy="39" r="20.5" fill="#ffb42e" />
      <ellipse cx="47.5" cy="36.5" rx="19.4" ry="17.9" fill="#ffcf4b" />
      <circle cx="48" cy="39" r="20.5" fill="none" {...stroke} />
      <Shine x={41} y={25.8} rx={4.2} ry={1.9} rot={-23} />
      <Face x={48} y={37} s={0.67} mood={mood} look={look} />
    </Svg>
  );
}
