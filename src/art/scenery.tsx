import Tree from "./designs/tree";
import Basket from "./designs/basket";
import Barn from "./designs/barn";
import Sunflower from "./designs/sunflower";
import { motion } from "framer-motion";
import { useEffect, useState, type ComponentType } from "react";

import { Glyph } from "./Glyph";
import { Svg } from "./Svg";
import { LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";
import { pokeCh } from "../fx/bus";
import { playBubble, playChomp, playTwinkle } from "../lib/audio";

/* 놀이 장면의 소품. 눌러도 세기와는 상관없고, 누르면 소품이 반응한다 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

export { Tree };

export { Basket };

export { Barn };

export { Sunflower };

export function Shell({ mood }: ArtProps) {
  const open = mood === "cheer" || mood === "happy";
  return (
    <Svg>
      <motion.g style={{ originX: "50%", originY: "100%" }} animate={{ rotate: open ? -25 : 0 }}>
        <path d="M14 70 C 14 30 86 30 86 70 Z" fill="#ffc7d6" {...stroke} />
        {[30, 42, 50, 58, 70].map((x) => (
          <path key={x} d={`M50 70 L${x} ${x === 50 ? 36 : 42}`} stroke="#f2a0b6" strokeWidth={2.4} />
        ))}
      </motion.g>
      {open ? <circle cx="50" cy="72" r="7" fill="#fff" {...thin} /> : null}
      <path d="M14 72 C 30 90 70 90 86 72 Z" fill="#ffb3c6" {...stroke} />
    </Svg>
  );
}

// 게는 바다 친구 그림(sea.tsx)과 같이 쓴다
export { Crab } from "./sea";

/* ---------- 눌러도 반응하는 소품 ---------- */

let propSeq = 0;

/**
 * 장면 소품. 누르면(fx.poke) 기뻐하며 폴짝 + 작은 소리.
 * 배경이라 pointer-events 는 없고, 누른 자리와 소품 영역을 비교해서 반응한다.
 */
export function Prop({
  art: Art,
  emoji,
  className = "",
  base = "idle",
  sound = "twinkle",
}: {
  art?: ComponentType<ArtProps>;
  emoji?: string;
  className?: string;
  base?: Mood;
  sound?: "twinkle" | "bubble" | "chomp";
}) {
  const [id] = useState(() => `prop-${++propSeq}`);
  const [poked, setPoked] = useState(0);
  useEffect(
    () =>
      pokeCh.on((pid) => {
        if (pid !== id) return;
        if (sound === "bubble") playBubble(3);
        else if (sound === "chomp") playChomp();
        else playTwinkle();
        setPoked((n) => n + 1);
      }),
    [id, sound],
  );
  const [cheer, setCheer] = useState(false);
  useEffect(() => {
    if (!poked) return;
    setCheer(true);
    const t = window.setTimeout(() => setCheer(false), 1400);
    return () => window.clearTimeout(t);
  }, [poked]);
  const mood: Mood = cheer ? "cheer" : base;
  return (
    <motion.span
      data-prop={id}
      className={`inline-block leading-none ${className}`}
      key={poked}
      animate={poked ? { y: [0, -16, 0, -6, 0], rotate: [0, -8, 8, 0] } : {}}
      transition={{ duration: 0.7 }}
    >
      {Art ? (
        <span className="glyph">
          <Art mood={mood} />
        </span>
      ) : emoji ? (
        <Glyph emoji={emoji} mood={mood} />
      ) : null}
    </motion.span>
  );
}
