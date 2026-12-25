/*
 * 살금살금 둥지의 자리 잡기와 움직임 셈 (그림은 art/nest, 놀이는 games/NestGame).
 *
 * 둥지에는 늘 식구 수(home)만큼 머리가 있어야 한다. 아기가 하나 몰래 나가면 하나가 모자라고, 하나 돌아오면 하나가 남는다.
 * 놀이는 "하나 나가", "하나 돌아와", "이 가짜를 넣어 줘", "이 가짜를 빼 줘" 만 알리고, 살금살금 걷고 · 폴짝 뛰어들고 ·
 * 옆으로 비켜 앉고 · 이불을 덮는 것은 여기서 한 순간씩 셈한다. 나갔다 · 앉았다 · 돌아왔다는 on 으로 돌려준다.
 *
 * 자리는 이름(몇 번째 베개 · 마당의 몇 번째 · 선반의 몇 번째 칸)으로 적어 두고 그릴 때마다 화면의 자리로 바꾼다.
 * 그래서 화면을 돌려도 하던 자리에서 이어진다.
 */

/** 한 판에 나오는 아기와 가짜 */
export interface NestWho {
  id: string;
  kind: "baby" | "fake";
  /** 아기는 몇째인지(모자 색), 가짜는 그림의 번호 */
  who: number;
}

export type NestNeed = "more" | "less";

/* ---------- 모양 (모두 아기 한 명의 크기 b 에 대한 비율) ---------- */

/** 옆자리와의 사이. 얼굴이 조금 닿을 만큼 붙어 앉는다 · 두 줄로 앉을 만큼 많으면 더 바짝 */
const PITCH = 0.71;
const TIGHT = 0.645;
/** 둥지 테두리 아래로 숨는 만큼 (얼굴과 어깨만 보인다) */
const SINK = 0.17;
/** 뒷줄이 앞줄보다 높은 만큼 */
export const BACK_ROW = 0.52;
/** 어른의 그림 칸에서, 뒷줄 아기의 머리가 시작되는 자리 (턱이 조금 가린다) */
const CHIN = 0.7;
/** 선반의 칸 · 마당의 자리 */
export const CUBBIES = 4;
const YARD = 3;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- 자리 잡기 ---------- */

/** 발밑 가운데(x, y) · 크기(px) */
export interface Seat {
  x: number;
  y: number;
  s: number;
}

export interface NestLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 둥지 안 아기의 크기 */
  b: number;
  /** 옆자리와의 사이 · 붙어 앉은 줄이 넘지 않는 폭 (거꾸로 더 넣어서 머리가 많아지면 그만큼 더 바짝 앉는다) */
  pitch: number;
  room: number;
  /** 둥지의 가운데 · 앞 테두리의 높이 · 앞면의 폭과 높이 */
  cx: number;
  rim: number;
  nest: { w: number; h: number };
  /** 자고 있는 어른: 그림 칸의 가운데 x · 위 · 크기 */
  parent: { x: number; y: number; s: number };
  /** 벽(하늘)과 바닥이 만나는 높이 */
  floor: number;
  /** 마당: 아기가 서는 자리들과 크기 */
  yard: Seat[];
  /** 장난감 선반과 칸들 */
  shelf: { x: number; y: number; w: number; h: number; cols: number };
  cubby: Seat[];
  chick: { x: number; y: number; s: number };
}

