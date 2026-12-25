/*
 * 와르르 친구 탑의 자리 잡기와 움직임 셈 (그림은 art/tower, 놀이는 games/TowerGame).
 *
 * 놀이는 "한 명 더 태워 줘", "한 명 내려 줘", "문으로 가 봐" 만 알리고, 폴짝 뛰어올라 목말을 타고 · 탑이 휘청이고 ·
 * 대들보에 콩 부딪히고 · 와르르 무너지는 것은 여기서 한 순간씩 셈한다. 올라탔다 · 콩 했다 · 안 닿는다 · 지나갔다는 on 으로 돌려준다.
 *
 * 가로 자리(x)는 지금 문(k 번째)의 가운데를 0 으로, 친구 한 명의 크기(s)를 1 로 잰다. 그래서 화면을 돌려도 하던 자리에서 이어진다.
 * 문은 gap 만큼씩 떨어져 있고, 화면(cam)은 수레가 다음 문으로 가는 동안 따라간다.
 */

/** 한 판에 나오는 친구 */
export interface TowerFriend {
  id: string;
  /** TOWER_FRIENDS 의 번호 */
  who: number;
}

/* ---------- 모양 (모두 친구 한 명의 크기에 대한 비율) ---------- */

/** 한 층의 높이. 위 친구의 발이 아래 친구의 머리 뒤에 살짝 숨는다 (목말) */
export const STEP = 0.76;
/** 땅에서 수레 바닥까지 */
export const FLOOR = 0.17;
/** 문: 안쪽 폭 · 기둥의 굵기 · 대들보가 맨 위 칸에서 떨어진 높이 · 대들보의 두께 */
export const DOOR = { w: 1.34, post: 0.24, lift: 0.185, beam: 0.42 } as const;
/** 친구 얼굴의 절반 폭 (대들보에 부딪히는 자리) */
const HEAD = 0.29;
/** 더미의 절반 폭 */
export const PILE_HALF = 1.46;
/** 얼굴이 대들보에 닿을 때 탑의 자리 */
const HIT = -(DOOR.w / 2 + DOOR.post) - HEAD;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- 자리 잡기 ---------- */

/** 아래쪽의 발판 하나: 누르는 네모 · 그 위에 서는 친구의 발밑과 크기 */
export interface TowerPad {
  x: number;
  y: number;
  w: number;
  h: number;
  fx: number;
  fy: number;
  s: number;
}

export interface TowerLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 친구 한 명의 크기 · 한 층의 높이 */
  s: number;
  u: number;
  /** 땅 (수레바퀴가 닿는 높이) */
  ground: number;
  /** 기다릴 때 탑의 자리 · 문의 자리 (화면의 x) · 문과 문 사이 */
  tx: number;
  gx: number;
  gap: number;
  /** 판의 끝에 있는 더미: 가운데(화면의 x)와 절반 폭. 좁은 화면에서는 옆으로 잘리지 않게 좁아진다 */
  pile: { x: number; half: number };
  /** 병아리와 말풍선이 쓰는 위쪽 */
  chick: { x: number; y: number; s: number };
  /** 하나 빼기(왼쪽) · 하나 더(오른쪽) */
  less: TowerPad;
  more: TowerPad;
}

/**
 * 수레의 숫자표 (px, 원점은 수레 아래의 가운데).
 * 높은 탑이라 친구들이 작아진 화면에서는 숫자까지 작아지지 않게, 수레 뒤에 꽂은 깃대(flag)에 크게 단다
 */
export function plateOf(s: number): { flag: boolean; size: number; x: number; y: number } {
  if (s >= 70) {
    const size = Math.min(s * 0.46, 62);
    return { flag: false, size, x: 0, y: Math.max(-0.2 * s, -0.4 * s + size / 2) };
  }
  const size = clamp(s * 0.8, 38, 50);
  return { flag: true, size, x: -0.58 * s - size * 0.62, y: -0.3 * s - size * 0.62 };
}

/**
 * 화면(폭 w · 높이 h)에 탑과 문과 발판을 놓는다.
 * tallest: 이 단계에서 가장 높아질 수 있는 탑, door: 가장 높은 문. 둘 다 화면에 들어오게 친구의 크기를 정한다
 */
