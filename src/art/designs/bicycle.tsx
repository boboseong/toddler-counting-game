import { Face } from "../Face";
import { Svg, Tube } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 71)`}>
      <circle r="19.5" fill="#665872" {...stroke} />
      <path d="M-15 -7 A16.5 16.5 0 0 1 -6 -15" fill="none" stroke="#a198b3" strokeWidth="2" strokeLinecap="round" />
      <circle r="14.5" fill="#fffdf6" />
      <path d="M-14 0 H14 M-7 -12 L7 12 M-7 12 L7 -12" stroke="#becedf" strokeWidth="2" />
    </g>
  );
}

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <Wheel x={23} />
      <Wheel x={77} />
      <Tube d="M45 14 H48 Q52 14 54 20 L62.5 39" color="#b8d7e5" w={4} />
      <rect x="36" y="9.5" width="14" height="9" rx="4.5" fill="#786382" {...stroke} />
      <Tube
        d="M23 71 L35 42 L48 69 Z M35 42 L30 29 M48 69 Q61 56 62 38 M62 38 L77 71"
        color="#ff5a7a"
        w={5}
      />
      <path d="M31.5 48 L26.5 60 M53.7 61 Q57.4 55 58.7 49" fill="none" stroke="#ffafbf" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M21 25 Q29 26 37 27 C43 28 42 34 36 34 Q31 34 25 36 C15 39 12 24 21 25Z" fill="#786382" {...stroke} />
      <path d="M20 28.5 L26 29" stroke="#c5aecb" strokeWidth="2" strokeLinecap="round" />
      <circle cx="23" cy="71" r="2.7" fill="#ffdc73" />
      <circle cx="77" cy="71" r="2.7" fill="#ffdc73" />
      <circle cx="48" cy="69" r="5.8" fill="#ffd568" {...stroke} />
      <path d="M48 69 L50 81" {...stroke} />
      <path d="M46.5 81 H53.5" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <path
        d="M61 16 H96 L94.5 38 Q94 46 85 46 H72 Q63 46 62.5 38Z"
        fill="#ffdc87"
        {...stroke}
      />
      <rect x="59.5" y="13.5" width="38" height="7" rx="3.5" fill="#ffb447" {...stroke} />
      <path d="M65 17 H73" stroke="#fff1c0" strokeWidth="2" strokeLinecap="round" />
      <Face x={78.5} y={31} s={0.54} mood={mood} look={look} />
    </Svg>
  );
}
