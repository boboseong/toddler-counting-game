import { memo, useId, useLayoutEffect, useRef, type PointerEvent } from "react";
import { NUM_COLORS } from "../lib/data";
import { reducedMotion } from "../fx/bus";
import { isLowSpec } from "../lib/lowSpec";
import { runScene } from "../lib/sceneLoop";
import {
  CUP_BASE,
  CUP_FULL,
  CUP_TALL,
  CUP_WALL,
  OUTLINE_N,
  bodyPath,
  capacityOf,
  cupArea,
  cupHalf,
  cupLevel,
  innerHalf,
  levelOf,
  newBody,
  outerHalf,
  rimPath,
  shapeBody,
  softShape,
  surfaceAt,
  trunkShape,
  waterPaths,
  type Body,
  type Surface,
  type Warp,
} from "../lib/squish";
import { Face } from "./Face";
import { INK, LINE } from "./palette";
import type { ArtProps, Look, Mood } from "./types";

/*
 * 말랑말랑 코끼리의 그림과 움직임.
 * 속이 비치는 젤리 코끼리가 코로 물을 마시고, 꾹 누르면 길쭉해지거나 납작해지고, 코로 물을 컵에 따라 낸다.
 *
 * 모양은 매 순간 바뀌므로 React 로 다시 그리지 않고, SquishStage 가 한 번에 셈해서 SVG 의 값만 고친다
 * (놀이는 stage.squash(), stage.drink() 처럼 할 일만 알려 준다). 말랑거림 · 물의 출렁임 · 코의 휘어짐은 모두 용수철이다.
 */

/* ---------- 색 ---------- */

export interface Jelly {
  base: string;
  light: string;
  deep: string;
  /** 귓속 */
  inner: string;
  /** 머리 위: 삐죽 머리 · 리본 · 새싹 */
  top: "tuft" | "ribbon" | "sprout";
}

/** 젤리 코끼리: 망고 · 포도 · 멜론 (둘이 나오는 판은 앞의 둘. 이름은 data 의 SQUISH_PAIR) */
export const JELLIES: Jelly[] = [
  { base: "#ffdc7c", light: "#fff9e3", deep: "#eeb02f", inner: "#ffb27a", top: "tuft" },
  { base: "#cdbcf8", light: "#f7f3ff", deep: "#9a7fe3", inner: "#ffb0d4", top: "ribbon" },
  { base: "#a9e3a4", light: "#f0fbec", deep: "#5fbd6a", inner: "#ffb3c1", top: "sprout" },
];

interface Water {
  top: string;
  a: string;
  b: string;
}

/** 물 색: 0 은 보통 물, 1 부터는 색깔 물 (첫 단계에서 컵마다 색이 다르다) */
export const WATERS: Water[] = [
  { top: "#c9efff", a: "#74cff8", b: "#34a5ea" },
  { top: "#c9efff", a: "#74cff8", b: "#34a5ea" },
  { top: "#fff4bd", a: "#ffe172", b: "#fcc233" },
  { top: "#ffd9e8", a: "#ff9fc3", b: "#f2689b" },
  { top: "#d9f8d2", a: "#a0e592", b: "#5fc75c" },
  { top: "#e9dfff", a: "#c3aafc", b: "#9673ec" },
];

/* ---------- 자리 잡기 ---------- */

export interface SquishLayout {
  w: number;
  h: number;
  /** 컵의 윗폭 · 컵 사이 간격 */
  c: number;
  pitch: number;
  /** 보통 모양일 때의 폭과 키 · 벽 두께 · 몸속 넓이 · 물 한 컵의 넓이 */
  bw: number;
  bh: number;
  wall: number;
  cap: number;
  unit: number;
  /** 코끼리마다 컵 줄의 가운데(x) · 발밑(y) · 컵 바닥(y) · 컵 깔개의 폭 */
  xs: number[];
  ground: number;
  shelf: number;
  mat: number;
}

const ASPECT = 1.17;
const WALL_K = 0.036;
/** 길쭉할 때의 키와 납작할 때의 폭 (보통의 몇 배) */
const TALL_K = 1.37;
const FLAT_K = 1.7;
const TALL_W = 0.74;
/** 귀가 몸 옆으로 나온 폭 (보통 폭에 대한 비율, 한쪽) */
const EAR_K = 0.27;
/** 몸속이 이만큼보다 더 차지 않게 (얼굴까지 물이 올라오지 않게) */
const FULL_K = 0.57;

/**
 * 무대 크기에 맞춰 컵과 코끼리의 크기를 정한다.
 * friends: 코끼리 수, most: 배 속에 가장 많이 들어가는 컵 수, row: 한 코끼리 앞에 가장 많이 놓이는 컵 수
 */
export function squishLayout(w: number, h: number, friends: 1 | 2, most: number, row: number): SquishLayout {
  // 둘이면 누구 컵인지 보이게 두 깔개 사이를 띄운다
  const room = friends === 1 ? Math.min(w - 28, 620) : Math.min(w / 2 - 18, 420);
  const gap = 1.14;
  const kappa = capacityOf(1, ASPECT, WALL_K);
  // 컵: 한 줄에 다 놓이고 화면 높이의 1/4 을 넘지 않게
  let c = Math.min(room / (row * gap), (h * 0.25) / CUP_TALL, 92);
  let bw = 0;
  for (let k = 0; k < 40; k++) {
    const cupH = c * CUP_TALL;
    // 길쭉해진 코끼리와 컵이 위아래로 들어가고, 납작해진 코끼리가 옆으로 들어가게
    const byH = (h - cupH - c * 0.3 - 10) / (ASPECT * TALL_K + 0.2);
    const span = friends === 1 ? FLAT_K + EAR_K * 2 : FLAT_K + 0.71 + EAR_K * 4;
    const byW = (w - 6) / span;
    bw = Math.min(byH, byW, 300);
    if ((most * cupArea(c)) / (kappa * bw * bw) <= FULL_K) break;
    c *= 0.97;
  }
  const wall = bw * WALL_K;
  const bh = bw * ASPECT;
  // 세로로 긴 화면은 위가 많이 비니 식탁을 조금 올리고 다리를 보여 준다
  const spare = h - c * CUP_TALL - c * 0.3 - 10 - bw * (ASPECT * TALL_K + 0.2);
  const shelf = h - c * 0.16 - 4 - clamp(spare * 0.32, 0, bw * 0.42);
  const ground = shelf - c * CUP_TALL - c * 0.1 - bw * 0.04;
  const mid = w / 2;
  // 둘이면 컵 두 줄이 서로 알맞게 떨어진다 (넓은 화면에서도 너무 멀어지지 않게)
  const mat = row * c * gap + c * 0.2;
  const apart = friends === 1 ? 0 : Math.min(w * 0.25, Math.max(bw * 1.5, mat / 2 + c * 0.35));
  return {
    w,
    h,
    c,
    pitch: c * gap,
    bw,
    bh,
    wall,
    cap: capacityOf(bw, bh, wall),
    unit: cupArea(c),
    xs: friends === 1 ? [mid] : [mid - apart, mid + apart],
    ground,
    shelf,
    mat,
  };
}

/* ---------- 용수철 ---------- */

interface Spring {
  x: number;
  v: number;
  to: number;
}
const spring = (x = 0): Spring => ({ x, v: 0, to: x });
function pull(s: Spring, k: number, c: number, dt: number) {
  s.v += (k * (s.to - s.x) - c * s.v) * dt;
  s.x += s.v * dt;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** 코의 자세: 쉬기 · 번쩍 · 축 · 컵(번호) */
export type TrunkPose = "rest" | "up" | "droop" | { cup: number; inside: boolean };

interface Layer {
  amt: number;
  water: number;
}

interface Blob {
  u: number;
  /** 1: 뿌리 쪽으로 (마시기), -1: 코끝 쪽으로 (따르기) */
  way: 1 | -1;
  water: number;
}

interface Ele {
  /** 서 있는 곳 (둘이면 모양에 따라 서로 자리를 비켜 준다) */
  spot: Spring;
  /** 서 있는 곳에서 옆으로 벗어난 만큼 (들어오고 나갈 때) */
  slide: Spring;
  shape: Spring;
  press: Spring;
  lean: Spring;
  hop: Spring;
  tilt: Spring;
  bulge: Spring;
  ear: Spring;
  arm: Spring;
  flap: number;
  rip: number;
  tipX: Spring;
  tipY: Spring;
  root: Spring;
  dir: Spring;
  /** 지난번에 그린 코 뿌리의 자리 (몸이 움직인 만큼 코끝도 데리고 간다) */
  baseX: number;
  baseY: number;
  pose: TrunkPose;
  layers: Layer[];
  blobs: Blob[];
  nextBlob: number;
  /** 물이 들어가는 중 (몸속으로 떨어지는 물줄기) · 나가는 중 (컵으로 떨어지는 물줄기) */
  inflow: number;
  outflow: number;
  flowWater: number;
  /** 물을 한 컵씩 나눠 보여 주기: 칸 수 · 지금 짚는 칸 · 얼마나 보이는지 */
  bands: number;
  lit: number;
  bandShow: Spring;
  body: Body;
}

interface CupState {
  on: boolean;
  x: number;
  y: number;
  fill: number;
  water: number;
  glow: boolean;
  pop: Spring;
  shake: number;
  move: { x0: number; y0: number; x1: number; y1: number; t0: number; dur: number; arc: number; gone: boolean } | null;
}

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  water: number;
}