export function towerLayout(w: number, h: number, tallest: number, door: number): TowerLayout {
  const wide = w > h * 1.15;
  // 친구 크기를 1 로 볼 때 가장 높은 것까지의 높이 (귀까지)
  const high = Math.max(tallest * STEP + 0.17, door * STEP + DOOR.lift + DOOR.beam + 0.08) + FLOOR;
  let ground: number;
  let top: number;
  let pw: number;
  let ph: number;
  let s: number;
  const chick = wide
    ? { x: 12, y: clamp(h * 0.03, 4, 24), s: clamp(h * 0.17, 40, 84) }
    : { x: 14, y: clamp(h * 0.01, 6, 16), s: clamp(h * 0.083, 44, 96) };
  if (wide) {
    pw = clamp(w * 0.215, 128, 270);
    ph = clamp(h * 0.4, 104, 230);
    ground = h - clamp(h * 0.11, 26, 80);
    top = 4;
    s = Math.min(172, (w - pw * 2 - 44) / 3.9, (ground - top) / high);
  } else {
    pw = (w - 30) / 2;
    ph = clamp(h * 0.176, 96, 210);
    ground = h - ph - 12 - clamp(h * 0.04, 16, 40);
    top = chick.y + chick.s + 6;
    s = Math.min(196, w * 0.287, (ground - top) / high);
    // 낮은 탑만 나오는 단계는 위가 비므로, 땅을 올리고 발판을 키운다
    const raise = Math.min(0.5 * (ground - top - high * s), h * 0.075);
    ground -= raise;
    ph += raise * 0.62;
  }
  // 기다리는 탑과 문을 나란히 가운데에. 왼쪽은 수레(깃대를 꽂았으면 숫자표까지), 오른쪽은 문을 덮은 천까지 화면 안에 들어오게
  const plate = plateOf(s);
  const left = plate.flag ? plate.size / 2 - plate.x : 0.64 * s;
  const right = 1.0 * s;
  const from0 = wide ? pw + 16 : 4;
  const room = w - from0 * 2 - left - right;
  let reach = Math.min(2.35 * s, room);
  let tx = from0 + left + (room - reach) / 2;
  if (wide && ground - (FLOOR + door * STEP + 0.17) * s < chick.y + chick.s) {
    // 가로 화면에서는 높은 탑이 병아리의 말풍선만큼 올라오므로 오른쪽으로 비켜 선다. 모자라면 문과의 사이를 좁힌다
    const clear = chick.x + chick.s + (h < 440 ? 200 : 246) + 0.5 * s;
    tx = clamp(clear, tx, from0 + left + room - reach);
    const tighter = clamp(clear - tx, 0, Math.max(0, reach - 1.75 * s));
    reach -= tighter;
    tx += tighter;
  }
  const gx = tx + reach;
  const gap = Math.max(gx + 0.96 * s, w - gx + 0.96 * s, 3.5 * s) + 8;
  const from = tx + 0.64 * s;
  const to = w - (wide ? from0 : 6);
  // 높은 탑이 쏟아지는 더미는 자리가 있는 만큼 넓게
  const half = Math.min(PILE_HALF * s * clamp(1 + (tallest - 5) * 0.1, 1, 1.6), (to - from) / 2);
  const pile = { x: clamp(gx, from + half, to - half), half };
  const py = h - ph - (wide ? 8 : 12);
  const pad = (x: number, at: number, foot: number, k: number): TowerPad => ({
    x,
    y: py,
    w: pw,
    h: ph,
    fx: x + pw * at,
    fy: py + ph * foot,
    s: Math.min(ph * k, pw * 0.5),
  });
  return {
    w,
    h,
    wide,
    s,
    u: s * STEP,
    ground,
    tx,
    gx,
    gap,
    pile,
    chick,
    less: pad(wide ? 8 : 10, 0.7, 0.72, 0.56),
    more: pad(w - pw - (wide ? 8 : 10), 0.7, 0.79, 0.6),
  };
}

/** 문 m 층짜리의 대들보 아랫면 높이 (땅에서, s 단위) */
export const beamAt = (m: number) => FLOOR + m * STEP + DOOR.lift;

/* ---------- 움직임 ---------- */

/** 탑의 출렁임: 이웃한 친구끼리 당기는 용수철과 흔들림을 줄이는 힘. 높은 탑일수록 저절로 크고 느리게 휘청인다 */
const CHAIN = { k: 620, c: 34, bend: 0.17 };
/** 눌렸다 펴지는 용수철 */
const JELLY = { k: 260, c: 14 };
const GRAVITY = 30;
/** 뛰기 전에 움츠리는 시간 · 날아가는 시간 */
const CROUCH_S = 0.1;
const HOP_S = 0.58;
/** 판을 시작할 때 하늘에서 내려앉는 시간 */
const DROP_S = 0.4;
/** 맨 위 친구가 과일을 먹는 동안 수레가 서 있는 시간 · 천이 걷히는 시간 */
const MUNCH_S = 0.5;
const UNVEIL_S = 0.5;
/** 맨 위 친구가 발돋움하는 시간 */
const REACH_S = 2.4;

export interface TowerBody {
  f: TowerFriend;
  /** away 안 보임 · wait 발판에서 기다림 · tower 탑 · cushion 방석 · pile 더미 · air 뛰어가는 중 (to 로) */
  at: "away" | "wait" | "tower" | "cushion" | "pile" | "air";
  to: "away" | "wait" | "tower" | "cushion" | "pile";
  /** 몇 층인지 (맨 아래가 0) */
  floor: number;
  /** 수레 가운데에서 옆으로 벗어난 만큼과 빠르기 (s 단위) */
  dx: number;
  dv: number;
  /** 납작하게 눌린 정도 (용수철) · 옆에서 눌린 정도 (대들보에 얼굴이 눌릴 때) */
  q: number;
  qv: number;
  flat: number;
  /** 제자리에서 폴짝 뛴 높이와 빠르기 (s 단위) */
  lift: number;
  vy: number;
  /** 위에서 내려오는 충격이 닿기까지 남은 시간 · 그 세기 */
  hitIn: number;
  hit: number;
  /** 뛰는 중: 진행(0~1) · 뛰기 전 기다림 · 걸리는 시간 · 솟는 높이(px) · 뛰기 시작한 자리와 크기 · 도는 만큼 */
  t: number;
  delay: number;
  dur: number;
  over: number;
  x0: number;
  y0: number;
  k0: number;
  spin: number;
  /** 방석이나 더미에 있은 시간 · 더미에서의 자리 (s 단위, 뒷줄이면 back) */
  rest: number;
  px: number;
  back: boolean;
  /** 뿅 나타나고 사라지는 크기 */
  show: number;
  showTo: number;
  /** 지금 그릴 자리 (발밑 가운데) · 크기 · 기울기 · 겹치는 차례 */
  x: number;
  y: number;
  k: number;
  r: number;
  z: number;
}

