/*
 * 첨벙첨벙 목욕탕의 자리와 움직임 (화면과 무관한 셈만. 그림은 art/bath, 규칙은 games/BathGame).
 *
 * 친구 한 명이 물에 들어오면 물이 꼭 한 칸 올라가고, 한 명이 나가면 꼭 한 칸 내려간다. 눈금은 벤치에 앉은 오리들의 수만큼 있다.
 * 오리는 제 숫자의 눈금 자리(선반)로 뛰어들고, 물이 거기까지 오면 둥둥 뜬다. 물이 모자라면 선반에 앉은 채로,
 * 물이 넘치면 물속에 잠긴 채로 있어서 얼마나 틀렸는지가 그대로 보인다.
 */

/** 물결을 나누어 셈하는 칸 수 */
const COLS = 36;
/** 떨어지는 빠르기 (친구 크기/초²) */
const GRAVITY = 30;
const TAU = Math.PI * 2;

/** 친구가 판자에서 물까지 뛰는 시간 · 사다리를 오르는 시간 */
const JUMP_S = 0.52;
const CLIMB_S = 0.62;
/** 오르기 시작해서 이만큼 지나면 몸이 물 밖으로 나온다 */
const OUT_AT = 0.42;
/** 오리가 벤치와 목욕탕 사이를 뛰는 시간 */
const HOP_S = 0.4;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- 자리 ---------- */

export interface BathSlot {
  x: number;
  /** 물낯에서 이만큼 뒤쪽(위)에 뜬다 */
  up: number;
  k: number;
  back: boolean;
}

export interface BathLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 친구 크기 · 벤치에 앉은 오리 크기 · 물에 들어간 오리 크기 */
  s: number;
  d: number;
  t: number;
  /** 눈금 한 칸 (친구 한 명이 밀어 올리는 물 높이) */
  gap: number;
  lo: number;
  hi: number;
  /** 가장 낮은 눈금의 높이 */
  base: number;
  /** 물이 담기는 안쪽 */
  tub: { l: number; r: number; top: number; bottom: number };
  /** 눈금이 적힌 왼쪽 기둥 · 오른쪽 기둥의 폭 */
  post: number;
  wall: number;
  /** 물낯의 앞뒤 깊이 */
  depth: number;
  /** 오리가 앉는 선반의 가운데 */
  peg: number;
  slots: BathSlot[];
  /** 뛰어내리는 판자: 왼쪽 끝 · 발이 닿는 높이 · 두께 · 친구가 서는 자리 */
  deck: { x: number; y: number; thick: number; stand: number };
  ladder: number;
  bench: { x: number; w: number; y: number; thick: number };
  /** 벤치에 앉은 오리의 가운데 */
  seats: number[];
  chick: { x: number; y: number; s: number };
  bubble: { x: number; y: number; w: number; h: number };
}

/** 눈금 n 의 높이 (물에 들어간 친구가 n 명일 때의 물낯) */
export const markY = (l: BathLayout, n: number) => l.base - (n - l.lo) * l.gap;

/**
 * 세로 화면은 위에 병아리와 판자, 가운데 목욕탕, 아래에 오리 벤치.
 * 가로 화면은 왼쪽에 병아리와 벤치, 오른쪽에 목욕탕을 높이 끝까지.
 * lo~hi: 벤치에 앉은 오리의 수 · crowd: 이 판에 다섯 명이 넘게 들어올 수 있다 (두 줄로 뜬다)
 */
