import { memo } from "react";
import type { BeanPlace } from "../lib/data";
import { vineAt, type BeanLayout, type BeanPart } from "../lib/beans";
import { Face } from "./Face";
import { INK } from "./palette";

/*
 * 쑥쑥 콩나무가 자라는 다섯 곳: 앞마당 · 들판 · 바닷가 · 눈 마을 · 숲. 저마다 다른 꼭대기에 닿는다
 * (무지개 · 해님 · 고래 구름 · 오로라 · 달님).
 * 콩나무가 자라면 땅은 아래로 밀려나고 위에서 구름과 하늘 친구와 꼭대기가 내려온다 (art/beans 가 옮긴다).
 * 뒤에 있는 것은 외곽선 없이 옅게 그린다. 만지는 것(콩 · 깍지 · 잎)만 밤색 외곽선이 있다.
 */

/** 무대 위로 이만큼 더 그린다 (상단 바 뒤의 하늘) */
export const UP = 130;

export interface BeanLook {
  /** 하늘: 꼭대기 · 그 아래 · 가운데 · 땅 가까이 */
  sky: readonly [string, string, string, string];
  /** 먼 언덕 · 가까운 언덕 */
  far: readonly [string, string];
  /** 땅 · 콩나무 밑의 흙 · 풀 */
  ground: readonly [string, string, string];
  /** 구름의 짙기 */
  cloud: number;
  /** 하늘에서 만나는 친구 (한 층에 하나) */
  friends: readonly [string, string];
  /** 큰 글씨 */
  word: string;
}

export const LOOKS: Record<BeanPlace, BeanLook> = {
  yard: {
    sky: ["#6fbcf7", "#8fd0fb", "#c2e8ff", "#eefaff"],
    far: ["#d5f0c4", "#b9e4a0"],
    ground: ["#93d674", "#b98a5b", "#6dbb54"],
    cloud: 0.9,
    friends: ["🦋", "🎈"],
    word: "#e0386f",
  },
  meadow: {
    sky: ["#ffdf8f", "#ffeab5", "#cdeeff", "#f3fbff"],
    far: ["#e3f0b2", "#cfe487"],
    ground: ["#b5d95f", "#b98a5b", "#8dba3e"],
    cloud: 0.9,
    friends: ["🐝", "✈️"],
    word: "#d9480f",
  },
  beach: {
    sky: ["#58b4f0", "#7fcdf8", "#b9e9ff", "#eefbff"],
    far: ["#74d2f4", "#4fbfe9"],
    ground: ["#fbe3ad", "#dcb673", "#e2bd77"],
    cloud: 0.95,
    friends: ["🐝", "🚁"],
    word: "#0b6fb8",
  },
  snow: {
    sky: ["#2f3a86", "#5b74c4", "#a9cdf5", "#edf6ff"],
    far: ["#dbeafa", "#c5daf2"],
    ground: ["#ffffff", "#b9a08a", "#c4daf0"],
    cloud: 0.85,
    friends: ["🦉", "🚀"],
    word: "#3b3fae",
  },
  woods: {
    sky: ["#272b6b", "#5a4a9f", "#c98fb8", "#ffe2bd"],
    far: ["#f1c48f", "#dba56b"],
    ground: ["#a8b65a", "#8f6442", "#7f9440"],
    cloud: 0.55,
    friends: ["🦉", "🛸"],
    word: "#5b21b6",
  },
};

/** 늘 같은 값이 나오는 뽑기 (다시 그려도 별과 꽃이 같은 자리에 있게) */
function dice(seed: number) {
  let v = seed * 9301 + 49297;
  return () => {
    v = (v * 9301 + 49297) % 233280;
    return v / 233280;
  };
}

/** 경치의 크기 (폰에서 나무 한 그루가 이만큼) */
export const unit = (l: BeanLayout) => Math.max(46, Math.min(112, l.h * (l.wide ? 0.22 : 0.125)));

const round = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/* ---------- 하늘 ---------- */

