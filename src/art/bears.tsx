import type { ReactNode } from "react";
import { Critter, type CritterSpec } from "./Critter";
import { Shine } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 곰 세 마리: 아빠 곰 · 엄마 곰 · 아기 곰과, 곰들에게 나눠 주는 물건(그릇 · 의자 · 모자).
 * 곰은 Critter 틀을 그대로 써서 다른 동물 친구와 같은 그림체이고, 털 색과 목에 두른 것만 다르다.
 * 물건은 크기만 다르고 색과 모양은 모두 같다 (색으로 짝을 맞히지 않고 크기를 보고 고르게).
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 곰 가족 (큰 순서) */
export type BearWho = "papa" | "mama" | "baby";

const BASE = { ears: "round", nose: "dot", muzzle: true } as const;

/** 아빠 곰: 짙은 밤색 털에 파란 나비넥타이 */
const PAPA: CritterSpec = {
  ...BASE,
  fur: "#9a6238",
  light: "#e8c08c",
  earInner: "#e8c08c",
  belly: (
    <g>
      <path d="M50 80 L38 73.5 L38 86.5 Z" fill="#3b82f6" {...thin} />
      <path d="M50 80 L62 73.5 L62 86.5 Z" fill="#3b82f6" {...thin} />
      <circle cx="50" cy="80" r="3.4" fill="#93c5fd" {...thin} />
    </g>
  ),
};

/** 엄마 곰: 밤색 털에 하트가 달린 흰 앞치마 */
const MAMA: CritterSpec = {
  ...BASE,
  fur: "#b97f4a",
  light: "#f0cf9f",
  earInner: "#f0cf9f",
  bellyColor: "none",
  belly: (
    <g>
      <path d="M36 77 Q50 72 64 77 L65 90 Q50 97 35 90 Z" fill="#fff" {...thin} />
      <path
        d="M50 90 C 43 85.5 43.5 80 47.5 80 C 49.2 80 50 81.4 50 82.4 C 50 81.4 50.8 80 52.5 80 C 56.5 80 57 85.5 50 90 Z"
        fill="#fb7185"
      />
    </g>
  ),
};

/** 아기 곰: 밝은 털에 노란 턱받이 */
const BABY: CritterSpec = {
  ...BASE,
  fur: "#dba56a",
  light: "#fae3bd",
  earInner: "#fae3bd",
  belly: (
    <g>
      <path d="M38 74 Q50 96 62 74 Z" fill="#fde047" {...thin} />
      <circle cx="50" cy="81" r="2.6" fill="#f97316" />
    </g>
  ),
};

const SPECS: Record<BearWho, CritterSpec> = { papa: PAPA, mama: MAMA, baby: BABY };

/** 곰이 쓴 모자: 그림 한 변의 길이(곰 그림을 100 으로 본 값)와 챙이 걸리는 높이 */
export interface WornHat {
  size: number;
  brimY: number;
  /** 딱 맞는 크기를 흐리게 미리 보여 주는 것 */
  ghost?: boolean;
}

/**
 * 곰 머리(반지름 28, 가운데 높이 44)에 모자가 걸리는 높이.
 * 모자 안쪽 폭이 머리보다 좁으면 그 폭만큼 들어가는 데서 멈추고 (작은 모자는 머리 꼭대기에 살짝 얹힌다),
 * 머리보다 넓으면 눈 아래까지 푹 내려온다 (입은 보이게 코까지만).
 */
export function hatBrimY(size: number): number {
  const inner = size * HAT_INNER;
  if (inner < 56) return 44 - Math.sqrt(784 - (inner * inner) / 4);
  return Math.min(55, 44 + (inner - 56) * 0.6);
}

/** 곰 한 마리 (Critter 와 같은 100×100 틀). 모자는 머리와 같이 움직이게 머리 위 층에 그린다 */
export function BearArt({ who, mood, look, hat }: ArtProps & { who: BearWho; hat?: WornHat | null }) {
  const spec = SPECS[who];
  if (!hat) return <Critter spec={spec} mood={mood} look={look} />;
  const worn = (
    <g
      transform={`translate(${50 - hat.size / 2} ${hat.brimY - HAT_BRIM * hat.size}) scale(${hat.size / 100})`}
      opacity={hat.ghost ? 0.4 : 1}
      style={hat.ghost ? { filter: "grayscale(1) brightness(1.5)" } : undefined}
    >
      <Hat />
    </g>
  );
  return <Critter spec={{ ...spec, front: worn }} mood={mood} look={look} />;
}

/* ---------- 나눠 주는 물건 ---------- */

/** 물건의 종류 */
export type BearThing = "bowl" | "chair" | "hat";

/**
 * 물건 그림 한 변의 길이 (그 물건의 주인 곰 그림 한 변에 대한 비율).
 * 그림은 모두 100×100 네모 안에 그리고, 바닥(그릇 · 의자)이나 모자챙이 네모의 아래쪽에 온다.
 */
export const THING_SIZE: Record<BearThing, number> = { bowl: 0.62, chair: 0.74, hat: 0.7 };