export function bathLayout(w: number, h: number, lo: number, hi: number, crowd: boolean): BathLayout {
  const wide = w > h * 1.12;
  const ducks = hi - lo + 1;
  const cw = wide ? Math.min(w * 0.55, h * 1.42) : Math.min(w, h * 0.74);
  const x0 = wide ? w - cw - Math.max(0, (w - cw) * 0.02) : (w - cw) / 2;
  const edge = cw * 0.024;
  const post = clamp(cw * 0.088, 26, 64);
  const wall = cw * 0.035;
  const tl = x0 + edge + post;
  const tr = x0 + cw - edge - wall;

  // 벤치
  const side = wide ? x0 - edge : w;
  const row = wide ? Math.min(side - 10, h * 1.2) : cw - edge * 2;
  const d = Math.min(row / 5, h * (wide ? 0.225 : 0.13)) * 0.97;
  const seatY = h - d * (wide ? 0.4 : 0.36);
  const benchTop = seatY - d;

  // 오리와 사다리 자리를 빼고 남은 폭에 다섯 명이 나란히 뜬다 (머리가 서로 닿을 만큼 바짝)
  const nest = Math.min(d * 0.9, h * 0.13);
  const slotW = (tr - tl - nest * 1.02 - cw * 0.065) / 5;
  const s = Math.min(slotW * 1.68, h * (wide ? 0.215 : 0.135));

  // 가장 높은 눈금: 다 찼을 때 친구들 머리가 판자 바로 아래에 온다
  const thick = s * 0.15;
  const head = s * (crowd ? 0.94 : 0.72);
  const floor = wide ? h - s * 0.4 : benchTop - s * 0.36;
  const least = s * 1.08 + 4;
  const room = floor - least - thick - head;
  const gap = Math.min(room / Math.max(1, ducks - 1), s * (ducks < 5 ? 1.02 : 0.94));
  // 남는 높이는 판자 위, 물 위, 물 아래로 나눈다
  const spare = Math.max(0, room - gap * (ducks - 1));
  const deckY = least + (wide ? 0 : Math.min(spare * 0.3, s * 0.7));
  const top = deckY + thick + s * 0.06;
  const base = floor - spare * (wide ? 0.5 : 0.36);
  const t = Math.min(nest, gap * 1.12, d);

  const from = tl + nest * 1.02;
  const slots: BathSlot[] = [];
  for (let i = 0; i < 10; i++) {
    const back = crowd && i < 5;
    const at = from + slotW * ((i % 5) + 0.5);
    slots.push({ x: at + (crowd ? (back ? -slotW * 0.16 : slotW * 0.06) : -slotW * 0.04), up: back ? s * 0.42 : 0, k: back ? 0.9 : 1, back });
  }

  const pitch = Math.min(row / ducks, d * 1.22);
  const mid = wide ? side / 2 : w / 2;
  const seats = Array.from({ length: ducks }, (_, i) => mid + (i - (ducks - 1) / 2) * pitch);

  const stand = tr - s * (wide ? 1.2 : 1);
  const cs = wide ? clamp(h * 0.32, 60, 190) : clamp(Math.min(cw * 0.235, deckY), 58, 150);
  const chick = wide ? { x: Math.max(cs * 0.6, side * 0.2), y: Math.max(cs + 4, (benchTop + cs) * 0.5), s: cs } : { x: x0 + edge + cs * 0.5, y: deckY + thick * 0.4, s: cs };
  const bx = chick.x + cs * 0.5;
  const bubble = wide
    ? { x: bx, y: chick.y - cs * 0.98, w: side - bx - 6, h: cs * 0.86 }
    : { x: bx, y: Math.max(2, deckY - cs * 0.98), w: stand - s * 0.34 - bx, h: cs * 0.8 };

  return {
    w,
    h,
    wide,
    s,
    d,
    t,
    gap,
    lo,
    hi,
    base,
    tub: { l: tl, r: tr, top, bottom: h },
    post,
    wall,
    depth: s * 0.34,
    peg: tl + nest * 0.53,
    slots,
    deck: { x: stand - s * 0.56, y: deckY, thick, stand },
    ladder: tr - s * 0.38,
    bench: wide ? { x: 4, w: side - 8, y: seatY, thick: h - seatY } : { x: x0 + edge, w: cw - edge * 2, y: seatY, thick: h - seatY },
    seats,
    chick,
    bubble,
  };
}

/* ---------- 움직임 ---------- */

/** tub: 물에 떠 있다 · run/board: 판자로 달려와 서 있다 · jump: 뛰어든다 · ladder: 사다리를 잡고 나가려 한다 · climb/walk: 올라가서 걸어 나간다 */
export type BatherAt = "tub" | "run" | "board" | "jump" | "ladder" | "climb" | "walk" | "gone";

