import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

function Hole({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${rx} ${ry})`}>
      <ellipse cy=".22" rx="1" ry="1" fill="#fff4a5" />
      <circle r="1" fill="#de8620" />
      <path d="M-1 0 C-.6 -.69 .75 -.5 1 0 A1 1 0 0 1 -1 0" fill="#ffae26" />
    </g>
  );
}

const top = "M8 46 Q8 42 14 38 L56 14 Q60 12 66 14 C80 20 92 35 92 46";
const edge = "Q92 50 84 50 L15 45 Q10 45 9 43";
const base = "V78 Q92 88 82 87 L17 82 Q8 81 8 73";
const wedge = `${top} V54 C92 57 84 55 84 63 C84 71 92 69 92 72 ${base} Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={wedge} fill="#ffd14a" />
      <path d={`${top} ${edge} Z`} fill="#ffea82" />
      <path d={`M92 46 ${edge}`} stroke="#c5791b" strokeWidth={2.4} fill="none" />
      <path d={`M8 66 Q9 76 20 76 L80 81 Q91 82 92 73 ${base} Z`} fill="#ffb730" />
      <path d="M25 37 L49 23" stroke="#fff9cc" strokeWidth={3.4} strokeLinecap="round" />
      <Hole x={60} y={31} rx={10.5} ry={6.4} />
      <Hole x={38} y={38} rx={5} ry={3.1} />
      <Hole x={77} y={41} rx={4} ry={2.6} />
      <Hole x={20} y={57} rx={6.1} ry={6.1} />
      <Hole x={79} y={74} rx={4.8} ry={4.8} />
      <path d={wedge} fill="none" {...stroke} />
      <Face x={49} y={62.5} s={0.88} mood={mood} look={look} />
    </Svg>
  );
}