/** 화면(폭 w · 높이 h)에 식구가 home 명인 둥지를 놓는다. beds 면 베개가 하나씩 있고, 아니면 다닥다닥 붙어 앉는다 */
export function nestLayout(w: number, h: number, home: number, beds: boolean): NestLayout {
  const wide = w > h * 1.15;
  const chick = wide
    ? { x: 12, y: clamp(h * 0.025, 4, 20), s: clamp(h * 0.16, 38, 80) }
    : { x: 14, y: clamp(h * 0.01, 5, 14), s: clamp(h * 0.08, 42, 92) };
  // 가로 화면: 왼쪽은 마당, 가운데는 둥지, 오른쪽은 선반
  const left = wide ? clamp(w * 0.235, 118, 290) : 0;
  const right = wide ? clamp(w * 0.265, 138, 340) : 0;
  const cw = w - left - right - (wide ? 6 : 12);
  const two = !beds && home + 1 > 5;
  const cols = beds ? Math.max(home, 2.6) : two ? 5.5 : Math.max(home + 1, 3);
  const top = wide ? 0 : chick.y + chick.s * 0.86;
  const maxP = wide ? Math.min(h * 0.78, cw * 0.62) : Math.min(w * 0.8, h * 0.46);
  // 어른의 턱이 오는 높이: 두 줄로 앉으면 뒷줄 머리 위, 한 줄이면 머리 바로 위 (뒤에 올라앉은 머리가 턱을 조금 가린다)
  const chin = 0.84 + (two ? BACK_ROW - 0.14 : 0.14);
  const near = two ? TIGHT : PITCH;
  let b = Math.min(cw / ((cols + 0.62) * near), h * (wide ? 0.33 : 0.2), 176);
  let ps = 0;
  let nh = 0;
  let sh = 0;
  let yb = 0;
  let spare = 0;
  for (let i = 0; i < 60; i++) {
    nh = clamp(b * 0.6, 40, 96);
    yb = wide ? Math.min(b * 0.95, left * 0.42, h * 0.25) : Math.min(b * 0.92, w * 0.24, h * 0.145);
    sh = wide ? 0 : clamp(Math.min(h * 0.178, (w - 26) * 0.29), 78, 200);
    const under = wide ? nh + clamp(h * 0.075, 12, 60) : nh + yb * 0.98 + sh + 20;
    const room = h - top - under - chin * b;
    ps = Math.min(maxP, (two ? 3.4 : 2.9) * b, room / CHIN);
    spare = room - ps * CHIN;
    if (ps >= 2.2 * b || b < 36) break;
    b *= 0.97;
  }
  // 남는 자리: 세로 화면은 선반과 마당에 조금씩 나눠 준다
  const grow = wide ? 0 : Math.min(spare * 0.3, 40);
  sh += grow;
  const gapY = wide ? 0 : Math.min(spare * 0.28, 46);
  const shelfY = h - sh - 8;
  const yardY = shelfY - 8 - gapY * 0.35;
  const rim = wide ? h - clamp(h * 0.075, 12, 60) - nh - Math.max(0, spare * 0.3) : yardY - yb * 0.98 - gapY * 0.65 - nh;
  const cx = wide ? left + 3 + cw / 2 : w / 2;
  const pitch = b * near;
  const nw = Math.min(cw, Math.max(cols * pitch + b * 0.5, ps * 0.94));
  const parent = { x: cx, y: rim - chin * b - ps * CHIN, s: ps };

  let yard: Seat[];
  let shelf: NestLayout["shelf"];
  let cubby: Seat[];
  if (wide) {
    // 마당의 세 자리: 뒤에서 앞으로 한 줄씩, 왼쪽과 오른쪽을 번갈아
    const from = chick.y + chick.s + 6;
    const step = Math.min(yb * 1.2, (h - 14 - from - yb) / 2);
    yard = [2, 1, 0].map((k) => ({ x: k === 1 ? left - yb * 0.36 : yb * 0.95 + 6, y: h - 14 - k * step, s: yb }));
    const sw = right - 8;
    const hh = Math.min(h - 14, sw * 1.24);
    shelf = { x: w - sw - 6, y: h - hh - 6, w: sw, h: hh, cols: 2 };
  } else {
    yard = [0.235, 0.55, 0.87].map((at) => ({ x: w * at, y: yardY, s: yb }));
    shelf = { x: 8, y: shelfY, w: w - 16, h: sh, cols: 4 };
  }
  const rows = CUBBIES / shelf.cols;
  const cell = { w: (shelf.w - 10) / shelf.cols, h: (shelf.h - 10) / rows };
  const size = Math.min(cell.w * 0.94, cell.h * 0.88, 178);
  cubby = Array.from({ length: CUBBIES }, (_, i) => ({
    x: shelf.x + 5 + ((i % shelf.cols) + 0.5) * cell.w,
    y: shelf.y + 5 + (Math.floor(i / shelf.cols) + 1) * cell.h - cell.h * 0.07,
    s: size,
  }));
  // 땅은 마당에 나온 아기들이 모두 딛고 설 만큼 위까지 올라온다
  const floor = Math.min(rim - b * 0.1, yard[0].y - yb * 0.42);
  const row = Math.min(cw, nw + b * 0.24);
  return { w, h, wide, b, pitch, room: row, cx, rim, nest: { w: nw, h: nh }, parent, floor, yard, shelf, cubby, chick };
}

/** 베개가 있는 자리 i (0 부터, 식구 home 명) */
export function bedAt(l: NestLayout, home: number, i: number): Seat {
  return { x: l.cx + (i - (home - 1) / 2) * l.pitch, y: l.rim + SINK * l.b, s: l.b };
}

/** 베개 없이 뒤에 올라앉은 자리 (남는 아기와 가짜): 베개와 베개 사이로 내다본다 */
function perchAt(l: NestLayout, home: number, j: number): Seat {
  const first = home % 2 ? 0.5 : 0;
  const at = [first, first - 1, first + 1, first - 2][j] ?? first;
  return { x: l.cx + at * l.pitch, y: l.rim + (SINK - BACK_ROW) * l.b, s: l.b };
}

/** 붙어 앉을 때의 i 번째 자리 (모두 n 명). 다섯까지는 한 줄, 넘으면 뒷줄에 다섯이 차고 나머지가 앞줄에 앉는다 */
export function rowAt(l: NestLayout, n: number, i: number): Seat & { back: boolean } {
  const front = l.rim + SINK * l.b;
  const near = (cols: number) => Math.min(l.pitch, (l.room - l.b * 0.84) / Math.max(1, cols - 1));
  if (n <= 5) return { x: l.cx + (i - (n - 1) / 2) * near(n), y: front, s: l.b, back: false };
  const behind = n > 10 ? 6 : 5;
  const k = n - behind;
  // 앞줄은 뒷줄 얼굴과 얼굴 사이에 앉는다
  const shift = (k - behind) % 2 ? 0 : 0.5;
  const mid = shift / 2;
  const pitch = near(Math.max(behind, k) + shift);
  if (i < behind) return { x: l.cx + (i - (behind - 1) / 2 - mid) * pitch, y: front - BACK_ROW * l.b, s: l.b, back: true };
  return { x: l.cx + (i - behind - (k - 1) / 2 + shift - mid) * pitch, y: front, s: l.b, back: false };
}

