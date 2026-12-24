/*
 * 쑥쑥 콩나무의 자리 잡기와 움직임 셈 (그림은 art/beans, 놀이는 games/BeanGame).
 *
 * 놀이는 "여기서 갈라 줘", "이 깍지를 깨워 줘", "남은 콩을 보내 줘" 만 알리고, 콩이 침대로 뛰어내리고 · 침대가 없어 통 튕겨
 * 병아리 머리에 떨어지고 · 다시 잎에 모여 함께 쿵 뛰면 콩나무가 쑥 자라고 · 꼭대기에서 줄기를 타고 내려오는 것은 여기서
 * 한 순간씩 셈한다. 무슨 일이 일어났는지는 on 으로 돌려준다.
 *
 * 콩은 판이 끝날 때까지 늘 같은 콩이고 잎에서의 자리도 늘 같다. 그래서 어디서 갈라도 더하거나 빠지는 콩이 없다.
 */

/** free 마음대로 가르기 · split 두 깍지에 맞춰 가르기 · join 깍지를 골라 잎에 모으기 */
export type BeanAsk = "free" | "split" | "join";

/** 한 판의 줄거리 */
export interface BeanStory {
  /** 전체 (잎의 자리 수) */
  n: number;
  ask: BeanAsk;
  /** 깍지가 닫혀 있고 숫자만 보인다 */
  signs: boolean;
  /** 차례마다: 가르기는 두 깍지의 침대 수, 모으기는 처음에 달린 깍지 셋의 콩 수, 마음대로 가르기는 빈 칸 */
  turns: number[][];
}

/* ---------- 모양 (모두 콩 하나의 크기에 대한 비율) ---------- */

/** 침대 하나의 폭 · 깍지 양 끝의 여유 */
export const BED = 1.04;
export const RIM = 0.3;
/** 모으기: 포개져 자는 콩 하나의 폭 · 닫힌 깍지의 폭 */
export const PACK = 0.74;
export const SHUT = 2.1;
/** 잎: 두께 · 양 끝의 여유 */
export const LEAF = { thick: 0.46, end: 0.46 } as const;
/** 콩의 발밑에서 몸 가운데까지 */
export const HALF = 0.46;
/** 깍지의 아래쪽 (발밑에서 숫자표까지) */
const BOAT = 0.44;
/** 잎의 윗면에서 깍지에 누운 콩의 정수리까지 */
const DROP = 0.92;
export type PodLook = "open" | "pack" | "shut";

/** 깍지의 폭 (콩 하나의 크기를 1 로) */
export const podWide = (beds: number, look: PodLook) =>
  look === "shut" ? SHUT : look === "pack" ? (beds - 1) * PACK + 1 + 2 * RIM : beds * BED + 2 * RIM;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/* ---------- 자리 잡기 ---------- */

interface Spot {
  x: number;
  y: number;
}

export interface BeanLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 콩 하나의 크기 */
  d: number;
  /** 줄기의 자리와 굵기 */
  stalk: { x: number; w: number };
  /** 잎: 왼쪽 끝 · 폭 · 콩이 앉는 높이 */
  leaf: { x: number; w: number; y: number };
  /** 잎의 자리마다 x */
  seats: number[];
  /** 깍지가 놓일 수 있는 왼쪽과 오른쪽 끝 · 두 줄의 높이 (한 줄이면 둘이 같다) */
  span: [number, number];
  rows: [number, number];
  /** 닫힌 깍지와 모으기 깍지의 자리 (왼쪽 · 가운데 · 오른쪽) */
  nests: [Spot, Spot, Spot];
  /** 병아리: 가운데 x · 발밑 · 크기, 말풍선의 왼쪽과 폭 */
  chick: { x: number; y: number; s: number };
  bubble: { x: number; w: number };
  /** 땅의 높이 */
  ground: number;
  /** 판의 끝에 콩나무를 통째로 보여 줄 때: 콩의 크기 비율 · 줄기의 가운데와 휘는 폭 · 꼭대기와 땅 · 층마다의 높이(아래부터) */
  view: { k: number; x: number; amp: number; top: number; ground: number; rows: number[]; gap: number };
}

/** 화면(폭 w · 높이 h)에 잎과 깍지와 병아리를 놓는다. 콩이 어디서 갈라져도 옆으로 잘리지 않는 크기로 */
export function beanLayout(w: number, h: number, story: Pick<BeanStory, "n" | "ask" | "signs"> & { floors: number }): BeanLayout {
  const { n, ask, signs, floors } = story;
  const wide = w > h * 1.15;
  const m = wide ? 12 : 6;
  const s = wide ? clamp(h * 0.34, 64, 176) : clamp(h * 0.15, 60, 164);
  const foot = h - (wide ? clamp(h * 0.02, 4, 16) : clamp(h * 0.016, 6, 20));
  // 가로 화면에서는 병아리가 왼쪽 아래에 서고 깍지가 그 오른쪽에 온다
  const span: [number, number] = wide ? [m + s * 1.02, w - m] : [m, w - m];
  const room = span[1] - span[0];

  const pitch = n > 7 ? 1.0 : 1.08;
  const across = [(w - 2 * m) / (n * pitch + 2 * LEAF.end)];
  const nest = signs ? SHUT : podWide(Math.max(1, n - 1), "pack");
  /** 두 깍지가 한 줄에 들어가는 크기 · 깍지 하나가 한 줄을 다 쓰는 크기 */
  const both = room / (n * BED + 4 * RIM + 0.18);
  const single = room / ((n - 1) * BED + 2 * RIM);
  let two = false;
  if (ask === "join") {
    across.push(wide ? room / (3 * nest + 0.5) : (w / 2 - m - 3) / nest);
    two = !wide;
  } else if (n <= 5 || wide || both >= 46) across.push(both);
  else {
    across.push(single);
    two = true;
  }
  // 닫힌 깍지 둘이 나란히
  if (ask !== "join" && (ask === "free" || signs)) across.push(room / (2 * SHUT + 0.16));

  // 세로: 잎 위의 여유 · 콩 · 잎과 깍지 사이 · 누운 콩 · 숫자표. 세로 화면은 그 아래에 병아리와 병아리 머리 위의 콩
  const between = 1.62;
  const tall = 0.3 + 1 + DROP + 1 + BOAT + (two ? between : 0) + (wide ? 0.05 : 0.95);
  const under = wide ? s * 0.45 + 30 : s;
  const floor = wide ? h - under : foot - under;
  const d = Math.min(124, ...across, (floor - 4) / tall);
  const spare = Math.max(0, floor - 4 - tall * d);
  const y = 4 + (1.3 * d + spare * (wide ? 0.36 : 0.42));
  const row0 = y + (DROP + 1) * d + spare * (wide ? 0.2 : 0.16);
  const rows: [number, number] = [row0, two ? row0 + (between * d + spare * 0.06) : row0];

  const x = w / 2;
  const long = (n * pitch + 2 * LEAF.end) * d;
  const seats = Array.from({ length: n }, (_, i) => x + (i - (n - 1) / 2) * pitch * d);
  // 깍지 셋: 넓은 화면은 한 줄로, 좁은 화면은 가운데 것을 아랫줄에
  const mid = (span[0] + span[1]) / 2;
  const far = wide ? Math.min((nest + 0.34) * d, (room - nest * d) / 2) : w / 2 - m - (nest * d) / 2;
  const middle = (rows[0] + rows[1]) / 2;
  // 가르기의 닫힌 깍지 둘: 줄기 양옆
  const half = (SHUT * d) / 2;
  const off = Math.max(half + 0.08 * d, Math.min(w * 0.23, 2.7 * d));
  const shut = [Math.max(span[0] + half, x - off), Math.min(span[1] - half, x + off)];
  if (shut[1] - shut[0] < 2 * half + 0.16 * d) shut[1] = shut[0] + 2 * half + 0.16 * d;
  const nests: [Spot, Spot, Spot] =
    ask === "join"
      ? [
          { x: (wide ? mid : x) - far, y: rows[0] },
          { x: wide ? mid : x, y: rows[1] },
          { x: (wide ? mid : x) + far, y: rows[0] },
        ]
      : [
          { x: shut[0], y: middle },
          { x, y: middle },
          { x: shut[1], y: middle },
        ];

  const chick = { x: wide ? m + s / 2 : Math.max(m + s / 2, w * 0.21), y: foot, s };
  const left = chick.x + s / 2 + (wide ? 18 : 16);
  const bubble = { x: left, w: Math.min(w - left - 8, 420) };

  // 콩나무 전체 보기: 위에는 꼭대기의 그림, 아래에는 땅. 층마다 콩 한 줄과 양쪽의 숫자가 들어간다
  const top = h * (wide ? 0.25 : 0.22);
  const base = h * (wide ? 0.86 : 0.87);
  const gap = (base - top) / (floors + 0.55);
  const small = Math.min(gap * 0.62, (w - 2 * m) / (n * pitch + 3.4), d);
  const view = {
    k: small / d,
    x,
    amp: Math.min(w * 0.07, small * 0.7),
    top,
    ground: base,
    gap,
    rows: Array.from({ length: floors }, (_, i) => base - (i + 0.78) * gap),
  };
  return {
    w,
    h,
    wide,
    d,
    stalk: { x, w: clamp(d * 0.42, 17, 40) },
    leaf: { x: x - long / 2, w: long, y },
    seats,
    span,
    rows,
    nests,
    chick,
    bubble,
    ground: h * (wide ? 0.8 : 0.85),
    view,
  };
}

