import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const cob = "M42 10 C45 5 55 5 58 10 Q67 10 69 20 Q75 23 74 33 C78 43 77 62 72 75 Q67 86 50 86 Q33 86 28 75 C23 62 22 43 26 33 Q25 23 31 20 Q33 10 42 10Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={cob} fill="#ffbb35" />
      <path d="M25 33 Q28 30 35 33 Q42 35 50 33 Q58 35 65 33 Q70 31 73 34 C76 47 73 56 68 61 Q50 66 32 61 Q21 53 25 33Z" fill="#ffdf58" />
      <path d="M44 12 Q44 7 50 7 Q56 7 56 12 V16 Q56 19 50 19 Q44 19 44 16Z" fill="#ffeb7d" />
      <path d="M32 19 Q34 11 41 11 Q43 11 42 16 Q42 20 35 20 Q32 20 32 19Z" fill="#ffe36a" />
      <path d="M68 19 Q66 11 59 11 Q57 11 58 16 Q58 20 65 20 Q68 20 68 19Z" fill="#ffda49" />
      <rect x="28" y="22" width="9" height="10" rx="3.7" fill="#ffe568" />
      <rect x="39" y="21" width="10" height="10" rx="3.7" fill="#ffec83" />
      <rect x="51" y="21" width="10" height="10" rx="3.7" fill="#ffe461" />
      <rect x="63" y="22" width="9" height="10" rx="3.7" fill="#ffda49" />
      <rect x="44" y="65" width="12" height="10" rx="3.8" fill="#ffdf58" />
      <path d="M47 13 Q48 11 51 11 M42 26 Q43 24 45 24" fill="none" stroke="#fff9d5" strokeWidth="2.6" strokeLinecap="round" />
      <path d={cob} fill="none" {...stroke} />
      <path d="M57 91 C31 97 20 83 16 68 Q14 60 12 55 Q11 51 16 52 C31 56 50 71 57 91Z" fill="#74bf53" {...stroke} />
      <path d="M20 59 Q35 69 43 85 Q27 81 20 59Z" fill="#a4df68" />
      <path d="M41 92 C52 70 70 55 84 52 Q89 51 88 55 C84 63 84 76 76 84 Q64 97 41 92Z" fill="#a2d958" {...stroke} />
      <path d="M46 91 C61 87 74 77 83 61 Q78 94 46 91Z" fill="#75c053" />
      <path d="M56 79 Q65 68 77 62" fill="none" stroke="#d4f28e" strokeWidth="3.5" strokeLinecap="round" />
      <Face x={50} y={44} s={0.8} eyeGap={13} mood={mood} look={look} />
    </Svg>
  );
}
