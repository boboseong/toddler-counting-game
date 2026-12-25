import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M7 58 C7 40 21 30 41 30 C68 30 88 41 88 58 C88 76 68 88 41 88 C20 88 7 77 7 58Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g className="flap" style={{ transformOrigin: "80% 100%" }}>
        <path d="M55 42 C39 34 32 10 47 8 C61 6 64 28 59 42Z" fill="#c0e9fa" {...stroke} />
        <Shine x={45} y={18} rx={2.6} ry={4.6} rot={18} />
      </g>
      <g className="flap-r" style={{ transformOrigin: "20% 100%" }}>
        <path d="M57 41 C58 23 72 8 82 17 C94 28 74 43 60 45Z" fill="#def6ff" {...stroke} />
        <Shine x={76} y={22} rx={2.8} ry={5} rot={52} />
      </g>
      <path d="M20 39 Q18 28 9 24 M29 34 Q24 24 25 16" fill="none" {...stroke} />
      <circle cx={9} cy={24} r={4.1} fill={INK} />
      <circle cx={25} cy={16} r={4.1} fill={INK} />
      <path d="M85 53 Q97 56 97 59 Q97 62 85 65Z" fill={INK} />
      <path d={body} fill="#ffda4a" />
      <path d="M7 58 C11 75 29 81 48 79 C68 77 83 69 88 55 C89 75 68 88 41 88 C20 88 7 77 7 58Z" fill="#ffb531" />
      <path
        d="M44 30 C54 44 56 73 46 88 L58 86 C67 72 65 46 56 31Z
           M65 34 C74 47 75 70 66 83.4 L78 77 C84 67 83 51 76 40Z"
        fill="#664032"
      />
      <path d={body} fill="none" {...stroke} />
      <Shine x={24} y={40.5} rx={6.3} ry={2.6} rot={-24} />
      <Face x={29.5} y={57} s={0.76} eyeScale={1.1} mood={mood} look={look} />
    </Svg>
  );
}