export interface TowerEvents {
  /** 판을 시작하며 한 명씩 내려앉았다 (지금 n 명) */
  load: (n: number) => void;
  /** 다 태웠다: 이제 문으로 갈 수 있다 */
  ready: () => void;
  /** 하나 더 올라탔다 · 내려간 친구가 방석에 앉았다 */
  land: (b: TowerBody, n: number) => void;
  soft: (b: TowerBody) => void;
  /** 문 앞에 멈췄다 (먼저 해 보지 않는 단계) */
  arrive: () => void;
  /** 천이 걷힌다 */
  unveil: (k: number) => void;
  /** 과일 아래에 섰는데 안 닿는다 */
  short: () => void;
  /** 대들보에 콩 (power 0~1) */
  bonk: (power: number) => void;
  /** 꼭 맞아서 맨 위 친구가 과일을 먹는다 · 문을 다 지나갔다 */
  munch: () => void;
  through: (k: number) => void;
  /** 더미 앞에 왔다 · 무너지며 한 명이 떠났다 (left 명 남음) · 더미에 떨어졌다 (i 번째) · 모두 떨어졌다 */
  pile: () => void;
  leave: (left: number) => void;
  drop: (b: TowerBody, i: number) => void;
  fallen: () => void;
}

export type TowerMode = "load" | "hold" | "drive" | "roll" | "pile" | "fall";

export class FriendTower {
  layout: TowerLayout | null = null;
  bodies: TowerBody[] = [];
  /** 탑에 탄 친구들 (올라타러 뛰어가는 친구까지. 맨 아래부터) */
  tower: TowerBody[] = [];
  /** 기다리는 친구들 (맨 앞이 발판에 서 있다) */
  line: TowerBody[] = [];
  gates: number[] = [];
  /** 지금 문 (gates.length 면 더미) */
  k = 0;
  /** 수레의 자리와 빠르기 */
  x = 0;
  v = 0;
  /** 화면이 보고 있는 문 (0 과 1 사이면 옮겨 가는 중) */
  cam = 0;
  mode: TowerMode = "hold";
  /** 문마다: 천에 덮여 있다 · 과일을 먹었다 */
  veiled: boolean[] = [];
  eaten: boolean[] = [];
  /** 문의 흔들림 (대들보에 콩 하면) */
  sway = 0;
  private swayV = 0;
  /** 발판의 눌림: 뜀틀 · 방석 */
  spring = 0;
  private springV = 0;
  puff = 0;
  private puffV = 0;
  /** 수레바퀴가 구른 만큼 (라디안) */
  wheel = 0;
  /** 맨 위 친구가 발돋움하는 남은 시간 */
  reach = 0;
  /** 맞는 발판이 빛나는 동안: 그 발판이 어서 누르라고 통통 뛴다 */
  invite: "more" | "less" | null = null;
  /** 화면에 나와 있는 발판 (한 가지 발판만 나오는 단계에서는 없는 발판의 친구도 숨는다) */
  pads = { more: true, less: true };
  /** 동작 줄이기 */
  still = false;
  on: TowerEvents = {
    load: () => {},
    ready: () => {},
    land: () => {},
    soft: () => {},
    arrive: () => {},
    unveil: () => {},
    short: () => {},
    bonk: () => {},
    munch: () => {},
    through: () => {},
    pile: () => {},
    leave: () => {},
    drop: () => {},
    fallen: () => {},
  };

  /** 문 앞에서 멈추지 않고 먼저 해 본다 */
  private tries = true;
  /** 수레가 서서 기다리는 남은 시간 */
  private pause = 0;
  /** 이 문에서 이 수로 벌써 알렸다 (안 닿아 · 콩) */
  private told = "";
  private clock = 0;
  private left = 0;
  private dropped = 0;
  /** 판이 끝나 모두 사라지는 중 */
  private gone = false;

  /** 화면의 크기가 정해지거나 바뀌었다. 서 있던 수레는 새 자리에 맞춰 선다 (문 앞까지의 거리가 화면마다 다르다) */
  resize(layout: TowerLayout | null) {
    this.layout = layout;
    if (layout && (this.mode === "load" || this.mode === "hold" || this.mode === "pile")) {
      this.x = -this.near();
      this.v = 0;
    }
  }

  /* ----- 판 ----- */

