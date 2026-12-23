import { memo, type ReactNode } from "react";
import { PLANK, slideY, weighed, type CompareLayout, type ComparePlace } from "../lib/compare";
import { Tube } from "./Svg";
import { Piece } from "./compareFriends";
import { Face, Shine } from "./Face";
import { INK, LINE, stroke } from "./palette";
import type { Mood } from "./types";

/*
 * 누가 도와줄까? 의 장면들: 길과 풀밭 · 개울 · 사과나무 · 굴 · 널과 언덕 · 열기구와 연 · 연못 · 방석.
 * 땅 · 풀 · 물은 외곽선 없이 부드럽게, 만지거나 타는 것은 다른 그림처럼 밤색 외곽선으로 그린다.
 * Piece 안의 단위는 병아리의 키가 100 이고, 땅에 닿는 자리가 (0, 0) 이다. 땅처럼 화면을 가득 채우는 것만 px 로 그린다.
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 화면을 가득 채우는 그림 칸 (px) */
function Sheet({ l, z, children }: { l: CompareLayout; z?: number; children: ReactNode }) {
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{ zIndex: z }} width={l.w} height={l.h} aria-hidden>
      {children}
    </svg>
  );
}

/** 뭉게뭉게: 겹친 동그라미들의 바깥 둘레에만 선이 남는다 */
function Puffs({ at, fill, children }: { at: readonly (readonly [number, number, number])[]; fill: string; children?: ReactNode }) {
  return (
    <g>
      {at.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={fill} {...stroke} strokeWidth={LINE * 2} />
      ))}
      {at.map(([x, y, r], i) => (
        <circle key={`in${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
      {children}
    </g>
  );
}

function Flower({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 0 C 1 8 -1 12 0 20" stroke="#6fbf58" strokeWidth={3} fill="none" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-6} rx={4.4} ry={5.6} fill={color} transform={`rotate(${a})`} />
      ))}
      <circle r={3.6} fill="#ffc93c" />
    </g>
  );
}

function Tuft({ x, y, k, color = "#7cc766" }: { x: number; y: number; k: number; color?: string }) {
  return (
    <path
      d="M-9 0 Q-8 -9 -13 -15 M0 0 Q0 -11 0 -19 M9 0 Q8 -9 13 -15"
      transform={`translate(${x} ${y}) scale(${k})`}
      fill="none"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
    />
  );
}

/* ---------- 멀리 보이는 언덕 (장면이 옮겨 가도 그 자리에 있다) ---------- */

export const FarHills = memo(function FarHills({ l }: { l: CompareLayout }) {
  const { w, h, u, road } = l;
  const y = road - 0.55 * u;
  return (
    <Sheet l={l}>
      <path
        d={`M0 ${y - 0.7 * u} C ${w * 0.16} ${y - 1.5 * u} ${w * 0.32} ${y - 1.2 * u} ${w * 0.5} ${y - 0.5 * u} S ${w * 0.84} ${y - 1.5 * u} ${w} ${y - 0.9 * u} V${h} H0 Z`}
        fill="#dff5cf"
        opacity={0.9}
      />
      <path
        d={`M0 ${y + 0.05 * u} C ${w * 0.2} ${y - 0.5 * u} ${w * 0.38} ${y - 0.1 * u} ${w * 0.56} ${y - 0.02 * u} S ${w * 0.86} ${y - 0.6 * u} ${w} ${y - 0.2 * u} V${h} H0 Z`}
        fill="#c8eeb0"
      />
    </Sheet>
  );
});

/* ---------- 길과 풀밭 ---------- */

/** 흙을 덮은 풀: 아래 끝이 올록볼록하다 */
function turf(x0: number, x1: number, y: number, u: number): string {
  const n = Math.max(1, Math.round((x1 - x0) / (0.36 * u)));
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y} H${x1} V${y + 0.1 * u}`;
  for (let i = n; i > 0; i--) d += ` Q ${x0 + (i - 0.5) * step} ${y + (i % 2 ? 0.3 : 0.23) * u} ${x0 + (i - 1) * step} ${y + 0.1 * u}`;
  return `${d} Z`;
}

const SOIL = { top: "#e6b985", low: "#cf9763", stone: "#c4895a", light: "#f3d4a8" };
const GRASS = { edge: "#79c95d", top: "#9bdc78", shine: "#c6f0a4" };

/** 길: 풀로 덮인 흙. 개울과 연못이 있으면 그만큼 끊겨 있다 */
export const Road = memo(function Road({ l, place }: { l: CompareLayout; place: ComparePlace }) {
  const { u, w, h, road, a, b, x0 } = l;
  const low = l.wide ? h : road + l.soil + 0.4 * u;
  const left = l.wide ? x0 - 0.6 * u : -1;
  const wet = place === "bridge" || place === "raft";
  const parts: [number, number][] = wet
    ? [
        [left, a],
        [b, w + 1],
      ]
    : [[left, w + 1]];
  const deep = low - road;
  return (
    <Sheet l={l} z={20}>
      <defs>
        <linearGradient id={`soil-${place}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SOIL.top} />
          <stop offset="1" stopColor={SOIL.low} />
        </linearGradient>
      </defs>
      {parts.map(([p, q], i) => {
        // 물가 쪽은 아래로 갈수록 조금 넓어진다
        const pb = wet && i === 1 ? p - 0.1 * u : p;
        const qb = wet && i === 0 ? q + 0.1 * u : q;
        const stones = Math.max(1, Math.floor((q - p) / (0.9 * u)));
        return (
          <g key={i}>
            <path d={`M${p} ${road} H${q} L${qb} ${low} H${pb} Z`} fill={`url(#soil-${place})`} />
            {Array.from({ length: stones }, (_, k) => {
              const x = p + ((k + 0.5) / stones) * (q - p);
              const y = road + deep * (k % 2 ? 0.72 : 0.5);
              return (
                <g key={k}>
                  <ellipse cx={x} cy={y} rx={0.1 * u} ry={0.055 * u} fill={k % 3 ? SOIL.stone : SOIL.light} opacity={0.75} />
                  <ellipse cx={x + 0.3 * u} cy={y + 0.12 * u} rx={0.05 * u} ry={0.03 * u} fill={SOIL.light} opacity={0.8} />
                </g>
              );
            })}
            <path d={turf(p, q, road - 0.015 * u, u)} fill={GRASS.edge} />
            <rect x={p} y={road - 0.02 * u} width={q - p} height={0.1 * u} rx={0.04 * u} fill={GRASS.top} />
            <path d={`M${p + 0.08 * u} ${road + 0.012 * u} H${q - 0.08 * u}`} stroke={GRASS.shine} strokeWidth={0.035 * u} strokeLinecap="round" />
          </g>
        );
      })}
    </Sheet>
  );
});

/** 친구들이 기다리는 풀밭: 세로 화면은 길 앞에, 가로 화면은 길 왼쪽의 언덕 */
export const Meadow = memo(function Meadow({ l, place }: { l: CompareLayout; place: ComparePlace }) {
  const { w, h, u, road, soil, x0, homes } = l;
  const k = u / 64;
  if (l.wide) {
    // 언덕의 왼쪽 비탈은 화면 밖에 있다 (다음 장면이 밀려 들어올 때만 보인다)
    const stack = place === "bridge" || place === "raft";
    const top = Math.max(0.62 * h - 2 * u, Math.min(road - 0.35 * u, Math.min(...homes.map((p) => p.y)) - (stack ? 0.62 : 0.85) * u));
    return (
      <Sheet l={l} z={26}>
        <path
          d={`M${-1.7 * u} ${h} V${road + 0.04 * u} C ${-0.9 * u} ${road + 0.02 * u} ${-1.1 * u} ${top + 0.12 * u} ${0.05 * x0} ${top + 0.02 * u} C ${x0 * 0.28} ${top - 0.12 * u} ${x0 * 0.62} ${top - 0.1 * u} ${x0 * 0.82} ${top + 0.12 * u} C ${x0 * 0.98} ${top + 0.3 * u} ${x0 * 0.94} ${road + 0.02 * u} ${x0 + 0.5 * u} ${road + 0.04 * u} V${h} Z`}
          fill="#b4e998"
        />
        <path
          d={`M${-1.2 * u} ${h} C ${-0.6 * u} ${road + 0.5 * u} ${-0.6 * u} ${top + 0.9 * u} ${0.08 * x0} ${top + 0.72 * u} C ${x0 * 0.3} ${top + 0.5 * u} ${x0 * 0.7} ${top + 0.7 * u} ${x0 * 0.86} ${road + 0.35 * u} C ${x0 * 0.96} ${road + 0.6 * u} ${x0} ${road + 0.7 * u} ${x0 + 0.3 * u} ${h} Z`}
          fill="#a4e089"
        />
        <Tuft x={0.3 * u} y={h - 0.12 * u} k={0.7 * k} />
        <Flower x={x0 - 0.12 * u} y={h - 0.5 * u} k={0.95 * k} color="#fff" />
        <Flower x={x0 + 0.14 * u} y={h - 0.32 * u} k={0.8 * k} color="#ffb3cf" />
      </Sheet>
    );
  }
  const y = road + soil;
  const bump = (n: number, base: number, high: number) => {
    const step = w / n;
    let d = `M-1 ${h} V${base}`;
    for (let i = 0; i < n; i++) d += ` Q ${(i + 0.5) * step} ${base - high * (i % 2 ? 1.25 : 0.8)} ${(i + 1) * step} ${base}`;
    return `${d} V${h} Z`;
  };
  return (
    <Sheet l={l} z={26}>
      <defs>
        <linearGradient id="field-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bdeea2" />
          <stop offset="1" stopColor="#98d97c" />
        </linearGradient>
      </defs>
      <path d={bump(7, y, 0.22 * u)} fill="#8ed372" />
      <path d={bump(5, y + 0.14 * u, 0.24 * u)} fill="url(#field-front)" />
      <Tuft x={0.32 * u} y={h - 0.3 * u} k={0.8 * k} color="#79c463" />
      <Tuft x={w - 0.5 * u} y={y + 0.62 * u} k={0.7 * k} color="#86cf6e" />
      <Tuft x={w * 0.52} y={h - 0.14 * u} k={0.65 * k} color="#79c463" />
      <Flower x={w - 0.3 * u} y={h - 0.55 * u} k={0.95 * k} color="#fff" />
      <Flower x={w - 0.62 * u} y={h - 0.32 * u} k={0.8 * k} color="#ffb3cf" />
      <Flower x={0.26 * u} y={y + 0.52 * u} k={0.75 * k} color="#fff3b8" />
    </Sheet>
  );
});

/* ---------- 개울 · 연못 ---------- */

/** 물: 뒤의 물(front 가 아니면)과, 물에 빠진 친구를 살짝 가리는 앞의 물 */
export const Water = memo(function Water({ l, place, front = false }: { l: CompareLayout; place: ComparePlace; front?: boolean }) {
  const { u, a, b, road, soil, water } = l;
  const w = b - a + 0.3 * u;
  const deep = (l.wide ? l.h - road : soil + 0.4 * u) - (water - road);
  const wave = 0.62 * u;
  const n = Math.ceil(w / wave) + 2;
  const high = 0.07 * u;
  let d = `M0 ${high}`;
  for (let i = 0; i < n; i++) d += ` q ${wave / 4} ${-high} ${wave / 2} 0 t ${wave / 2} 0`;
  return (
    <div
      className="pointer-events-none absolute overflow-hidden"
      style={{ left: a - 0.15 * u, top: water - high * 1.6, width: w, height: deep + high * 1.6, zIndex: front ? 18 : 8 }}
      aria-hidden
    >
      <div className={front ? "ripple" : "ripple-back"} style={{ width: n * wave, height: "100%", ["--wave" as string]: `${-wave}px` }}>
        <svg width={n * wave} height={deep + high * 2} className="block overflow-visible" style={{ marginTop: front ? high * 0.5 : 0 }}>
          <defs>
            <linearGradient id={`water-${place}-${front ? "f" : "b"}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={front ? "#7fd4fb" : "#aee6ff"} stopOpacity={front ? 0.72 : 1} />
              <stop offset="1" stopColor={front ? "#3aa8ea" : "#64c3f4"} stopOpacity={front ? 0.92 : 1} />
            </linearGradient>
          </defs>
          <path d={`${d} V${deep + high * 2} H0 Z`} fill={`url(#water-${place}-${front ? "f" : "b"})`} />
          <path d={d} fill="none" stroke="#fff" strokeOpacity={front ? 0.85 : 0.6} strokeWidth={0.045 * u} strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
});

/** 연못가의 부들과 연잎 */
export const Reeds = memo(function Reeds({ u }: { u: number }) {
  return (
    <Piece u={u} box={[-60, -170, 120, 180]}>
      {[
        [-26, -128, -6],
        [2, -158, 2],
        [27, -118, 8],
      ].map(([x, y, lean], i) => (
        <g key={i}>
          <path d={`M${x * 0.5} 4 Q ${x * 0.6} ${y * 0.5} ${x + lean} ${y + 26}`} fill="none" stroke="#58ab57" strokeWidth={6} strokeLinecap="round" />
          <rect x={x + lean - 7} y={y} width={14} height={38} rx={7} fill="#a5673c" {...thin} />
        </g>
      ))}
      <path d="M-14 4 C -34 -30 -44 -54 -58 -72 C -36 -62 -14 -36 -4 4 Z M12 4 C 26 -30 38 -50 56 -62 C 46 -38 34 -16 24 4 Z" fill="#7ccb6a" {...thin} />
    </Piece>
  );
});

/* ---------- 사과나무 ---------- */

/** 나무 (밑동이 원점). dx · rise: 딸 사과의 자리 */
export const AppleTree = memo(function AppleTree({ u, dx, rise }: { u: number; dx: number; rise: number }) {
  const y = -rise;
  const crown: [number, number, number][] = [
    [dx + 10, y - 76, 44],
    [dx + 70, y - 112, 62],
    [dx + 146, y - 140, 78],
    [22, y - 118, 82],
    [104, y - 78, 74],
    [dx + 118, y - 62, 56],
    [36, y - 46, 62],
  ];
  return (
    <Piece u={u} box={[dx - 50, y - 230, 240 - dx, rise + 240]}>
      <path d={`M-28 2 C -16 -60 -22 -200 -19 ${y - 10} H22 C 22 -200 20 -60 34 2 C 16 8 -12 8 -28 2 Z`} fill="#b98250" {...stroke} />
      <path d="M-4 -40 C -2 -90 -6 -130 -4 -170 M11 -70 C 9 -110 12 -150 9 -200" fill="none" stroke="#93613a" strokeWidth={3} strokeLinecap="round" />
      <Tube d={`M0 ${y * 0.7} C -40 ${y * 0.82} ${dx + 80} ${y - 10} ${dx + 18} ${y - 52}`} color="#b98250" w={13} />
      <Puffs at={crown} fill="#6ccb6f">
        <g fill="#8fe08a">
          <circle cx={dx + 58} cy={y - 134} r={27} />
          <circle cx={dx + 132} cy={y - 170} r={36} />
          <circle cx={8} cy={y - 150} r={34} />
          <circle cx={dx + 2} cy={y - 92} r={17} />
        </g>
        <g fill="none" stroke="#4fae57" strokeWidth={4} strokeLinecap="round">
          <path d={`M${dx + 88} ${y - 78} q 10 9 20 0 M${dx + 160} ${y - 104} q 11 10 22 0 M34 ${y - 84} q 11 10 22 0 M84 ${y - 118} q 10 9 20 0`} />
        </g>
      </Puffs>
      {[
        [62, y - 40, 0.8],
        [116, y - 96, 0.78],
        [30, y - 134, 0.74],
        [dx + 118, y - 108, 0.76],
      ].map(([x, ay, k], i) => (
        <g key={i} transform={`translate(${x} ${ay}) scale(${k})`}>
          <Fruit />
        </g>
      ))}
    </Piece>
  );
});

function Fruit() {
  return (
    <g>
      <path d="M0 -18 C 1 -28 4 -32 8 -34" fill="none" stroke="#8a5a34" strokeWidth={4.6} strokeLinecap="round" />
      <path d="M2 -25 C 10 -37 24 -36 28 -29 C 20 -22 9 -20 2 -25 Z" fill="#7bd06c" {...thin} />
      <path d="M0 -17 C -8 -24 -25 -22 -25 -2 C -25 14 -13 25 -5 24 C -2 23.500 2 23.500 5 24 C 13 25 25 14 25 -2 C 25 -22 8 -24 0 -17 Z" fill="#ff5f5f" {...stroke} />
      <path d="M-16 -5 C -17 -12 -13 -15 -9 -15" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={4.4} strokeLinecap="round" />
    </g>
  );
}

/** 떨어지는 사과 (가운데가 원점. 땅에 닿으면 아래가 땅이 되도록 위로 올려 그린다) */
export const Apple = memo(function Apple({ u }: { u: number }) {
  return (
    <Piece u={u} box={[-32, -40, 64, 68]}>
      <Fruit />
    </Piece>
  );
});

/* ---------- 굴 ---------- */

/** 굴이 있는 언덕 (굴 입구의 땅이 원점). 속이 보이게 옆에서 자른 모습이라, 굴의 높이와 친구의 키를 바로 견줄 수 있다 */
export const Burrow = memo(function Burrow({ u, wide, deep, high }: { u: number; wide: number; deep: number; high: number }) {
  const hill = `M-13 3 C -10 -50 -5 -108 12 -158 C 36 -234 104 -266 166 -254 C 236 -240 ${wide - 34} -124 ${wide} 3 Z`;
  /** 굴 속: 안쪽 끝이 둥글다 */
  const inside = (x: number, y: number) =>
    `M${x} 3 V${-y} H${deep - 46} C ${deep - 12} ${-y} ${deep} ${-y * 0.72} ${deep} ${-y * 0.46} C ${deep} -16 ${deep - 12} 3 ${deep - 40} 3 Z`;
  return (
    <Piece u={u} box={[-20, -270, wide + 40, 280]}>
      <defs>
        <clipPath id="burrow-hill">
          <path d={hill} />
        </clipPath>
        <linearGradient id="burrow-in" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a5704a" />
          <stop offset="1" stopColor="#6e4630" />
        </linearGradient>
      </defs>
      <path d={hill} fill="#8bd06d" {...stroke} />
      <g clipPath="url(#burrow-hill)">
        <path d={`M-10 -120 C 20 -230 90 -262 168 -252 C 120 -236 60 -210 40 -120 Z`} fill="#a9e48a" opacity={0.8} />
        <path d={inside(-40, high)} fill="none" stroke="#d6a672" strokeWidth={26} />
      </g>
      <path d={hill} fill="none" {...stroke} />
      {/* 입구는 트여 있다: 언덕의 외곽선을 굴 속 색으로 덮고 천장에만 턱을 둔다 */}
      <path d={inside(-17, high)} fill="url(#burrow-in)" />
      <path d={`M-14 ${-high + 1} H${deep - 44}`} stroke="#5a3725" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      <path d={`M-14 -1 H${deep - 34}`} stroke="#c99566" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      <path d={`M-20 ${-high - 13} C -22 ${-high - 3} -18 ${-high + 5} -10 ${-high + 5} C -2 ${-high + 5} 2 ${-high - 2} 2 ${-high - 13} Z`} fill="#e0b27e" {...stroke} />
      <path d={`M70 -196 q 8 8 16 0 M128 -168 q 9 8 18 0 M178 -208 q 8 8 16 0 M${wide - 74} -118 q 8 8 16 0`} fill="none" stroke="#66b750" strokeWidth={4} strokeLinecap="round" />
      <Flower x={112} y={-266} k={1.05} color="#fff" />
      <Flower x={138} y={-262} k={0.85} color="#ffb3cf" />
    </Piece>
  );
});

/** 비치볼 (가운데가 원점: 굴러가는 만큼 돈다) */
export const Ball = memo(function Ball({ u }: { u: number }) {
  return (
    <Piece u={u} box={[-28, -28, 56, 56]}>
      <circle r={24} fill="#fff" />
      <path d="M0 -24 A24 24 0 0 1 20.800 -12 L0 0 Z M20.800 12 A24 24 0 0 1 0 24 L0 0 Z M-20.800 12 A24 24 0 0 1 -20.800 -12 L0 0 Z" fill="#ff6b6b" />
      <path d="M20.800 -12 A24 24 0 0 1 20.800 12 L0 0 Z" fill="#ffd23f" />
      <path d="M0 24 A24 24 0 0 1 -20.800 12 L0 0 Z" fill="#5bb8f5" />
      <path d="M-20.800 -12 A24 24 0 0 1 0 -24 L0 0 Z" fill="#7bd06c" />
      <circle r={24} fill="none" {...stroke} />
      <circle r={5.5} fill="#fff" {...thin} />
    </Piece>
  );
});

/* ---------- 널뛰기 ---------- */

/** 널을 받친 통나무 (땅에 닿는 자리가 원점) */
export const Log = memo(function Log({ u }: { u: number }) {
  return (
    <Piece u={u} box={[-46, -52, 92, 56]}>
      <path d="M-40 2 L-20 -14 M40 2 L20 -14" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M-40 2 L-20 -14 M40 2 L20 -14" stroke="#c98d58" strokeWidth={7} strokeLinecap="round" />
      <circle cx={0} cy={-22} r={22} fill="#e9bb83" {...stroke} />
      <circle cx={0} cy={-22} r={14} fill="none" stroke="#c98d58" strokeWidth={3} />
      <circle cx={0} cy={-22} r={6} fill="none" stroke="#c98d58" strokeWidth={3} />
    </Piece>
  );
});

/** 널빤지 (받침에 닿는 자리가 원점: 여기를 축으로 기운다) */
export const Plank = memo(function Plank({ u }: { u: number }) {
  const half = PLANK.half * 100;
  const thick = PLANK.thick * 100;
  return (
    <Piece u={u} box={[-half - 8, -thick - 8, half * 2 + 16, thick + 16]}>
      <rect x={-half} y={-thick} width={half * 2} height={thick} rx={6} fill="#f2b36b" {...stroke} />
      <path d={`M${-half * 0.36} ${-thick * 0.42} H${-half * 0.08} M${half * 0.12} ${-thick * 0.62} H${half * 0.34}`} stroke="#d99346" strokeWidth={2.6} strokeLinecap="round" />
      <rect x={-half} y={-thick} width={52} height={thick} rx={6} fill="#ff8fa0" {...stroke} />
      <rect x={half - 118} y={-thick} width={118} height={thick} rx={6} fill="#8fd0ff" {...stroke} />
    </Piece>
  );
});

/** 언덕과 그 너머의 미끄럼틀 (px 로 그린다: 미끄러지는 길이 lib 의 slideY 와 똑같아야 한다) */
export const Cliff = memo(function Cliff({ l }: { l: CompareLayout }) {
  const { u, b, road, rise, lip, foot } = l;
  const top = road - rise;
  const line = LINE * (u / 100);
  const ink = { stroke: INK, strokeWidth: line, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const curve = Array.from({ length: 19 }, (_, i) => {
    const x = lip + ((foot - lip) * i) / 18;
    return `L${x.toFixed(1)} ${slideY(l, x).toFixed(1)}`;
  }).join(" ");
  const r = 0.16 * u;
  return (
    <Sheet l={l} z={9}>
      <defs>
        <linearGradient id="cliff-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#edc593" />
          <stop offset="1" stopColor="#d09a66" />
        </linearGradient>
      </defs>
      <path d={`M${b} ${road + 0.05 * u} V${top + r} Q${b} ${top} ${b + r} ${top} H${lip} ${curve} V${road + 0.05 * u} Z`} fill="url(#cliff-soil)" {...ink} />
      {[
        [0.34, 0.62, 0.13],
        [0.86, 1.05, 0.1],
        [0.42, 1.45, 0.11],
        [1.12, 1.6, 0.13],
      ].map(([x, y, s], i) => (
        <ellipse key={i} cx={b + x * u} cy={top + y * u} rx={s * u} ry={s * 0.6 * u} fill={i % 2 ? SOIL.light : SOIL.stone} opacity={0.7} />
      ))}
      <path d={turf(b - 0.05 * u, lip, top - 0.02 * u, u)} fill={GRASS.edge} />
      <rect x={b - 0.05 * u} y={top - 0.04 * u} width={lip - b + 0.05 * u} height={0.13 * u} rx={0.05 * u} fill={GRASS.top} {...ink} />
      <path d={`M${lip - 0.1 * u} ${top} H${lip} ${curve} H${foot + 0.16 * u}`} fill="none" stroke={INK} strokeWidth={0.2 * u} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${lip - 0.1 * u} ${top} H${lip} ${curve} H${foot + 0.16 * u}`} fill="none" stroke="#ffd23f" strokeWidth={0.2 * u - line * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${lip} ${top - 0.03 * u} ${curve}`} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={0.035 * u} strokeLinecap="round" />
    </Sheet>
  );
});

/* ---------- 열기구와 연 ---------- */

/** 풍선과 줄 (바구니 바닥 가운데가 원점) */
export const Envelope = memo(function Envelope({ u, mood }: { u: number; mood: Mood }) {
  return (
    <Piece u={u} box={[-92, -362, 184, 330]}>
      <path d="M-28 -190 L-55 -44 M28 -190 L55 -44 M-10 -184 L-20 -44 M10 -184 L20 -44" stroke="#9a6b43" strokeWidth={4} strokeLinecap="round" />
      <path d="M-24 -200 L-17 -176 H17 L24 -200 Z" fill="#f0b04a" {...stroke} />
      <path d="M0 -356 C 54 -356 86 -318 86 -272 C 86 -232 52 -206 26 -194 H-26 C -52 -206 -86 -232 -86 -272 C -86 -318 -54 -356 0 -356 Z" fill="#ff8378" {...stroke} />
      <path d="M0 -356 C 34 -350 56 -314 56 -272 C 56 -234 34 -206 17 -194 H-17 C -34 -206 -56 -234 -56 -272 C -56 -314 -34 -350 0 -356 Z" fill="#fff0cf" />
      <path d="M0 -356 C 14 -346 24 -312 24 -272 C 24 -236 15 -208 8 -194 H-8 C -15 -208 -24 -236 -24 -272 C -24 -312 -14 -346 0 -356 Z" fill="#ffb84d" />
      <path d="M-78 -248 C -40 -228 40 -228 78 -248" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />
      <Shine x={-58} y={-306} rx={8} ry={18} rot={34} />
      <Face x={0} y={-284} s={1.15} mood={mood} />
    </Piece>
  );
});

/** 바구니의 안쪽 · 앞쪽 */
export const Hamper = memo(function Hamper({ u, front }: { u: number; front: boolean }) {
  return (
    <Piece u={u} box={[-70, -62, 140, 68]}>
      {front ? (
        <>
          <path d="M-60 -46 H60 L51 -4 Q50 0 45 0 H-45 Q-50 0 -51 -4 Z" fill="#dba565" {...stroke} />
          <path
            d="M-55 -31 H55 M-53 -17 H53 M-36 -46 L-31 -31 M-12 -46 L-10 -31 M12 -46 L10 -31 M36 -46 L31 -31 M-44 -31 L-41 -17 M-21 -31 L-20 -17 M0 -31 V-17 M21 -31 L20 -17 M44 -31 L41 -17 M-31 -17 L-29 -2 M-10 -17 L-9.500 -2 M10 -17 L9.500 -2 M31 -17 L29 -2"
            fill="none"
            stroke="#b87f43"
            strokeWidth={2.6}
          />
          <rect x={-65} y={-54} width={130} height={13} rx={6.5} fill="#f0c081" {...stroke} />
        </>
      ) : (
        <path d="M-60 -50 H60 L51 -4 H-51 Z" fill="#a8703f" {...stroke} />
      )}
    </Piece>
  );
});

/** 연이 걸린 뾰족한 나무 (밑동이 원점) */
export const Pine = memo(function Pine({ u }: { u: number }) {
  const tier = (y: number, w: number, h: number, fill: string) => (
    <path d={`M0 ${y - h} C 10 ${y - h * 0.7} ${w * 0.7} ${y - h * 0.3} ${w} ${y - 8} C ${w} ${y + 4} ${w * 0.4} ${y + 7} 0 ${y + 7} S ${-w} ${y + 4} ${-w} ${y - 8} C ${-w * 0.7} ${y - h * 0.3} -10 ${y - h * 0.7} 0 ${y - h} Z`} fill={fill} {...stroke} />
  );
  return (
    <Piece u={u} box={[-96, -350, 192, 356]}>
      <path d="M-13 -60 L-16 2 H16 L13 -60 Z" fill="#a8744a" {...stroke} />
      {tier(-44, 88, 128, "#43ab74")}
      {tier(-124, 72, 118, "#52ba80")}
      {tier(-200, 54, 134, "#66cb91")}
      <path d="M-50 -66 q 9 8 18 0 M14 -62 q 9 8 18 0 M-30 -146 q 8 8 16 0 M12 -142 q 8 8 16 0 M-14 -222 q 7 7 14 0" fill="none" stroke="#2f8a5a" strokeWidth={4} strokeLinecap="round" />
    </Piece>
  );
});

/** 연 (가운데가 원점) */
export const Kite = memo(function Kite({ u, mood }: { u: number; mood: Mood }) {
  return (
    <Piece u={u} box={[-60, -46, 120, 150]}>
      <path d="M0 40 C 12 54 -12 66 0 80 C 10 92 -6 98 0 104" fill="none" stroke="#9a6b43" strokeWidth={3.4} strokeLinecap="round" />
      {[
        [3, 57, "#ffd23f"],
        [-2, 78, "#7bd06c"],
        [3, 97, "#5bb8f5"],
      ].map(([x, y, c], i) => (
        <path key={i} transform={`translate(${x} ${y})`} d="M0 0 L-13 -7 V7 Z M0 0 L13 -7 V7 Z" fill={String(c)} {...thin} />
      ))}
      <path d="M0 -42 L34 -4 L0 42 L-34 -4 Z" fill="#ff8fb3" />
      <path d="M0 -42 L34 -4 H0 Z M0 42 L-34 -4 H0 Z" fill="#b79bf5" />
      <path d="M0 -42 V42 M-34 -4 H34" stroke="#fff" strokeOpacity={0.7} strokeWidth={2.6} />
      <path d="M0 -42 L34 -4 L0 42 L-34 -4 Z" fill="none" {...stroke} />
      <Face x={0} y={-5} s={0.62} mood={mood} />
    </Piece>
  );
});

/* ---------- 방석과 그루터기 ---------- */

const CUSHIONS = [
  { a: "#ff9fb2", b: "#e97a92", c: "#ffd9e1" },
  { a: "#ffcf6b", b: "#eeae35", c: "#fff0c4" },
  { a: "#a5b8ff", b: "#7e93ec", c: "#dfe6ff" },
] as const;

/** 폭신한 방석 (땅에 닿는 가운데가 원점. 눌리는 것은 바깥에서 scale 로) */
export const Cushion = memo(function Cushion({ u, wide, look }: { u: number; wide: number; look: number }) {
  const c = CUSHIONS[look % CUSHIONS.length];
  const w = wide / 2;
  return (
    <Piece u={u} box={[-w - 14, -62, wide + 28, 68]}>
      <path
        d={`M${-w + 12} -48 C ${-w * 0.4} -56 ${w * 0.4} -56 ${w - 12} -48 C ${w + 9} -47 ${w + 10} -3 ${w - 10} -2 C ${w * 0.4} 4 ${-w * 0.4} 4 ${-w + 10} -2 C ${-w - 10} -3 ${-w - 9} -47 ${-w + 12} -48 Z`}
        fill={c.a}
        {...stroke}
      />
      <path d={`M${-w + 8} -15 C ${-w * 0.4} -6 ${w * 0.4} -6 ${w - 8} -15 C ${w - 6} -7 ${w - 10} -4 ${w - 14} -4 C ${w * 0.4} 1 ${-w * 0.4} 1 ${-w + 14} -4 C ${-w + 10} -4 ${-w + 6} -7 ${-w + 8} -15 Z`} fill={c.b} opacity={0.75} />
      <path d={`M${-w + 16} -38 C ${-w * 0.5} -43 0 -44 ${w * 0.2} -43`} fill="none" stroke={c.c} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${-w + 6} -26 C ${-w * 0.4} -19 ${w * 0.4} -19 ${w - 6} -26`} fill="none" stroke={c.c} strokeWidth={3} strokeDasharray="6 6" strokeLinecap="round" />
    </Piece>
  );
});

/** 딛고 선 그루터기 (땅이 원점). high: 높이 */
export const Stump = memo(function Stump({ u, high, wide }: { u: number; high: number; wide: number }) {
  const w = wide / 2;
  /** 껍질의 결 */
  const grains = Math.max(2, Math.round(wide / 28));
  return (
    <Piece u={u} box={[-w - 12, -high - 16, wide + 24, high + 26]}>
      <path d={`M${-w + 3} ${-high} L${-w - 4} -4 C ${-w * 0.4} 9 ${w * 0.4} 9 ${w + 4} -4 L${w - 3} ${-high} Z`} fill="#bf8a57" {...stroke} />
      <path
        d={Array.from({ length: grains }, (_, i) => `M${-w + ((i + 0.5) * wide) / grains} ${-high + 16} V${-6 - (i % 2) * high * 0.2}`).join(" ")}
        stroke="#99683d"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <ellipse cx={0} cy={-high} rx={w - 2} ry={10} fill="#f0c998" {...stroke} />
      <ellipse cx={0} cy={-high} rx={w * 0.6} ry={5.6} fill="none" stroke="#c98d58" strokeWidth={2.4} />
    </Piece>
  );
});

/** 그 자리의 땅에 드리운 그림자의 폭 (u) */
export const shadeOf = (place: ComparePlace, wide: number) => (weighed(place) ? wide * 1.05 : wide * 0.92);
