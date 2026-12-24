import { memo, useId, type ReactNode } from "react";
import { DOG, GIRAFFE, TURTLE } from "../lib/compare";
import { Face, Shine } from "./Face";
import { INK, LINE, stroke } from "./palette";
import { Svg } from "./Svg";
import type { ArtProps, Look, Mood } from "./types";

/*
 * 누가 도와줄까? 에만 나오는 친구들: 허리가 긴 강아지 · 목이 긴 기린 · 등이 넓은 거북이.
 * 움직이는 부위(다리 · 꼬리 · 목 · 머리)는 저마다 다른 HTML 요소에 담아서, SVG 속을 다시 그리지 않고 transform 으로만
 * 움직인다 (어떻게 움직이는지는 art/compare 의 pose). 그림의 단위는 병아리의 키가 100 이고, 발밑 가운데가 (0, 0), 위가 음수다.
 */

/** 부위의 요소를 넘겨받는다 */
export type Bind = (part: string) => (el: HTMLElement | null) => void;

type Box = readonly [x: number, y: number, w: number, h: number];

/** 그림 칸. 원점이 부모의 원점에 놓인다 */
export function Piece({ u, box, children }: { u: number; box: Box; children: ReactNode }) {
  const k = u / 100;
  const [x, y, w, h] = box;
  return (
    <svg
      viewBox={box.join(" ")}
      className="pointer-events-none absolute overflow-visible"
      style={{ left: x * k, top: y * k, width: w * k, height: h * k }}
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** (x, y) 를 축으로 도는 부위 */
export function Joint({ u, x, y, bind, children }: { u: number; x: number; y: number; bind?: (el: HTMLElement | null) => void; children: ReactNode }) {
  const k = u / 100;
  return (
    <div ref={bind} className="pointer-events-none absolute h-0 w-0" style={{ left: x * k, top: y * k, willChange: "transform" }}>
      {children}
    </div>
  );
}

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/* ---------- 허리가 긴 강아지 ---------- */

/** 털 · 짙은 털(귀) · 밝은 털 · 줄무늬 옷의 두 색 */
const DOGS = [
  { fur: "#e0a05c", dark: "#a8683a", light: "#fbe3bd", knit: "#ff8b7b", stripe: "#fff1e2" },
  { fur: "#b98058", dark: "#7c4f35", light: "#f2d6b8", knit: "#63bdf0", stripe: "#eef9ff" },
  { fur: "#f1d3a0", dark: "#c89455", light: "#fff4dc", knit: "#8fd07f", stripe: "#f7ffe9" },
  { fur: "#c9ab8b", dark: "#8d6c50", light: "#f6e7d6", knit: "#b89bf2", stripe: "#f6f0ff" },
] as const;

const LEG = "M-8.5 -29 C -8.5 -40 8.5 -40 8.5 -29 V-9 C 15 -9 17 -5 17 -2 Q17 0 14 0 H-5 Q-8.5 0 -8.5 -3 Z";

function DogLeg({ u, fur }: { u: number; fur: string }) {
  return (
    <Piece u={u} box={[-12, -8, 34, 44]}>
      <g transform="translate(0 34)">
        <path d={LEG} fill={fur} {...stroke} />
        <path d="M9.5 -1 V-4.5" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </Piece>
  );
}

/**
 * 옆모습 강아지 (얼굴은 앞을 본다). span: 앞발과 뒷발 사이 (100 이 u).
 * 고르게 짠 줄무늬 옷이라, 길수록 줄이 많다
 */
export const LongDog = memo(function LongDog({
  u,
  span,
  look,
  mood,
  gaze,
  bind,
}: {
  u: number;
  span: number;
  look: number;
  mood: Mood;
  gaze?: Look;
  bind: Bind;
}) {
  const id = useId();
  const c = DOGS[look % DOGS.length];
  const half = span / 2;
  const x0 = -half - DOG.over * 100;
  const x1 = half + DOG.over * 100;
  const top = -DOG.back * 100;
  const low = -23;
  // 옷은 엉덩이와 목 앞을 조금 남기고 입는다
  const k0 = x0 + 25;
  const k1 = x1 - 14;
  const rows = Math.max(1, Math.round((k1 - k0 - 16) / 23));
  const pitch = (k1 - k0 - 16) / rows;
  const trunk = `M${x0 + 27} ${top} H${x1 - 24} C ${x1 - 6} ${top} ${x1 + 2} ${top + 10} ${x1 + 2} -49 C ${x1 + 2} -31 ${x1 - 10} ${low} ${x1 - 25} ${low} H${x0 + 26} C ${x0 + 9} ${low} ${x0} -33 ${x0} -49 C ${x0} ${top + 10} ${x0 + 10} ${top} ${x0 + 27} ${top} Z`;
  return (
    <>
      <Joint u={u} x={-half + 11} y={-34} bind={bind("backFar")}>
        <DogLeg u={u} fur={c.dark} />
      </Joint>
      <Joint u={u} x={half + 11} y={-34} bind={bind("frontFar")}>
        <DogLeg u={u} fur={c.dark} />
      </Joint>
      <Joint u={u} x={x0 + 8} y={-60} bind={bind("tail")}>
        <Piece u={u} box={[-34, -46, 46, 56]}>
          <path d="M4 5 C -10 4 -21 -8 -20 -27 C -20 -34 -11 -34 -10 -27 C -10 -15 -4 -9 8 -8 Z" fill={c.fur} {...stroke} />
        </Piece>
      </Joint>
      <Piece u={u} box={[x0 - 6, top - 8, x1 - x0 + 12, 66]}>
        <defs>
          <clipPath id={`${id}k`}>
            <path d={trunk} />
          </clipPath>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor={INK} stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path d={trunk} fill={c.fur} />
        <g clipPath={`url(#${id}k)`}>
          <rect x={k0} y={top - 4} width={k1 - k0} height={62} fill={c.knit} />
          {Array.from({ length: rows }, (_, i) => (
            <path
              key={i}
              d={`M${k0 + 8 + pitch * (i + 0.5)} ${top - 4} q 4 31 0 62`}
              fill="none"
              stroke={c.stripe}
              strokeWidth={pitch * 0.42}
            />
          ))}
          <rect x={k0} y={top - 4} width={8} height={62} fill={c.stripe} />
          <rect x={k1 - 8} y={top - 4} width={8} height={62} fill={c.stripe} />
          <path
            d={`M${k0 + 4} ${top} V-20 M${k1 - 4} ${top} V-20`}
            stroke={c.knit}
            strokeWidth={3}
            strokeDasharray="3.5 4"
            opacity={0.8}
          />
          <rect x={x0} y={top - 4} width={x1 - x0 + 4} height={62} fill={`url(#${id}g)`} />
          <path d={`M${k0} ${top} V-20 M${k1} ${top} V-20`} stroke={INK} strokeWidth={LINE * 0.7} />
        </g>
        <path d={trunk} fill="none" {...stroke} />
      </Piece>
      <Joint u={u} x={-half} y={-34} bind={bind("backNear")}>
        <DogLeg u={u} fur={c.fur} />
      </Joint>
      <Joint u={u} x={half} y={-34} bind={bind("frontNear")}>
        <DogLeg u={u} fur={c.fur} />
      </Joint>
      <Joint u={u} x={x1 - 2} y={-DOG.headY * 100 + 14} bind={bind("head")}>
        <Piece u={u} box={[-60, -58, 120, 84]}>
          <g transform="translate(2 -14)">
            <circle r={DOG.head * 100} fill={c.fur} />
            <path d="M-8 -36 C -4 -19 4 -19 8 -36 Z" fill={c.light} />
            <circle r={DOG.head * 100} fill="none" {...stroke} />
            <Shine x={-14} y={-22} rx={5} ry={8} rot={40} />
            {[-1, 1].map((side) => (
              <path
                key={side}
                transform={`scale(${side} 1)`}
                d="M23 -29 C 45 -36 61 2 50 25 C 41 34 26 12 23 -8 Z"
                fill={c.dark}
                {...stroke}
              />
            ))}
            <ellipse cx={0} cy={15} rx={17.5} ry={12.5} fill={c.light} />
            <Face x={0} y={1} s={1.2} mood={mood} look={gaze} mouthDy={2.4} eyeGap={11.5} />
            <ellipse cx={0} cy={9} rx={5.8} ry={4.4} fill={INK} />
            <ellipse cx={-1.8} cy={7.6} rx={1.6} ry={1.1} fill="#fff" opacity={0.7} />
          </g>
        </Piece>
      </Joint>
    </>
  );
});

/* ---------- 목이 긴 기린 ---------- */

const GIRAFFES = [
  { fur: "#ffd35c", light: "#fff0bd", spot: "#ef9f3f", dark: "#a4632f", back: "#eeb63c" },
  { fur: "#ffc58f", light: "#fff0df", spot: "#ef8b57", dark: "#9a5638", back: "#eda766" },
  { fur: "#f7e08a", light: "#fffbe0", spot: "#d3a545", dark: "#8d6a35", back: "#e2c361" },
] as const;

/** 왼쪽을 보고 선 기린. neck: 목이 붙은 자리에서 머리 가운데까지 (100 이 u) */
export const Giraffe = memo(function Giraffe({
  u,
  neck,
  look,
  mood,
  gaze,
  bind,
}: {
  u: number;
  neck: number;
  look: number;
  mood: Mood;
  gaze?: Look;
  bind: Bind;
}) {
  const id = useId();
  const c = GIRAFFES[look % GIRAFFES.length];
  const leg = (x: number, fur: string) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M-8.5 -64 H8.5 L7.5 -2 Q7.5 0 5.5 0 H-5.5 Q-7.5 0 -7.5 -2 Z" fill={fur} {...stroke} />
      <path d="M-7.6 -11 H7.6 V-2 Q7.5 0 5.5 0 H-5.5 Q-7.5 0 -7.5 -2 Z" fill={c.dark} {...thin} />
    </g>
  );
  const spots: [number, number, number][] = [];
  for (let y = 24, i = 0; y < neck - 24; y += 25, i++) spots.push([i % 2 ? 5.5 : -5, -y, 6.4 + (i % 3)]);
  /** 갈기 갈래의 수 */
  const tufts = Math.max(1, Math.round(neck / 17));
  return (
    <>
      <Piece u={u} box={[-70, -132, 150, 138]}>
        <path d="M58 -98 C 76 -96 78 -76 73 -62" fill="none" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
        <path d="M58 -98 C 76 -96 78 -76 73 -62" fill="none" stroke={c.fur} strokeWidth={3.4} strokeLinecap="round" />
        <path d="M73 -66 C 65 -56 66 -44 73 -40 C 80 -44 81 -56 73 -66 Z" fill={c.dark} {...thin} />
        {leg(-23, c.back)}
        {leg(46, c.back)}
      </Piece>
      <Joint u={u} x={GIRAFFE.neckX * 100} y={-GIRAFFE.neckY * 100} bind={bind("neck")}>
        <Piece u={u} box={[-30, -neck - 10, 60, neck + 40]}>
          {/* 갈기 */}
          <path
            d={`M12 ${6 - neck} ${`q 11 ${(neck * 0.42) / tufts} 1 ${(neck * 0.92) / tufts} `.repeat(tufts)}L 8 0 Z`}
            fill={c.dark}
            {...thin}
          />
          {/* 밑동이 둥글어서 목을 어느 쪽으로 숙여도 몸 뒤로 삐져나오지 않는다 */}
          <path d={`M-14.5 0 L-13 ${-neck} H13 L14.5 0 A14.5 14.5 0 0 1 -14.5 0 Z`} fill={c.fur} {...stroke} />
          {spots.map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.86} fill={c.spot} transform={`rotate(${i * 47} ${x} ${y})`} />
          ))}
          <path d={`M-8.5 ${14 - neck} L-10 ${-Math.max(6, neck * 0.42)}`} stroke="#fff" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
        </Piece>
        <Joint u={u} x={0} y={-neck} bind={bind("head")}>
          <Piece u={u} box={[-52, -56, 104, 90]}>
            {[-1, 1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <path d="M9 -25 L 9.5 -42 H 16 L 18 -23 Z" fill={c.fur} {...thin} />
                <circle cx={12.8} cy={-44} r={6} fill={c.dark} {...thin} />
                <g transform="rotate(-20 28 -12)">
                  <ellipse cx={38} cy={-12} rx={13.5} ry={7} fill={c.fur} {...stroke} />
                  <ellipse cx={37} cy={-12} rx={8} ry={3.2} fill="#ffb3a0" />
                </g>
              </g>
            ))}
            <circle r={GIRAFFE.head * 100} fill={c.fur} {...stroke} />
            <Shine x={-14} y={-17} rx={4.6} ry={7.6} />
            <circle cx={-21} cy={-8} r={4.2} fill={c.spot} />
            <circle cx={21} cy={-11} r={4.6} fill={c.spot} />
            <circle cx={5} cy={-23} r={3.2} fill={c.spot} />
            <ellipse cx={0} cy={15} rx={17} ry={12} fill={c.light} />
            <path d="M-7 10.5 q1.7 -1.7 3.4 0 M3.6 10.5 q1.7 -1.7 3.4 0" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" opacity={0.65} />
            <Face x={0} y={-1} s={1} mood={mood} look={gaze} mouthDy={8} />
          </Piece>
        </Joint>
      </Joint>
      <Piece u={u} box={[-70, -132, 150, 138]}>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor={INK} stopOpacity="0.14" />
          </linearGradient>
        </defs>
        {leg(-42, c.fur)}
        {leg(27, c.fur)}
        <path
          id={`${id}t`}
          d="M-46 -122 C -22 -130 34 -131 52 -115 C 67 -101 66 -66 50 -55 C 38 -48 -36 -48 -49 -54 C -64 -62 -66 -112 -46 -122 Z"
          fill={c.fur}
          {...stroke}
        />
        <g fill={c.spot}>
          <path d="M-34 -98 q 9 -8 17 0 q 4 10 -6 14 q -13 0 -11 -14 Z" />
          <path d="M-2 -114 q 12 -5 16 4 q 0 11 -11 10 q -10 -3 -5 -14 Z" />
          <path d="M27 -96 q 11 -7 17 3 q 1 12 -9 12 q -12 -3 -8 -15 Z" />
          <path d="M1 -82 q 9 -6 13 2 q 1 9 -8 10 q -9 -3 -5 -12 Z" />
          <circle cx={-40} cy={-72} r={5} />
          <circle cx={33} cy={-68} r={4.4} />
        </g>
        <path
          d="M-46 -122 C -22 -130 34 -131 52 -115 C 67 -101 66 -66 50 -55 C 38 -48 -36 -48 -49 -54 C -64 -62 -66 -112 -46 -122 Z"
          fill={`url(#${id}b)`}
        />
      </Piece>
    </>
  );
});