interface Flow {
  ele: number;
  cup: number;
  /** drink: 컵에서 배 속으로 · pour: 배 속에서 컵으로 */
  kind: "drink" | "pour";
  amount: number;
  t0: number;
  dur: number;
  cup0: number;
  moved: number;
  water: number;
  layer: Layer | null;
}

export const MAX_CUPS = 12;
const MAX_LAYERS = 6;
const MAX_DROPS = 18;
/** 물이 코를 지나가는 시간 */
const THROUGH_MS = 130;
/** 코 뿌리의 높이 (키에 대한 비율) */
const ROOT_AT = 0.655;

function newEle(): Ele {
  return {
    spot: spring(NaN),
    slide: spring(),
    shape: spring(),
    press: spring(),
    lean: spring(),
    hop: spring(),
    tilt: spring(),
    bulge: spring(),
    ear: spring(),
    arm: spring(),
    flap: 0,
    rip: 0,
    tipX: spring(0),
    tipY: spring(-40),
    root: spring(-1.6),
    dir: spring(1),
    baseX: 0,
    baseY: 0,
    pose: "rest",
    layers: [],
    blobs: [],
    nextBlob: 0,
    inflow: 0,
    outflow: 0,
    flowWater: 0,
    bands: 0,
    lit: -1,
    bandShow: spring(),
    body: newBody(),
  };
}

function newCup(): CupState {
  return { on: false, x: 0, y: 0, fill: 0, water: 0, glow: false, pop: spring(1), shake: 0, move: null };
}

/* ---------- 무대 ---------- */

export class SquishStage {
  layout: SquishLayout | null = null;
  eles: Ele[] = [newEle(), newEle()];
  cups: CupState[] = Array.from({ length: MAX_CUPS }, newCup);
  private drops: Drop[] = [];
  private flows: Flow[] = [];
  private root: SVGSVGElement | null = null;
  private nodes = new Map<string, SVGElement>();
  private uid = "";
  private stopScene?: () => void;
  private clock = 0;
  private still = false;

  /* ----- 이어 붙이기 ----- */

  bind(root: SVGSVGElement, uid: string) {
    this.root = root;
    this.uid = uid;
    this.nodes.clear();
    root.querySelectorAll<SVGElement>("[data-n]").forEach((el) => this.nodes.set(el.dataset.n ?? "", el));
    this.still = reducedMotion();
    if (this.layout) this.draw();
  }

  start() {
    if (this.stopScene) return;
    this.stopScene = runScene((dt, now) => {
      this.advance(Math.min(dt, 0.05), now);
      this.draw();
    });
  }

  stop() {
    this.stopScene?.();
    this.stopScene = undefined;
  }

  setLayout(l: SquishLayout) {
    const old = this.layout;
    this.layout = l;
    // 화면이 바뀌면 놓여 있던 컵도 새 자리로
    if (old)
      for (const c of this.cups) {
        if (!c.on) continue;
        const near = old.xs.reduce((b, x, i) => (Math.abs(x - c.x) < Math.abs(old.xs[b] - c.x) ? i : b), 0);
        const nx = l.xs[Math.min(near, l.xs.length - 1)] + ((c.x - old.xs[near]) / old.c) * l.c;
        c.x = nx;
        c.y = l.shelf;
        c.move = null;
      }
    if (this.root) this.draw();
  }

  /* ----- 코끼리 ----- */

  amount(i: number): number {
    return this.eles[i].layers.reduce((s, l) => s + l.amt, 0);
  }

  /** 배 속의 물을 바로 정한다 (아래부터 차례로) */
  setWater(i: number, layers: { amt: number; water: number }[]) {
    this.eles[i].layers = layers.map((l) => ({ ...l }));
  }

  /** 판이 시작될 때: 빈 배 · 보통 모양으로 옆에서 들어온다 (from 이 0 이면 제자리에서) */
  enter(i: number, from: number) {
    const e = this.eles[i];
    e.layers = [];
    e.blobs = [];
    e.inflow = e.outflow = 0;
    e.bands = 0;
    e.lit = -1;
    e.bandShow = spring();
    e.shape.to = 0;
    e.press.to = 0;
    e.pose = "rest";
    if (from !== 0) {
      e.shape = spring();
      e.lean = spring();
      e.slide = spring(from);
      e.slide.to = 0;
    }
  }

  leave(i: number, to: number) {
    this.eles[i].slide.to = to;
  }

  /** 모양을 바꾼다: 1 길쭉, -1 납작, 0 보통. from 은 누른 곳 (몸 가운데에서 옆으로 -1 ~ 1) */
  squash(i: number, to: number, from = 0) {
    const e = this.eles[i];
    const jump = to - e.shape.x;
    e.shape.to = to;
    e.shape.v += this.still ? 0 : jump * 5;
    e.lean.v += this.still ? 0 : -from * 3.2;
    e.rip = this.still ? 0 : 0.05;
    e.tilt.v += (from === 0 ? (Math.random() < 0.5 ? -1 : 1) : -from) * 150;
    e.bulge.v += jump * -70;
    e.ear.v += jump * 5;
  }

  /** 움직임 없이 바로 그 모양 · 그 자세로 (멈춘 그림) */
  settle(i: number, shape: number, pose: TrunkPose) {
    const l = this.layout;
    if (!l) return;
    this.placeEles(l);
    const e = this.eles[i];
    e.shape = spring(shape);
    e.ear = spring(shape * 0.9);
    e.arm = spring(pose === "up" ? 1.25 : shape);
    e.pose = pose;
    shapeBody(e.body, shape, l.bh, l.cap, l.wall);
    for (let k = 0; k < 240; k++) this.moveTrunk(i, 1 / 120, l.bw / 176);
  }

  /** 손가락을 따라 모양을 바꾼다 (누른 채 위아래로 끌 때) */
  stretch(i: number, to: number) {
    this.eles[i].shape.to = to;
  }

  /** 누르고 있는 동안 (손가락에 눌린 만큼) */
  hold(i: number, on: boolean) {
    this.eles[i].press.to = on ? 1 : 0;
  }

  pose(i: number, p: TrunkPose) {
    this.eles[i].pose = p;
  }

  jump(i: number, power = 1) {
    const e = this.eles[i];
    if (this.still) return;
    e.hop.v = 5.2 * power;
    e.shape.v -= 2.4 * power;
    e.ear.v += 6;
    e.flap = 1;
  }

  /** 배가 출렁 (물이 남았다고 알려 줄 때) */
  slosh(i: number) {
    const e = this.eles[i];
    e.tilt.v += 260;
    e.lean.v += this.still ? 0 : 1.8;
    e.rip = this.still ? 0 : 0.04;
  }

  /** 배 속의 물을 n 컵으로 나눠 보여 준다 (lit: 지금 짚는 칸, -1 이면 모두 옅게) */
  bands(i: number, n: number, lit: number) {
    const e = this.eles[i];
    if (n > 0) e.bands = n;
    e.lit = lit;
    e.bandShow.to = n > 0 ? 1 : 0;
  }

  /* ----- 컵 ----- */

  /** 한 줄에 k 개를 놓을 때 j 번째 컵의 자리 */
  slot(ele: number, j: number, k: number): { x: number; y: number } {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    return { x: l.xs[ele] + (j - (k - 1) / 2) * l.pitch, y: l.shelf };
  }

  putCup(i: number, at: { x: number; y: number }, fill: number, water: number, pop = true) {
    const c = this.cups[i];
    c.on = true;
    c.x = at.x;
    c.y = at.y;
    c.fill = fill;
    c.water = water;
    c.glow = false;
    c.shake = 0;
    c.move = null;
    c.pop = spring(pop && !this.still ? 0.2 : 1);
    c.pop.to = 1;
  }

  /** from 에서 to 로 폴짝 (gone 이면 닿고 나서 사라진다) */
  hopCup(i: number, from: { x: number; y: number } | null, to: { x: number; y: number }, ms: number, gone = false) {
    const c = this.cups[i];
    c.on = true;
    c.glow = false;
    const f = from ?? { x: c.x, y: c.y };
    c.x = f.x;
    c.y = f.y;
    c.move = { x0: f.x, y0: f.y, x1: to.x, y1: to.y, t0: performance.now(), dur: ms, arc: this.still ? 0 : 46, gone };
  }

