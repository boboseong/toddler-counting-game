import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cabin = "M50 28 C25 28 20 31 16 48 L13 62 C9 82 20 94 39 94 H61 C80 94 91 82 87 62 L84 48 C80 31 75 28 50 28Z";
const glass = "M50 37 C30 37 27 38 25 46 L23.5 52 Q22.5 56.5 28 56.5 H72 Q77.5 56.5 76.5 52 L75 46 C73 38 70 37 50 37Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M4 22.2 96 3.8" {...stroke} />
      <path d="M46 14 H54 V32 H46Z" fill="#94b4c8" {...stroke} />
      <g transform="rotate(-11.31 50 13)">
        <rect x="34" y="7.5" width="32" height="11" rx="5.5" fill="#accbdc" {...stroke} />
        <path d="M40 11 H56" stroke="#e8f8ff" strokeWidth="2" strokeLinecap="round" />
      </g>

      <path d={cabin} fill="#ff6256" />
      <path d="M13 65 Q14 89 41 89 H59 Q82 89 87 65 C90 82 80 94 61 94 H39 C20 94 10 82 13 65Z" fill="#e34448" />
      <path d="M22 40 Q25 33 40 33" fill="none" stroke="#ffaea0" strokeWidth="3" strokeLinecap="round" />
      <path d={cabin} fill="none" {...stroke} />

      <path d={glass} fill="#afe5fa" />
      <path d="M37 37 H45 L32.5 56.5 H24.5Z M63 37 H68 L55.5 56.5 H50.5Z" fill="#fff" opacity=".6" />
      <path d={glass + " M50 37 V56.5"} fill="none" {...stroke} strokeWidth="2.6" />
      <ellipse cx="29" cy="79" rx="5.5" ry="3.3" fill="#ffb497" />
      <ellipse cx="71" cy="79" rx="5.5" ry="3.3" fill="#ffb497" />
      <Face x={50} y={72} s={0.9} eyeGap={13} mood={mood} look={look} cheeks={false} />
    </Svg>
  );
}
