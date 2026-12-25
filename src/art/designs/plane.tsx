import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const hull = "M8 49 L5 32 Q4 28 9 28 H14 Q17 28 20 32 L27 41 C40 39 54 32 72 32 C86 32 96 41 96 51 C96 61 84 68 66 68 C42 68 22 61 11 54 Q8 52 8 49 Z";
const wing = "M43 56 L27 81 Q24 87 31 87 H39 Q43 87 47 83 L67 61 Q70 56 64 56 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="rotate(-7 50 50)">
        <path d="M44 44 L28 16 Q25 11 32 11 H40 Q44 11 48 15 L73 39 Z" fill="#79b9ff" {...stroke} />
        <path d="M35 16 H40 Q42 16 45 19 L49 23" fill="none" stroke="#c8edff" strokeWidth="3" strokeLinecap="round" />
        <path d={hull} fill="#fffefd" />
        <path d="M8 49 C33 54 48 63 69 63 Q88 63 96 51 C96 61 84 68 66 68 C42 68 22 61 11 54 Q8 52 8 49" fill="#c4e5ff" />
        <path d="M7 44 L5 32 Q4 28 9 28 H14 Q17 28 20 32 L27 41 Q17 46 7 44" fill="#72b7ff" />
        <path d={hull} fill="none" {...stroke} />
        {[30, 41, 52].map((x) => (
          <rect key={x} x={x - 3.5} y="44" width="7" height="8.5" rx="3.5" fill="#51b1e2" />
        ))}
        <g transform="translate(-1 2)">
          <path d={wing} fill="#8dccff" />
          <path d="M31 75 Q40 78 53 77 L47 83 Q43 87 39 87 H31 Q24 87 27 81 Z" fill="#509aff" />
          <path d={wing} fill="none" {...stroke} />
          <path d="M39 71 L45 62 Q46 61 49 61 H54" fill="none" stroke="#d9f3ff" strokeWidth="3.1" strokeLinecap="round" />
        </g>
        <Face x={76} y={46} s={0.67} eyeScale={1.08} mood={mood} look={look} />
      </g>
    </Svg>
  );
}
