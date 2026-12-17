import type { ReactNode } from "react";
import { NUM_COLORS } from "../lib/data";
import { Svg, Tube } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 숨은 숫자 찾기의 그림.
 * 물건마다 "숫자가 서는 자리"가 하나씩 있다 (케이크의 초 · 울타리의 말뚝 · 젓가락 한 짝 …).
 * 숫자가 없으면 그 자리에 원래 물건을 그리고, 숫자가 있으면 숫자가 그 물건 대신 서 있다.
 * 숫자 모양은 그대로 둔다 (뒤집거나 눕히지 않는다. 6 과 9, 2 와 5 가 헷갈리지 않게).
 * 모든 그림은 viewBox 120×120.
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };
const hair = { ...stroke, strokeWidth: LINE * 0.6 };

/** 하늘에 떠 있는 것 · 땅에 서 있는 키 큰 것 · 풀밭에 놓인 것 */
export type HostZone = "sky" | "stand" | "ground";

/** 지금 그리는 숫자가 차지하는 자리 (viewBox 좌표) */
export interface NumBox {
  /** 가운데 x */
  cx: number;
  /** 글자 밑줄 y · 글자 꼭대기 y */
  base: number;
  top: number;
  /** 글자 폭 · 글자 크기 */
  w: number;
  size: number;
}

export interface HostSpec {
  id: string;
  /** 부모님 설명 · 접근성 이름에 쓰는 물건 이름 */
  name: string;
  zone: HostZone;
  /**
   * 숫자가 서는 자리: 가운데 x, 한 자리 수의 글자 밑줄 y, 한 자리 수의 글자 크기.
   * 두 자리 수는 글자를 줄이는데, 그때 어디를 맞출지 (base: 바닥에 서 있다, top: 위에 매달려 있다, mid: 떠 있다)
   */
  num: { x: number; y: number; size: number; hang?: "base" | "top" | "mid" };
  /** 물건 색으로 숨을 때의 숫자 색 · 테두리 색 */
  fill: string;
  line?: string;
  /** 숫자 뒤에 그리는 것. box 가 있으면 숫자가 서 있다 (그 자리의 원래 물건은 그리지 않는다) */
  back: (box: NumBox | null) => ReactNode;
  /** 숫자 앞에 그리는 것 (촛불 · 빨래집게 · 물결처럼 숫자에 붙는 것) */
  front?: (box: NumBox | null) => ReactNode;
  /** 살짝 가리는 것 (풀 · 구름 · 잎). 없으면 이 물건에서는 가리지 않는다 */
  cover?: (box: NumBox) => ReactNode;
}

/** Jua 숫자의 높이 · 폭 (글자 크기에 대한 비율) */
const CAP = 0.73;
const DIGIT_W = 0.58;
/** 두 자리 수는 이만큼 줄여서 같은 자리에 들어가게 한다 */
const TWO_DIGIT = 0.74;

export function numBox(host: HostSpec, n: number): NumBox {
  const { x, y, size: full, hang = "base" } = host.num;
  const two = n >= 10;
  const size = two ? full * TWO_DIGIT : full;
  const cap = size * CAP;
  const fullCap = full * CAP;
  const base = hang === "top" ? y - fullCap + cap : hang === "mid" ? y - (fullCap - cap) / 2 : y;
  return { cx: x, base, top: base - cap, w: size * DIGIT_W * (two ? 1.72 : 1), size };
}

/** 숫자 글자. pop: 눈에 띄는 색에 흰 테두리 (쉬운 단계 · 찾은 뒤), 아니면 물건 색 */
function Numeral({ n, box, pop, fill, line }: { n: number; box: NumBox; pop: boolean; fill: string; line: string }) {
  const common = {
    x: box.cx,
    y: box.base,
    fontSize: box.size,
    textAnchor: "middle" as const,
    fontFamily: "inherit",
    strokeLinejoin: "round" as const,
  };
  if (pop) {
    return (
      <g>
        <text {...common} fill="none" stroke="rgba(74,52,38,0.3)" strokeWidth={12}>
          {n}
        </text>
        <text {...common} fill={NUM_COLORS[(n - 1) % NUM_COLORS.length]} stroke="#fff" strokeWidth={8} paintOrder="stroke">
          {n}
        </text>
      </g>
    );
  }
  return (
    <text {...common} fill={fill} stroke={line} strokeWidth={LINE * 2} paintOrder="stroke">
      {n}
    </text>
  );
}

