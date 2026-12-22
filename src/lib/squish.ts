/*
 * 말랑말랑 코끼리의 셈 (화면과 상관없는 계산만).
 *
 * 꾹 눌러서 모양이 바뀌어도 몸속 넓이와 물의 넓이는 그대로다 (보존).
 * - 몸은 윤곽 셋(보통 · 길쭉 · 납작)을 섞어 그린다. 키가 정해지면 폭은 "속 넓이가 늘 같다" 에서 나온다
 * - 물은 컵 하나에 든 물의 넓이를 1 로 센다. 물 높이는 그만큼의 넓이가 되는 높이를 찾아서 정한다.
 *   그래서 길쭉해지면 물이 높아지고 납작해지면 낮아지지만, 화면에서 파란 넓이는 언제나 똑같다
 *
 * 자리는 코끼리 발밑 가운데가 (0, 0), 위쪽이 + 인 px 이다. path 를 만들 때 위아래를 뒤집는다.
 */

/* ---------- 몸의 윤곽 ---------- */

/** 오른쪽 반의 윤곽: 바닥 가운데에서 꼭대기 가운데까지 (x 는 가장 넓은 곳이 1, y 는 키가 1) */
type Outline = readonly (readonly [number, number])[];

/** 보통: 통통한 젤리 */
const REST: Outline = [
  [0, 0],
  [0.4, 0],
  [0.72, 0.022],
  [0.925, 0.115],
  [1, 0.27],
  [0.985, 0.43],
  [0.93, 0.59],
  [0.845, 0.745],
  [0.68, 0.885],
  [0.39, 0.972],
  [0, 1],
];

/** 길쭉: 식빵처럼 위로 쭉 늘어난 젤리 */
const TALL: Outline = [
  [0, 0],
  [0.5, 0],
  [0.84, 0.014],
  [0.98, 0.075],
  [1, 0.19],
  [0.965, 0.35],
  [0.925, 0.52],
  [0.89, 0.69],
  [0.82, 0.845],
  [0.54, 0.965],
  [0, 1],
];

/** 납작: 옆으로 퍼진 찹쌀떡 */
const FLAT: Outline = [
  [0, 0],
  [0.42, 0],
  [0.735, 0.03],
  [0.93, 0.14],
  [1, 0.31],
  [0.975, 0.49],
  [0.88, 0.66],
  [0.725, 0.805],
  [0.52, 0.915],
  [0.27, 0.982],
  [0, 1],
];

/** 윤곽 한 구간을 이만큼 잘게 나눈다 */
const STEPS = 5;
/** 오른쪽 윤곽의 점 수 */
export const OUTLINE_N = (REST.length - 1) * STEPS + 1;

