/*
 * 숫자 미끄럼틀의 모양 · 자리 잡기 · 움직임 셈 (그림은 art/slides, 놀이는 games/FindGame).
 *
 * 숫자 하나가 미끄럼틀 하나다. 친구는 숫자를 쓰는 차례대로 미끄러져 내려와 물에 풍덩 빠진다.
 * 놀이는 "이 친구를 이 미끄럼틀에 태워 줘" 만 알리고, 폴짝 뛰어가서 · 미끄러지고 · 떨어지고 · 물에 뜨는 것은
 * 여기서 한 순간씩 셈한다. 풍덩 · 다시 구름에 돌아왔다는 것은 on 으로 돌려준다.
 */

/* ---------- 숫자 모양 ---------- */

export type Pt = readonly [number, number];

/** 미끄럼틀 굵기 (숫자 가운데 선의 높이를 1 로 볼 때) */
export const TRACK = 0.22;
/** 두 자리 수에서 두 숫자의 가운데 선 사이 */
const DIGIT_GAP = 0.33;
/** 미끄럼틀과 미끄럼틀 사이: 나란한 2 와 3 이 23 으로 보이지 않게, 두 자리 수의 숫자 사이보다 훨씬 넓게 띄운다 */
const APART = 0.4;
/** 숫자 아래로 보이는 옆면의 두께 · 줄 사이 */
const LIP = 0.08;
const ROW_GAP = 0.1;

interface Digit {
  /** 가운데 선의 폭 (높이는 1) */
  w: number;
  /** 그리는 선 */
  lines: Pt[][];
  /** 타는 길: 숫자를 쓰는 차례. 끊긴 곳(4)은 통! 하고 뛰어 건넌다 */
  ride: Pt[][];
}

/** 타원의 일부 (각도: 0 오른쪽 · 90 아래 · 180 왼쪽 · 270 위. 늘어나는 쪽이 시계 방향) */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Pt[] {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) / 7));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as const;
  });
}

function curve(a: Pt, b: Pt, c: Pt, d: Pt): Pt[] {
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    return [at(0), at(1)] as const;
  });
}

const two = [...arc(0.31, 0.3, 0.29, 0.3, 196, 392), ...curve([0.556, 0.459], [0.48, 0.6], [0.2, 0.8], [0.03, 1]), [0.62, 1] as const];
const three = [
  ...arc(0.3, 0.25, 0.27, 0.25, 207, 432),
  [0.27, 0.49] as const,
  ...arc(0.29, 0.745, 0.32, 0.255, 288, 512),
];
const fourSlope: Pt[] = [[0.5, 0], [0.02, 0.69], [0.74, 0.69]];
const fourPole: Pt[] = [[0.5, 0], [0.5, 1]];
const five = [[0.57, 0] as const, [0.12, 0] as const, [0.07, 0.45] as const, ...arc(0.3, 0.68, 0.33, 0.32, 232, 512)];
const sixStem = curve([0.5, 0.02], [0.2, -0.02], [0, 0.32], [0, 0.68]);
const seven = [[0, 0] as const, [0.58, 0] as const, ...curve([0.58, 0], [0.5, 0.24], [0.28, 0.6], [0.2, 1])];
const eightTop = (from: number, to: number) => arc(0.31, 0.235, 0.255, 0.235, from, to);
const eightBase = (from: number, to: number) => arc(0.31, 0.735, 0.31, 0.265, from, to);
const nineStem = curve([0.64, 0.32], [0.64, 0.72], [0.47, 1], [0.13, 0.98]);

const DIGITS: readonly Digit[] = [
  { w: 0.62, lines: [arc(0.31, 0.5, 0.31, 0.5, 270, -90)], ride: [arc(0.31, 0.5, 0.31, 0.5, 270, -270)] },
  { w: 0.25, lines: [[[0, 0.17], [0.25, 0], [0.25, 1]]], ride: [[[0.25, 0], [0.25, 1]]] },
  { w: 0.62, lines: [two], ride: [two] },
  { w: 0.61, lines: [three], ride: [three] },
  { w: 0.74, lines: [fourSlope, fourPole], ride: [fourSlope, fourPole] },
  { w: 0.63, lines: [five], ride: [five] },
  { w: 0.64, lines: [[...sixStem, ...arc(0.32, 0.68, 0.32, 0.32, 180, -180)]], ride: [[...sixStem, ...arc(0.32, 0.68, 0.32, 0.32, 180, -270)]] },
  { w: 0.58, lines: [seven], ride: [seven] },
  {
    w: 0.62,
    lines: [eightTop(0, 360), eightBase(0, 360)],
    ride: [[...eightTop(270, 90), ...eightBase(270, 630), ...eightTop(90, -270), ...eightBase(270, 450)]],
  },
  { w: 0.64, lines: [[...arc(0.32, 0.32, 0.32, 0.32, 360, 0), ...nineStem]], ride: [[...arc(0.32, 0.32, 0.32, 0.32, 300, 0), ...nineStem]] },
];