/* ---------- 살짝 가리는 것 ---------- */

/** 풀 한 포기: 숫자 발치를 가린다 */
function Tuft({ x, y, w = 40, h = 16 }: { x: number; y: number; w?: number; h?: number }) {
  const l = x - w / 2;
  const u = w / 8;
  const d = `M${l} ${y + 2} L${l + u * 0.6} ${y - h * 0.7} L${l + u * 1.6} ${y - h * 0.2} L${l + u * 2.6} ${y - h} L${l + u * 3.6} ${y - h * 0.3} L${l + u * 4.6} ${y - h * 0.9} L${l + u * 5.6} ${y - h * 0.25} L${l + u * 6.8} ${y - h * 0.75} L${l + u * 8} ${y + 2} Z`;
  return <path d={d} fill="#4fb85a" {...thin} />;
}

/** 작은 구름 조각 */
function Puff({ x, y, s = 1, fill = "#ffffff", line = "#9fc3e3" }: { x: number; y: number; s?: number; fill?: string; line?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-22 8 C -32 8 -32 -6 -22 -7 C -22 -18 -8 -20 -3 -12 C 2 -22 20 -18 18 -6 C 28 -6 28 8 18 8 Z"
      fill={fill}
      stroke={line}
      strokeWidth={LINE * 0.8}
      strokeLinejoin="round"
    />
  );
}

/** 잎 두 장 */
function Leaves({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 4 C -16 2 -24 -8 -24 -16 C -12 -18 -2 -10 0 4 Z" fill="#5cc26a" {...thin} />
      <path d="M0 4 C 4 -10 14 -18 26 -16 C 26 -6 16 4 0 4 Z" fill="#74d07f" {...thin} />
    </g>
  );
}

/* ---------- 물건들 ---------- */

const CLOUD_D =
  "M24 88 C 6 88 4 62 22 58 C 20 38 44 28 56 40 C 62 20 94 22 96 46 C 116 46 118 76 100 88 Z";

const WOOD = "#e0a45c";
const WOOD_DARK = "#b77b3f";

function Post({ x, top = 46, w = 18 }: { x: number; top?: number; w?: number }) {
  return (
    <path
      d={`M${x - w / 2} 114 V${top + 10} L${x} ${top} L${x + w / 2} ${top + 10} V114 Z`}
      fill={WOOD}
      {...stroke}
    />
  );
}

function Apple({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#ff5a5a" {...thin} />
      <path d={`M${x} ${y - r} q 1 -4 5 -5`} fill="none" {...hair} />
    </g>
  );
}

function BalloonShape({ x, y, rx, ry, fill }: { x: number; y: number; rx: number; ry: number; fill: string }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} {...stroke} />
      <path d={`M${x - 4} ${y + ry + 5} L${x} ${y + ry} L${x + 4} ${y + ry + 5} Z`} fill={fill} {...thin} />
      <ellipse cx={x - rx * 0.4} cy={y - ry * 0.4} rx={rx * 0.18} ry={ry * 0.28} fill="rgba(255,255,255,0.6)" />
    </g>
  );
}

function Flower({ x, y, r = 8, petal, stemTo = 114 }: { x: number; y: number; r?: number; petal: string; stemTo?: number }) {
  return (
    <g>
      <path d={`M${x} ${y} V${stemTo}`} stroke="#3f9d4c" strokeWidth={4} strokeLinecap="round" />
      <path d={`M${x} ${stemTo - 14} q -12 -2 -14 -12 q 12 0 14 12 Z`} fill="#5cc26a" {...hair} />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          cx={x + r * 1.05 * Math.cos(((a - 90) * Math.PI) / 180)}
          cy={y + r * 1.05 * Math.sin(((a - 90) * Math.PI) / 180)}
          r={r * 0.78}
          fill={petal}
          {...hair}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.62} fill="#ffd23f" {...hair} />
    </g>
  );
}

