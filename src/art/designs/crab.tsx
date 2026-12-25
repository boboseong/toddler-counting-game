import { motion } from "framer-motion";
import { Face, Shine } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const claw = `M27 58 C17 56 11 49 10 37
  C0 31 1 15 13 9 C16 7 19 9 18 13 L17 22
  L25 16 C28 14 30 16 30 20 C31 29 25 36 18 38
  Q20 45 29 47 Z`;
const shell = `M50 34 C29 34 17 44 16 58 C14 73 30 81 50 81
  C70 81 86 73 84 58 C83 44 71 34 50 34 Z`;

export default function Design({ mood, look }: ArtProps) {
  const wave = mood === "cheer" || mood === "happy";
  return (
    <Svg>
      {[false, true].map((right) => (
        <g key={Number(right)} transform={right ? "translate(100 0) scale(-1 1)" : undefined}>
          <path
            d="M24 54 C15 49 5 52 3 60 C2 63 5 65 8 63 Q14 59 21 62
               C12 63 5 69 6 76 C6 80 9 81 12 78 Q17 73 26 73
               C19 77 15 84 17 90 Q20 95 24 89 Q29 82 39 79 Z"
            fill="#ef5844"
            {...stroke}
          />
          <motion.g
            style={{ originX: "75%", originY: "100%" }}
            animate={{ rotate: wave ? [0, 9, 0, 9, 0] : 0 }}
            transition={{ duration: 0.6 }}
          >
            <path d={claw} fill="#ff7050" />
            <path d="M5 30 Q18 38 30 23 Q28 35 18 38 Q20 45 29 47 L27 58 Q11 55 10 37 Q6 34 5 30 Z" fill="#ef5844" />
            <path d={claw} fill="none" {...stroke} />
            <Shine x={10} y={20} rx={2} ry={4.5} rot={27} />
          </motion.g>
        </g>
      ))}
      <path d={shell} fill="#ff7858" />
      <path d="M19 69 Q50 46 81 69 Q73 81 50 81 Q27 81 19 69 Z" fill="#ffbd8b" />
      <path d={shell} fill="none" {...stroke} />
      <Shine x={25.5} y={48} rx={1.7} ry={4} rot={39} />
      <Face x={50} y={51} s={1.04} eyeGap={13.5} mood={mood} look={look} />
    </Svg>
  );
}
