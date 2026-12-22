/*
 * 기우뚱 시소의 자리 잡기와 움직임 셈 (그림은 art/seesaw, 놀이는 games/SeesawGame).
 *
 * 놀이는 "이 친구를 태워 줘", "받침을 빼 줘" 만 알리고, 폴짝 뛰어가서 앉고 · 시소가 기울고 · 쿵 닿으면 가벼운 쪽이
 * 슝 떠오르는 것은 여기서 한 순간씩 셈한다. 앉았다 · 쿵 닿았다 · 평평하게 멈췄다는 것은 on 으로 돌려준다.
 * 길이는 친구 한 명의 크기(s)를 단위로 잡아서, 화면이 달라도 같은 모양 · 같은 빠르기로 움직인다.
 */

export type SeesawSide = "L" | "R";

/** 한 판에 나오는 친구 하나 */
export interface SeesawFriend {
  id: string;
  /** SEESAW_FRIENDS 의 번호 */
  who: number;
  /** L 처음부터 왼쪽에 앉아 있다 · R 오른쪽에 탈 수 있다 */
  side: SeesawSide;
  /** 몇 번째 무리의 몇 번째 친구인지 (무리에 of 명). 한 명씩 태우는 판은 모두 한 줄(무리 0) */
  group: number;
  index: number;
  of: number;
}

/* ---------- 앉는 모양 (친구 크기에 대한 비율. y 가 작을수록 뒷줄) ---------- */

type Spot = readonly [number, number];

/** 시소에 앉는 모양: 하나 · 나란히 둘 · 앞에 둘 뒤에 하나 · 앞뒤로 둘씩 (뒷줄 친구의 얼굴이 앞줄 위로 보인다) */
const PILE: readonly (readonly Spot[])[] = [
  [],
  [[0, 0]],
  [[-0.43, 0], [0.43, 0]],
  [[-0.43, 0], [0.43, 0], [0, -0.64]],
  [[-0.43, 0], [0.43, 0], [-0.43, -0.64], [0.43, -0.64]],
];

/** 흩어져서 기다리는 모양: 앉은 모양과 달라서, 모양이 아니라 얼마나 있는지를 봐야 한다 */
const LOOSE: readonly (readonly Spot[])[] = [
  [],
  [[0, -0.2]],
  [[0.36, 0], [-0.36, -0.42]],
  [[0, 0], [-0.52, -0.5], [0.52, -0.5]],
  [[-0.1, 0], [0.62, -0.26], [-0.66, -0.42], [0.1, -0.74]],
];

const spot = (shape: readonly (readonly Spot[])[], of: number, i: number): Spot =>
  shape[Math.min(of, shape.length - 1)]?.[i] ?? [0, 0];

/* ---------- 자리 잡기 ---------- */

const RAD = Math.PI / 180;
/** 이만큼 기울면 의자가 바닥에 닿는다 */
const TILT_MAX = 17.5 * RAD;
/** 한 명 · 두 명 · 세 명 넘게 차이 날 때 기우는 만큼 */
const TILT = [0, 9.5 * RAD, 14 * RAD, 17 * RAD] as const;

