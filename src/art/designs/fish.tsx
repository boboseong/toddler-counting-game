import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const belly = "M6.5 61 C11 74 25 81 38 81 C56 81 68 68 75 57";
const fin = "#429ff0";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M30 26 C34 14 48 9 58 12 C63 14 56 21 59 32 Z" fill={fin} {...stroke} />
      <path
        d="M65 50 C74 39 87 25 94 29 C99 32 94 43 90 50 C94 57 99 68 93 71 C86 75 73 62 65 50 Z"
        fill={fin}
        {...stroke}
      />
      <path d="M81 46 Q84 42 88 39 M81 54 Q84 58 88 61" fill="none" stroke="#87d9ff" strokeWidth={3} strokeLinecap="round" />
      <path d={`${belly} Q79 50 75 43 C67 31 54 21 37 21 C20 21 5 34 5 52 Q5 56.5 6.5 61 Z`} fill="#79d4ff" {...stroke} />
      <path d={`${belly} C52 75 29 63 6.5 61 Z`} fill="#e1fbff" />
      <path d={belly} fill="none" {...stroke} />
      <path d="M54 48 C57 45 67 44 68 49 C69 56 62 63 55 56" fill={fin} stroke="#227dc4" strokeWidth={2.6} strokeLinecap="round" />
      <Shine x={24} y={31} rx={6} ry={2.5} rot={-28} />
      <Face x={31} y={48} s={0.8} mood={mood} look={look} />
    </Svg>
  );
}