/** 왼쪽에 침대 a 개, 오른쪽에 b 개인 두 깍지의 자리. 되도록 콩 바로 아래에 와서, 틈이 갈라야 할 곳을 가리킨다 */
export function pairSpots(l: BeanLayout, a: number, b: number): [Spot, Spot] {
  const { d, span, rows, seats } = l;
  const wa = podWide(a, "open") * d;
  const wb = podWide(b, "open") * d;
  const room = span[1] - span[0];
  if (wa + wb + 0.12 * d > room)
    return [
      { x: span[0] + wa / 2, y: rows[0] },
      { x: span[1] - wb / 2, y: rows[1] },
    ];
  const gap = Math.min(l.wide ? 0.85 * d : 0.42 * d, room - wa - wb);
  const joint = ((seats[a - 1] ?? l.stalk.x) + (seats[a] ?? l.stalk.x)) / 2;
  const x = clamp(joint - gap / 2 - wa, span[0], span[1] - wa - gap - wb);
  const y = (rows[0] + rows[1]) / 2;
  return [
    { x: x + wa / 2, y },
    { x: x + wa + gap + wb / 2, y },
  ];
}

/** 전체 보기에서 높이 y 일 때 줄기의 x (그림도 이 값으로 그린다) */
export function vineAt(l: BeanLayout, y: number): number {
  const v = l.view;
  return v.x + v.amp * Math.sin(((y - v.top) / v.gap) * Math.PI);
}

/* ---------- 움직임 ---------- */

const JELLY = { k: 300, c: 15 };
/** 잎과 깍지의 출렁임 */
const SWING = { k: 170, c: 11 };
/** 제자리에서 뛸 때의 중력 (콩 크기 / 초²) */
const GRAVITY = 19;
/** 갈라질 때: 콩 하나마다의 사이 · 날아가는 시간 */
const FALL_S = 0.5;
/** 튕겨서 병아리 머리까지 */
const TOSS_S = 0.66;
/** 깨어나 잎까지 */
const RISE_S = 0.52;
/** 침대에 다 누운 뒤 이불을 덮기까지 · 다 모인 뒤 함께 뛰기까지 */
const TUCK_S = 0.5;
const FULL_S = 0.7;
/** 콩나무가 한 층 자라는 시간 · 판을 시작하며 돋아나는 시간 */
const GROW_S = 1.15;
const SPROUT_S = 0.75;
/** 꼭대기에서 좋아하는 시간 · 전체 보기로 물러나는 시간 · 줄기를 타고 내려오는 시간 */
const TOP_S = 0.95;
const VIEW_S = 0.55;
const SLIDE_S = 1.05;

export interface Bean {
  id: string;
  /** leaf 잎 · bed 깍지 침대 · chick 병아리 머리 위 · air 뛰는 중(to 로) · vine 줄기를 타는 중 · ground 땅 */
  at: "leaf" | "bed" | "chick" | "air" | "vine" | "ground";
  to: "leaf" | "bed" | "chick" | "bonk" | "ground";
  /** 잎에서의 자리 · 깍지의 번호와 그 안의 침대 · 병아리 위에서 몇 번째 */
  seat: number;
  pod: number;
  bed: number;
  perch: number;
  /** 모자의 색 (-1 이면 안 썼다) */
  cap: number;
  asleep: boolean;
  /** 몇 층에 있는지. 콩나무와 함께 올라가는 콩은 ride */
  floor: number;
  ride: boolean;
  /** 납작하게 눌린 정도와 빠르기 · 제자리에서 뛴 높이와 빠르기 (콩 크기) · 옆으로 기운 정도 */
  q: number;
  qv: number;
  lift: number;
  vy: number;
  lean: number;
  /** 뛰는 중: 기다림 · 진행(0~1) · 걸리는 시간 · 솟는 높이(px) · 도는 만큼 · 떠난 자리 */
  delay: number;
  t: number;
  dur: number;
  over: number;
  spin: number;
  x0: number;
  y0: number;
  k0: number;
  /** 뿅 나타나는 크기 */
  show: number;
  showTo: number;
  /** 지금 그릴 자리 (몸 가운데) · 크기 · 기울기 · 겹치는 차례 */
  x: number;
  y: number;
  k: number;
  r: number;
  z: number;
}