  dropCup(i: number) {
    this.cups[i].on = false;
    this.cups[i].glow = false;
  }

  glowCup(i: number, on: boolean) {
    this.cups[i].glow = on;
  }

  pokeCup(i: number) {
    const c = this.cups[i];
    c.pop.v += this.still ? 0 : 6;
    c.shake = this.still ? 0 : 1;
  }

  /* ----- 물 옮기기 ----- */

  /** 컵의 물을 코로 마신다. merge 면 배 속 물에 섞이고, 아니면 새 색 띠가 된다 */
  drink(ele: number, cup: number, ms: number, merge: boolean) {
    const c = this.cups[cup];
    this.flows.push({
      ele,
      cup,
      kind: "drink",
      amount: c.fill,
      t0: performance.now(),
      dur: ms,
      cup0: c.fill,
      moved: 0,
      water: c.water,
      layer: merge ? (this.eles[ele].layers.find((l) => l.water === c.water) ?? null) : null,
    });
  }

  /** 배 속의 맨 위 물 한 컵을 컵에 따른다 */
  pour(ele: number, cup: number, ms: number) {
    const e = this.eles[ele];
    const top = [...e.layers].reverse().find((l) => l.amt > 0.001) ?? null;
    if (!top) return;
    this.cups[cup].water = top.water;
    this.flows.push({
      ele,
      cup,
      kind: "pour",
      amount: Math.min(1 - this.cups[cup].fill, top.amt),
      t0: performance.now(),
      dur: ms,
      cup0: this.cups[cup].fill,
      moved: 0,
      water: top.water,
      layer: top,
    });
  }

  /** 빈 배에서 물방울만 똑 */
  drip(ele: number, water = 0) {
    const l = this.layout;
    if (!l) return;
    const e = this.eles[ele];
    this.drops.push({
      x: this.whereX(ele) + e.tipX.x,
      y: l.ground - e.tipY.x,
      vx: 0,
      vy: 0.02,
      r: l.bw * 0.022,
      life: 1,
      water,
    });
  }

  /** (x, y) 에서 물방울이 튄다 */
  splash(x: number, y: number, water: number, n: number) {
    const l = this.layout;
    if (!l || this.still) return;
    for (let i = 0; i < n && this.drops.length < MAX_DROPS; i++)
      this.drops.push({
        x: x + (Math.random() - 0.5) * l.c * 0.5,
        y,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.12 - Math.random() * 0.14,
        r: l.bw * (0.012 + Math.random() * 0.012),
        life: 1,
        water,
      });
  }

  clearFlows() {
    this.flows = [];
    for (const e of this.eles) {
      e.inflow = e.outflow = 0;
      e.blobs = [];
    }
  }

  /* ----- 한 걸음 ----- */

  private advance(dt: number, now: number) {
    const l = this.layout;
    if (!l) return;
    this.clock += dt;
    this.runFlows(now);
    const u = l.bw / 176;
    const calm = this.still ? 2.4 : 1;
    this.placeEles(l);
    for (let i = 0; i < l.xs.length; i++) this.carryTrunk(i);
    let left = dt;
    while (left > 1e-5) {
      const h = Math.min(1 / 120, left);
      left -= h;
      for (let i = 0; i < l.xs.length; i++) {
        const e = this.eles[i];
        const v0 = e.shape.v;
        pull(e.shape, 130, 8.2 * calm, h);
        const acc = (e.shape.v - v0) / h;
        pull(e.press, 700, 34, h);
        // 컵 쪽으로 조금 기운다
        const cup = typeof e.pose === "object" ? this.cups[e.pose.cup] : null;
        e.lean.to = cup ? clamp((cup.x - this.whereX(i)) / (l.bw * 3), -0.16, 0.16) : 0;
        const lv = e.lean.v;
        pull(e.lean, 120, 9 * calm, h);
        const lacc = (e.lean.v - lv) / h;
        // 폴짝: 땅에 닿으면 멈추고 납작 눌린다
        e.hop.v -= 15 * h;
        e.hop.x += e.hop.v * h;
        if (e.hop.x <= 0) {
          if (e.hop.v < -1.2) e.shape.v += e.hop.v * 0.9;
          e.hop.x = 0;
          e.hop.v = Math.max(0, e.hop.v * -0.28);
        }
        pull(e.slide, 60, 13, h);
        pull(e.spot, 90, 15, h);
        // 물: 몸이 움직이는 반대쪽으로 쏠리고, 눌리면 가운데가 솟았다 가라앉는다
        e.tilt.v += clamp(-lacc * 1.1, -900, 900) * h * u + (e.slide.v * -0.9) * h;
        pull(e.tilt, 105, this.still ? 20 : 2.5, h);
        e.bulge.v += clamp(-acc * 0.42, -700, 700) * h * u;
        pull(e.bulge, 190, this.still ? 26 : 3.4, h);
        e.ear.to = e.shape.x * 0.9;
        pull(e.ear, 90, 7 * calm, h);
        // 팔: 길쭉하면 기지개 켜듯 위로, 납작하면 옆으로, 신나면 만세
        e.arm.to = e.pose === "up" ? 1.25 : e.shape.x;
        pull(e.arm, 110, 9 * calm, h);
        pull(e.bandShow, 160, 22, h);
        this.moveTrunk(i, h, u);
      }
      for (const c of this.cups) if (c.on) pull(c.pop, 320, 15, h);
    }
    for (const e of this.eles) {
      e.rip = Math.max(0, e.rip - dt * 0.055);
      e.flap = Math.max(0, e.flap - dt * 0.7);
      e.tilt.x = clamp(e.tilt.x, -20 * u, 20 * u);
      e.bulge.x = clamp(e.bulge.x, -14 * u, 14 * u);
      for (const b of e.blobs) b.u -= b.way * dt * 3.6;
      e.blobs = e.blobs.filter((b) => b.u > -0.1 && b.u < 1.12);
    }
    for (const c of this.cups) {
      c.shake = Math.max(0, c.shake - dt * 2.6);
      if (!c.move) continue;
      const m = c.move;
      const t = clamp((now - m.t0) / m.dur, 0, 1);
      c.x = lerp(m.x0, m.x1, easeInOut(t));
      c.y = lerp(m.y0, m.y1, easeInOut(t)) - Math.sin(Math.PI * t) * m.arc;
      if (t >= 1) {
        c.move = null;
        if (m.gone) c.on = false;
        else if (!this.still) c.pop.v -= 5;
      }
    }
    const g = 0.0016;
    for (const d of this.drops) {
      const ms = dt * 1000;
      d.vy += g * ms * 0.55;
      d.x += d.vx * ms;
      d.y += d.vy * ms;
      if (d.y > l.shelf - 2) d.life = 0;
    }
    this.drops = this.drops.filter((d) => d.life > 0);
  }

  /** 코끼리가 서 있는 곳 (x) */
  private whereX(i: number): number {
    const e = this.eles[i];
    return e.spot.x + e.slide.x;
  }

  /** 서 있을 곳을 정한다. 둘이면 모양마다 폭이 다르니, 제 컵 앞에 서되 서로 부딪치지 않게 비켜 준다 */
  private placeEles(l: SquishLayout) {
    const n = l.xs.length;
    const half = this.eles.slice(0, n).map((e) => {
      const s = clamp(e.shape.to, -1, 1);
      return (l.bw * (s >= 0 ? lerp(1, TALL_W, s) : lerp(1, FLAT_K, -s))) / 2 + l.bw * EAR_K;
    });
    const to = [...l.xs];
    if (n === 2) {
      const min = 3 + half[0];
      const max = l.w - 3 - half[1];
      to[0] = Math.max(to[0], min);
      to[1] = Math.min(to[1], max);
      let short = (half[0] + half[1]) * 0.98 - (to[1] - to[0]);
      if (short > 0) {
        const a = Math.min(short, to[0] - min);
        to[0] -= a;
        short -= a;
        to[1] += Math.min(short, max - to[1]);
      }
    }
    for (let i = 0; i < n; i++) {
      const p = this.eles[i].spot;
      p.to = to[i];
      if (Number.isNaN(p.x)) p.x = to[i];
    }
  }

  /** 몸이 납작해지거나 길쭉해질 때 코가 허공에 남지 않게, 코 뿌리가 움직인 만큼 코끝도 옮긴다 (컵에 넣은 코는 그대로) */
  private carryTrunk(i: number) {
    const e = this.eles[i];
    const l = this.layout;
    if (!l || e.body.h === 0) return;
    const x = e.lean.x * l.bh * 0.62 * Math.pow(ROOT_AT, 1.5);
    const y = e.body.h * ROOT_AT;
    if (e.baseY > 0 && typeof e.pose !== "object") {
      e.tipX.x += (x - e.baseX) * 0.8;
      e.tipY.x += (y - e.baseY) * 0.86;
    }
    e.baseX = x;
    e.baseY = y;
  }