export interface SeesawLayout {
  w: number;
  h: number;
  /** 시소에 앉은 친구의 크기 · 기다리는 친구의 크기 */
  s: number;
  wait: number;
  /** 시소의 가운데(받침 위) · 가운데에서 의자까지의 길이 · 땅의 높이 */
  cx: number;
  cy: number;
  len: number;
  ground: number;
  /** 기다리는 자리(또는 무리의 돗자리)마다의 가운데 x 와 발밑 y */
  homes: { x: number; y: number }[];
  /** 무리의 돗자리 크기 (한 명씩 태우는 판은 없다) */
  mat: { w: number; h: number } | null;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * 화면(폭 w · 높이 h)에 시소와 기다리는 자리(homes 개)를 놓는다.
 * 세로 화면은 시소 아래에, 가로 화면은 시소 오른쪽에 친구들이 기다린다. one 이면 한 명씩, 아니면 무리마다 돗자리 하나
 */
export function seesawLayout(w: number, h: number, homes: number, one: boolean): SeesawLayout {
  const wide = w > h * 1.15;
  const s = wide ? clamp(Math.min(h / 4.9, w * 0.072), 34, 128) : clamp(Math.min(w * 0.165, h / 8.4), 34, 128);
  const len = wide ? 2.45 * s : Math.min(w / 2 - 1.2 * s - 3, 2.45 * s);
  // 가운데에서 땅까지: 가장 많이 기울었을 때 의자가 닿는 높이
  const legs = Math.sin(TILT_MAX) * (len + s) + 0.14 * s;
  // 가운데 위로: 높이 올라간 쪽에 앞뒤로 앉은 친구까지
  const above = 2.1 * s + Math.sin(TILT_MAX) * len;
  const half = len + 1.2 * s;
  const x0 = wide ? w * 0.03 + half * 2 + 0.35 * s : 10;
  const x1 = w - 10;
  const gap = 0.16 * s;
  const room = (x1 - x0 - gap * (homes - 1)) / homes;
  // 기다리는 친구는 앞쪽(가까이)에 있어서 시소에 앉은 친구보다 조금 크다. 누르기도 쉽다
  const matW = Math.min(room, (wide ? 2.4 : 2.75) * s);
  const wait = one ? Math.min((wide ? 1.05 : 1.25) * s, room / 1.02) : Math.min((wide ? 1.02 : 1.2) * s, matW / 2.26);
  const poolH = one ? 1.3 * wait : 2.16 * wait;
  let cy: number;
  let feet: number;
  if (wide) {
    cy = above + Math.max(0, (h - above - legs - 0.5 * s) * 0.5);
    feet = clamp(cy + legs * 0.55 + poolH * 0.35, poolH, h - 0.35 * s);
  } else {
    const spare = Math.max(0, h - above - legs - poolH - 0.95 * s);
    cy = above + spare * 0.3;
    feet = cy + legs + 0.55 * s + poolH + spare * 0.34;
  }
  const pitch = one ? Math.min(room + gap, 1.3 * wait) : matW + gap;
  const mid = (x0 + x1) / 2;
  return {
    w,
    h,
    s,
    wait,
    cx: wide ? w * 0.03 + half : w / 2,
    cy,
    len,
    ground: cy + legs,
    homes: Array.from({ length: homes }, (_, i) => ({ x: mid + (i - (homes - 1) / 2) * pitch, y: feet })),
    mat: one ? null : { w: matW, h: poolH },
  };
}

/* ---------- 움직임 ---------- */

/** 시소를 당기는 용수철과 흔들림을 줄이는 힘: 조금 출렁이다 멈춘다 · 받침이 붙잡고 있을 때는 꼼짝 않는다 */
const SWING = { k: 58, c: 4.9 };
const HELD = { k: 170, c: 22 };
/** 폴짝 뛰어가는 시간 (왼쪽 친구가 하늘에서 내려앉는 시간) · 떨어지는 빠르기 */
const HOP_S = 0.46;
const DROP_S = 0.4;
const GRAVITY = 38;
/** 이만큼 평평하고 잠잠한 채로 이만큼 있으면 똑같다! */
const FLAT = { tilt: 2.7 * RAD, spin: 0.55, time: 0.2 };
/** 함께 오르락내리락: 한 번 오르내리는 시간 · 기우는 만큼 · 모두 몇 초 */
const RIDE = { period: 0.84, tilt: 11.5 * RAD, time: 2.52 };
/** 이만큼 아무도 안 누르면 기다리는 친구들이 폴짝폴짝 */
const BORED_S = 4;

export interface SeesawBody {
  f: SeesawFriend;
  /** home 기다린다 · seat 시소에 앉았다 · air 뛰어가는 중 (to 로) */
  at: "home" | "seat" | "air";
  to: "home" | "seat";
  /** 그쪽에 앉은 of 명 가운데 몇 번째 자리 */
  slot: number;
  of: number;
  /** 지금 앉은 자리 (자리 모양이 바뀌면 스르르 옮겨 앉는다) */
  ox: number;
  oy: number;
  /** 뛰는 중: 진행(0~1) · 뛰기 전 기다림 · 걸리는 시간 · 포물선 높이 · 뛰기 시작한 자리와 크기 */
  t: number;
  delay: number;
  dur: number;
  arc: number;
  x0: number;
  y0: number;
  k0: number;
  /** 제자리에서 폴짝 뛴 높이와 빠르기 · 폴짝 뛰기까지 남은 시간 */
  lift: number;
  vy: number;
  hopIn: number;
  /** 납작하게 눌린 정도 (용수철) */
  q: number;
  qv: number;
  /** 뿅 나타나고 사라지는 크기 */
  show: number;
  showTo: number;
  /** 지금 그릴 자리 (발밑 가운데) · 크기 · 기울기 */
  x: number;
  y: number;
  k: number;
  r: number;
}

export interface SeesawEvents {
  /** 시소에 앉았다 (그쪽에 지금 seated 명) */
  seat: (b: SeesawBody, seated: number) => void;
  /** 오른쪽으로 뛰어가던 친구가 모두 앉았다 */
  ready: () => void;
  /** 무거운 쪽이 바닥에 쿵 (power: 세기 0~1) */
  bump: (heavy: SeesawSide, power: number) => void;
  /** 양쪽이 똑같아서 평평하게 멈췄다 (한 판에 한 번) */
  level: () => void;
  /** 함께 오르락내리락하는 한 박자 */
  beat: (n: number) => void;
}

export class Seesaw {
  layout: SeesawLayout | null = null;
  bodies: SeesawBody[] = [];
  /** 시소의 기울기 (오른쪽이 내려가면 +) 와 도는 빠르기 */
  tilt = 0;
  spin = 0;
  /** 받침이 붙잡고 있다 */
  held = false;
  /** 동작 줄이기: 폴짝 · 슝 없이 기우는 것만 */
  still = false;
  on: SeesawEvents = { seat: () => {}, ready: () => {}, bump: () => {}, level: () => {}, beat: () => {} };

