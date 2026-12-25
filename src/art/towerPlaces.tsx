import { memo, type ReactNode } from "react";
import type { TowerPlace } from "../lib/data";
import { PILE_HALF, type TowerLayout } from "../lib/tower";
import { Piece } from "./compareFriends";
import { Flower, Puffs, Tuft } from "./comparePlaces";
import { INK, LINE, stroke } from "./palette";

/*
 * 와르르 친구 탑이 지나가는 다섯 곳: 꽃밭 · 가을 숲 · 눈 나라 · 바닷가 · 밤.
 * 하늘은 상단 바 뒤까지 채우고(UP), 먼 산 · 나무 · 길은 수레가 다음 문으로 갈 때 저마다 다른 빠르기로 밀린다 (art/tower 가 옮긴다).
 * 뒤에 있는 것은 외곽선 없이 옅게, 만지거나 부딪히는 것(더미의 앞쪽)만 밤색 외곽선으로 그린다.
 */

/** 무대 위로 이만큼 더 그린다 (상단 바 뒤의 하늘) */
export const UP = 130;
/** 먼 산과 나무가 밀리는 빠르기 (길이 1) */
export const DRIFT = { far: 0.12, mid: 0.42 } as const;

export interface TowerLook {
  sky: string;
  /** 먼 산 · 가까운 산 */
  far: readonly [string, string];
  ground: { back: string; road: string; front: string; tuft: string };
  /** 문: 기둥의 두 색 · 대들보 · 안쪽 칸의 두 색 */
  block: readonly [string, string];
  beam: string;
  cell: readonly [string, string];
  /** 문을 덮은 천: 바탕 · 주름 */
  cloth: readonly [string, string];
  fruit: string;
  /** 더미의 조각 색 */
  bits: readonly string[];
  /** 큰 글씨 */
  word: string;
}

export const LOOKS: Record<TowerPlace, TowerLook> = {
  flower: {
    sky: "linear-gradient(180deg,#a9dcff 0%,#d8f1ff 52%,#fff3f8 78%)",
    far: ["#dcf3d0", "#c4ebae"],
    ground: { back: "#a3e085", road: "#f6dcae", front: "#86d069", tuft: "#6dbb54" },
    block: ["#ff9fc2", "#ffd0e1"],
    beam: "#ff86b0",
    cell: ["rgba(255,255,255,.72)", "rgba(255,226,238,.8)"],
    cloth: ["#9b8cf0", "#7f6fe0"],
    fruit: "🍓",
    bits: ["#ff9fc2", "#ffc4da", "#ffffff", "#ffb3cf", "#ffe08a"],
    word: "#e0386f",
  },
  leaf: {
    sky: "linear-gradient(180deg,#ffd9a3 0%,#ffedcf 55%,#fff8e8 80%)",
    far: ["#f6d79a", "#ecc06f"],
    ground: { back: "#d9b45a", road: "#f3d9a4", front: "#c79c49", tuft: "#a97f33" },
    block: ["#d2935a", "#eec394"],
    beam: "#b9774a",
    cell: ["rgba(255,255,255,.66)", "rgba(255,238,208,.8)"],
    cloth: ["#4fb3a5", "#379a8c"],
    fruit: "🍎",
    bits: ["#f2784b", "#f7a63f", "#ffd15c", "#e2553d", "#c97b2f"],
    word: "#c2410c",
  },
  snow: {
    sky: "linear-gradient(180deg,#b5d5fb 0%,#dcecff 55%,#f7fbff 82%)",
    far: ["#e3effc", "#d3e5f8"],
    ground: { back: "#ffffff", road: "#d8e8f8", front: "#eef6fe", tuft: "#c4daf0" },
    block: ["#8fd0fb", "#cfeeff"],
    beam: "#63b5f1",
    cell: ["rgba(255,255,255,.8)", "rgba(226,243,255,.85)"],
    cloth: ["#f28aa8", "#dd6c8d"],
    fruit: "🍊",
    bits: ["#ffffff", "#e8f4ff", "#d5e9fb", "#ffffff", "#f4faff"],
    word: "#1d6fc4",
  },
  beach: {
    sky: "linear-gradient(180deg,#8bdcff 0%,#c6efff 55%,#eefbff 80%)",
    far: ["#6fd0f2", "#4bbce8"],
    ground: { back: "#fbe7b8", road: "#fff4d6", front: "#f2d596", tuft: "#dcb973" },
    block: ["#f0bd74", "#ffe0a6"],
    beam: "#ff9a6b",
    cell: ["rgba(255,255,255,.7)", "rgba(255,245,217,.82)"],
    cloth: ["#5c9df0", "#4183dd"],
    fruit: "🍌",
    bits: ["#ff7d8a", "#ffd34d", "#5cc3ff", "#7bdc8d", "#c79bff"],
    word: "#c2500a",
  },
  night: {
    sky: "linear-gradient(180deg,#262a68 0%,#4a4397 48%,#8a6cc0 82%)",
    far: ["#4d4a98", "#3f3d86"],
    ground: { back: "#5b5bad", road: "#8b87d6", front: "#48488f", tuft: "#7a78c8" },
    block: ["#ffcb57", "#fff0ad"],
    beam: "#ff9f4a",
    cell: ["rgba(255,244,196,.34)", "rgba(255,214,140,.36)"],
    cloth: ["#e26fae", "#c65494"],
    fruit: "🍇",
    bits: ["#ffd166", "#ff9fbf", "#9fd8ff", "#c5b3ff", "#aef0c0"],
    word: "#5b21b6",
  },
};

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 늘 같은 값이 나오는 뽑기 (다시 그려도 꽃과 조각이 같은 자리에 있게) */
function dice(seed: number) {
  let v = seed * 9301 + 49297;
  return () => {
    v = (v * 9301 + 49297) % 233280;
    return v / 233280;
  };
}