  /** 코끝이 갈 곳 (몸 기준 px) 으로 휘어 간다 */
  private moveTrunk(i: number, h: number, u: number) {
    const l = this.layout;
    if (!l) return;
    const e = this.eles[i];
    const y0 = e.body.h * ROOT_AT;
    let tx: number;
    let ty: number;
    let dir: number;
    let root = -1.6;
    const sway = this.still || isLowSpec() ? 0 : Math.sin(this.clock * 1.7 + i * 2) * 2.4 * u;
    if (e.pose === "up") {
      tx = 80 * u + sway;
      ty = y0 + 54 * u + sway;
      dir = 1.4;
      root = -0.9;
    } else if (e.pose === "droop") {
      tx = 5 * u + sway;
      ty = y0 - 66 * u;
      dir = -1.35;
    } else if (e.pose === "rest") {
      tx = 37 * u + sway;
      ty = y0 - 33 * u + sway * 0.6;
      dir = 1.05;
    } else {
      const c = this.cups[e.pose.cup];
      const cx = c.x - this.whereX(i);
      const top = l.ground - c.y + l.c * CUP_TALL;
      const water = l.ground - c.y + cupLevel(l.c, c.fill);
      // 옆으로 멀면 컵 위로 넘어갔다가 내려간다
      const far = Math.abs(cx - e.tipX.x);
      const lift = clamp((far - l.c * 0.18) * 0.9, 0, l.c * 0.7);
      tx = cx;
      ty = e.pose.inside ? Math.min(water + l.c * 0.02, top) + lift : top + l.c * 0.16 + lift;
      dir = -Math.PI / 2;
    }
    e.tipX.to = tx;
    e.tipY.to = ty;
    e.root.to = root;
    e.dir.to = dir;
    const k = typeof e.pose === "object" ? 380 : 210;
    const c = typeof e.pose === "object" ? 33 : 20;
    pull(e.tipX, k, c, h);
    pull(e.tipY, k, c, h);
    pull(e.root, k * 0.8, c * 0.9, h);
    pull(e.dir, k * 0.8, c * 0.9, h);
  }

  private runFlows(now: number) {
    for (const e of this.eles) {
      e.inflow = Math.max(0, e.inflow - 0.2);
      e.outflow = Math.max(0, e.outflow - 0.34);
    }
    for (const f of this.flows) {
      const e = this.eles[f.ele];
      const c = this.cups[f.cup];
      const run = (from: number) => clamp((now - f.t0 - from) / f.dur, 0, 1);
      e.flowWater = f.water;
      if (f.kind === "drink") {
        const out = run(0);
        const into = run(THROUGH_MS);
        c.fill = f.cup0 * (1 - out);
        if (into > 0) {
          if (!f.layer) {
            f.layer = { amt: 0, water: f.water };
            e.layers.push(f.layer);
          }
          const want = f.amount * into;
          f.layer.amt += want - f.moved;
          f.moved = want;
          if (into < 1) e.inflow = 1;
        }
        if (out < 1) this.blob(e, 1, now, f.water);
      } else {
        const out = run(0);
        const into = run(THROUGH_MS);
        const want = f.amount * out;
        if (f.layer) f.layer.amt = Math.max(0, f.layer.amt - (want - f.moved));
        f.moved = want;
        c.fill = f.cup0 + f.amount * into;
        if (into > 0 && into < 1) e.outflow = 1;
        if (out < 1) this.blob(e, -1, now, f.water);
      }
    }
    this.flows = this.flows.filter((f) => now - f.t0 < f.dur + THROUGH_MS + 20);
    for (const e of this.eles) e.layers = e.layers.filter((x) => x.amt > 1e-4 || this.flows.some((f) => f.layer === x));
  }

  private blob(e: Ele, way: 1 | -1, now: number, water: number) {
    if (now < e.nextBlob) return;
    e.nextBlob = now + 115;
    e.blobs.push({ u: way > 0 ? 1.05 : -0.05, way, water });
  }

  /* ----- 그리기 ----- */

  private set(name: string, attr: string, value: string) {
    const el = this.nodes.get(name);
    if (el && el.getAttribute(attr) !== value) el.setAttribute(attr, value);
  }

  private show(name: string, on: boolean) {
    const el = this.nodes.get(name);
    const display = on ? "" : "none";
    if (el && el.style.display !== display) el.style.display = display;
  }

  draw() {
    const l = this.layout;
    if (!l || !this.root) return;
    // 처음 나오는 코끼리는 설 자리부터 (둘로 늘어난 판의 둘째도)
    if (l.xs.some((_, i) => Number.isNaN(this.eles[i].spot.x))) this.placeEles(l);
    for (let i = 0; i < l.xs.length; i++) this.drawEle(i, l);
    for (let i = 0; i < MAX_CUPS; i++) this.drawCup(i, l);
    for (let i = 0; i < MAX_DROPS; i++) {
      const d = this.drops[i];
      this.show(`drop-${i}`, !!d);
      if (!d) continue;
      this.set(`drop-${i}`, "cx", d.x.toFixed(1));
      this.set(`drop-${i}`, "cy", d.y.toFixed(1));
      this.set(`drop-${i}`, "r", d.r.toFixed(1));
      this.set(`drop-${i}`, "fill", WATERS[d.water].a);
    }
  }