export interface Bather {
  id: string;
  at: BatherAt;
  slot: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  k: number;
  r: number;
  /** 눌렸다 펴지는 정도 (양수: 납작) */
  q: number;
  qv: number;
  t: number;
  from: { x: number; y: number };
  /** 판자에 닿으면 바로 뛴다 */
  hasty: boolean;
  out: boolean;
  age: number;
}

/** bench: 벤치에 앉아 있다 · hop: 뛰는 중 · shelf: 제 눈금의 선반에 있다 · float: 물에 떠 있다 */
export type DuckAt = "bench" | "hop" | "shelf" | "float";

export interface BathDuck {
  n: number;
  seat: number;
  at: DuckAt;
  next: DuckAt;
  x: number;
  y: number;
  vy: number;
  /** 그림 크기 배율 (벤치에서 1) */
  k: number;
  r: number;
  q: number;
  qv: number;
  t: number;
  dur: number;
  arc: number;
  from: { x: number; y: number; k: number };
  to: { x: number; y: number; k: number };
  /** 떠 있을 자리 */
  goal: number;
  age: number;
}

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  tone: number;
}

interface Fizz {
  x: number;
  y: number;
  size: number;
  age: number;
}

export class BathRoom {
  layout: BathLayout | null = null;
  bathers: Bather[] = [];
  ducks: BathDuck[] = [];
  /** 물에 들어간 친구 수 · 그만큼 올라온 물 (움직이는 동안은 소수) */
  count = 0;
  level = 0;
  private rise = 0;
  wave = new Float32Array(COLS + 1);
  speed = new Float32Array(COLS + 1);
  drops: Drop[] = [];
  fizz: Fizz[] = [];
  /** 동작 줄이기 설정 */
  still = false;
  /** 다 같이 물장구를 친다 */
  party = false;
  clock = 0;
  private beat = 0;
  on: {
    /** 판자에 와서 섰다 */
    board?: (b: Bather) => void;
    /** 판자에서 발을 뗐다 */
    leap?: (b: Bather) => void;
    /** 물에 풍덩 */
    land?: (b: Bather) => void;
    /** 물에서 나왔다 */
    out?: (b: Bather) => void;
    /** 오리가 제 눈금에 닿았다 · 벤치로 돌아왔다 */
    shelf?: (d: BathDuck) => void;
    home?: (d: BathDuck) => void;
    /** 다 같이 물장구칠 때 한 번 첨벙 */
    beat?: () => void;
  } = {};

  bather(id: string) {
    return this.bathers.find((b) => b.id === id);
  }

  duck(n: number) {
    return this.ducks.find((d) => d.n === n);
  }

  /** 새 판: 친구 ids 가 물에 떠 있고 오리 seats 가 벤치에 앉아 있다. floating 은 물에 떠 있는 오리 */
  fill(ids: string[], seats: number[], floating: number | null) {
    this.count = ids.length;
    this.level = ids.length;
    this.rise = 0;
    this.party = false;
    this.wave.fill(0);
    this.speed.fill(0);
    this.drops = [];
    this.fizz = [];
    this.bathers = ids.map((id, i) => ({ ...this.blank(id), at: "tub", slot: i }));
    this.ducks = seats.map((n, i) => ({
      n,
      seat: i,
      at: n === floating ? "float" : "bench",
      next: "bench",
      x: 0,
      y: 0,
      vy: 0,
      k: 1,
      r: 0,
      q: 0,
      qv: 0,
      t: 0,
      dur: 1,
      arc: 0,
      from: { x: 0, y: 0, k: 1 },
      to: { x: 0, y: 0, k: 1 },
      goal: 0,
      age: 0,
    }));
    this.settle();
  }

  place(layout: BathLayout) {
    this.layout = layout;
    this.settle();
  }

