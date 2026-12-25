import { memo, type ReactNode } from "react";
import type { NestFamily } from "../lib/data";
import { BACK_ROW, type NestLayout, type Seat } from "../lib/nest";
import * as A from "./animals";
import type { CritterSpec } from "./Critter";
import * as FR from "./friends";
import { Glyph } from "./Glyph";
import { INK, LINE, shade, stroke } from "./palette";

/*
 * 살금살금 둥지의 다섯 집: 닭(헛간 앞) · 곰(가을 숲) · 고양이(거실) · 펭귄(눈 나라) · 토끼(봄 당근밭).
 * 하늘(벽)은 상단 바 뒤까지 채운다(UP). 뒤에 있는 것은 외곽선 없이 옅게, 만지는 것만 밤색 외곽선으로 그린다.
 */

/** 무대 위로 이만큼 더 그린다 (상단 바 뒤의 하늘) */
export const UP = 130;

export interface NestLook {
  /** 자고 있는 어른 · 아기 (null 이면 병아리 그림) */
  parent: CritterSpec;
  baby: CritterSpec | null;
  /** 어른에게 줄 선물 */
  gift: string;
  sky: string;
  /** 바닥 · 바닥의 앞쪽 */
  floor: readonly [string, string];
  /** 둥지: 앞면 · 결 · 밝은 결 · 안쪽 */
  nest: readonly [string, string, string, string];
  /** 이불의 두 색 */
  quilt: readonly [string, string];
}

/** 엄마 닭: 크게 나오므로 부리를 키우고, 날개는 몸과 같은 색 · 부리 밑의 볏은 두 갈래로 */
const HEN: CritterSpec = {
  ...A.CHICKEN,
  limbs: "#fffaf0",
  feet: "#ffb13b",
  beakScale: 1.35,
  marks: (
    <g fill="#f0473c" {...stroke}>
      <path d="M39 20 C36 9 45 6 47 15 C48 4 57 4 56 15 C60 7 68 12 62 22 Z" />
      <path d="M50 59 C44 57 41.5 68 46.6 69.4 C49 69.6 50 67 50 64.4 C50 67 51 69.6 53.4 69.4 C58.5 68 56 57 50 59 Z" strokeWidth={LINE * 0.8} />
    </g>
  ),
};
const PAPA_PENGUIN: CritterSpec = { ...FR.PENGUIN, beakScale: 1.3 };
/** 아기 펭귄은 회색 솜털 */
const BABY_PENGUIN: CritterSpec = { ...FR.PENGUIN, fur: "#a9b6cb" };
const BABY_BEAR: CritterSpec = { ...A.BEAR, fur: "#cf9860", light: "#f8dfb8", earInner: "#f8dfb8" };
const BABY_CAT: CritterSpec = { ...A.CAT, fur: "#fcc27c" };

export const LOOKS: Record<NestFamily, NestLook> = {
  hen: {
    parent: HEN,
    baby: null,
    gift: "🌷",
    sky: "linear-gradient(180deg,#a5ddff 0%,#d9f3ff 55%,#fdfbea 82%)",
    floor: ["#a8e08a", "#8fd274"],
    nest: ["#ecbe63", "#c58f38", "#f9dc92", "#b98435"],
    quilt: ["#ffb4c6", "#ff8fab"],
  },
  bear: {
    parent: A.BEAR,
    baby: BABY_BEAR,
    gift: "🍎",
    sky: "linear-gradient(180deg,#ffd49a 0%,#ffeac6 55%,#fff7e4 82%)",
    floor: ["#e3b866", "#d3a34f"],
    nest: ["#a8733f", "#7f5328", "#c98f55", "#6f4824"],
    quilt: ["#8fd0b0", "#5fb491"],
  },
  cat: {
    parent: A.CAT,
    baby: BABY_CAT,
    gift: "🌼",
    sky: "linear-gradient(180deg,#d3ecdf 0%,#e4f5ea 60%,#f1faf1 100%)",
    floor: ["#eec793", "#e2b377"],
    nest: ["#dda562", "#b27a3a", "#f3c98e", "#9a6930"],
    quilt: ["#a9c6ff", "#7ea6f4"],
  },
  penguin: {
    parent: PAPA_PENGUIN,
    baby: BABY_PENGUIN,
    gift: "🐟",
    sky: "linear-gradient(180deg,#a9ccf8 0%,#d6e8ff 55%,#f5faff 84%)",
    floor: ["#ffffff", "#e6f1fc"],
    nest: ["#d3e8fb", "#9cc4ea", "#ffffff", "#8bb4dc"],
    quilt: ["#ffcf7a", "#f7b144"],
  },
  rabbit: {
    parent: A.RABBIT,
    baby: A.RABBIT,
    gift: "🥕",
    sky: "linear-gradient(180deg,#ffc9dd 0%,#ffe3ec 52%,#fff6ee 82%)",
    floor: ["#b7dd86", "#a3cf6e"],
    nest: ["#8fca62", "#62a03f", "#bfe696", "#5d8a3b"],
    quilt: ["#c9b3ff", "#a58af2"],
  },
};

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 늘 같은 값이 나오는 뽑기 (다시 그려도 풀과 지푸라기가 같은 자리에 있게) */
function dice(seed: number) {
  let v = seed * 9301 + 49297;
  return () => {
    v = (v * 9301 + 49297) % 233280;
    return v / 233280;
  };
}