/** 모자 그림에서 머리에 닿는 줄(챙)의 높이 (그림 높이에 대한 비율) */
export const HAT_BRIM = 0.84;
/** 모자 그림에서 머리가 들어가는 곳의 폭 (그림 폭에 대한 비율) */
const HAT_INNER = 0.58;

/** 김이 모락모락 나는 죽 그릇 */
function Bowl() {
  return (
    <g>
      {/* 김 */}
      <g fill="none" stroke="#cbd5e1" strokeWidth={3.4} strokeLinecap="round">
        <path d="M38 34 C 33 28 43 24 38 17" />
        <path d="M52 32 C 47 25 57 20 52 12" />
        <path d="M66 34 C 61 28 71 24 66 17" />
      </g>
      {/* 굽 */}
      <path d="M36 90 L64 90 L61 97 L39 97 Z" fill="#3b82f6" {...stroke} />
      {/* 몸통 */}
      <path d="M7 52 C 7 78 26 93 50 93 C 74 93 93 78 93 52 Z" fill="#60a5fa" {...stroke} />
      <path d="M12 66 C 22 82 36 88 50 88 C 64 88 78 82 88 66" fill="none" stroke="#bfdbfe" strokeWidth={4} strokeLinecap="round" />
      {/* 입구와 죽 */}
      <ellipse cx="50" cy="52" rx="43" ry="10" fill="#93c5fd" {...stroke} />
      <ellipse cx="50" cy="53" rx="34" ry="6.4" fill="#fde68a" />
      <ellipse cx="42" cy="52" rx="7" ry="2" fill="#fff7d6" />
    </g>
  );
}

/** 등받이가 있는 나무 의자 (앞에서 본 모습) */
function Chair() {
  return (
    <g>
      {/* 뒷다리 · 가로대 */}
      <rect x="27" y="66" width="46" height="7" rx="3" fill="#c98a45" {...thin} />
      {/* 등받이 */}
      <path d="M22 60 L22 18 Q22 6 34 6 L66 6 Q78 6 78 18 L78 60 Z" fill="#e3a55d" {...stroke} />
      <rect x="33" y="17" width="34" height="9" rx="4.5" fill="#f6cf94" />
      <rect x="33" y="32" width="34" height="9" rx="4.5" fill="#f6cf94" />
      {/* 다리 */}
      <rect x="16" y="64" width="11" height="33" rx="4" fill="#c98a45" {...stroke} />
      <rect x="73" y="64" width="11" height="33" rx="4" fill="#c98a45" {...stroke} />
      {/* 앉는 자리 */}
      <rect x="10" y="52" width="80" height="17" rx="8" fill="#f2bd76" {...stroke} />
      <Shine x={28} y={58} rx={9} ry={2.4} />
    </g>
  );
}

/** 방울이 달린 빨간 모자 */
function Hat() {
  return (
    <g>
      {/* 챙 */}
      <ellipse cx="50" cy="85" rx="40" ry="8.5" fill="#dc2626" {...stroke} />
      {/* 머리 들어가는 곳 */}
      <path d="M21 85 C 21 58 33 45 50 45 C 67 45 79 58 79 85 Z" fill="#ef4444" {...stroke} />
      {/* 띠 */}
      <path d="M21.6 76 C 35 82 65 82 78.4 76 L79 85 C 65 91 35 91 21 85 Z" fill="#fde047" {...thin} />
      <Shine x={36} y={59} rx={4} ry={7} />
      {/* 방울 */}
      <circle cx="50" cy="42" r="8" fill="#fff" {...stroke} />
    </g>
  );
}

const THINGS: Record<BearThing, () => ReactNode> = { bowl: Bowl, chair: Chair, hat: Hat };

/** 물건 그림 (100×100 네모를 꽉 채워 그린다. 크기는 감싸는 요소가 정한다) */
export function ThingArt({ kind }: { kind: BearThing }) {
  const C = THINGS[kind];
  return (
    <Svg>
      <C />
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🐻🥣": 크기가 다른 곰 얼굴 셋 */
export function BearsIcon(_: ArtProps) {
  const head = (x: number, y: number, s: number, spec: CritterSpec) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-22" cy="-24" r="10" fill={spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="22" cy="-24" r="10" fill={spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="-22" cy="-23" r="5" fill={spec.light} />
      <circle cx="22" cy="-23" r="5" fill={spec.light} />
      <circle cx="0" cy="0" r="28" fill={spec.fur} {...stroke} strokeWidth={LINE / s} />
      <ellipse cx="0" cy="11" rx="12.5" ry="9" fill={spec.light} />
      <ellipse cx="0" cy="7" rx="4.2" ry="3.2" fill={INK} />
      <circle cx="-12" cy="-1" r="3.6" fill={INK} />
      <circle cx="12" cy="-1" r="3.6" fill={INK} />
      <path d="M-5 13 Q0 18 5 13" fill="none" stroke={INK} strokeWidth={2.4 / s} strokeLinecap="round" />
    </g>
  );
  return (
    <Svg>
      {head(33, 44, 1.02, PAPA)}
      {head(72, 60, 0.74, MAMA)}
      {head(44, 82, 0.5, BABY)}
    </Svg>
  );
}
