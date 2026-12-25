import { Face, Shine } from "../Face";
import { Svg, Tube } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const berry = "M0 -19 C-11 -25 -23 -17 -23 -3 C-23 11 -12 22 0 22 C13 22 23 10 23 -3 C23 -17 12 -25 0 -19 Z";

function Berry({ mood, look, color }: ArtProps & { color: string }) {
  return (
    <g>
      <path d={berry} fill={color} />
      <path d="M-22 2 C-15 21 13 24 20 -10 C22 -7 23 -5 23 -3 C23 10 13 22 0 22 C-10 22 -20 13 -22 2Z" fill="#c61742" opacity={0.5} />
      <path d={berry} fill="none" {...stroke} />
      <Shine x={-12} y={-11} rx={2.6} ry={4.9} rot={43} />
      <Face x={0} y={0} s={0.69} eyeScale={1.1} mood={mood} look={look} />
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <Tube d="M30.5 56 Q34 32 55 13 Q66 22 69.5 47" color="#9dcc46" w={3.8} />
      <path d="M53 13 C60 2 78 3 88 14 C90 16 90 18 87 19 C72 24 60 23 53 13Z" fill="#80cd58" {...stroke} />
      <path d="M56 13 Q65 10 78 15" stroke="#4b943b" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <g transform="translate(71.5 62) rotate(-7)">
        <Berry color="#fa3d5e" mood={mood} look={look} />
      </g>
      <g transform="translate(28.5 71) rotate(7)">
        <Berry color="#ff505a" mood={mood} look={look} />
      </g>
    </Svg>
  );
}