/* ---------- 움직임 ---------- */

/** 눌렸다 펴지는 용수철 */
const JELLY = { k: 250, c: 13 };
const GRAVITY = 26;
/** 폴짝 뛰어드는 시간 · 나가기 전에 고개를 내밀고 살피는 시간 · 살금살금 한 발짝 */
const HOP_S = 0.5;
const PEEK_S = 0.42;
const TOE_S = 0.17;
/** 이불이 올라오고(내려가고) · 덮인 채로 꼼지락거리는 시간 */
const COVER_S = 0.3;
const HUSH_S = 0.85;
/** 겹치는 차례: 뒷줄 · 앞줄 · 공중 · 마당 · 선반 */
export const Z = { perch: 12, back: 14, front: 18, yard: 32, cubby: 40, air: 46 } as const;

/** 가려는 곳. 화면이 바뀌어도 맞게 그때그때 셈한다 */
interface Spot extends Seat {
  z: number;
  r?: number;
}

interface Step {
  kind: "hop" | "toe" | "wait";
  dur: number;
  to?: () => Spot;
  /** 솟는 높이 (b 단위) · 도는 바퀴 수 */
  over?: number;
  spin?: number;
  /** 시작할 때 · 끝났을 때 */
  start?: () => void;
  end?: () => void;
}

export interface NestBody {
  f: NestWho;
  /** 둥지 · 마당 · 선반 · 안 보이는 곳 (가는 중이면 가려는 곳) */
  at: "nest" | "yard" | "cubby" | "away";
  /** 베개 번호 (없으면 -1) · 마당과 선반의 자리 번호 */
  bed: number;
  spot: number;
  /** 어른에게 줄 선물을 들고 있다 */
  gift: boolean;
  route: Step[];
  t: number;
  /** 지금 걸음을 시작한 자리 */
  from: { x: number; y: number; s: number; z: number };
  toes: number;
  /** 눌린 정도와 빠르기 · 제자리에서 폴짝 뛴 높이와 빠르기 (b 단위) */
  q: number;
  qv: number;
  lift: number;
  vy: number;
  /** 쏙 나타나고 사라지는 크기 (기다렸다가 delay) */
  show: number;
  showV: number;
  showTo: number;
  delay: number;
  /** 지금 그릴 자리: 발밑 가운데 · 크기(px) · 기울기 · 겹치는 차례 */
  x: number;
  y: number;
  s: number;
  r: number;
  z: number;
}

interface NestSetup {
  /** 식구 수 · 처음에 나가 있는 아기 수 (그만큼 가짜가 들어 있다) */
  home: number;
  out: number;
  beds: boolean;
  veil: boolean;
}

interface NestEvents {
  /** 판을 시작하며 머리가 하나 쏙 올라왔다 (지금 n 명) · 다 올라왔다 */
  pop: (n: number) => void;
  ready: () => void;
  /** 아기가 고개를 내밀고 살핀다 · 둥지 밖으로 폴짝 나갔다 · 살금살금 한 발짝 · 바닥에 내려섰다 · 선물을 집었다 */
  peek: (b: NestBody) => void;
  out: (b: NestBody) => void;
  toe: (i: number) => void;
  down: (b: NestBody) => void;
  gift: (b: NestBody) => void;
  /** 아기가 돌아와 앉았다 · 가짜가 들어와 앉았다 · 뺀 가짜가 선반에 돌아왔다 */
  back: (b: NestBody) => void;
  land: (b: NestBody) => void;
  shelved: (b: NestBody) => void;
  /** 뒤에 올라앉아 있던 머리가 빈 베개로 내려왔다 */
  tuck: (b: NestBody) => void;
  /** 이불을 덮는다 · 이불 속에서 꼼지락 · 이불이 걷혔다 */
  cover: () => void;
  hush: () => void;
  bared: () => void;
  /** 판의 끝: 가짜가 모두 나가고 아기들이 다 돌아왔다 */
  home: () => void;
}

const NOTHING = () => {};

