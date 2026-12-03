import { motion } from "framer-motion";
import { useId } from "react";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, SHINE, TONGUE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 치과 놀이: 앞에서 본 하마가 입을 "아~" 크게 벌리고 있다.
 * 위아래 잇몸에 이가 한 줄씩 나 있고, 썩은 이는 밤색에 까만 구멍, 닦은 이는 하얗게 반짝인다.
 * 놀이에서는 HippoMouthArt 를 크게 그리고, 이의 자리(toothSpots)를 칫솔·치료 도구·숫자 표시가 같이 쓴다.
 * 홈 카드는 DentistIcon, 칭찬 그림은 ShinyTooth("🦷").
 */

const thin = { ...stroke, strokeWidth: LINE * 0.75 };

/** 하마 (스티커 하마와 같은 보랏빛) */
const FUR = "#b7a2cf";
const SNOUT = "#d3c2e6";
const EAR_IN = "#f2b3c6";
/** 입 안 · 목구멍 · 잇몸 */
const MOUTH_IN = "#a23a4d";
const THROAT = "#7f2838";
const GUM = "#ff9fb2";
/** 이 */
const TOOTH = "#ffffff";
const ROTTEN = "#b08452";
const ROTTEN_SPOT = "#5a3a22";
const SPARK = "#ffe27a";

/** 그림 크기 (viewBox) */
export const MOUTH_W = 240;
export const MOUTH_H = 200;

/** 이 하나의 상태: 튼튼한 이 · 썩은 이 · 방금 닦아서 반짝이는 이 */
export type ToothState = "ok" | "rotten" | "shiny";

export type HippoMood = "idle" | "happy" | "worried";

/** 이 하나의 자리 (viewBox 단위). 윗니는 끝이 아래, 아랫니는 끝이 위를 본다 */
export interface ToothSpot {
  /** 가운데 x */
  x: number;
  /** 잇몸에서 나오는 곳 */
  root: number;
  /** 이 끝 */
  tip: number;
  w: number;
  upper: boolean;
}

/* 잇몸 선: 위는 가운데가 높은 곡선, 아래는 가운데가 낮은 곡선 (2차 베지어를 x 의 식으로 푼 것) */
const GUM_UP = { x0: 20, x1: 220, edge: 100, mid: 66 };
const GUM_DOWN = { x0: 20, x1: 220, edge: 150, mid: 184 };

function gumY(g: { x0: number; x1: number; edge: number; mid: number }, x: number): number {
  const t = (x - g.x0) / (g.x1 - g.x0);
  return g.edge + 2 * (g.mid - g.edge) * t * (1 - t);
}

/** 윗니 · 아랫니가 놓이는 가로 범위 (아래턱이 조금 좁다) */
const ROW_UP = [44, 196] as const;
const ROW_DOWN = [56, 184] as const;

/**
 * 이 n 개의 자리. 앞의 절반은 윗니(왼쪽부터), 뒤의 절반은 아랫니(왼쪽부터).
 * 세는 순서도 이 순서다 (위 줄 왼쪽 → 오른쪽, 아래 줄 왼쪽 → 오른쪽).
 */
export function toothSpots(n: number): ToothSpot[] {
  const up = Math.ceil(n / 2);
  const down = n - up;
  const row = (count: number, [a, b]: readonly [number, number], upper: boolean): ToothSpot[] => {
    const slot = (b - a) / count;
    const w = Math.min(28, slot * 0.84);
    const h = Math.max(19, Math.min(28, w * 1.5));
    return Array.from({ length: count }, (_, i) => {
      const x = a + slot * (i + 0.5);
      const root = upper ? gumY(GUM_UP, x) : gumY(GUM_DOWN, x);
      return { x, root, tip: upper ? root + h : root - h, w, upper };
    });
  };
  return [...row(up, ROW_UP, true), ...row(down, ROW_DOWN, false)];
}