  /** 새 판: 앞의 start 명은 하늘에서 차례로 내려앉고, 나머지는 줄을 선다 */
  setRound(friends: TowerFriend[], o: { start: number; gates: number[]; tries: boolean; veil: boolean }) {
    this.gates = o.gates;
    this.tries = o.tries;
    this.veiled = o.gates.map(() => o.veil);
    this.eaten = o.gates.map(() => false);
    this.k = 0;
    this.v = 0;
    this.cam = 0;
    this.mode = "load";
    this.pause = 0;
    this.told = "";
    this.reach = 0;
    this.sway = this.swayV = 0;
    this.dropped = 0;
    this.gone = false;
    this.invite = null;
    // 하늘에서 내려앉는 사이: 많이 탈수록 촘촘하게
    const every = clamp(0.95 / Math.max(1, o.start), 0.11, 0.26);
    this.bodies = friends.map((f, i): TowerBody => {
      const riding = i < o.start;
      return {
        f,
        at: riding ? "air" : "away",
        to: riding ? "tower" : "away",
        floor: riding ? i : -1,
        dx: 0,
        dv: 0,
        q: 0,
        qv: 0,
        flat: 0,
        lift: 0,
        vy: 0,
        hitIn: -1,
        hit: 0,
        t: 0,
        delay: 0.25 + i * every,
        dur: DROP_S,
        over: -1,
        x0: 0,
        y0: 0,
        k0: 1,
        spin: 0,
        rest: 0,
        px: 0,
        back: false,
        show: 1,
        showTo: 1,
        x: 0,
        y: -9999,
        k: 1,
        r: 0,
        z: 14,
      };
    });
    this.tower = this.bodies.slice(0, o.start);
    this.line = this.bodies.slice(o.start);
    this.x = -this.near();
  }

  /** 모두 뿅 사라진다 (다음 판으로) */
  clear() {
    this.gone = true;
    this.bodies.forEach((b) => (b.showTo = 0));
  }

  /* ----- 놀이가 묻는 것 ----- */

  /** 탑의 수 */
  get n(): number {
    return this.tower.length;
  }
  /** 지금 문의 층수 (더미면 0) */
  get goal(): number {
    return this.gates[this.k] ?? 0;
  }
  body(id: string): TowerBody | undefined {
    return this.bodies.find((b) => b.f.id === id);
  }
  get top(): TowerBody | undefined {
    return this.tower[this.tower.length - 1];
  }
  /** 지금 문이 화면에 거의 다 들어왔다 */
  get seen(): boolean {
    return this.k < this.gates.length && this.cam > this.k - 0.4;
  }
  /** 다음 친구가 발판에 서 있다 (하나 더 할 수 있다) */
  get nextUp(): boolean {
    return this.line[0]?.at === "wait";
  }
  /** 아직 뛰어가는 중인 친구가 있다 */
  get busy(): boolean {
    return this.tower.some((b) => b.at === "air");
  }
  /** 과일 아래에 서서 안 닿는 채로 있다 · 대들보 앞에 막혀 있다 */
  get stuck(): "short" | "tall" | null {
    if (this.mode !== "drive" || this.busy || this.told !== this.key()) return null;
    return this.n < this.goal ? "short" : this.n > this.goal ? "tall" : null;
  }

  /* ----- 놀이가 시키는 것 ----- */

  /** 하나 더: 발판의 친구가 뛰어올라 맨 위에 탄다 */
  more(): TowerBody | null {
    const b = this.line[0];
    const l = this.layout;
    if (!b || !l) return null;
    this.line = this.line.slice(1);
    b.floor = this.tower.length;
    this.tower = [...this.tower, b];
    this.launch(b, "tower", CROUCH_S, HOP_S, 0.62 * l.s, Math.random() < 0.34 ? 1 : 0);
    b.qv += 5;
    this.springV += 9;
    this.reach = 0;
    return b;
  }

  /** 하나 빼기: 맨 위 친구가 방석으로 뛰어내려 줄 맨 뒤에 선다 */
  less(): TowerBody | null {
    const b = this.top;
    const l = this.layout;
    if (!b || !l) return null;
    this.tower = this.tower.slice(0, -1);
    this.line = [...this.line, b];
    // 방석에 앉아 있던 친구는 비켜 준다
    for (const o of this.bodies) if (o !== b && o.at === "cushion" && o !== this.line[0]) this.scoot(o);
    this.launch(b, "cushion", 0.06, HOP_S + 0.02, 0.34 * l.s, Math.random() < 0.34 ? -1 : 0);
    this.pause = Math.max(this.pause, 0.4);
    this.reach = 0;
    // 디디고 뛴 아래 친구들이 눌린다
    this.wave(this.tower.length - 1, 3.4);
    if (!this.still) this.tower.forEach((o, i) => (o.dv += (0.9 * (i + 1)) / Math.max(1, this.tower.length)));
    return b;
  }

  /** 문으로 가 본다 (천에 덮여 있으면 천부터 걷는다). 문 앞에 멈추기 전에 벌써 골랐으면 멈추지 않고 이어서 간다 */
  go() {
    if (this.mode === "hold" || (this.mode === "roll" && this.k < this.gates.length)) this.mode = "drive";
    if (this.mode === "drive" && this.veiled[this.k]) {
      this.veiled[this.k] = false;
      this.pause = UNVEIL_S;
      this.on.unveil(this.k);
    }
  }

  /** 가만히 있을 때 한 번 더 보여 준다: 다시 발돋움하거나 다시 콩 */
  again() {
    const s = this.stuck;
    if (s === "short") {
      this.told = "";
    } else if (s === "tall") {
      this.told = "";
      this.v = -1.5;
    }
  }

