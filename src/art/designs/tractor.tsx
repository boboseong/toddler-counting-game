import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M15 40 L18 17 H47 L52 35 Q68 32 82 34 Q95 36 95 50 V62 Q95 73 84 73 H26 L6 53 Q4 46 15 40 Z";

// 한 칸에 30도씩, 타이어 홈에서 다음 홈까지 둥글게 잇는다.
const tire = Array.from({ length: 12 }, (_, i) => {
  const point = (a: number, r: number) => {
    const t = ((30 * i + a) * Math.PI) / 180;
    return `${(29 + r * Math.sin(t)).toFixed(2)} ${(69 - r * Math.cos(t)).toFixed(2)}`;
  };
  return `${i ? "" : "M" + point(-15, 21.7)} Q${point(-11, 21.7)} ${point(-10, 23)}
    Q${point(-9, 24.5)} ${point(-5, 24.5)} L${point(5, 24.5)}
    Q${point(9, 24.5)} ${point(10, 23)} Q${point(11, 21.7)} ${point(15, 21.7)}`;
}).join(" ") + " Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M66 37 V22 Q66 15 73 15 H77 Q80 15 80 19 Q80 23 77 23 H75 V37 Z" fill="#7d8397" {...stroke} />
      <path d="M69.5 26 V31" stroke="#c8d2e4" strokeWidth="2.5" strokeLinecap="round" />
      <path d={body} fill="#73ce56" />
      <path d="M15 40 L18 17 H47 L52 35 Q36 31 15 40 Z" fill="#47b566" />
      <path d="M6 53 C14 32 48 33 56 58 Q58 66 65 66 H94 Q92 73 84 73 H26 Z" fill="#40ac5c" />
      <path d={body} fill="none" {...stroke} />
      <path d="M21 34 L22.5 20 H42 L44.5 33 Q45 35 42 34.5 Q33 33 23 36 Q21 37 21 34 Z" fill="#9ae0f8" {...stroke} />
      <path d="M27 30 L32 24 M34 29 L37 25" stroke="#ebfdff" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 20 C8 20 11 11 17 9 Q31 4 47 8 C54 10 58 20 51 20 Z" fill="#ffcb38" {...stroke} />
      <path d="M19 13 Q26 10.5 34 11" stroke="#fff3a5" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M70.5 37.5 Q76 37.5 80 38" fill="none" stroke="#cbf88f" strokeWidth="3" strokeLinecap="round" />

      <path d={tire} fill="#474354" {...stroke} />
      <path d="M12 65 A17 17 0 0 1 32 52" stroke="#726e84" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="29" cy="69" r="12.5" fill="#ffcb38" {...stroke} />
      <path d="M21 66 Q23 60 30 60" stroke="#fff3a5" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="29" cy="69" r="4.5" fill="#ed8b25" />
      <circle cx="79" cy="80" r="13.5" fill="#474354" {...stroke} />
      <circle cx="79" cy="80" r="7" fill="#ffcb38" {...stroke} />
      <path d="M75.5 79 Q76.5 76.5 79 76.5" stroke="#fff3a5" strokeWidth="2" strokeLinecap="round" fill="none" />
      <Face x={73} y={48} s={0.74} mood={mood} look={look} />
    </Svg>
  );
}