interface LayerProps {
  l: TowerLayout;
  place: TowerPlace;
  /** 지나가는 문의 수 (더미까지 이만큼 길다) */
  doors: number;
}

type Bind = (el: HTMLElement | null) => void;

/** 옆으로 밀리는 그림 한 겹 */
function Strip({ bind, w, h, children }: { bind: Bind; w: number; h: number; children: ReactNode }) {
  return (
    <div ref={bind} className="pointer-events-none absolute left-0 top-0" style={{ width: w, height: h, willChange: "transform" }}>
      <svg className="block overflow-visible" width={w} height={h} aria-hidden>
        {children}
      </svg>
    </div>
  );
}

/** 경치의 크기 (폰에서 나무 한 그루가 이만큼) */
const unit = (l: TowerLayout) => Math.max(46, Math.min(104, l.h * (l.wide ? 0.22 : 0.118)));

/* ---------- 하늘 ---------- */

export const Sky = memo(function Sky({ l, place }: { l: TowerLayout; place: TowerPlace }) {
  const { w, ground } = l;
  const g = unit(l);
  const cloud = (x: number, y: number, k: number, o: number) => (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={o}>
      <ellipse cx={0} cy={0} rx={46} ry={17} />
      <circle cx={-16} cy={-11} r={17} />
      <circle cx={12} cy={-17} r={22} />
      <circle cx={34} cy={-5} r={13} />
    </g>
  );
  const r = dice(7);
  const high = ground + UP;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP, background: LOOKS[place].sky }}>
      <svg className="absolute left-0 top-0 overflow-visible" width={w} height={high} aria-hidden>
        {place === "night" ? (
          <>
            {Array.from({ length: 26 }, (_, i) => {
              const k = 0.5 + r() * 0.9;
              return <circle key={i} cx={r() * w} cy={r() * high * 0.72} r={k * 2.2} fill="#fff6cf" opacity={0.45 + r() * 0.5} />;
            })}
            <g transform={`translate(${w * (l.wide ? 0.5 : 0.63)} ${UP + g * (l.wide ? 0.5 : 0.95)}) scale(${g / 100})`}>
              <circle r={62} fill="#ffe9a8" opacity={0.16} />
              <path d="M12 -38 A 39 39 0 1 0 36 22 A 31 31 0 0 1 12 -38 Z" fill="#ffe9a8" />
            </g>
          </>
        ) : (
          <>
            {place === "flower" || place === "beach" ? (
              <g transform={`translate(${w * 0.93} ${UP + g * 0.5})`}>
                <circle r={g * 0.95} fill="#fff6c4" opacity={0.5} />
                <circle r={g * 0.52} fill="#ffe27a" />
              </g>
            ) : null}
            {place === "leaf" ? <circle cx={w * 0.9} cy={UP + g * 0.8} r={g * 0.6} fill="#ffb45c" opacity={0.75} /> : null}
            {cloud(w * 0.16, UP + high * 0.24, g / 86, 0.85)}
            {cloud(w * 0.72, UP + high * 0.13, g / 104, 0.7)}
            {cloud(w * 0.5, UP + high * 0.4, g / 130, 0.6)}
          </>
        )}
        <Aloft place={place} x={w * (l.wide ? 0.34 : 0.3)} y={UP + ground * (l.wide ? 0.3 : 0.36)} k={g / 100} />
        {place === "snow"
          ? Array.from({ length: 30 }, (_, i) => <circle key={i} cx={r() * w} cy={r() * high} r={1.6 + r() * 2.4} fill="#fff" opacity={0.9} />)
          : null}
      </svg>
    </div>
  );
});