  /** 톡 건드린다: 탑이 휘청이고 그 친구가 폴짝 */
  poke(id: string) {
    const b = this.body(id);
    if (!b) return;
    b.qv += 4;
    if (this.still) return;
    if (b.at !== "tower") {
      if (b.lift <= 0) b.vy = 3.6;
      return;
    }
    const n = this.tower.length;
    const dir = b.dx > 0 ? -1 : 1;
    this.tower.forEach((o, i) => (o.dv += dir * (0.5 + 1.1 * (Math.min(i, b.floor) + 1)) * (1.4 / Math.max(3, n))));
    if (b === this.top && b.lift <= 0) b.vy = 2.6;
  }

  /** 문을 톡 건드린다: 문이 흔들린다 */
  knock() {
    this.swayV += this.still ? 0 : 3;
  }

  /** 지금은 쓰지 않는 발판을 눌렀다: 발판만 통통 (못 누른 것처럼 보이지 않게) */
  bounce(op: "more" | "less") {
    if (op === "more") this.springV += 6;
    else this.puffV += 7;
    const b = op === "more" ? this.line[0] : this.bodies.find((o) => o.at === "cushion");
    if (b) this.poke(b.f.id);
  }

  /** 와르르! 맨 위부터 더미로 쏟아진다 */
  fall() {
    if (this.mode !== "pile" || !this.layout) return;
    this.mode = "fall";
    this.dropped = 0;
    const n = this.tower.length;
    this.left = n;
    // 더미 위에 옆으로 나란히 (몸이 더미 밖으로 나가지 않게)
    const wide = Math.min(this.layout.pile.half / this.layout.s - 0.42, 0.34 * n);
    const order = this.tower.map((_, i) => i).sort(() => Math.random() - 0.5);
    this.tower.forEach((b, i) => {
      const at = n > 1 ? order[i] / (n - 1) - 0.5 : 0;
      b.px = at * 2 * wide + (Math.random() - 0.5) * 0.08;
      b.back = n > 3 && order[i] % 2 === 1;
      // 한 번 뒤로 젖혔다가 앞으로 쏟아진다
      if (!this.still) b.dv -= (1.7 * (i + 1)) / n + 0.3;
      const high = i * STEP;
      this.launch(b, "pile", 0.3 + (n - 1 - i) * Math.min(0.07, 0.4 / n), 0.36 + 0.17 * Math.sqrt(high), (0.16 + Math.random() * 0.3) * this.layout!.s, 1 + Math.round(Math.random()));
    });
    this.tower = [];
  }

  /* ----- 자리 ----- */

  /** 문과 문 사이 · 기다리는 자리와 문 사이 (s 단위) */
  private far(): number {
    const l = this.layout;
    return l ? l.gap / l.s : 4;
  }
  private near(): number {
    const l = this.layout;
    return l ? (l.gx - l.tx) / l.s : 1.9;
  }
  private key(): string {
    return `${this.k}:${this.n}`;
  }

  /** j 번째 문(더미)이 지금 화면의 어디인지 */
  gateX(j: number): number {
    const l = this.layout;
    return l ? l.gx + (j - this.cam) * l.gap : 0;
  }
  /** 더미의 가운데가 지금 화면의 어디인지 */
  get pileX(): number {
    const l = this.layout;
    return l ? l.pile.x + (this.gates.length - this.cam) * l.gap : 0;
  }
  /** 수레가 지금 화면의 어디인지 */
  get wagonX(): number {
    return this.gateX(this.k) + this.x * (this.layout?.s ?? 1);
  }

  /** i 층 바닥의 자리 (아래 친구들이 눌린 만큼 낮아진다) */
  private spot(i: number): { x: number; y: number; r: number } {
    const l = this.layout;
    if (!l) return { x: 0, y: 0, r: 0 };
    let y = l.ground - FLOOR * l.s;
    let dx = 0;
    let below = 0;
    for (let j = 0; j < i; j++) {
      const b = this.tower[j];
      if (!b || b.at !== "tower") {
        y -= l.u;
        continue;
      }
      y -= l.u * (1 - 0.5 * clamp(b.q, -0.25, 0.4)) + b.lift * l.s;
      below = dx;
      dx = b.dx + this.idle(j);
    }
    const lean = i > 0 ? (dx - below) * 0.9 : 0;
    return { x: this.wagonX + (dx + (i > 0 ? lean : 0)) * l.s, y, r: Math.atan2(lean, STEP) };
  }

  /** 서 있기만 해도 살랑살랑 (높은 친구일수록 크게) */
  private idle(i: number): number {
    if (this.still) return 0;
    return 0.0085 * (i + 1) * Math.sin(this.clock * 1.9 + i * 0.32);
  }

  private launch(b: TowerBody, to: TowerBody["to"], delay: number, dur: number, over: number, spin: number) {
    b.at = "air";
    b.to = to;
    b.t = 0;
    b.delay = delay;
    b.dur = this.still ? Math.min(0.32, dur) : dur;
    b.over = this.still ? 0.06 * over : over;
    b.spin = this.still ? 0 : spin;
    b.x0 = b.x;
    b.y0 = b.y - b.lift * (this.layout?.s ?? 1) * b.k;
    b.k0 = b.k;
    b.lift = 0;
    b.vy = 0;
    b.flat = 0;
    b.rest = 0;
  }

  /** 줄 맨 앞의 친구가 발판에 선다 */
  private callNext() {
    const b = this.line[0];
    const l = this.layout;
    if (!b || !l || b.at !== "away") return;
    b.x = l.w + l.more.s * 0.7;
    b.y = l.more.fy;
    b.k = l.more.s / l.s;
    this.launch(b, "wait", 0.14, 0.3, 0.3 * l.more.s, 0);
  }