export class SleepyNest {
  layout: NestLayout | null = null;
  bodies: NestBody[] = [];
  /** 둥지에 있는 머리들 (들어오는 중인 것까지). 차례대로 앉는다 */
  crew: NestBody[] = [];
  home = 0;
  beds = true;
  veil = false;
  /** 이불이 덮인 정도 (0~1) */
  cover = 0;
  /** 이불 속에서 꼼지락거리는 정도 */
  stir = 0;
  /** 어른이 깨어 있는 동안에는 모두 얼음이 된다 */
  frozen = false;
  /** 동작 줄이기 */
  still = false;
  on: NestEvents = {
    pop: NOTHING,
    ready: NOTHING,
    peek: NOTHING,
    out: NOTHING,
    toe: NOTHING,
    down: NOTHING,
    gift: NOTHING,
    back: NOTHING,
    land: NOTHING,
    shelved: NOTHING,
    tuck: NOTHING,
    cover: NOTHING,
    hush: NOTHING,
    bared: NOTHING,
    home: NOTHING,
  };

  private clock = 0;
  /** 판을 시작하며 올라온 머리 수 */
  private popped = 0;
  private loading = false;
  private wait = 0;
  /** 이불: 올라오는 중 · 덮인 채 · 내려가는 중 */
  private quilt: { step: "up" | "hush" | "down"; t: number; swap: () => void } | null = null;
  /** 붙어 앉을 때, 방금 나간 자리 (가짜가 그 자리에 들어간다) */
  private hole = -1;
  /** 아직 고개만 내밀고 있는 아기와 그 베개 (폴짝 나간 다음에 빈자리로 보인다) */
  private leaver: { b: NestBody; bed: number } | null = null;
  private ending = false;

  /* ----- 화면 ----- */

  resize(layout: NestLayout | null) {
    const was = this.layout;
    this.layout = layout;
    if (!layout) return;
    for (const b of this.bodies) {
      if (!was || !b.route.length) this.settle(b);
      else {
        // 가던 중이면 떠난 자리를 새 화면에 맞춘다
        b.from.x *= layout.w / was.w;
        b.from.y *= layout.h / was.h;
        b.from.s *= layout.b / was.b;
      }
    }
  }

  /* ----- 판 ----- */

  setRound(babies: NestWho[], fakes: NestWho[], o: NestSetup) {
    this.home = o.home;
    this.beds = o.beds;
    this.veil = o.veil;
    this.cover = 0;
    this.stir = 0;
    this.quilt = null;
    this.frozen = false;
    this.hole = -1;
    this.leaver = null;
    this.popped = 0;
    this.loading = true;
    this.ending = false;
    this.wait = 0.4;
    const make = (f: NestWho): NestBody => ({
      f,
      at: "away",
      bed: -1,
      spot: 0,
      gift: false,
      route: [],
      t: 0,
      from: { x: 0, y: 0, s: 0, z: 0 },
      toes: 0,
      q: 0,
      qv: 0,
      lift: 0,
      vy: 0,
      show: 0,
      showV: 0,
      showTo: 1,
      delay: 0,
      x: 0,
      y: -9999,
      s: 1,
      r: 0,
      z: Z.front,
    });
    const kids = babies.map(make);
    const toys = fakes.map(make);
    this.bodies = [...kids, ...toys];
    // 나가 있는 아기의 자리에는 가짜가 들어 있다. 어느 자리인지는 판마다 다르다
    const seats = mix(Array.from({ length: o.home }, (_, i) => i));
    const empty = seats.slice(0, o.out).sort((a, b) => a - b);
    const crew: NestBody[] = [];
    let kid = 0;
    let toy = 0;
    for (let i = 0; i < o.home; i++) {
      const b = empty.includes(i) ? toys[toy++] : kids[kid++];
      b.at = "nest";
      b.bed = o.beds ? i : -1;
      crew.push(b);
    }
    this.crew = crew;
    const every = clamp(1.1 / o.home, 0.13, 0.26);
    crew.forEach((b, i) => (b.delay = 0.3 + i * every));
    toys.forEach((b, i) => {
      b.spot = i;
      if (b.at !== "nest") {
        b.at = "cubby";
        b.show = 1;
      }
    });
    const spots = mix(Array.from({ length: YARD }, (_, i) => i));
    kids.slice(kid).forEach((b, i) => {
      b.gift = true;
      b.spot = spots[i % YARD];
      if (o.veil) return;
      b.at = "yard";
      b.show = 1;
    });
    this.bodies.forEach((b) => this.settle(b));
  }

  /* ----- 놀이가 묻는 것 ----- */

