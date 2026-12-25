import { useId } from "react";
import { Face, Shine } from "../Face";

import { stroke } from "../palette";
import type { ArtProps } from "../types";

const gold = "#ffd259";
const cream = "#ffefbd";
const patch = "#d97734";
const mane = "#af5d32";
const hoof = "#875037";
const coat = `M-55 -126
  C-63 -103 -68 -81 -56 -62
  C-52 -54 -54 -29 -56 -11
  Q-60 0 -52 0 H-39 Q-34 0 -34 -6
  L-32 -52 Q-7 -43 14 -51
  C17 -38 18 -24 16 -11
  Q12 0 20 0 H33 Q38 0 38 -6
  C38 -27 39 -44 53 -58
  C69 -77 67 -112 43 -122
  C28 -129 8 -128 -6 -127
  Q-34 -132 -55 -126 Z`;

function FarLeg({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-12 -74 H9 L11 -14 Q13 -6 7 -6 H-6 Q-13 -6 -9 -16 Z" fill="#eda739" {...stroke} />
      <path d="M-8 -16 Q1 -19 10 -16 L10 -10 Q10 -7 6 -7 H-5 Q-11 -7 -8 -16Z" fill={hoof} />
    </g>
  );
}

export function Body() {
  const clip = useId();
  return (
    <>
        <defs>
          <clipPath id={clip}><path d={coat} /></clipPath>
        </defs>
        <path d="M49 -108 C76 -105 72 -80 79 -71 Q78 -65 73 -67 C63 -76 72 -98 47 -99Z" fill={gold} {...stroke} />
        <path d="M73 -74 C65 -66 72 -51 83 -50 C87 -62 85 -70 73 -74Z" fill={mane} {...stroke} />
        <FarLeg x={-14} />
        <FarLeg x={51} />
        <g clipPath={`url(#${clip})`}>
          <path d={coat} fill={gold} />
          <path d="M-55 -188 H-43 C-40 -129 -65 -95 -40 -73 C-13 -58 34 -65 37 -60 L24 -44 H-41 L-74 -71Z" fill={cream} />
          <path d="M61 -119 C63 -85 44 -74 31 -62 C24 -51 30 -12 25 1 H68 V-119Z" fill="#f6b139" />
          <g fill={patch}>
            <path d="M-28 -183 Q-43 -182 -39 -170 Q-35 -163 -21 -169 L-20 -187Z" />
            <path d="M-46 -156 Q-40 -166 -32 -157 Q-25 -146 -39 -142 Q-50 -141 -46 -156Z" />
            <path d="M-26 -140 Q-38 -138 -35 -128 Q-32 -120 -22 -123 Q-15 -125 -18 -133Z" />
            <path d="M-35 -112 Q-22 -118 -16 -107 Q-10 -97 -24 -91 Q-37 -86 -40 -99 Q-42 -108 -35 -112Z" />
            <path d="M-5 -130 Q-9 -110 5 -108 Q22 -106 22 -130Z" />
            <path d="M33 -107 Q46 -112 51 -100 Q54 -86 40 -84 Q25 -84 25 -95 Q24 -104 33 -107Z" />
            <path d="M-6 -90 Q2 -100 12 -92 Q20 -83 12 -75 Q0 -67 -7 -77 Q-11 -84 -6 -90Z" />
            <path d="M-59 -77 Q-42 -81 -42 -69 Q-42 -59 -55 -58Z" />
            <path d="M36 -70 Q47 -77 52 -58 L39 -50 Q28 -58 36 -70Z" />
          </g>
          <path d="M-60 -12 Q-45 -17 -31 -12 V3 H-60Z M12 -12 Q27 -17 42 -12 V3 H12Z" fill={hoof} />
          <path d="M27 -118 Q35 -118 42 -114" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.46} />
        </g>
        <path d={coat} fill="none" {...stroke} />
    </>
  );
}

export function Head({mood,look}: ArtProps) {
  return (
    <>
          {[-1, 1].map(side => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M9 -24 L11 -44 H20 L19 -22Z" fill={gold} {...stroke} />
              <circle cx={16} cy={-45} r={7} fill={mane} {...stroke} />
              <path d="M24 -18 C30 -31 47 -34 54 -29 C57 -18 46 -5 30 -7Z" fill={gold} {...stroke} />
              <path d="M30 -16 Q37 -26 48 -25 Q46 -15 33 -12Z" fill="#ff9c82" />
            </g>
          ))}
          <path d="M-34 3 C-34 -18 -21 -31 0 -31 C21 -31 34 -18 34 3 C34 23 19 32 0 32 C-19 32 -34 23 -34 3Z" fill={gold} {...stroke} />
          <path d="M-8 -29 Q1 -30 11 -27 C11 -16 5 -13 -2 -16 Q-9 -19 -8 -29Z" fill={patch} />
          <Shine x={-18} y={-18} rx={3.4} ry={6.4} rot={44} />
          <path d="M-22 18 C-22 8 -11 4 0 4 C11 4 22 8 22 18 C22 26 12 30 0 30 C-12 30 -22 26 -22 18Z" fill={cream} />
          <g fill={hoof}>
            <ellipse cx={-6} cy={10} rx={2.3} ry={1.6} transform="rotate(22 -6 10)" />
            <ellipse cx={6} cy={10} rx={2.3} ry={1.6} transform="rotate(-22 6 10)" />
          </g>
          <Face x={0} y={-2} s={1.16} mood={mood} look={look} mouthDy={6.6} />
    </>
  );
}