  /** 방석에서 비켜 화면 밖으로 */
  private scoot(b: TowerBody) {
    const l = this.layout;
    if (l) this.launch(b, "away", 0, 0.34, 0.3 * l.less.s, 0);
  }

  /** 위에서 내려오는 충격이 맨 위(from)부터 아래로 차례로 전해진다 */
  private wave(from: number, power: number) {
    for (let i = from, d = 0; i >= 0; i--, d++) {
      const b = this.tower[i];
      if (!b) continue;
      b.hitIn = d * 0.032;
      b.hit = power * Math.pow(0.84, d);
    }
  }

  /* ----- 한 순간씩 ----- */

  /** dt 초만큼 움직인다. 느린 기기에서도 용수철이 튀지 않게 잘게 나눠 셈한다 */
  advance(dt: number) {
    let left = Math.min(0.08, dt);
    while (left > 0.0005) {
      const step = Math.min(1 / 100, left);
      this.step(step);
      left -= step;
    }
  }

  private step(dt: number) {
    const l = this.layout;
    if (!l) return;
    this.clock += dt;
    this.callNext();
    const before = this.v;
    this.ride(dt);
    this.wheel += (this.v * dt) / 0.115;
    this.look();
    this.chain(dt, (this.v - before) / dt);
    this.springs(dt);
    for (const b of [...this.bodies]) this.moveBody(b, dt, l);
  }

  /** 가려는 자리까지 부드럽게 (다 왔으면 true) */
  private seek(dt: number, to: number, max: number, acc: number): boolean {
    const dist = to - this.x;
    if (Math.abs(dist) < 0.012 && Math.abs(this.v) < 0.25) {
      this.x = to;
      this.v = 0;
      return true;
    }
    const want = Math.sign(dist) * Math.min(max, Math.sqrt(1.5 * acc * Math.abs(dist)));
    this.v += clamp(want - this.v, -acc * dt, acc * dt);
    this.x += this.v * dt;
    return false;
  }

  /** 제자리에 선다 */
  private brake(dt: number) {
    this.v += clamp(-this.v, -9 * dt, 9 * dt);
    this.x += this.v * dt;
  }

  private ride(dt: number) {
    if (this.mode === "roll") {
      const end = this.k >= this.gates.length;
      if (!this.seek(dt, -this.near(), 4.6, 7)) return;
      this.mode = end ? "pile" : "hold";
      if (end) this.on.pile();
      else this.on.arrive();
      return;
    }
    if (this.mode !== "drive") {
      this.brake(dt);
      return;
    }
    // 뛰어오르고 내리는 동안과 천이 걷히는 동안은 서서 기다린다
    if (this.pause > 0) {
      this.pause -= dt;
      this.brake(dt);
      return;
    }
    if (this.busy) {
      this.brake(dt);
      return;
    }
    const n = this.n;
    const m = this.goal;
    if (n > m) this.bump(dt, m);
    else if (n < m) {
      if (this.seek(dt, 0, 3.4, 6.5) && this.told !== this.key()) {
        this.told = this.key();
        this.reach = REACH_S;
        this.on.short();
      }
    } else this.pass(dt);
  }

  /** 한 층이라도 높으면: 위쪽 친구의 얼굴이 대들보에 콩! 그 앞에 선다 */
  private bump(dt: number, m: number) {
    if (this.told === this.key()) {
      this.seek(dt, HIT - 0.12, 1.2, 5);
      return;
    }
    this.seek(dt, HIT + 0.55, 2.5, 6.5);
    const face = Math.max(...this.tower.slice(m).map((b) => this.x + b.dx));
    if (face < HIT || this.v < 0.05) return;
    const power = clamp(this.v / 2.2, 0.25, 1);
    this.told = this.key();
    this.v = this.still ? 0 : -0.55 * this.v - 0.5;
    this.swayV += 5.5 * power;
    this.tower.slice(m).forEach((b) => {
      b.flat = 0.9;
      if (!this.still) b.dv = -1.7 * power;
      b.qv += 2.5;
    });
    this.on.bonk(power);
  }

  /** 꼭 맞다: 과일을 냠 하고 지나간다 */
  private pass(dt: number) {
    if (!this.eaten[this.k]) {
      if (!this.seek(dt, 0, 3.4, 6.5) && Math.abs(this.x) > 0.05) return;
      this.eaten[this.k] = true;
      this.pause = MUNCH_S;
      this.on.munch();
      return;
    }
    this.seek(dt, this.far() - this.near(), 4.6, 7);
    if (this.x < 1.05) return;
    const k = this.k;
    this.k += 1;
    this.x -= this.far();
    this.told = "";
    this.mode = this.k < this.gates.length && this.tries ? "drive" : "roll";
    this.on.through(k);
  }

  /** 화면은 수레가 문을 지나 다음 문 앞까지 가는 동안 따라간다 */
  private look() {
    const near = this.near();
    const way = this.far() - near;
    const ease = (p: number) => {
      const t = clamp(p, 0, 1);
      return t * t * (3 - 2 * t);
    };
    if (this.k > 0 && this.x < -near) this.cam = this.k - 1 + ease((this.x + this.far()) / way);
    else if (this.k < this.gates.length && this.eaten[this.k] && this.x > 0) this.cam = this.k + ease(this.x / way);
    else this.cam = this.k;
  }

