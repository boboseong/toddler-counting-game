import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { BLUSH, MOUTH, TONGUE, stroke } from "../palette";
import type { ArtProps } from "../types";

const outline = `M19 51 C12 47 9 40 9 33 C9 17 22 7 38 7
  C55 7 67 19 67 34 Q67 42 63 48
  C73 51 81 46 87 41 C92 37 95 40 95 48
  C95 78 81 92 51 92 C26 92 10 82 10 67 Q10 57 19 51 Z`;

export default function Design({ mood = "happy", look }: ArtProps) {
  const open = mood === "happy" || mood === "cheer" || mood === "surprised" || mood === "hungry";
  return (
    <Svg>
      <path d={outline} fill="#ffdb42" />
      <path d="M10 67 C15 79 30 83 51 83 C76 83 90 72 95 48 C95 78 81 92 51 92 C26 92 10 82 10 67" fill="#ffb733" />
      <path d="M19 51 C32 58 53 59 63 48 C59 64 29 69 19 51" fill="#f8b02e" />
      <path d={outline} fill="none" {...stroke} />
      <Shine x={29} y={15} rx={6} ry={2.9} />
      <Shine x={17} y={67} rx={2.4} ry={4.8} rot={10} />

      <path d="M44 71 C44 63 53 61 62 62 Q71 63 79 58 C84 55 84 69 76 76 C66 85 44 82 44 71Z"
        fill="#ffc535" stroke="#d78b20" strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M45.5 70 C46 64 53 62.5 62 63.5 Q71 64.5 79 59.5 Q81 58 81 62 Q65 82 45.5 70" fill="#ffed80" />

      <ellipse cx={53} cy={38} rx={6.5} ry={4.2} fill={BLUSH} opacity={0.76} />
      <Face x={32} y={28.5} s={0.95} mood={mood} look={look} mouth="none" cheeks={false} />
      <g transform="translate(0 1.5)">
        {open && (
          <g>
            <path d="M9 46 Q12 59 24 59 Q37 59 40 45 Z" fill={MOUTH} {...stroke} />
            <path d="M15 54 Q23 50 31 55 Q23 60 15 54" fill={TONGUE} />
          </g>
        )}
        <path
          d={`M5 45 C5 41 12 43 18 40 Q25 36 32 40 Q35 42 40 42
            C46 42 44 48 38 50 ${open ? "C31 48 13 52 7 48" : "C27 58 8 55 5 47"} Q5 46 5 45 Z`}
          fill="#ff922b" {...stroke}
        />
        <path d="M15 45 Q24 38 31 43 Q25 42 15 45" fill="#ffd890" />
      </g>
    </Svg>
  );
}