  /** 화면 크기가 바뀌면 모두 지금 상태의 제자리로 옮긴다 */
  private settle() {
    const l = this.layout;
    if (!l) return;
    this.drops = [];
    this.fizz = [];
    for (const b of this.bathers) {
      if (b.at === "jump") {
        // 뛰던 친구는 바로 물에 들어간 것으로 친다
        this.splashIn(b, l);
      }
      if (b.at === "climb" && !b.out) this.stepOut(b);
      if (b.at === "run") b.x = l.w + l.s * 0.6;
      if (b.at === "board") b.x = l.deck.stand;
      if (b.at === "climb" || b.at === "walk") {
        b.at = "walk";
        b.x = l.ladder;
      }
      if (b.at === "run" || b.at === "board" || b.at === "walk") b.y = l.deck.y - l.s * 0.5;
      if (b.at === "tub" || b.at === "ladder") {
        const spot = l.slots[b.slot];
        b.x = b.at === "ladder" ? l.ladder : spot.x;
        b.y = this.floatAt(b, l);
        b.k = b.at === "ladder" ? 1 : spot.k;
      }
      b.vx = 0;
      b.vy = 0;
    }
    for (const d of this.ducks) {
      if (d.at === "hop") d.at = d.next;
      const to = this.duckSpot(d, d.at, l);
      d.goal = l.peg;
      d.x = to.x;
      d.y = to.y;
      d.k = to.k;
      d.vy = 0;
      d.r = 0;
    }
  }

  private blank(id: string): Bather {
    return { id, at: "gone", slot: 0, x: 0, y: 0, vx: 0, vy: 0, k: 1, r: 0, q: 0, qv: 0, t: 0, from: { x: 0, y: 0 }, hasty: false, out: false, age: 0 };
  }

  /* ---------- 친구 ---------- */

  /** 친구가 오른쪽에서 판자로 달려온다 */
  arrive(id: string) {
    const l = this.layout;
    if (!l) return;
    this.bathers.push({ ...this.blank(id), at: "run", x: l.w + l.s * 0.6, y: l.deck.y - l.s * 0.5 });
  }

  /** 판자에 선 친구가 물로 뛰어든다 (아직 달려오는 중이면 닿자마자) */
  dive(id: string) {
    const b = this.bather(id);
    if (!b) return;
    if (b.at === "run") b.hasty = true;
    else if (b.at === "board") this.leap(b);
  }

  private leap(b: Bather) {
    b.at = "jump";
    b.slot = this.count;
    b.t = 0;
    b.q = 0.2;
    b.qv = -2;
    b.from = { x: b.x, y: b.y };
    this.on.leap?.(b);
  }

  /** 물에 떠 있던 친구가 사다리로 헤엄쳐 가서 손을 흔든다 */
  toLadder(id: string) {
    const b = this.bather(id);
    if (!b) return;
    b.at = "ladder";
    b.age = 0;
  }

  /** 사다리를 타고 올라가 걸어 나간다 */
  climb(id: string) {
    const b = this.bather(id);
    if (!b) return;
    b.at = "climb";
    b.t = 0;
    b.out = false;
    b.from = { x: b.x, y: b.y };
  }

  /** 콕 눌렀을 때 폴짝 */
  poke(id: string, power = 1) {
    const l = this.layout;
    const b = this.bather(id);
    if (!l || !b) return;
    b.qv -= 3 * power;
    if (b.at === "tub") {
      b.vy -= l.s * 4.2 * power;
      this.stir(b.x, 0.22 * power);
    } else if (b.at === "board" || b.at === "ladder") {
      b.vy = -l.s * 4.4 * power;
    }
  }

  /* ---------- 오리 ---------- */

  private duckSpot(d: BathDuck, at: DuckAt, l: BathLayout) {
    if (at === "bench") return { x: l.seats[d.seat], y: l.bench.y - l.d * 0.5, k: 1 };
    const k = l.t / l.d;
    // 떠 있을 때와 같은 높이: 몸 아래쪽이 눈금에 살짝 잠긴다
    if (at === "shelf") return { x: l.peg, y: markY(l, d.n) - l.t * 0.4, k };
    return { x: d.goal || l.peg, y: this.surface(d.goal || l.peg) - l.t * 0.4, k };
  }

  private send(d: BathDuck, next: DuckAt, dur: number, arc: number) {
    const l = this.layout;
    if (!l) return;
    d.at = "hop";
    d.next = next;
    d.t = 0;
    d.dur = dur;
    d.arc = arc;
    d.from = { x: d.x, y: d.y, k: d.k };
    d.to = this.duckSpot(d, next, l);
    d.r = 0;
  }