export interface BeanPod {
  id: number;
  /** -1 왼쪽 · 0 가운데 · 1 오른쪽 */
  side: -1 | 0 | 1;
  /** 침대 수 (모으기에서는 자고 있는 콩의 수) */
  beds: number;
  /** 이불과 모자의 색 */
  color: number;
  look: PodLook;
  /** 이불을 덮었다 · 자던 콩이 깨어 나가서 벌어졌다 · 아직 몇 명이 올지 몰라 줄기 양옆에 달려 있다 (마음대로 가르기) */
  tuck: boolean;
  burst: boolean;
  loose: boolean;
  floor: number;
  /** 가운데 x · 누운 콩의 발밑 y · 출렁임 · 기울기 · 뿅 나타나는 크기 */
  x: number;
  y: number;
  dip: number;
  dipV: number;
  r: number;
  rv: number;
  show: number;
  showTo: number;
}

export interface BeanLeaf {
  id: number;
  floor: number;
  ride: boolean;
  dip: number;
  dipV: number;
  r: number;
  rv: number;
  /** 돋아난 크기 */
  show: number;
  showTo: number;
}

/** 한 층의 콩 줄에서 같은 색 모자끼리 이어진 만큼 (2 와 3) */
export interface BeanPart {
  n: number;
  cap: number;
}

/**
 * sprout 돋아나는 중 · leaf 어디서 가를지 기다림 · fall 침대로 뛰는 중 · bed 다 누웠다(깨우기를 기다림) ·
 * pick 깨울 깍지를 고르기를 기다림 · spare 남은 콩이 병아리 위에 있다 · full 잎이 꽉 찼다 · jump 다 같이 쿵 · grow 쑥쑥 ·
 * top 꼭대기 · view 전체 보기로 물러나는 중 · slide 줄기를 타고 내려오는 중 · done 다 내려왔다
 */
export type BeanMode =
  | "sprout"
  | "leaf"
  | "fall"
  | "bed"
  | "pick"
  | "spare"
  | "full"
  | "jump"
  | "grow"
  | "top"
  | "view"
  | "slide"
  | "done";

export interface BeanEvents {
  /** 깍지 · 콩의 모양이 바뀌었다 (다시 그린다) */
  change: () => void;
  /** 이번 차례에 아이가 할 일이 준비됐다 */
  ready: (turn: number) => void;
  /** 침대에 누웠다 (k: 이번에 누운 차례, 0 부터) · 이 깍지로 온 콩이 다 왔다 */
  bed: (b: Bean, k: number) => void;
  side: (p: BeanPod) => void;
  /** 자리가 없어 통 튕겼다 · 병아리 머리에 떨어졌다 · 다 떨어지고 count 가 남았다 */
  bonk: (b: Bean) => void;
  perch: (b: Bean, i: number) => void;
  spare: (count: number) => void;
  /** 모두 침대에 누웠다 · 이불을 덮고 잠들었다 */
  bedded: () => void;
  tucked: () => void;
  /** 잎에 앉았다 (지금 잎에 k 명) · 깨운 콩이 다 앉았는데 자리가 count 남았다 · 꽉 찼다 */
  sit: (b: Bean, k: number) => void;
  room: (count: number) => void;
  full: () => void;
  /** 함께 뛰어서 쿵 · 쑥(i 번째) · 꼭대기에 왔다 */
  stomp: () => void;
  surge: (i: number) => void;
  top: () => void;
  /** 전체 보기: 물러나기 시작했다 · 줄기를 타고 row 층을 지난다 · 땅에 내렸다 (k 번째) · 모두 내려왔다 */
  view: () => void;
  pass: (row: number) => void;
  ground: (k: number) => void;
  done: () => void;
}

const NOTHING = () => {};

/** 콩나무가 자라는 모양: 쑥 · 쑥 · 쑥 세 번에 나눠서 */
const SURGES = 3;
function surge(p: number): number {
  const x = clamp(p, 0, 1) * SURGES;
  const i = Math.min(SURGES - 1, Math.floor(x));
  return (i + 1 - Math.pow(1 - (x - i), 2.3)) / SURGES;
}

export class Beanstalk {
  layout: BeanLayout | null = null;
  story: BeanStory = { n: 0, ask: "free", signs: false, turns: [] };
  beans: Bean[] = [];
  pods: BeanPod[] = [];
  /** 지금 잎 (모으기에서 자라는 동안은 콩을 태운 채 아래로 밀려나는 앞의 잎도 있다) */
  leaves: BeanLeaf[] = [];
  /** 층마다 어떻게 갈라졌는지 (아래층부터. 판의 끝에 콩나무를 통째로 보여 줄 때 쓴다) */
  rows: BeanPart[][] = [];
  turn = 0;
  mode: BeanMode = "sprout";
  /** 자란 만큼 (층) · 밤이 된 정도 · 전체 보기로 물러난 정도 */
  climb = 0;
  night = 0;
  zoom = 0;
  /** 판을 시작하며 땅에서 돋아난 정도 */
  sprout = 0;
  /** 지금 누르고 있는 이음매 (왼쪽에 몇 명인지) · 누른 동안 부푼 정도 */
  press: number | null = null;
  swell = 0;
  /** 활짝 핀 꽃: 어느 이음매에서 몇 초 전에 피었는지 */
  bloom: { at: number; t: number } | null = null;
  /** 병아리가 눌린 정도 */
  duck = 0;
  private duckV = 0;
  /** 동작 줄이기 */
  still = false;
  /** 모으기: 비워진 깍지 자리에 다음에 달릴 깍지의 콩 수 (need: 잎에 남은 자리, others: 지금 달린 깍지들) */
  refill: (need: number, others: number[]) => number = (need) => need;
  on: BeanEvents = {
    change: NOTHING,
    ready: NOTHING,
    bed: NOTHING,
    side: NOTHING,
    bonk: NOTHING,
    perch: NOTHING,
    spare: NOTHING,
    bedded: NOTHING,
    tucked: NOTHING,
    sit: NOTHING,
    room: NOTHING,
    full: NOTHING,
    stomp: NOTHING,
    surge: NOTHING,
    top: NOTHING,
    view: NOTHING,
    pass: NOTHING,
    ground: NOTHING,
    done: NOTHING,
  };

  private clock = 0;
  /** 지금 모드에 들어온 뒤의 시간 */
  private since = 0;
  private podId = 0;
  private beanId = 0;
  private leafId = 0;
  private landed = 0;
  private surged = 0;
  private budded = false;
  private passed = 0;
  private down = 0;
  /** 비워진 깍지 자리에 새 깍지가 돋기까지 */
  private sprouts: { side: -1 | 0 | 1; wait: number }[] = [];
  private hopIn = 1.6;
  private leaving = false;

  /* ----- 판 ----- */

  /** 화면의 크기가 바뀌었다. 뛰고 있던 콩은 떠난 자리를 새 화면에 맞춰 옮긴다 */
  resize(layout: BeanLayout | null) {
    const was = this.layout;
    this.layout = layout;
    if (!layout || !was) return;
    const kx = layout.w / was.w;
    const ky = layout.h / was.h;
    this.beans.forEach((b) => {
      b.x0 *= kx;
      b.y0 *= ky;
      b.over *= layout.d / was.d;
    });
    this.pods.forEach((p) => this.snap(p));
  }

