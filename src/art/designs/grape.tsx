import { Face, Shine } from "../Face";
import { Svg, Tube } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const bunch = `M37.4 25.8
  A15 15 0 0 1 62.6 25.8
  A17 17 0 1 1 79.3 55.4
  A15 15 0 0 1 65 78.9
  A15 15 0 1 1 35 78.9
  A15 15 0 0 1 20.7 55.4
  A17 17 0 1 1 37.4 25.8 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <Tube d="M50 26 Q49 13 39 9" w={4} color="#c58a52" />
      <path
        d="M49 21 C51 9 64 4 78 7 C77 19 66 27 49 21Z"
        fill="#91d755"
        {...stroke}
      />
      <path d="M51 20 Q59 14 69 12" fill="none" stroke="#54a542" strokeWidth={2.5} strokeLinecap="round" />

      <path d={bunch} fill="#8140b8" />
      <circle cx={50} cy={33} r={14} fill="#ab6de7" />
      <circle cx={49} cy={77} r={13.5} fill="#b778ef" />
      <g stroke="#8140b8" strokeWidth={2.4}>
        <circle cx={33} cy={64} r={14} fill="#ae6fe8" />
        <circle cx={67} cy={64} r={14} fill="#a05bdd" />
        <circle cx={28} cy={40} r={16} fill="#bc83f6" />
        <circle cx={72} cy={40} r={16} fill="#af70ed" />
      </g>
      <path d={bunch} fill="none" {...stroke} />

      <Shine x={22} y={33} rx={2.8} ry={4.7} rot={40} />
      <Shine x={74} y={31} rx={2.4} ry={3.6} rot={-46} />
      <Shine x={25} y={62} rx={1.8} ry={2.5} rot={15} />
      <circle cx={50} cy={51} r={23} fill="#8140b8" />
      <circle cx={50} cy={50} r={20.8} fill="#cb99ff" />
      <Face x={50} y={48} s={0.75} eyeScale={1.15} mood={mood} look={look} />
    </Svg>
  );
}