/** 하늘에 떠 있는 것 하나: 무지개 · 가오리연 · 갈매기 (눈 나라는 눈, 밤은 별과 달) */
function Aloft({ place, x, y, k }: { place: TowerPlace; x: number; y: number; k: number }) {
  if (place === "flower")
    return (
      <g transform={`translate(${x} ${y}) scale(${k * 1.25})`} fill="none" strokeWidth={9} opacity={0.5} strokeLinecap="round">
        {["#ff9bb0", "#ffc98a", "#fff0a0", "#a9e6b0", "#a7cdfb"].map((c, i) => (
          <path key={c} d={`M${-92 + i * 9} 40 A ${92 - i * 9} ${92 - i * 9} 0 0 1 ${92 - i * 9} 40`} stroke={c} />
        ))}
      </g>
    );
  if (place === "leaf")
    return (
      <g transform={`translate(${x} ${y}) rotate(14) scale(${k * 1.1})`}>
        <path d="M0 34 C 6 60 -16 78 -6 104 C 0 122 -20 134 -14 156" fill="none" stroke="#e2553d" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
        <path d="M0 -46 L34 0 L0 38 L-34 0 Z" fill="#ff8a5c" />
        <path d="M0 -46 V38 M-34 0 H34" stroke="#fff" strokeWidth={3.4} opacity={0.8} />
        <circle cx={-9} cy={-6} r={3.4} fill={INK} />
        <circle cx={9} cy={-6} r={3.4} fill={INK} />
        <path d="M-6 6 Q0 12 6 6" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      </g>
    );
  if (place === "beach")
    return (
      <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.95}>
        {[
          [0, 0, 1],
          [62, -30, 0.72],
          [-46, 34, 0.6],
        ].map(([dx, dy, z]) => (
          <path key={dx} d="M-26 -8 Q-13 -20 0 0 Q13 -20 26 -8" transform={`translate(${x + dx * k} ${y + dy * k}) scale(${k * z * 1.1})`} />
        ))}
      </g>
    );
  return null;
}

/* ---------- 먼 산 ---------- */