  get n(): number {
    return this.crew.length;
  }
  get need(): NestNeed | null {
    return this.n < this.home ? "more" : this.n > this.home ? "less" : null;
  }
  body(id: string): NestBody | undefined {
    return this.bodies.find((b) => b.f.id === id);
  }
  /** 주인이 없는 베개들 */
  get free(): number[] {
    if (!this.beds) return [];
    const used = new Set(this.crew.map((b) => b.bed));
    return Array.from({ length: this.home }, (_, i) => i).filter((i) => !used.has(i));
  }
  /** 비어 보이는 베개들 (뛰어드는 중이면 아직 비었고, 고개만 내밀고 있으면 아직 비지 않았다) */
  get vacant(): number[] {
    if (!this.beds) return [];
    const taken = new Set(this.crew.filter((b) => !b.route.length).map((b) => b.bed));
    return Array.from({ length: this.home }, (_, i) => i).filter((i) => !taken.has(i) && i !== this.leaver?.bed);
  }
  /** 둥지에 들어앉았다 (가짜는 이때부터 얼굴이 생긴다) */
  seated(b: NestBody): boolean {
    return b === this.leaver?.b || (b.at === "nest" && !b.route.length);
  }
  /** 잠옷 모자를 쓰고 있다. 베개가 있는 단계에서는 모자가 베개마다 하나씩이라, 베개에 누운 머리만 쓴다 */
  capped(b: NestBody): boolean {
    if (!this.beds) return b.f.kind === "baby" || this.seated(b);
    return b === this.leaver?.b || (this.seated(b) && b.bed >= 0);
  }
  /** 모자의 색 (베개의 번호. 베개가 없는 단계에서는 저마다의 색) */
  capOf(b: NestBody): number {
    if (this.beds) return b === this.leaver?.b ? this.leaver.bed : b.bed;
    return b.f.kind === "baby" ? b.f.who : this.home + b.spot;
  }
  /** 아직 움직이는 중인 머리가 있다 */
  get busy(): boolean {
    return this.crew.some((b) => b.route.length > 0);
  }
  /** 이불이 덮여 있다 (안이 안 보인다) */
  get covered(): boolean {
    return !!this.quilt && this.quilt.step !== "down";
  }
  /** 왼쪽에서부터 몇 번째 머리인지 (1 부터). 뒷줄이 먼저다 */
  order(): NestBody[] {
    if (!this.beds) return this.crew;
    return [...this.crew].sort((a, b) => (a.bed < 0 ? 99 : a.bed) - (b.bed < 0 ? 99 : b.bed));
  }
  /** 마당의 이 자리에서 벌써 선물을 가져갔다 */
  taken(spot: number): boolean {
    return this.bodies.some((b) => b.f.kind === "baby" && b.gift && b.spot === spot);
  }

  /* ----- 놀이가 시키는 것 ----- */

  /** 아기 하나가 몰래 나간다 */
  leave(): NestBody | null {
    const kids = this.crew.filter((b) => b.f.kind === "baby");
    const b = kids[Math.floor(Math.random() * kids.length)];
    if (!b) return null;
    const i = this.crew.indexOf(b);
    this.crew = this.crew.filter((o) => o !== b);
    this.hole = i;
    this.leaver = { b, bed: b.bed };
    b.bed = -1;
    b.at = "yard";
    b.gift = false;
    const used = new Set(this.bodies.filter((o) => o !== b && o.at === "yard").map((o) => o.spot));
    const open = Array.from({ length: YARD }, (_, k) => k).filter((k) => !used.has(k));
    // 가까운 꽃으로 가지 않고 아무 데나 (판마다 다르게)
    b.spot = open[Math.floor(Math.random() * open.length)] ?? 0;
    this.go(b, [
      { kind: "wait", dur: PEEK_S, start: () => { b.vy = 3.1; this.on.peek(b); } },
      { kind: "hop", dur: HOP_S, to: () => this.doorstep(b), over: 0.5, start: () => { this.leaver = null; this.on.out(b); }, end: () => this.on.down(b) },
      { kind: "toe", dur: 0, to: () => this.yardSpot(b) },
      { kind: "wait", dur: 0.16, end: () => { b.gift = true; b.vy = 3; this.on.gift(b); } },
    ]);
    return b;
  }

  /** 나가 있던 아기 하나가 선물을 들고 돌아온다 */
  comeBack(): NestBody | null {
    const kids = this.bodies.filter((b) => b.at === "yard");
    const b = kids[Math.floor(Math.random() * kids.length)];
    if (!b) return null;
    b.at = "nest";
    // 붙어 앉을 때는 아무 데나 비집고 들어온다
    this.join(b, Math.floor(Math.random() * (this.crew.length + 1)));
    this.go(b, [
      { kind: "wait", dur: 0.12 },
      { kind: "toe", dur: 0, to: () => this.doorstep(b) },
      { kind: "hop", dur: HOP_S, to: () => this.seat(b), over: 0.62, end: () => { b.qv += 5; this.nudge(b); this.on.back(b); } },
    ]);
    return b;
  }

  /** 가짜를 넣는다 (하나 더) */
  put(b: NestBody) {
    b.at = "nest";
    this.join(b, this.hole >= 0 ? this.hole : Math.floor(Math.random() * (this.crew.length + 1)));
    this.hole = -1;
    b.qv += 4;
    this.go(b, [
      { kind: "hop", dur: HOP_S + 0.06, to: () => this.seat(b), over: 0.66, spin: b.spot % 2 ? -1 : 1, end: () => { b.qv += 6; this.nudge(b); this.on.land(b); } },
    ]);
  }

  /** 가짜를 뺀다 (하나 빼기). 베개가 비면 서 있던 아기가 거기 앉는다 */
  pull(b: NestBody) {
    this.crew = this.crew.filter((o) => o !== b);
    b.bed = -1;
    b.at = "cubby";
    b.qv += 4;
    this.go(b, [{ kind: "hop", dur: HOP_S + 0.08, to: () => this.cubbySpot(b), over: 0.7, spin: b.spot % 2 ? 1 : -1, end: () => { b.qv += 6; this.on.shelved(b); } }]);
    this.tuck();
  }