  private loose = false;
  private one = true;
  private target = 0;
  /** 기울기 시작했고 아직 바닥에 닿지 않았다 */
  private armed = false;
  private flat = 0;
  private leveled = false;
  /** 오르락내리락한 시간 (-1 이면 아직) */
  private riding = -1;
  private beats = 0;
  private bored = 0;

  /* ----- 판 ----- */

  /** 새 판: 왼쪽 친구들은 하늘에서 차례로 내려앉고, 오른쪽 친구들은 기다리는 자리에 뿅 나타난다 */
  setRound(friends: SeesawFriend[], o: { one: boolean; loose: boolean; held: boolean }) {
    this.one = o.one;
    this.loose = o.loose;
    this.held = o.held;
    this.flat = 0;
    this.leveled = false;
    this.riding = -1;
    this.bored = 0;
    this.bodies = friends.map((f) => {
      const left = f.side === "L";
      const [ox, oy] = left ? spot(PILE, f.of, f.index) : [0, 0];
      return {
        f,
        at: left ? "air" : "home",
        to: left ? "seat" : "home",
        slot: f.index,
        of: f.of,
        ox,
        oy,
        t: 0,
        delay: 0.12 + f.index * 0.12,
        dur: DROP_S,
        arc: 0,
        x0: 0,
        y0: 0,
        k0: 1,
        lift: 0,
        vy: 0,
        hopIn: -1,
        q: 0,
        qv: 0,
        show: left ? 1 : 0,
        showTo: 1,
        x: 0,
        y: -9999,
        k: 1,
        r: 0,
      };
    });
  }

  /** 모두 뿅 사라진다 (다음 판으로) */
  clear() {
    this.bodies.forEach((b) => (b.showTo = 0));
  }

  /* ----- 친구 ----- */

  body(id: string): SeesawBody | undefined {
    return this.bodies.find((b) => b.f.id === id);
  }

  seated(side: SeesawSide): SeesawBody[] {
    return this.bodies.filter((b) => b.f.side === side && b.at === "seat");
  }

  /** 오른쪽에 탔거나 타러 가는 친구들 (앉은 차례대로) */
  riders(): SeesawBody[] {
    return this.bodies
      .filter((b) => b.f.side === "R" && (b.at === "seat" || (b.at === "air" && b.to === "seat")))
      .sort((a, b) => a.slot - b.slot);
  }

