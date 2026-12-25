import { motion, type TargetAndTransition, type Transition } from "framer-motion";
import { forwardRef, useRef, type ReactNode } from "react";
import { Face, Shine } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";
import { useLook } from "../fx/useLook";

const BODY = "#ffd84d";
const BODY_DARK = "#f5b92e";
const FEET = "#ff9f1c";

/** 몸 움직임: 표정마다 다르게 */
const BODY_ANIM: Partial<Record<Mood, { animate: TargetAndTransition; transition: Transition }>> = {
  talk: {
    animate: { scaleY: [1, 1.03, 1], rotate: [0, -2, 2, 0] },
    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
  },
  happy: {
    animate: { y: [0, -10, 0], scaleY: [1, 1.06, 0.94, 1] },
    transition: { duration: 0.6, repeat: Infinity, ease: "easeOut" },
  },
  cheer: {
    animate: { y: [0, -16, 0, -8, 0], rotate: [0, -6, 6, 0], scaleY: [1, 1.08, 0.92, 1.04, 1] },
    transition: { duration: 0.9, repeat: Infinity, ease: "easeOut" },
  },
  surprised: {
    animate: { y: [0, -8, 0], scaleY: [1, 1.1, 1] },
    transition: { duration: 0.35 },
  },
  hmm: {
    animate: { rotate: [0, -10, -10, -8] },
    transition: { duration: 0.6, ease: "easeOut" },
  },
  sleepy: {
    animate: { rotate: [0, 6, 0], y: [0, 3, 0] },
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  },
};

const STILL: { animate: TargetAndTransition; transition: Transition } = { animate: {}, transition: {} };

/** 병아리가 쓰는 것: 의사 선생님 이마 거울 (치과 놀이) · 아이스크림 가게의 종이 모자 (아이스크림 하나 더) */
export type ChickWear = "headMirror" | "paperCap";

/** 의사 선생님 이마 거울: 이마를 두르는 띠 + 가운데 동그란 거울 (가운데 구멍) */
function HeadMirror() {
  return (
    <g>
      <path d="M22 33 Q50 21 78 33" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M22 33 Q50 21 78 33" fill="none" stroke="#e2e8f0" strokeWidth={3.6} strokeLinecap="round" />
      <circle cx={50} cy={26} r={10} fill="#dbe4ee" {...stroke} strokeWidth={LINE * 0.8} />
      <circle cx={50} cy={26} r={6.6} fill="#f8fafc" />
      <path d="M45 22.5 Q47 20.5 50 20.2" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={50} cy={26} r={2.2} fill="#64748b" />
    </g>
  );
}

/** 아이스크림 가게의 종이 모자: 머리 깃털을 덮는다 */
function PaperCap() {
  return (
    <g>
      <path d="M25 29 L33 5 Q50 -3 67 5 L75 29 Q50 17 25 29 Z" fill="#fff" {...stroke} />
      <path d="M25 29 Q50 17 75 29 L72.4 21 Q50 9.6 27.6 21 Z" fill="#ff8fab" {...stroke} strokeWidth={LINE * 0.7} />
      <path d="M50 -1 V8" fill="none" stroke={INK} strokeWidth={LINE * 0.6} strokeLinecap="round" opacity={0.35} />
    </g>
  );
}

/** 숨바꼭질 술래: 두 날개로 눈을 가린다 */
function EyesCovered() {
  return (
    <g fill={BODY_DARK} {...stroke}>
      <path d="M17 66 C 12 52 20 38 34 37 C 44 37 49 44 46 51 C 40 58 30 60 26 72 C 22 73 18 71 17 66 Z" />
      <path d="M83 66 C 88 52 80 38 66 37 C 56 37 51 44 54 51 C 60 58 70 60 74 72 C 78 73 82 71 83 66 Z" />
    </g>
  );
}

/**
 * 병아리 그림 (몸·날개·발·볏·부리 분리). 날개는 기쁠 때 파닥인다.
 * still 이면 표정과 날개만 바뀌고 몸은 가만히 있는다. 걷고 뛰는 것은 바깥 요소의 transform 으로 준다 (누가 도와줄까)
 */