  /** 이불을 덮고, 안 보이는 사이에 하나가 나가거나(1) 들어온다(-1) */
  hide(op: 1 | -1) {
    this.quilt = {
      step: "up",
      t: 0,
      swap: () => {
        if (op > 0) {
          const kids = this.crew.filter((b) => b.f.kind === "baby");
          const b = kids[Math.floor(Math.random() * kids.length)];
          if (!b) return;
          this.crew = this.crew.filter((o) => o !== b);
          b.at = "away";
          b.gift = true;
          b.showTo = b.show = 0;
          this.hole = -1;
        } else {
          const b = this.bodies.find((o) => o.at === "away" && o.f.kind === "baby");
          if (!b) return;
          b.at = "nest";
          b.showTo = b.show = 1;
          this.join(b, Math.floor(Math.random() * (this.crew.length + 1)));
        }
        // 이불 속에서 자리를 바꿔 앉아서, 어느 자리가 바뀌었는지로는 알 수 없다
        this.crew = mix(this.crew);
        this.crew.forEach((o) => this.settle(o));
      },
    };
    this.on.cover();
  }

  /** 판의 끝: 가짜는 모두 선반으로 뛰어나가고, 나가 있던 아기들이 선물을 들고 돌아온다 (다 모이면 step 이 home 을 한 번 알린다) */
  finish() {
    this.ending = true;
    const toys = this.crew.filter((b) => b.f.kind === "fake");
    const kids = this.bodies.filter((b) => b.f.kind === "baby" && b.at !== "nest");
    const l = this.layout;
    toys.forEach((b, i) => {
      const kid = kids[i];
      this.crew = this.crew.map((o) => (o === b ? (kid ?? o) : o)).filter((o) => o !== b);
      if (kid) kid.bed = b.bed;
      b.bed = -1;
      b.at = "cubby";
      this.go(b, [
        { kind: "wait", dur: i * 0.1 },
        { kind: "hop", dur: HOP_S, to: () => this.cubbySpot(b), over: 0.9, spin: 1, end: () => { b.qv += 6; this.on.shelved(b); } },
      ]);
    });
    kids.forEach((b, i) => {
      if (b.at === "away" && l) {
        // 이불 단계: 화면 밖에서 뛰어 들어온다
        const side = i % 2 ? 1 : -1;
        b.x = side < 0 ? -b.s : l.w + b.s;
        b.y = l.wide ? l.h - 10 : l.yard[0].y;
        b.s = l.yard[0].s;
        b.z = Z.yard;
        b.show = b.showTo = 1;
      }
      b.at = "nest";
      b.gift = true;
      if (!this.crew.includes(b)) this.join(b, this.crew.length);
      this.go(b, [
        { kind: "wait", dur: 0.12 + i * 0.12 },
        { kind: "hop", dur: 0.3, to: () => this.doorstep(b), over: 0.35 },
        { kind: "hop", dur: HOP_S, to: () => this.seat(b), over: 0.62, end: () => { b.qv += 5; this.on.back(b); } },
      ]);
    });
  }

  /** 모두 쏙 사라진다 (다음 판으로) */
  clear() {
    this.bodies.forEach((b) => (b.showTo = 0));
  }

  /** 톡 건드린다: 폴짝 뛰며 말랑 */
  poke(b: NestBody) {
    b.qv += 5;
    if (!this.still && b.lift <= 0 && !b.route.length) b.vy = b.at === "nest" ? 2.4 : 3.6;
  }

  /** 모두 한 번씩 폴짝 (깜짝!) */
  jumpAll(power = 4) {
    if (this.still) return;
    this.crew.forEach((b, i) => {
      if (!b.route.length && b.lift <= 0) b.vy = power * (0.86 + ((i * 7) % 5) * 0.07);
    });
  }

  /* ----- 자리 ----- */

  /** 둥지에 들어온다: 빈 베개가 있으면 거기, 없으면 뒤에 올라앉는다. 붙어 앉을 때는 i 번째에 비집고 들어간다 */
  private join(b: NestBody, i: number) {
    if (this.beds) {
      b.bed = this.free[0] ?? -1;
      this.crew = [...this.crew, b];
    } else {
      b.bed = -1;
      const at = clamp(i, 0, this.crew.length);
      this.crew = [...this.crew.slice(0, at), b, ...this.crew.slice(at)];
    }
  }

  /** 비어 있는 베개에, 뒤에 올라앉아 있던 머리가 내려와 앉는다 */
  private tuck() {
    if (!this.beds) return;
    for (const bed of this.free) {
      const b = this.crew.find((o) => o.bed < 0);
      if (!b) return;
      b.bed = bed;
      // 아직 오는 중이면 가던 길 그대로 그 자리에 앉는다
      if (!b.route.length) this.go(b, [{ kind: "wait", dur: 0.12 }, { kind: "hop", dur: 0.32, to: () => this.seat(b), over: 0.3, end: () => { b.qv += 4; this.on.tuck(b); } }]);
    }
  }

