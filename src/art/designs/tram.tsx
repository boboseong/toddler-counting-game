import { Face } from "../Face";
import { Svg } from "../Svg";
import { Wheel } from "../items";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const body = "M8 29 H90 Q95 43 95 62 V68 Q95 82 80 82 H21 Q6 82 6 68 V48 Q6 37 8 29Z";
const glass = "M48 34.5 H80 Q86 34.5 87 41 L89 55 Q90 63 82 63 H48 Q42 63 42 57 V41 Q42 34.5 48 34.5Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M24 4 H60 M42 4 L57 12 L42 21 L27 12Z" fill="none" {...stroke} />
      {[19, 35, 62, 78].map(x => (
        <Wheel key={x} x={x} y={87} r={6} />
      ))}

      <path d={body} fill="#fff4d2" />
      <path d="M6 58 H35 C43 58 40 67 51 67 H81 Q91 67 95 60 V68 Q95 82 80 82 H21 Q6 82 6 68Z" fill="#5bcd8c" />
      <path d="M7 73 Q10 77 22 77 H79 Q91 77 94 73 Q91 82 80 82 H21 Q10 82 7 73Z" fill="#32aa7a" />
      <path d={body} fill="none" {...stroke} />
      <path d="M9 30 Q2 30 6 25 Q11 19 23 19 H72 Q86 19 93 25 Q98 30 90 30Z" fill="#43b97c" {...stroke} />
      <path d="M16 25 Q20 23 26 23 H46" fill="none" stroke="#a0efb6" strokeWidth={2.5} strokeLinecap="round" />

      {[12, 27].map(x => (
        <rect key={x} x={x} y={36} width={10.5} height={18} rx={3.5} fill="#ace1f4" {...stroke} strokeWidth={2.2} />
      ))}
      <path d={glass} fill="#cef2ff" />
      <path d="M44 48 V41 Q44 37 49 37 H55Z" fill="#fff" opacity={0.85} />
      <path d={glass} fill="none" {...stroke} strokeWidth={2.4} />
      <Face x={65.5} y={47.5} s={0.72} mood={mood} look={look} mouthDy={-2} mouthScale={[1, 0.88]} />

      <path d="M47 73 H84" stroke="#fff4d2" strokeWidth={3.2} strokeLinecap="round" />
      <circle cx={65.5} cy={73} r={5.5} fill="#ffcf50" {...stroke} strokeWidth={2.5} />
      <circle cx={64.5} cy={72} r={2.5} fill="#fff4b8" />
    </Svg>
  );
}
