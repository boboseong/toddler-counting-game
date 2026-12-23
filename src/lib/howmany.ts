/*
 * 몇 개 줄까?의 자리 잡기와 움직임 셈 (그림은 art/howmany, 놀이는 games/HowManyGame).
 *
 * 놀이는 "이 카드에서 세 개를 보내 줘" 만 알리고, 우산이 카드에서 튀어나와 날아가고 · 친구 손에서 펑 펴지고 ·
 * 풍선을 쥔 친구가 둥실 뜨는 것은 여기서 한 순간씩 셈한다. 하나 도착했다 · 다 도착했다는 것은 on 으로 돌려준다.
 * 길이는 친구 한 명의 크기(s)를 단위로 잡아서, 화면이 달라도 같은 모양 · 같은 빠르기로 움직인다.
 */
import type { HowManyKind, HowManyTheme } from "./data";

/* ---------- 자리 잡기 ---------- */

interface Wear {
  /** 친구의 발밑 가운데에서 쥔 곳까지 (친구 크기에 대한 비율. 위가 -) */
  x: number;
  y: number;
  r: number;
  /** 물건 그림의 폭 · 높이. 쥔 곳은 그림의 아래 가운데다 */
  w: number;
  h: number;
  /** 물건까지 친구 한 명이 차지하는 키 · 앞줄과 뒷줄 사이 */
  tall: number;
  pitch: number;
  /** 맨 앞줄 아래에 비워 두는 높이 (남은 우산이 서고, 못 받은 친구의 말풍선이 뜬다) */
  spare: number;
}