export const Far = memo(function Far({ l, place, doors, bind }: LayerProps & { bind: Bind }) {
  const g = unit(l);
  const W = l.w + doors * l.gap * DRIFT.far + 20;
  const y = l.ground;
  const look = LOOKS[place];
  const hills = (base: number, high: number, n: number, seed: number) => {
    const r = dice(seed);
    const step = W / n;
    let d = `M-20 ${y + 10} V${base}`;
    let x = -20;
    for (let i = 0; i < n; i++) {
      const next = (i + 1) * step + 10;
      const top = base - high * (0.55 + r() * 0.75);
      d += ` C ${x + step * 0.3} ${top} ${x + step * 0.7} ${top} ${next} ${base - high * 0.12 * r()}`;
      x = next;
    }
    return `${d} V${y + 10} Z`;
  };
  const wide = Math.max(2, Math.round(W / (g * 3.1)));
  let art: ReactNode;
  if (place === "snow") {
    const peak = (x: number, h: number, half: number) => (
      <g key={x}>
        <path d={`M${x - half} ${y} L${x - h * 0.05} ${y - h} Q${x} ${y - h * 1.04} ${x + h * 0.05} ${y - h} L${x + half} ${y} Z`} fill={look.far[1]} />
        <path
          d={`M${x - half * 0.36} ${y - h * 0.63} L${x - h * 0.05} ${y - h} Q${x} ${y - h * 1.04} ${x + h * 0.05} ${y - h} L${x + half * 0.36} ${y - h * 0.63} l${-half * 0.12} ${h * 0.07} l${-half * 0.12} ${-h * 0.06} l${-half * 0.12} ${h * 0.09} l${-half * 0.13} ${-h * 0.08} l${-half * 0.11} ${h * 0.05} Z`}
          fill="#fff"
        />
      </g>
    );
    art = (
      <>
        {Array.from({ length: wide + 1 }, (_, i) => peak((i + 0.35) * g * 3, g * (i % 2 ? 2 : 2.7), g * (i % 2 ? 1.6 : 2)))}
        <path d={hills(y - g * 0.55, g * 0.7, wide + 1, 5)} fill={look.far[0]} />
      </>
    );
  } else if (place === "beach") {
    const top = y - g * 1.45;
    art = (
      <>
        <rect x={-20} y={top} width={W + 40} height={g * 1.6} fill={look.far[0]} />
        <rect x={-20} y={top + g * 0.62} width={W + 40} height={g} fill={look.far[1]} />
        {Array.from({ length: Math.ceil(W / (g * 0.9)) }, (_, i) => (
          <path
            key={i}
            d={`M${i * g * 0.9 + (i % 3) * 9} ${top + g * (0.28 + (i % 3) * 0.3)} q ${g * 0.1} ${-g * 0.07} ${g * 0.2} 0 q ${g * 0.1} ${g * 0.07} ${g * 0.2} 0`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.75}
            strokeWidth={g * 0.035}
            strokeLinecap="round"
          />
        ))}
        {[0.24, 0.78].map((at, i) => (
          <g key={at} transform={`translate(${W * at} ${top + g * 0.06}) scale(${(g / 100) * (i ? 0.8 : 1)})`}>
            <path d="M-34 0 H34 L24 16 H-24 Z" fill="#ff8f7a" />
            <path d="M-3 -6 V-66 L-32 -6 Z" fill="#fff" />
            <path d="M4 -6 V-56 L28 -6 Z" fill="#ffe08a" />
          </g>
        ))}
      </>
    );
  } else {
    art = (
      <>
        <path d={hills(y - g * 1.0, g * 1.7, wide, 3)} fill={look.far[0]} />
        <path d={hills(y - g * 0.42, g * 1.05, wide + 1, 11)} fill={look.far[1]} />
      </>
    );
  }
  return (
    <Strip bind={bind} w={W} h={y + 10}>
      {art}
    </Strip>
  );
});

/* ---------- 나무와 등불 (길 바로 뒤) ---------- */

type Thing = (props: { x: number; y: number; k: number; i: number }) => ReactNode;

/** 뭉게뭉게한 나무 (꽃나무 · 단풍나무) */
const roundTree =
  (trunk: string, crowns: readonly (readonly [string, string])[]): Thing =>
  ({ x, y, k, i }) => {
    const [main, light] = crowns[i % crowns.length];
    return (
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M-8 2 C -5 -30 -7 -60 -4 -92 H5 C 7 -60 5 -30 9 2 Z" fill={trunk} />
        <g fill={main}>
          <circle cx={-28} cy={-92} r={27} />
          <circle cx={28} cy={-90} r={29} />
          <circle cx={0} cy={-122} r={36} />
          <circle cx={0} cy={-88} r={26} />
        </g>
        <g fill={light}>
          <circle cx={-12} cy={-134} r={17} />
          <circle cx={-34} cy={-100} r={11} />
          <circle cx={26} cy={-104} r={13} />
        </g>
      </g>
    );
  };

