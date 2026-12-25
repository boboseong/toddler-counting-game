import Dolphin from "./designs/dolphin";
import Whale from "./designs/whale";
import TropicalFish from "./designs/tropical-fish";
import Crab from "./designs/crab";
import { motion } from "framer-motion";

import { Face, Shine } from "./Face";
import { Svg, Tube } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 바다 친구: 문어 · 돌고래 · 고래 · 열대어 · 게 (거품 팡팡 · 스티커 · 바닷가 장면) */

const OCTO = "#ff8fa8";

export function Octopus({ mood, look }: ArtProps) {
  const wave = mood === "cheer" || mood === "happy";
  const legs = [
    "M28 60 C 22 70 14 76 10 84 C 8 90 14 92 17 88",
    "M40 64 C 38 76 32 84 30 92 C 29 97 35 97 36 93",
    "M60 64 C 62 76 68 84 70 92 C 71 97 65 97 64 93",
    "M72 60 C 78 70 86 76 90 84 C 92 90 86 92 83 88",
  ];
  return (
    <Svg>
      {legs.map((d, i) => (
        <motion.g
          key={i}
          style={{ originX: "50%", originY: "0%" }}
          animate={wave ? { rotate: [0, i % 2 ? 10 : -10, 0] } : { rotate: 0 }}
          transition={wave ? { duration: 0.5, repeat: Infinity, delay: i * 0.08 } : { duration: 0.3 }}
        >
          <Tube d={d} color={OCTO} w={9} />
        </motion.g>
      ))}
      <path d="M50 66 L50 90" stroke={INK} strokeWidth={9 + LINE * 2} strokeLinecap="round" />
      <path d="M50 66 L50 90" stroke={OCTO} strokeWidth={9} strokeLinecap="round" />
      <path d="M18 56 C 12 26 30 6 50 6 C 70 6 88 26 82 56 C 78 70 22 70 18 56 Z" fill={OCTO} {...stroke} />
      <g fill="#ffc2d1">
        <circle cx="66" cy="22" r="4" />
        <circle cx="74" cy="32" r="2.6" />
        <circle cx="28" cy="30" r="2.8" />
      </g>
      <Shine x={32} y={20} rx={5} ry={9} />
      <Face x={50} y={42} s={0.85} mood={mood} look={look} />
    </Svg>
  );
}

export { Dolphin };

export { Whale };

/** 열대어 (흰 줄무늬 흰동가리) */
export { TropicalFish };

/** 게: 기쁘면 집게를 흔든다 */
export { Crab };