function SmallMushroom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7 -14 C -8 -4 -7 0 -5 2 L5 2 C 7 0 8 -4 7 -14 Z" fill="#fff4e3" {...thin} />
      <path d="M-20 -14 C -20 -32 -8 -38 0 -38 C 8 -38 20 -32 20 -14 Z" fill="#ff4d4d" {...thin} />
      <circle cx="-8" cy="-24" r="3" fill="#fff" />
      <circle cx="6" cy="-28" r="2.6" fill="#fff" />
      <circle cx="11" cy="-19" r="2.4" fill="#fff" />
    </g>
  );
}

/** 촛불 */
function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g className="twinkle" style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}>
      <path d={`M${x} ${y - 15} C ${x + 8} ${y - 6} ${x + 7} ${y} ${x} ${y} C ${x - 7} ${y} ${x - 8} ${y - 6} ${x} ${y - 15} Z`} fill="#ff9d3c" {...hair} />
      <path d={`M${x} ${y - 8} C ${x + 3.5} ${y - 4} ${x + 3} ${y - 1.5} ${x} ${y - 1.5} C ${x - 3} ${y - 1.5} ${x - 3.5} ${y - 4} ${x} ${y - 8} Z`} fill="#ffe27a" />
    </g>
  );
}

export const HOSTS: HostSpec[] = [
  /* ----- 하늘 ----- */
  {
    id: "cloud",
    name: "구름",
    zone: "sky",
    num: { x: 60, y: 86, size: 74, hang: "mid" },
    fill: "#ffffff",
    line: "#8fb5d9",
    back: (box) =>
      box ? (
        <>
          <Puff x={22} y={84} s={0.8} />
          <Puff x={100} y={40} s={0.7} />
        </>
      ) : (
        <path d={CLOUD_D} fill="#ffffff" stroke="#8fb5d9" strokeWidth={LINE} strokeLinejoin="round" />
      ),
    cover: (b) => <Puff x={b.cx + b.w * 0.2} y={b.base + 5} s={0.66} />,
  },
  {
    id: "balloons",
    name: "풍선",
    zone: "sky",
    num: { x: 76, y: 72, size: 70, hang: "mid" },
    fill: "#ff7a95",
    back: (box) =>
      box ? (
        <>
          <path d="M26 66 C 22 84 40 96 48 114" fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinecap="round" />
          <path d={`M${box.cx} ${box.base + 2} C ${box.cx + 6} ${box.base + 18} 54 100 48 114`} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinecap="round" />
          <BalloonShape x={26} y={38} rx={19} ry={23} fill="#6cc5ff" />
        </>
      ) : (
        <>
          <path d="M34 70 C 30 88 50 96 56 114" fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M82 66 C 86 86 62 98 56 114" fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinecap="round" />
          <BalloonShape x={34} y={40} rx={21} ry={25} fill="#6cc5ff" />
          <BalloonShape x={82} y={36} rx={21} ry={25} fill="#ff7a95" />
        </>
      ),
    cover: (b) => <Puff x={b.cx - b.w * 0.15} y={b.base + 5} s={0.64} />,
  },
  {
    id: "kite",
    name: "연",
    zone: "sky",
    num: { x: 56, y: 70, size: 72, hang: "mid" },
    fill: "#ffc93c",
    back: (box) => {
      const tailFrom = box ? `M${box.cx} ${box.base + 2}` : "M56 80";
      return (
        <>
          <path d={`${tailFrom} C 70 90 60 100 78 106 S 96 112 104 104`} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M70 92 l8 -5 l0 10 Z M70 92 l-8 -5 l0 10 Z" fill="#ff7a95" {...hair} />
          <path d="M92 108 l8 -5 l0 10 Z M92 108 l-8 -5 l0 10 Z" fill="#6cc5ff" {...hair} />
          {box ? null : (
            <>
              <path d="M56 6 L90 42 L56 80 L22 42 Z" fill="#ffc93c" {...stroke} />
              <path d="M56 6 L90 42 L56 42 Z" fill="#ff8a5c" {...thin} />
              <path d="M56 80 L22 42 L56 42 Z" fill="#ff8a5c" {...thin} />
            </>
          )}
        </>
      );
    },
    cover: (b) => <Puff x={b.cx + b.w * 0.2} y={b.base + 5} s={0.64} />,
  },

  /* ----- 서 있는 것 ----- */
  {
    id: "tree",
    name: "사과나무",
    zone: "stand",
    num: { x: 60, y: 68, size: 56, hang: "mid" },
    fill: "#ff5a5a",
    back: (box) => (
      <>
        <path d="M52 76 L49 114 L71 114 L68 76 Z" fill="#a0703e" {...stroke} />
        <path
          d="M60 4 C 80 4 88 18 86 28 C 106 30 112 56 96 66 C 98 82 78 90 68 80 C 60 90 40 88 38 78 C 18 78 10 54 26 46 C 20 26 38 8 60 4 Z"
          fill="#5cc26a"
          {...stroke}
        />
        {box ? (
          <>
            <Apple x={30} y={56} r={6} />
            <Apple x={92} y={50} r={6} />
          </>
        ) : (
          <>
            <Apple x={40} y={52} />
            <Apple x={74} y={32} />
            <Apple x={86} y={58} />
            <Apple x={58} y={68} />
          </>
        )}
      </>
    ),
    front: (box) =>
      box ? <path d={`M${box.cx} ${box.top - 1} q 1 -6 8 -8`} fill="none" {...thin} /> : null,
    cover: (b) => <Leaves x={b.cx - b.w * 0.1} y={b.base + 6} s={0.56} />,
  },
  {
    id: "fence",
    name: "울타리",
    zone: "stand",
    num: { x: 60, y: 114, size: 94 },
    fill: WOOD,
    back: (box) => (
      <>
        <rect x="6" y="64" width="108" height="9" rx="4.5" fill={WOOD_DARK} {...thin} />
        <rect x="6" y="92" width="108" height="9" rx="4.5" fill={WOOD_DARK} {...thin} />
        {box ? (
          <>
            <Post x={16} w={16} />
            <Post x={104} w={16} />
          </>
        ) : (
          <>
            <Post x={18} />
            <Post x={46} />
            <Post x={74} />
            <Post x={102} />
          </>
        )}
      </>
    ),
    cover: (b) => <Tuft x={b.cx} y={114} w={Math.max(38, b.w + 8)} h={15} />,
  },
  {
    id: "laundry",
    name: "빨랫줄",
    zone: "stand",
    num: { x: 62, y: 96, size: 74, hang: "top" },
    fill: "#8fd3ff",
    back: (box) => (
      <>
        <Tube d="M10 36 V114" color={WOOD_DARK} w={5} />
        <Tube d="M110 36 V114" color={WOOD_DARK} w={5} />
        <path d="M10 38 Q 60 50 110 38" fill="none" stroke="#7c6a5c" strokeWidth={2.4} strokeLinecap="round" />
        {box ? (
          <>
            {/* 양말 */}
            <path d="M92 44 h10 v18 q 8 2 8 9 q 0 6 -8 6 h-6 q -4 0 -4 -6 Z" fill="#ff9dbb" {...thin} />
          </>
        ) : (
          <>
            {/* 윗옷 */}
            <path d="M40 46 l10 -3 q 6 6 12 0 l10 3 l8 12 l-9 6 l-3 -5 v28 h-24 v-28 l-3 5 l-9 -6 Z" fill="#8fd3ff" {...thin} />
            <path d="M92 44 h10 v18 q 8 2 8 9 q 0 6 -8 6 h-6 q -4 0 -4 -6 Z" fill="#ff9dbb" {...thin} />
            <rect x="18" y="42" width="16" height="26" rx="2" fill="#ffe27a" {...thin} />
          </>
        )}
        {box ? <rect x="18" y="42" width="15" height="24" rx="2" fill="#ffe27a" {...thin} /> : null}
      </>
    ),
    front: (box) =>
      box ? (
        <>
          <rect x={box.cx - box.w * 0.22 - 2.5} y={box.top - 7} width="5" height="11" rx="1.5" fill="#ffb86b" {...hair} />
          {box.w > 50 ? (
            <rect x={box.cx + box.w * 0.22 - 2.5} y={box.top - 7} width="5" height="11" rx="1.5" fill="#ffb86b" {...hair} />
          ) : null}
        </>
      ) : null,
  },
  {
    id: "house",
    name: "집",
    zone: "stand",
    num: { x: 46, y: 113, size: 58 },
    fill: "#b0713c",
    back: (box) => (
      <>
        <rect x="18" y="52" width="84" height="62" fill="#fff1d6" {...stroke} />
        <path d="M8 56 L60 12 L112 56 Z" fill="#ef6a5a" {...stroke} />
        <rect x="80" y="20" width="12" height="20" fill="#d9534a" {...thin} />
        <circle cx="82" cy="80" r="11" fill="#bfe6ff" {...thin} />
        <path d="M82 69 V91 M71 80 H93" stroke={INK} strokeWidth={LINE * 0.6} />
        {box ? null : (
          <>
            <rect x="34" y="74" width="24" height="40" rx="3" fill="#b0713c" {...thin} />
            <circle cx="53" cy="95" r="2" fill="#ffd23f" />
          </>
        )}
      </>
    ),
    cover: (b) => <Tuft x={b.cx - 2} y={114} w={Math.max(34, b.w + 6)} h={11} />,
  },

  /* ----- 풀밭에 놓인 것 ----- */
  {
    id: "cake",
    name: "케이크",
    zone: "ground",
    num: { x: 60, y: 66, size: 60 },
    fill: "#8fd3ff",
    back: (box) => (
      <>
        <ellipse cx="60" cy="108" rx="52" ry="9" fill="#f1ede8" {...thin} />
        <rect x="18" y="64" width="84" height="42" rx="10" fill="#ffc2dc" {...stroke} />
        <path
          d="M18 76 v-4 q 0 -8 10 -8 h64 q 10 0 10 8 v4 q -7 10 -14 0 q -7 10 -14 0 q -7 10 -14 0 q -7 10 -14 0 q -7 10 -14 0 q -7 10 -14 0 Z"
          fill="#ffffff"
          {...thin}
        />
        <circle cx="30" cy="62" r="6" fill="#ff5a5a" {...hair} />
        <circle cx="90" cy="62" r="6" fill="#ff5a5a" {...hair} />
        {box ? null : (
          <>
            <rect x="55.5" y="34" width="9" height="30" rx="3" fill="#8fd3ff" {...thin} />
            <path d="M56 44 l8 -4 M56 54 l8 -4" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
          </>
        )}
      </>
    ),
    front: (box) => <Flame x={box ? box.cx : 60} y={box ? box.top - 3 : 32} />,
    cover: (b) => <Puff x={b.cx + 2} y={b.base + 3} s={0.52} line="#e6b8cf" />,
  },
  {
    id: "chopsticks",
    name: "젓가락",
    zone: "ground",
    num: { x: 92, y: 114, size: 86 },
    fill: WOOD_DARK,
    back: (box) => (
      <>
        <path d="M4 78 h48 q 0 34 -24 34 q -24 0 -24 -34 Z" fill="#ffffff" {...stroke} />
        <ellipse cx="28" cy="78" rx="24" ry="7" fill="#ffe08a" {...thin} />
        <path d="M14 78 q 5 -5 10 0 q 5 -5 10 0 q 5 -5 8 0" fill="none" stroke="#f0a02c" strokeWidth={2.2} strokeLinecap="round" />
        <rect x={box ? 58 : 72} y="48" width="7" height="66" rx="3.5" fill={WOOD_DARK} {...thin} />
        {box ? null : <rect x="90" y="48" width="7" height="66" rx="3.5" fill={WOOD_DARK} {...thin} />}
      </>
    ),
    cover: (b) => <Tuft x={b.cx} y={115} w={Math.max(36, b.w + 6)} h={14} />,
  },
  {
    id: "flowers",
    name: "꽃",
    zone: "ground",
    num: { x: 60, y: 76, size: 64 },
    fill: "#ff8fc8",
    back: (box) => (
      <>
        <Flower x={22} y={66} petal="#ffb347" />
        <Flower x={98} y={70} petal="#b79bff" />
        {box ? (
          <>
            <path d={`M${box.cx} ${box.base} V114`} stroke="#3f9d4c" strokeWidth={4.5} strokeLinecap="round" />
            <path d={`M${box.cx} 102 q -14 -2 -16 -13 q 13 0 16 13 Z`} fill="#5cc26a" {...hair} />
            <path d={`M${box.cx} 106 q 14 -2 16 -13 q -13 0 -16 13 Z`} fill="#74d07f" {...hair} />
          </>
        ) : (
          <Flower x={60} y={48} r={12} petal="#ff8fc8" />
        )}
      </>
    ),
    cover: (b) => <Leaves x={b.cx + b.w * 0.05} y={b.base + 6} s={0.68} />,
  },
  {
    id: "pond",
    name: "연못",
    zone: "ground",
    num: { x: 62, y: 94, size: 70 },
    fill: "#ffd23f",
    back: (box) => (
      <>
        <ellipse cx="60" cy="92" rx="56" ry="24" fill="#8fd9ff" stroke="#4aa8d8" strokeWidth={LINE} />
        <ellipse cx="22" cy="98" rx="10" ry="5" fill="#5cc26a" {...hair} />
        {box ? null : (
          <>
            <ellipse cx="64" cy="82" rx="24" ry="15" fill="#ffd23f" {...stroke} />
            <circle cx="46" cy="62" r="13" fill="#ffd23f" {...stroke} />
            <path d="M35 60 l-11 4 l11 5 Z" fill="#ff9d3c" {...thin} />
            <circle cx="43" cy="59" r="2.2" fill={INK} />
            <path d="M60 80 q 14 -9 24 2 q -12 8 -24 -2 Z" fill="#ffc21a" {...hair} />
          </>
        )}
      </>
    ),
    front: (box) => (
      <>
        {box ? (
          <path
            d={`M${box.cx - box.w * 0.62} ${box.base - 5} q ${box.w * 0.31} -6 ${box.w * 0.62} 0 q ${box.w * 0.31} 6 ${box.w * 0.62} 0 v9 h${-box.w * 1.24} Z`}
            fill="#8fd9ff"
          />
        ) : null}
        <path d="M84 104 q 8 -4 16 0 M30 86 q 6 -3 12 0" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
        {box ? (
          <path
            d={`M${box.cx - box.w * 0.62} ${box.base - 5} q ${box.w * 0.31} -6 ${box.w * 0.62} 0 q ${box.w * 0.31} 6 ${box.w * 0.62} 0`}
            fill="none"
            stroke="#fff"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        ) : null}
      </>
    ),
    cover: (b) => (
      <g>
        <ellipse cx={b.cx - b.w * 0.2} cy={b.base - 8} rx={13} ry={6.5} fill="#5cc26a" {...hair} />
        <path d={`M${b.cx - b.w * 0.2} ${b.base - 8} l 9 -3`} stroke={INK} strokeWidth={LINE * 0.5} />
      </g>
    ),
  },
  {
    id: "mushrooms",
    name: "버섯",
    zone: "ground",
    num: { x: 76, y: 114, size: 82 },
    fill: "#ff4d4d",
    back: (box) =>
      box ? (
        <SmallMushroom x={24} y={112} s={1.05} />
      ) : (
        <>
          <SmallMushroom x={26} y={112} s={1} />
          <SmallMushroom x={76} y={112} s={1.9} />
        </>
      ),
    cover: (b) => <Tuft x={b.cx} y={115} w={Math.max(38, b.w + 8)} h={14} />,
  },
  {
    id: "basket",
    name: "바구니",
    zone: "ground",
    num: { x: 60, y: 61, size: 60 },
    fill: "#ffa53c",
    back: (box) => (
      <>
        <path d="M22 66 C 22 22 98 22 98 66" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <path d="M22 66 C 22 22 98 22 98 66" fill="none" stroke={WOOD_DARK} strokeWidth={5} strokeLinecap="round" />
        {box ? (
          <>
            <circle cx="28" cy="60" r="10" fill="#ff5a5a" {...thin} />
            <circle cx="94" cy="60" r="9" fill="#9b59d0" {...thin} />
          </>
        ) : (
          <>
            <circle cx="36" cy="58" r="12" fill="#ff5a5a" {...thin} />
            <circle cx="60" cy="54" r="13" fill="#ffa53c" {...thin} />
            <circle cx="84" cy="58" r="11" fill="#9b59d0" {...thin} />
          </>
        )}
      </>
    ),
    front: () => (
      <>
        <path d="M12 64 H108 L98 112 H22 Z" fill={WOOD} {...stroke} />
        <path d="M17 80 H103 M20 96 H100" stroke={WOOD_DARK} strokeWidth={3} strokeLinecap="round" />
      </>
    ),
    cover: (b) => <Leaves x={b.cx + b.w * 0.1} y={b.base + 1} s={0.62} />,
  },
  {
    id: "toys",
    name: "장난감",
    zone: "ground",
    num: { x: 78, y: 82, size: 66 },
    fill: "#6fd98a",
    back: (box) => (
      <>
        {/* 공 */}
        <circle cx="26" cy="92" r="21" fill="#ffffff" {...stroke} />
        <path d="M6 88 q 20 -12 40 0 M7 100 q 19 10 38 0" fill="none" stroke="#ff7a95" strokeWidth={5} />
        <circle cx="26" cy="92" r="21" fill="none" {...stroke} />
        {/* 블록 */}
        <rect x="54" y="82" width="48" height="32" rx="4" fill="#ffc93c" {...stroke} />
        <path d="M70 92 h16 M78 92 v14" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        {box ? null : (
          <>
            <rect x="62" y="52" width="32" height="30" rx="4" fill="#6fd98a" {...stroke} />
            <circle cx="78" cy="67" r="7" fill="#fff" />
          </>
        )}
      </>
    ),
  },
];