/** 이 모양: 잇몸 속(root 너머 5)에서 시작해 끝이 둥근 네모 */
function toothPath(s: ToothSpot): string {
  const dir = s.upper ? 1 : -1;
  const l = s.x - s.w / 2;
  const r = s.x + s.w / 2;
  const base = s.root - dir * 5;
  const rad = s.w * 0.4;
  const near = s.tip - dir * rad;
  return `M${l} ${base} L${l} ${near} Q${l} ${s.tip} ${l + rad} ${s.tip} L${r - rad} ${s.tip} Q${r} ${s.tip} ${r} ${near} L${r} ${base} Z`;
}

/** 네 갈래 반짝이 */
function sparkPath(x: number, y: number, r: number): string {
  const k = r * 0.28;
  return `M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`;
}

/** 썩은 이의 까만 구멍 가운데 (치료 도구가 여기에 불을 비춘다) */
export function cavityPoint(s: ToothSpot): { x: number; y: number } {
  const dir = s.upper ? 1 : -1;
  return { x: s.x + s.w * 0.06, y: s.root + dir * Math.abs(s.tip - s.root) * 0.62 };
}

function Tooth({ s, state }: { s: ToothSpot; state: ToothState }) {
  const dir = s.upper ? 1 : -1;
  const len = Math.abs(s.tip - s.root);
  // 썩은 곳: 이 끝쪽에 까만 구멍 하나, 작은 점 하나
  const hole = cavityPoint(s);
  return (
    <g>
      <path d={toothPath(s)} fill={state === "rotten" ? ROTTEN : TOOTH} {...thin} />
      {state === "rotten" ? (
        <g fill={ROTTEN_SPOT}>
          <ellipse cx={hole.x} cy={hole.y} rx={s.w * 0.2} ry={Math.max(2.4, len * 0.13)} />
          <circle cx={s.x - s.w * 0.2} cy={s.root + dir * len * 0.3} r={Math.max(1.2, s.w * 0.08)} />
        </g>
      ) : (
        // 하얀 이의 반들반들한 빛
        <path
          d={`M${s.x - s.w * 0.22} ${s.root + dir * 3} L${s.x - s.w * 0.22} ${s.root + dir * len * 0.55}`}
          stroke={SHINE}
          strokeWidth={Math.max(1.6, s.w * 0.14)}
          strokeLinecap="round"
        />
      )}
      {state === "shiny" ? (
        <path d={sparkPath(s.x + s.w * 0.42, s.tip - dir * 2, Math.max(4, s.w * 0.36))} fill={SPARK} {...thin} strokeWidth={1.2} />
      ) : null}
    </g>
  );
}