  private drawEle(i: number, l: SquishLayout) {
    const e = this.eles[i];
    const u = l.bw / 176;
    const t = this.clock;
    // 숨쉴 때마다 외곽선과 물의 경로를 전부 다시 칠하지 않게 한다. 눌렀을 때의 모양 변화는 같다.
    const breath = this.still || isLowSpec() ? 0 : Math.sin(t * 2.1 + i * 1.7) * 0.022;
    const s = softShape(e.shape.x - e.press.x * 0.3 + breath);
    const b = shapeBody(e.body, s, l.bh, l.cap, l.wall);
    const lean = e.lean.x * l.bh * 0.62;
    const rip = e.rip;
    const warp: Warp = (x, y) => {
      const v = clamp(y / b.h, 0, 1);
      return [x * (1 + rip * Math.sin(v * 8.5 - t * 17)) + lean * Math.pow(v, 1.5), y];
    };
    const X = this.whereX(i);
    const Y = l.ground - e.hop.x * l.bh * 0.42;
    const at = `translate(${X.toFixed(1)} ${Y.toFixed(1)})`;
    const N = (n: string) => `${n}-${i}`;
    this.set(N("ele"), "transform", at);
    this.set(N("trunk"), "transform", at);

    // 그림자는 땅에 남는다
    const lift = clamp(e.hop.x, 0, 1);
    this.set(N("shadow"), "cx", X.toFixed(1));
    this.set(N("shadow"), "rx", (b.w * (1.04 - lift * 0.3)).toFixed(1));
    this.set(N("shadow"), "opacity", (0.2 - lift * 0.1).toFixed(2));

    // 몸
    const d = bodyPath(b, warp);
    this.set(N("back"), "d", d);
    this.set(N("skin"), "d", d);
    this.set(N("rim-r"), "d", rimPath(b, warp, 1, 0.1, 0.72, 10 * u));
    this.set(N("rim-l"), "d", rimPath(b, warp, -1, 0.14, 0.34, 10 * u));
    const [gx, gy] = warp(-outerHalf(b, b.h * 0.83) * 0.56, b.h * 0.86);
    this.set(
      N("shine"),
      "transform",
      `translate(${gx.toFixed(1)} ${(-gy).toFixed(1)}) rotate(${(-34 - s * 14).toFixed(1)}) scale(${(b.w / 88).toFixed(3)} ${(b.h / l.bh).toFixed(3)})`,
    );

    // 물: 아래부터 한 겹씩 (위 겹을 먼저 그리고 아래 겹으로 덮는다)
    const total = e.layers.reduce((a, x) => a + x.amt, 0);
    const jig = this.still ? 0 : Math.min(3, Math.abs(e.tilt.v) * 0.012 + e.inflow * 2.2 + e.outflow * 0.8) * u;
    const sf: Surface = { tilt: e.tilt.x, bulge: e.bulge.x, ripple: jig, phase: t * 13 };
    let sum = 0;
    const levels = e.layers.map((x) => (sum += x.amt));
    for (let k = 0; k < MAX_LAYERS; k++) {
      const j = e.layers.length - 1 - k;
      const name = N(`water${k}`);
      if (j < 0) {
        this.show(name, false);
        continue;
      }
      this.show(name, true);
      const damp = k === 0 ? 1 : 0.45 / k;
      const level = levelOf(b, levels[j] * l.unit);
      const p = waterPaths(
        b,
        warp,
        level,
        { tilt: sf.tilt * damp, bulge: sf.bulge * damp, ripple: sf.ripple * damp * 0.6, phase: sf.phase },
        k === 0 ? 5.5 * u : 0,
      );
      this.set(name, "d", p.water);
      this.set(name, "fill", `url(#${this.uid}w${e.layers[j].water})`);
      if (k === 0) {
        this.set(N("top"), "d", p.top);
        this.set(N("top"), "fill", WATERS[e.layers[j].water].top);
      }
    }
    this.show(N("top"), total > 0.02);
    const level = levelOf(b, total * l.unit);

    // 몸속으로 떨어지는 물줄기
    const y0 = b.h * 0.6;
    this.show(N("fall"), e.inflow > 0.05 && y0 > level);
    if (e.inflow > 0.05) {
      const [fx] = warp(0, y0);
      const w = 4.6 * u * e.inflow;
      this.set(
        N("fall"),
        "d",
        `M${fx - w} ${-y0}L${fx - w * 0.8 + Math.sin(t * 30) * u} ${-(level - 3)}L${fx + w * 0.8 + Math.sin(t * 27) * u} ${-(level - 3)}L${fx + w} ${-y0}Z`,
      );
      this.set(N("fall"), "fill", WATERS[e.flowWater].a);
    }
    // 뽀글뽀글
    for (let k = 0; k < 5; k++) {
      const name = N(`bub${k}`);
      const on = total > 0.15 && !this.still && !isLowSpec();
      this.show(name, on);
      if (!on) continue;
      const speed = 0.16 + k * 0.035 + e.inflow * 0.5;
      const life = (t * speed + k * 0.23) % 1;
      const by = lerp(b.wall * 2, level - 4 * u, life);
      const half = innerHalf(b, by) - 9 * u;
      const bx = Math.sin(k * 2.4 + 0.6) * half * 0.8 + Math.sin(t * 3 + k) * 2 * u;
      const [px, py] = warp(bx, by);
      this.set(name, "cx", px.toFixed(1));
      this.set(name, "cy", (-py).toFixed(1));
      this.set(name, "opacity", (Math.sin(Math.PI * life) * 0.75).toFixed(2));
    }

    this.drawBands(i, e, b, warp, l, u, sf);

    // 귀: 길쭉하면 처지고 납작하면 옆으로 퍼진다
    const ev = 0.71;
    for (const side of [-1, 1] as const) {
      const [ex, ey] = warp(side * outerHalf(b, b.h * ev) * 0.93, b.h * ev);
      const idle = isLowSpec() ? 0 : Math.sin(t * 2.3 + i) * 2.2;
      const flap = this.still ? 0 : idle + e.flap * Math.sin(t * 20) * 17;
      const ang = side * (e.ear.x * 11 + flap);
      this.set(
        N(side < 0 ? "ear-l" : "ear-r"),
        "transform",
        `translate(${ex.toFixed(1)} ${(-ey).toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(side * u * (1 - s * 0.05)).toFixed(3)} ${(u * (1 + s * 0.07)).toFixed(3)})`,
      );
    }

    // 팔
    for (const side of [-1, 1] as const) {
      const av = s < 0 ? 0.44 : 0.47;
      const [ax, ay] = warp(side * outerHalf(b, b.h * av) * 0.94, b.h * av);
      const a = clamp(e.arm.x, -1.3, 1.5);
      const wave = e.pose === "up" && !this.still ? Math.sin(t * 13 + side) * 11 : 0;
      const ang = (a >= 0 ? lerp(40, -52, a) : lerp(40, 2, -a)) + wave;
      this.set(
        N(side < 0 ? "arm-l" : "arm-r"),
        "transform",
        `translate(${ax.toFixed(1)} ${(-ay).toFixed(1)}) scale(${(side * u).toFixed(3)} ${u.toFixed(3)}) rotate(${ang.toFixed(1)})`,
      );
    }

    // 발
    const foot = outerHalf(b, b.h * 0.1) * 0.52;
    for (const side of [-1, 1])
      this.set(
        N(side < 0 ? "foot-l" : "foot-r"),
        "transform",
        `translate(${(side * foot).toFixed(1)} ${(-3 * u).toFixed(1)}) scale(${(u * (1 - s * 0.1)).toFixed(3)} ${u.toFixed(3)})`,
      );

    // 얼굴
    const [fx, fy] = warp(0, b.h * 0.745);
    const wide = Math.pow(b.w / (l.bw / 2), 0.4);
    const high = Math.pow(b.h / l.bh, 0.3);
    const tiltFace = e.lean.x * 16;
    this.set(
      N("face"),
      "transform",
      `translate(${fx.toFixed(1)} ${(-fy).toFixed(1)}) rotate(${tiltFace.toFixed(1)}) scale(${(1.52 * u * wide).toFixed(3)} ${(1.52 * u * high).toFixed(3)})`,
    );
    const [hx, hy] = warp(0, b.h);
    this.set(N("hair"), "transform", `translate(${hx.toFixed(1)} ${(-hy).toFixed(1)}) rotate(${(e.lean.x * 40).toFixed(1)}) scale(${u.toFixed(3)})`);

    this.drawTrunk(i, e, b, warp, u, l);
  }

  /** 배 속의 물을 한 컵씩 나눈 칸 (하나, 둘, 셋 짚어 줄 때) */
  private drawBands(i: number, e: Ele, b: Body, warp: Warp, l: SquishLayout, u: number, sf: Surface) {
    const show = clamp(e.bandShow.x, 0, 1);
    for (const g of [`bands-${i}`, `nums-${i}`]) {
      this.show(g, show > 0.02 && e.bands > 0);
      this.set(g, "opacity", show.toFixed(2));
    }
    if (show <= 0.02 || e.bands <= 0) return;
    // 숫자 자리: 길쭉하면 두 발 사이에 한 줄로 쌓고, 납작하면 칸이 얇으니 왼쪽에서 계단처럼 비껴 놓는다
    const flat = clamp(-e.shape.x, 0, 1);
    const first = innerHalf(b, levelOf(b, l.unit * 0.5)) * 0.88;
    let lines = "";
    for (let k = 0; k < MAX_LAYERS; k++) {
      const name = `num-${i}-${k}`;
      const on = k < e.bands && e.lit >= k;
      this.show(name, on);
      if (k >= e.bands) continue;
      const lo = levelOf(b, k * l.unit);
      const hi = levelOf(b, (k + 1) * l.unit);
      const half = innerHalf(b, hi);
      if (k < e.bands - 1) {
        const pts: string[] = [];
        for (let q = 0; q <= 10; q++) {
          const x = half * (q / 5 - 1);
          const damp = (k + 1) / e.bands;
          const [px, py] = warp(x, surfaceAt({ ...sf, tilt: sf.tilt * damp, bulge: sf.bulge * damp, ripple: 0 }, hi, half, x));
          pts.push(`${px.toFixed(1)} ${(-py).toFixed(1)}`);
        }
        lines += `M${pts.join("L")}`;
      }
      if (on) {
        const r = Math.max(8.5, 15 * u * lerp(clamp((hi - lo) / (31 * u), 0.66, 1), 0.86, flat));
        const step = Math.min(r * 2.05, (first - r - 28 * u) / Math.max(1, e.bands - 1));
        const [px, py] = warp((r - first + k * step) * flat, (lo + hi) / 2);
        const big = k === e.lit ? lerp(1.24, 1.12, flat) : 1;
        this.set(name, "transform", `translate(${px.toFixed(1)} ${(-py).toFixed(1)}) scale(${((r / 15) * big).toFixed(3)})`);
      }
    }
    this.set(`lines-${i}`, "d", lines);
    // 지금 짚는 칸은 하얗게 빛난다
    const lit = `lit-${i}`;
    const on = e.lit >= 0 && e.lit < e.bands;
    this.show(lit, on);
    if (on) {
      const lo = levelOf(b, e.lit * l.unit) + (e.lit === 0 ? 0.5 : 0);
      const hi = levelOf(b, (e.lit + 1) * l.unit);
      const pts: string[] = [];
      const rows = 8;
      for (let q = 0; q <= rows; q++) {
        const y = lerp(lo, hi, q / rows);
        const [px, py] = warp(innerHalf(b, y), y);
        pts.push(`${px.toFixed(1)} ${(-py).toFixed(1)}`);
      }
      for (let q = rows; q >= 0; q--) {
        const y = lerp(lo, hi, q / rows);
        const [px, py] = warp(-innerHalf(b, y), y);
        pts.push(`${px.toFixed(1)} ${(-py).toFixed(1)}`);
      }
      this.set(lit, "d", `M${pts.join("L")}Z`);
    }
  }

