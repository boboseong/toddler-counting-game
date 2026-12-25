import type { ScoopLevel, ScoopPlan } from "./data";

/*
 * 아이스크림 하나 더: 화면 짜임(자리·크기)과 가게의 셈. DOM 을 모른다.
 * 콘은 모두 판매대 윗면(top)에 서고 덩이의 높이(step)가 같아서, 나란히 선 친구보다 한 덩이 많은지 적은지가 높이로 보인다.
 */

/** 통의 수 (아이는 아무 맛이나 고른다) */
export const TUBS = 3;
/** 준비한 맛의 수 (그림은 art/scoop 의 FLAVORS) */
export const FLAVOR_COUNT = 8;

/* ---------- 자리 ---------- */

export interface ScoopSpot {
  /** 콘의 가운데 */
  x: number;
  /** 창문 한 칸 */
  left: number;
  width: number;
  /** 숫자판의 가운데 */
  plate: { x: number; y: number };
  /** 친구의 가운데 · 발바닥 */
  friend: { x: number; y: number };
}

export interface ScoopLayout {
  w: number;
  h: number;
  /** 가로 화면: 친구가 창문 안에서 제 콘 옆에 서고, 통은 오른쪽에 있다. 세로 화면: 친구가 콘 아래에 서고, 통은 아래에 있다 */
  land: boolean;
  /** 가게의 오른쪽 끝 (세로 화면이면 화면 너비) */
  shopW: number;
  /** 차양의 높이 · 판매대 윗면 · 가게 벽의 아래 끝 · 길바닥 */
  awning: number;
  top: number;
  foot: number;
  /** 가장 높이 쌓일 때의 덩이 수 */
  most: number;
  /** 덩이의 지름 · 한 덩이의 높이 · 콘이 판매대 위로 나온 높이 */
  ball: number;
  step: number;
  cone: number;
  plate: number;
  friend: number;
  spots: ScoopSpot[];
  tray: { x: number; y: number; w: number; h: number };
  /** 통의 가운데 */
  tubs: { x: number; y: number }[];
  tub: number;
  /** 병아리의 가운데 · 발바닥 */
  chick: { x: number; y: number; s: number };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 겹쳐 쌓은 덩이 하나가 차지하는 높이 (지름의 배) */
const STEP = 0.66;
/** 맨 아래 덩이가 콘에 묻히는 만큼 뺀, 콘 끝에서 덩이 가운데까지 (지름의 배) */
const SEAT = 0.26;
const CONE = 0.62;

/**
 * spots: 한 판에 서는 친구 수, most: 가장 높이 쌓일 때의 덩이 수 (넘치게 얹은 한 덩이까지).
 */
export function scoopLayout(w: number, h: number, spots: number, most: number): ScoopLayout {
  const land = w > h * 1.15;
  /** 덩이 most 개를 콘에 얹은 높이는 지름의 이만큼 */
  const tall = CONE + SEAT + 0.5 + STEP * (most - 1);
  const tubs: { x: number; y: number }[] = [];

  if (land) {
    const trayW = clamp(w * 0.235, 136, 330);
    const shopW = w - trayW;
    const side = clamp(w * 0.012, 6, 22);
    const slot = (shopW - side * 2) / spots;
    const front = clamp(h * 0.2, 50, 128);
    const top = h - front;
    const plate = Math.min(front * 0.78, slot * 0.42);
    const awning = clamp(h * 0.075, 18, 56);
    const friend = Math.min(slot * 0.64, h * 0.38, 210);
    const ball = Math.min((top - awning - h * 0.03) / tall, slot * 0.42, 118);
    // 통은 오른쪽에 위에서 아래로, 병아리는 그 왼쪽 아래에
    const tub = Math.min((h - 12) / TUBS, trayW * 0.62);
    for (let i = 0; i < TUBS; i++) tubs.push({ x: w - tub * 0.5 - 6, y: 6 + (h - 12) * ((i + 0.5) / TUBS) });
    const chick = Math.min(trayW - tub * 0.86, h * 0.34);
    return {
      w,
      h,
      land,
      shopW,
      awning,
      top,
      foot: h,
      most,
      ball,
      step: ball * STEP,
      cone: ball * CONE,
      plate,
      friend,
      spots: Array.from({ length: spots }, (_, i) => {
        const left = side + slot * i;
        const x = left + slot * 0.745;
        return { x, left, width: slot, plate: { x, y: top + front * 0.52 }, friend: { x: left + slot * 0.31, y: top + friend * 0.13 } };
      }),
      tray: { x: shopW, y: 0, w: trayW, h },
      tubs,
      tub,
      chick: { x: shopW + chick * 0.54, y: h - 4, s: chick },
    };
  }

  const trayH = clamp(h * 0.2, 92, 220);
  const side = clamp(w * 0.012, 3, 14);
  const slot = (w - side * 2) / spots;
  const foot = h - trayH - clamp(h * 0.012, 4, 14);
  const friend = Math.min(slot * 1.04, h * 0.15, 200);
  const plate = Math.min(slot * 0.57, h * 0.086, 104);
  // 귀가 긴 친구가 와도 숫자판을 가리지 않게
  const top = foot - friend * 1.02 - plate * 1.2;
  const awning = clamp(h * 0.065, 24, 66);
  // 말풍선이 덩이 위에 뜰 자리를 남긴다
  const ball = Math.min((top - awning - clamp(h * 0.085, 46, 84)) / tall, slot * 0.74, 124);
  const chick = Math.min(trayH * 0.86, w * 0.26);
  const tub = Math.min((w - chick * 0.94 - 8) / TUBS, trayH * 0.98);
  const first = w - 4 - tub * TUBS;
  for (let i = 0; i < TUBS; i++) tubs.push({ x: first + tub * (i + 0.5), y: h - trayH * 0.5 });
  return {
    w,
    h,
    land,
    shopW: w,
    awning,
    top,
    foot,
    most,
    ball,
    step: ball * STEP,
    cone: ball * CONE,
    plate,
    friend,
    spots: Array.from({ length: spots }, (_, i) => {
      const left = side + slot * i;
      const x = left + slot / 2;
      return { x, left, width: slot, plate: { x, y: top + plate * 0.69 }, friend: { x, y: foot } };
    }),
    tray: { x: 0, y: h - trayH, w, h: trayH },
    tubs,
    tub,
    chick: { x: first / 2, y: h - trayH * 0.12, s: chick },
  };
}

/** 아래에서 i 번째(0부터) 덩이의 가운데 높이 */
export const ballY = (l: ScoopLayout, i: number) => l.top - l.cone - l.ball * SEAT - l.step * i;

/** 덩이 n 개를 쌓은 꼭대기의 높이 (0이면 콘의 끝) */
export const topOf = (l: ScoopLayout, n: number) => (n > 0 ? ballY(l, n - 1) - l.ball / 2 : l.top - l.cone);

/* ---------- 가게의 셈 ---------- */

/** 덩이 하나. from: 처음부터 있던 것 · 옆 친구 것을 따라 온 것 · 담아 온 것 · 아이가 통에서 떠 준 것 */
export interface Ball {
  id: number;
  flavor: number;
  from: "here" | "copy" | "base" | "tub";
  /** 따라 온 것은 몇 번째로 오는지, 떠 준 것은 어느 통에서 왔는지 */
  k: number;
}

export interface Stand {
  /** 이 친구가 받을 수 (맨 처음 친구는 들고 온 수) */
  goal: number;
  /** 앞 친구보다 하나 더(1) · 하나 적게(-1). 맨 처음 친구는 0 */
  op: 0 | 1 | -1;
  balls: Ball[];
  came: boolean;
  /** 딱 맞게 받았다 */
  done: boolean;
  /** 다 먹어서 숫자만 남았다 */
  ate: boolean;
}

export class ScoopShop {
  stands: Stand[] = [];
  /** 지금 손님 */
  at = 0;
  private plan: ScoopPlan = { first: 1, ops: [], bases: [] };
  private way: ScoopLevel["way"] = "same";
  private ids = 0;

