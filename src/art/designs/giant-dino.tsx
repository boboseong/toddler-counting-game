import { Face, Shine } from "../Face";
import { stroke } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

const green = "#82d673";
const cream = "#f1fac7";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g data-part="back" fill="#ffb343" {...stroke}>
        <path d="M32 13 C37 6 46 1 50 3.5 C53 5 52 10 51 15
          C57 10 64 8 67 12 C69 15 67 22 65 26
          C72 23 79 22 81 26 C83 30 79 37 77 40
          C84 39 88 40 88 44 C88 47 83 52 77 55 L47 40Z" />
      </g>
      <g data-part="body">
        <path d="M40 27 C61 23 74 37 78 56
          C85 57 90 52 93 49 C96 46 97 49 97 54
          C97 73 84 88 57 89 L36 89 L17 86
          C6 76 9 55 19 43Z" fill={green} {...stroke} />
        <path d="M94 55 Q93 73 75 81 L72 72 Q88 67 94 55" fill="#5abb65" />
        <path d="M35 39 C16 40 11 64 19 77 C27 90 51 90 61 78
          C73 61 55 38 35 39Z" fill={cream} />
        <path d="M24 56 Q32 59 40 57 M19 65 Q29 70 42 68"
          fill="none" stroke="#c4e998" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M22 77 C13 78 9 84 10 90 C11 96 17 96 26 96
          H33 C43 96 43 86 37 81 Q34 78 31 78" fill={green} {...stroke} />
        <path d="M15 94 Q15 88 19 87 Q23 87 24 94 M27 94 Q27 88 31 87 Q35 87 36 94" fill={cream} />
      </g>
      <g data-part="arms" fill={green} {...stroke}>
        <path d="M20 48 C13 47 14 39 8 39 C0 39 1 55 18 55" />
        <path d="M63 39 C68 44 58 51 51 54 C42 58 41 49 51 47" />
      </g>
      <g data-part="head">
        <path d="M35 10 C24 10 16 15 15 24 C15 27 12.5 28 12.5 32
          C12.5 40 22 44 34 44 C48 44 56 39 56 30 C56 18 47 10 35 10Z" fill={green} {...stroke} />
        <path d="M16 33 C16 28 24 26 34 26 C44 26 52 28 52 33
          C52 39 42 42 34 42 C25 42 16 39 16 33Z" fill={cream} />
        <Shine x={23} y={17.5} rx={2.6} ry={1.5} />
        <g fill="#4fa959">
          <circle cx={44} cy={16} r={2.1} />
          <circle cx={49} cy={18.5} r={1.4} />
        </g>
        <g fill="#789652">
          <ellipse cx={31.5} cy={29} rx={1.1} ry={1.4} />
          <ellipse cx={36.5} cy={29} rx={1.1} ry={1.4} />
        </g>
      </g>
      <Face x={34} y={24} s={0.74} mouthDy={2.5} mood={mood} look={look} />
      <g data-part="foot" transform="translate(66 76) rotate(22)">
        <path d="M-20 -2 C-20 -16 -11 -23 0 -23 C11 -23 20 -16 20 -2
          C20 11 12 21 0 21 C-12 21 -20 11 -20 -2Z" fill={green} {...stroke} />
        <ellipse cy={-1} rx={15.5} ry={17.5} fill={cream} />
        <g fill="#58b765">
          <ellipse cx={-9} cy={-7} rx={3} ry={4} />
          <ellipse cy={-11} rx={3.5} ry={4.2} />
          <ellipse cx={9} cy={-7} rx={3} ry={4} />
          <path d="M-2 -3 Q0 -7 2 -3 L4 0 L8 1 Q12 2 9 5 L6 8 L6.4 11
            Q7 15 3 13 L0 11.5 L-3 13 Q-7 15 -6.4 11 L-6 8 L-9 5
            Q-12 2 -8 1 L-4 0Z" />
        </g>
      </g>
      <g data-part="cap" transform="rotate(-10 32 10) translate(32 3)">
        <path d="M-6.8 10.6 L-4.4 8.6 L-2.2 10.5 L0 8.6 L2.2 10.5 L4.4 8.6 L6.8 10.6
          C6.6 6 4 0 0 0 C-4 0 -6.6 6 -6.8 10.6Z" fill="#7c6ae6" {...stroke} />
        <path d="M0 2 L0.9 4 L3 4.3 L1.5 5.7 L1.8 7.6 L0 6.7 L-1.8 7.6 L-1.5 5.7 L-3 4.3 L-0.9 4Z"
          fill="#ffd23f" stroke="#e8a51c" strokeWidth={0.3} />
        <circle cx={-3.8} cy={6.6} r={0.6} fill="white" />
        <circle cx={3.5} cy={5.8} r={0.5} fill="white" />
      </g>
      <g data-part="props" transform="translate(15 66) rotate(-22)" {...stroke} strokeWidth={2.56}>
        <ellipse rx={11.8} ry={3.6} fill="#ffd23f" />
        <circle r={6.8} fill="#7c6ae6" />
        <path d="M-4 -2 Q-3 -4 -1 -4" fill="none" stroke="#cec5ff" strokeWidth={1.8} />
        <path d="M-11.8 0 C-11.8 5 11.8 5 11.8 0 Q11.8 -1.6 8 -2.4 C9 0.6 -9 0.6 -8 -2.4 Q-11.8 -1.6 -11.8 0Z"
          fill="#ffd23f" strokeWidth={1.8} />
      </g>
    </Svg>
  );
}