/** 하늘이 밀리는 거리 (판이 끝날 때까지) */
export const skyLift = (l: BeanLayout) => l.h * 1.1;

export const Sky = memo(function Sky({ l, place }: { l: BeanLayout; place: BeanPlace }) {
  const [a, b, c, d] = LOOKS[place].sky;
  return <div className="absolute inset-0" style={{ background: `linear-gradient(180deg,${a} 0%,${a} 16%,${b} 40%,${c} 66%,${d} 92%)`, height: l.h + UP + skyLift(l) }} />;
});

function Cloud({ x, y, k, o }: { x: number; y: number; k: number; o: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={o}>
      <ellipse cx={0} cy={0} rx={48} ry={17} />
      <circle cx={-18} cy={-10} r={17} />
      <circle cx={11} cy={-17} r={22} />
      <circle cx={34} cy={-5} r={13} />
    </g>
  );
}

/** floor 층의 하늘: 구름 셋 (층마다 다른 자리. 자라는 동안 지나가는 것이 보인다) */
export const Clouds = memo(function Clouds({ l, place, floor }: { l: BeanLayout; place: BeanPlace; floor: number }) {
  const { w, h } = l;
  const g = unit(l) / 100;
  const o = LOOKS[place].cloud;
  const flip = floor % 2 ? 1 : 0;
  const at = (u: number) => (flip ? 1 - u : u) * w;
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={w} height={h} aria-hidden>
      <Cloud x={at(0.1)} y={h * (l.wide ? 0.2 : 0.1)} k={g * 1.25} o={o * 0.9} />
      <Cloud x={at(0.93)} y={h * (l.wide ? 0.62 : 0.56)} k={g * 1.05} o={o * 0.8} />
      <Cloud x={at(0.2)} y={h * (l.wide ? 0.95 : 0.76)} k={g * 1.4} o={o} />
      {l.wide ? <Cloud x={at(0.72)} y={h * 0.08} k={g} o={o * 0.7} /> : null}
    </svg>
  );
});

/* ---------- 땅 ---------- */

function House({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={16} y={-96} width={13} height={30} rx={3} fill="#e58373" />
      <path d="M-40 2 V-52 H40 V2 Z" fill="#fff4de" />
      <path d="M-54 -46 L-6 -92 Q0 -97 6 -92 L54 -46 Q56 -42 50 -42 H-50 Q-56 -42 -54 -46 Z" fill="#ff9d8b" />
      <path d="M-11 2 V-20 A11 11 0 0 1 11 -20 V2 Z" fill="#c98f5f" />
      <circle cx={-25} cy={-26} r={7.5} fill="#bfe6ff" />
      <circle cx={25} cy={-26} r={7.5} fill="#bfe6ff" />
    </g>
  );
}