  setRound(story: BeanStory) {
    this.story = story;
    this.turn = 0;
    this.climb = this.night = this.zoom = this.sprout = 0;
    this.press = null;
    this.swell = 0;
    this.bloom = null;
    this.duck = this.duckV = 0;
    this.sprouts = [];
    this.leaving = false;
    this.passed = this.down = 0;
    this.pods = [];
    this.rows = [];
    this.leaves = [this.newLeaf(0)];
    this.beans =
      story.ask === "join"
        ? []
        : Array.from({ length: story.n }, (_, i) => ({ ...this.newBean(), at: "leaf" as const, seat: i, ride: true }));
    this.enter("sprout");
    this.on.change();
  }

  /** 모두 사라진다 (다음 판으로) */
  clear() {
    this.leaving = true;
  }

  private enter(mode: BeanMode) {
    this.mode = mode;
    this.since = 0;
  }

  private newLeaf(floor: number, show = 1): BeanLeaf {
    return { id: this.leafId++, floor, ride: true, dip: 0, dipV: 0, r: 0, rv: 0, show, showTo: show };
  }

  private newBean(): Bean {
    return {
      id: `b${this.beanId++}`,
      at: "leaf",
      to: "leaf",
      seat: -1,
      pod: -1,
      bed: 0,
      perch: 0,
      cap: -1,
      asleep: false,
      floor: 0,
      ride: false,
      q: 0,
      qv: 0,
      lift: 0,
      vy: 0,
      lean: 0,
      delay: 0,
      t: 0,
      dur: 1,
      over: 0,
      spin: 0,
      x0: 0,
      y0: 0,
      k0: 1,
      show: 1,
      showTo: 1,
      x: -9999,
      y: -9999,
      k: 1,
      r: 0,
      z: 22,
    };
  }

  private newPod(side: BeanPod["side"], beds: number, look: PodLook, floor: number, color: number): BeanPod {
    const p: BeanPod = {
      id: this.podId++,
      side,
      beds,
      color,
      look,
      tuck: false,
      burst: false,
      loose: this.story.ask === "free",
      floor,
      x: 0,
      y: 0,
      dip: 0,
      dipV: 0,
      r: 0,
      rv: 0,
      show: 0,
      showTo: 1,
    };
    this.pods = [...this.pods, p];
    return p;
  }

  /** 자고 있는 콩 k 명이 든 깍지를 단다 (모으기) */
  private nest(side: BeanPod["side"], k: number, floor: number): BeanPod {
    // 모자의 색이 무리를 가른다: 달려 있는 깍지, 잎의 무리와 모두 다른 색. 다섯 색을 다 썼으면 적어도 빈자리 옆의 무리와는 다른 색
    const hung = this.pods.filter((p) => p.floor === floor && p.showTo > 0).map((p) => p.color);
    const crew = this.crew(floor);
    const empty = (seat: number) => seat >= 0 && seat < this.story.n && !crew.some((b) => b.seat === seat);
    const free = (near: Bean[]) => [0, 1, 2, 3, 4].find((c) => !hung.includes(c) && !near.some((b) => b.cap === c));
    const color = free(crew) ?? free(crew.filter((b) => empty(b.seat - 1) || empty(b.seat + 1))) ?? 0;
    const p = this.newPod(side, k, this.story.signs ? "shut" : "pack", floor, color);
    p.tuck = true;
    const more = Array.from({ length: k }, (_, i) => ({
      ...this.newBean(),
      at: "bed" as const,
      pod: p.id,
      bed: i,
      cap: color,
      asleep: true,
      floor,
      show: 0,
      showTo: this.story.signs ? 0 : 1,
    }));
    this.beans = [...this.beans, ...more];
    return p;
  }

  /** 이번 차례의 깍지를 단다 */
  private hang(turn: number) {
    const { ask, signs, turns } = this.story;
    const parts = turns[turn] ?? [];
    const floor = turn;
    const before = this.pods.length;
    if (ask === "join") ([-1, 0, 1] as const).forEach((side, i) => parts[i] && this.nest(side, parts[i], floor));
    else {
      const look: PodLook = signs ? "shut" : "open";
      this.newPod(-1, parts[0] ?? 1, look, floor, 0);
      this.newPod(1, parts[1] ?? 1, look, floor, 1);
    }
    this.pods.slice(before).forEach((p) => this.snap(p));
    this.on.change();
  }

  /* ----- 놀이가 묻는 것 ----- */

  bean(id: string): Bean | undefined {
    return this.beans.find((b) => b.id === id);
  }
  pod(id: number): BeanPod | undefined {
    return this.pods.find((p) => p.id === id);
  }
  /** 지금 잎 */
  get leaf(): BeanLeaf {
    return this.leaves[this.leaves.length - 1];
  }
  /** 지금 층에 달린 깍지 */
  get here(): BeanPod[] {
    return this.pods.filter((p) => p.floor === this.turn && p.showTo > 0);
  }
  /** floor 층의 잎에 앉았거나 앉으러 가는 콩 */
  private crew(floor = this.turn): Bean[] {
    return this.beans.filter((b) => (b.ride || b.floor === floor) && (b.at === "leaf" || (b.at === "air" && b.to === "leaf")));
  }
  /** 잎에 남은 자리 */
  get room(): number {
    return this.story.n - this.crew().length;
  }
  /** 병아리 위에서 기다리는 콩 (맨 위가 마지막) */
  get spares(): Bean[] {
    return this.beans.filter((b) => b.at === "chick").sort((a, b) => a.perch - b.perch);
  }
  /** 이 깍지에서 자고 있거나 누워 있는 콩 */
  inPod(id: number): Bean[] {
    return this.beans.filter((b) => b.pod === id && b.at === "bed").sort((a, b) => a.bed - b.bed);
  }
  private get flying(): boolean {
    return this.beans.some((b) => b.at === "air");
  }
  /** 화면의 x 에서 가장 가까운 이음매 (왼쪽에 몇 명인지, 1 부터 n-1) */
  jointAt(x: number): number {
    const l = this.layout;
    if (!l) return 1;
    let best = 1;
    for (let j = 1; j < this.story.n; j++) if (Math.abs(this.jointX(j) - x) < Math.abs(this.jointX(best) - x)) best = j;
    return best;
  }
  jointX(j: number): number {
    const l = this.layout;
    return l ? (l.seats[j - 1] + l.seats[j]) / 2 : 0;
  }

  /* ----- 놀이가 시키는 것 ----- */