/** 타는 길 한 토막: 점마다 지금까지의 길이 */
export interface Lane {
  pts: Pt[];
  at: number[];
  len: number;
}

export interface NumeralShape {
  n: number;
  /** 가운데 선의 폭 (높이는 1) */
  w: number;
  lines: Pt[][];
  lanes: Lane[];
  /** 다 타는 데 걸리는 시간에 맞추는 빠르기 */
  rate: number;
}

function lane(pts: Pt[]): Lane {
  const clean = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4);
  const at = [0];
  for (let i = 1; i < clean.length; i++)
    at.push(at[i - 1] + Math.hypot(clean[i][0] - clean[i - 1][0], clean[i][1] - clean[i - 1][1]));
  return { pts: clean, at, len: at[at.length - 1] };
}

/** 높이 y 에서의 빠르기: 아래로 갈수록 빨라진다 (고리를 도로 올라갈 때는 느려진다) */
const coast = (y: number) => Math.sqrt(1.1 + 5.2 * clamp(y, 0, 1));

/** 길을 다 타는 시간: 긴 숫자일수록 길지만, 짧은 1 도 타는 맛이 나게 */
const rideTime = (len: number) => 0.5 + 0.3 * len;

const shapes = new Map<number, NumeralShape>();

export function numeralShape(n: number): NumeralShape {
  const hit = shapes.get(n);
  if (hit) return hit;
  let x = 0;
  const lines: Pt[][] = [];
  const lanes: Lane[] = [];
  const digits = String(n).split("").map(Number);
  digits.forEach((d, i) => {
    const g = DIGITS[d];
    const move = (ps: Pt[]) => ps.map(([px, py]) => [px + x, py] as const);
    lines.push(...g.lines.map(move));
    lanes.push(...g.ride.map((r) => lane(move(r))));
    x += g.w + (i < digits.length - 1 ? DIGIT_GAP : 0);
  });
  let time = 0;
  let len = 0;
  for (const l of lanes) {
    len += l.len;
    for (let i = 1; i < l.pts.length; i++)
      time += (l.at[i] - l.at[i - 1]) / coast((l.pts[i][1] + l.pts[i - 1][1]) / 2);
  }
  const shape = { n, w: x, lines, lanes, rate: time / rideTime(len) };
  shapes.set(n, shape);
  return shape;
}

/** 숫자 n 을 타고 내려가는 시간(초). 다른 숫자를 누른 친구(back)는 조금 빨리 내려간다 */
export function rideSeconds(n: number, back: boolean): number {
  const len = numeralShape(n).lanes.reduce((sum, l) => sum + l.len, 0);
  return rideTime(len) / (back ? QUICK : 1);
}

/** 길을 s 만큼 간 자리와 가는 쪽 */
function along(l: Lane, s: number): { x: number; y: number; dx: number; dy: number } {
  const v = clamp(s, 0, l.len);
  let i = 1;
  while (i < l.at.length - 1 && l.at[i] < v) i++;
  const span = l.at[i] - l.at[i - 1] || 1;
  const t = (v - l.at[i - 1]) / span;
  const a = l.pts[i - 1];
  const b = l.pts[i];
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / span, dy: (b[1] - a[1]) / span };
}

/* ---------- 자리 잡기 ---------- */

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export interface SlideSpot {
  shape: NumeralShape;
  /** 가운데 선의 왼쪽 위 */
  x: number;
  y: number;
  /** 누르는 자리 */
  cell: { x: number; y: number; w: number; h: number };
}