/** 경치의 크기 (나무 한 그루가 이만큼) */
const unit = (l: NestLayout) => Math.max(58, Math.min(150, l.h * (l.wide ? 0.32 : 0.17)));

/* ---------- 하늘(벽)과 바닥 ---------- */

export const Backdrop = memo(function Backdrop({ l, family }: { l: NestLayout; family: NestFamily }) {
  const look = LOOKS[family];
  const y = l.floor;
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP, background: look.sky }}>
        <svg className="absolute left-0 overflow-visible" style={{ top: UP }} width={l.w} height={l.h} aria-hidden>
          <Scenery l={l} family={family} />
          <rect x={-10} y={y} width={l.w + 20} height={l.h - y + 40} fill={look.floor[0]} />
          <FloorArt l={l} family={family} />
        </svg>
      </div>
    </>
  );
});

function Scenery({ l, family }: { l: NestLayout; family: NestFamily }) {
  const { w } = l;
  const y = l.floor;
  const g = unit(l);
  const k = g / 100;
  const hill = (base: number, high: number, color: string, seed: number) => {
    const r = dice(seed);
    const n = Math.max(3, Math.round(w / (g * 2.1)));
    const step = (w + 40) / n;
    let d = `M-20 ${y + 6} V${base}`;
    for (let i = 0; i < n; i++) {
      const x = -20 + i * step;
      const top = base - high * (0.6 + r() * 0.6);
      d += ` C ${x + step * 0.3} ${top} ${x + step * 0.7} ${top} ${x + step} ${base}`;
    }
    return <path d={`${d} V${y + 6} Z`} fill={color} />;
  };
  const cloud = (x: number, cy: number, z: number, o: number) => (
    <g transform={`translate(${x} ${cy}) scale(${z})`} fill="#fff" opacity={o}>
      <ellipse rx={46} ry={17} />
      <circle cx={-16} cy={-11} r={17} />
      <circle cx={12} cy={-17} r={22} />
      <circle cx={34} cy={-5} r={13} />
    </g>
  );
  if (family === "hen")
    return (
      <>
        <circle cx={w * 0.9} cy={y * 0.14} r={g * 0.5} fill="#fff3b8" opacity={0.6} />
        <circle cx={w * 0.9} cy={y * 0.14} r={g * 0.3} fill="#ffe07a" />
        {cloud(w * 0.24, y * 0.4, k * 0.95, 0.9)}
        {cloud(w * 0.74, y * 0.3, k * 0.7, 0.75)}
        {hill(y - g * 0.3, g * 0.75, "#cdeeb6", 3)}
        {/* 헛간 */}
        <g transform={`translate(${w * (l.wide ? 0.1 : 0.12)} ${y}) scale(${k * 1.5})`}>
          <path d="M-46 4 V-52 L0 -92 L46 -52 V4 Z" fill="#ee8274" />
          <path d="M-54 -46 L0 -96 L54 -46 L46 -40 L0 -80 L-46 -40 Z" fill="#c9564c" />
          <rect x={-18} y={-40} width={36} height={44} rx={3} fill="#fff1df" />
          <path d="M-18 -40 L18 4 M18 -40 L-18 4" stroke="#e2978a" strokeWidth={4} />
          <circle cx={0} cy={-60} r={8} fill="#fff1df" />
        </g>
        {/* 울타리 */}
        <g fill="#fffaf0" stroke="#dccfb8" strokeWidth={1.6}>
          {Array.from({ length: Math.ceil(w / (g * 0.34)) }, (_, i) => {
            const x = i * g * 0.34 + g * 0.06;
            return <path key={i} d={`M${x} ${y + 3} V${y - g * 0.36} l${g * 0.06} ${-g * 0.07} l${g * 0.06} ${g * 0.07} V${y + 3} Z`} />;
          })}
          <rect x={-10} y={y - g * 0.27} width={w + 20} height={g * 0.06} />
          <rect x={-10} y={y - g * 0.13} width={w + 20} height={g * 0.06} />
        </g>
      </>
    );
  if (family === "bear") {
    const tree = (x: number, z: number, main: string, light: string) => (
      <g key={x} transform={`translate(${x} ${y + 4}) scale(${k * z})`}>
        <path d="M-9 0 C-5 -34 -8 -70 -5 -104 H6 C9 -70 6 -34 11 0 Z" fill="#c69a6b" />
        <g fill={main}>
          <circle cx={-34} cy={-100} r={32} />
          <circle cx={34} cy={-98} r={34} />
          <circle cx={0} cy={-136} r={42} />
          <circle cx={0} cy={-94} r={30} />
        </g>
        <g fill={light}>
          <circle cx={-14} cy={-150} r={19} />
          <circle cx={-40} cy={-110} r={13} />
          <circle cx={32} cy={-112} r={15} />
        </g>
      </g>
    );
    const r = dice(9);
    return (
      <>
        <circle cx={w * 0.5} cy={y * 0.28} r={g * 0.72} fill="#ffcf85" opacity={0.7} />
        {hill(y - g * 0.34, g * 0.8, "#f8dca4", 5)}
        {tree(w * 0.06, 1.2, "#f5a65b", "#ffc889")}
        {tree(w * 0.95, 1.32, "#ee8b5b", "#ffb088")}
        {l.w > 620 ? [tree(w * 0.27, 0.8, "#f7c06a", "#ffdca0"), tree(w * 0.75, 0.86, "#f5a65b", "#ffc889")] : null}
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M0 0 C4 -7 12 -8 15 -5 C12 2 6 4 0 0 Z"
            fill={["#f28a4d", "#f7b34c", "#e46b4b"][i % 3]}
            opacity={0.85}
            transform={`translate(${r() * w} ${r() * y * 0.92}) rotate(${r() * 360}) scale(${k * 0.9})`}
          />
        ))}
      </>
    );
  }
  if (family === "cat") {
    const win = Math.min(g * 1.15, w * 0.24);
    // 가로 화면에서는 오른쪽이 선반이라, 창문을 어른과 선반 사이에 둔다
    const right = l.wide ? l.shelf.x - win * 0.72 : w - win * 0.72;
    return (
      <>
        {/* 벽지의 물방울무늬 */}
        <g fill="#c4e4d2">
          {Array.from({ length: Math.ceil(w / 46) * Math.ceil((y + UP) / 46) }, (_, i) => {
            const cols = Math.ceil(w / 46);
            const row = Math.floor(i / cols);
            return <circle key={i} cx={(i % cols) * 46 + (row % 2 ? 23 : 0)} cy={y - 34 - row * 46} r={3.4} />;
          })}
        </g>
        {/* 창문과 커튼 */}
        <g transform={`translate(${right} ${Math.max(win * 0.62, y * 0.36)})`}>
          <rect x={-win * 0.5} y={-win * 0.56} width={win} height={win * 1.12} rx={8} fill="#fff" />
          <rect x={-win * 0.42} y={-win * 0.48} width={win * 0.84} height={win * 0.96} rx={4} fill="#b4e3ff" />
          <circle cx={win * 0.18} cy={-win * 0.2} r={win * 0.13} fill="#ffe58f" />
          <path d={`M0 ${-win * 0.48} V${win * 0.48} M${-win * 0.42} 0 H${win * 0.42}`} stroke="#fff" strokeWidth={5} />
          <path d={`M${-win * 0.62} ${-win * 0.64} H${win * 0.62} L${win * 0.62} ${win * 0.5} C${win * 0.42} ${win * 0.3} ${win * 0.4} ${-win * 0.2} ${win * 0.16} ${-win * 0.5} H${-win * 0.16} C${-win * 0.4} ${-win * 0.2} ${-win * 0.42} ${win * 0.3} ${-win * 0.62} ${win * 0.5} Z`} fill="#ffb7a8" />
        </g>
        {/* 가족사진 */}
        <g transform={`translate(${l.wide ? l.yard[1].x + win * 0.5 : win * 0.62} ${l.wide ? y - win * 0.62 : Math.max(win * 0.9, y * 0.5)}) rotate(-4)`}>
          <rect x={-win * 0.4} y={-win * 0.34} width={win * 0.8} height={win * 0.68} rx={5} fill="#d9a05b" />
          <rect x={-win * 0.32} y={-win * 0.26} width={win * 0.64} height={win * 0.52} rx={3} fill="#fff8ea" />
          <path
            d={`M${-win * 0.02} ${win * 0.18} C${-win * 0.3} ${win * 0.02} ${-win * 0.18} ${-win * 0.2} ${-win * 0.02} ${-win * 0.08} C${win * 0.14} ${-win * 0.2} ${win * 0.26} ${win * 0.02} ${-win * 0.02} ${win * 0.18} Z`}
            fill="#ff9fb2"
          />
        </g>
        <rect x={-10} y={y - 12} width={w + 20} height={14} fill="#fff" />
      </>
    );
  }
  if (family === "penguin") {
    const r = dice(4);
    const peak = (x: number, h: number, half: number) => (
      <g key={x}>
        <path d={`M${x - half} ${y + 4} L${x} ${y - h} L${x + half} ${y + 4} Z`} fill="#bcd8f4" strokeLinejoin="round" />
        <path d={`M${x - half * 0.36} ${y - h * 0.64} L${x} ${y - h} L${x + half * 0.36} ${y - h * 0.64} l${-half * 0.13} ${h * 0.07} l${-half * 0.12} ${-h * 0.07} l${-half * 0.12} ${h * 0.09} l${-half * 0.13} ${-h * 0.08} l${-half * 0.11} ${h * 0.05} Z`} fill="#fff" />
      </g>
    );
    return (
      <>
        {peak(w * 0.14, g * 1.5, g * 1.1)}
        {peak(w * 0.8, g * 1.8, g * 1.3)}
        {l.w > 620 ? peak(w * 0.46, g * 1.3, g * 1.1) : null}
        {hill(y - g * 0.16, g * 0.4, "#e4f0fd", 8)}
        {/* 이글루 */}
        <g transform={`translate(${w * (l.wide ? 0.12 : 0.14)} ${y + 4}) scale(${k * 1.05})`}>
          <path d="M-58 0 C-58 -76 58 -76 58 0 Z" fill="#f4faff" />
          <path d="M-54 -20 H54 M-42 -40 H42 M-30 -20 V0 M30 -20 V0 M-14 -40 V-20 M22 -40 V-20 M2 -57 V-40" stroke="#c2dcf4" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M-20 0 C-20 -30 20 -30 20 0 Z" fill="#7fa9d6" />
        </g>
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={r() * w} cy={-UP + r() * (y + UP)} r={1.8 + r() * 2.6} fill="#fff" opacity={0.92} />
        ))}
      </>
    );
  }
  // 토끼: 벚꽃이 핀 봄 언덕
  const blossom = (x: number, z: number) => (
    <g key={x} transform={`translate(${x} ${y + 4}) scale(${k * z})`}>
      <path d="M-8 0 C-4 -34 -8 -62 -5 -92 H6 C8 -62 5 -34 9 0 Z" fill="#b98a72" />
      <g fill="#ffb3cd">
        <circle cx={-32} cy={-92} r={30} />
        <circle cx={32} cy={-90} r={32} />
        <circle cx={0} cy={-124} r={38} />
        <circle cx={0} cy={-86} r={28} />
      </g>
      <g fill="#ffd3e2">
        <circle cx={-12} cy={-138} r={18} />
        <circle cx={-38} cy={-100} r={12} />
        <circle cx={28} cy={-104} r={14} />
        <circle cx={6} cy={-98} r={11} />
      </g>
    </g>
  );
  const r = dice(6);
  return (
    <>
      {cloud(w * 0.7, y * 0.2, k * 0.8, 0.85)}
      {cloud(w * 0.22, y * 0.32, k * 0.62, 0.75)}
      {hill(y - g * 0.32, g * 0.8, "#dff0bd", 12)}
      {blossom(w * 0.07, 1.25)}
      {blossom(w * 0.95, 1.1)}
      {l.w > 620 ? blossom(w * 0.74, 0.74) : null}
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx={r() * w} cy={r() * y} rx={4.4 * k} ry={2.8 * k} fill="#ff9fc0" opacity={0.85} transform={`rotate(${r() * 90 - 45} ${w / 2} ${y / 2})`} />
      ))}
    </>
  );
}