  /** 옆에 앉은 머리들이 들썩 */
  private nudge(b: NestBody) {
    for (const o of this.crew) if (o !== b && Math.abs(o.x - b.x) < b.s * 1.1) o.qv += 2.6;
  }

  seat(b: NestBody): Spot {
    const l = this.layout!;
    if (this.beds) {
      if (b.bed >= 0) return { ...bedAt(l, this.home, b.bed), z: Z.front };
      const j = this.crew.filter((o) => o.bed < 0).indexOf(b);
      return { ...perchAt(l, this.home, Math.max(0, j)), z: Z.perch };
    }
    const at = rowAt(l, this.crew.length, Math.max(0, this.crew.indexOf(b)));
    return { x: at.x, y: at.y, s: at.s, z: at.back ? Z.back : Z.front };
  }

  /** 둥지 바로 밖의 바닥 */
  private doorstep(b: NestBody): Spot {
    const l = this.layout!;
    const spot = l.yard[b.spot] ?? l.yard[0];
    if (l.wide) return { x: l.cx - l.nest.w / 2 - spot.s * 0.12, y: l.rim + l.nest.h + 4, s: spot.s, z: Z.yard };
    // 세로 화면은 제 꽃까지 몇 발짝 걸을 만큼 떨어진 곳에 내린다
    const from = b.at === "yard" ? b.from.x : this.seat(b).x;
    const reach = l.w * 0.3;
    return { x: clamp(from, spot.x - reach, spot.x + reach), y: spot.y - (spot.y - l.rim - l.nest.h) * 0.1, s: spot.s, z: Z.yard };
  }

  private yardSpot(b: NestBody): Spot {
    const at = this.layout!.yard[b.spot] ?? this.layout!.yard[0];
    return { ...at, z: Z.yard };
  }

  private cubbySpot(b: NestBody): Spot {
    const at = this.layout!.cubby[b.spot] ?? this.layout!.cubby[0];
    return { ...at, z: Z.cubby };
  }

  /** 다 와서 쉬는 자리 */
  private rest(b: NestBody): Spot | null {
    if (b.at === "nest") return this.seat(b);
    if (b.at === "yard") return this.yardSpot(b);
    if (b.at === "cubby") return this.cubbySpot(b);
    return null;
  }

  /** 움직임 없이 제자리에 놓는다 */
  private settle(b: NestBody) {
    if (!this.layout) return;
    const at = this.rest(b);
    if (!at) {
      b.x = -9999;
      return;
    }
    b.x = at.x;
    b.y = at.y;
    b.s = at.s;
    b.z = at.z;
    b.r = 0;
    b.route = [];
  }

  /* ----- 한 순간씩 ----- */

  private go(b: NestBody, steps: Step[]) {
    b.route = steps;
    this.begin(b);
  }

  private begin(b: NestBody) {
    const s = b.route[0];
    if (!s) return;
    b.t = 0;
    b.toes = 0;
    b.from = { x: b.x, y: b.y - b.lift * b.s, s: b.s, z: b.z };
    if (s.kind !== "wait") {
      b.lift = 0;
      b.vy = 0;
    }
    if (s.kind === "toe" && s.to) {
      const to = s.to();
      const far = Math.hypot(to.x - b.x, to.y - b.y);
      const n = clamp(Math.round(far / (0.52 * b.s)), 1, 5);
      s.dur = n * TOE_S;
      s.spin = n;
    }
    if (this.still && s.kind === "hop") s.dur = Math.min(0.3, s.dur);
    s.start?.();
  }

  /** dt 초만큼 움직인다. 느린 기기에서도 용수철이 튀지 않게 잘게 나눠 셈한다 */
  advance(dt: number) {
    let left = Math.min(0.1, dt);
    while (left > 0.0005) {
      const step = Math.min(1 / 100, left);
      this.step(step);
      left -= step;
    }
  }

  private step(dt: number) {
    if (!this.layout) return;
    this.clock += dt;
    this.load(dt);
    this.bed(dt);
    for (const b of [...this.bodies]) {
      this.springs(b, dt);
      if (b.route.length) this.walk(b, dt);
      else this.sit(b, dt);
    }
    if (this.ending && !this.bodies.some((b) => b.route.length)) {
      this.ending = false;
      this.on.home();
    }
  }

  /** 판의 시작: 머리가 하나씩 쏙 올라온다 */
  private load(dt: number) {
    if (!this.loading) return;
    let all = true;
    for (const b of this.crew) {
      if (b.delay <= 0) continue;
      b.delay -= dt;
      if (b.delay <= 0) {
        b.qv += 5;
        this.on.pop(++this.popped);
      } else all = false;
    }
    if (!all) return;
    this.wait -= dt;
    if (this.wait > 0) return;
    this.loading = false;
    this.on.ready();
  }