const fir: Thing = ({ x, y, k, i }) =>
  i % 3 === 2 ? (
    // 눈사람
    <g transform={`translate(${x} ${y}) scale(${k * 0.8})`}>
      <circle cx={0} cy={-26} r={30} fill="#fff" />
      <circle cx={0} cy={-72} r={22} fill="#fff" />
      <path d="M-20 -55 Q0 -44 20 -55 L19 -48 Q0 -37 -19 -48 Z" fill="#f28aa8" />
      <circle cx={-7} cy={-76} r={2.8} fill="#5b6b82" />
      <circle cx={8} cy={-76} r={2.8} fill="#5b6b82" />
      <path d="M0 -71 L15 -67 L0 -65 Z" fill="#ffa24a" />
      <path d="M-13 -92 H13 L10 -110 H-10 Z" fill="#7d8fb0" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-6} y={-24} width={12} height={26} fill="#b08a72" />
      {[0, 1, 2].map((j) => (
        <g key={j} transform={`translate(0 ${-20 - j * 34}) scale(${1 - j * 0.2})`}>
          <path d="M-46 4 Q-20 -14 0 -56 Q20 -14 46 4 Q0 14 -46 4 Z" fill="#8fc9c2" />
          <path d="M-24 -18 Q-10 -34 0 -56 Q10 -34 24 -18 Q14 -10 8 -20 Q0 -8 -8 -19 Q-14 -10 -24 -18 Z" fill="#fff" />
        </g>
      ))}
    </g>
  );

const shore: Thing = ({ x, y, k, i }) =>
  i % 2 ? (
    // 파라솔
    <g transform={`translate(${x} ${y}) scale(${k * 0.95}) rotate(7)`}>
      <rect x={-2.6} y={-104} width={5.2} height={106} fill="#fff" />
      <path d="M-56 -76 A 57 50 0 0 1 56 -76 Q46 -84 37 -76 Q28 -84 18.6 -76 Q9 -84 0 -76 Q-9 -84 -18.6 -76 Q-28 -84 -37 -76 Q-46 -84 -56 -76 Z" fill="#ff8f8f" />
      <path d="M-37 -76 Q-34 -110 0 -124 Q-14 -104 -18.6 -76 Q-28 -84 -37 -76 Z M0 -76 V-124 Q15 -104 18.6 -76 Q9 -84 0 -76 Z" fill="#fff" />
    </g>
  ) : (
    // 야자나무
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-8 2 C -2 -40 0 -80 16 -120 L26 -116 C 12 -78 10 -40 11 2 Z" fill="#cf9f68" />
      <g fill="#6cc785">
        <path d="M20 -118 C -4 -146 -38 -140 -50 -112 C -28 -124 -6 -122 20 -118 Z" />
        <path d="M20 -118 C 44 -146 78 -138 88 -108 C 66 -122 46 -122 20 -118 Z" />
        <path d="M20 -118 C 6 -100 -16 -92 -28 -70 C -4 -78 14 -92 20 -118 Z" />
        <path d="M20 -118 C 34 -100 58 -94 68 -70 C 44 -78 26 -92 20 -118 Z" />
        <path d="M20 -118 C 10 -140 18 -164 36 -170 C 34 -152 32 -134 20 -118 Z" fill="#83d79a" />
      </g>
      <circle cx={16} cy={-112} r={7} fill="#a9713d" />
      <circle cx={28} cy={-110} r={7} fill="#a9713d" />
    </g>
  );

const lantern: Thing = ({ x, y, k, i }) => {
  const c = ["#ffd166", "#ff9fbf", "#9fe0ff"][i % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 2 V-128 Q0 -146 18 -146 H26" fill="none" stroke="#8d7fd0" strokeWidth={6} strokeLinecap="round" />
      <circle cx={28} cy={-112} r={46} fill={c} opacity={0.2} />
      <path d="M28 -146 V-136" stroke="#8d7fd0" strokeWidth={4} />
      <rect x={18} y={-138} width={20} height={6} rx={3} fill="#8d7fd0" />
      <ellipse cx={28} cy={-112} rx={21} ry={21} fill={c} />
      <ellipse cx={28} cy={-112} rx={9} ry={21} fill="#fff" opacity={0.35} />
      <rect x={18} y={-92} width={20} height={6} rx={3} fill="#8d7fd0" />
    </g>
  );
};