export function ChickArt({
  mood = "idle",
  look,
  wear,
  blind = false,
  still = false,
}: ArtProps & { wear?: ChickWear; blind?: boolean; still?: boolean }) {
  const flap = mood === "cheer" || mood === "happy";
  const anim = still ? STILL : (BODY_ANIM[mood] ?? STILL);
  return (
    <Svg>
      {/* 발 */}
      <g fill={FEET} {...stroke} strokeWidth={LINE * 0.8}>
        <path d="M38 90 l-6 6 h12 z" />
        <path d="M62 90 l-6 6 h12 z" />
      </g>
      <motion.g
        className={!still && !BODY_ANIM[mood] ? "chick-breathe" : undefined}
        style={{ originX: "50%", originY: "92%" }}
        animate={anim.animate}
        transition={anim.transition}
      >
        {/* 날개 (몸 뒤) */}
        {blind ? null : (
          <>
            <g className={flap ? "flap" : ""} style={{ transformOrigin: "90% 15%" }}>
              <path d="M24 52 C 8 54 6 70 16 74 C 22 72 26 64 26 56 Z" fill={BODY_DARK} {...stroke} />
            </g>
            <g className={flap ? "flap-r" : ""} style={{ transformOrigin: "10% 15%" }}>
              <path d="M76 52 C 92 54 94 70 84 74 C 78 72 74 64 74 56 Z" fill={BODY_DARK} {...stroke} />
            </g>
          </>
        )}
        {/* 몸 (알 모양 하나로 머리+몸) */}
        <path
          d="M50 14 C 76 14 86 40 86 60 C 86 80 70 92 50 92 C 30 92 14 80 14 60 C 14 40 24 14 50 14 Z"
          fill={BODY}
          {...stroke}
        />
        <ellipse cx="50" cy="76" rx="20" ry="12" fill="#fff3b0" opacity="0.7" />
        <Shine x={33} y={30} rx={6} ry={10} />
        {/* 머리 깃털 */}
        <path d="M50 15 C 46 6 40 6 38 9 C 43 9 46 12 47 16" fill={BODY} {...stroke} strokeWidth={LINE * 0.8} />
        <path d="M51 15 C 54 5 61 5 63 8 C 58 9 55 12 54 16" fill={BODY} {...stroke} strokeWidth={LINE * 0.8} />
        <Face x={50} y={46} s={1.05} mood={mood} look={look} mouth="beak" />
        {wear === "headMirror" ? <HeadMirror /> : wear === "paperCap" ? <PaperCap /> : null}
        {blind ? <EyesCovered /> : null}
      </motion.g>
    </Svg>
  );
}

/**
 * 마스코트 병아리. 누른 곳을 쳐다보고, 표정에 따라 움직인다.
 * 잠잘 때는 Zzz (밤 장면에서는 --zzz 로 밝은 색을 준다), 기쁠 때는 하트가 뿅.
 */
export const Chick = forwardRef<
  HTMLSpanElement,
  { mood?: Mood; wear?: ChickWear; blind?: boolean; className?: string; children?: ReactNode }
>(function Chick({ mood = "idle", wear, blind = false, className = "", children }, outer) {
  const inner = useRef<HTMLSpanElement>(null);
  const look = useLook(inner);
  return (
    <span
      ref={(el) => {
        inner.current = el;
        if (typeof outer === "function") outer(el);
        else if (outer) outer.current = el;
      }}
      className={`glyph relative ${className}`}
    >
      <ChickArt mood={mood} look={mood === "sleepy" ? undefined : look} wear={wear} blind={blind} />
      {mood === "sleepy" ? (
        <motion.span
          className="absolute -right-3 -top-2 text-[0.3em] font-bold"
          style={{ color: `var(--zzz, ${INK})` }}
          animate={{ y: [0, -12], opacity: [1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          Zzz
        </motion.span>
      ) : null}
      {children}
    </span>
  );
});