  /** 이불을 덮었다 걷는다 */
  private bed(dt: number) {
    const q = this.quilt;
    this.stir += ((q?.step === "hush" ? 1 : 0) - this.stir) * Math.min(1, dt * 12);
    if (!q) return;
    q.t += dt;
    if (q.step === "up") {
      this.cover = ease(Math.min(1, q.t / COVER_S));
      if (q.t < COVER_S) return;
      q.swap();
      q.step = "hush";
      q.t = 0;
      this.on.hush();
    } else if (q.step === "hush") {
      if (q.t < HUSH_S) return;
      q.step = "down";
      q.t = 0;
    } else {
      this.cover = 1 - ease(Math.min(1, q.t / COVER_S));
      if (q.t < COVER_S) return;
      this.quilt = null;
      this.cover = 0;
      this.crew.forEach((b, i) => (b.qv += 3 + (i % 3)));
      this.on.bared();
    }
  }

  private springs(b: NestBody, dt: number) {
    b.qv += (-JELLY.k * b.q - JELLY.c * b.qv) * dt;
    b.q += b.qv * dt;
    if (b.vy !== 0 || b.lift > 0) {
      b.vy -= GRAVITY * dt;
      b.lift += b.vy * dt;
      if (b.lift <= 0) {
        b.lift = 0;
        if (b.vy < -1) b.qv += Math.min(5, -b.vy);
        b.vy = 0;
      }
    }
    if (b.delay > 0) return;
    if (this.still || b.showTo === 0) {
      b.show += (b.showTo - b.show) * Math.min(1, dt * 16);
      b.showV = 0;
    } else {
      b.showV += (420 * (b.showTo - b.show) - 24 * b.showV) * dt;
      b.show += b.showV * dt;
    }
  }

  /** 제자리에 있을 때: 자리가 바뀌었으면 스르르 옮겨 앉는다 */
  private sit(b: NestBody, dt: number) {
    const at = this.rest(b);
    if (!at) return;
    const k = Math.min(1, dt * 13);
    b.x += (at.x - b.x) * k;
    b.y += (at.y - b.y) * k;
    b.s += (at.s - b.s) * k;
    b.z = at.z;
    b.r += (this.sway(b) - b.r) * Math.min(1, dt * 10);
  }

  /** 마당의 아기는 꽃을 들고 살랑살랑 (어른이 눈을 뜨면 얼음) */
  private sway(b: NestBody): number {
    if (this.still || this.frozen || b.at !== "yard") return 0;
    return 0.07 * Math.sin(this.clock * 3.1 + b.spot * 2.1);
  }

  private walk(b: NestBody, dt: number) {
    const s = b.route[0];
    // 어른이 눈을 뜨고 있으면 걷던 발을 멈춘다
    if (this.frozen && s.kind === "toe") return;
    b.t += dt;
    const p = s.dur > 0 ? Math.min(1, b.t / s.dur) : 1;
    const l = this.layout!;
    if (s.kind === "hop" && s.to) {
      const to = s.to();
      const f = b.from;
      // 둥지 테두리(앞줄의 머리)를 넘어 위에서 쏙 들어가고 나온다
      const line = (t: number) => f.y + (to.y - f.y) * t;
      const high = l.rim - (to.z === Z.perch || to.z === Z.back || f.z === Z.perch || f.z === Z.back ? 0.62 : 0.08) * l.b;
      const crossing = to.z < Z.yard ? 0.62 : f.z < Z.yard ? 0.34 : -1;
      let over = (this.still ? 0.4 : (s.over ?? 0.5)) * l.b;
      if (crossing > 0) over = Math.max(over, (line(crossing) - high) / (4 * crossing * (1 - crossing)));
      const e = p;
      b.x = f.x + (to.x - f.x) * e;
      b.y = line(e) - over * 4 * p * (1 - p);
      b.s = f.s + (to.s - f.s) * ease(p);
      b.r = this.still ? 0 : (s.spin ?? 0) * Math.PI * 2 * ease(p);
      b.z = f.z < Z.yard && p < 0.34 ? f.z : to.z < Z.yard && p > 0.62 ? to.z : Z.air;
    } else if (s.kind === "toe" && s.to) {
      const to = s.to();
      const n = s.spin ?? 1;
      const i = Math.min(n - 1, Math.floor(p * n));
      if (i >= b.toes) {
        b.toes = i + 1;
        this.on.toe(i);
      }
      // 한 발 내딛고 잠깐 멈춘다: 살금, 살금
      const u = clamp((p * n - i) / 0.66, 0, 1);
      const e = p >= 1 ? 1 : (i + ease(u)) / n;
      b.x = b.from.x + (to.x - b.from.x) * e;
      b.y = b.from.y + (to.y - b.from.y) * e - Math.sin(Math.PI * u) * 0.09 * b.s;
      b.s = b.from.s + (to.s - b.from.s) * e;
      b.r = this.still ? 0 : (i % 2 ? 1 : -1) * 0.075 * Math.sin(Math.PI * u);
      b.z = Z.yard;
    }
    if (p < 1) return;
    b.route = b.route.slice(1);
    b.r = 0;
    s.end?.();
    if (b.route[0]) this.begin(b);
  }
}

const ease = (t: number) => t * t * (3 - 2 * t);

function mix<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
