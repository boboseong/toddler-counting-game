import { motion } from "framer-motion";
import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const back = `M4 57 C4 38 18 26 36 26
  C53 26 62 34 69 46 C74 54 79 52 79 41
  C71 40 65 34 65 26 Q65 23 68 23
  C74 23 79 26 82 32 C84 25 89 21 94 20
  Q97 19 97 23 C97 32 93 38 87 41`;
const underside = "C88 71 70 88 40 88 C18 88 4 76 4 57";
const body = `${back} ${underside} Z`;

export default function Design({ mood, look }: ArtProps) {
  const up = mood === "cheer" || mood === "happy";
  return (
    <Svg>
      <motion.g
        style={{ originX: "50%", originY: "100%" }}
        animate={up ? { scaleY: [1, 1.15, 0.9, 1.1, 1] } : { scaleY: 1 }}
        transition={up ? { duration: 0.9, repeat: Infinity } : { duration: 0.3 }}
      >
        <path
          d="M32 29 C31 19 19 24 19 16 C19 11 27 11 32 18
             C28 4 44 3 41 18 C48 8 56 11 55 16 C54 22 43 17 41 29 Z"
          fill="#81e1f9"
          {...stroke}
        />
        <path d="M36 11 Q35 12 36 16" fill="none" stroke="#eaffff" strokeWidth="2.5" strokeLinecap="round" />
      </motion.g>
      <path d={body} fill="#599fea" />
      <path d={`${back} C77 66 67 34 35 33 C18 33 9 43 4 57 Z`} fill="#7cbfff" />
      <path d={`M87 41 ${underside} C8 67 18 73 35 73 C65 73 83 62 87 41 Z`} fill="#edfaff" />
      <path
        d="M18 73 Q20 79 26 85 M29 76 Q31 82 35 87 M41 76 Q42 82 45 87"
        fill="none"
        stroke="#a9d8f3"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d={body} fill="none" {...stroke} />
      <path
        d="M57 64 C55 73 62 86 72 86 C80 86 75 74 67 67"
        fill="#488ae0"
        {...stroke}
      />
      <Shine x={22} y={37} rx={3} ry={7.5} rot={55} />
      <Face x={32} y={52} s={0.89} mood={mood} look={look} />
    </Svg>
  );
}