/** 점들을 지나는 매끄러운 곡선 위의 점 (양 끝은 좌우 대칭이 되게 거울 점을 둔다) */
function smooth(pts: Outline): { x: Float64Array; y: Float64Array } {
  const n = pts.length;
  const at = (i: number): readonly [number, number] =>
    i < 0 ? [-pts[-i][0], pts[-i][1]] : i >= n ? [-pts[2 * n - 2 - i][0], pts[2 * n - 2 - i][1]] : pts[i];
  const x = new Float64Array(OUTLINE_N);
  const y = new Float64Array(OUTLINE_N);
  for (let k = 0; k < OUTLINE_N; k++) {
    const i = Math.min(n - 2, Math.floor(k / STEPS));
    const t = (k - i * STEPS) / STEPS;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const mix = (j: 0 | 1) =>
      0.5 *
      (2 * b[j] +
        (c[j] - a[j]) * t +
        (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
        (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    x[k] = Math.max(0, mix(0));
    // 바닥처럼 평평한 곳에서 곡선이 살짝 되돌아가지 않게 (아래에서 위로만 간다)
    y[k] = k > 0 ? Math.max(y[k - 1], mix(1)) : 0;
  }
  return { x, y };
}

const SHAPE = { rest: smooth(REST), tall: smooth(TALL), flat: smooth(FLAT) };

/** 길쭉한 쪽이 1, 납작한 쪽이 -1. 출렁이다 넘어간 만큼은 조금만 보여 준다 (납작한 쪽은 화면 밖으로 퍼지지 않게 더 조금) */
export function softShape(s: number): number {
  const a = Math.abs(s);
  const over = s > 0 ? 0.26 : 0.13;
  return a <= 1 ? s : Math.sign(s) * (1 + over * Math.tanh((a - 1) / over));
}

/** 모양에 따른 키 (보통이 1) */
export function stretchOf(s: number): number {
  return Math.exp(s >= 0 ? 0.3 * s : 0.5 * s);
}

export interface Body {
  /** 키 · 가장 넓은 곳의 반폭 (벽까지) */
  h: number;
  w: number;
  /** 벽(말랑한 살) 두께 */
  wall: number;
  /** 오른쪽 바깥 윤곽 */
  x: Float64Array;
  y: Float64Array;
  /** 오른쪽 안쪽 윤곽 (물이 담기는 곳) */
  ix: Float64Array;
  iy: Float64Array;
}

export function newBody(): Body {
  const f = () => new Float64Array(OUTLINE_N);
  return { h: 0, w: 0, wall: 0, x: f(), y: f(), ix: f(), iy: f() };
}

/**
 * 모양 s 의 몸을 out 에 채운다.
 * h0: 보통 모양일 때의 키, cap: 몸속 넓이 (모양이 바뀌어도 그대로), wall: 벽 두께
 */
export function shapeBody(out: Body, s: number, h0: number, cap: number, wall: number): Body {
  const side = s >= 0 ? SHAPE.tall : SHAPE.flat;
  const k = Math.min(1.2, Math.abs(s));
  const { ix, iy, x, y } = out;
  for (let i = 0; i < OUTLINE_N; i++) {
    ix[i] = Math.max(0, SHAPE.rest.x[i] + (side.x[i] - SHAPE.rest.x[i]) * k);
    iy[i] = SHAPE.rest.y[i] + (side.y[i] - SHAPE.rest.y[i]) * k;
  }
  // 폭 1 · 키 1 일 때의 넓이 (양쪽)
  let unit = 0;
  for (let i = 1; i < OUTLINE_N; i++) unit += (ix[i] + ix[i - 1]) * (iy[i] - iy[i - 1]);
  const h = h0 * stretchOf(s);
  const hi = h - wall * 2;
  const wi = cap / (hi * unit);
  const w = wi + wall;
  for (let i = 0; i < OUTLINE_N; i++) {
    x[i] = ix[i] * w;
    y[i] = iy[i] * h;
    ix[i] *= wi;
    iy[i] = wall + iy[i] * hi;
  }
  out.h = h;
  out.w = w;
  out.wall = wall;
  return out;
}

/** 폭과 키가 이만큼인 보통 모양의 몸속 넓이 */
export function capacityOf(width: number, height: number, wall: number): number {
  const { x, y } = SHAPE.rest;
  let unit = 0;
  for (let i = 1; i < OUTLINE_N; i++) unit += (x[i] + x[i - 1]) * (y[i] - y[i - 1]);
  return unit * (width / 2 - wall) * (height - wall * 2);
}

/** 모양 s 일 때 가장 넓은 곳의 폭 (자리를 잡을 때) */
export function widthOf(s: number, h0: number, cap: number, wall: number): number {
  return shapeBody(newBody(), s, h0, cap, wall).w * 2;
}

/* ---------- 물 ---------- */

/** 넓이가 area 만큼 찼을 때의 물 높이 */
export function levelOf(b: Body, area: number): number {
  if (area <= 0) return b.iy[0];
  let sum = 0;
  for (let i = 1; i < OUTLINE_N; i++) {
    const dy = b.iy[i] - b.iy[i - 1];
    const step = (b.ix[i] + b.ix[i - 1]) * dy;
    if (sum + step >= area) return b.iy[i - 1] + (step > 0 ? ((area - sum) / step) * dy : 0);
    sum += step;
  }
  return b.iy[OUTLINE_N - 1];
}

/** 높이 y 에서 몸 안쪽의 반폭 */
export function innerHalf(b: Body, y: number): number {
  return halfAt(b.ix, b.iy, y);
}

/** 높이 y 에서 몸 바깥쪽의 반폭 */
export function outerHalf(b: Body, y: number): number {
  return halfAt(b.x, b.y, y);
}

function halfAt(xs: Float64Array, ys: Float64Array, y: number): number {
  if (y <= ys[0]) return xs[Math.min(STEPS, OUTLINE_N - 1)];
  for (let i = 1; i < OUTLINE_N; i++) {
    if (ys[i] >= y) {
      const dy = ys[i] - ys[i - 1];
      return xs[i - 1] + (dy > 1e-6 ? ((y - ys[i - 1]) / dy) * (xs[i] - xs[i - 1]) : 0);
    }
  }
  return 0;
}

/** 물낯의 모양: 기울기(tilt)와 가운데가 볼록한 출렁임(bulge), 잔물결(ripple). 모두 px */
export interface Surface {
  tilt: number;
  bulge: number;
  ripple: number;
  phase: number;
}

export function surfaceAt(sf: Surface, level: number, half: number, x: number): number {
  const u = half > 0 ? x / half : 0;
  return level + sf.tilt * u + sf.bulge * Math.cos(Math.PI * u) + sf.ripple * Math.sin(u * 7 + sf.phase);
}

/* ---------- path 만들기 ---------- */

const r1 = (v: number) => Math.round(v * 10) / 10;

/** 자리 옮기기: 기울어짐과 말랑한 떨림을 얹은 뒤의 자리 */
export type Warp = (x: number, y: number) => readonly [number, number];

/** 점들을 이어 매끄러운 닫힌 path 로 (이웃한 점의 가운데를 지나고 점은 휘는 곳이 된다) */
function closedPath(pts: (readonly [number, number])[]): string {
  const n = pts.length;
  const mid = (a: readonly [number, number], b: readonly [number, number]) =>
    `${r1((a[0] + b[0]) / 2)} ${r1(-(a[1] + b[1]) / 2)}`;
  let d = `M${mid(pts[n - 1], pts[0])}`;
  for (let i = 0; i < n; i++) d += `Q${r1(pts[i][0])} ${r1(-pts[i][1])} ${mid(pts[i], pts[(i + 1) % n])}`;
  return `${d}Z`;
}

/** 몸의 바깥 윤곽 */
export function bodyPath(b: Body, warp: Warp): string {
  const pts: (readonly [number, number])[] = [];
  for (let i = 0; i < OUTLINE_N; i++) pts.push(warp(b.x[i], b.y[i]));
  for (let i = OUTLINE_N - 2; i > 0; i--) pts.push(warp(-b.x[i], b.y[i]));
  return closedPath(pts);
}

/** 안쪽 벽을 따라가는 빛 한 줄기 (side 1 = 오른쪽, from · to 는 키에 대한 높이) */
export function rimPath(b: Body, warp: Warp, side: 1 | -1, from: number, to: number, inset: number): string {
  const pts: string[] = [];
  for (let i = 0; i < OUTLINE_N; i++) {
    const v = b.y[i] / b.h;
    if (v < from || v > to) continue;
    const [x, y] = warp(side * Math.max(0, b.x[i] - inset), b.y[i] + (v < 0.12 ? inset : 0));
    pts.push(`${r1(x)} ${r1(-y)}`);
  }
  return pts.length > 1 ? `M${pts.join("L")}` : "";
}

/** 바닥에서 물낯까지의 물 (closed), 그리고 물낯의 앞뒤 선 사이 (밝은 띠) */
export function waterPaths(
  b: Body,
  warp: Warp,
  level: number,
  sf: Surface,
  depth: number,
): { water: string; top: string } {
  const half = innerHalf(b, level);
  // 물낯이 벽에 닿는 높이 (기울어진 만큼 벽의 폭도 다르니 몇 번 맞춰 본다)
  const touch = (side: 1 | -1) => {
    let y = level;
    for (let i = 0; i < 3; i++) y = surfaceAt(sf, level, half, side * innerHalf(b, y));
    return Math.max(b.iy[0] + 0.5, y);
  };
  const yr = touch(1);
  const yl = touch(-1);
  const xr = innerHalf(b, yr);
  const xl = -innerHalf(b, yl);
  const wall: (readonly [number, number])[] = [];
  // 왼쪽 벽을 따라 내려가서 오른쪽 벽으로 올라온다
  for (let i = OUTLINE_N - 1; i > 0; i--) if (b.iy[i] < yl - 0.5) wall.push(warp(-b.ix[i], b.iy[i]));
  for (let i = 0; i < OUTLINE_N; i++) if (b.iy[i] < yr - 0.5) wall.push(warp(b.ix[i], b.iy[i]));
  const N = 14;
  const front: (readonly [number, number])[] = [];
  const back: (readonly [number, number])[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = xr + (xl - xr) * t;
    const edge = yr + (yl - yr) * t;
    const u = t * 2 - 1;
    // 벽에서는 정확히 만나고 가운데로 갈수록 출렁임을 다 보여 준다
    const k = 1 - u * u;
    const y = edge + (surfaceAt(sf, level, half, x) - edge) * Math.min(1, k * 2.2);
    const d = depth * Math.sqrt(Math.max(0, k));
    front.push(warp(x, y - d));
    back.push(warp(x, y + d));
  }
  const line = (pts: (readonly [number, number])[]) => pts.map(([x, y]) => `${r1(x)} ${r1(-y)}`).join("L");
  const water = `M${line(wall.length > 0 ? [...front, ...wall] : front)}Z`;
  const top = `M${line(front)}L${line(back.slice().reverse())}Z`;
  return { water, top };
}

/* ---------- 코 ---------- */

export interface Trunk {
  /** 코 뿌리 · 코끝 */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** 뿌리에서 나가는 쪽 · 코끝이 가리키는 쪽 (라디안, 오른쪽 0 · 위쪽 +) */
  root: number;
  dir: number;
  /** 뿌리와 끝의 굵기 */
  w0: number;
  w1: number;
}

export interface TrunkShape {
  /** 뿌리 쪽이 열린 윤곽 */
  outline: string;
  /** 주름 */
  wrinkles: string;
  /** 코 가운데를 지나는 점과 그곳의 방향(도) · 굵기 (u: 뿌리 0 ~ 코끝 1) */
  at: (u: number) => { x: number; y: number; w: number; deg: number };
}

/** 코 하나를 그린다. bulges: 물 덩어리가 지나가는 자리(뿌리 0 ~ 끝 1)와 크기 */
export function trunkShape(t: Trunk, bulges: { u: number; size: number }[]): TrunkShape {
  const dx = t.x1 - t.x0;
  const dy = t.y1 - t.y0;
  const dist = Math.hypot(dx, dy);
  const out = [Math.cos(t.dir), Math.sin(t.dir)];
  // 뿌리에서는 root 쪽으로 늘어지고, 끝에서는 코끝이 가리키는 쪽으로 나온다
  const l0 = Math.max(t.w0 * 0.7, dist * 0.42);
  const l1 = Math.max(t.w0 * 0.6, dist * 0.42);
  const p = [
    [t.x0, t.y0],
    [t.x0 + Math.cos(t.root) * l0, t.y0 + Math.sin(t.root) * l0],
    [t.x1 - out[0] * l1, t.y1 - out[1] * l1],
    [t.x1, t.y1],
  ];
  const point = (u: number, j: 0 | 1) => {
    const v = 1 - u;
    return v * v * v * p[0][j] + 3 * v * v * u * p[1][j] + 3 * v * u * u * p[2][j] + u * u * u * p[3][j];
  };
  const slope = (u: number, j: 0 | 1) => {
    const v = 1 - u;
    return 3 * v * v * (p[1][j] - p[0][j]) + 6 * v * u * (p[2][j] - p[1][j]) + 3 * u * u * (p[3][j] - p[2][j]);
  };
  const width = (u: number) => {
    let w = t.w0 + (t.w1 - t.w0) * Math.pow(u, 0.8);
    // 코끝은 살짝 벌어진다
    w *= 1 + 0.16 * Math.max(0, (u - 0.86) / 0.14);
    for (const b of bulges) w *= 1 + b.size * Math.exp(-Math.pow((u - b.u) / 0.1, 2));
    return w;
  };
  const N = 26;
  const left: string[] = [];
  const right: string[] = [];
  const normal = (u: number) => {
    const tx = slope(u, 0);
    const ty = slope(u, 1);
    const len = Math.hypot(tx, ty) || 1;
    return [-ty / len, tx / len];
  };
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const [nx, ny] = normal(u);
    const w = width(u) / 2;
    const x = point(u, 0);
    const y = point(u, 1);
    left.push(`${r1(x + nx * w)} ${r1(-(y + ny * w))}`);
    right.push(`${r1(x - nx * w)} ${r1(-(y - ny * w))}`);
  }
  // 코끝은 둥글게 닫는다
  const tipW = width(1) / 2;
  const cap = `Q${r1(t.x1 + out[0] * tipW * 0.75)} ${r1(-(t.y1 + out[1] * tipW * 0.75))} ${right[N]}`;
  const outline = `M${left.join("L")}${cap}L${right.slice(0, N).reverse().join("L")}`;
  let wrinkles = "";
  for (const u of [0.3, 0.45, 0.6]) {
    const [nx, ny] = normal(u);
    const w = width(u) * 0.3;
    const x = point(u, 0);
    const y = point(u, 1);
    const tx = slope(u, 0);
    const ty = slope(u, 1);
    const len = Math.hypot(tx, ty) || 1;
    const bx = (tx / len) * w * 0.45;
    const by = (ty / len) * w * 0.45;
    wrinkles += `M${r1(x + nx * w)} ${r1(-(y + ny * w))}Q${r1(x + bx)} ${r1(-(y + by))} ${r1(x - nx * w)} ${r1(-(y - ny * w))}`;
  }
  return {
    outline,
    wrinkles,
    at: (u) => ({
      x: point(u, 0),
      y: point(u, 1),
      w: width(u),
      deg: (-Math.atan2(slope(u, 1), slope(u, 0)) * 180) / Math.PI,
    }),
  };
}

/* ---------- 컵 ---------- */

/** 컵의 키 / 윗폭 · 아랫폭 / 윗폭 · 물이 차는 높이 / 컵 키 */
export const CUP_TALL = 1.32;
export const CUP_BASE = 0.76;
export const CUP_FULL = 0.84;
/** 컵 벽 두께 (윗폭에 대한 비율) */
export const CUP_WALL = 0.05;

/** 컵 안 높이 v (바닥 0 ~ 컵 위 1) 에서 물의 반폭 (컵 윗폭 c) */
export function cupHalf(c: number, v: number): number {
  return (c / 2) * (CUP_BASE + (1 - CUP_BASE) * v) - c * CUP_WALL;
}

/** 가득 찬 컵에 든 물의 넓이 (코끼리 배 속에서 물 한 컵의 넓이) */
export function cupArea(c: number): number {
  const floor = c * CUP_WALL;
  const top = c * CUP_TALL * CUP_FULL;
  return (cupHalf(c, 0) + cupHalf(c, CUP_FULL)) * (top - floor);
}

/** 물이 fill (0 ~ 1) 만큼 찼을 때 컵 바닥에서 물낯까지의 높이 (넓이에 비례하게) */
export function cupLevel(c: number, fill: number): number {
  const floor = c * CUP_WALL;
  const full = c * CUP_TALL * CUP_FULL;
  if (fill <= 0) return floor;
  const a = cupHalf(c, 0);
  const b = cupHalf(c, CUP_FULL);
  // 위로 갈수록 넓어지는 사다리꼴: 넓이가 fill 배가 되는 높이 t (0 ~ 1)
  const k = b - a;
  const t = Math.abs(k) < 1e-6 ? fill : (-a + Math.sqrt(a * a + k * (a + b) * Math.min(1, fill))) / k;
  return floor + (full - floor) * t;
}