export interface SlideLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 친구 크기 · 미끄럼틀을 탈 때의 크기 비율 */
  s: number;
  small: number;
  /** 숫자 가운데 선의 높이(px) */
  u: number;
  slides: SlideSpot[];
  /** 친구가 기다리는 구름 (발밑 가운데) */
  perch: { x: number; y: number };
  /** 병아리와 말풍선 자리 */
  guide: { x: number; y: number; w: number; h: number };
  /** 물 높이 */
  water: number;
  /** 물에 뜬 친구들의 자리 */
  berths: number[];
}

/**
 * 화면(폭 w · 높이 h)에 숫자 미끄럼틀(nums)을 되도록 크게 놓는다. 숫자는 모두 같은 크기다.
 * 세로 화면은 위에 병아리와 기다리는 친구, 가운데 미끄럼틀, 아래 물. 가로 화면은 병아리와 친구가 왼쪽
 */
export function slideLayout(w: number, h: number, nums: number[]): SlideLayout {
  const wide = w > h * 1.15;
  const poolH = clamp(h * (wide ? 0.2 : 0.155), 58, 180);
  const s = wide ? clamp(Math.min(h * 0.235, w * 0.1), 56, 150) : clamp(Math.min(w * 0.19, h * 0.125), 52, 150);
  const water = h - poolH;
  const headH = s * 1.52;
  const headW = clamp(w * 0.25, s * 2.6, 340);
  const zone = wide
    ? { x: headW, y: 8, w: w - headW - 12, h: water - 16 }
    : { x: 8, y: headH + 4, w: w - 16, h: water - headH - 16 };
  const shapesOf = nums.map(numeralShape);
  const outer = (i: number) => shapesOf[i].w + TRACK;
  const all = nums.map((_, i) => i);
  const plans = nums.length > 2 ? [[all], [all.slice(0, 2), all.slice(2)]] : [[all]];
  const wideOf = (r: number[]) => r.reduce((sum, i) => sum + outer(i), 0);
  /** 이 줄 나누기로 놓을 수 있는 가장 큰 숫자 */
  const fit = (rows: number[][]) =>
    Math.min(
      ...rows.map((r) => zone.w / (wideOf(r) + (r.length - 1) * APART + 0.1)),
      zone.h / (rows.length * (1 + TRACK + LIP) + (rows.length - 1) * ROW_GAP + 0.04),
    );
  const rows = plans.reduce((a, b) => (fit(b) > fit(a) * 1.12 ? b : a));
  const u = Math.min(fit(rows), wide ? 400 : 440);
  const rowH = u * (1 + TRACK + LIP);
  // 남는 자리는 숫자 사이와 가장자리에 고르게
  const pad = Math.max(0, zone.h - rowH * rows.length) / (rows.length + 1);
  const slides: SlideSpot[] = [];
  rows.forEach((r, ri) => {
    const used = wideOf(r) * u;
    const space = r.length > 1 ? clamp((zone.w - used) / (r.length + 1), APART * u, Math.max(APART, 0.75) * u) : 0;
    let x = zone.x + (zone.w - used - space * (r.length - 1)) / 2;
    const y = zone.y + pad * (ri + 1) + rowH * ri;
    r.forEach((i) => {
      const ow = outer(i) * u;
      const cx = x + ow / 2;
      const cw = Math.min(ow + (space || u * 0.5) * 0.94, zone.w);
      const reach = Math.min(pad / 2, u * 0.12);
      slides[i] = {
        shape: shapesOf[i],
        x: x + (TRACK / 2) * u,
        y: y + (TRACK / 2) * u,
        cell: { x: cx - cw / 2, y: y - reach, w: cw, h: rowH + reach * 2 },
      };
      x += ow + space;
    });
  });
  return {
    w,
    h,
    wide,
    s,
    small: clamp((u * 0.36) / s, 0.42, 1),
    u,
    slides,
    perch: wide ? { x: headW * 0.5, y: water - s * 0.62 } : { x: w - s * 1.02, y: headH - s * 0.44 },
    guide: wide ? { x: 6, y: 0, w: headW - 10, h: Math.min(s * 1.35, water - s * 1.7) } : { x: 6, y: 0, w: w - s * 2.05, h: headH - s * 0.16 },
    water,
    berths: [0.17, 0.5, 0.83].map((k) => k * w),
  };
}

/* ---------- 움직임 ---------- */