  /** flavors: 처음 친구가 들고 있는 맛 (차례로 되풀이) */
  open(plan: ScoopPlan, way: ScoopLevel["way"], flavors: readonly number[]) {
    this.plan = plan;
    this.way = way;
    this.at = 0;
    let n = plan.first;
    this.stands = [{ goal: n, op: 0, balls: [], came: true, done: true, ate: false }];
    this.stands[0].balls = Array.from({ length: n }, (_, k) => this.make(flavors[k % flavors.length], "here", k));
    for (const op of plan.ops) {
      n += op;
      this.stands.push({ goal: n, op, balls: [], came: false, done: false, ate: false });
    }
  }

  private make(flavor: number, from: Ball["from"], k: number): Ball {
    return { id: ++this.ids, flavor, from, k };
  }

  get now(): Stand {
    return this.stands[this.at];
  }
  /** 바로 앞 친구 */
  get before(): Stand | undefined {
    return this.stands[this.at - 1];
  }
  get last() {
    return this.at >= this.stands.length - 1;
  }
  /** 몇 덩이를 더 얹어야 하는지 (빼야 하면 음수) */
  get need() {
    return this.now.goal - this.now.balls.length;
  }

  /** 다음 친구가 온다 */
  come(): Stand {
    this.at += 1;
    this.now.came = true;
    return this.now;
  }

  /** 새 친구의 콘: 앞 친구와 똑같이 담기거나(same), 비었거나, 조금 담겨 있다 */
  fill(flavors: readonly number[]): Ball[] {
    const s = this.now;
    if (this.way === "same") s.balls = (this.before?.balls ?? []).map((b, k) => this.make(b.flavor, "copy", k));
    else s.balls = Array.from({ length: this.plan.bases[this.at - 1] ?? 0 }, (_, k) => this.make(flavors[k % flavors.length], "base", k));
    return s.balls;
  }

  add(flavor: number, tub: number): Ball {
    const b = this.make(flavor, "tub", tub);
    this.now.balls = [...this.now.balls, b];
    return b;
  }

  /** 맨 위의 한 덩이를 뺀다 */
  take(): Ball | undefined {
    const b = this.now.balls.at(-1);
    if (b) this.now.balls = this.now.balls.slice(0, -1);
    return b;
  }
}