  /** 기다리는 친구들 */
  waiting(): SeesawBody[] {
    return this.bodies.filter((b) => b.f.side === "R" && b.at === "home");
  }

  /** 오른쪽에 태운다 (여럿이면 차례로 폴짝폴짝). 왼쪽 친구들이 다 내려앉기 전이면 그때까지 기다렸다가 뛴다 */
  board(ids: string[]) {
    const drop = Math.max(0, ...this.bodies.filter((b) => b.f.side === "L" && b.at === "air").map((b) => b.delay + b.dur * (1 - b.t)));
    const n = this.riders().length;
    ids.forEach((id, i) => {
      const b = this.body(id);
      if (!b || b.at === "seat" || !this.layout) return;
      b.slot = n + i;
      this.jump(b, "seat", Math.max(0, drop - HOP_S * 0.7) + i * 0.07, 1.15);
      const [ox, oy] = spot(PILE, n + ids.length, b.slot);
      b.ox = ox;
      b.oy = oy;
    });
    this.reseat();
    this.flat = 0;
  }

  /** 기다리던 자리로 돌려보낸다 */
  leave(ids: string[]) {
    ids.forEach((id, i) => {
      const b = this.body(id);
      if (b && b.f.side === "R" && b.at !== "home") this.jump(b, "home", i * 0.05, 0.8);
    });
    this.reseat();
    this.flat = 0;
  }

  /** 제자리에서 폴짝 (ids 가 여럿이면 차례로) */
  hop(ids: string[], power = 4) {
    if (this.still) return;
    ids.forEach((id, i) => {
      const b = this.body(id);
      if (b && b.at !== "air" && b.lift <= 0) {
        b.hopIn = i * 0.09;
        b.arc = power;
      }
    });
  }

  /** 누를 때마다 부른다: 친구들이 심심해하지 않게 */
  touch() {
    this.bored = 0;
  }

  /** 시소가 조금 들썩인다 (모자라게 태웠을 때: 올라올 듯하다가 도로 쿵) */
  nudge() {
    if (this.held) return;
    this.spin += this.still ? 0.6 : 1.9;
    this.armed = true;
  }

  /** 똑같을 때: 함께 오르락내리락 */
  ride() {
    this.riding = 0;
    this.beats = 0;
  }

  /** 그쪽에 앉은 친구들의 머리 위 (말풍선 자리) */
  crown(side: SeesawSide): { x: number; y: number } | null {
    const bs = this.seated(side);
    const l = this.layout;
    if (bs.length === 0 || !l) return null;
    return {
      x: bs.reduce((sum, b) => sum + b.x, 0) / bs.length,
      y: Math.min(...bs.map((b) => b.y)) - l.s,
    };
  }

  private jump(b: SeesawBody, to: "home" | "seat", delay: number, arc: number) {
    const l = this.layout;
    if (!l) return;
    b.at = "air";
    b.to = to;
    b.t = 0;
    b.delay = delay;
    b.dur = HOP_S;
    b.arc = l.s * (this.still ? 0.3 : arc);
    b.x0 = b.x;
    b.y0 = b.y - b.lift;
    b.k0 = b.k;
    b.lift = 0;
    b.vy = 0;
    b.hopIn = -1;
  }

  /** 오른쪽에 앉은(앉을) 차례를 다시 매긴다. 자리 모양이 바뀌면 옮겨 앉는다 */
  private reseat() {
    const rs = this.riders();
    rs.forEach((b, i) => {
      b.slot = i;
      b.of = rs.length;
    });
  }

  /* ----- 자리 ----- */

  /** 의자의 (ox, oy) 자리가 지금 화면의 어디인지 */
  seatAt(side: SeesawSide, ox: number, oy: number): { x: number; y: number } {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const bx = (side === "L" ? -l.len : l.len) + ox * l.s;
    const by = (-0.13 + oy) * l.s;
    const c = Math.cos(this.tilt);
    const s = Math.sin(this.tilt);
    return { x: l.cx + c * bx - s * by, y: l.cy + s * bx + c * by };
  }