  /**
   * 왼쪽에 j 명이 되게 가른다. 꽃이 팡 피면서 왼쪽 콩은 왼쪽 깍지로, 오른쪽 콩은 오른쪽 깍지로 한 명씩 뛰어내린다.
   * 침대가 없는 콩은 통 튕겨서 병아리 머리 위로 간다
   */
  split(j: number) {
    const l = this.layout;
    const [left, right] = this.here;
    if (this.mode !== "leaf" || !l || !left || !right) return;
    const { n, ask } = this.story;
    if (ask === "free") {
      left.beds = j;
      right.beds = n - j;
    }
    for (const p of [left, right]) {
      p.look = "open";
      p.loose = false;
    }
    this.press = null;
    this.bloom = { at: j, t: 0 };
    this.leaf.dipV += this.still ? 0 : 5;
    this.landed = 0;
    const every = this.still ? 0.09 : clamp(0.62 / n, 0.066, 0.13);
    // 바깥쪽부터 차례로: 왼쪽은 왼쪽 끝부터, 오른쪽은 오른쪽 끝부터
    const order = [...Array(n).keys()].sort((a, b) => (a < j ? a : n + n - a) - (b < j ? b : n + n - b));
    let bumped = 0;
    order.forEach((i, k) => {
      const b = this.beans.find((o) => o.seat === i && o.at === "leaf");
      if (!b) return;
      const p = i < j ? left : right;
      // 콩마다 제 침대가 있다: 앞의 a 명은 왼쪽 깍지, 나머지는 오른쪽 깍지
      const bed = p === left ? i : i - left.beds;
      const fits = bed >= 0 && bed < p.beds;
      b.pod = p.id;
      b.bed = fits ? bed : p === left ? p.beds - 1 : 0;
      b.ride = false;
      b.floor = this.turn;
      if (!fits) b.perch = bumped++;
      this.launch(b, fits ? "bed" : "bonk", 0.04 + k * every, FALL_S, 0.62 * l.d, i < j ? -1 : 1);
    });
    this.enter("fall");
    this.on.change();
  }

  /** 남은 콩 한 명을 빈 침대로 보낸다 (맨 위의 콩부터). 가르기는 옆 깍지의 빈 침대, 모으기는 자다 나온 제 침대 */
  settle(): Bean | null {
    const l = this.layout;
    const b = this.spares[this.spares.length - 1];
    if (!b || !l) return null;
    if (this.story.ask !== "join") {
      const [left, right] = this.here;
      if (!left || !right) return null;
      const home = b.seat < left.beds ? left : right;
      b.pod = home.id;
      b.bed = home === left ? b.seat : b.seat - left.beds;
    }
    this.launch(b, "bed", 0, 0.56, 0.9 * l.d, Math.random() < 0.5 ? 1 : -1);
    this.duckV += 5;
    return b;
  }

  /** 이 깍지의 콩들을 깨운다: 뿅뿅 잎으로 올라간다. 잎에 자리가 없는 콩은 통 튕겨서 병아리 머리 위로 간다. 깨운 콩의 수를 돌려준다 */
  wake(id: number): number {
    const l = this.layout;
    const p = this.pod(id);
    if (!p || !l || (this.mode !== "bed" && this.mode !== "pick")) return 0;
    const crew = this.inPod(id);
    if (!crew.length || (this.story.ask === "join" && this.room < 1)) return 0;
    p.tuck = false;
    p.burst = true;
    p.dipV += 4;
    let seats = crew.map((b) => b.seat);
    if (this.story.ask === "join") {
      const taken = new Set(this.crew().map((b) => b.seat));
      seats = [...Array(this.story.n).keys()].filter((i) => !taken.has(i));
      if (p.side > 0) seats.reverse();
    }
    const every = this.still ? 0.08 : clamp(0.5 / crew.length, 0.07, 0.12);
    let bumped = 0;
    // 오른쪽 자리부터 앉을 때는 오른쪽에 누운 콩부터 (서로 엇갈리지 않게)
    (p.side > 0 && this.story.ask === "join" ? [...crew].reverse() : crew).forEach((b, k) => {
      b.asleep = false;
      b.showTo = 1;
      const seat = seats[k];
      // 닫힌 깍지에서는 작게 나와서 커진다
      if (this.story.signs && this.story.ask === "join") b.k = 0.3;
      if (seat === undefined) {
        b.perch = bumped++;
        b.seat = seats[seats.length - 1];
      } else b.seat = seat;
      if (this.story.ask !== "join") b.ride = true;
      this.launch(b, seat === undefined ? "bonk" : "leaf", 0.03 + k * every, RISE_S, 0.5 * l.d, 0);
      b.qv += 6;
    });
    this.on.change();
    return crew.length;
  }

  /** 톡 건드린 콩이 폴짝 */
  poke(id: string) {
    const b = this.bean(id);
    if (!b || b.at === "air") return;
    b.qv += 5;
    if (!this.still && b.lift <= 0) b.vy = 3;
  }

  /** 잎이 출렁이고 위의 콩들이 들썩 (지금은 가를 수 없는 곳을 눌렀을 때) */
  jiggle(x?: number) {
    const l = this.layout;
    if (this.still || !l) return;
    this.leaf.dipV += 3;
    if (x !== undefined) this.leaf.rv += clamp((x - l.stalk.x) / l.w, -0.5, 0.5) * 1.6;
    this.crew().forEach((b) => b.at === "leaf" && b.lift <= 0 && (b.vy = 1.5 + Math.random() * 0.8));
  }

  /** 깍지가 흔들린다 */
  rock(id: number) {
    const p = this.pod(id);
    if (!p) return;
    p.dipV += 3.4;
    if (!this.still) p.rv += (Math.random() < 0.5 ? -1 : 1) * 2.4;
  }

  /** 병아리가 움찔 */
  bob() {
    this.duckV += 6;
  }

  /* ----- 자리 ----- */

  /** 층의 높이만큼 아래로 밀려난 거리 (px) */
  drop(e: { floor: number; ride?: boolean }): number {
    const l = this.layout;
    return !l || e.ride ? 0 : (this.climb - e.floor) * l.h;
  }
  /** 잎이 아직 땅에서 덜 올라온 거리 (px) */
  get low(): number {
    const l = this.layout;
    return l ? (1 - this.sprout) * (l.ground - l.leaf.y + l.d) : 0;
  }
  /** 이 잎의 x 자리에서 콩이 앉는 높이 */
  leafY(leaf: BeanLeaf, x: number): number {
    const l = this.layout;
    if (!l) return 0;
    return l.leaf.y + this.drop(leaf) + this.low + leaf.dip * 0.09 * l.d + (x - l.stalk.x) * leaf.r * 0.1;
  }