const TAU = Math.PI * 2;
/** 떨어지는 빠르기 (친구 크기 s 에 대한 비율) */
const GRAVITY = 30;
/** 구름에서 미끄럼틀로 · 끊긴 길을 건널 때 · 물에서 구름으로 뛰는 시간 */
const HOP_S = 0.36;
const GAP_S = 0.24;
const BACK_S = 0.62;
/** 다른 숫자를 탄 친구는 조금 빨리 내려간다 */
const QUICK = 1.35;
/** 고무 오리가 물에 떠 있는 시간 */
const DUCK_S = 2.6;
const DUCK_MAX = 6;

export type RiderKind = "friend" | "duck";

export interface Rider {
  id: string;
  kind: RiderKind;
  at: "wait" | "hop" | "ride" | "fall" | "swim" | "gone";
  /** 몸 가운데 · 빠르기 · 기울기 · 크기 */
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  k: number;
  /** 납작해지고 늘어나는 정도 */
  q: number;
  qv: number;
  /** 타는(탈) 미끄럼틀 · 길 토막 · 간 길이 · 빠르기 */
  slide: number;
  lane: number;
  s: number;
  rate: number;
  /** 물에 빠지면 도로 구름으로 튕겨 올라간다 */
  back: boolean;
  /** 폴짝: 진행 · 시간 · 떠난 자리 · 닿을 자리 · 높이 · 크기 · 다음에 할 일 */
  t: number;
  dur: number;
  from: { x: number; y: number; k: number; r: number };
  to: { x: number; y: number; k: number };
  arc: number;
  next: "wait" | "ride" | "swim" | "gone";
  /** 물에 떠 있을 자리(layout.berths 의 번호) · 물에 있은 시간 */
  berth: number | null;
  age: number;
}

export interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  tone: number;
}

const COLS = 48;

export class SlidePark {
  layout: SlideLayout | null = null;
  riders: Rider[] = [];
  drops: Drop[] = [];
  /** 물결: 칸마다의 높이와 빠르기 */
  wave = new Float32Array(COLS + 1);
  private speed = new Float32Array(COLS + 1);
  /** 친구를 밀어 올리는 물기둥 */
  jet: { x: number; h: number; id: string } | null = null;
  /** 미끄럼틀마다 물길이 난 만큼 (0~1) 과 사라지는 정도 */
  trail: { n: number; on: number }[] = [];
  /** 잔물결의 크기 (볼풀은 0) */
  lull = 1;
  /** 동작 줄이기 설정 */
  still = false;
  clock = 0;
  on: {
    splash?: (r: Rider, power: number) => void;
    back?: (r: Rider) => void;
    hop?: (r: Rider) => void;
    start?: (r: Rider) => void;
  } = {};

  rider(id: string) {
    return this.riders.find((r) => r.id === id);
  }

  setSlides(count: number) {
    this.trail = Array.from({ length: count }, () => ({ n: 0, on: 0 }));
  }

  private blank(id: string, kind: RiderKind, x: number, y: number, k: number): Rider {
    return {
      id, kind, at: "wait", x, y, vx: 0, vy: 0, r: 0, k, q: 0, qv: 0, slide: -1, lane: 0, s: 0, rate: 1, back: false,
      t: 0, dur: 1, from: { x, y, k, r: 0 }, to: { x, y, k }, arc: 0, next: "wait", berth: null, age: 0,
    };
  }

  private leap(r: Rider, to: Rider["to"], dur: number, arc: number, next: Rider["next"]) {
    // 여러 바퀴 돈 몸은 가까운 쪽으로 바로 선다
    r.r -= Math.round(r.r / TAU) * TAU;
    r.at = "hop";
    r.t = 0;
    r.dur = dur;
    r.from = { x: r.x, y: r.y, k: r.k, r: r.r };
    r.to = to;
    r.arc = arc;
    r.next = next;
    if (this.jet?.id === r.id && next !== "wait") this.jet = null;
  }

  /** 새 친구가 화면 밖에서 구름으로 폴짝 */
  arrive(id: string) {
    const l = this.layout;
    if (!l) return;
    const r = this.blank(id, "friend", l.wide ? -l.s : l.w + l.s * 0.8, l.perch.y - l.s * 0.5, 1);
    this.riders.push(r);
    this.leap(r, this.seat(), 0.5, l.s * 0.7, "wait");
  }

  private seat() {
    const l = this.layout!;
    return { x: l.perch.x, y: l.perch.y - l.s * 0.5, k: 1 };
  }