export const WEAR: Record<HowManyTheme, Wear> = {
  rain: { x: 0.24, y: -0.24, r: -0.17, w: 1.16, h: 1.2, tall: 1.44, pitch: 1.46, spare: 0.84 },
  snow: { x: 0, y: -0.69, r: 0, w: 0.72, h: 0.6, tall: 1.26, pitch: 1.3, spare: 0.5 },
  balloon: { x: 0.25, y: -0.24, r: 0.1, w: 0.62, h: 1.24, tall: 1.6, pitch: 1.62, spare: 0.5 },
};
/** 모자를 겹쳐 쓸 때 한 개마다 높아지는 만큼 */
const HAT_STACK = 0.35;
/** 바닥에 놓인 남은 우산의 크기 */
const SPARE_K = 0.62;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HowManyLayout {
  w: number;
  h: number;
  /** 병아리의 말풍선이 끝나는 높이 */
  top: number;
  /** 친구 한 명의 크기 */
  s: number;
  /** 친구마다의 발밑 가운데 · 몇째 줄인지 (0 이 뒷줄) */
  spots: { x: number; y: number; row: number }[];
  /** 풀밭이 시작되는 높이 */
  ground: number;
  /** 남은 우산이 놓이는 높이 */
  spareY: number;
  /** 숫자 카드 (왼쪽부터) */
  cards: Rect[];
  /** 텐트가 덮는 자리 */
  tent: Rect;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 줄마다의 친구 수: 여섯까지는 주사위 눈처럼 모아 서고, 그 위로는 다섯(가로 화면은 열) 명씩 줄을 맞춘다 */
function rowPlans(n: number): number[][] {
  if (n <= 2) return [[n]];
  if (n <= 6) return [[n], [Math.floor(n / 2), Math.ceil(n / 2)]];
  return [5, 10].map((per) => {
    const rows: number[] = [];
    for (let left = n; left > 0; left -= per) rows.push(Math.min(per, left));
    return rows;
  });
}

/**
 * 화면(폭 w · 높이 h, 위쪽 top 까지는 병아리의 말풍선 자리)에 친구 n 명과 숫자 카드 cards 장을 놓는다.
 * 친구가 가장 크게 나오는 줄 나누기를 고른다
 */
export function howManyLayout(w: number, h: number, top: number, n: number, cards: number, theme: HowManyTheme): HowManyLayout {
  const wear = WEAR[theme];
  const gap = w > h ? 28 : clamp(w * 0.04, 12, 28);
  let ch = clamp(h * 0.155, 78, 164);
  const cw = Math.min((w - 28 - gap * (cards - 1)) / cards, ch * 1.12);
  ch = Math.min(ch, cw * 1.16);
  const cy = h - ch - (h < 520 ? 14 : 24);
  const total = cw * cards + gap * (cards - 1);
  const room = cy - top - 6;

  let rows = [n];
  let s = 0;
  for (const plan of rowPlans(n)) {
    const most = Math.max(...plan);
    const fit = Math.min(
      (w - 12) / ((most - 1) * 1.12 + 1.36),
      room / (wear.tall + (plan.length - 1) * wear.pitch + wear.spare),
      w * 0.36,
      h * 0.23,
      200,
    );
    if (fit > s * 1.04) {
      s = fit;
      rows = plan;
    }
  }
  const high = (wear.tall + (rows.length - 1) * wear.pitch + wear.spare) * s;
  // 남는 높이는 위쪽(하늘)에 조금 더 준다
  const y0 = top + 6 + Math.max(0, room - high) * 0.6 + wear.tall * s;
  const spots: HowManyLayout["spots"] = [];
  const most = Math.max(...rows);
  const pitch = Math.min((w - 12 - s * 1.36) / Math.max(1, most - 1), s * (most <= 3 ? 1.36 : 1.2));
  rows.forEach((k, row) => {
    for (let i = 0; i < k; i++) spots.push({ x: w / 2 + (i - (k - 1) / 2) * pitch, y: y0 + row * wear.pitch * s, row });
  });
  const last = y0 + (rows.length - 1) * wear.pitch * s;
  const xs = spots.map((p) => p.x);
  const x0 = Math.max(4, Math.min(...xs) - s * 0.86);
  const x1 = Math.min(w - 4, Math.max(...xs) + s * 0.86);
  return {
    w,
    h,
    top,
    s,
    spots,
    ground: y0 - s * 0.42,
    spareY: Math.min(cy - 4, last + wear.spare * s * 0.94),
    cards: Array.from({ length: cards }, (_, i) => ({ x: (w - total) / 2 + i * (cw + gap), y: cy, w: cw, h: ch })),
    tent: { x: x0, y: y0 - s * 1.32, w: x1 - x0, h: last - y0 + s * 1.46 },
  };
}

/* ---------- 움직임 ---------- */

const GRAVITY = 26;
/** 물건 하나가 날아가는 시간 */
const FLY_S: Record<HowManyTheme, number> = { rain: 0.5, snow: 0.46, balloon: 0.62 };
/** 도로 카드로 돌아가는 시간 */
const BACK_S = 0.3;
/** 마지막 하나가 도착하고 이만큼 뒤에 결과를 본다 */
const SETTLE_S = 0.16;

/** 하나씩 보내는 간격(초): 다섯까지는 말로 세고(하나, 둘, 셋), 그 위로는 실로폰 소리로 빠르게 */
export function giveStep(n: number): number {
  if (n <= 3) return 0.56;
  if (n <= 5) return 0.5;
  if (n <= 10) return 0.22;
  return 0.13;
}
/** 이만큼까지는 하나씩 도착할 때 말로 센다 */
export const SAY_MOST = 5;

export interface Folk {
  id: string;
  /** HOWMANY_FRIENDS 의 번호 */
  who: number;
  /** 처음부터 우산(모자·풍선)이 있다 */
  has: boolean;
}

export interface Body {
  f: Folk;
  i: number;
  row: number;
  x: number;
  y: number;
  /** 폴짝 (바닥에서 뜬 높이와 빠르기) */
  lift: number;
  vl: number;
  /** 풍선으로 떠 있는 높이 */
  air: number;
  va: number;
  /** 납작 · 길쭉 */
  q: number;
  vq: number;
  /** 기울기 */
  r: number;
  vr: number;
  /** 부르르 떠는 남은 시간 */
  shake: number;
  /** 나타난 만큼 (0 → 1) 과 나타날 때까지 남은 시간 */
  show: number;
  wait: number;
  /** 머리에 쌓인 눈 (0 → 1) */
  pile: number;
  /** 비를 흠뻑 맞는 남은 시간 */
  soak: number;
}

export interface Thing {
  id: number;
  /** 몇 번째로 준 것인지 (1부터). 처음부터 있던 것은 0 */
  k: number;
  state: "wait" | "fly" | "on" | "ground" | "back" | "gone";
  t: number;
  from: { x: number; y: number };
  /** 나온 카드의 가운데 */
  home: { x: number; y: number };
  owner: Body | null;
  /** 한 친구에게 몇 번째 것인지 · 바닥에서는 몇 번째 자리인지 */
  slot: number;
  /** 바닥에 놓이는 자리 (남은 우산) */
  at: { x: number; y: number };
  x: number;
  y: number;
  r: number;
  /** 크기 · 우산이 펴진 만큼과 그 빠르기 */
  k1: number;
  open: number;
  vo: number;
  /** 통통 튀는 만큼 */
  q: number;
  vq: number;
  lift: number;
  vl: number;
}

export interface GivingEvents {
  /** 친구 하나가 나타났다 */
  come?: (b: Body, order: number) => void;
  /** k 번째 것이 카드에서 나왔다 */
  out?: (k: number) => void;
  /** k 번째 것이 도착했다 (주인이 없으면 바닥에) */
  land?: (t: Thing) => void;
  /** 다 도착했다 */
  settle?: () => void;
}

const STEP = 1 / 120;

export class Giving {
  layout: HowManyLayout | null = null;
  theme: HowManyTheme = "rain";
  kind: HowManyKind = "show";
  bodies: Body[] = [];
  things: Thing[] = [];
  on: GivingEvents = {};
  /** 동작 줄이기: 흔들림 없이 곧게 */
  still = false;
  /** 다 받아서 신난 중 (풍선이면 다 같이 하늘로) */
  party = false;
  /** 텐트 안이라 비와 눈을 맞지 않는다 */
  sheltered = false;
  /** 비·눈이 내리는 세기 (1 이 보통) */
  storm = 1;
  /** 하늘로 떠날 때 떠오르는 높이 */
  private rise = 0;
  time = 0;
  private partyAt = 0;
  private queue: { at: number; run: () => void }[] = [];
  private pending = false;
  private rest = 0;
  private seq = 0;
  private come = 0;

  /* ---------- 판 ---------- */

  setRound(friends: Folk[], theme: HowManyTheme, kind: HowManyKind) {
    this.theme = theme;
    this.kind = kind;
    this.queue = [];
    this.pending = false;
    this.party = false;
    this.storm = 1;
    this.sheltered = kind === "tent";
    this.come = 0;
    const gap = friends.length <= 6 ? 0.11 : friends.length <= 12 ? 0.06 : 0.04;
    this.bodies = friends.map((f, i) => ({
      f,
      i,
      row: 0,
      x: 0,
      y: 0,
      lift: 0,
      vl: 0,
      air: 0,
      va: 0,
      q: 0,
      vq: 0,
      r: 0,
      vr: 0,
      shake: 0,
      show: 0,
      wait: 0.05 + i * gap,
      pile: 0,
      soak: 0,
    }));
    this.things = [];
    this.bodies.filter((b) => b.f.has).forEach((b) => {
      const t = this.make(0, { x: 0, y: 0 });
      t.owner = b;
      t.state = "on";
      t.open = 1;
      t.k1 = 1;
      this.things.push(t);
    });
    this.place();
  }

  /** 화면 크기가 바뀌면 자리를 다시 잡는다 */
  place() {
    const l = this.layout;
    if (!l) return;
    for (const b of this.bodies) {
      const p = l.spots[b.i];
      if (!p) continue;
      b.x = p.x;
      b.y = p.y;
      b.row = p.row;
    }
  }

  /** 아직 없는 친구들 (앞에서부터) */
  bare(): Body[] {
    return this.bodies.filter((b) => !b.f.has);
  }

  /** 지금 아무것도 받지 못한 친구들 */
  without(): Body[] {
    return this.bodies.filter((b) => !this.things.some((t) => t.owner === b && t.state !== "back" && t.state !== "gone"));
  }

  /** 준 것 (카드로 돌아가는 것은 빼고) */
  given(): Thing[] {
    return this.things.filter((t) => t.k > 0 && t.state !== "back" && t.state !== "gone");
  }

  get busy() {
    return this.pending;
  }

  /* ---------- 주기 ---------- */

  private make(k: number, home: { x: number; y: number }): Thing {
    return {
      id: ++this.seq,
      k,
      state: "wait",
      t: 0,
      from: home,
      home,
      owner: null,
      slot: 0,
      at: home,
      x: home.x,
      y: home.y,
      r: 0,
      k1: 0,
      open: 0,
      vo: 0,
      q: 0,
      vq: 0,
      lift: 0,
      vl: 0,
    };
  }

  /**
   * 카드(home)에서 n 개를 보낸다. 앞서 준 것은 저마다 나온 카드로 돌아간다 (누른 숫자는 늘 그 숫자만큼이다).
   * 없는 친구에게 차례로 하나씩 가고, 친구보다 많으면 우산은 바닥에 서고 모자·풍선은 한 친구에게 겹친다.
   * 돌려주는 값은 이번에 만든 것들
   */
  give(n: number, home: { x: number; y: number }): Thing[] {
    this.queue = [];
    const old = this.given();
    old.forEach((t, i) => {
      if (t.state === "wait") {
        t.state = "gone";
        return;
      }
      t.state = "back";
      t.t = -Math.min(0.14, i * 0.03);
      t.from = { x: t.x, y: t.y };
    });
    const bare = this.bare();
    const made: Thing[] = [];
    const step = giveStep(n);
    const lead = old.length > 0 ? 0.26 : 0.04;
    const extra = Math.max(0, n - bare.length);
    // 남는 것이 셋까지면 마지막 친구에게 몰아서, 그보다 많으면 여럿에게 나눠 겹친다
    const lucky = bare[bare.length - 1];
    const others = this.bodies.filter((b) => b !== lucky);
    for (let i = 0; i < n; i++) {
      const t = this.make(i + 1, home);
      const j = i - bare.length;
      if (j < 0) t.owner = bare[i];
      else if (this.theme === "rain") t.slot = j;
      else if (extra <= 3 || others.length === 0) {
        t.owner = lucky;
        t.slot = j + 1;
      } else {
        const all = [lucky, ...others];
        t.owner = all[j % all.length];
        t.slot = 1 + Math.floor(j / all.length);
      }
      if (!t.owner) t.at = this.spareAt(j, extra);
      made.push(t);
      this.queue.push({
        at: this.time + lead + i * step,
        run: () => {
          t.state = "fly";
          t.t = 0;
          t.from = { x: home.x, y: home.y };
          this.on.out?.(t.k);
        },
      });
    }
    this.things = [...this.things.filter((t) => t.state !== "gone"), ...made];
    this.pending = n > 0;
    this.rest = 0;
    return made;
  }

  /** 준 것을 모두 카드로 돌려보낸다 */
  takeBack() {
    this.give(0, { x: 0, y: 0 });
  }

  private spareAt(j: number, of: number): { x: number; y: number } {
    const l = this.layout;
    if (!l) return { x: 0, y: 0 };
    const gap = Math.min((l.w * 0.9) / of, l.s * 0.86);
    return { x: l.w / 2 + (j - (of - 1) / 2) * gap, y: l.spareY };
  }

  /* ---------- 몸짓 ---------- */

  hop(list: Body[], power = 4.4) {
    if (this.still) power *= 0.3;
    for (const b of list) if (b.lift <= 0.02 * (this.layout?.s ?? 60)) b.vl = power;
  }

  squash(list: Body[], power = 4) {
    for (const b of list) b.vq += this.still ? power * 0.3 : power;
  }

  shake(list: Body[], sec = 0.6) {
    if (this.still) return;
    for (const b of list) b.shake = sec;
  }

  /** 흠뻑 젖는다 (비) · 눈이 털썩 쌓인다 (눈) */
  drench(list: Body[], sec = 0.75) {
    for (const b of list) {
      if (this.theme === "rain") b.soak = sec;
      if (this.theme === "snow") {
        b.pile = 1;
        b.vq += 5;
      }
    }
  }

  /** 가진 것을 빙그르르 (벌써 있는 친구를 눌렀을 때) */
  twirl(b: Body) {
    this.things.filter((t) => t.owner === b && t.state === "on").forEach((t) => (t.vq += 5));
  }

  /** 풍선은 하늘로 떠나고, 나머지는 신나게 */
  celebrate() {
    this.party = true;
    this.partyAt = this.time;
    const l = this.layout;
    if (l) this.rise = clamp(Math.min(...l.spots.map((p) => p.y)) - (WEAR.balloon.tall + 0.2) * l.s - l.top, l.s * 0.12, l.h * 0.18);
  }

  /** 판이 끝나 모두 물러난다 */
  leave() {
    this.queue = [];
    this.pending = false;
    for (const b of this.bodies) b.wait = Infinity;
  }

  /* ---------- 한 순간씩 ---------- */

  advance(dt: number) {
    let left = Math.min(dt, 0.1);
    while (left > 1e-5) {
      const d = Math.min(STEP, left);
      this.tick(d);
      left -= d;
    }
  }

  private tick(d: number) {
    const l = this.layout;
    if (!l) return;
    const s = l.s;
    this.time += d;
    while (this.queue.length > 0 && this.queue[0].at <= this.time) this.queue.shift()!.run();

    for (const b of this.bodies) {
      if (b.wait === Infinity) b.show = Math.max(0, b.show - d * 6);
      else if (b.wait > 0) {
        b.wait -= d;
        if (b.wait <= 0) {
          b.vl = this.still ? 0 : 4.2;
          this.on.come?.(b, ++this.come);
        }
      } else if (b.show < 1) b.show = Math.min(1, b.show + d * 8);
      // 신나면 차례로 폴짝폴짝 (풍선을 쥔 친구는 떠 있다)
      if (this.party && !this.still && this.theme !== "balloon" && b.lift <= 0 && b.vl === 0 && b.wait <= 0) {
        const beat = (this.time - this.partyAt) / 0.62 + b.i * 0.31;
        if (beat % 1 < 0.06) b.vl = 3.4 + (b.i % 3) * 0.4;
      }
      // 폴짝
      if (b.vl !== 0 || b.lift > 0) {
        b.vl -= GRAVITY * d;
        b.lift += b.vl * s * d;
        if (b.lift <= 0) {
          b.lift = 0;
          if (b.vl < -1.2) b.vq += Math.min(5, -b.vl * 0.9);
          b.vl = 0;
        }
      }
      // 풍선: 쥔 만큼 떠오른다. 다 받으면 하늘로
      if (this.theme === "balloon") {
        const n = this.things.filter((t) => t.owner === b && t.state === "on").length;
        let want = n === 0 ? 0 : (0.16 + (n - 1) * 0.5) * s;
        if (n > 0 && !this.still) want += Math.sin(this.time * 2.3 + b.i * 1.7) * 0.05 * s;
        // 여러 개를 쥐면 혼자 높이 뜨되, 위쪽 말풍선과 별 칸 뒤로 들어가지는 않는다
        if (n > 1) want = Math.min(want, 1.5 * s, Math.max(0.36 * s, b.y - WEAR.balloon.tall * s - (this.layout?.top ?? 0)));
        if (this.party && !this.still) {
          // 땅이 멀어지는 것은 배경이 보여 주고(art/howmany), 친구들은 화면 안에서 조금 떠올라 너울거린다
          const t = clamp((this.time - this.partyAt - 0.35 - (b.i % 5) * 0.06) / 1.1, 0, 1);
          want += t * t * (3 - 2 * t) * this.rise + Math.sin(this.time * 2.6 + b.i * 1.1) * 0.07 * s * t;
          b.air += (want - b.air) * Math.min(1, d * 9);
        } else {
          b.va += ((want - b.air) * 60 - b.va * 9) * d;
          b.air = Math.max(0, b.air + b.va * d);
        }
      }
      // 몸의 탄력
      b.vq += (-b.q * 260 - b.vq * 15) * d;
      b.q += b.vq * d * 0.42;
      b.vr += (-b.r * 170 - b.vr * 11) * d;
      b.r += b.vr * d;
      if (b.shake > 0) b.shake = Math.max(0, b.shake - d);
      if (b.soak > 0) b.soak = Math.max(0, b.soak - d);
      if (this.theme === "snow") {
        const bare = !this.things.some((t) => t.owner === b && t.state === "on");
        if (!bare) b.pile = Math.max(0, b.pile - d * 7);
        else if (b.show >= 1 && b.wait <= 0 && !this.sheltered) b.pile = Math.min(Math.max(b.pile, 0.55), b.pile + d * 0.04);
      }
    }

    let moving = this.queue.length > 0;
    for (const t of this.things) {
      if (t.state === "wait" || t.state === "gone") continue;
      t.vq += (-t.q * 240 - t.vq * 13) * d;
      t.q += t.vq * d * 0.42;
      if (t.state === "fly") {
        moving = true;
        t.t += d;
        const T = FLY_S[this.theme];
        const p = clamp(t.t / T, 0, 1);
        const e = p * p * (3 - 2 * p);
        const to = t.owner ? this.worn(t.owner, t.slot) : { x: t.at.x, y: t.at.y, r: 0 };
        const arc = this.still ? 0 : Math.max(0.5 * s, Math.min(1.3 * s, Math.abs(to.y - t.from.y) * 0.3));
        t.x = t.from.x + (to.x - t.from.x) * e;
        t.y = t.from.y + (to.y - t.from.y) * e - arc * 4 * p * (1 - p);
        const spin = this.still || this.theme === "balloon" ? 0 : (1 - e) * (to.x >= t.from.x ? -1 : 1) * 2.4;
        t.r = to.r + spin;
        t.k1 = (t.owner ? 1 : SPARE_K) * clamp(0.35 + p * 0.9, 0, 1);
        t.open = 0;
        if (p >= 1) this.landed(t);
        continue;
      }
      if (t.state === "back") {
        t.t += d;
        const p = clamp(t.t / BACK_S, 0, 1);
        const e = p * p;
        t.x = t.from.x + (t.home.x - t.from.x) * e;
        t.y = t.from.y + (t.home.y - t.from.y) * e - 0.5 * s * 4 * p * (1 - p) * (this.still ? 0 : 1);
        t.k1 = (t.owner ? 1 : SPARE_K) * (1 - e * 0.75);
        t.open = Math.max(0, t.open - d * 8);
        if (p >= 1) t.state = "gone";
        continue;
      }
      // 우산이 펑 펴진다
      t.vo += ((1 - t.open) * 420 - t.vo * 20) * d;
      t.open += t.vo * d;
      if (t.state === "on" && t.owner) {
        const to = this.worn(t.owner, t.slot);
        t.x = to.x;
        t.y = to.y;
        t.r = to.r;
        t.k1 = t.owner.show;
      } else {
        // 남은 우산: 혼자 폴짝폴짝
        if (t.lift > 0 || t.vl !== 0) {
          t.vl -= GRAVITY * d;
          t.lift += t.vl * s * d;
          if (t.lift <= 0) {
            t.lift = 0;
            t.vq += 3;
            t.vl = 0;
          }
        } else if (!this.still && Math.sin(this.time * 2.6 + t.slot * 1.3) > 0.995) t.vl = 3;
        t.x = t.at.x;
        t.y = t.at.y - t.lift;
        t.r = this.still ? 0 : Math.sin(this.time * 3 + t.slot) * 0.08;
        t.k1 = SPARE_K;
      }
    }
    if (this.things.some((t) => t.state === "gone")) this.things = this.things.filter((t) => t.state !== "gone");

    if (this.pending) {
      if (moving) this.rest = 0;
      else {
        this.rest += d;
        if (this.rest >= SETTLE_S) {
          this.pending = false;
          this.on.settle?.();
        }
      }
    }
  }

  private landed(t: Thing) {
    t.vq += 5;
    if (t.owner) {
      t.state = "on";
      t.owner.vq += 4.4;
      if (!this.still) t.owner.vr += (t.from.x < t.owner.x ? 1 : -1) * 1.3;
      if (this.theme === "balloon") t.owner.va += 1.4 * (this.layout?.s ?? 60);
    } else {
      t.state = "ground";
    }
    this.on.land?.(t);
  }

  /** 이 친구가 slot 번째로 쥔(쓴) 물건의 자리 */
  worn(b: Body, slot: number): { x: number; y: number; r: number } {
    const w = WEAR[this.theme];
    const s = this.layout?.s ?? 60;
    const tilt = this.turn(b);
    let ox = w.x;
    let oy = w.y;
    let r = w.r;
    if (this.theme === "snow") {
      oy -= slot * HAT_STACK;
      r = slot === 0 ? 0 : Math.sin(this.time * 4 + slot) * 0.07 + (slot % 2 ? 0.12 : -0.1);
      ox += slot === 0 ? 0 : (slot % 2 ? 0.03 : -0.03);
    } else if (this.theme === "balloon") {
      // 풍선 줄: 바람에 살랑, 여러 개면 부채처럼 벌어진다
      r = w.r + (slot % 2 ? -1 : 1) * Math.ceil(slot / 2) * 0.52 + (this.still ? 0 : Math.sin(this.time * 1.9 + b.i * 1.3 + slot) * 0.07) - b.vr * 0.05;
    } else if (!this.still) {
      r += Math.sin(this.time * 2.2 + b.i) * 0.03;
    }
    const sq = clamp(b.q, -0.3, 0.3);
    const hx = ox * s * (1 + sq * 0.7);
    const hy = oy * s * (1 - sq);
    return {
      x: b.x + hx * Math.cos(tilt) - hy * Math.sin(tilt),
      y: b.y - b.lift - b.air + hx * Math.sin(tilt) + hy * Math.cos(tilt),
      r: r + tilt,
    };
  }

  /** 지금 기울어 보이는 만큼 (부르르 떠는 것까지) */
  turn(b: Body): number {
    return b.r + (b.shake > 0 ? Math.sin(this.time * 62) * 0.17 * Math.min(1, b.shake / 0.25) : 0);
  }

  /** 비를 막아 주는 우산들 (가운데 · 너비 · 높이) */
  canopies(): { x: number; y: number; rx: number; ry: number }[] {
    if (this.theme !== "rain") return [];
    const s = this.layout?.s ?? 60;
    const out: { x: number; y: number; rx: number; ry: number }[] = [];
    for (const t of this.things) {
      if ((t.state !== "on" && t.state !== "ground") || t.open < 0.5) continue;
      const k = s * t.k1;
      out.push({ x: t.x + Math.sin(t.r) * 0.72 * k, y: t.y - Math.cos(t.r) * 0.72 * k, rx: 0.56 * k * t.open, ry: 0.42 * k });
    }
    return out;
  }
}