  /** 오리 n 이 제 눈금으로 뛰어든다 */
  pickDuck(n: number) {
    const l = this.layout;
    const d = this.duck(n);
    if (!l || !d) return;
    d.goal = l.peg;
    this.send(d, "shelf", HOP_S, l.d * (l.wide ? 1.1 : 0.7));
  }

  /** 오리 n 이 벤치로 돌아간다 */
  dropDuck(n: number) {
    const l = this.layout;
    const d = this.duck(n);
    if (!l || !d || d.at === "bench" || (d.at === "hop" && d.next === "bench")) return;
    this.send(d, "bench", HOP_S + 0.06, l.d * 0.8);
  }

  /** 선반에 있던 오리가 물에 뜬다 */
  release(n: number) {
    const d = this.duck(n);
    if (!d) return;
    if (d.at === "hop") d.next = "float";
    else d.at = "float";
    d.qv -= 3;
  }

  pokeDuck(n: number, power = 1) {
    const l = this.layout;
    const d = this.duck(n);
    if (!l || !d) return;
    d.qv -= 3.4 * power;
    if (d.at === "bench") d.vy = -l.d * 4.4 * power;
    if (d.at === "float") {
      d.vy = -l.t * 3 * power;
      this.stir(d.x, 0.18 * power);
    }
  }

  /** 벤치에 남은 오리들도 물로 뛰어들고, 다 같이 물장구친다 */
  splashParty() {
    const l = this.layout;
    if (!l) return;
    this.party = true;
    this.beat = 0;
    const left = this.ducks.filter((d) => d.at !== "float");
    left.forEach((d, i) => {
      const f = left.length === 1 ? 0.6 : i / (left.length - 1);
      d.goal = l.tub.l + l.t * 0.6 + (l.tub.r - l.tub.l - l.t * 1.2) * (0.24 + 0.76 * f);
      this.send(d, "float", HOP_S + 0.1 + i * 0.09, l.d * 1.1);
    });
  }

  /* ---------- 물 ---------- */

  /** x 자리의 물낯 */
  surface(x: number) {
    const l = this.layout;
    if (!l) return 0;
    const f = clamp(((x - l.tub.l) / (l.tub.r - l.tub.l)) * COLS, 0, COLS - 0.001);
    const i = Math.floor(f);
    const live = this.wave[i] + (this.wave[i + 1] - this.wave[i]) * (f - i);
    const lull = this.still ? 0 : Math.sin(x / (l.s * 0.8) + this.clock * 1.6) * l.s * 0.018 + Math.sin(x / (l.s * 2) - this.clock * 1.1) * l.s * 0.02;
    return markY(l, this.level) - live + lull;
  }

  /** 물결만 인다 */
  stir(x: number, power: number) {
    const l = this.layout;
    if (!l) return;
    const wide = l.tub.r - l.tub.l;
    const c = clamp(((x - l.tub.l) / wide) * COLS, 0, COLS);
    for (let i = 0; i <= COLS; i++) {
      const d = ((i - c) * wide) / COLS / l.s;
      this.speed[i] += power * l.s * 11 * Math.exp(-d * d * 2.4) * Math.cos(Math.min(3, Math.abs(d) * 2.2));
    }
  }

  /** x 자리의 물이 솟고 물방울이 튄다 (power 0~1) */
  splash(x: number, power: number) {
    const l = this.layout;
    if (!l) return;
    this.stir(x, power);
    if (this.still) return;
    const n = Math.round(4 + power * 18);
    const y = markY(l, this.level);
    for (let i = 0; i < n && this.drops.length < 90; i++) {
      const a = (Math.random() - 0.5) * 1.5;
      const v = l.s * (4 + Math.random() * 6.5) * (0.5 + power * 0.7);
      this.drops.push({
        x: x + a * l.s * 0.3,
        y,
        vx: Math.sin(a) * v,
        vy: -Math.cos(a) * v,
        size: l.s * (0.035 + Math.random() * 0.07) * (0.75 + power * 0.4),
        tone: Math.random(),
      });
    }
  }