function Fence({ x, y, k, n }: { x: number; y: number; k: number; n: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={0.92}>
      <rect x={-8} y={-24} width={n * 17 + 4} height={5} rx={2} />
      <rect x={-8} y={-11} width={n * 17 + 4} height={5} rx={2} />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${i * 17 - 5} 2 V-29 L${i * 17} -35 L${i * 17 + 5} -29 V2 Z`} />
      ))}
    </g>
  );
}

function Bush({ x, y, k, colors }: { x: number; y: number; k: number; colors: readonly [string, string] }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-7 2 C -4 -28 -6 -56 -3 -84 H4 C 6 -56 4 -28 8 2 Z" fill="#b08258" />
      <g fill={colors[0]}>
        <circle cx={-24} cy={-84} r={24} />
        <circle cx={25} cy={-82} r={26} />
        <circle cx={0} cy={-110} r={32} />
        <circle cx={0} cy={-80} r={24} />
      </g>
      <g fill={colors[1]}>
        <circle cx={-11} cy={-120} r={14} />
        <circle cx={-30} cy={-92} r={9} />
        <circle cx={22} cy={-95} r={11} />
      </g>
    </g>
  );
}

function Fir({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-6} y={-14} width={12} height={16} fill="#a98663" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${-12 - i * 30}) scale(${1 - i * 0.2})`}>
          <path d="M-42 2 Q-22 -10 0 -46 Q22 -10 42 2 Q20 10 0 6 Q-20 10 -42 2 Z" fill="#7fb8a4" />
          <path d="M-22 -14 Q-10 -26 0 -46 Q10 -26 22 -14 Q12 -10 7 -17 Q0 -8 -7 -17 Q-12 -10 -22 -14 Z" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function Snowman({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={2} rx={34} ry={5} fill="#b9d0ea" />
      <circle cx={0} cy={-22} r={26} fill="#f3f9ff" />
      <circle cx={0} cy={-60} r={19} fill="#f3f9ff" />
      <path d="M-17 -47 Q0 -37 17 -47 L15 -39 Q0 -30 -15 -39 Z" fill="#ff8f7d" />
      <circle cx={-7} cy={-63} r={2.6} fill={INK} />
      <circle cx={7} cy={-63} r={2.6} fill={INK} />
      <path d="M0 -58 L13 -54 L0 -53 Z" fill="#ffab4a" />
    </g>
  );
}

function Parasol({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(9) scale(${k})`}>
      <path d="M0 4 V-92" stroke="#c99a67" strokeWidth={5} {...round} />
      <path d="M-52 -66 C -46 -112 46 -112 52 -66 Q43 -74 34 -66 Q26 -74 17 -66 Q9 -74 0 -66 Q-9 -74 -17 -66 Q-26 -74 -34 -66 Q-43 -74 -52 -66 Z" fill="#ff8f8f" />
      <path d="M-17 -66 C -15 -86 -9 -96 0 -100 C 9 -96 15 -86 17 -66 Q9 -74 0 -66 Q-9 -74 -17 -66 Z" fill="#fff6ea" />
    </g>
  );
}

function Castle({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="#e9c481">
      <path d="M-34 2 V-26 h8 v-6 h7 v6 h7 v-6 h7 v6 h10 v-6 h7 v6 h7 v-6 h7 v6 h8 V2 Z" />
      <path d="M-13 -22 V-46 L0 -60 L13 -46 V-22 Z" fill="#dfb56c" />
      <path d="M0 -60 V-78 L16 -72 L0 -66" fill="#ff8f8f" stroke="#c99a67" strokeWidth={2.4} />
      <path d="M-7 2 V-9 A7 7 0 0 1 7 -9 V2 Z" fill="#c99a5b" />
    </g>
  );
}

function Mushroom({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-9 2 C -7 -10 -7 -16 -8 -24 H8 C 7 -16 7 -10 9 2 Z" fill="#fff1dc" />
      <path d="M-26 -20 C -24 -48 24 -48 26 -20 Q0 -13 -26 -20 Z" fill="#f2786b" />
      <circle cx={-10} cy={-30} r={4.4} fill="#fff" />
      <circle cx={8} cy={-35} r={4} fill="#fff" />
      <circle cx={16} cy={-25} r={3} fill="#fff" />
    </g>
  );
}

function Flower({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 0 C 1 8 -1 12 0 20" stroke="#6fbf58" strokeWidth={3} fill="none" {...round} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-6} rx={4.4} ry={5.6} fill={color} transform={`rotate(${a})`} />
      ))}
      <circle r={3.6} fill="#ffc93c" />
    </g>
  );
}

const PETALS = ["#ff9fc2", "#fff", "#ffd15c", "#c9b0ff"];

/** 땅 위의 것들. 콩나무(가운데)와 병아리(왼쪽 아래)를 비켜서 놓는다 */
function Props({ place, w, y, g, wide }: { place: BeanPlace; w: number; y: number; g: number; wide: boolean }) {
  const k = g / 100;
  switch (place) {
    case "yard":
      return (
        <>
          <Fence x={w * 0.02} y={y + g * 0.1} k={k * 0.95} n={Math.ceil((w * (wide ? 0.3 : 0.32)) / (17 * k * 0.95))} />
          <House x={w * 0.85} y={y + g * 0.1} k={k * 1.15} />
          {wide ? <Bush x={w * 0.72} y={y + g * 0.08} k={k * 0.7} colors={["#8fce78", "#b5e39d"]} /> : null}
        </>
      );
    case "meadow":
      return (
        <>
          <Bush x={w * 0.88} y={y + g * 0.12} k={k * 1.1} colors={["#a9d25c", "#cbe88a"]} />
          <Bush x={w * (wide ? 0.76 : 0.7)} y={y + g * 0.05} k={k * 0.66} colors={["#c3df75", "#dcf0a2"]} />
          <Bush x={w * (wide ? 0.22 : 0.12)} y={y + g * 0.08} k={k * 0.84} colors={["#b5d865", "#d3ec95"]} />
        </>
      );
    case "beach":
      return (
        <>
          <Parasol x={w * 0.86} y={y + g * 0.22} k={k * 1.1} />
          <Castle x={w * (wide ? 0.74 : 0.66)} y={y + g * 0.26} k={k * 0.62} />
        </>
      );
    case "snow":
      return (
        <>
          <Fir x={w * 0.88} y={y + g * 0.12} k={k * 1.15} />
          <Fir x={w * (wide ? 0.78 : 0.72)} y={y + g * 0.02} k={k * 0.7} />
          <Fir x={w * 0.08} y={y + g * 0.04} k={k * 0.85} />
          <Snowman x={w * (wide ? 0.26 : 0.28)} y={y + g * 0.14} k={k * 0.62} />
        </>
      );
    default:
      return (
        <>
          <Bush x={w * 0.9} y={y + g * 0.12} k={k * 1.15} colors={["#e59a4a", "#f5bd6d"]} />
          <Bush x={w * (wide ? 0.78 : 0.73)} y={y + g * 0.03} k={k * 0.72} colors={["#d9784a", "#efa06c"]} />
          <Bush x={w * 0.07} y={y + g * 0.06} k={k * 0.95} colors={["#c9a545", "#e6c768"]} />
          <Mushroom x={w * (wide ? 0.68 : 0.66)} y={y + g * 0.3} k={k * 0.6} />
          <Mushroom x={w * (wide ? 0.3 : 0.32)} y={y + g * 0.2} k={k * 0.42} />
        </>
      );
  }
}

/** 언덕 한 겹의 윗선 (땅 높이 y 에서 위로 high 만큼 넘실거린다) */
function ridge(w: number, y: number, high: number, n: number, seed: number, bottom: number): string {
  const r = dice(seed);
  const step = (w + 40) / n;
  let d = `M-20 ${bottom} V${y}`;
  for (let i = 0; i < n; i++) {
    const x = -20 + i * step;
    const top = y - high * (0.6 + r() * 0.7);
    d += ` C ${x + step * 0.3} ${top} ${x + step * 0.7} ${top} ${x + step} ${y - high * 0.14 * r()}`;
  }
  return `${d} V${bottom} Z`;
}

/** 먼 언덕과 바다 */
function Back({ place, w, y, g }: { place: BeanPlace; w: number; y: number; g: number }) {
  const [a, b] = LOOKS[place].far;
  if (place === "beach")
    return (
      <>
        <rect x={-20} y={y - g * 1.15} width={w + 40} height={g * 1.4} fill={a} />
        <rect x={-20} y={y - g * 0.6} width={w + 40} height={g * 0.9} fill={b} />
        {Array.from({ length: Math.ceil(w / (g * 0.8)) }, (_, i) => (
          <path
            key={i}
            d={`M${i * g * 0.8 + (i % 3) * 9} ${y - g * (0.92 - (i % 3) * 0.24)} q ${g * 0.1} ${-g * 0.07} ${g * 0.2} 0 q ${g * 0.1} ${g * 0.07} ${g * 0.2} 0`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.75}
            strokeWidth={g * 0.035}
            {...round}
          />
        ))}
        <g transform={`translate(${w * 0.2} ${y - g * 1.08}) scale(${(g / 100) * 0.9})`}>
          <path d="M-34 0 H34 L24 16 H-24 Z" fill="#ff8f7a" />
          <path d="M-3 -6 V-66 L-32 -6 Z" fill="#fff" />
          <path d="M4 -6 V-56 L28 -6 Z" fill="#ffe08a" />
        </g>
      </>
    );
  const n = Math.max(2, Math.round(w / (g * 3)));
  return (
    <>
      <path d={ridge(w, y - g * 0.55, g * 1.35, n, 3, y + g)} fill={a} />
      <path d={ridge(w, y - g * 0.12, g * 0.8, n + 1, 11, y + g)} fill={b} />
    </>
  );
}

/** 가까운 땅: 콩나무 밑에는 흙이 도톰하다 */
function Front({ place, w, y, g, bottom, stalk }: { place: BeanPlace; w: number; y: number; g: number; bottom: number; stalk: number }) {
  const [main, soil, tuft] = LOOKS[place].ground;
  const r = dice(5);
  const deep = bottom - y;
  // 화면이 톡 커지며 들어올 때 아래로 줄기의 끝이 보이지 않게 조금 더 내려 그린다
  const under = bottom + 60;
  return (
    <>
      <path d={`M-20 ${under} V${y + g * 0.12} C ${w * 0.2} ${y - g * 0.1} ${w * 0.36} ${y + g * 0.02} ${w * 0.5} ${y} S ${w * 0.84} ${y - g * 0.08} ${w + 20} ${y + g * 0.1} V${under} Z`} fill={main} />
      <ellipse cx={stalk} cy={y + g * 0.05} rx={g * 0.62} ry={g * 0.15} fill={soil} />
      <ellipse cx={stalk} cy={y + g * 0.02} rx={g * 0.42} ry={g * 0.08} fill="#fff" opacity={0.16} />
      {Array.from({ length: Math.round(w / (g * 0.62)) }, (_, i) => {
        const x = r() * w;
        const at = y + g * 0.24 + r() * Math.max(4, deep - g * 0.4);
        if (Math.abs(x - stalk) < g * 0.55 && at < y + g * 0.4) return null;
        if (place === "beach")
          return i % 2 ? <circle key={i} cx={x} cy={at} r={g * 0.02} fill={tuft} /> : <ellipse key={i} cx={x} cy={at} rx={g * 0.06} ry={g * 0.035} fill={i % 4 ? "#fff" : "#ffc4b5"} />;
        if (place === "snow") return <ellipse key={i} cx={x} cy={at} rx={g * 0.14} ry={g * 0.026} fill={tuft} opacity={0.55} />;
        return i % 3 ? (
          <path
            key={i}
            d="M-9 0 Q-8 -9 -13 -15 M0 0 Q0 -11 0 -19 M9 0 Q8 -9 13 -15"
            transform={`translate(${x} ${at}) scale(${g / 150})`}
            fill="none"
            stroke={tuft}
            strokeWidth={4.4}
            {...round}
          />
        ) : (
          <Flower key={i} x={x} y={at - g * 0.1} k={g / 105} color={PETALS[i % PETALS.length]} />
        );
      })}
    </>
  );
}

export const FarGround = memo(function FarGround({ l, place }: { l: BeanLayout; place: BeanPlace }) {
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={l.w} height={l.h} aria-hidden>
      <Back place={place} w={l.w} y={l.ground} g={unit(l)} />
    </svg>
  );
});

export const Ground = memo(function Ground({ l, place }: { l: BeanLayout; place: BeanPlace }) {
  const g = unit(l);
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={l.w} height={l.h} aria-hidden>
      <Props place={place} w={l.w} y={l.ground} g={g} wide={l.wide} />
      <Front place={place} w={l.w} y={l.ground} g={g} bottom={l.h} stalk={l.stalk.x} />
    </svg>
  );
});

/* ---------- 꼭대기 ---------- */

/** 꼭대기의 그림. (x, y) 는 콩들이 선 자리의 가운데, r 은 크기 */
function Top({ place, x, y, r }: { place: BeanPlace; x: number; y: number; r: number }) {
  const k = r / 100;
  const dots = dice(9);
  switch (place) {
    case "yard":
      return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
          <g fill="none" strokeWidth={13} opacity={0.92}>
            {["#ff8c94", "#ffbe7d", "#fff08f", "#9fe3a6", "#93c5fd", "#c4a7ff"].map((c, i) => (
              <path key={c} d={`M${-150 + i * 13} 26 A ${150 - i * 13} ${150 - i * 13} 0 0 1 ${150 - i * 13} 26`} stroke={c} />
            ))}
          </g>
          <Cloud x={-122} y={34} k={1.2} o={1} />
          <Cloud x={122} y={34} k={1.2} o={1} />
        </g>
      );
    case "meadow":
      return (
        <g transform={`translate(${x} ${y - 62 * k}) scale(${k})`}>
          <circle r={132} fill="#fff6cf" opacity={0.55} />
          <g className="bean-spin">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M-11 -92 L0 -126 L11 -92 Z" fill="#ffc94d" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle r={82} fill="#ffdb5e" />
          <circle r={82} fill="#fff" opacity={0.14} />
          <Face x={0} y={-16} s={1.9} mood="happy" />
        </g>
      );
    case "beach":
      return (
        <g transform={`translate(${x} ${y - 40 * k}) scale(${k})`} fill="#fff">
          <g opacity={0.97}>
            <path d="M-118 8 C -122 -52 -58 -84 4 -78 C 66 -74 100 -40 112 -8 C 122 -20 126 -40 118 -56 C 134 -54 144 -44 146 -30 C 156 -42 170 -42 180 -34 C 174 -14 158 -2 140 2 C 134 40 88 62 20 62 C -58 62 -114 52 -118 8 Z" />
            <circle cx={-70} cy={44} r={30} />
            <circle cx={-20} cy={54} r={34} />
            <circle cx={40} cy={50} r={32} />
            <circle cx={88} cy={34} r={26} />
          </g>
          <path d="M-52 -86 C -56 -112 -78 -118 -90 -106 M-52 -86 C -50 -114 -30 -122 -16 -112" fill="none" stroke="#fff" strokeWidth={13} {...round} />
          <Face x={-62} y={-14} s={1.35} mood="happy" />
        </g>
      );
    case "snow":
      return (
        <g transform={`translate(${x} ${y - 70 * k}) scale(${k})`}>
          <g fill="none" {...round} className="bean-wave">
            <path d="M-190 26 C -140 -46 -96 30 -40 -24 S 76 -62 122 -12 S 176 -8 206 -52" stroke="#7df0c4" strokeWidth={46} opacity={0.42} />
            <path d="M-190 -12 C -130 -80 -90 -10 -30 -62 S 86 -96 130 -48 S 184 -50 210 -90" stroke="#9fd8ff" strokeWidth={34} opacity={0.45} />
            <path d="M-184 -44 C -120 -108 -76 -44 -20 -92 S 96 -122 140 -80" stroke="#d3b2ff" strokeWidth={22} opacity={0.5} />
          </g>
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} className={i % 3 ? "" : "bean-blink"} cx={(dots() - 0.5) * 380} cy={-150 + dots() * 190} r={2 + dots() * 4} fill="#fff6cf" />
          ))}
        </g>
      );
    default:
      return (
        <g transform={`translate(${x} ${y - 62 * k}) scale(${k})`}>
          {Array.from({ length: 18 }, (_, i) => (
            <circle key={i} className={i % 3 ? "" : "bean-blink"} cx={(dots() - 0.5) * 400} cy={-110 + dots() * 200} r={2 + dots() * 4} fill="#fff6cf" />
          ))}
          <circle r={118} fill="#ffe9a8" opacity={0.2} />
          <circle r={88} fill="#ffeaa6" />
          <g fill="#f6d67f" opacity={0.75}>
            <circle cx={-52} cy={-34} r={11} />
            <circle cx={50} cy={36} r={13} />
            <circle cx={-34} cy={54} r={8} />
            <circle cx={44} cy={-50} r={8} />
          </g>
          <Face x={0} y={-12} s={1.8} mood="happy" />
        </g>
      );
  }
}

/** 꼭대기 (무대의 자리에 맞춰) */
export const Peak = memo(function Peak({ l, place }: { l: BeanLayout; place: BeanPlace }) {
  const r = Math.min(l.w * 0.27, l.h * (l.wide ? 0.44 : 0.24), 190);
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={l.w} height={l.h} aria-hidden>
      {/* 얼굴이 있는 꼭대기(해님 · 고래 구름 · 달님)는 콩들 위로 얼굴이 보이게 조금 더 위에 */}
      <Top place={place} x={l.w / 2} y={l.leaf.y - l.d * 0.35 - (place === "yard" ? 0 : r * 0.36)} r={r} />
    </svg>
  );
});

/* ---------- 콩나무 전체 보기 ---------- */

/** 판의 끝: 땅에서 꼭대기까지 콩나무를 통째로. 층마다 그 차례에 어떻게 갈랐는지가 두 색의 콩 줄로 남아 있다 */
export const Overview = memo(function Overview({ l, place }: { l: BeanLayout; place: BeanPlace }) {
  const { w, h, view: v } = l;
  const g = unit(l) * 0.8;
  const [a, b, c, d] = LOOKS[place].sky;
  const small = v.k * l.d;
  // 줄기: 땅에서 꼭대기까지 구불구불
  const steps = 40;
  let stem = "";
  for (let i = 0; i <= steps; i++) {
    const y = v.ground + 8 - ((v.ground + 8 - v.top) * i) / steps;
    stem += `${i ? "L" : "M"}${vineAt(l, y).toFixed(1)} ${y.toFixed(1)} `;
  }
  const thick = Math.max(7, small * 0.34);
  return (
    <div className="absolute inset-0" style={{ top: -UP, background: `linear-gradient(180deg,${a} 0%,${b} 30%,${c} 64%,${d} 88%)` }}>
      <svg className="absolute left-0 overflow-visible" style={{ top: UP }} width={w} height={h} aria-hidden>
        <Cloud x={w * 0.12} y={h * 0.42} k={g / 90} o={LOOKS[place].cloud} />
        <Cloud x={w * 0.9} y={h * 0.56} k={g / 100} o={LOOKS[place].cloud * 0.9} />
        <Top place={place} x={w / 2} y={v.top - small * 0.4} r={Math.min(w * 0.2, v.top * 0.62, 130)} />
        <Back place={place} w={w} y={v.ground} g={g} />
        <Props place={place} w={w} y={v.ground} g={g} wide={l.wide} />
        <path d={stem} fill="none" stroke={INK} strokeWidth={thick + 5} {...round} />
        <path d={stem} fill="none" stroke="#7ac74f" strokeWidth={thick} {...round} />
        <path d={stem} fill="none" stroke="#b8ea8c" strokeWidth={thick * 0.28} transform={`translate(${-thick * 0.18} 0)`} {...round} />
        <Front place={place} w={w} y={v.ground} g={g} bottom={h} stalk={v.x} />
        {/* 꼭대기의 잎 */}
        <path
          d={`M${v.x - (small * l.seats.length) / 2 - small * 0.8} ${v.top + small * 0.02} Q${v.x} ${v.top - small * 0.16} ${v.x + (small * l.seats.length) / 2 + small * 0.8} ${v.top + small * 0.02} Q${v.x} ${v.top + small * 0.62} ${v.x - (small * l.seats.length) / 2 - small * 0.8} ${v.top + small * 0.02} Z`}
          fill="#8fd763"
          stroke={INK}
          strokeWidth={Math.max(2, small * 0.045)}
          {...round}
        />
      </svg>
    </div>
  );
});

/** 전체 보기의 한 줄이 차지하는 자리 */
export function rowBox(l: BeanLayout, parts: BeanPart[]) {
  const small = l.view.k * l.d;
  const n = parts.reduce((s, p) => s + p.n, 0);
  return { small, step: small * 1.02, wide: n * small * 1.02 };
}