const THINGS: Record<TowerPlace, Thing> = {
  flower: roundTree("#cda184", [
    ["#ffc3da", "#ffdeea"],
    ["#ffd3e2", "#ffeaf2"],
  ]),
  leaf: roundTree("#a97650", [
    ["#f3a355", "#f9c07f"],
    ["#e98249", "#f2a06f"],
    ["#f5c353", "#fadb8c"],
  ]),
  snow: fir,
  beach: shore,
  night: lantern,
};

export const Mid = memo(function Mid({ l, place, doors, bind }: LayerProps & { bind: Bind }) {
  const g = unit(l);
  const W = l.w + doors * l.gap * DRIFT.mid + 20;
  const y = l.ground - l.s * 0.16;
  const Thing = THINGS[place];
  const every = g * (place === "night" ? 2.9 : 2.35);
  const n = Math.ceil(W / every) + 1;
  const r = dice(place.length * 13 + 3);
  return (
    <Strip bind={bind} w={W} h={l.ground}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.05 + r() * 0.35) * every;
        return <Thing key={i} x={x} y={y + 4} k={(g / 100) * (0.85 + r() * 0.35)} i={i} />;
      })}
    </Strip>
  );
});

/* ---------- 길 ---------- */

/** 움직이지 않는 땅빛 (길은 어디나 같은 빛이라 무늬만 밀리면 된다) */
export const Ground = memo(function Ground({ l, place }: { l: TowerLayout; place: TowerPlace }) {
  const c = LOOKS[place].ground;
  const { w, h, ground: y, s } = l;
  return (
    <svg className="pointer-events-none absolute left-0 top-0" width={w} height={h} aria-hidden>
      <rect x={0} y={y - s * 0.2} width={w} height={h - y + s * 0.2} fill={c.back} />
      <rect x={0} y={y - s * 0.07} width={w} height={s * 0.16 + 5} fill={c.road} />
      <rect x={0} y={y + s * 0.09 + 5} width={w} height={h - y} fill={c.front} />
    </svg>
  );
});

export const Road = memo(function Road({ l, place, doors, bind }: LayerProps & { bind: Bind }) {
  const { ground: y, s, h } = l;
  const g = unit(l);
  const W = l.w + doors * l.gap + 20;
  const c = LOOKS[place].ground;
  const r = dice(place.length * 31 + 5);
  const step = g * 0.62;
  const front = y + s * 0.09 + 5;
  // 땅의 앞쪽 가장자리가 올록볼록하게
  let edge = `M0 ${front + 6} V${front}`;
  const bumps = Math.ceil(W / (g * 0.5));
  for (let i = 0; i < bumps; i++) edge += ` q ${g * 0.25} ${-g * (i % 2 ? 0.09 : 0.06)} ${g * 0.5} 0`;
  const petal = ["#fff", "#ffb3cf", "#fff3b8"];
  return (
    <Strip bind={bind} w={W} h={h}>
      <path d={`${edge} V${front + 6} Z`} fill={c.front} />
      {Array.from({ length: Math.ceil(W / step) }, (_, i) => {
        const x = (i + r() * 0.7) * step;
        const low = r();
        // 길 바로 앞 · 조금 더 앞쪽
        const at = front + g * (0.16 + 0.2 * low);
        const k = (g / 100) * (0.7 + 0.3 * low);
        switch (place) {
          case "flower":
            return i % 3 ? <Tuft key={i} x={x} y={at + 8} k={k * 1.1} color={c.tuft} /> : <Flower key={i} x={x} y={at} k={k * 1.35} color={petal[i % 2 ? 0 : (i / 3) % 3 | 0]} />;
          case "leaf":
            return i % 2 ? (
              <Leaf key={i} x={x} y={at} k={k * 0.95} turn={r() * 360} color={LOOKS.leaf.bits[i % 5]} />
            ) : (
              <Tuft key={i} x={x} y={at + 6} k={k} color={c.tuft} />
            );
          case "snow":
            return <ellipse key={i} cx={x} cy={at} rx={g * (0.14 + 0.16 * low)} ry={g * 0.035} fill={i % 2 ? c.tuft : "#fff"} opacity={0.75} />;
          case "beach":
            return i % 4 === 0 ? (
              <Shell key={i} x={x} y={at} k={k} color={i % 8 ? "#ffb3a7" : "#fff"} />
            ) : (
              <circle key={i} cx={x} cy={at + (low - 0.5) * 8} r={g * 0.022 + low * 1.6} fill={c.tuft} />
            );
          default:
            return i % 3 ? <Tuft key={i} x={x} y={at + 6} k={k} color={c.tuft} /> : <circle key={i} cx={x} cy={at} r={g * 0.045} fill="#ffe9a8" opacity={0.85} />;
        }
      })}
    </Strip>
  );
});