  private drawTrunk(i: number, e: Ele, b: Body, warp: Warp, u: number, l: SquishLayout) {
    const N = (n: string) => `${n}-${i}`;
    const [x0, y0] = warp(0, b.h * ROOT_AT);
    const bulges = e.blobs.map((k) => ({ u: k.u, size: 0.42 }));
    const sh = trunkShape(
      { x0, y0, x1: e.tipX.x, y1: e.tipY.x, root: e.root.x, dir: e.dir.x, w0: 38 * u, w1: 21 * u },
      bulges,
    );
    this.set(N("snout"), "d", sh.outline);
    this.set(N("fold"), "d", sh.wrinkles);
    const deg = (-e.dir.x * 180) / Math.PI;
    this.set(
      N("hole"),
      "transform",
      `translate(${e.tipX.x.toFixed(1)} ${(-e.tipY.x).toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${u.toFixed(3)})`,
    );
    for (let k = 0; k < 4; k++) {
      const name = N(`sip${k}`);
      const q = e.blobs[k];
      const on = !!q && q.u > 0.02 && q.u < 0.97;
      this.show(name, on);
      if (!on) continue;
      const p = sh.at(q.u);
      this.set(name, "transform", `translate(${p.x.toFixed(1)} ${(-p.y).toFixed(1)}) rotate(${p.deg.toFixed(1)})`);
      this.set(name, "rx", (p.w * 0.46).toFixed(1));
      this.set(name, "ry", (p.w * 0.31).toFixed(1));
      this.set(name, "fill", WATERS[q.water].a);
      this.set(name, "opacity", (0.7 * Math.sqrt(Math.sin(Math.PI * q.u))).toFixed(2));
    }
    // 컵으로 떨어지는 물줄기
    const pouring = e.outflow > 0.04 && typeof e.pose === "object";
    this.show(N("stream"), pouring);
    if (pouring && typeof e.pose === "object") {
      const c = this.cups[e.pose.cup];
      const yb = l.ground - c.y + cupLevel(l.c, c.fill);
      const w = 5.4 * u * e.outflow;
      const xt = e.tipX.x;
      const yt = e.tipY.x - 1;
      const wob = Math.sin(this.clock * 34) * 1.2 * u;
      this.set(
        N("stream"),
        "d",
        `M${(xt - w).toFixed(1)} ${(-yt).toFixed(1)}Q${(xt - w * 0.7 + wob).toFixed(1)} ${(-(yt + yb) / 2).toFixed(1)} ${(xt - w * 0.9).toFixed(1)} ${(-yb).toFixed(1)}L${(xt + w * 0.9).toFixed(1)} ${(-yb).toFixed(1)}Q${(xt + w * 0.7 + wob).toFixed(1)} ${(-(yt + yb) / 2).toFixed(1)} ${(xt + w).toFixed(1)} ${(-yt).toFixed(1)}Z`,
      );
      this.set(N("stream"), "fill", WATERS[e.flowWater].a);
    }
  }

  private drawCup(i: number, l: SquishLayout) {
    const c = this.cups[i];
    this.show(`cupb-${i}`, c.on);
    this.show(`cupf-${i}`, c.on);
    if (!c.on) return;
    const k = clamp(c.pop.x, 0, 1.4);
    const wig = Math.sin(this.clock * 26) * c.shake * 9;
    const at = `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${wig.toFixed(1)}) scale(${(2 - k > 0.3 ? 1 + (k - 1) * -0.35 : 1).toFixed(3)} ${k.toFixed(3)})`;
    this.set(`cupb-${i}`, "transform", at);
    this.set(`cupf-${i}`, "transform", at);
    this.show(`cupg-${i}`, c.glow);
    const wet = c.fill > 0.01;
    this.show(`cupw-${i}`, wet);
    this.show(`cupt-${i}`, wet);
    if (wet) {
      const y = cupLevel(l.c, c.fill);
      const half = cupHalf(l.c, y / (l.c * CUP_TALL));
      const base = cupHalf(l.c, 0);
      const floor = l.c * CUP_WALL;
      const r = Math.min(l.c * 0.1, y - floor);
      this.set(
        `cupw-${i}`,
        "d",
        `M${(-half).toFixed(1)} ${(-y).toFixed(1)}L${(-base).toFixed(1)} ${(-floor - r).toFixed(1)}Q${(-base).toFixed(1)} ${(-floor).toFixed(1)} ${(-base + r).toFixed(1)} ${(-floor).toFixed(1)}L${(base - r).toFixed(1)} ${(-floor).toFixed(1)}Q${base.toFixed(1)} ${(-floor).toFixed(1)} ${base.toFixed(1)} ${(-floor - r).toFixed(1)}L${half.toFixed(1)} ${(-y).toFixed(1)}Z`,
      );
      this.set(`cupw-${i}`, "fill", `url(#${this.uid}w${c.water})`);
      this.set(`cupt-${i}`, "cy", (-y).toFixed(1));
      this.set(`cupt-${i}`, "rx", half.toFixed(1));
      this.set(`cupt-${i}`, "fill", WATERS[c.water].top);
    }
  }
}

/* ---------- 컵 모양 ---------- */

/** 컵의 옆모습 (윗폭 c, 바닥 가운데가 0, 0) */
function cupPath(c: number): string {
  const t = c / 2;
  const b = (c / 2) * CUP_BASE;
  const h = c * CUP_TALL;
  const r = c * 0.13;
  return `M${-t} ${-h}L${-b} ${-r}Q${-b} 0 ${-b + r} 0L${b - r} 0Q${b} 0 ${b} ${-r}L${t} ${-h}`;
}

/** 숫자 카드에 그리는 작은 컵 (빈 컵 · 물이 든 컵) */
export function CupIcon({ full = false, className = "", style }: { full?: boolean; className?: string; style?: React.CSSProperties }) {
  const c = 60;
  const y = cupLevel(c, 1);
  const half = cupHalf(c, CUP_FULL);
  const base = cupHalf(c, 0);
  return (
    <svg viewBox={`${-c / 2 - 6} ${-c * CUP_TALL - 10} ${c + 12} ${c * CUP_TALL + 16}`} className={className} style={style} aria-hidden>
      <path d={cupPath(c)} fill="rgba(255,255,255,0.85)" />
      {full ? (
        <path d={`M${-half} ${-y}L${-base} -8Q${-base} -3 ${-base + 5} -3L${base - 5} -3Q${base} -3 ${base} -8L${half} ${-y}Z`} fill={WATERS[0].a} />
      ) : null}
      <path d={cupPath(c)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <ellipse cx={0} cy={-c * CUP_TALL} rx={c / 2} ry={c * 0.09} fill="rgba(255,255,255,0.9)" stroke={INK} strokeWidth={5} />
    </svg>
  );
}

/* ---------- 그림 ---------- */

const EAR = "M-16 20C-12 46 30 56 54 34C76 13 70 -32 44 -44C22 -54 -8 -40 -16 -14Z";
const ARM = "M-12 -12C6 -17 34 -17 35 0C34 17 6 17 -12 12Z";
const EAR_IN = "M-2 14C4 32 30 38 45 23C59 8 55 -20 38 -28C22 -35 2 -26 -3 -8Z";

/** 머리 위에 얹은 것 (색마다 하나씩이라 누가 누군지 색 말고도 알아본다) */
function TopArt({ kind }: { kind: Jelly["top"] }) {
  const ink = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === "tuft")
    return (
      <path
        d="M-9 1C-13 -9 -18 -12 -23 -13M0 0C0 -11 -1 -16 -5 -23M9 1C11 -8 15 -13 21 -15"
        fill="none"
        {...ink}
        strokeWidth={4.2}
      />
    );
  if (kind === "ribbon")
    return (
      <g transform="translate(-20 5) rotate(-18)">
        <path d="M0 0C-10 -16 -28 -16 -27 0C-28 14 -10 14 0 0Z" fill="#7cc7ff" {...ink} />
        <path d="M0 0C10 -16 28 -16 27 0C28 14 10 14 0 0Z" fill="#7cc7ff" {...ink} />
        <circle r={6} fill="#4ea9ef" {...ink} />
      </g>
    );
  return (
    <g>
      <path d="M0 2C0 -8 -1 -12 0 -17" fill="none" {...ink} strokeWidth={4} />
      <path d="M0 -16C-6 -30 -22 -31 -27 -24C-23 -13 -9 -10 0 -16Z" fill="#7ccf62" {...ink} />
      <path d="M0 -16C5 -31 20 -34 27 -27C24 -15 10 -10 0 -16Z" fill="#9be27c" {...ink} />
    </g>
  );
}

/* ---------- 코끼리 한 마리의 조각 (자리와 모양은 SquishStage 가 정한다) ---------- */