/* ---------- 등이 넓은 거북이 ---------- */

const TURTLES = [
  { skin: "#9fdd78", back: "#7cc05a", shell: "#4fb286", top: "#7fd3a7", cell: "#cdf2d8", rim: "#ffe08a" },
  { skin: "#a6dfc0", back: "#7fc3a0", shell: "#e98a5b", top: "#ffb589", cell: "#ffe3cc", rim: "#fff0b8" },
  { skin: "#c4e07f", back: "#a0c25b", shell: "#8d84dd", top: "#b4adf6", cell: "#e6e3ff", rim: "#ffe3f0" },
] as const;

/** 등을 비스듬히 내려다본 만큼: 등의 앞뒤 폭 / 좌우 폭 */
const TILT = TURTLE.tilt;

/**
 * 오른쪽을 보는 거북이. 등을 비스듬히 내려다본 모습이라 길이가 아니라 넓이가 보인다.
 * wide: 등의 폭 · dome: 등 한가운데의 높이 (100 이 u). 무늬 하나의 크기는 똑같아서, 넓을수록 무늬가 많다
 */
export const Turtle = memo(function Turtle({
  u,
  wide,
  dome,
  look,
  mood,
  gaze,
  bind,
}: {
  u: number;
  wide: number;
  dome: number;
  look: number;
  mood: Mood;
  gaze?: Look;
  bind: Bind;
}) {
  const id = useId();
  const c = TURTLES[look % TURTLES.length];
  const w = wide / 2;
  const ry = w * TILT;
  /** 테두리: 등보다 조금 넓고, 앞쪽 끝이 발보다 조금 위에 온다 */
  const rim = { rx: w + 6, ry: ry + 4, y: -14 - ry - 4 };
  const cells: [number, number][] = [];
  for (let j = -3; j <= 3; j++)
    for (let i = -5; i <= 5; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * 32;
      const y = j * 15;
      if ((x / (w - 15)) ** 2 + (y / (ry - 5)) ** 2 <= 1) cells.push([x, y]);
    }
  const leg = (x: number, y: number, part: string, fur: string) => (
    <Joint key={part} u={u} x={x} y={y} bind={bind(part)}>
      <Piece u={u} box={[-14, -10, 28, 40]}>
        <path d="M-10 -6 C -12 6 -13 18 -7 22 C 2 26 11 17 10 -6 Z" fill={fur} {...stroke} />
      </Piece>
    </Joint>
  );
  return (
    <>
      <Piece u={u} box={[-w - 30, rim.y - 8, 40, 30]}>
        <path d={`M${-w + 6} ${rim.y - 4} C ${-w - 12} ${rim.y - 2} ${-w - 20} ${rim.y + 6} ${-w - 24} ${rim.y + 13} C ${-w - 12} ${rim.y + 16} ${-w - 2} ${rim.y + 14} ${-w + 8} ${rim.y + 10} Z`} fill={c.skin} {...stroke} />
      </Piece>
      {leg(-w + 8, rim.y + 12, "backFar", c.back)}
      {leg(w - 4, rim.y + 12, "frontFar", c.back)}
      {leg(-w * 0.52, -22, "backNear", c.skin)}
      {leg(w * 0.52, -22, "frontNear", c.skin)}
      <Joint u={u} x={w - 2} y={rim.y} bind={bind("head")}>
        <Piece u={u} box={[-14, -52, 78, 78]}>
          <path d="M-8 14 C 8 18 22 10 30 0 L 20 -20 C 8 -14 -2 -12 -12 -10 Z" fill={c.skin} {...stroke} />
          <g transform="translate(32 -20)">
            <circle r={26} fill={c.skin} {...stroke} />
            <Shine x={-11} y={-14} rx={4} ry={6.6} />
            <Face x={1} y={1} s={0.86} mood={mood} look={gaze} mouthDy={0} />
          </g>
        </Piece>
      </Joint>
      <Piece u={u} box={[-w - 10, -dome - ry - 4, wide + 20, dome + ry]}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={INK} stopOpacity="0.2" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor={INK} stopOpacity="0.24" />
          </linearGradient>
        </defs>
        {/* 테두리 → 옆면 → 등 */}
        <ellipse cx={0} cy={rim.y} rx={rim.rx} ry={rim.ry} fill={c.rim} {...stroke} />
        {[c.shell, `url(#${id}s)`].map((fill, i) => (
          <path
            key={fill}
            d={`M${-w} ${-dome} C ${-w - 3} ${mix(-dome, rim.y, 0.6)} ${-w - 1} ${rim.y - 6} ${-w} ${rim.y - 5} A ${w} ${ry} 0 0 0 ${w} ${rim.y - 5} C ${w + 1} ${rim.y - 6} ${w + 3} ${mix(-dome, rim.y, 0.6)} ${w} ${-dome} Z`}
            fill={fill}
            {...(i ? {} : stroke)}
          />
        ))}
        <ellipse cx={0} cy={-dome} rx={w} ry={ry} fill={c.top} {...stroke} />
        {cells.map(([x, y]) => (
          <ellipse key={`${x},${y}`} cx={x} cy={y - dome} rx={12.5} ry={5.4} fill={c.cell} />
        ))}
      </Piece>
    </>
  );
});

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🐶🌉": 개울에 다리를 놓은 긴 강아지와 그 등을 건너는 병아리 */
export function CompareIcon({ mood = "happy" }: ArtProps) {
  const id = useId();
  const c = DOGS[0];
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
