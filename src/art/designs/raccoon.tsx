import { type CritterSpec } from "../Critter";
import { Shine } from "../Face";
import { BLUSH, stroke } from "../palette";

const fur = "#a8afbd";
const cream = "#fff9ec";
const mask = "#514e60";
const tail = "M60 78 Q74 79 77 64 C79 43 94 40 97 60 Q98 68 96 75 Q94 83 89 87 Q78 97 61 92 Z";

export const spec: CritterSpec = {
  fur,
  light: cream,
  limbs: "#797687",
  ears: "none",
  nose: "dot",
  eyeGap: 13,
  faceY: 42,
  mouthDy: 7.5,
  mouthScale: [1, 0.92],
  cheeks: false,
  back: (
    <g>
      <path d={tail} fill={mask} />
      <path d="M77 64 Q87 58 97 60 Q98 68 96 75 Q87 69 73 73 Z" fill="#c9cdda" />
      <path d="M67 77 Q79 77 89 87 Q84 92 77 93 Q73 85 64 84 Z" fill="#c9cdda" />
      <path d={tail} fill="none" {...stroke} />
    </g>
  ),
  crown: (
    <g>
      <path d="M23 34 C16 25 16 10 22 8 Q30 5 42 20 L23 34 Z M77 34 C84 25 84 10 78 8 Q70 5 58 20 L77 34 Z" fill={cream} {...stroke} />
      <path d="M25 29 Q21 10 28 15 Q33 18 36 24 Z M75 29 Q79 10 72 15 Q67 18 64 24 Z" fill={mask} />
    </g>
  ),
  head: (
    <g>
      <path
        d="M50 15 C67 15 76 24 80 38 C82 45 86 46 85 51 C83 61 68 72 50 72 C32 72 17 61 15 51 C14 46 18 45 20 38 C24 24 33 15 50 15 Z"
        fill={fur}
        {...stroke}
      />
      <Shine x={36} y={22.8} rx={5} ry={2.1} rot={-25} />
    </g>
  ),
  marks: (
    <g>
      <path
        d="M50 36 C41 20 25 28 21 42 Q15.5 48 16.6 51 C18.6 60 33.5 70.4 50 70.4 C66.5 70.4 81.4 60 83.4 51 Q84.5 48 79 42 C75 28 59 20 50 36 Z"
        fill={cream}
      />
      <path
        d="M50 40 C42 29 32 30 26 38 Q23 43 18 45 C22 54 36 56 44 49 Q50 43 56 49 C64 56 78 54 82 45 Q77 43 74 38 C68 30 58 29 50 40 Z"
        fill={mask}
      />
      <g fill="#fff">
        <ellipse cx="37.65" cy="42" rx="7.1" ry="7" />
        <ellipse cx="62.35" cy="42" rx="7.1" ry="7" />
      </g>
      <g fill={BLUSH} opacity="0.65">
        <ellipse cx="29" cy="56.5" rx="5" ry="3.1" />
        <ellipse cx="71" cy="56.5" rx="5" ry="3.1" />
      </g>
    </g>
  ),
  front: <Shine x={48.7} y={50} rx={1.3} ry={0.75} />,
};