  /** 미끄럼틀 slide 의 꼭대기로 뛰어가 탄다. back 이면 물에 빠진 다음 구름으로 돌아온다 */
  ride(id: string, slide: number, back: boolean) {
    const r = this.rider(id);
    const l = this.layout;
    if (!r || !l) return;
    const sp = l.slides[slide];
    if (!sp) return;
    r.slide = slide;
    r.lane = 0;
    r.s = 0;
    r.back = back;
    r.berth = null;
    r.rate = sp.shape.rate * (back ? QUICK : 1);
    const p = sp.shape.lanes[0].pts[0];
    this.trail[slide] = { n: 0, on: 1 };
    this.leap(r, { x: sp.x + p[0] * l.u, y: sp.y + p[1] * l.u, k: r.kind === "duck" ? 1 : l.small }, HOP_S, l.s * 0.8, "ride");
  }

  /** 고무 오리가 미끄럼틀 꼭대기에서 뿅 나와 내려간다 */
  duck(id: string, slide: number) {
    const l = this.layout;
    const sp = l?.slides[slide];
    if (!l || !sp) return;
    const ducks = this.riders.filter((r) => r.kind === "duck" && r.at !== "gone");
    if (ducks.length >= DUCK_MAX) ducks[0].at = "gone";
    const p = sp.shape.lanes[0].pts[0];
    const r = this.blank(id, "duck", sp.x + p[0] * l.u, sp.y + p[1] * l.u - l.s * 0.5, 0.2);
    this.riders.push(r);
    this.ride(id, slide, false);
    r.dur = 0.2;
    r.arc = l.s * 0.2;
  }

  /** 제자리에서 폴짝 (v: 친구 크기에 대한 빠르기) */
  bounce(id: string, v = 4) {
    const r = this.rider(id);
    const l = this.layout;
    if (!r || !l) return;
    if (r.at === "wait") {
      r.vy = -v * l.s;
    } else if (r.at === "swim") {
      r.vy = -v * l.s * 1.15;
      this.splash(r.x, 0.3);
    }
  }

  /** 물에 떠 있던 친구들이 화면 밖으로 나간다 */
  leave() {
    const l = this.layout;
    if (!l) return;
    this.jet = null;
    this.riders.forEach((r) => {
      if (r.kind === "duck") r.at = "gone";
      else if (r.at !== "gone") {
        const right = r.x > l.w / 2;
        this.leap(r, { x: right ? l.w + l.s : -l.s, y: l.water - l.s * 0.6, k: r.k }, 0.42, l.s * 1.1, "gone");
      }
    });
  }

  /** x 자리의 물이 솟고 물방울이 튄다 (power 0~1) */
  splash(x: number, power: number) {
    const l = this.layout;
    if (!l) return;
    const c = clamp((x / l.w) * COLS, 0, COLS);
    for (let i = 0; i <= COLS; i++) {
      const d = ((i - c) * l.w) / COLS / l.s;
      this.speed[i] += power * l.s * 13 * Math.exp(-d * d * 2.4) * (d === 0 ? 1 : Math.cos(Math.min(3, Math.abs(d) * 2.2)));
    }
    if (this.still) return;
    const n = Math.round(5 + power * 17);
    for (let i = 0; i < n && this.drops.length < 90; i++) {
      const a = (Math.random() - 0.5) * 1.5;
      const v = l.s * (4 + Math.random() * 7) * (0.5 + power * 0.75);
      this.drops.push({
        x: x + a * l.s * 0.3,
        y: l.water,
        vx: Math.sin(a) * v,
        vy: -Math.cos(a) * v,
        size: l.s * (0.035 + Math.random() * 0.075) * (0.75 + power * 0.4),
        tone: Math.random(),
      });
    }
  }

  /** x 자리의 물 높이 */
  surface(x: number) {
    const l = this.layout;
    if (!l) return 0;
    const f = clamp((x / l.w) * COLS, 0, COLS - 0.001);
    const i = Math.floor(f);
    const live = this.wave[i] + (this.wave[i + 1] - this.wave[i]) * (f - i);
    const lull = this.still ? 0 : Math.sin(x / (l.s * 0.75) + this.clock * 1.7) * l.s * 0.022 * this.lull + Math.sin(x / (l.s * 1.9) - this.clock * 1.1) * l.s * 0.03 * this.lull;
    return l.water - live + lull;
  }