/** 바닥의 무늬: 풀포기 · 낙엽 · 마룻널 · 눈 언덕 */
function FloorArt({ l, family }: { l: NestLayout; family: NestFamily }) {
  const { w, h } = l;
  const y = l.floor;
  const look = LOOKS[family];
  const r = dice(21);
  const deep = h - y;
  if (family === "cat")
    return (
      <g stroke={look.floor[1]} strokeWidth={3} strokeLinecap="round" fill="none">
        {Array.from({ length: Math.ceil(deep / 34) }, (_, i) => (
          <path key={i} d={`M-10 ${y + 22 + i * 34} H${w + 10}`} />
        ))}
        {Array.from({ length: Math.ceil(deep / 34) * 3 }, (_, i) => {
          const row = Math.floor(i / 3);
          const x = ((i % 3) + (row % 2 ? 0.25 : 0.7)) * (w / 3);
          return <path key={i} d={`M${x} ${y + 22 + (row - 1) * 34} v34`} />;
        })}
        <ellipse cx={l.cx} cy={l.rim + l.nest.h * 0.98} rx={l.nest.w * 0.62} ry={l.nest.h * 0.34} fill="#ffd9cf" stroke="#ffb7a8" strokeWidth={5} />
      </g>
    );
  const n = Math.round((w * deep) / 5200);
  return (
    <>
      <path d={`M-10 ${y + deep * 0.5} C ${w * 0.25} ${y + deep * 0.36} ${w * 0.7} ${y + deep * 0.62} ${w + 10} ${y + deep * 0.44} V${h + 40} H-10 Z`} fill={look.floor[1]} opacity={0.65} />
      {Array.from({ length: Math.min(46, n) }, (_, i) => {
        const x = r() * w;
        const at = y + 8 + r() * (deep - 10);
        if (family === "bear")
          return (
            <path
              key={i}
              d="M0 0 C4 -7 12 -8 15 -5 C12 2 6 4 0 0 Z"
              fill={["#ee8b4b", "#f4c05c", "#d9643f", "#c98a3a"][i % 4]}
              opacity={0.8}
              transform={`translate(${x} ${at}) rotate(${r() * 360}) scale(${0.8 + r() * 0.7})`}
            />
          );
        if (family === "penguin") return <path key={i} d={`M${x} ${at} q9 -6 18 0`} fill="none" stroke="#cfe2f5" strokeWidth={3} strokeLinecap="round" />;
        return (
          <path
            key={i}
            d="M-6 0 Q-6 -6 -9 -10 M0 0 Q0 -8 0 -13 M6 0 Q6 -6 9 -10"
            fill="none"
            stroke={shade(look.floor[1], -0.12)}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.75}
            transform={`translate(${x} ${at}) scale(${0.7 + r() * 0.5})`}
          />
        );
      })}
    </>
  );
}

