import { useId } from "react";
import { NUM_COLORS } from "../lib/data";
import { useLowSpec } from "../lib/lowSpec";
import * as A from "./animals";
import { BEAN_BODY, BEAN_KINDS, CAPS } from "./beanShapes";
import { Critter, type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import * as FR from "./friends";
import { NumDuck } from "./numDuck";
import { DOG_COATS, INK, LINE, SEESAW_SEATS, shade, stroke } from "./palette";
import { GiftNumber, Svg } from "./Svg";
import type { ArtProps, Mood } from "./types";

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

/** 홈 카드 · 빙글빙글 아이콘 "🍦➕": 한 덩이 콘 옆에 한 덩이 더 얹은 콘. 하나 더 얹은 덩이가 웃는다 */
export function ScoopIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.95 };
  const cone = (x: number) => (
    <g transform={`translate(${x} 62)`}>
      <path d="M-16 4 H16 L2.5 35 Q0 38 -2.5 35 Z" fill="#f6bf6d" {...thin} />
      <path d="M-10 10 L8 22 M10 10 L-8 22 M-3 7 L11 15 M3 7 L-11 15" stroke="#d98f3b" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
  const ball = (x: number, y: number, base: string, light: string) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-20 7 C-22 -11 -12 -21 0 -21 C12 -21 22 -11 20 7 C24 9 23 16 18 16 C15 20 9 20 7 16 C4 21 -3 21 -5 17 C-8 21 -14 20 -15 16 C-22 17 -24 9 -20 7 Z" fill={base} {...thin} />
      <path d="M-13 -6 C-12 -12 -8 -15 -3 -16.5" fill="none" stroke={light} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  return (
    <Svg>
      {cone(27)}
      {ball(27, 51, "#ff9db6", "#ffd5df")}
      {cone(71)}
      {ball(71, 51, "#ff9db6", "#ffd5df")}
      {ball(71, 23, "#9be6c9", "#dbf9ec")}
      <Face x={71} y={21} s={0.62} mood={mood} />
      <text x={27} y={27} textAnchor="middle" fontSize={27} fill="#22a866" stroke="#fff" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke" style={{ fontFamily: "inherit" }}>
        +1
      </text>
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🛁": 욕조에 뜬 고무 오리와 수건을 얹은 친구 */
export function BathIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  return (
    <Svg>
      <g transform="translate(40 4) scale(.56)">
        <Critter spec={A.BEAR} mood={mood} still />
        {/* 머리에 얹은 수건 */}
        <g transform="translate(50 15) rotate(-5)" {...stroke} strokeWidth={LINE * 0.85}>
          <rect x="-15" y="-4" width="30" height="8.5" rx="4" fill="#fff" />
          <rect x="-13" y="-11" width="26" height="8.5" rx="4" fill="#fff" />
          <path d="M-6 -10.4 V-3.4 M-3 -10.4 V-3.4" stroke="#7fb2e5" strokeWidth={1.7} />
        </g>
      </g>
      <svg x="6" y="21" width="42" height="42" viewBox="0 0 100 100" overflow="visible">
        <NumDuck n={7} mood="float" />
      </svg>
      <path d="M6 56 Q14 50 22 56 T38 56 T54 56 T70 56 T86 56 T94 56 V62 H6 Z" fill="#6fc6f7" {...thin} />
      <path d="M3 61 H97 C98 61 98 68 96 68 H93 C93 86 84 95 70 95 H30 C16 95 7 86 7 68 H4 C2 68 2 61 3 61 Z" fill="#fff" {...thin} />
      <path d="M17 74 C18 82 23 87 31 87" fill="none" stroke="#cfe3f2" strokeWidth={4} strokeLinecap="round" />
      <path d="M26 95 L23 99 M74 95 L77 99" {...thin} strokeWidth={LINE * 1.5} />
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🐻🐷🐸": 빨간 수레에 목말을 탄 세 친구가 딸기를 올려다본다 */
export function TowerIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  const look = { x: 0.5, y: -0.6 };
  const line = (k: number) => ({ ...stroke, strokeWidth: LINE / k });
  const K = 0.46;
  return (
    <Svg>
      <ellipse cx="50" cy="95" rx="36" ry="4" fill="rgba(74,52,38,.18)" />
      {/* 개구리 */}
      <g transform={`translate(52 27) scale(${K})`}>
        <circle cx="-11.5" cy="-25" r="12.5" fill={FR.FROG.fur} {...line(K)} />
        <circle cx="11.5" cy="-25" r="12.5" fill={FR.FROG.fur} {...line(K)} />
        <circle r="28" fill={FR.FROG.fur} {...line(K)} />
        <circle cx="-11.5" cy="-24" r="8.5" fill="#fff" />
        <circle cx="11.5" cy="-24" r="8.5" fill="#fff" />
        <Face x={0} y={-24} s={0.95} mood={mood} look={look} mouthDy={23} cheeks={false} />
      </g>
      {/* 돼지 */}
      <g transform={`translate(48 48) scale(${K})`}>
        <path d="M-22 -18 V-34 L-8 -25 Z M22 -18 V-34 L8 -25 Z" fill={A.PIG.fur} {...line(K)} />
        <circle r="28" fill={A.PIG.fur} {...line(K)} />
        <ellipse cx="0" cy="9" rx="10" ry="7.5" fill="#ff9fb1" />
        <circle cx="-3.5" cy="9" r="1.9" fill={INK} />
        <circle cx="3.5" cy="9" r="1.9" fill={INK} />
        <Face x={0} y={0} s={0.95} mood={mood} look={look} mouthDy={7} />
      </g>
      {/* 곰 */}
      <g transform={`translate(51 69) scale(${K})`}>
        <circle cx="-22" cy="-24" r="10" fill={A.BEAR.fur} {...line(K)} />
        <circle cx="22" cy="-24" r="10" fill={A.BEAR.fur} {...line(K)} />
        <circle r="28" fill={A.BEAR.fur} {...line(K)} />
        <ellipse cx="0" cy="11" rx="12.5" ry="9" fill={A.BEAR.light} />
        <ellipse cx="0" cy="7" rx="4.2" ry="3.2" fill={INK} />
        <Face x={0} y={0} s={0.95} mood={mood} look={look} />
      </g>
      {/* 빨간 수레 */}
      <path d="M17 76 H85 L82 88 Q81.5 90 79 90 H23 Q20.5 90 20 88 Z" fill="#ff6b61" {...thin} />
      <path d="M26 80 H40" stroke="#ff9a92" strokeWidth={2.6} strokeLinecap="round" />
      <circle cx="32" cy="90" r="6" fill="#5b4a6b" {...thin} />
      <circle cx="70" cy="90" r="6" fill="#5b4a6b" {...thin} />
      <circle cx="32" cy="90" r="2" fill="#ffd84d" />
      <circle cx="70" cy="90" r="2" fill="#ffd84d" />
      {/* 딸기 */}
      <g transform="translate(82 21)">
        <path d="M0 -21 V-11" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <path d="M0 -8 C 8 -13 15 -7 13 1 C 11 8 4 14 0 15 C -4 14 -11 8 -13 1 C -15 -7 -8 -13 0 -8 Z" fill="#ff4d5e" {...thin} />
        <path d="M-8 -9 Q0 -15 8 -9 Q3 -4 0 -6 Q-3 -4 -8 -9 Z" fill="#6cc35a" {...thin} strokeWidth={1.8} />
        <path d="M-5 0 v2 M4 -1 v2 M0 6 v2" stroke="#ffe08a" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "🌱🫛": 잎 위의 콩 셋이 아래 두 깍지(하나와 둘)로 갈라진다 */
export function BeanIcon({ mood = "happy" }: ArtProps) {
  const line = (k: number) => ({ ...stroke, strokeWidth: LINE / k });
  const bean = (x: number, y: number, k: number, cap: number, m: Mood) => {
    const c = BEAN_KINDS[0];
    const hat = cap >= 0 ? CAPS[cap] : null;
    return (
      <g transform={`translate(${x - 50 * k} ${y - 96 * k}) scale(${k})`}>
        {hat ? null : <path d="M50 8 C 50 -2 40 -16 28 -12 C 32 -2 42 2 50 0 C 58 2 68 -4 72 -14 C 60 -18 50 -8 50 8 Z" fill="#8fd763" {...line(k)} strokeWidth={LINE * 1.6} />}
        <path d={BEAN_BODY} fill={c.body} {...line(k)} strokeWidth={LINE * 1.7} />
        <Face x={51} y={48} s={1.12} mood={m} />
        {hat ? <path d="M14 30 C 16 2 42 -14 64 -12 C 88 -8 104 10 104 28 C 94 18 88 22 87 32 Z" fill={hat.main} {...line(k)} strokeWidth={LINE * 1.7} /> : null}
      </g>
    );
  };
  const pod = (x: number, half: number, color: number) => (
    <g transform={`translate(${x} 82)`}>
      <path d={`M${-half} -13 C ${-half + 3} 4 ${-half + 9} 12 ${-half + 15} 12 H ${half - 15} C ${half - 9} 12 ${half - 3} 4 ${half} -13 C ${half - 5} -7 ${half - 12} -6 ${half - 18} -6 H ${-half + 18} C ${-half + 12} -6 ${-half + 5} -7 ${-half} -13 Z`} fill="#8fd763" {...stroke} strokeWidth={2.8} />
      <rect x={-half + 9} y={-11} width={half * 2 - 18} height={8} rx={4} fill={CAPS[color].main} {...stroke} strokeWidth={2.4} />
    </g>
  );
  return (
    <Svg>
      <path d="M50 40 C 50 56 27 48 24 66 M50 40 C 50 56 70 48 72 66" fill="none" stroke={INK} strokeWidth={7.4} strokeLinecap="round" />
      <path d="M50 40 C 50 56 27 48 24 66 M50 40 C 50 56 70 48 72 66" fill="none" stroke="#7ac74f" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M3 32 Q50 24 97 32 Q82 48 50 48 Q18 48 3 32 Z" fill="#8fd763" {...stroke} strokeWidth={2.8} />
      {bean(24, 38, 0.27, -1, mood)}
      {bean(50, 39, 0.27, -1, mood)}
      {bean(76, 38, 0.27, -1, mood)}
      {bean(23, 84, 0.25, 0, "sleepy")}
      {bean(61, 84, 0.25, 1, "sleepy")}
      {bean(83, 84, 0.25, 1, "sleepy")}
      {pod(23, 20, 0)}
      {pod(72, 26, 1)}
    </Svg>
  );
}