  private homeAt(f: SeesawFriend): { x: number; y: number; back: number } {
    const l = this.layout;
    if (!l) return { x: 0, y: 0, back: 0 };
    if (this.one) return { ...(l.homes[f.index] ?? { x: l.cx, y: l.h }), back: 0 };
    const h = l.homes[f.group] ?? { x: l.cx, y: l.h };
    const [x, y] = spot(this.loose ? LOOSE : PILE, f.of, f.index);
    // 혼자면 돗자리 가운데로 조금 올린다
    const up = !this.loose || f.of === 1 ? 0.2 : 0.12;
    return { x: h.x + x * l.wait, y: h.y + (y - up) * l.wait, back: y };
  }

  /** 겹쳐 앉을 때의 앞뒤 차례 (뒷줄이 작다. 뛰는 중이면 맨 앞) */
  depth(b: SeesawBody): number {
    if (b.at === "air") return 40;
    const back = b.at === "seat" ? b.oy : this.homeAt(b.f).back;
    return (b.at === "seat" ? 14 : 34) + Math.round((back * 10) / 3);
  }

  /* ----- 한 순간씩 ----- */

  /** dt 초만큼 움직인다. 느린 기기에서도 용수철이 튀지 않게 잘게 나눠 셈한다 */
  advance(dt: number) {
    let left = Math.min(0.08, dt);
    while (left > 0.0005) {
      const step = Math.min(1 / 90, left);
      this.step(step);
      left -= step;
    }
  }

  private step(dt: number) {
    const l = this.layout;
    if (!l) return;
    const wl = this.seated("L").length;
    const wr = this.seated("R").length;
    const coming = this.bodies.some((b) => b.at === "air" && b.to === "seat");

    if (this.riding >= 0) this.rideStep(dt, l);
    else this.swingStep(dt, l, wr - wl);

    // 평평하게 멈췄으면 똑같다!
    if (!this.leveled && !this.held && !coming && wl > 0 && wl === wr) {
      const calm = Math.abs(this.tilt) < FLAT.tilt && Math.abs(this.spin) < FLAT.spin;
      this.flat = calm ? this.flat + dt : Math.max(0, this.flat - dt);
      if (this.flat > FLAT.time) {
        this.leveled = true;
        this.on.level();
      }
    }

    // 한참 가만히 있으면 기다리는 친구들이 폴짝폴짝
    this.bored += dt;
    if (this.bored > BORED_S && !this.leveled) {
      this.bored = 0;
      const ws = this.waiting();
      this.hop(this.one ? ws.map((b) => b.f.id) : ws.sort((a, b) => a.f.group - b.f.group).map((b) => b.f.id), 3.4);
    }

    let arrived = false;
    for (const b of this.bodies) if (this.moveBody(b, dt, l)) arrived = true;
    if (arrived && !this.bodies.some((b) => b.f.side === "R" && b.at === "air" && b.to === "seat")) this.on.ready();
  }

  private swingStep(dt: number, l: SeesawLayout, diff: number) {
    const target = this.held ? 0 : Math.sign(diff) * TILT[Math.min(3, Math.abs(diff))];
    if (target !== this.target) {
      this.target = target;
      this.armed = target !== 0;
    }
    const { k, c } = this.held ? HELD : SWING;
    this.spin += (k * (target - this.tilt) - c * this.spin) * dt;
    this.tilt += this.spin * dt;
    if (Math.abs(this.tilt) > TILT_MAX) {
      this.tilt = Math.sign(this.tilt) * TILT_MAX;
      if (this.spin * this.tilt > 0) this.spin *= -0.3;
    }
    const out = this.spin * target > 0 && this.tilt * target > 0;
    if (this.armed && out && Math.abs(this.tilt) >= Math.abs(target) * 0.96) {
      this.armed = false;
      this.bump(target > 0 ? "R" : "L", clamp((Math.abs(this.spin) * l.len) / (l.s * 6), 0, 1), l);
    }
  }

  /** 무거운 쪽은 눌리고, 가벼운 쪽 친구들은 슝 떠오른다 */
  private bump(heavy: SeesawSide, power: number, l: SeesawLayout) {
    this.seated(heavy).forEach((b) => (b.qv += 5 * power));
    if (!this.still)
      this.seated(heavy === "L" ? "R" : "L").forEach((b) => {
        b.vy = l.s * (3.2 + 4.2 * power) * (0.9 + Math.random() * 0.2);
      });
    this.on.bump(heavy, power);
  }