export function hostById(id: string): HostSpec {
  return HOSTS.find((h) => h.id === id) ?? HOSTS[0];
}

/**
 * 물건 하나 (숫자가 있으면 그 물건 자리에 숫자가 서 있다).
 * - pop: 눈에 띄는 색으로 (쉬운 단계). 아니면 물건 색
 * - cover: 살짝 가린다
 * - found: 찾았다 (눈에 띄는 색으로 바뀌고 가린 것이 걷힌다)
 * - glow: 반짝이는 힌트 (숫자 뒤에 노란 빛)
 */
export function HostArt({
  host,
  n,
  pop,
  cover,
  found,
  glow = false,
}: {
  host: HostSpec;
  n: number | null;
  pop: boolean;
  cover: boolean;
  found: boolean;
  glow?: boolean;
}) {
  const box = n !== null ? numBox(host, n) : null;
  return (
    <svg viewBox="0 0 120 120" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {host.back(box)}
      {(found || glow) && box ? (
        <circle
          cx={box.cx}
          cy={(box.top + box.base) / 2}
          r={Math.max(box.w, box.base - box.top) * 0.72}
          fill={found ? "rgba(255,226,90,0.6)" : "rgba(255,240,150,0.75)"}
        />
      ) : null}
      {n !== null && box ? (
        <Numeral n={n} box={box} pop={pop || found} fill={host.fill} line={host.line ?? INK} />
      ) : null}
      {host.front?.(box)}
      {box && cover && !found ? host.cover?.(box) : null}
    </svg>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 놀이 카드: 풀숲 사이에 숨은 숫자를 비추는 돋보기 */
export function HiddenIcon(_: ArtProps) {
  return (
    <Svg>
      <Tube d="M66 66 L88 88" color="#f59e0b" w={11} />
      <circle cx="42" cy="42" r="35" fill="#fbbf24" {...stroke} />
      <circle cx="42" cy="42" r="26" fill="#d8f3ff" {...stroke} />
      <text
        x="42"
        y="58"
        fontSize="44"
        textAnchor="middle"
        fontFamily="inherit"
        fill="#ff5a5a"
        stroke="#fff"
        strokeWidth={6}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        3
      </text>
      <path d="M20 62 L24 50 L29 58 L34 46 L39 58 L44 49 L49 60 L54 52 L60 62 A 26 26 0 0 1 20 62 Z" fill="#4fb85a" {...thin} />
      <path d="M24 34 A 19 19 0 0 1 35 22" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" />
    </Svg>
  );
}