  /** 젖은 몸에서 물이 뚝뚝 */
  private drip(b: Bather, l: BathLayout) {
    if (this.still || this.drops.length > 80) return;
    this.drops.push({
      x: b.x + (Math.random() - 0.5) * l.s * 0.5,
      y: b.y + l.s * 0.4,
      vx: (Math.random() - 0.5) * l.s,
      vy: l.s * 0.5,
      size: l.s * (0.03 + Math.random() * 0.03),
      tone: Math.random(),
    });
  }

  /** 물결이 잔잔한가 (그림이 물을 덜 자주 그린다) */
  calm() {
    if (this.drops.length > 0 || this.fizz.length > 0 || this.party || Math.abs(this.rise) > 0.02) return false;
    for (let i = 0; i <= COLS; i += 3) if (Math.abs(this.wave[i]) > 0.6 || Math.abs(this.speed[i]) > 6) return false;
    return true;
  }

  /* ---------- 한 순간 ---------- */

  advance(dt: number) {
    const l = this.layout;
    if (!l) return;
    let left = Math.min(dt, 0.1);
    while (left > 0) {
      const h = Math.min(left, 1 / 90);
      this.step(h, l);
      left -= h;
    }
    if (this.bathers.some((b) => b.at === "gone")) this.bathers = this.bathers.filter((b) => b.at !== "gone");
  }

  private step(h: number, l: BathLayout) {
    this.clock += h;
    this.ripple(h, l);
    // 물 높이는 살짝 넘쳤다가 제 눈금에 선다
    this.rise += ((this.count - this.level) * 78 - this.rise * 12.5) * h;
    this.level += this.rise * h;
    if (Math.abs(this.count - this.level) < 0.002 && Math.abs(this.rise) < 0.02) {
      this.level = this.count;
      this.rise = 0;
    }
    for (const b of this.bathers) {
      b.age += h;
      b.qv += (-240 * b.q - 15 * b.qv) * h;
      b.q += b.qv * h;
      if (b.at === "tub" || b.at === "ladder") this.swim(b, h, l);
      else if (b.at === "run") this.run(b, h, l);
      else if (b.at === "board") this.wait(b, h, l);
      else if (b.at === "jump") this.jump(b, h, l);
      else if (b.at === "climb") this.goUp(b, h, l);
      else if (b.at === "walk") this.walk(b, h, l);
    }
    for (const d of this.ducks) this.duckStep(d, h, l);
    if (this.party) {
      this.beat -= h;
      if (this.beat <= 0) {
        this.beat = 0.17 + Math.random() * 0.12;
        const swim = this.bathers.filter((b) => b.at === "tub");
        const b = swim[Math.floor(Math.random() * swim.length)];
        if (b) {
          b.vy -= l.s * 4.6;
          b.qv -= 2;
          this.splash(b.x, 0.34);
          this.on.beat?.();
        }
      }
    }
  }

  private ripple(h: number, l: BathLayout) {
    const w = this.wave;
    const v = this.speed;
    for (let i = 0; i <= COLS; i++) {
      const a = w[Math.max(0, i - 1)];
      const b = w[Math.min(COLS, i + 1)];
      v[i] += ((a + b - 2 * w[i]) * 420 - w[i] * 34 - v[i] * 3.2) * h;
    }
    const top = l.s * 0.42;
    for (let i = 0; i <= COLS; i++) w[i] = clamp(w[i] + v[i] * h, -top, top);
    for (const d of this.drops) {
      d.vy += GRAVITY * 0.9 * l.s * h;
      d.x += d.vx * h;
      d.y += d.vy * h;
      // 물방울은 욕조 벽을 넘지 않는다
      if (d.x < l.tub.l + d.size || d.x > l.tub.r - d.size) {
        d.x = clamp(d.x, l.tub.l + d.size, l.tub.r - d.size);
        d.vx *= -0.3;
      }
    }
    const y = markY(l, this.level);
    if (this.drops.length) this.drops = this.drops.filter((d) => d.y < y + 6 || d.vy < 0);
    for (const f of this.fizz) {
      f.age += h;
      f.y -= l.s * (0.9 + f.size / l.s) * h;
      f.x += Math.sin(f.age * 9 + f.size) * l.s * 0.12 * h;
    }
    if (this.fizz.length) this.fizz = this.fizz.filter((f) => f.y > y + f.size);
  }