  /** 깍지가 달릴 자리 (흔들리기 전) */
  spot(p: BeanPod): Spot {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    if (p.look !== "open" || p.loose) return l.nests[(p.side + 1) as 0 | 1 | 2];
    const pair = this.pods.filter((o) => o.floor === p.floor);
    const a = pair.find((o) => o.side < 0)?.beds ?? 1;
    const b = pair.find((o) => o.side > 0)?.beds ?? 1;
    return pairSpots(l, a, b)[p.side < 0 ? 0 : 1];
  }
  private snap(p: BeanPod) {
    const s = this.spot(p);
    p.x = s.x;
    p.y = s.y;
  }
  /** 깍지 안 i 번째 침대에 누운 콩의 몸 가운데 (층이 밀려난 만큼까지) */
  bedAt(p: BeanPod, i: number): Spot {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const step = p.look === "open" ? BED : PACK;
    const dx = p.look === "shut" ? 0 : (i - (p.beds - 1) / 2) * step * l.d;
    return { x: p.x + dx, y: p.y + this.drop(p) + p.dip * 0.08 * l.d - HALF * l.d + dx * p.r * 0.1 };
  }
  /** 병아리 위(셋째부터는 병아리 옆)의 자리 */
  private perchAt(i: number): Spot {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const { chick: c, d } = l;
    if (i < 2) return { x: c.x + c.s * 0.02, y: c.y - c.s * (0.86 - 0.12 * this.duck) - (0.38 + i * 0.84) * d };
    const from = c.x + c.s * 0.48;
    const per = Math.max(1, Math.floor((l.w - 6 - from) / (0.98 * d)));
    const j = i - 2;
    return { x: from + ((j % per) + 0.5) * 0.98 * d, y: c.y - (HALF + Math.floor(j / per) * 0.86) * d };
  }
  /** 땅에 내려와 나란히 선 자리 */
  private groundAt(i: number): Spot {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const { n } = this.story;
    // 병아리 옆에 나란히 (넓은 화면은 줄기 앞에)
    const small = l.view.k * l.d;
    const [from, to] = l.wide ? [l.w * 0.03, l.w * 0.97] : [l.chick.x + l.chick.s * 0.5, l.w - 6];
    // 폴짝 뛰어 납작해질 때의 팔까지 화면 안에 들어오게 양쪽 끝을 비워 둔다
    const step = Math.min(small * 1.12, (to - from - small * 1.7) / Math.max(1, n - 1));
    return { x: (from + to) / 2 + (i - (n - 1) / 2) * step, y: l.view.ground + 0.34 * small };
  }
  /** 전체 보기에서 꼭대기 잎의 자리 */
  private peakAt(i: number): Spot {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const small = l.view.k * l.d;
    return { x: l.view.x + (i - (this.story.n - 1) / 2) * small * 1.02, y: l.view.top - HALF * small };
  }

  private launch(b: Bean, to: Bean["to"], delay: number, dur: number, over: number, spin: number) {
    b.at = "air";
    b.to = to;
    b.delay = delay;
    b.t = 0;
    b.dur = this.still ? Math.min(0.36, dur) : dur;
    b.over = this.still ? over * 0.15 : over;
    b.spin = this.still ? 0 : spin;
    b.x0 = b.x;
    b.y0 = b.y;
    b.k0 = b.k;
    b.lift = 0;
    b.vy = 0;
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
    if (!this.layout || !this.leaves.length) return;
    this.clock += dt;
    this.since += dt;
    this.stage(dt);
    this.springs(dt);
    for (const b of [...this.beans]) this.move(b, dt);
  }

  private stage(dt: number) {
    const { story } = this;
    switch (this.mode) {
      case "sprout": {
        const p = Math.min(1, this.since / SPROUT_S);
        this.sprout = this.still ? ease(p) : surge(p);
        if (p > 0.6 && !this.pods.length) this.hang(0);
        if (p >= 1) this.open();
        break;
      }
      case "leaf": {
        // 기다리는 동안 한 명씩 들썩인다
        this.hopIn -= dt;
        if (this.hopIn < 0 && this.press === null) {
          this.hopIn = 1.3 + Math.random() * 1.6;
          const idle = this.beans.filter((b) => b.at === "leaf" && b.lift <= 0);
          const b = idle[Math.floor(Math.random() * idle.length)];
          if (b && !this.still) b.vy = 1.7;
        }
        break;
      }
      case "bed":
        if (this.since > TUCK_S && story.ask !== "join" && this.here.some((p) => !p.tuck && !p.burst)) {
          this.here.forEach((p) => {
            if (p.burst) return;
            p.tuck = true;
            this.inPod(p.id).forEach((b) => (b.asleep = true));
          });
          this.on.change();
          this.on.tucked();
        }
        break;
      case "pick":
        this.sprouts = this.sprouts.filter((s) => {
          s.wait -= dt;
          if (s.wait > 0) return true;
          const others = this.here.map((p) => this.inPod(p.id).length);
          this.snap(this.nest(s.side, this.refill(this.room, others), this.turn));
          this.on.change();
          return false;
        });
        break;
      case "full":
        if (this.since > FULL_S) {
          this.crew().forEach((b) => {
            b.vy = this.still ? 1.2 : 4;
            b.qv += 4;
          });
          this.enter("jump");
        }
        break;
      case "jump":
        if (this.since > 0.12 && this.crew().every((b) => b.lift <= 0)) this.grow();
        break;
      case "grow":
        this.climbUp();
        break;
      case "top":
        if (!this.still && Math.floor(this.since / 0.3) !== Math.floor((this.since - dt) / 0.3))
          this.crew().forEach((b, i) => (i + Math.floor(this.since / 0.3)) % 2 === 0 && b.lift <= 0 && (b.vy = 3.4));
        if (this.since > TOP_S) {
          this.enter("view");
          this.on.view();
        }
        break;
      case "view":
        this.zoom = ease(Math.min(1, this.since / VIEW_S));
        if (this.since > VIEW_S + 0.12) {
          this.crew()
            .sort((a, b) => a.seat - b.seat)
            .forEach((b, i) => {
              b.at = "vine";
              b.t = 0;
              // 가운데 콩부터 (줄기에 가까운 차례로)
              b.delay = Math.abs(i - (story.n - 1) / 2) * 0.17 + (i > (story.n - 1) / 2 ? 0.07 : 0);
              b.dur = SLIDE_S;
            });
          this.enter("slide");
        }
        break;
      default:
        break;
    }
  }

  /** 이번 차례를 시작한다 */
  private open() {
    this.enter(this.story.ask === "join" ? "pick" : "leaf");
    this.hopIn = 1.2;
    // 모자를 벗고 다시 한 줄이 된다
    this.beans.forEach((b) => b.at === "leaf" && (b.cap = -1));
    this.on.change();
    this.on.ready(this.turn);
  }

  /** 다 같이 쿵! 콩나무가 자라기 시작한다 */
  private grow() {
    const last = this.turn + 1 >= this.story.turns.length;
    this.leaf.dipV += this.still ? 0 : 9;
    this.rows = [...this.rows, this.parts()];
    const stays = this.story.ask === "join" && !last;
    this.crew().forEach((b) => {
      b.qv += 4;
      b.ride = !stays;
    });
    this.surged = 0;
    this.budded = false;
    if (stays) {
      // 꽉 찬 잎은 콩나무에 남아 아래로 밀려나고, 줄기 끝에서 빈 잎이 새로 돋는다
      this.leaf.ride = false;
      this.leaves = [this.leaf, this.newLeaf(this.turn + 1, 0)];
    }
    this.enter("grow");
    this.on.stomp();
    this.on.change();
  }

