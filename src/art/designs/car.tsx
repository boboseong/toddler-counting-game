import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M5 58 Q5 48 12 41 L18 28 C23 17 31 14 44 14 C58 14 65 19 71 30 L76 40 C89 41 95 47 95 60 Q95 73 82 73 H18 Q5 73 5 58Z";
const glass = "M24 39 Q20 39 22 34 C26 24 32 21 43 21 C55 21 61 25 67 36 Q68 39 64 39Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={body} fill="#ff6a5c" />
      <path d="M6 58 C10 65 17 68 28 68 H75 Q91 68 95 59 Q95 73 82 73 H18 Q5 73 6 58" fill="#ea4947" />
      <path d={body} fill="none" {...stroke} />
      <path d={glass} fill="#a2e3f6" />
      <path d="M23 39 L34 22 L41 21 L29 39Z M47 39 L57 24 L61 27 L53 39Z" fill="#e6fcff" />
      <path d={glass} fill="none" {...stroke} strokeWidth={2.5} />
      <path d="M43 22 V38" {...stroke} />
      <path d="M12 51 Q13 47 17 45" fill="none" stroke="#ffbba6" strokeWidth={4} strokeLinecap="round" />
      <circle cx={85.5} cy={52.5} r={5.5} fill="#ffe276" {...stroke} strokeWidth={2.4} />
      {[21.5, 78.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy={74} r={11.5} fill="#4d4552" {...stroke} />
          <circle cx={x} cy={74} r={5.5} fill="#fff1cf" />
        </g>
      ))}
      <Face x={50} y={53} s={0.8} eyeScale={1.05} mood={mood} look={look} />
    </Svg>
  );
}
