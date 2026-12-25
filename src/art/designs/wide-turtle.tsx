import { Face, Shine } from "../Face";

import { stroke } from "../palette";
import type { ArtProps } from "../types";

const head = "M71 46 C71 38 76 32 84 32 C92 32 97 38 97 46 C97 53 92 58 84 58 Q80 58 77 56.5 Q70 58 64 56 L63 46 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <g transform="translate(32 -20) scale(2) translate(-84 -44)">
      <g {...stroke}>
        <path d={head} fill="#b2e883" />
        <path d="M71 46 Q71 53 77 56.5" strokeWidth={1.4} fill="none" />
      </g>
      <path d="M74 49 Q84 44 94 49 Q92 56.5 84 56.5 Q76 56.5 74 49" fill="#e6f6af" />
      <Shine x={80} y={36.7} rx={2.6} ry={1.25} rot={-24} />
      <g transform="translate(84.4 44) scale(.44)">
        <Face x={0} y={0} mood={mood} look={look} eyeScale={1.1} />
      </g>

    </g>
  );
}

export function ShellPattern({width,height}:{width:number;height:number}) {
  return (
    <g transform={`scale(${width / 57} ${height / 18}) translate(-41 -41)`}>
      <g fill="#bdf1b1" stroke="#359e7c" strokeWidth={1.6} strokeLinejoin="round">
        <path d="M31 41 Q31 39 39 36 Q41 35.3 43 36 Q51 39 51 41 V44 Q51 46 43 48 Q41 48.6 39 48 Q31 46 31 44 Z" />
        <path d="M31 40 L21 38 M31 44 L25 49 M51 40 L61 38 M51 44 L57 49 M41 36 V32 M41 48 V52" />
      </g>
    </g>
  );
}