  private climbUp() {
    const p = Math.min(1, this.since / GROW_S);
    this.climb = this.turn + (this.still ? ease(p) : surge(p));
    const i = Math.min(SURGES - 1, Math.floor(p * SURGES));
    if (i >= this.surged && p < 1) {
      this.surged = i + 1;
      if (!this.still) {
        this.leaf.dipV += 5;
        this.crew().forEach((b) => (b.qv += 3.4));
      }
      this.on.surge(i);
    }
    const last = this.turn + 1 >= this.story.turns.length;
    if (p > 0.36) this.leaf.showTo = 1;
    if (!last && !this.budded && p > 0.74) {
      this.budded = true;
      this.hang(this.turn + 1);
    }
    if (p < 1) return;
    this.turn += 1;
    this.climb = this.turn;
    // 화면 아래로 내려간 것은 치운다
    this.pods = this.pods.filter((q) => q.floor >= this.turn);
    this.beans = this.beans.filter((b) => b.ride || b.floor >= this.turn);
    this.leaves = [this.leaf];
    this.bloom = null;
    if (last) {
      this.enter("top");
      this.on.change();
      this.on.top();
    } else this.open();
  }

  /** 지금 잎의 콩 줄을 모자의 색으로 나눈 것 */
  parts(): BeanPart[] {
    const out: BeanPart[] = [];
    for (const b of this.crew().sort((a, c) => a.seat - c.seat)) {
      const end = out[out.length - 1];
      if (end && end.cap === b.cap) end.n += 1;
      else out.push({ n: 1, cap: b.cap });
    }
    return out;
  }

  private springs(dt: number) {
    const swing = (x: number, v: number, k: number, c: number): [number, number] => {
      const nv = v + (-k * x - c * v) * dt;
      return [x + nv * dt, nv];
    };
    for (const f of this.leaves) {
      [f.dip, f.dipV] = swing(f.dip, f.dipV, SWING.k, SWING.c);
      [f.r, f.rv] = swing(f.r, f.rv, SWING.k, SWING.c);
      f.show += ((this.leaving ? 0 : f.showTo) - f.show) * (1 - Math.exp(-dt * 10));
    }
    [this.duck, this.duckV] = swing(this.duck, this.duckV, 260, 13);
    for (const p of [...this.pods]) {
      [p.dip, p.dipV] = swing(p.dip, p.dipV, SWING.k, SWING.c);
      [p.r, p.rv] = swing(p.r, p.rv, SWING.k * 0.7, SWING.c * 0.7);
      p.show += ((this.leaving ? 0 : p.showTo) - p.show) * (1 - Math.exp(-dt * (p.showTo ? 11 : 15)));
      const s = this.spot(p);
      const go = 1 - Math.exp(-dt * 15);
      p.x += (s.x - p.x) * go;
      p.y += (s.y - p.y) * go;
      if (p.showTo === 0 && p.show < 0.02) {
        this.pods = this.pods.filter((o) => o !== p);
        this.on.change();
      }
    }
    if (this.bloom) this.bloom.t += dt;
    this.swell += ((this.press === null ? 0 : 1) - this.swell) * (1 - Math.exp(-dt * (this.press === null ? 20 : 9)));
    // 침대에서 자는 동안은 밤이다. 한 깍지가 깨면 반쯤 밝아진다
    const { here } = this;
    const dark = this.mode === "bed" && this.story.ask !== "join" && here.length ? here.filter((p) => p.tuck).length / here.length : 0;
    this.night += (dark - this.night) * (1 - Math.exp(-dt * (dark > this.night ? 5 : 7)));
  }

  private move(b: Bean, dt: number) {
    const l = this.layout;
    if (!l) return;
    b.show += ((this.leaving ? 0 : b.showTo) - b.show) * (1 - Math.exp(-dt * 13));
    if (b.vy !== 0 || b.lift > 0) {
      b.lift += b.vy * dt;
      b.vy -= GRAVITY * dt;
      if (b.lift <= 0) {
        b.lift = 0;
        b.qv += Math.min(4, Math.abs(b.vy) * 0.8);
        if (b.at === "leaf") this.leaf.dipV += 0.5;
        b.vy = 0;
      }
    }
    b.qv += (-JELLY.k * b.q - JELLY.c * b.qv) * dt;
    b.q += b.qv * dt;
    // 누르고 있는 이음매에서 양쪽으로 비켜 선다 (어디까지가 한 편인지 보인다)
    let want = 0;
    if (b.at === "leaf" && this.press !== null) {
      const side = b.seat < this.press ? -1 : 1;
      const near = side < 0 ? this.press - 1 - b.seat : b.seat - this.press;
      want = side * Math.pow(0.8, near);
    }
    b.lean += (want - b.lean) * (1 - Math.exp(-dt * 18));

    switch (b.at) {
      case "air":
        this.fly(b, dt, l);
        return;
      case "leaf": {
        const leaf = b.ride ? this.leaf : (this.leaves.find((f) => f.floor === b.floor) ?? this.leaf);
        const x = l.seats[b.seat] ?? l.stalk.x;
        const y = this.leafY(leaf, x) - (HALF + b.lift) * l.d;
        const sway = this.still ? 0 : Math.sin(this.clock * 1.7 + b.seat * 0.9) * 0.02;
        b.x = x + b.lean * 0.13 * l.d;
        b.y = y;
        b.r = b.lean * 0.2 + sway + leaf.r * 0.08;
        b.k = 1;
        b.z = 22;
        if (this.zoom > 0) {
          const p = this.peakAt(b.seat);
          b.x += (p.x - b.x) * this.zoom;
          b.y += (p.y - b.y) * this.zoom;
          b.k = 1 + (l.view.k - 1) * this.zoom;
          b.z = 72;
        }
        return;
      }
      case "bed": {
        const p = this.pod(b.pod);
        if (!p) return;
        const s = this.bedAt(p, b.bed);
        b.x = s.x;
        b.y = s.y - b.lift * l.d;
        b.r = p.r * 0.06;
        b.k = 1;
        b.z = 32;
        return;
      }
      case "chick": {
        const s = this.perchAt(b.perch);
        b.x = s.x;
        b.y = s.y - b.lift * l.d;
        b.r = this.still || b.perch > 1 ? 0 : Math.sin(this.clock * 5 + b.perch) * 0.07;
        b.k = 1;
        b.z = 47 + b.perch;
        return;
      }
      case "vine":
        this.ride(b, dt, l);
        return;
      default: {
        const s = this.groundAt(b.seat);
        b.x = s.x;
        b.y = s.y - b.lift * l.d * l.view.k;
        b.k = l.view.k;
        b.r = 0;
        b.z = 76;
        // 내려와서 신나게 폴짝폴짝
        if (!this.still && b.lift <= 0 && b.vy === 0 && Math.random() < dt * 2.4) b.vy = 3 + Math.random() * 1.8;
      }
    }
  }

  /** 뛰는 중의 도착할 자리 */
  private goal(b: Bean, l: BeanLayout): Spot {
    if (b.to === "leaf") {
      const x = l.seats[b.seat] ?? l.stalk.x;
      return { x, y: this.leafY(this.leaf, x) - HALF * l.d };
    }
    if (b.to === "chick") return this.perchAt(b.perch);
    if (b.to === "ground") return this.groundAt(b.seat);
    const p = this.pod(b.pod);
    if (b.to === "bonk" && this.story.ask === "join") {
      // 잎이 꽉 찼다: 방금 앉은 콩의 머리에 통
      const x = l.seats[b.seat] ?? l.stalk.x;
      return { x, y: this.leafY(this.leaf, x) - (HALF + 0.84) * l.d };
    }
    if (!p) return { x: b.x0, y: b.y0 };
    const s = this.bedAt(p, b.bed);
    // 침대가 다 찼다: 끝 침대에 누운 콩의 머리에 통 (틈 쪽으로 조금 비켜서)
    if (b.to === "bonk") return { x: s.x - p.side * 0.24 * l.d, y: s.y - 0.84 * l.d };
    return s;
  }