  /** 목말 탄 친구들: 수레가 서고 갈 때마다 아래에서 위로 출렁임이 전해진다 */
  private chain(dt: number, acc: number) {
    const t = this.tower.filter((b) => b.at === "tower");
    if (this.still) {
      t.forEach((b) => (b.dx = b.dv = 0));
      return;
    }
    const m = this.goal;
    const wall = this.mode === "drive" && this.n > m && this.k < this.gates.length;
    t.forEach((b, i) => {
      const down = t[i - 1];
      const up = t[i + 1];
      let a = CHAIN.k * ((down?.dx ?? 0) - b.dx) - CHAIN.c * (b.dv - (down?.dv ?? 0)) - acc;
      if (up) a += CHAIN.k * (up.dx - b.dx) - CHAIN.c * (b.dv - up.dv);
      b.dv += a * dt;
    });
    t.forEach((b, i) => {
      b.dx += b.dv * dt;
      const base = t[i - 1]?.dx ?? 0;
      const dx = clamp(b.dx, base - CHAIN.bend, base + CHAIN.bend);
      if (dx !== b.dx) b.dv *= 0.5;
      b.dx = dx;
      // 대들보에 막힌 친구는 더 나아가지 못한다 (아래쪽만 들어가서 탑이 휜다)
      if (wall && b.floor >= m && this.x + b.dx > HIT) {
        b.dx = HIT - this.x;
        b.dv = Math.min(0, b.dv);
      }
    });
  }

  private springs(dt: number) {
    if (this.invite === "less" && !this.still) this.puffV += Math.sin(this.clock * 9) * 34 * dt;
    const spring = (x: number, v: number, k: number, c: number): [number, number] => {
      const nv = v + (-k * x - c * v) * dt;
      return [x + nv * dt, nv];
    };
    [this.sway, this.swayV] = spring(this.sway, this.swayV, 190, 6);
    [this.spring, this.springV] = spring(this.spring, this.springV, 420, 11);
    [this.puff, this.puffV] = spring(this.puff, this.puffV, 210, 10);
    if (this.reach > 0) {
      this.reach = Math.max(0, this.reach - dt);
      const b = this.top;
      // 발돋움하며 폴짝폴짝
      if (b && b.at === "tower" && b.lift <= 0 && b.vy === 0 && !this.still && this.reach > 0.2) {
        const beat = Math.floor((REACH_S - this.reach) / 0.62);
        if (beat !== Math.floor((REACH_S - this.reach - dt) / 0.62)) b.vy = 2.5;
      }
    }
  }

  private moveBody(b: TowerBody, dt: number, l: TowerLayout) {
    b.show += (b.showTo - b.show) * (1 - Math.exp(-dt * (b.showTo ? 9 : 16)));
    b.flat *= Math.exp(-dt * 7);
    if (b.hitIn >= 0) {
      b.hitIn -= dt;
      if (b.hitIn < 0) b.qv += b.hit;
    }
    if (b.vy !== 0 || b.lift > 0) {
      b.lift += b.vy * dt;
      b.vy -= GRAVITY * dt;
      if (b.lift <= 0) {
        b.lift = 0;
        b.qv += Math.min(4, Math.abs(b.vy) * 0.9);
        b.vy = 0;
      }
    }
    b.qv += (-JELLY.k * b.q - JELLY.c * b.qv) * dt;
    b.q += b.qv * dt;

    if (b.at === "air") {
      this.fly(b, dt, l);
      return;
    }
    b.rest += dt;
    if (b.at === "tower") {
      const p = this.spot(b.floor);
      const dx = b.dx + this.idle(b.floor);
      const below = b.floor > 0 ? (this.tower[b.floor - 1]?.dx ?? 0) + this.idle(b.floor - 1) : 0;
      b.x = this.wagonX + dx * l.s;
      b.y = p.y;
      b.r = Math.atan2(dx - below, STEP) * 0.85;
      b.k = 1;
      b.z = 30 - b.floor;
      return;
    }
    if (b.at === "wait") {
      if (!this.gone) b.showTo = this.pads.more ? 1 : 0;
      const bounce = this.invite === "more" && !this.still ? Math.abs(Math.sin(this.clock * 5.2)) * 0.12 : 0;
      b.x = l.more.fx;
      b.y = l.more.fy + (this.spring * 0.16 - bounce) * l.more.s;
      b.k = l.more.s / l.s;
      b.r = 0;
      b.z = 46;
      return;
    }
    if (b.at === "cushion") {
      b.x = l.less.fx;
      b.y = l.less.fy + this.puff * 0.2 * l.less.s;
      b.k = l.less.s / l.s;
      b.r = 0;
      b.z = 46;
      // 다음 차례면 뜀틀로 건너가고, 방석이 치워졌으면 화면 밖으로 간다
      if (b.rest > 0.5 && b === this.line[0] && this.pads.more) this.launch(b, "wait", 0, 0.46, 0.5 * l.more.s, 0);
      else if (b.rest > 0.4 && !this.pads.less) this.scoot(b);
      return;
    }
    if (b.at === "pile") {
      b.x = this.pileX + b.px * l.s;
      b.y = l.ground - (b.back ? 0.2 : 0.02) * l.s;
      b.k = 1;
      b.r *= Math.exp(-dt * 6);
      b.z = b.back ? 22 : 26;
      // 더미 속에서 신나서 폴짝폴짝
      if (!this.still && b.lift <= 0 && b.vy === 0 && b.rest > 0.25 && Math.random() < dt * 1.9) b.vy = 2.6 + Math.random() * 1.6;
      return;
    }
    b.y = -9999;
  }

