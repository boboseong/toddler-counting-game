import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

function Roller({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${93 - r})`}>
      <circle r={r} fill="#545268" {...stroke} />
      <circle r={r * 0.54} fill="#fff4d6" />
      <circle r={r * 0.29} fill="#ffb83a" />
    </g>
  );
}

const deck = "M6 66 Q10 56 22 56 H54 Q63 56 68 44 Q69 41 72 40 L78 39 L85 68 Q74 69 69 77 Q66 82 60 82 H35 Q29 82 28 77 Q23 69 15 71 Q4 74 6 66Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <Roller x={16} r={10.5} />
      <path d="M61 15 H72 L81 53 L70 55Z" fill="#cbeafd" {...stroke} />
      <path d="M65 20 L71 45" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" />

      <path d={deck} fill="#59baff" />
      <path d="M28 75 Q31 78 36 78 H57 Q63 78 65 72 Q69 61 83 60 L85 68 Q74 69 69 77 Q66 82 60 82 H35 Q29 82 28 75Z" fill="#318fe3" />
      <path d="M12 64 Q16 60 23 60 H30 M71 50 L72 47" stroke="#caeeff" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d={deck} fill="none" {...stroke} />
      <Roller x={83} r={12} />

      <rect x="46" y="10" width="41" height="10" rx="5" fill="#59baff" {...stroke} />
      {[41, 74].map(x => (
        <g key={x}>
          <rect x={x} y="7" width="18" height="16" rx="6" fill="#ffc448" {...stroke} />
          <path d={`M${x + 5} 12 h6`} stroke="#fff0ac" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      <Face x={48} y={mood === "hmm" ? 69 : 66} s={0.68} mood={mood} look={look} />
    </Svg>
  );
}