  private fly(b: Bean, dt: number, l: BeanLayout) {
    if (b.delay > 0) {
      b.delay -= dt;
      // 떠나기 전까지는 있던 자리에
      b.x = b.x0;
      b.y = b.y0;
      if (b.delay > 0) return;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const { t } = b;
    const s = this.goal(b, l);
    b.x = b.x0 + (s.x - b.x0) * t;
    const was = b.y;
    b.y = arch(b.y0, s.y, b.over, t);
    const falling = b.y > was;
    const k1 = b.to === "ground" ? l.view.k : 1;
    b.k = b.k0 + (k1 - b.k0) * Math.min(1, t * 2);
    const dir = Math.sign(s.x - b.x0) || 1;
    b.r = b.spin ? b.spin * Math.PI * 2 * ease(t) : this.still ? 0 : Math.sin(t * Math.PI) * 0.3 * dir;
    // 침대에는 위에서 깍지 속으로 들어가고, 깍지에서 나올 때는 속에서 솟아 나온다
    b.z = b.to === "ground" ? 76 : b.to === "bed" ? (falling ? 32 : 48) : b.to === "leaf" ? (t < 0.16 ? 32 : falling ? 22 : 48) : 48;
    if (t >= 1) this.arrive(b, l);
  }

  /** 줄기를 타고 주르륵 */
  private ride(b: Bean, dt: number, l: BeanLayout) {
    const from = this.peakAt(b.seat);
    b.k = l.view.k;
    b.z = 74;
    if (b.delay > 0) {
      b.delay -= dt;
      b.x = from.x;
      b.y = from.y;
      b.r = 0;
      return;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const u = this.still ? b.t : Math.pow(b.t, 1.32);
    const v = l.view;
    const small = v.k * l.d;
    b.y = from.y + (v.ground - 0.3 * small - from.y) * u;
    const hold = ease(Math.min(1, u / 0.14));
    const x = vineAt(l, b.y);
    const slope = (vineAt(l, b.y + 6) - vineAt(l, b.y - 6)) / 12;
    b.x = from.x + (x + (b.seat % 2 ? 0.16 : -0.16) * small - from.x) * hold;
    b.r = -Math.atan(slope) * hold;
    while (this.passed < v.rows.length && b.y > v.rows[v.rows.length - 1 - this.passed] - small * 0.4) {
      this.on.pass(v.rows.length - 1 - this.passed);
      this.passed += 1;
    }
    if (b.t >= 1) {
      b.k = v.k;
      this.launch(b, "ground", 0, 0.3, 0.55 * small, 0);
    }
  }

  private arrive(b: Bean, l: BeanLayout) {
    const hit = b.to;
    b.t = 0;
    b.r = 0;
    if (hit === "bonk") {
      const p = this.pod(b.pod);
      // 아래에 있던 콩도 꾹 눌린다
      const under = this.beans.find((o) =>
        this.story.ask === "join"
          ? o.at === "leaf" && o.seat === b.seat && (o.ride || o.floor === this.turn)
          : o.at === "bed" && o.pod === b.pod && o.bed === b.bed,
      );
      if (under) under.qv += 8;
      if (this.story.ask === "join") this.leaf.dipV += 4;
      else if (p) p.dipV += 7;
      b.qv += 7;
      this.launch(b, "chick", 0, TOSS_S, 1.15 * l.d, b.x > l.w / 2 ? -1 : 1);
      this.on.bonk(b);
      return;
    }
    b.qv += this.still ? 1.6 : 5.4;
    if (hit === "ground") {
      b.at = "ground";
      this.on.ground(this.down++);
      if (this.down >= this.story.n) {
        this.enter("done");
        this.on.done();
      }
      return;
    }
    if (hit === "chick") {
      b.at = "chick";
      this.duckV += b.perch < 2 ? 9 : 2;
      this.on.perch(b, b.perch);
    } else if (hit === "bed") {
      b.at = "bed";
      const p = this.pod(b.pod);
      if (p) {
        p.dipV += 5;
        if (!this.still) p.rv += (b.bed - (p.beds - 1) / 2) * 0.7;
        b.cap = p.color;
        if (this.story.ask === "join") {
          b.asleep = true;
          p.tuck = true;
          p.burst = false;
          if (this.story.signs) b.showTo = 0;
        }
        this.on.bed(b, this.landed++);
        if (!this.beans.some((o) => o.pod === p.id && o.at === "air" && o.to === "bed")) this.on.side(p);
      }
    } else {
      b.at = "leaf";
      this.leaf.dipV += 4.4;
      this.leaf.rv += clamp((b.x - l.stalk.x) / l.w, -0.5, 0.5) * 2.4;
      this.on.sit(b, this.beans.filter((o) => o.at === "leaf" && (o.ride || o.floor === this.turn)).length);
    }
    this.on.change();
    if (!this.flying) this.rest();
  }

  /** 뛰던 콩이 다 내려앉았다: 다음 일로 */
  private rest() {
    const { ask, n } = this.story;
    const left = this.spares.length;
    if (this.mode === "fall" || this.mode === "spare") {
      if (left) {
        if (this.mode === "fall") {
          this.enter("spare");
          this.on.spare(left);
        }
        return;
      }
      if (ask === "join") this.filled();
      else {
        this.enter("bed");
        this.on.bedded();
      }
      return;
    }
    if (this.mode !== "bed" && this.mode !== "pick") return;
    if (left) {
      this.enter("spare");
      this.on.spare(left);
      return;
    }
    const seated = this.crew().length;
    if (seated >= n) {
      this.filled();
      return;
    }
    if (ask !== "join") return;
    // 비워진 깍지는 시들고, 그 자리에 새 깍지가 돋는다
    this.here.forEach((p) => {
      if (this.inPod(p.id).length) return;
      p.showTo = 0;
      this.sprouts.push({ side: p.side, wait: 0.2 });
    });
    this.on.room(n - seated);
  }

  private filled() {
    this.enter("full");
    this.on.full();
  }
}

/** y0 에서 y1 까지, 둘 가운데 높은 쪽보다 over 만큼 더 솟았다가 내려오는 포물선 (화면의 y 는 아래로 자란다) */
function arch(y0: number, y1: number, over: number, t: number): number {
  const peak = Math.min(y0, y1) - Math.max(0.5, over);
  const up = Math.sqrt(y0 - peak);
  const down = Math.sqrt(y1 - peak);
  const at = up / (up + down);
  return t < at ? peak + (y0 - peak) * Math.pow((at - t) / at, 2) : peak + (y1 - peak) * Math.pow((t - at) / (1 - at), 2);
}
