import { useId } from "react";
import { NUM_COLORS } from "../lib/data";
import { useLowSpec } from "../lib/lowSpec";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import { DOG_COATS, INK, LINE, SEESAW_SEATS, shade, stroke } from "./palette";
import { GiftNumber, Svg } from "./Svg";
import type { ArtProps } from "./types";

// 홈에서 카드 그림을 불러올 때 각 놀이의 장면과 물리 계산까지 따라오지 않게 한다.

/** 홈 카드 · 빙글빙글 아이콘 "🔢☂️": 숫자 3 이 적힌 우산을 쓴 곰과 빗방울 */
export function HowManyIcon({ mood = "happy" }: ArtProps) {
  const light = useLowSpec();
  const thin = { ...stroke, strokeWidth: LINE * 0.95 };
  return (
    <Svg>
      <g fill="#7cc4f5" stroke="#3f8fc9" strokeWidth={1.6}>
        <path d="M10 8 q5 7 0 10 q-5 -3 0 -10 Z M90 16 q5 7 0 10 q-5 -3 0 -10 Z M6 56 q5 7 0 10 q-5 -3 0 -10 Z M94 62 q5 7 0 10 q-5 -3 0 -10 Z" />
      </g>
      <path d="M66 40 V88" stroke={INK} strokeWidth={6.6} strokeLinecap="round" />
      <path d="M66 40 V88" stroke="#f3e2c0" strokeWidth={2.4} strokeLinecap="round" />
      <g transform="translate(14 40) scale(0.6)">
        <Critter spec={A.BEAR} mood={mood} still={light} />
      </g>
      <path d="M50 8 V2" {...thin} strokeWidth={4.4} />
      <path d="M3 46 C 5 20 26 6 50 6 C 74 6 95 20 97 46 Q 85 36 73.5 46 Q 62 36 50 46 Q 38 36 26.5 46 Q 15 36 3 46 Z" fill="#4ade80" {...thin} />
      <path d="M15 31 C 19 22 26 16 34 13" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth={4.4} strokeLinecap="round" />
      <GiftNumber n={3} x={50} y={38} size={30} />
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🌳🐰": 덤불 뒤에서 내다보는 토끼와 숫자 버섯 */
export function HideIcon({ mood = "idle" }: ArtProps) {
  const thick = { ...stroke, strokeWidth: LINE * 1.05 };
  return (
    <Svg>
      <ellipse cx="50" cy="93" rx="45" ry="5" fill="rgba(74,52,38,.16)" />
      <g transform="translate(6 6) scale(0.84)">
        {[-1, 1].map((side) => (
          <g key={side} transform={side > 0 ? "translate(100 0) scale(-1 1)" : undefined}>
            <g transform="rotate(-10 38 22)">
              <ellipse cx="38" cy="8" rx="8.6" ry="20" fill="#f7f1ea" {...thick} />
              <ellipse cx="38" cy="10" rx="4.2" ry="13" fill="#ffb3c1" />
            </g>
          </g>
        ))}
        <circle cx="50" cy="48" r="29" fill="#f7f1ea" {...thick} />
        <Face x={50} y={46} s={1.12} mood={mood} look={{ x: 0.5, y: 0.6 }} mouth="none" />
      </g>
      <path
        d="M9 92 C-3 86 -1 66 14 64 C16 52 32 49 40 57 C47 49 63 51 67 60 C80 54 95 64 92 77 C99 82 97 91 90 92 Z"
        fill="#86d06a"
        {...thick}
      />
      <path d="M9 90.5 C1 85 4 76 14 77 C20 69 32 70 37 77 C46 70 58 71 62 78 C72 72 86 75 88 84 C94 86 94 90 90 90.5 Z" fill="#69ba50" />
      <g transform="translate(71 97) scale(0.5)">
        <path d="M-19 -44 C-18 -28 -25 -14 -24 -4 C-16 4 16 4 24 -4 C25 -14 18 -28 19 -44 Z" fill="#fff3dc" {...stroke} strokeWidth={6} />
        <path d="M-52 -50 C-54 -84 -28 -100 0 -100 C28 -100 54 -84 52 -50 C50 -38 28 -34 0 -34 C-28 -34 -50 -38 -52 -50 Z" fill={NUM_COLORS[0]} {...stroke} strokeWidth={6} />
        <text x="0" y="-49" textAnchor="middle" fontSize="50" fill="#fff" stroke={shade(NUM_COLORS[0], -0.28)} strokeWidth={8} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
          3
        </text>
      </g>
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🛝🐻": 곰이 앉은 쪽이 내려가고 작은 친구 쪽이 올라간 시소 */
export function SeesawIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  const head = (x: number, y: number, s: number, spec: CritterSpec, look: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-21" cy="-21" r="10" fill={spec.earColor ?? spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="21" cy="-21" r="10" fill={spec.earColor ?? spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="0" cy="0" r="28" fill={spec.fur} {...stroke} strokeWidth={LINE / s} />
      {spec === A.PANDA ? (
        <g fill="#2f2a2a">
          <ellipse cx="-12" cy="1" rx="8" ry="10" transform="rotate(25 -12 1)" />
          <ellipse cx="12" cy="1" rx="8" ry="10" transform="rotate(-25 12 1)" />
          <circle cx="-11.4" cy="0" r="5.6" fill="#fff" />
          <circle cx="11.4" cy="0" r="5.6" fill="#fff" />
        </g>
      ) : (
        <ellipse cx="0" cy="11" rx="12.5" ry="9" fill={spec.light} />
      )}
      <ellipse cx="0" cy="7" rx="4.2" ry="3.2" fill={INK} />
      <Face x={0} y={0} s={0.95} mood={mood} look={{ x: look, y: 0 }} />
    </g>
  );
  return (
    <Svg>
      <ellipse cx="50" cy="93" rx="44" ry="5" fill="rgba(74,52,38,.16)" />
      <path d="M32 92 C 33 68 41 56 50 56 C 59 56 67 68 68 92 Z" fill="#bfa7f2" {...thin} />
      <circle cx="44.5" cy="76" r="2.4" fill={INK} />
      <circle cx="55.5" cy="76" r="2.4" fill={INK} />
      <path d="M46.5 81 Q50 84.5 53.5 81" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <g transform="rotate(-13 50 57)">
        <path d="M2 45 H42 L40 57 H4 Z" fill={SEESAW_SEATS.L.back} {...thin} />
        <path d="M58 45 H98 L96 57 H60 Z" fill={SEESAW_SEATS.R.back} {...thin} />
      </g>
      {/* 무거운 쪽에 둘, 가벼운 쪽에 하나 */}
      {head(13.5, 52, 0.4, A.BEAR, 0.6)}
      {head(32, 48, 0.4, A.BEAR, 0.6)}
      {head(74, 28, 0.46, A.PANDA, -0.6)}
      <g transform="rotate(-13 50 57)">
        <rect x="4" y="55" width="92" height="7" rx="3.5" fill="#f2b36b" {...thin} />
        <path d="M1 48 H43 L40.5 58 Q40 60 38 60 H6 Q4 60 3.5 58 Z" fill={SEESAW_SEATS.L.front} {...thin} />
        <path d="M57 48 H99 L96.5 58 Q96 60 94 60 H62 Q60 60 59.5 58 Z" fill={SEESAW_SEATS.R.front} {...thin} />
        <circle cx="50" cy="58.5" r="5" fill="#ffd84d" {...thin} />
      </g>
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🐶🌉": 개울에 다리를 놓은 긴 강아지와 그 등을 건너는 병아리 */
export function CompareIcon({ mood = "happy" }: ArtProps) {
  const id = useId();
  const c = DOG_COATS[0];
  const line = { ...stroke, strokeWidth: LINE * 0.95 };
  const trunk = "M20 52 H70 C78 52 82 57 82 63 C82 70 77 74 70 74 H21 C13 74 9 69 9 63 C9 57 13 52 20 52 Z";
  const leg = (x: number, fur: string) => (
    <path d={`M${x - 4.6} 66 H${x + 4.6} V82 C${x + 8.4} 82 ${x + 9} 87.4 ${x + 6.6} 87.4 H${x - 2.8} Q${x - 4.6} 87.4 ${x - 4.6} 85.6 Z`} fill={fur} {...line} />
  );
  return (
    <Svg>
      {/* 개울과 양쪽 둑 */}
      <path d="M27 88 H75 V97 Q75 99 73 99 H29 Q27 99 27 97 Z" fill="#6cc9f7" />
      <path d="M29 90.5 q4 -3.4 8 0 t8 0 t8 0 t8 0 t8 0 t4 -1" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M2 87 H29 L27 99 H6 Q2 99 2 95 Z M74 87 H98 V95 Q98 99 94 99 H76 Z" fill="#8fd672" {...line} />
      {/* 강아지 */}
      <path d="M12 58 C5 56 2 50 3 42 C3.4 38 8 38.6 8 42.4 C8 48 11 50.6 17 51.4 Z" fill={c.fur} {...line} />
      {leg(25, c.dark)}
      {leg(80, c.dark)}
      {leg(17.5, c.fur)}
      <defs>
        <clipPath id={`${id}t`}>
          <path d={trunk} />
        </clipPath>
      </defs>
      <path d={trunk} fill={c.fur} />
      <g clipPath={`url(#${id}t)`}>
        <rect x="21" y="50" width="48" height="26" fill={c.knit} />
        {[27.4, 36.2, 45, 53.8, 62.6].map((x) => (
          <path key={x} d={`M${x} 50 q1.6 13 0 26`} fill="none" stroke={c.stripe} strokeWidth={4} />
        ))}
        <path d="M21 50 V76 M69 50 V76" stroke={INK} strokeWidth={LINE * 0.7} />
      </g>
      <path d={trunk} fill="none" {...line} />
      {leg(72.5, c.fur)}
      <g transform="translate(80 50)">
        <circle r="16.4" fill={c.fur} {...line} />
        {[-1, 1].map((side) => (
          <path key={side} transform={`scale(${side} 1)`} d="M10.4 -13 C20.6 -16 27 1 22 11 C18 15 11.6 5 10.2 -3.6 Z" fill={c.dark} {...line} />
        ))}
        <ellipse cx="0" cy="6.8" rx="7.8" ry="5.6" fill={c.light} />
        <Face x={0} y={0.6} s={0.56} mood={mood} look={{ x: -0.4, y: -0.4 }} mouthDy={1.2} />
        <ellipse cx="0" cy="4" rx="2.7" ry="2" fill={INK} />
      </g>
      {/* 등을 건너는 병아리 */}
      <g transform="translate(43 33)">
        <path d="M-1.4 -18 C-5 -24 -1 -27 1.4 -22.6 C4 -26.4 8 -23 3.6 -18 Z" fill="#ffd84d" {...line} />
        <path d="M-6 17.5 V21 M6 17.5 V21" stroke="#f08a2c" strokeWidth={4} strokeLinecap="round" />
        <circle r="18" fill="#ffd84d" {...line} />
        <path d="M-17 2 C-24 3 -24.6 11 -18 11.4 C-13 11.4 -11.4 6 -12 2.6 Z M17 2 C24 3 24.6 11 18 11.4 C13 11.4 11.4 6 12 2.6 Z" fill="#ffc52e" {...line} />
        <Shine x={-8} y={-9.4} rx={3} ry={5} />
        <Face x={0} y={-1.6} s={0.62} mood={mood} look={{ x: 0.8, y: 0.2 }} mouth="none" />
        <path d="M-4.4 3 Q0 0.4 4.4 3 Q0 8.4 -4.4 3 Z" fill="#ff9a3d" {...line} strokeWidth={LINE * 0.7} />
      </g>
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🪺🎃": 둥지의 두 병아리 사이에 종이 부리를 붙이고 시치미를 떼고 앉은 호박 */
export function NestIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  /** 잠옷 모자 (머리띠의 가운데가 0, 0) */
  const cap = (x: number, y: number, k: number, color: string, flip = false) => {
    const line = { ...stroke, strokeWidth: (LINE * 0.9) / k };
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
        <path d="M-23 0 C-22 -18 -9 -31 9 -30 C26 -29 37 -17 38 -5 C31 -13 23 -15 17 -13 C21 -9 23 -5 23 0 Z" fill={color} {...line} />
        <path d="M-17.6 -14 C-9 -10 4 -10 13.6 -14 L16.6 -20.6 C6 -16.6 -6 -16.8 -14 -20.6 Z" fill="#fff" opacity={0.62} />
        <circle cx={38} cy={-2} r={6.4} fill="#fffaf0" {...line} />
        <rect x={-27} y={-5.6} width={54} height={11.4} rx={5.7} fill="#fffaf0" {...line} />
      </g>
    );
  };
  const chick = (x: number, look: number) => (
    <g transform={`translate(${x} 57)`}>
      <path d="M0 -22 C13 -22 18.6 -9 18.6 1.4 C18.6 14 10 21 0 21 C-10 21 -18.6 14 -18.6 1.4 C-18.6 -9 -13 -22 0 -22 Z" fill="#ffd84d" {...thin} />
      <Face x={0} y={-1.4} s={0.62} mood={mood} look={{ x: look, y: 0 }} mouth="none" />
      <path d="M-4.6 4.4 Q0 1.6 4.6 4.4 Q0 10 -4.6 4.4 Z" fill="#ff9a3d" {...thin} strokeWidth={LINE * 0.7} />
    </g>
  );
  return (
    <Svg>
      <ellipse cx="50" cy="94" rx="42" ry="5" fill="rgba(74,52,38,.18)" />
      <path d="M8 62 C8 46 28 42 50 42 C72 42 92 46 92 62 Z" fill="#b98435" {...thin} />
      {chick(21, 0.8)}
      {chick(79, -0.8)}
      {cap(20, 39, 0.52, "#62b8fb", true)}
      {cap(80, 39, 0.52, "#86d271")}
      {/* 호박 */}
      <g>
        <ellipse cx="35.5" cy="56" rx="10" ry="18.6" fill="#f0812a" {...thin} />
        <ellipse cx="64.5" cy="56" rx="10" ry="18.6" fill="#f0812a" {...thin} />
        <ellipse cx="42.5" cy="55.4" rx="11" ry="21" fill="#fb9236" {...thin} />
        <ellipse cx="57.5" cy="55.4" rx="11" ry="21" fill="#fb9236" {...thin} />
        <ellipse cx="50" cy="55.4" rx="13" ry="22.4" fill="#ffa348" {...thin} />
        <circle cx="42.4" cy="50" r="6.2" fill="#fff" stroke={INK} strokeWidth={2.2} />
        <circle cx="57.8" cy="49.2" r="5.2" fill="#fff" stroke={INK} strokeWidth={2.2} />
        <circle cx="44" cy="51" r="2.9" fill={INK} />
        <circle cx="56.4" cy="50.4" r="2.5" fill={INK} />
        <path d="M43.4 57 L57.4 56 L50.6 66.4 Z" fill="#ffc83d" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      </g>
      {cap(50, 33.6, 0.78, "#ff8a9d")}
      {/* 둥지 */}
      <path d="M4 66 C22 73 78 73 96 66 C97 80 90 94 76 94 H24 C10 94 3 80 4 66 Z" fill="#ecbe63" {...thin} />
      <g fill="none" strokeLinecap="round" strokeWidth={2.8}>
        <path d="M16 78 L30 81 M38 77 L54 80 M62 82 L78 77 M24 88 L40 86 M50 88 L66 87 M72 86 L84 82" stroke="#c58f38" />
        <path d="M30 76 L22 84 M58 76 L66 80 M44 84 L52 90 M80 74 L88 78" stroke="#f9dc92" />
      </g>
    </Svg>
  );
}
