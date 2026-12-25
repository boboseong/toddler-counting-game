import { Face } from "../Face";

import { stroke } from "../palette";
import type { ArtProps } from "../types";

function Seat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={80} height={80} rx={12} fill="#b9e9fa" {...stroke} strokeWidth={6} />
      <path d="M5 27V13Q5 5 13 5H47L35 17H15Z" fill="#f1fcff" />
      <rect x={17} y={13} width={46} height={48} rx={13} fill="#ff7967" {...stroke} strokeWidth={4} />
      <path d="M25 27Q25 21 32 21H44" fill="none" stroke="#ffb49b" strokeWidth={4} strokeLinecap="round" />
      <rect x={10} y={54} width={60} height={14} rx={7} fill="#f8574b" {...stroke} strokeWidth={4} />
    </g>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 41.8)`}>
      <circle r={7.4} fill="#484359" {...stroke} />
      <circle r={3.8} fill="#fff2c8" />
      <circle r={1.65} fill="#ffac32" />
    </g>
  );
}

const body = "M2 12Q2 2 12 2H78C90 2 93 10 94.5 21Q98 23 98 29V34Q98 42 90 42H10Q2 42 2 34Z";

export default function Design({ mood, look, seats, w, h }: ArtProps & { seats: { x: number; y: number }[]; w: number; h: number }) {
  return (
    <>
      <g transform={`scale(${w / 100} ${h / 51.5})`}>
        <path d={body} fill="#ffce43" />
        <path d="M2 30H60Q75 30 85 26Q94 23 98 29V34Q98 42 90 42H10Q2 42 2 34Z" fill="#ff9f2e" />
        <path d="M2 29H61C77 29 86 23 94 25C88 25 78 33 61 33H2Z" fill="#fff2bb" />
        <path d="M75 6H79Q86 6 88 11" fill="none" stroke="#fff2a8" strokeWidth={2} strokeLinecap="round" />
        <path d={body} fill="none" {...stroke} />
      </g>
      {seats.map((seat,i) => <Seat key={i} {...seat} />)}
      <g transform={`translate(${w - 400} ${(h - 206) / 2}) scale(4)`}>
        <g transform="translate(83.25 15.5) scale(.39)">
          <Face x={0} y={0} s={0.85} mood={mood} look={look} eyeGap={14}
            eyeScale={1.35} mouthScale={[1.2, 1.2]} mouthDy={2} />
        </g>
        <circle cx={92.5} cy={31.5} r={2.7} fill="#fff5cb" {...stroke} strokeWidth={1.3} />
      </g>
      <g transform={`translate(0 ${h - 206}) scale(4)`}>
        <Wheel x={Math.min(17,w/9)} />
        <Wheel x={w/4 - 18} />
      </g>
    </>
  );
}