  /** 머리만 물 위로 나오는 높이 */
  private floatAt(b: Bather, l: BathLayout) {
    const spot = l.slots[b.slot];
    // 사다리를 잡은 친구는 한 칸 올라서서 어깨까지 나온다
    if (b.at === "ladder") return this.surface(l.ladder) - l.s * 0.42;
    return this.surface(b.x) - spot.up - l.s * spot.k * 0.21;
  }

  private swim(b: Bather, h: number, l: BathLayout) {
    const spot = l.slots[b.slot];
    const goal = b.at === "ladder" ? l.ladder : spot.x;
    b.vy += ((this.floatAt(b, l) - b.y) * 150 - b.vy * 11) * h;
    b.y += b.vy * h;
    b.vx += ((goal - b.x) * 26 - b.vx * 8.5) * h;
    b.x += b.vx * h;
    const tilt = this.still
      ? 0
      : b.at === "ladder"
        ? Math.sin(b.age * 7) * 0.08
        : clamp((this.surface(b.x + l.s * 0.3) - this.surface(b.x - l.s * 0.3)) / (l.s * 0.6), -0.3, 0.3) + clamp(b.vx / (l.s * 14), -0.2, 0.2);
    b.r += (tilt - b.r) * Math.min(1, h * 8);
    b.k += ((b.at === "ladder" ? 1 : spot.k) - b.k) * Math.min(1, h * 9);
  }

  private run(b: Bather, h: number, l: BathLayout) {
    b.x -= l.s * 6.4 * h;
    b.y = l.deck.y - l.s * 0.5 - (this.still ? 0 : Math.abs(Math.sin(b.age * 15)) * l.s * 0.13);
    b.r = this.still ? 0 : Math.sin(b.age * 15) * 0.09;
    if (b.x > l.deck.stand) return;
    b.x = l.deck.stand;
    b.y = l.deck.y - l.s * 0.5;
    b.vy = 0;
    b.at = "board";
    b.qv += 2.6;
    if (b.hasty) this.leap(b);
    else this.on.board?.(b);
  }

  /** 판자 끝에서 들썩들썩 */
  private wait(b: Bather, h: number, l: BathLayout) {
    const floor = l.deck.y - l.s * 0.5;
    b.vy += GRAVITY * l.s * h;
    b.y += b.vy * h;
    if (b.y >= floor) {
      if (b.vy > l.s * 2.4) b.qv += 2.4;
      b.y = floor;
      b.vy = 0;
    }
    b.r += (0 - b.r) * Math.min(1, h * 12);
  }

  private jump(b: Bather, h: number, l: BathLayout) {
    b.t = Math.min(1, b.t + h / JUMP_S);
    const t = b.t;
    const spot = l.slots[b.slot];
    const end = this.surface(spot.x) - spot.up - l.s * 0.21;
    b.x = b.from.x + (spot.x - b.from.x) * t;
    // 폴짝 솟았다가 떨어진다
    const lift = l.s * 0.75;
    b.y = b.from.y + (end - b.from.y) * t * t - lift * 4 * t * (1 - t) * 0.8;
    b.r = this.still ? 0 : Math.sin(t * Math.PI) * -0.22;
    if (t < 1) return;
    this.splashIn(b, l);
    b.vy = l.s * 6.5;
    b.vx = 0;
    b.qv += 3;
  }

  private splashIn(b: Bather, l: BathLayout) {
    b.at = "tub";
    this.splash(l.slots[b.slot].x, 1);
    this.count += 1;
    this.on.land?.(b);
  }

  private goUp(b: Bather, h: number, l: BathLayout) {
    b.t = Math.min(1, b.t + h / CLIMB_S);
    const t = b.t;
    const end = l.deck.y - l.s * 0.5;
    b.x += (l.ladder - b.x) * Math.min(1, h * 14);
    b.y = b.from.y + (end - b.from.y) * (1 - (1 - t) * (1 - t));
    b.r = this.still ? 0 : Math.sin(t * Math.PI * 4) * 0.12;
    b.k += (1 - b.k) * Math.min(1, h * 9);
    if (Math.random() < h * 26) this.drip(b, l);
    if (!b.out && t >= OUT_AT) this.stepOut(b);
    if (t < 1) return;
    b.at = "walk";
    b.age = 0;
    b.qv += 2;
  }