function HippoEye({ cx, mood }: { cx: number; mood: HippoMood }) {
  const cy = 34;
  return (
    <g>
      <circle cx={cx} cy={cy} r={17} fill={FUR} {...stroke} />
      {mood === "happy" ? (
        <path d={`M${cx - 7} ${cy + 2} Q${cx} ${cy - 7} ${cx + 7} ${cy + 2}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      ) : (
        <g>
          <circle cx={cx} cy={cy + 1} r={9.5} fill="#fff" {...thin} />
          {/* 걱정할 때는 아래(남은 썩은 이)를 내려다본다 */}
          <circle cx={cx} cy={cy + (mood === "worried" ? 4.5 : 2.5)} r={5.4} fill={INK} />
          <circle cx={cx - 1.8} cy={cy + (mood === "worried" ? 2.6 : 0.6)} r={1.8} fill="#fff" />
          {mood === "worried" ? (
            // 걱정스러운 눈썹 (가운데 쪽이 올라간다)
            <path
              d={cx < MOUTH_W / 2 ? `M${cx - 10} ${cy - 9} L${cx + 6} ${cy - 13.5}` : `M${cx + 10} ${cy - 9} L${cx - 6} ${cy - 13.5}`}
              stroke={INK}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          ) : null}
        </g>
      )}
    </g>
  );
}

const MOUTH_PATH = "M30 84 Q120 57 210 84 C220 112 212 150 190 166 Q120 196 50 166 C28 150 20 112 30 84 Z";

/**
 * 입을 "아~" 벌린 하마 (viewBox 240 × 200). teeth 는 toothSpots 순서대로 이의 상태.
 * focus: 같이 세는 중인 이 (폴짝), wiggle: 아직 남은 썩은 이 (도리도리)
 */
export function HippoMouthArt({
  teeth,
  mood = "idle",
  focus = -1,
  wiggle = [],
  wiggleKey = 0,
}: {
  teeth: ToothState[];
  mood?: HippoMood;
  focus?: number;
  wiggle?: number[];
  wiggleKey?: number;
}) {
  const clip = useId();
  const spots = toothSpots(teeth.length);
  return (
    <svg viewBox={`0 0 ${MOUTH_W} ${MOUTH_H}`} className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={MOUTH_PATH} />
        </clipPath>
      </defs>
      {/* 귀 */}
      {[56, 184].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={22} rx={12} ry={11} fill={FUR} {...stroke} />
          <ellipse cx={x} cy={23} rx={6} ry={5.5} fill={EAR_IN} />
        </g>
      ))}
      {/* 머리 */}
      <path d="M18 84 C16 40 60 14 120 14 C180 14 224 40 222 84 L224 150 C226 188 190 198 120 198 C50 198 14 188 16 150 Z" fill={FUR} {...stroke} />
      {/* 윗입술 (콧등) · 콧구멍 */}
      <ellipse cx={120} cy={66} rx={90} ry={22} fill={SNOUT} />
      <ellipse cx={103} cy={55} rx={4.2} ry={5.6} fill={INK} opacity={0.7} />
      <ellipse cx={137} cy={55} rx={4.2} ry={5.6} fill={INK} opacity={0.7} />
      {/* 볼 */}
      <ellipse cx={27} cy={120} rx={7} ry={11} fill={BLUSH} opacity={0.5} />
      <ellipse cx={213} cy={120} rx={7} ry={11} fill={BLUSH} opacity={0.5} />
      {/* 눈 (머리 위 혹) */}
      <HippoEye cx={82} mood={mood} />
      <HippoEye cx={158} mood={mood} />
      {mood === "worried" ? (
        // 땀 한 방울 (앗, 아직 남았네)
        <path d="M206 52 Q199 63 202 68 Q206 73 210 68 Q213 63 206 52 Z" fill="#8fd3ff" {...thin} />
      ) : null}

      {/* 입 안 */}
      <g clipPath={`url(#${clip})`}>
        <path d={MOUTH_PATH} fill={MOUTH_IN} />
        <ellipse cx={120} cy={122} rx={46} ry={20} fill={THROAT} />
        <ellipse cx={120} cy={160} rx={58} ry={24} fill={TONGUE} />
        <path d="M120 146 L120 166" stroke="#e8637d" strokeWidth={2.4} strokeLinecap="round" />
        {spots.map((s, i) => {
          const bouncing = focus === i;
          const shaking = wiggle.includes(i);
          return (
            <motion.g
              key={shaking ? `${i}-w${wiggleKey}` : i}
              initial={false}
              animate={
                bouncing
                  ? { y: s.upper ? [0, 4, 2] : [0, -4, -2], scale: [1, 1.18, 1.08] }
                  : shaking
                    ? { rotate: [0, -9, 9, -7, 7, 0], y: 0, scale: 1 }
                    : { rotate: 0, y: 0, scale: 1 }
              }
              transition={{ duration: shaking ? 0.6 : 0.35 }}
            >
              <Tooth s={s} state={teeth[i]} />
            </motion.g>
          );
        })}
        {/* 잇몸 (이 뿌리를 덮는다) */}
        <path d={`M20 ${GUM_UP.edge} Q120 ${GUM_UP.mid} 220 ${GUM_UP.edge} L220 40 L20 40 Z`} fill={GUM} {...thin} />
        <path d={`M20 ${GUM_DOWN.edge} Q120 ${GUM_DOWN.mid} 220 ${GUM_DOWN.edge} L220 200 L20 200 Z`} fill={GUM} {...thin} />
      </g>
      <path d={MOUTH_PATH} fill="none" {...stroke} />
    </svg>
  );
}

/** 칫솔 (옆에서 본 모양, 솔이 위를 본다). viewBox 120 × 40, 솔 끝 가운데가 BRUSH_TIP */
export function ToothbrushArt() {
  return (
    <svg viewBox="0 0 120 40" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {/* 손잡이 */}
      <path d="M36 20 L110 22 Q117 23 116 28 Q115 33 108 32 L36 30 Z" fill="#38bdf8" {...thin} />
      <path d="M50 24 L104 25.5" stroke={SHINE} strokeWidth={2.6} strokeLinecap="round" />
      {/* 머리 */}
      <rect x={4} y={18} width={38} height={12} rx={6} fill="#38bdf8" {...thin} />
      {/* 솔 */}
      <rect x={7} y={5} width={30} height={14} rx={2.5} fill="#fff" {...thin} />
      <path d="M13 7 V17 M19 7 V17 M25 7 V17 M31 7 V17" stroke="#93c5fd" strokeWidth={1.8} strokeLinecap="round" />
      {/* 치약 거품 */}
      <g fill="#fff" {...thin} strokeWidth={1.2}>
        <circle cx={12} cy={4} r={4} />
        <circle cx={21} cy={2.5} r={4.6} />
        <circle cx={30} cy={4} r={3.6} />
      </g>
    </svg>
  );
}

/** 칫솔 그림에서 솔 끝 가운데 (그림 폭·높이에 대한 비율) */
export const BRUSH_TIP = { x: 21 / 120, y: 4 / 40 };
/** 칫솔 그림의 가로세로 비 */
export const BRUSH_ASPECT = 120 / 40;

/**
 * 의사 선생님 치료 도구 (옆에서 본 모양, 끝이 위를 본다). viewBox 120 × 40.
 * 끝에서 하늘색 빛이 퐁퐁 나와 썩은 곳을 고친다 (무섭지 않게, 드릴 대신 빛). 빛 가운데가 TREAT_TIP
 */
export function TreatToolArt() {
  const pulse = { duration: 0.5, repeat: Infinity, ease: "easeInOut" } as const;
  return (
    <svg viewBox="0 0 120 40" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {/* 손잡이 */}
      <rect x={32} y={21} width={82} height={12} rx={6} fill="#5eead4" {...thin} />
      <path d="M44 24.5 H100" stroke={SHINE} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M90 22 V32 M96 22 V32 M102 22 V32" stroke="#14b8a6" strokeWidth={1.8} strokeLinecap="round" />
      {/* 목 (구부러진 은색 막대) */}
      <path d="M14 17 Q15 27 34 27" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M14 17 Q15 27 34 27" fill="none" stroke="#e2e8f0" strokeWidth={4.6} strokeLinecap="round" />
      <rect x={29} y={22} width={8} height={10} rx={3} fill="#cbd5e1" {...thin} />
      {/* 머리 · 빛 나오는 곳 */}
      <rect x={5} y={5} width={18} height={15} rx={6} fill="#e2e8f0" {...thin} />
      <ellipse cx={14} cy={6} rx={7} ry={3.4} fill="#7dd3fc" {...thin} strokeWidth={1.2} />
      {/* 빛: 둥근 빛이 퐁퐁, 빛줄기 세 가닥 */}
      <motion.circle
        cx={14}
        cy={4}
        r={12}
        fill="#7dd3fc"
        initial={{ opacity: 0.35, scale: 0.75 }}
        animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.75, 1.1, 0.75] }}
        transition={pulse}
      />
      <circle cx={14} cy={4.5} r={4.2} fill="#fff" opacity={0.95} />
      <motion.path
        d="M14 -5 V-12 M5 -1 L-1 -6 M23 -1 L29 -6"
        stroke="#38bdf8"
        strokeWidth={2.6}
        strokeLinecap="round"
        initial={{ opacity: 0.4 }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={pulse}
      />
    </svg>
  );
}

/** 치료 도구 그림에서 빛 가운데 (그림 폭·높이에 대한 비율) */
export const TREAT_TIP = { x: 14 / 120, y: 4.5 / 40 };
/** 치료 도구 그림의 가로세로 비 */
export const TREAT_ASPECT = 120 / 40;

/** 웃는 하얀 이 (어금니 모양) */
function ToothCharacter({ mood }: { mood?: ArtProps["mood"] }) {
  const joy = mood === "cheer" || mood === "happy";
  return (
    <g>
      <path
        d="M28 32 C27 16 42 12 50 20 C58 12 73 16 72 32 C71 46 68 54 66 68 C65 78 62 86 58 86 C53 86 54 72 50 72 C46 72 47 86 42 86 C38 86 35 78 34 68 C32 54 29 46 28 32 Z"
        fill="#fff"
        {...stroke}
      />
      <path d="M35 28 Q37 21 44 21" fill="none" stroke="#dbeafe" strokeWidth={4} strokeLinecap="round" />
      {joy ? (
        <g fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round">
          <path d="M38 42 Q42 37 46 42" />
          <path d="M54 42 Q58 37 62 42" />
        </g>
      ) : (
        <g fill={INK}>
          <circle cx={42} cy={41} r={3.4} />
          <circle cx={58} cy={41} r={3.4} />
          <circle cx={41} cy={39.8} r={1.1} fill="#fff" />
          <circle cx={57} cy={39.8} r={1.1} fill="#fff" />
        </g>
      )}
      <path d="M43 50 Q50 57 57 50" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={35} cy={49} rx={4} ry={2.6} fill={BLUSH} opacity={0.7} />
      <ellipse cx={65} cy={49} rx={4} ry={2.6} fill={BLUSH} opacity={0.7} />
    </g>
  );
}

/** 칭찬 그림 "🦷": 반짝반짝 웃는 이 */
export function ShinyTooth({ mood }: ArtProps) {
  return (
    <Svg>
      <ToothCharacter mood={mood} />
      <path d={sparkPath(82, 20, 10)} fill={SPARK} {...thin} />
      <path d={sparkPath(18, 30, 7)} fill={SPARK} {...thin} />
      <path d={sparkPath(84, 52, 5)} fill={SPARK} {...thin} />
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🦷🪥": 웃는 이 옆에 칫솔 */
export function DentistIcon(_: ArtProps) {
  return (
    <Svg>
      <g transform="translate(-8 2)">
        <ToothCharacter mood="happy" />
      </g>
      {/* 비스듬한 칫솔 */}
      <g transform="translate(58 92) rotate(-62) scale(0.62)">
        <path d="M36 20 L110 22 Q117 23 116 28 Q115 33 108 32 L36 30 Z" fill="#38bdf8" {...stroke} />
        <rect x={4} y={18} width={38} height={12} rx={6} fill="#38bdf8" {...stroke} />
        <rect x={7} y={4} width={30} height={15} rx={2.5} fill="#fff" {...stroke} />
        <path d="M14 7 V16 M22 7 V16 M30 7 V16" stroke="#93c5fd" strokeWidth={2.6} strokeLinecap="round" />
      </g>
      <path d={sparkPath(86, 16, 9)} fill={SPARK} {...thin} />
      <path d={sparkPath(12, 22, 6)} fill={SPARK} {...thin} />
    </Svg>
  );
}