  private fly(b: TowerBody, dt: number, l: TowerLayout) {
    const falling = b.over < 0;
    if (b.delay > 0) {
      b.delay -= dt;
      if (b.delay <= 0 && b.to === "pile") this.on.leave(--this.left);
      if (falling) {
        b.y = -9999;
        return;
      }
      if (b.to === "pile" || b.to === "cushion") {
        // 떠나기 전까지는 탑에 붙어 있다
        if (b.floor >= 0 && b.to === "pile") {
          b.dx += b.dv * dt;
          b.dv += (-40 * b.dx + 26) * dt;
          b.x0 = this.wagonX + clamp(b.dx, -0.12 * (b.floor + 1), 0.12 * (b.floor + 1)) * l.s;
        }
      }
      b.x = b.x0;
      b.y = b.y0;
      return;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const t = b.t;
    let x1 = b.x0;
    let y1 = b.y0;
    let k1 = b.k0;
    let r1 = 0;
    if (b.to === "tower") {
      const p = this.spot(b.floor);
      const lower = this.tower[b.floor - 1];
      x1 = lower && lower.at === "tower" ? this.wagonX + (lower.dx + this.idle(b.floor - 1)) * l.s : p.x;
      y1 = p.y;
      k1 = 1;
      r1 = lower ? lower.r : 0;
    } else if (b.to === "wait") {
      x1 = l.more.fx;
      y1 = l.more.fy;
      k1 = l.more.s / l.s;
    } else if (b.to === "cushion") {
      x1 = l.less.fx;
      y1 = l.less.fy;
      k1 = l.less.s / l.s;
    } else if (b.to === "pile") {
      x1 = this.pileX + b.px * l.s;
      y1 = l.ground - (b.back ? 0.2 : 0.02) * l.s;
      k1 = 1;
    } else {
      x1 = -l.less.s;
      y1 = l.less.fy;
    }
    if (falling) {
      b.x = x1;
      b.y = -0.4 * l.s + (y1 + 0.4 * l.s) * t * t;
      b.k = 1;
      b.r = 0;
      b.z = 30 - b.floor;
    } else {
      b.x = b.x0 + (x1 - b.x0) * (b.to === "tower" ? 1 - (1 - t) * (1 - t) * (1 + 0.4 * t) : t);
      b.y = arch(b.y0, y1, b.over, t);
      b.k = b.k0 + (k1 - b.k0) * t;
      const tilt = this.still ? 0 : Math.sin(t * Math.PI) * 0.24 * Math.sign(x1 - b.x0);
      b.r = (b.spin ? b.spin * Math.PI * 2 * ease(t) * Math.sign(x1 - b.x0 || 1) : tilt) + r1 * t;
      b.z = 48;
    }
    if (t < 1) return;
    this.arrive(b);
  }

  /** 다 뛰었다 */
  private arrive(b: TowerBody) {
    b.at = b.to;
    b.t = 0;
    b.rest = 0;
    b.r = 0;
    b.qv += this.still ? 1.5 : 5;
    if (b.at === "tower") {
      const lower = this.tower[b.floor - 1];
      b.dx = lower ? lower.dx : 0;
      b.dv = lower ? lower.dv : 0;
      this.wave(b.floor - 1, 4.4);
      const n = b.floor + 1;
      if (this.mode === "load") {
        this.on.load(n);
        if (!this.busy) {
          this.mode = "hold";
          this.on.ready();
        }
        return;
      }
      if (!this.still) this.tower.forEach((o, i) => o.at === "tower" && (o.dv += ((b.floor % 2 ? 0.8 : -0.8) * (i + 1)) / n));
      // 벌써 대들보 앞인데 더 높아졌으면, 한 걸음 물러났다가 다시 콩 하러 간다
      if (this.mode === "drive" && n > this.goal && this.x > HIT - 0.3 && this.x < 0) {
        this.v = -1.7;
        this.pause = 0.24;
      }
      this.on.land(b, n);
      return;
    }
    b.floor = -1;
    if (b.at === "cushion") {
      this.puffV += 11;
      this.on.soft(b);
    } else if (b.at === "wait") {
      this.springV += 5;
    } else if (b.at === "pile") {
      const i = this.dropped++;
      this.on.drop(b, i);
      if (!this.bodies.some((o) => o.at === "air" && o.to === "pile")) this.on.fallen();
    }
  }
}

const ease = (t: number) => t * t * (3 - 2 * t);

/** y0 에서 y1 까지, 둘 가운데 높은 쪽보다 over 만큼 더 솟았다가 내려오는 포물선 (화면의 y 는 아래로 자란다) */
function arch(y0: number, y1: number, over: number, t: number): number {
  const peak = Math.min(y0, y1) - Math.max(0.5, over);
  const up = Math.sqrt(y0 - peak);
  const down = Math.sqrt(y1 - peak);
  const at = up / (up + down);
  return t < at ? peak + (y0 - peak) * Math.pow((at - t) / at, 2) : peak + (y1 - peak) * Math.pow((t - at) / (1 - at), 2);
}