interface PartProps {
  /** 몇 번째 코끼리인지 */
  i: number;
  jelly: Jelly;
  /** 크기 (보통 폭 176 이 1) · 선 굵기 */
  u: number;
  line: number;
}

function JellyDefs({ uid, i, jelly: c }: { uid: string; i: number; jelly: Jelly }) {
  return (
    <>
      <linearGradient id={`${uid}back${i}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.base} />
        <stop offset="0.38" stopColor={c.base} />
        <stop offset="0.62" stopColor={c.light} />
        <stop offset="1" stopColor={c.light} />
      </linearGradient>
      <radialGradient id={`${uid}skin${i}`} cx="0.42" cy="0.5" r="0.68">
        <stop offset="0" stopColor={c.base} stopOpacity="0" />
        <stop offset="0.62" stopColor={c.base} stopOpacity="0.16" />
        <stop offset="0.86" stopColor={c.deep} stopOpacity="0.34" />
        <stop offset="1" stopColor={c.deep} stopOpacity="0.6" />
      </radialGradient>
      <linearGradient id={`${uid}limb${i}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={c.base} />
        <stop offset="1" stopColor={c.deep} />
      </linearGradient>
    </>
  );
}

function WaterDefs({ uid }: { uid: string }) {
  return (
    <>
      {WATERS.map((w, i) => (
        <linearGradient key={i} id={`${uid}w${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={w.a} />
          <stop offset="1" stopColor={w.b} />
        </linearGradient>
      ))}
    </>
  );
}

/** 귀 · 팔 · 비치는 몸과 물 · 발 · 얼굴 */
function JellyBody({ i, uid, jelly: c, u, line, mood, look }: PartProps & { uid: string; mood: Mood; look?: Look }) {
  const limb = { fill: `url(#${uid}limb${i})`, stroke: INK, strokeWidth: line / u, strokeLinejoin: "round" as const };
  return (
    <>
      {(["ear-l", "ear-r"] as const).map((n) => (
        <g key={n} data-n={`${n}-${i}`}>
          <path d={EAR} {...limb} />
          <path d={EAR_IN} fill={c.inner} opacity={0.75} />
          <path d="M6 -30Q24 -42 40 -32" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
        </g>
      ))}
      {(["arm-l", "arm-r"] as const).map((n) => (
        <g key={n} data-n={`${n}-${i}`}>
          <path d={ARM} {...limb} />
          {[-6.5, 0, 6.5].map((y) => (
            <ellipse key={y} cx={y === 0 ? 30.5 : 28.5} cy={y} rx={2.7} ry={2.5} fill="#fff" opacity={0.9} />
          ))}
        </g>
      ))}
      <path data-n={`back-${i}`} fill={`url(#${uid}back${i})`} />
      {/* 물: 맨 위 겹 · 물낯 · 아래 겹들 (위 겹을 아래 겹이 덮는다) */}
      <path data-n={`water0-${i}`} />
      <path data-n={`top-${i}`} opacity={0.95} />
      {Array.from({ length: MAX_LAYERS - 1 }, (_, k) => (
        <path key={k} data-n={`water${k + 1}-${i}`} />
      ))}
      <path data-n={`fall-${i}`} />
      {Array.from({ length: 5 }, (_, k) => (
        <circle key={k} data-n={`bub${k}-${i}`} r={(2.4 + (k % 3) * 1.1) * u} fill="#fff" />
      ))}
      <g data-n={`bands-${i}`} style={{ display: "none" }}>
        <path data-n={`lit-${i}`} fill="#fff" opacity={0.5} />
        <path
          data-n={`lines-${i}`}
          fill="none"
          stroke="#fff"
          strokeWidth={3.4 * u}
          strokeLinecap="round"
          strokeDasharray={`${8 * u} ${7 * u}`}
        />
      </g>
      <path data-n={`skin-${i}`} fill={`url(#${uid}skin${i})`} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      <path data-n={`rim-r-${i}`} fill="none" stroke="#fff" strokeWidth={6 * u} strokeLinecap="round" opacity={0.42} />
      <path data-n={`rim-l-${i}`} fill="none" stroke="#fff" strokeWidth={5 * u} strokeLinecap="round" opacity={0.36} />
      <g data-n={`shine-${i}`}>
        <ellipse rx={19 * u} ry={9.5 * u} fill="#fff" opacity={0.85} />
        <circle cx={-25 * u} cy={9 * u} r={4.4 * u} fill="#fff" opacity={0.75} />
      </g>
      {(["foot-l", "foot-r"] as const).map((n) => (
        <g key={n} data-n={`${n}-${i}`}>
          <ellipse rx={25} ry={12.5} {...limb} />
          {[-12, 0, 12].map((x) => (
            <path key={x} d={`M${x - 4.6} ${x === 0 ? 8.6 : 6.8}Q${x} ${x === 0 ? 0 : -1} ${x + 4.6} ${x === 0 ? 8.6 : 6.8}Z`} fill="#fff" opacity={0.9} />
          ))}
        </g>
      ))}
      <g data-n={`hair-${i}`}>
        <TopArt kind={c.top} />
      </g>
      <g data-n={`face-${i}`}>
        <Face x={0} y={0} s={1} mood={mood} look={look} mouthDy={15} />
      </g>
    </>
  );
}

function JellyTrunk({ i, jelly: c, u, line }: PartProps) {
  return (
    <>
      <path data-n={`stream-${i}`} opacity={0.95} />
      <path data-n={`snout-${i}`} fill={c.base} stroke={INK} strokeWidth={line} strokeLinejoin="round" strokeLinecap="round" />
      {[0, 1, 2, 3].map((k) => (
        <ellipse key={k} data-n={`sip${k}-${i}`} />
      ))}
      <path data-n={`fold-${i}`} fill="none" stroke={c.deep} strokeWidth={2.6 * u} strokeLinecap="round" />
      <g data-n={`hole-${i}`}>
        <ellipse cx={2} rx={3.2} ry={6.6} fill={c.deep} />
      </g>
      {/* 배 속의 물을 셀 때의 숫자 (발과 코에 가리지 않게 맨 앞) */}
      <g data-n={`nums-${i}`} style={{ display: "none" }}>
        {Array.from({ length: MAX_LAYERS }, (_, k) => (
          <g key={k} data-n={`num-${i}-${k}`}>
            <circle r={15} fill={NUM_COLORS[k % NUM_COLORS.length]} stroke="#fff" strokeWidth={3} />
            <text textAnchor="middle" dominantBaseline="central" y={1} fontSize={19} fill="#fff" style={{ fontFamily: "var(--font-kid)" }}>
              {k + 1}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}

interface SceneProps {
  stage: SquishStage;
  layout: SquishLayout;
  friends: 1 | 2;
  /** 코끼리마다의 색 (JELLIES 번호) · 표정 · 보는 곳 */
  jellies: number[];
  moods: Mood[];
  looks: (Look | undefined)[];
  onCup: (i: number) => void;
  onBody: (i: number, e: PointerEvent<SVGGElement>, kind: "down" | "move" | "up") => void;
}

/**
 * 코끼리와 컵이 있는 무대.
 * 여기서는 자리만 만들어 두고, 모양과 자리는 stage 가 매 순간 고친다 (표정과 색만 React 로 바뀐다)
 */
export const SquishScene = memo(function SquishScene({
  stage,
  layout,
  friends,
  jellies,
  moods,
  looks,
  onCup,
  onBody,
}: SceneProps) {
  const raw = useId();
  const uid = `sq${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);
  const l = layout;
  const u = l.bw / 176;
  const line = clamp(LINE * u * 1.25, 2.4, 5);
  const ink = { stroke: INK, strokeWidth: line, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  useLayoutEffect(() => {
    stage.setLayout(layout);
  }, [stage, layout]);

  useLayoutEffect(() => {
    if (!ref.current) return;
    stage.bind(ref.current, uid);
    stage.start();
    return () => stage.stop();
  }, [stage, uid, friends]);

  const eles = Array.from({ length: friends }, (_, i) => i);
  const cups = Array.from({ length: MAX_CUPS }, (_, i) => i);
  const cup = cupPath(l.c);
  const cupLine = clamp(l.c * 0.055, 2.2, 4.4);
  const rim = l.c * 0.075;

  // 식탁: 코끼리가 뒤쪽에 서고 컵은 앞쪽에 놓인다
  const tw = Math.min(l.w - 2, Math.max(l.pitch * 5.6, l.bw * (friends === 1 ? 2.5 : 4.9)));
  const tx = (l.w - tw) / 2;
  const ty = l.ground - 15 * u;
  const tb = l.shelf + l.c * 0.14;
  const legW = clamp(tw * 0.085, 18, 40);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${l.w} ${l.h}`}
      width={l.w}
      height={l.h}
      className="block overflow-visible"
      style={{ touchAction: "none" }}
      aria-hidden
    >
      <defs>
        {jellies.map((j, i) => (
          <JellyDefs key={i} uid={uid} i={i} jelly={JELLIES[j]} />
        ))}
        <WaterDefs uid={uid} />
        <linearGradient id={`${uid}wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6bd" />
          <stop offset="1" stopColor="#f7cf95" />
        </linearGradient>
      </defs>

      {/* 식탁 (올라간 만큼 다리가 보인다) */}
      {l.h - tb > 16
        ? [tx + tw * 0.13, tx + tw * 0.87].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={l.h - 3} rx={legW * 1.15} ry={6} fill="#2f6b3a" opacity={0.18} />
              <path
                d={`M${x - legW / 2} ${tb - 8}L${x - legW * 0.38} ${l.h - 12}Q${x - legW * 0.36} ${l.h - 4} ${x} ${l.h - 4}Q${x + legW * 0.36} ${l.h - 4} ${x + legW * 0.38} ${l.h - 12}L${x + legW / 2} ${tb - 8}Z`}
                fill="#dba765"
                {...ink}
              />
            </g>
          ))
        : null}
      <rect x={tx} y={ty + 11} width={tw} height={tb - ty} rx={24} fill="#c98f52" {...ink} />
      <rect x={tx} y={ty} width={tw} height={tb - ty} rx={24} fill={`url(#${uid}wood)`} {...ink} />
      <path
        d={`M${tx + 26} ${ty + (tb - ty) * 0.36}h${tw * 0.3}M${tx + tw * 0.56} ${ty + (tb - ty) * 0.24}h${tw * 0.32}M${tx + tw * 0.2} ${ty + (tb - ty) * 0.84}h${tw * 0.5}`}
        stroke="#e5b273"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.7}
      />
      {/* 컵 깔개: 코끼리와 같은 색이라 둘일 때 누구 컵인지 안다 */}
      {eles.map((i) => (
        <g key={i}>
          <rect
            x={l.xs[i] - l.mat / 2}
            y={l.shelf - l.c * 0.46}
            width={l.mat}
            height={l.c * 0.56}
            rx={l.c * 0.22}
            fill={JELLIES[jellies[i]].base}
            stroke={JELLIES[jellies[i]].deep}
            strokeWidth={cupLine}
          />
          <rect
            x={l.xs[i] - l.mat / 2 + l.c * 0.1}
            y={l.shelf - l.c * 0.37}
            width={l.mat - l.c * 0.2}
            height={l.c * 0.38}
            rx={l.c * 0.15}
            fill="none"
            stroke={JELLIES[jellies[i]].light}
            strokeWidth={cupLine * 0.7}
            strokeDasharray={`${l.c * 0.12} ${l.c * 0.1}`}
            opacity={0.9}
          />
        </g>
      ))}

      {eles.map((i) => (
        <g key={i}>
          <ellipse data-n={`shadow-${i}`} cy={l.ground + 2} ry={9 * u} fill="#7a4b1e" opacity={0.2} />
          <g
            data-n={`ele-${i}`}
            data-ele={i}
            style={{ cursor: "pointer", touchAction: "none" }}
            onPointerDown={(e) => onBody(i, e, "down")}
            onPointerMove={(e) => onBody(i, e, "move")}
            onPointerUp={(e) => onBody(i, e, "up")}
            onPointerCancel={(e) => onBody(i, e, "up")}
          >
            <JellyBody i={i} uid={uid} jelly={JELLIES[jellies[i]]} u={u} line={line} mood={moods[i]} look={looks[i]} />
          </g>
        </g>
      ))}

      {/* 컵 (뒤) */}
      {cups.map((i) => (
        <g key={i} data-n={`cupb-${i}`} style={{ display: "none" }} className="pointer-events-none">
          <g data-n={`cupg-${i}`}>
            <path className="animate-pulse" d={`${cup}Z`} fill="#fde047" stroke="#f59e0b" strokeWidth={cupLine + 13} strokeLinejoin="round" />
          </g>
          <ellipse cx={l.c * 0.05} cy={l.c * 0.01} rx={l.c * 0.47} ry={l.c * 0.085} fill="#7a4b1e" opacity={0.2} />
          <path d={`${cup}Z`} fill="#fff" opacity={0.62} />
          <ellipse cy={-l.c * CUP_TALL} rx={l.c / 2} ry={rim} fill="#eaf7ff" stroke={INK} strokeWidth={cupLine} />
          <path data-n={`cupw-${i}`} />
          <ellipse data-n={`cupt-${i}`} ry={rim * 0.82} />
        </g>
      ))}

      {/* 코는 컵 속까지 들어간다 */}
      {eles.map((i) => (
        <g key={i} data-n={`trunk-${i}`} className="pointer-events-none">
          <JellyTrunk i={i} jelly={JELLIES[jellies[i]]} u={u} line={line} />
        </g>
      ))}

      {/* 컵 (앞) · 누르는 곳 */}
      {cups.map((i) => (
        <g key={i} data-n={`cupf-${i}`} data-cup={i} style={{ display: "none", cursor: "pointer" }} onPointerDown={() => onCup(i)}>
          <rect x={-l.pitch / 2} y={-l.c * CUP_TALL - l.c * 0.3} width={l.pitch} height={l.c * CUP_TALL + l.c * 0.5} fill="transparent" />
          <path d={cup} fill="none" stroke={INK} strokeWidth={cupLine} strokeLinejoin="round" strokeLinecap="round" />
          <path
            d={`M${-l.c * 0.33} ${-l.c * CUP_TALL * 0.78}L${-l.c * 0.29} ${-l.c * CUP_TALL * 0.34}`}
            stroke="#fff"
            strokeWidth={l.c * 0.075}
            strokeLinecap="round"
            opacity={0.85}
          />
          <path d={`M${-l.c / 2} ${-l.c * CUP_TALL}A${l.c / 2} ${rim} 0 0 0 ${l.c / 2} ${-l.c * CUP_TALL}`} fill="none" stroke={INK} strokeWidth={cupLine} />
        </g>
      ))}

      {Array.from({ length: MAX_DROPS }, (_, i) => (
        <circle key={i} data-n={`drop-${i}`} style={{ display: "none" }} className="pointer-events-none" stroke="#fff" strokeWidth={1} />
      ))}
    </svg>
  );
});

/* ---------- 멈춘 그림 (홈 카드 · 고르는 카드) ---------- */

/** 100 × 100 칸에 서 있는 코끼리 한 마리의 자리 (bw: 보통 모양일 때의 폭) */
function stillLayout(bw: number): SquishLayout {
  const wall = bw * WALL_K;
  const cap = capacityOf(bw, bw * ASPECT, wall);
  return { w: 100, h: 100, c: 20, pitch: 22, bw, bh: bw * ASPECT, wall, cap, unit: cap, xs: [50], ground: 93, shelf: 98, mat: 0 };
}

interface JellyArtProps extends ArtProps {
  /** JELLIES 번호 */
  jelly: number;
  /** 1 길쭉 · -1 납작 · 0 보통 */
  shape?: number;
  /** 배 속에 물이 찬 만큼 (0 ~ 1) */
  water?: number;
  pose?: "rest" | "up";
  bw?: number;
}

/** 움직이지 않는 젤리 코끼리. 놀이와 같은 셈으로 한 번만 그린다 */
export function JellyArt({ jelly, shape = 0, water = 0, pose = "rest", bw = 58, mood = "idle", look }: JellyArtProps) {
  const raw = useId();
  const uid = `ja${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);
  const u = bw / 176;
  useLayoutEffect(() => {
    if (!ref.current) return;
    const stage = new SquishStage();
    stage.setLayout(stillLayout(bw));
    stage.settle(0, shape, pose);
    if (water > 0) stage.setWater(0, [{ amt: water, water: 0 }]);
    stage.bind(ref.current, uid);
  }, [uid, shape, water, pose, bw]);
  return (
    <svg ref={ref} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <JellyDefs uid={uid} i={0} jelly={JELLIES[jelly]} />
        <WaterDefs uid={uid} />
      </defs>
      <g data-n="ele-0">
        <JellyBody i={0} uid={uid} jelly={JELLIES[jelly]} u={u} line={LINE} mood={mood} look={look} />
      </g>
      <g data-n="trunk-0">
        <JellyTrunk i={0} jelly={JELLIES[jelly]} u={u} line={LINE} />
      </g>
    </svg>
  );
}

/** 놀이 카드 그림: 물을 마시고 납작해진 포도 젤리 코끼리 */
export function SquishIcon({ mood = "happy", look }: ArtProps) {
  return <JellyArt jelly={1} shape={-0.45} water={0.46} pose="up" bw={57} mood={mood} look={look} />;
}

/** 윤곽 점의 수 (시험할 때 쓴다) */
export const SQUISH_POINTS = OUTLINE_N;