  /** 물결이 잔잔한가 (그림이 물을 덜 자주 그린다) */
  calm() {
    if (this.drops.length > 0 || this.jet) return false;
    for (let i = 0; i <= COLS; i += 3) if (Math.abs(this.wave[i]) > 0.6 || Math.abs(this.speed[i]) > 6) return false;
    return true;
  }

  advance(dt: number) {
    const l = this.layout;
    if (!l) return;
    let left = Math.min(dt, 0.1);
    while (left > 0) {
      const h = Math.min(left, 1 / 90);
      this.step(h, l);
      left -= h;
    }
    this.riders = this.riders.filter((r) => r.at !== "gone");
  }

  private step(h: number, l: SlideLayout) {
    this.clock += h;
    this.ripple(h, l);
    this.trail.forEach((t, i) => {
      const busy = this.riders.some((r) => r.slide === i && (r.at === "ride" || r.at === "hop"));
      if (!busy && t.on > 0) t.on = Math.max(0, t.on - h * 1.6);
    });
    for (const r of this.riders) {
      r.qv += (-240 * r.q - 15 * r.qv) * h;
      r.q += r.qv * h;
      if (r.at === "wait") this.stand(r, h, l);
      else if (r.at === "hop") this.fly(r, h);
      else if (r.at === "ride") this.slideOn(r, h, l);
      else if (r.at === "fall") this.fall(r, h, l);
      else if (r.at === "swim") this.swim(r, h, l);
    }
    if (this.jet) {
      const j = this.jet;
      const r = this.rider(j.id);
      const up = r && r.at === "hop" && r.next === "wait" && r.t < 0.42;
      j.h = up ? Math.max(0, l.water - r.y - l.s * 0.2) : j.h - h * l.s * 11;
      if (j.h <= 0 && !up) this.jet = null;
    }
  }

  private ripple(h: number, l: SlideLayout) {
    const w = this.wave;
    const v = this.speed;
    for (let i = 0; i <= COLS; i++) {
      const a = w[Math.max(0, i - 1)];
      const b = w[Math.min(COLS, i + 1)];
      v[i] += ((a + b - 2 * w[i]) * 420 - w[i] * 34 - v[i] * 2.7) * h;
    }
    const top = l.s * 0.75;
    for (let i = 0; i <= COLS; i++) w[i] = clamp(w[i] + v[i] * h, -top * 0.7, top);
    for (const d of this.drops) {
      d.vy += GRAVITY * 0.9 * l.s * h;
      d.x += d.vx * h;
      d.y += d.vy * h;
    }
    if (this.drops.length) this.drops = this.drops.filter((d) => d.y < l.water + 6 || d.vy < 0);
  }

  private stand(r: Rider, h: number, l: SlideLayout) {
    const seat = this.seat();
    r.vy += GRAVITY * l.s * h;
    r.y += r.vy * h;
    if (r.y >= seat.y) {
      if (r.vy > l.s * 2.4) r.qv += 2.6;
      r.y = seat.y;
      r.vy = 0;
    }
    r.x += (seat.x - r.x) * Math.min(1, h * 12);
    r.r += (0 - r.r) * Math.min(1, h * 12);
    r.k += (1 - r.k) * Math.min(1, h * 12);
  }

  private fly(r: Rider, h: number) {
    r.t = Math.min(1, r.t + h / r.dur);
    const t = r.t;
    r.x = r.from.x + (r.to.x - r.from.x) * t;
    r.y = r.from.y + (r.to.y - r.from.y) * t - r.arc * 4 * t * (1 - t);
    r.k = r.from.k + (r.to.k - r.from.k) * t;
    r.r = r.from.r * (1 - t);
    if (t < 1) return;
    if (r.next === "gone") r.at = "gone";
    else if (r.next === "wait") {
      r.at = "wait";
      r.vy = 0;
      r.slide = -1;
      r.qv += 3;
      this.on.back?.(r);
    } else {
      r.at = "ride";
      r.qv += 2;
      if (r.lane === 0) this.on.start?.(r);
      else this.on.hop?.(r);
    }
  }