  private stepOut(b: Bather) {
    b.out = true;
    const l = this.layout;
    if (l) this.stir(l.ladder, -0.5);
    this.count -= 1;
    this.on.out?.(b);
  }

  private walk(b: Bather, h: number, l: BathLayout) {
    // 물기를 부르르 털고 걸어 나간다
    const shake = b.age < 0.3;
    if (!shake) b.x += l.s * 4.2 * h;
    b.y = l.deck.y - l.s * 0.5 - (this.still || shake ? 0 : Math.abs(Math.sin(b.age * 13)) * l.s * 0.1);
    b.r = this.still ? 0 : shake ? Math.sin(b.age * 70) * 0.12 : Math.sin(b.age * 13) * 0.07;
    if (b.x > l.w + l.s * 0.7) b.at = "gone";
  }

  private duckStep(d: BathDuck, h: number, l: BathLayout) {
    d.age += h;
    d.qv += (-240 * d.q - 15 * d.qv) * h;
    d.q += d.qv * h;
    if (d.at === "hop") {
      const was = d.y;
      d.t = Math.min(1, d.t + h / d.dur);
      const t = d.t;
      // 물에 떠야 할 오리는 움직이는 물낯을 따라간다
      if (d.next === "float") d.to = this.duckSpot(d, "float", l);
      d.x = d.from.x + (d.to.x - d.from.x) * t;
      d.y = d.from.y + (d.to.y - d.from.y) * t - d.arc * 4 * t * (1 - t);
      d.k = d.from.k + (d.to.k - d.from.k) * t;
      d.r = this.still ? 0 : Math.sin(t * TAU) * 0.16;
      // 물낯을 지날 때 작게 찰박
      const y = this.surface(d.x);
      if (d.next !== "bench" && was < y && d.y >= y && d.x > l.tub.l) this.splash(d.x, 0.2);
      if (t < 1) return;
      d.at = d.next;
      d.r = 0;
      d.age = 0;
      d.vy = d.at === "float" ? l.t * 3 : 0;
      d.qv += 3;
      if (d.at === "shelf") this.on.shelf?.(d);
      else if (d.at === "bench") this.on.home?.(d);
      else this.splash(d.x, 0.24);
      return;
    }
    if (d.at === "bench") {
      const spot = this.duckSpot(d, "bench", l);
      d.vy += GRAVITY * l.d * h;
      d.y += d.vy * h;
      if (d.y >= spot.y) {
        if (d.vy > l.d * 2.4) d.qv += 2.4;
        d.y = spot.y;
        d.vy = 0;
      }
      d.x += (spot.x - d.x) * Math.min(1, h * 14);
      return;
    }
    if (d.at === "shelf") {
      const spot = this.duckSpot(d, "shelf", l);
      const deep = this.surface(d.x) < d.y - l.t * 0.3;
      d.x += (spot.x - d.x) * Math.min(1, h * 14);
      // 잠긴 오리는 숨을 참느라 부르르 떨고 거품이 오른다
      d.y = spot.y + (deep && !this.still ? Math.sin(d.age * 9) * l.t * 0.025 : 0);
      d.r = deep && !this.still ? Math.sin(d.age * 23) * 0.05 : 0;
      if (deep && this.fizz.length < 26 && Math.random() < h * 9) {
        this.fizz.push({ x: d.x + (Math.random() - 0.5) * l.t * 0.6, y: d.y - l.t * 0.3, size: l.t * (0.05 + Math.random() * 0.08), age: 0 });
      }
      return;
    }
    // 물에 둥둥
    d.x += (d.goal - d.x) * Math.min(1, h * 5);
    const goal = this.surface(d.x) - l.t * 0.4;
    d.vy += ((goal - d.y) * 170 - d.vy * 10) * h;
    d.y += d.vy * h;
    const tilt = this.still ? 0 : clamp((this.surface(d.x + l.t * 0.4) - this.surface(d.x - l.t * 0.4)) / (l.t * 0.8), -0.3, 0.3) + Math.sin(d.age * 2.4) * 0.05;
    d.r += (tilt - d.r) * Math.min(1, h * 7);
  }
}