/* ---------- 둥지 (원점은 앞 테두리의 가운데, px) ---------- */

function Px({ children }: { children: ReactNode }) {
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={1} height={1} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** 둥지의 안쪽: 머리들 뒤로 보이는 움푹한 곳 */
export const NestBack = memo(function NestBack({ l, family }: { l: NestLayout; family: NestFamily }) {
  const c = LOOKS[family].nest;
  const a = l.nest.w / 2;
  const top = -l.b * 0.52;
  return (
    <Px>
      <path d={`M${-a} 4 C${-a * 1.02} ${top} ${-a * 0.7} ${top * 1.12} 0 ${top * 1.12} C${a * 0.7} ${top * 1.12} ${a * 1.02} ${top} ${a} 4 Z`} fill={c[3]} {...stroke} strokeWidth={3} />
    </Px>
  );
});

/** 뒷줄과 앞줄 사이의 푹신한 깔개: 뒷줄의 발을 가린다 */
export const NestMound = memo(function NestMound({ l, family }: { l: NestLayout; family: NestFamily }) {
  const c = LOOKS[family].nest;
  const a = l.nest.w / 2 - 6;
  const top = -l.b * (BACK_ROW - 0.17);
  const r = dice(5);
  return (
    <Px>
      <path d={`M${-a} 10 C${-a} ${top * 0.7} ${-a * 0.72} ${top} 0 ${top} C${a * 0.72} ${top} ${a} ${top * 0.7} ${a} 10 Z`} fill={c[0]} />
      <g stroke={c[2]} strokeWidth={Math.max(2, l.b * 0.03)} strokeLinecap="round">
        {Array.from({ length: 16 }, (_, i) => {
          const x = -a * 0.86 + (i / 15) * a * 1.72;
          const y = top * (0.35 + r() * 0.5) * (1 - Math.pow(Math.abs(x) / a, 3) * 0.6);
          return <path key={i} d={`M${x} ${y} l${(r() - 0.5) * l.b * 0.24} ${-l.b * 0.08}`} />;
        })}
      </g>
    </Px>
  );
});

/** 둥지의 앞면. 머리들의 몸을 가린다 */
export const NestFront = memo(function NestFront({ l, family }: { l: NestLayout; family: NestFamily }) {
  const c = LOOKS[family].nest;
  const { w, h } = l.nest;
  const a = w / 2;
  const t = Math.max(2.4, l.b * 0.032);
  const line = { ...stroke, strokeWidth: Math.max(2.6, Math.min(4.4, l.b * 0.036)) };
  const r = dice(13);
  const bowl = `M${-a} 0 C${-a * 0.6} ${h * 0.2} ${a * 0.6} ${h * 0.2} ${a} 0 C${a * 1.01} ${h * 0.5} ${a * 0.9} ${h} ${a * 0.66} ${h} H${-a * 0.66} C${-a * 0.9} ${h} ${-a * 1.01} ${h * 0.5} ${-a} 0 Z`;
  /** 앞 테두리의 높이 (가운데가 조금 처졌다) */
  const rimY = (x: number) => h * 0.152 * (1 - Math.pow(x / a, 2));
  const count = Math.round(w / (l.b * 0.2));
  const bumps = Array.from({ length: count }, (_, i) => {
    const x = -a * 0.97 + ((i + 0.5) / count) * a * 1.94;
    return [x, rimY(x) + h * 0.1, l.b * (0.125 + ((i * 5) % 3) * 0.012)] as const;
  });
  let art: ReactNode;
  if (family === "hen")
    art = (
      <>
        <g strokeLinecap="round" fill="none" strokeWidth={t}>
          {Array.from({ length: 34 }, (_, i) => {
            const x = (r() - 0.5) * w * 0.86;
            const y = h * (0.3 + r() * 0.6);
            const d = (r() - 0.5) * 1.1;
            const n = l.b * (0.2 + r() * 0.2);
            return <path key={i} d={`M${x - n / 2} ${y - n * d * 0.5} L${x + n / 2} ${y + n * d * 0.5}`} stroke={i % 3 ? c[1] : c[2]} opacity={0.9} />;
          })}
        </g>
        {/* 삐죽 나온 지푸라기 */}
        <g strokeLinecap="round">
          {Array.from({ length: 13 }, (_, i) => {
            const x = -a * 0.96 + (i / 12) * a * 1.92 + (r() - 0.5) * 8;
            const n = l.b * (0.12 + r() * 0.12);
            const lean = (r() - 0.5) * 0.9 + (x / a) * 0.6;
            const y = rimY(x) + 3;
            return (
              <g key={i}>
                <path d={`M${x} ${y} l${n * lean} ${-n}`} stroke={INK} strokeWidth={t * 2.1} />
                <path d={`M${x} ${y} l${n * lean} ${-n}`} stroke={i % 2 ? c[2] : c[0]} strokeWidth={t} />
              </g>
            );
          })}
        </g>
      </>
    );
  else if (family === "bear")
    art = (
      <g>
        {Array.from({ length: Math.round(w / (l.b * 0.13)) }, (_, i, all = Math.round(w / (l.b * 0.13))) => {
          const at = (i + 0.5) / all;
          const x = -a * 0.95 + at * a * 1.9;
          const y = rimY(x) + (i % 3) * h * 0.24 + h * 0.08;
          return (
            <path
              key={i}
              d="M0 0 C6 -11 19 -13 25 -8 C20 3 9 7 0 0 Z M2 -0.6 L18 -6"
              fill={["#f08a45", "#f7c04f", "#dc6240", "#e9a03f"][i % 4]}
              stroke={INK}
              strokeWidth={1.6}
              strokeLinejoin="round"
              transform={`translate(${x} ${y}) rotate(${-30 + r() * 80}) scale(${(l.b / 100) * 1.15})`}
            />
          );
        })}
      </g>
    );
  else if (family === "cat")
    art = (
      <>
        {/* 바구니의 결 */}
        <g fill="none" stroke={c[1]} strokeWidth={t} strokeLinecap="round">
          {[0.46, 0.66, 0.84].map((v, j) => (
            <path key={v} d={`M${-a * (0.93 - j * 0.05)} ${h * (v - 0.08)} C${-a * 0.5} ${h * (v + 0.06)} ${a * 0.5} ${h * (v + 0.06)} ${a * (0.93 - j * 0.05)} ${h * (v - 0.08)}`} />
          ))}
          {Array.from({ length: 15 }, (_, i) => {
            const x = -a * 0.84 + (i / 14) * a * 1.68;
            return <path key={i} d={`M${x} ${h * 0.36} L${x * 0.88} ${h * 0.95}`} />;
          })}
        </g>
        {/* 방석 테두리 */}
        <path d={`M${-a * 0.99} ${h * 0.02} C${-a * 0.6} ${h * 0.24} ${a * 0.6} ${h * 0.24} ${a * 0.99} ${h * 0.02}`} fill="none" stroke={INK} strokeWidth={h * 0.3 + line.strokeWidth * 2} strokeLinecap="round" />
        <path d={`M${-a * 0.99} ${h * 0.02} C${-a * 0.6} ${h * 0.24} ${a * 0.6} ${h * 0.24} ${a * 0.99} ${h * 0.02}`} fill="none" stroke="#ff9d9d" strokeWidth={h * 0.3} strokeLinecap="round" />
        <path d={`M${-a * 0.92} ${h * 0.0} C${-a * 0.6} ${h * 0.17} ${a * 0.6} ${h * 0.17} ${a * 0.92} ${h * 0.0}`} fill="none" stroke="#ffc7c0" strokeWidth={h * 0.07} strokeLinecap="round" />
      </>
    );
  else if (family === "penguin")
    art = (
      <>
        <g fill="none" stroke={c[1]} strokeWidth={t} strokeLinecap="round">
          <path d={`M${-a * 0.95} ${h * 0.4} C${-a * 0.5} ${h * 0.54} ${a * 0.5} ${h * 0.54} ${a * 0.95} ${h * 0.4}`} />
          <path d={`M${-a * 0.86} ${h * 0.72} C${-a * 0.5} ${h * 0.8} ${a * 0.5} ${h * 0.8} ${a * 0.86} ${h * 0.72}`} />
          {[-0.7, -0.36, 0.36, 0.7].map((v) => (
            <path key={v} d={`M${a * v} ${h * 0.47} l${-a * v * 0.03} ${h * 0.28}`} />
          ))}
          {[-0.54, 0.54].map((v) => (
            <path key={v} d={`M${a * v} ${h * 0.78} l${-a * v * 0.03} ${h * 0.2} M${a * v * 1.6} ${h * 0.2} l${-a * v * 0.03} ${h * 0.22}`} />
          ))}
        </g>
        {/* 소복한 눈 */}
        <path
          d={`M${-a * 1.02} ${h * 0.12} C${-a * 1.04} ${-h * 0.16} ${-a * 0.8} ${-h * 0.1} ${-a * 0.74} ${h * 0.02} C${-a * 0.5} ${-h * 0.02} ${-a * 0.3} ${h * 0.02} ${-a * 0.2} ${h * 0.1} C${0} ${h * 0.02} ${a * 0.24} ${h * 0.04} ${a * 0.36} ${h * 0.08} C${a * 0.56} ${-h * 0.04} ${a * 0.72} ${-h * 0.04} ${a * 0.8} ${h * 0.0} C${a * 0.9} ${-h * 0.14} ${a * 1.04} ${-h * 0.08} ${a * 1.02} ${h * 0.12} C${a * 0.9} ${h * 0.3} ${a * 0.6} ${h * 0.34} ${a * 0.4} ${h * 0.34} C${a * 0.2} ${h * 0.42} ${-a * 0.2} ${h * 0.42} ${-a * 0.4} ${h * 0.34} C${-a * 0.6} ${h * 0.34} ${-a * 0.9} ${h * 0.3} ${-a * 1.02} ${h * 0.12} Z`}
          fill="#fff"
          {...line}
        />
      </>
    );
  else
    art = (
      <>
        <g strokeLinecap="round" fill="none" strokeWidth={t}>
          {Array.from({ length: 30 }, (_, i) => {
            const x = (r() - 0.5) * w * 0.84;
            const y = h * (0.4 + r() * 0.52);
            const n = l.b * (0.13 + r() * 0.1);
            return <path key={i} d={`M${x} ${y} q${(r() - 0.5) * n} ${-n * 0.6} ${(r() - 0.5) * n * 1.4} ${-n}`} stroke={i % 3 ? c[1] : c[2]} />;
          })}
        </g>
        {/* 테두리의 토끼풀 (동글동글한 덤불) */}
        {bumps.map(([x, y, n], i) => (
          <circle key={i} cx={x} cy={y} r={n} {...line} fill={c[0]} />
        ))}
        {bumps.map(([x, y, n], i) => (
          <circle key={i} cx={x} cy={y} r={n - line.strokeWidth * 0.5} fill={i % 2 ? "#a6da7a" : c[0]} />
        ))}
        {bumps.map(([x, y, n], i) => (
          <path key={i} d={`M${x - n * 0.5} ${y - n * 0.2} Q${x - n * 0.2} ${y - n * 0.62} ${x + n * 0.28} ${y - n * 0.52}`} fill="none" stroke={c[2]} strokeWidth={t} strokeLinecap="round" />
        ))}
        {[-0.78, -0.42, 0.46, 0.82].map((v, i) => (
          <g key={v} transform={`translate(${a * v} ${rimY(a * v) + h * 0.34}) scale(${l.b / 100})`}>
            {[0, 72, 144, 216, 288].map((d) => (
              <circle key={d} cx={Math.cos((d * Math.PI) / 180) * 7} cy={Math.sin((d * Math.PI) / 180) * 7} r={5.6} fill={i % 2 ? "#fff" : "#ffb0cf"} stroke={INK} strokeWidth={1.7} />
            ))}
            <circle r={5} fill="#ffd34f" stroke={INK} strokeWidth={1.5} />
          </g>
        ))}
      </>
    );
  return (
    <Px>
      <ellipse cx={0} cy={h * 0.98} rx={a * 0.86} ry={h * 0.12} fill="rgba(74,52,38,.16)" />
      <path d={bowl} fill={c[0]} {...line} />
      {art}
    </Px>
  );
});

/* ---------- 이불 (둥지 앞 테두리 위로 올라온다) ---------- */

export const Quilt = memo(function Quilt({ l, family }: { l: NestLayout; family: NestFamily }) {
  const [main, dark] = LOOKS[family].quilt;
  const w = l.nest.w * 0.98;
  const h = l.b * 1.62;
  const n = Math.max(5, Math.round(w / (l.b * 0.42)));
  const step = w / n;
  let top = `M0 ${h} V${step * 0.5}`;
  for (let i = 0; i < n; i++) top += ` Q${(i + 0.5) * step} ${-step * 0.42} ${(i + 1) * step} ${step * 0.5}`;
  const line = { ...stroke, strokeWidth: Math.max(2.6, l.b * 0.034) };
  const cell = l.b * 0.46;
  return (
    <svg className="block overflow-visible" width={w} height={h} aria-hidden focusable="false">
      <path d={`${top} V${h} Z`} fill={main} {...line} />
      {Array.from({ length: Math.ceil(w / cell) * 4 }, (_, i) => {
        const cols = Math.ceil(w / cell);
        const row = Math.floor(i / cols);
        const x = ((i % cols) + 0.5) * (w / cols);
        const y = step * 0.9 + (row + 0.35) * cell * 0.86;
        const k = l.b / 100;
        return (i + row) % 2 ? (
          <circle key={i} cx={x} cy={y} r={6.4 * k} fill="#fff" opacity={0.75} />
        ) : (
          <path key={i} d="M0 8 C-14 -2 -8 -13 0 -6 C8 -13 14 -2 0 8 Z" transform={`translate(${x} ${y}) scale(${k})`} fill={dark} />
        );
      })}
      <path d={`M3 ${step * 0.62} ${Array.from({ length: n }, (_, i) => `Q${(i + 0.5) * step} ${-step * 0.24} ${(i + 1) * step - (i === n - 1 ? 3 : 0)} ${step * 0.62}`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={Math.max(3, l.b * 0.05)} strokeLinecap="round" opacity={0.85} />
    </svg>
  );
});

/* ---------- 마당의 선물 (아기가 집어 간다) ---------- */

/** 꽃 · 사과 · 물고기 · 당근이 있던 자리. s 는 아기의 크기 */
export const Plant = memo(function Plant({ family, seat, taken, sway }: { family: NestFamily; seat: Seat; taken: boolean; sway: number }) {
  const s = seat.s * 0.62;
  const gift = LOOKS[family].gift;
  const sunk = family === "rabbit" ? 0.5 : family === "penguin" ? 0.16 : family === "cat" ? 0.12 : 0.05;
  return (
    <div className="absolute left-0 top-0" style={{ transform: `translate(${seat.x - seat.s * 0.6 - s / 2}px, ${seat.y - s}px)`, width: s, height: s }}>
      {family === "penguin" || family === "bear" ? <Ground family={family} s={s} /> : null}
      {/* 땅에 묻힌 만큼 아래를 자른다 */}
      <div className="absolute inset-x-[-20%] bottom-0 overflow-hidden" style={{ top: "-60%", visibility: taken ? "hidden" : undefined }}>
        <span key={sway} className={`absolute leading-none ${sway ? "nest-sway" : ""}`} style={{ left: "14%", fontSize: s * 0.87, top: s * (0.6 + sunk - (family === "cat" ? 0.34 : 0)) }}>
          <Glyph emoji={gift} mood="happy" />
        </span>
      </div>
      {family === "penguin" || family === "bear" ? null : <Ground family={family} s={s} />}
    </div>
  );
});

function Ground({ family, s }: { family: NestFamily; s: number }) {
  return (
    <svg viewBox="0 0 100 100" width={s} height={s} className="absolute left-0 top-0 overflow-visible" aria-hidden focusable="false">
      {family === "penguin" ? (
        <g>
          <ellipse cx="50" cy="90" rx="50" ry="14" fill="#fff" stroke="#bcd6ef" strokeWidth={4} />
          <ellipse cx="50" cy="90" rx="38" ry="9.5" fill="#4d8fd0" />
        </g>
      ) : family === "cat" ? (
        <g>
          <path d="M22 66 H78 L70 98 H30 Z" fill="#e58a5b" {...stroke} />
          <rect x="17" y="58" width="66" height="14" rx="5" fill="#f3a173" {...stroke} />
        </g>
      ) : family === "rabbit" ? (
        <path d="M4 100 C6 82 26 76 50 76 C74 76 94 82 96 100 Z" fill="#b07c4c" {...stroke} />
      ) : family === "bear" ? (
        <g fill="#e08a45" {...thin}>
          <ellipse cx="26" cy="94" rx="22" ry="8" />
          <ellipse cx="74" cy="94" rx="22" ry="8" fill="#d2693f" />
          <ellipse cx="50" cy="97" rx="26" ry="8" fill="#f3b54e" />
        </g>
      ) : (
        <path d="M18 100 Q16 86 8 80 M34 100 Q34 86 28 76 M66 100 Q66 86 72 76 M82 100 Q84 86 92 80" fill="none" stroke="#5fae48" strokeWidth={6} strokeLinecap="round" />
      )}
    </svg>
  );
}

/* ---------- 장난감 선반 ---------- */

export const Shelf = memo(function Shelf({ l, family }: { l: NestLayout; family: NestFamily }) {
  const { x, y, w, h, cols } = l.shelf;
  const rows = l.cubby.length / cols;
  const [wood, inner, edge] = family === "penguin" ? ["#bfe0fb", "#8fbfe8", "#e9f6ff"] : ["#f1c583", "#cf9650", "#ffe2b3"];
  const cw = (w - 10) / cols;
  const ch = (h - 10) / rows;
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={1} height={1} aria-hidden focusable="false">
      <g transform={`translate(${x} ${y})`}>
        <rect x={3} y={h - 6} width={w - 6} height={12} rx={6} fill="rgba(74,52,38,.18)" />
        <rect width={w} height={h} rx={16} fill={wood} {...stroke} strokeWidth={3.4} />
        <path d={`M14 5.4 H${w - 14}`} stroke={edge} strokeWidth={3.4} strokeLinecap="round" />
        {l.cubby.map((_, i) => {
          const cx = 5 + (i % cols) * cw;
          const cy = 5 + Math.floor(i / cols) * ch;
          return (
            <g key={i}>
              <rect x={cx + 3} y={cy + 4} width={cw - 6} height={ch - 8} rx={11} fill={inner} />
              <rect x={cx + 3} y={cy + ch - 4 - ch * 0.09} width={cw - 6} height={ch * 0.09} rx={4} fill={shade(inner, -0.14)} />
            </g>
          );
        })}
      </g>
    </svg>
  );
});