  private rideStep(dt: number, l: SeesawLayout) {
    this.riding = Math.min(RIDE.time, this.riding + dt);
    const amp =
      RIDE.tilt *
      (this.still ? 0.45 : 1) *
      Math.min(1, this.riding / 0.18) *
      clamp((RIDE.time - this.riding) / 0.25, 0, 1);
    this.tilt = amp * Math.sin((2 * Math.PI * this.riding) / RIDE.period);
    this.spin = 0;
    const beat = Math.floor((this.riding + RIDE.period / 4) / (RIDE.period / 2));
    if (beat === this.beats || this.riding > RIDE.time - 0.1) return;
    this.beats = beat;
    const up: SeesawSide = this.tilt > 0 ? "L" : "R";
    if (!this.still) {
      this.seated(up).forEach((b) => (b.vy = l.s * 4.2));
      this.seated(up === "L" ? "R" : "L").forEach((b) => (b.qv += 3));
    }
    this.on.beat(beat);
  }

  /** 친구 하나를 움직인다. 방금 시소에 앉았으면 true */
  private moveBody(b: SeesawBody, dt: number, l: SeesawLayout): boolean {
    // 자리 모양이 바뀌면 스르르 옮겨 앉는다
    const [px, py] = b.to === "seat" ? spot(PILE, b.of, b.slot) : [0, 0];
    const ease = 1 - Math.exp(-dt * 14);
    b.ox += (px - b.ox) * ease;
    b.oy += (py - b.oy) * ease;
    b.show += (b.showTo - b.show) * (1 - Math.exp(-dt * (b.showTo ? 9 : 16)));

    // 제자리에서 폴짝
    if (b.hopIn >= 0 && b.at !== "air") {
      b.hopIn -= dt;
      if (b.hopIn < 0) b.vy = l.s * b.arc;
    }
    if (b.vy !== 0 || b.lift > 0) {
      b.lift += b.vy * dt;
      b.vy -= l.s * GRAVITY * dt;
      if (b.lift <= 0) {
        b.lift = 0;
        b.qv += Math.min(5, Math.abs(b.vy) / l.s / 1.6);
        b.vy = 0;
      }
    }
    b.qv += (-260 * b.q - 15 * b.qv) * dt;
    b.q += b.qv * dt;

    if (b.at === "seat") {
      const p = this.seatAt(b.f.side, b.ox, b.oy);
      b.x = p.x;
      b.y = p.y;
      b.k = 1;
      b.r = this.tilt * 0.72;
      return false;
    }
    if (b.at === "home") {
      const p = this.homeAt(b.f);
      b.x = p.x;
      b.y = p.y;
      b.k = l.wait / l.s;
      b.r = 0;
      return false;
    }
    if (b.delay > 0) {
      b.delay -= dt;
      return false;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const falling = b.f.side === "L";
    const to = b.to === "seat" ? this.seatAt(b.f.side, b.ox, b.oy) : this.homeAt(b.f);
    const k1 = b.to === "seat" ? 1 : l.wait / l.s;
    const x0 = falling ? to.x : b.x0;
    const y0 = falling ? -l.s - 150 : b.y0;
    const t = b.t;
    b.x = x0 + (to.x - x0) * t;
    b.y = y0 + (to.y - y0) * (falling ? t * t : t) - b.arc * 4 * t * (1 - t);
    b.k = b.k0 + (k1 - b.k0) * t;
    b.r = this.still ? 0 : Math.sin(t * Math.PI) * 0.22 * Math.sign(to.x - x0);
    if (t < 1) return false;
    b.at = b.to;
    b.t = 0;
    b.arc = 0;
    b.qv += this.still ? 2 : 6;
    if (b.at !== "seat") return false;
    // 앉는 힘에 시소가 출렁
    this.spin += (falling ? -1 : 1) * (this.one ? 1 : 0.35);
    if (this.one && !falling) this.armed = this.target !== 0;
    this.on.seat(b, this.seated(b.f.side).length);
    return !falling;
  }
}
