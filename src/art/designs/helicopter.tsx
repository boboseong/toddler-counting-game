import { motion } from "framer-motion";
import { Face } from "../Face";
import { Svg } from "../Svg";
import { INK, stroke } from "../palette";
import type { ArtProps } from "../types";

const nose = "C91 41 96 49 96 57";
const body = `M30 42 C34 30 44 24 58 24 C69 24 77 29 83 35 ${nose} Q96 78 70 78 H53 C39 78 30 71 27 59 L10 50 Q7 48 7 43 V27 Q7 24 10 24 H14 Q17 24 19 29 L23 40 Z`;
const glass = `M47 49 Q47 29 65 29 Q75 29 83 35 ${nose} Q96 66 85 66 H62 Q47 66 47 49 Z`;

export default function Design({ mood, look }: ArtProps) {
  const spin = mood === "happy" || mood === "cheer";
  return (
    <Svg>
      <path d="M47 74 L42 90 M72 74 L77 90" fill="none" {...stroke} strokeWidth={4.5} />
      <path d="M28 90 H81 Q88 90 91 85" fill="none" {...stroke} strokeWidth={5} />
      <path d="M51 11 H58 V29 H51 Z" fill="#aac4da" {...stroke} />
      <motion.g
        style={{ originX: "50%", originY: "50%" }}
        animate={spin ? { scaleX: [1, 0.12, 1] } : { scaleX: 1 }}
        transition={spin ? { duration: 0.28, repeat: Infinity, ease: "linear" } : { duration: 0.2 }}
      >
        <rect x="12" y="7" width="85" height="7" rx="3.5" fill="#91b6d5" {...stroke} />
      </motion.g>
      <circle cx="54.5" cy="10.5" r="6" fill="#ffcd48" {...stroke} />
      <path d={body} fill="#ff6958" />
      <path d="M27 59 C39 72 61 73 77 72 Q88 71 94 66 Q89 78 70 78 H53 C39 78 30 71 27 59" fill="#ed4c46" />
      <path d={body} fill="none" {...stroke} />
      <path d="M34 49 Q35 39 43 35" stroke="#ffb398" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d={glass} fill="#bdeafa" />
      <path d="M48 52 Q53 61 65 61 H82 Q93 61 96 55 V57 Q96 66 85 66 H62 Q49 66 48 52" fill="#88d3f4" />
      <path d={glass} fill="none" {...stroke} />
      <path d="M55 41 Q58 35 66 35" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
      <Face x={71} y={47} s={0.78} mood={mood} look={look} />
      <g transform="translate(12 39) rotate(45)">
        <path
          d="M-3 -3 V-8 A3 3 0 0 1 3 -8 V-3 H8 A3 3 0 0 1 8 3 H3 V8 A3 3 0 0 1 -3 8 V3 H-8 A3 3 0 0 1 -8 -3 Z"
          fill="#ffcd48"
          {...stroke}
        />
        <circle r="2" fill={INK} />
      </g>
    </Svg>
  );
}