function Leaf({ x, y, k, turn, color }: { x: number; y: number; k: number; turn: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
      <path d="M0 -18 C 12 -10 12 6 0 17 C -12 6 -12 -10 0 -18 Z" fill={color} />
      <path d="M0 -11 V22" stroke="rgba(74,52,38,.35)" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

function Shell({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 14 L-19 -3 Q-17 -17 -8 -14 Q-4 -23 0 -21 Q4 -23 8 -14 Q17 -17 19 -3 Z" fill={color} />
      <path d="M0 12 L-9 -10 M0 12 V-16 M0 12 L9 -10" stroke="rgba(190,110,90,.55)" strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
}

/* ---------- 더미 (판의 끝. 친구들이 와르르 쏟아지는 곳) ---------- */

/** 더미의 반쪽: 뒤(친구들 뒤)와 앞(친구들 발을 가린다). 땅의 가운데가 원점이고 s 가 100 */
export const Pile = memo(function Pile({ place, s, half, front }: { place: TowerPlace; s: number; half: number; front: boolean }) {
  const wide = half / (PILE_HALF * s);
  return (
    <div className="absolute h-0 w-0" style={{ transform: `scale(${wide.toFixed(3)},${(1 + Math.max(0, wide - 1) * 0.3).toFixed(3)})` }}>
      <Heap place={place} s={s} front={front} />
    </div>
  );
});

function Heap({ place, s, front }: { place: TowerPlace; s: number; front: boolean }) {
  const look = LOOKS[place];
  const r = dice(front ? 17 : 29);
  if (place === "beach") {
    // 바람을 넣은 물놀이 통에 알록달록 공
    const ball = (x: number, y: number, i: number) => <circle key={i} cx={x} cy={y} r={15} fill={look.bits[i % 5]} {...thin} />;
    return (
      <Piece u={s} box={[-150, -110, 300, 130]}>
        {front ? (
          <>
            {Array.from({ length: 11 }, (_, i) => ball(-118 + i * 23.6, -28 - (i % 2) * 7, i))}
            <path d="M-146 -20 Q-146 -34 -132 -32 H132 Q146 -34 146 -20 L138 6 Q136 13 126 13 H-126 Q-136 13 -138 6 Z" fill="#5cc3ff" {...stroke} />
            <path d="M-128 -18 H-60 M-36 -18 H40" stroke="#fff" strokeOpacity={0.75} strokeWidth={7} strokeLinecap="round" />
            <path d="M-134 0 H134" stroke="#ffe27a" strokeWidth={7} strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M-134 -56 Q-138 -70 -122 -70 H122 Q138 -70 134 -56 L130 0 H-130 Z" fill="#3fa9ea" {...stroke} />
            {Array.from({ length: 10 }, (_, i) => ball(-106 + i * 23.6, -54 - (i % 3) * 6, i + 2))}
          </>
        )}
      </Piece>
    );
  }
  if (place === "night") {
    const pillow = (x: number, y: number, w: number, h: number, turn: number, i: number) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
        <path
          d={`M${-w / 2} ${-h * 0.42} Q0 ${-h * 0.62} ${w / 2} ${-h * 0.42} Q${w * 0.44} 0 ${w / 2} ${h * 0.42} Q0 ${h * 0.62} ${-w / 2} ${h * 0.42} Q${-w * 0.44} 0 ${-w / 2} ${-h * 0.42} Z`}
          fill={look.bits[i % 5]}
          {...stroke}
        />
        <path d={`M${-w * 0.3} ${-h * 0.2} Q0 ${-h * 0.34} ${w * 0.2} ${-h * 0.24}`} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
    return (
      <Piece u={s} box={[-150, -110, 300, 130]}>
        {front
          ? [pillow(-94, -10, 92, 46, -5, 0), pillow(94, -10, 92, 46, 6, 2), pillow(0, -6, 104, 48, 1, 1)]
          : [pillow(-58, -44, 104, 58, -9, 3), pillow(60, -46, 104, 58, 8, 4), pillow(0, -26, 150, 60, 0, 2)]}
      </Piece>
    );
  }
  const h = front ? 40 : 84;
  const half = front ? 146 : 128;
  const mound = `M${-half} 10 C ${-half * 0.98} ${-h * 0.5} ${-half * 0.55} ${-h} ${-half * 0.12} ${-h * 0.96} C ${half * 0.2} ${-h * 1.1} ${half * 0.92} ${-h * 0.72} ${half} 10 Z`;
  const base = place === "flower" ? "#ffb9d2" : place === "leaf" ? "#ef9a4d" : "#ffffff";
  return (
    <Piece u={s} box={[-150, -110, 300, 130]}>
      <path d={mound} fill={base} {...stroke} stroke={place === "snow" ? "#8fb4d8" : INK} />
      {place === "snow" ? (
        <path d={`M${-half * 0.8} 2 C ${-half * 0.5} ${-h * 0.3} ${half * 0.4} ${-h * 0.4} ${half * 0.85} 0 Z`} fill="#dcecfb" />
      ) : null}
      {Array.from({ length: front ? 26 : 22 }, (_, i) => {
        const at = r() * 2 - 1;
        const x = at * half * 0.88;
        const y = 4 - r() * h * 0.92 * Math.sqrt(Math.max(0.05, 1 - at * at));
        const color = look.bits[i % look.bits.length];
        if (place === "leaf") return <Leaf key={i} x={x} y={y} k={0.72} turn={r() * 360} color={color} />;
        if (place === "snow") return <circle key={i} cx={x} cy={y} r={3 + r() * 5} fill={i % 2 ? "#e4f1fd" : "#fff"} />;
        return <ellipse key={i} cx={x} cy={y} rx={9.5} ry={6.2} fill={color} transform={`rotate(${r() * 180} ${x} ${y})`} />;
      })}
    </Piece>
  );
}

/* ---------- 대들보 위의 장식 ---------- */

/** 대들보 장식 (대들보의 윗면 가운데가 원점, s 가 100) */
export const Crown = memo(function Crown({ place }: { place: TowerPlace }) {
  switch (place) {
    case "flower":
      return (
        <g>
          {[-78, -52, 52, 78].map((x, i) => (
            <Flower key={x} x={x} y={4 + (i % 2) * 3} k={1.55} color={i % 2 ? "#fff" : "#ffe08a"} />
          ))}
        </g>
      );
    case "leaf":
      return (
        <g>
          {[-80, -58, 58, 80].map((x, i) => (
            <Leaf key={x} x={x} y={2} k={0.95} turn={i * 70 - 60} color={LOOKS.leaf.bits[i]} />
          ))}
        </g>
      );
    case "snow":
      return (
        <Puffs
          at={[
            [-74, 2, 13],
            [-52, -3, 15],
            [-28, 0, 13],
            [28, 0, 13],
            [52, -3, 15],
            [74, 2, 13],
          ]}
          fill="#fff"
        />
      );
    case "beach":
      return (
        <g>
          <Shell x={-72} y={-2} k={0.95} color="#fff" />
          <Shell x={72} y={-2} k={0.95} color="#ffd0c4" />
          {[-46, 46].map((x) => (
            <path
              key={x}
              d="M0 -15 L4 -5 L15 -4 L6.5 3 L9.5 14 L0 8 L-9.5 14 L-6.5 3 L-15 -4 L-4 -5 Z"
              transform={`translate(${x} -2)`}
              fill="#ffd34d"
              {...thin}
            />
          ))}
        </g>
      );
    default:
      return (
        <g>
          {[-76, 76].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-4} r={24} fill="#fff3b0" opacity={0.35} />
              <path d="M0 -17 L5 -5.5 L17 -4.5 L7.5 3.5 L10.5 16 L0 9 L-10.5 16 L-7.5 3.5 L-17 -4.5 L-5 -5.5 Z" transform={`translate(${x} -4)`} fill="#ffe27a" {...thin} />
            </g>
          ))}
        </g>
      );
  }
});