  private slideOn(r: Rider, h: number, l: SlideLayout) {
    const sp = l.slides[r.slide];
    const la = sp?.shape.lanes[r.lane];
    if (!sp || !la) {
      r.at = "fall";
      return;
    }
    const p = along(la, r.s);
    const v = coast(p.y) * r.rate * (r.lane < sp.shape.lanes.length - 1 ? 1.15 : 1);
    r.s += v * h;
    const q = along(la, r.s);
    r.x = sp.x + q.x * l.u;
    r.y = sp.y + q.y * l.u;
    // 발이 가는 쪽을 향한다
    const want = Math.atan2(q.dy, q.dx) - Math.PI / 2;
    const turn = want - r.r - Math.round((want - r.r) / TAU) * TAU;
    r.r += (this.still ? 0 : turn) * Math.min(1, h * 26);
    r.k += ((r.kind === "duck" ? 1 : l.small) - r.k) * Math.min(1, h * 10);
    const done = sp.shape.lanes.slice(0, r.lane).reduce((sum, x) => sum + x.len, 0) + Math.min(r.s, la.len);
    const total = sp.shape.lanes.reduce((sum, x) => sum + x.len, 0);
    const tr = this.trail[r.slide];
    if (tr) {
      tr.n = Math.max(tr.n, done / total);
      tr.on = 1;
    }
    if (r.s < la.len) return;
    const nextLane = sp.shape.lanes[r.lane + 1];
    if (nextLane) {
      r.lane += 1;
      r.s = 0;
      const a = nextLane.pts[0];
      this.leap(r, { x: sp.x + a[0] * l.u, y: sp.y + a[1] * l.u, k: r.k }, GAP_S, l.u * 0.22, "ride");
      return;
    }
    // 끝에서 가던 쪽으로 튀어나간다. 물 밖으로 나가지 않게 옆으로 가는 빠르기만 맞춘다
    r.at = "fall";
    r.vx = q.dx * v * l.u * 0.8;
    r.vy = q.dy * v * l.u * 0.6;
    const g = GRAVITY * l.s;
    const drop = Math.max(1, l.water - r.y);
    const time = (-r.vy + Math.sqrt(r.vy * r.vy + 2 * g * drop)) / g;
    const land = clamp(r.x + r.vx * time, l.s * 0.6, l.w - l.s * 0.6);
    r.vx = (land - r.x) / Math.max(0.05, time);
  }

  private fall(r: Rider, h: number, l: SlideLayout) {
    r.vy += GRAVITY * l.s * h;
    r.x += r.vx * h;
    r.y += r.vy * h;
    const want = 0;
    const turn = want - r.r - Math.round((want - r.r) / TAU) * TAU;
    r.r += turn * Math.min(1, h * 7);
    if (r.y < l.water) return;
    const power = r.kind === "duck" ? 0.32 : r.back ? 0.5 : 1;
    r.at = "swim";
    r.age = 0;
    r.vy = Math.min(r.vy, l.s * 9);
    r.vx *= 0.25;
    r.r -= Math.round(r.r / TAU) * TAU;
    this.splash(r.x, power);
    this.on.splash?.(r, power);
  }

  private swim(r: Rider, h: number, l: SlideLayout) {
    r.age += h;
    if (r.kind === "friend" && r.back && r.age > 0.2) {
      this.splash(r.x, 0.4);
      this.jet = { x: r.x, h: 0, id: r.id };
      r.back = false;
      this.leap(r, this.seat(), BACK_S, Math.max(l.s * 0.8, Math.abs(l.perch.y - r.y) * 0.16), "wait");
      return;
    }
    const k = r.kind === "duck" ? 1 : 0.94;
    // 물에 뜬다: 물결을 따라 오르내린다
    const float = this.surface(r.x) - l.s * (r.kind === "duck" ? 0.12 : r.back ? 0.1 : 0.42);
    r.vy += ((float - r.y) * 90 - r.vy * 9) * h;
    r.y += r.vy * h;
    const goal = r.berth === null ? r.x : (l.berths[r.berth] ?? r.x);
    r.vx += ((goal - r.x) * 9 - r.vx * 4.6) * h;
    r.x += r.vx * h;
    const tilt = this.still ? 0 : clamp((this.surface(r.x + l.s * 0.3) - this.surface(r.x - l.s * 0.3)) / (l.s * 0.6), -0.35, 0.35);
    r.r += (tilt - r.r) * Math.min(1, h * 6);
    r.k += (k - r.k) * Math.min(1, h * 9);
    if (r.kind === "duck" && r.age > DUCK_S) {
      r.k -= h * 5 * (r.age - DUCK_S + 0.3);
      if (r.k < 0.08) r.at = "gone";
    }
  }
}
