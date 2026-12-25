import { Face } from "../Face";

import { stroke } from "../palette";
import type { ArtProps } from "../types";

function Seat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={80} height={80} rx={17} fill="#c5ebff" {...stroke} />
      <path d="M10 25V18Q10 10 18 10H31" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <rect x={16} y={15} width={48} height={49} rx={15} fill="#ff8974" {...stroke} />
      <rect x={10} y={53} width={60} height={15} rx={7.5} fill="#fa655c" {...stroke} />
    </g>
  );
}

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${222 - r})`}>
      <circle r={r} fill="#47455d" {...stroke} />
      <circle r={r * 0.57} fill="#ffe293" />
    </g>
  );
}

export default function Design({ mood, look, seats, w, h }: ArtProps & { seats: { x: number; y: number }[]; w: number; h: number }) {
  return (
    <>
      <g transform={`translate(4 42) scale(${(w - 190) / 308} ${(h - 76) / 150}) translate(-4 -42)`}>
      <rect x={296} y={162} width={50} height={15} rx={6} fill="#59586b" {...stroke} />
      <path
        d="M4 88Q4 49 43 46Q158 37 273 46Q312 49 312 88V163Q312 192 283 192H33Q4 192 4 163Z"
        fill="#64d89e" {...stroke}
      />
      <path d="M36 56Q158 46 280 56" fill="none" stroke="#b4f2c4" strokeWidth={7} strokeLinecap="round" />
      <path d="M6 162H310Q310 190 283 190H33Q6 190 6 162Z" fill="#39ad80" />
      <path d="M6 162H310" stroke="#ffe38c" strokeWidth={7} />
      </g>
      {seats.map((seat,i) => <Seat key={i} {...seat} />)}
      <g transform={`translate(0 ${h - 226})`}>
      {w < 360 ? <Wheel x={64} r={27} /> : <>
        <Wheel x={56} r={27} />
        <Wheel x={w - 228} r={27} />
      </>}
      </g>
      <g transform={`translate(${w - 498} ${h - 226})`}>

      <rect x={330} y={36} width={68} height={155} rx={16} fill="#ff675c" {...stroke} />
      <path d="M343 60V96" stroke="#ffad93" strokeWidth={8} strokeLinecap="round" />
      <path d="M322 37Q328 18 364 18T406 37Q409 48 396 48H332Q319 48 322 37Z" fill="#d74546" {...stroke} />
      <path d="M418 23H466Q454 51 458 93H426Q430 51 418 23Z" fill="#47455d" {...stroke} />
      <rect x={412} y={5} width={60} height={21} rx={10} fill="#ff675c" {...stroke} />

      <rect x={362} y={77} width={121} height={112} rx={45} fill="#4793ec" {...stroke} />
      <ellipse cx={428} cy={126} rx={48} ry={43} fill="#aee4ff" />
      <Face x={428} y={117} s={1.7} mood={mood} look={look} />
      <path d="M340 171H468Q480 171 485 182L492 196Q496 205 485 205H340Z" fill="#ffcb51" {...stroke} />
      <Wheel x={355} r={32} />
      <Wheel x={445} r={32} />
      <rect x={348} y={183} width={104} height={14} rx={7} fill="#ff675c" {...stroke} />
    </g>
    </>
  );
}
