import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const top = "M6 48 C6 27 25 11 50 11 C75 11 94 27 94 48";
const base = "C94 73 77 89 50 89 C23 89 6 73 6 48 Z";
const hole = "M34 38 C34 31 41 27 50 27 C59 27 66 31 66 38 C66 45 59 49 50 49 C41 49 34 45 34 38 Z";
const icing = "M6 48 C8 55 13 51 15 58 C17 66 26 65 28 58 C30 51 39 57 48 57 C57 57 64 52 68 58 C71 63 78 63 80 57 C82 50 90 57 94 48";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={`${top} ${base} ${hole}`} fill="#ff91b9" fillRule="evenodd" />
      <path d={`${icing} ${base}`} fill="#ffca78" />
      <path d={`M6 48 C11 71 30 83 50 83 C70 83 89 71 94 48 ${base}`} fill="#ee9a50" />
      <path d="M34 38 C34 31 41 27 50 27 C59 27 66 31 66 38 L65 41 C60 32 40 32 35 41 Z" fill="#d48147" />
      <path d={icing} fill="none" stroke="#ab514a" strokeWidth={2.4} strokeLinecap="round" />
      <path d={`${top} ${base} ${hole}`} fill="none" {...stroke} />
      <g fill="none" strokeWidth={4} strokeLinecap="round">
        <path d="M20 30 Q24 25 30 23" stroke="#ffdae7" />
        <path d="M38 19 L43 21 M72 31 L77 28 M18 47 L23 45" stroke="#ffed76" />
        <path d="M56 21 L61 19 M24 35 L27 39 M73 43 L78 46" stroke="#66e2d5" />
        <path d="M84 37 L85 41 M30 47 L34 50" stroke="#fff8e9" />
      </g>
      <Face x={50} y={mood === "hmm" ? 71 : 68} s={0.88} eyeGap={13} mouthDy={-1} mood={mood} look={look} />
    </Svg>
  );
}
