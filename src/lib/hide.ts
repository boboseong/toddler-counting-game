/*
 * 몇 마리일까? (숨바꼭질)의 자리 잡기와 움직임 셈 (그림은 art/hide, 놀이는 games/HideSeekGame).
 *
 * 놀이는 "숨어라", "빼꼼 내다봐", "셋째 버섯으로 나와" 만 알리고, 뛰어와 숨고 · 고개를 내밀고 · 버섯으로 폴짝 뛰어
 * 내려앉는 것은 여기서 한 순간씩 셈한다. 다 숨었다 · 버섯에 내려앉았다는 것은 on 으로 돌려준다.
 * 길이는 친구 한 명의 크기(s)를 단위로 잡아서, 화면이 달라도 같은 모양 · 같은 빠르기로 움직인다.
 */
import type { HidePose, PororoName } from "./data";

/** 맞혔을 때의 춤: 차례로 물결 · 다 같이 폴짝 · 차례로 공중제비 */
export type HideDance = "wave" | "jump" | "flip";

/** 밖에 숨은 친구 하나 */
export interface HideFriend {
  id: string;
  /** HIDE_FRIENDS 의 번호 */
  who: number;
  /** 뽀로로 친구가 놀러 온 판이면 그 이름 */
  pororo?: PororoName;
  /** 숨는 자리 (HideLayout.spots 의 번호) */
  spot: number;
  /** 가려 주는 것이 없는 데 서서 눈만 가렸다 */
  open?: boolean;
}

/* ---------- 자리 잡기 ---------- */

export interface HideSpot {
  x: number;
  /** 땅(덤불 밑동)의 높이 */
  y: number;
  /** 뒤에서 몇 번째 줄인지 (겹쳐 그리는 차례) */
  tier: number;
}

export interface HideCap {
  x: number;
  /** 갓 꼭대기의 높이 · 밑동의 높이 */
  top: number;
  foot: number;
  /** 한 걸음 뒤로 물러선 버섯 (좁은 화면에서는 징검다리처럼 엇갈려 놓아 버섯을 크게 그린다) */
  back: boolean;
}

export interface HideLayout {
  w: number;
  h: number;
  /** 친구의 크기 · 버섯 위에 섰을 때의 배율 */
  s: number;
  onCap: number;
  spots: HideSpot[];
  caps: HideCap[];
  /** 버섯 갓의 폭 */
  cap: number;
  /** 친구들이 하나씩 쏙쏙 들어가는 큰 바구니 (그런 단계에만) */
  den: { x: number; y: number } | null;
  /** 창문이 한 줄에 다섯 칸인 버섯 집 (큰 수를 묻는 단계에만). x 는 가운데, y 는 바닥 */
  house: { x: number; y: number; cell: number; rows: number } | null;
  /** 먼 언덕 · 뒷줄 · 앞줄 · 버섯이 선 땅의 윗선 (그림에만 쓴다) */
  lines: { far: number; back: number; front: number; near: number };
}

export interface HideNeed {
  /** 버섯의 수 */
  caps: number;
  /** 바구니에 들어갈 친구 수 (바구니가 없으면 0) */
  den: number;
  /** 집의 층수 (집이 없으면 0) */
  rows: number;
  /** 판마다 자리를 조금씩 다르게 흔든다 */
  seed: number;
}

/** 버섯의 키와 친구가 갓에 발을 디디는 깊이 (갓의 폭에 대한 비율) */
export const CAP_TALL = 0.98;
const CAP_FEET = 0.1;
/* 아래는 친구 크기에 대한 비율 */
/** 덤불 그림의 배율 (덤불 윗선이 땅에서 0.4 쯤에 온다) */
export const COVER_K = 0.8;
/** 버섯 위에 선 친구 가운데 이만큼은 앞줄 덤불 아래로 내려와 선다 (나머지는 덤불과 겹쳐도 된다) */
const STAND = 0.64;
/** 숨은 친구 한 줄의 높이 (귀 끝까지) · 한 줄 위의 줄까지 · 한 자리의 폭 */
const PEEK_H = 1.04;
const ROW_H = 0.99;
const WIDE = 1.12;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 0~1 사이의 고정된 값 (같은 판의 같은 자리는 화면을 돌려도 그대로) */
function noise(seed: number, i: number): number {
  const v = Math.sin((seed + 1) * 127.1 + i * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** 줄마다의 자리 수 후보 가운데 친구가 가장 크게 보이는 것을 고른다 */
function bestRows(options: number[][], w: number, h: number, sMax: number): { rows: number[]; s: number } {
  const fit = options.map((rows) => {
    // 한 줄이면 한 칸씩 엇갈려 앞뒤로 서므로 조금 더 붙여도 된다
    const wide = rows.length === 1 ? 0.98 : WIDE;
    const tall = STAND + PEEK_H + ROW_H * (rows.length - 1);
    return { rows, s: Math.min(h / tall, w / Math.max(...rows) / wide, sMax) };
  });
  return fit.reduce((a, b) => (b.s > a.s * 1.05 ? b : a));
}

/**
 * 화면(폭 w · 높이 h)에 숨는 자리와 숫자 버섯을 놓는다.
 * 아래에 숫자 버섯이 차례로 서고, 그 위에 숨는 자리가 한 줄에서 세 줄까지 (친구가 가장 크게 보이게) 있다.
 * 집이 있는 단계는 집을 위(가로 화면은 왼쪽)에 둔다
 */
export function hideLayout(w: number, h: number, need: HideNeed): HideLayout {
  const wide = w > h * 1.15;
  const side = wide ? Math.max(10, w * 0.02) : 6;

  // 버섯: 폭이 모자라면 두 줄로 엇갈려 놓는다 (갓이 화면 밖으로 잘리지 않게)
  const capMax = wide ? clamp(h * 0.27, 60, 150) : clamp(Math.min(w * 0.27, h * 0.185), 60, 170);
  const cap = Math.min(capMax, (w - side * 2) / (1 + (need.caps - 1) * 0.68));
  const pitch = Math.min((w - side * 2 - cap) / Math.max(1, need.caps - 1), cap * 1.36);
  const rise = cap * clamp((cap / pitch - 0.92) * 1.25, 0.1, 0.6);
  const foot = h - Math.max(6, h * 0.014);
  const caps: HideCap[] = Array.from({ length: need.caps }, (_, i) => {
    const back = i % 2 === 1;
    const f = foot - (back ? rise : 0);
    return { x: w / 2 + (i - (need.caps - 1) / 2) * pitch, top: f - cap * CAP_TALL, foot: f, back };
  });

  /** 뒤쪽 버섯에 선 친구의 발 높이. 숨는 자리는 여기서부터 위로 쌓는다 */
  const feet = foot - rise - cap * (CAP_TALL - CAP_FEET);
  const room = feet - 4;
  const sMax = wide ? Math.min(h * 0.36, 190) : Math.min(w * 0.42, 215);

  let s: number;
  let spots: HideSpot[];
  let den: HideLayout["den"] = null;
  let house: HideLayout["house"] = null;

  /** 숨는 자리들을 [x0, x0 + sw] 폭에, 맨 앞줄의 땅이 front 에 오게 줄지어 놓는다 */
  const place = (rows: number[], x0: number, sw: number, front: number, rowGap: number): HideSpot[] => {
    const step = Math.min(sw / Math.max(...rows), (rows.length === 1 ? 1.5 : 2) * s);
    const turn = noise(need.seed, 99) < 0.5 ? -1 : 1;
    let k = 0;
    return rows.flatMap((n, tier) => {
      // 줄마다 반대쪽으로 조금씩 밀어서 바둑판처럼 보이지 않게
      const lean = rows.length > 1 && n === Math.max(...rows) ? Math.min(step * 0.12, 0.16 * s) * (tier % 2 ? turn : -turn) : 0;
      return Array.from({ length: n }, (_, c) => {
        const i = k++;
        const wob = (j: number, by: number) => (noise(need.seed, i + j) - 0.5) * 2 * by * s;
        // 한 줄뿐이면 하나 걸러 하나씩 뒤로 물러선다
        const up = rows.length === 1 && c % 2 === 1;
        return {
          x: clamp(x0 + sw / 2 + (c - (n - 1) / 2) * step + lean + wob(0, 0.06), x0 + 0.56 * s, x0 + sw - 0.56 * s),
          y: front - (rows.length - 1 - tier) * rowGap - (up ? 0.14 * s : 0) + wob(20, rows.length === 1 ? 0.03 : 0.05),
          tier: rows.length === 1 ? (up ? 0 : 1) : tier,
        };
      });
    });
  };

  if (need.rows > 0) {
    // 집 한 채의 높이 (지붕까지, 창문 한 칸 단위)
    const tall = need.rows + 1.2;
    if (wide) {
      const cell = Math.min(room / tall, (w * 0.4) / 5.8, 96);
      house = { x: side + cell * 2.9, y: 4 + cell * tall + (room - cell * tall) * 0.6, cell, rows: need.rows };
      const x0 = side + cell * 5.9;
      const sw = w - side - x0;
      const best = bestRows([[5], [2, 3]], sw, room, sMax);
      s = best.s;
      const lines = best.rows.length;
      const spare = room - (STAND + PEEK_H + ROW_H * (lines - 1)) * s;
      spots = place(best.rows, x0, sw, feet - STAND * s - spare * 0.35, ROW_H * s + spare * 0.2);
    } else {
      // 집의 창문도 너무 작아지지 않게 먼저 자리를 준다
      const cell = Math.min((w * 0.93) / 5.8, (room * 0.52) / tall, 112);
      const left = room - cell * tall - 4;
      const best = bestRows([[5], [2, 3]], w - side * 2, left, sMax);
      s = best.s;
      const lines = best.rows.length;
      const spare = left - (STAND + PEEK_H + ROW_H * (lines - 1)) * s;
      const front = feet - STAND * s - spare * 0.3;
      const rowGap = ROW_H * s + spare * 0.15 * (lines - 1);
      spots = place(best.rows, side, w - side * 2, front, rowGap);
      house = { x: w / 2, y: front - rowGap * (lines - 1) - PEEK_H * s - spare * 0.25, cell, rows: need.rows };
    }
  } else if (need.den > 0) {
    // 바구니 위로 높이 뛰어올랐다가 들어갈 만큼 위를 비운다
    const tall = STAND + PEEK_H + 0.55;
    s = Math.min(room / tall, (w - side * 2) / (wide ? 6 : 3.4), sMax);
    const y = feet - STAND * s - (room - tall * s) * (wide ? 0.2 : 0.4);
    den = { x: w / 2, y };
    const step = Math.min(0.76 * s, (2.56 * s) / need.den);
    spots = Array.from({ length: need.den }, (_, i) => ({ x: w / 2 + (i - (need.den - 1) / 2) * step, y, tier: 1 }));
  } else {
    const best = bestRows([[6], [3, 3], [2, 2, 2]], w - side * 2, room, sMax);
    s = best.s;
    const lines = best.rows.length;
    const spare = room - (STAND + PEEK_H + ROW_H * (lines - 1)) * s;
    spots = place(best.rows, side, w - side * 2, feet - STAND * s - spare * 0.28, ROW_H * s + (lines > 1 ? (spare * 0.4) / (lines - 1) : 0));
  }

  const back = Math.min(...spots.map((p) => p.y));
  const front = Math.max(...spots.map((p) => p.y));
  return {
    w,
    h,
    s,
    onCap: clamp((pitch * 1.4) / s, 0.62, 1),
    spots,
    caps,
    cap,
    den,
    house,
    lines: {
      far: Math.min(back, house && !wide ? house.y : back) - 0.36 * s,
      back: back - 0.16 * s,
      front: front - 0.16 * s,
      near: Math.max(foot - cap * 0.34 - rise, front + 0.16 * s),
    },
  };
}

/* ---------- 움직임 ---------- */

/** 숨는 깊이 (친구 크기에 대한 비율). 0 이면 땅에 서 있는 것, 음수면 땅에서 떠오른 것 */
const DEPTH: Record<HidePose, number> = { peek: 0.05, ears: 0.33, gone: 0.99 };
/** 벌떡 일어서서 손을 흔들 때 */
const STAND_UP = -0.24;
/** 뛰어 들어오는 시간 · 바구니에 들어가는 시간 · 버섯으로 뛰는 시간 · 달아나는 시간 */
const RUN_S = 0.6;
const DEN_S = 0.82;
export const HOP_S = 0.42;
const LEAVE_S = 0.42;
/** 바구니에 하나씩 들어가는 사이 */
export const DEN_GAP_S = 0.86;
const GRAVITY = 38;
/** 까꿍! 하고 모두 일어서 있는 시간 */
export const POP_S = 1.9;
/** 노래가 끝나기를 기다려도 이만큼까지만 */
const BOO_WAIT_S = 5;

export interface HideBody {
  f: HideFriend;
  /** run 숨으러 뛰어온다 · spot 숨었다 · air 버섯으로 뛰는 중 · cap 버섯 위 · leave 달아난다 · off 화면 밖 */
  at: "run" | "spot" | "air" | "cap" | "leave" | "off";
  /** 서 있는(뛰어가는) 버섯. 없으면 -1 */
  cap: number;
  /** 어느 쪽에서 뛰어오고 어느 쪽으로 달아나는지 */
  side: -1 | 1;
  /** 달리기 · 뛰기: 진행(0~1) · 시작하기까지 남은 시간 · 걸리는 시간 · 떠난 자리와 크기 · 포물선 높이 */
  t: number;
  delay: number;
  dur: number;
  x0: number;
  y0: number;
  k0: number;
  arc: number;
  /** 숨은 깊이 (용수철) · 잠깐 다른 깊이로 있을 때 남은 시간 */
  sink: number;
  sinkV: number;
  sinkTo: number;
  hold: number;
  /** 제자리에서 폴짝 뛴 높이와 빠르기 · 폴짝 뛰기까지 남은 시간 · 공중제비를 도는 빠르기 */
  lift: number;
  vy: number;
  hopIn: number;
  hopV: number;
  spin: number;
  flip: boolean;
  /** 납작하게 눌린 정도 (용수철) */
  q: number;
  qv: number;
  /** 지금 그릴 자리 (발밑 가운데) · 크기 · 기울기 */
  x: number;
  y: number;
  k: number;
  r: number;
}

/** 흔들리고 눌리는 물건 (덤불 · 버섯) */
export interface HideThing {
  q: number;
  qv: number;
  r: number;
  rv: number;
  /** 쑥 자라고 쏙 들어가는 크기 */
  show: number;
  showV: number;
  showTo: number;
  delay: number;
}

export interface HideEvents {
  /** 친구 하나가 바구니에 쏙 들어갔다 (지금까지 n 명) */
  into: (b: HideBody, n: number) => void;
  /** 모두 숨었다 (처음 한 번) */
  hid: () => void;
  /** 까꿍 하고 모두 일어섰다 · 다시 숨었다 */
  boo: (up: boolean) => void;
  /** 까꿍 하기 전에 아직 기다릴 것이 있는지 (첫 판의 "꼭꼭 숨어라" 를 끝까지 부르고 나서 한다) */
  wait: () => boolean;
  /** 버섯 위에 내려앉았다 */
  land: (b: HideBody, cap: number) => void;
  /** 춤추며 뛰어오른다 (몇 번째 버섯의 친구인지) */
  beat: (cap: number) => void;
}

/** 쏙 숨었다가 내다보기까지 (초) */
const PEEP_S = 0.3;
/** 숨은 친구가 꼼지락거리는 사이 (초) */
const FIDGET_S = 2;

const thing = (show: number, delay = 0): HideThing => ({ q: 0, qv: 0, r: 0, rv: 0, show, showV: 0, showTo: 1, delay });

export class HideAndSeek {
  layout: HideLayout | null = null;
  bodies: HideBody[] = [];
  /** 숨는 자리마다의 덤불 (바구니가 있으면 하나) */
  covers: HideThing[] = [];
  caps: HideThing[] = [];
  /** 버섯 집 */
  house: HideThing = thing(0);
  /** 동작 줄이기: 뛰거나 돌지 않는다 */
  still = false;
  on: HideEvents = { into: () => {}, hid: () => {}, boo: () => {}, wait: () => false, land: () => {}, beat: () => {} };

  private pose: HidePose = "peek";
  private pop = false;
  private den = false;
  private hiding = false;
  /** 모두 숨은 다음에 흐른 시간 · 까꿍을 했는지 */
  private calm = 0;
  private booed: 0 | 1 | 2 = 0;
  private dancing: { kind: HideDance; t: number; n: number } | null = null;
  /** 숨은 친구 하나가 또 꼼지락거리기까지 (초) */
  private fidget = 0;

  /* ----- 판 ----- */

  /**
   * 새 판: 친구들이 양옆에서 뛰어와 숨는다.
   * gap 은 한 명씩 뛰어오는 사이(초). pop 이면 다 숨은 뒤 다 같이 한 번 까꿍 하고 다시 숨고,
   * den 이면 하나씩 바구니에 쏙쏙 들어간다
   */
  setRound(friends: HideFriend[], o: { pose: HidePose; pop: boolean; den: boolean; caps: number; gap: number }) {
    this.pose = o.pose;
    this.pop = o.pop;
    this.den = o.den;
    this.hiding = true;
    this.calm = 0;
    this.booed = 0;
    this.dancing = null;
    this.fidget = FIDGET_S;
    if (this.caps.length !== o.caps) this.caps = Array.from({ length: o.caps }, (_, i) => thing(0, 0.05 + i * 0.05));
    this.caps.forEach((c) => (c.showTo = 1));
    this.house = thing(0, 0.05);
    const l = this.layout;
    const spots = l ? l.spots.length : 6;
    this.covers = Array.from({ length: o.den ? 1 : spots }, (_, i) => thing(0, 0.03 + ((i * 2) % 5) * 0.035));
    this.bodies = friends.map((f, i) => ({
      f,
      at: "run",
      cap: -1,
      // 바구니는 양쪽에서 번갈아, 아니면 가까운 쪽에서 뛰어온다
      side: (o.den ? i % 2 === 1 : l !== null && l.spots[f.spot].x > l.w / 2) ? 1 : -1,
      t: 0,
      delay: o.den ? 0.45 + i * DEN_GAP_S : 0.16 + i * o.gap,
      dur: this.still ? 0.01 : o.den ? DEN_S : RUN_S,
      x0: 0,
      y0: 0,
      k0: 1,
      arc: 0,
      sink: 0,
      sinkV: 0,
      sinkTo: 0,
      hold: 0,
      lift: 0,
      vy: 0,
      hopIn: -1,
      hopV: 0,
      spin: 0,
      flip: false,
      q: 0,
      qv: 0,
      x: -9999,
      y: 0,
      k: 1,
      r: 0,
    }));
  }

  /** 다음 판으로: 친구들은 옆으로 뛰어 달아나고 덤불은 쏙 들어간다 */
  clear(capsToo: boolean) {
    const l = this.layout;
    this.dancing = null;
    this.covers.forEach((c) => (c.showTo = 0));
    this.house.showTo = 0;
    if (capsToo) this.caps.forEach((c) => (c.showTo = 0));
    if (!l) return;
    this.bodies.forEach((b, i) => {
      if (b.at === "off") return;
      this.launch(b, "leave", i * 0.03, LEAVE_S, 0.8);
      b.side = b.x < l.w / 2 ? -1 : 1;
    });
  }

  /* ----- 친구 ----- */

  body(id: string): HideBody | undefined {
    return this.bodies.find((b) => b.f.id === id);
  }

  /** 아직 버섯으로 나오지 않은 친구들 (왼쪽부터) */
  hidden(): HideBody[] {
    return this.bodies.filter((b) => b.at === "run" || b.at === "spot").sort((a, b) => this.home(a).x - this.home(b).x);
  }

  /** 버섯에 섰거나 뛰어가는 친구들 (버섯 차례로) */
  out(): HideBody[] {
    return this.bodies.filter((b) => b.at === "air" || b.at === "cap").sort((a, b) => a.cap - b.cap);
  }

  /** 버섯으로 폴짝 뛰어나온다 */
  come(id: string, cap: number, flip = false) {
    const b = this.body(id);
    if (!b || !this.layout || b.at === "air" || b.at === "cap") return;
    if (b.at === "run" && b.delay > 0) this.place(b);
    this.launch(b, "air", 0, HOP_S, 0.85);
    b.cap = cap;
    b.flip = flip && !this.still;
    this.rustle(b.f.spot, 0.7);
  }

  /** 숨은 채로 잠깐 다른 모습을 보인다: up 이면 벌떡, 아니면 눈까지 빼꼼 */
  peek(ids: string[], secs: number, up = false) {
    ids.forEach((id, i) => {
      const b = this.body(id);
      if (!b || b.at !== "spot") return;
      b.sinkTo = up ? STAND_UP : DEPTH.peek - 0.05;
      b.hold = secs + i * 0.08;
      this.rustle(b.f.spot, 0.35);
    });
  }

  /** 이제부터 이 모습으로 숨어 있는다 (틀리게 부른 다음에는 모두 빼꼼 내다본다) */
  settle(pose: HidePose) {
    this.pose = pose;
    this.booed = 2;
  }

  /** 제자리에서 폴짝 (여럿이면 차례로) */
  hop(ids: string[], power = 4.4, gap = 0.09, flip = false) {
    if (this.still) return;
    ids.forEach((id, i) => {
      const b = this.body(id);
      if (!b || b.lift > 0 || (b.at !== "spot" && b.at !== "cap")) return;
      b.hopIn = i * gap;
      b.hopV = power;
      b.flip = flip;
    });
  }

  dance(kind: HideDance) {
    this.dancing = { kind, t: 0, n: 0 };
  }

  /** 덤불이 부스럭 (바구니가 있는 판은 바구니가 들썩) */
  rustle(spot: number, power = 1) {
    const c = this.covers[this.den ? 0 : spot];
    if (!c) return;
    c.rv += (Math.random() < 0.5 ? -1 : 1) * 2.6 * power * (this.still ? 0.4 : 1);
    c.qv += 2.4 * power * (this.still ? 0.4 : 1);
  }

  /** 버섯이 꾹 눌린다 (tilt 를 주면 기우뚱거린다) */
  press(cap: number, power = 1, tilt = 0) {
    const c = this.caps[cap];
    if (!c) return;
    const k = this.still ? 0.4 : 1;
    c.qv += 5 * power * k;
    c.rv += tilt * k;
  }

  /** 그 친구의 머리 위 (말풍선 자리) */
  crown(id: string): { x: number; y: number } | null {
    const b = this.body(id);
    const l = this.layout;
    if (!b || !l) return null;
    // 벌떡 일어선 높이로 잡는다 (말풍선이 뜰 때는 아직 일어서는 중이다)
    const y = b.at === "spot" ? this.home(b).y + STAND_UP * l.s : b.y - b.lift;
    return { x: b.x, y: y - l.s * b.k };
  }

  /* ----- 자리 ----- */

  private home(b: HideBody): HideSpot {
    const l = this.layout;
    return l?.spots[b.f.spot] ?? { x: 0, y: 0, tier: 1 };
  }

  /** 버섯 위에 선 친구의 발 자리 (버섯이 눌리거나 기울면 같이 움직인다) */
  capAt(i: number): { x: number; y: number; r: number } {
    const l = this.layout;
    const c = l?.caps[i];
    if (!l || !c) return { x: 0, y: 0, r: 0 };
    const v = this.caps[i];
    const tall = l.cap * (CAP_TALL - CAP_FEET) * (1 - (v?.q ?? 0));
    const r = v?.r ?? 0;
    return { x: c.x + Math.sin(r) * tall, y: c.foot - Math.cos(r) * tall, r };
  }

  /** 겹쳐 그리는 차례 */
  depth(b: HideBody): number {
    const l = this.layout;
    if (!l) return 0;
    const home = 10 + this.home(b).tier * 4;
    switch (b.at) {
      case "run":
        // 바구니 앞으로 뛰어와서, 높이 뛰어오른 다음 바구니 뒤로 들어간다
        return this.den && b.t < 0.76 ? 18 : home;
      case "air":
        return b.t < 0.3 && b.y0 >= this.home(b).y - 1 ? home : 40;
      case "cap":
        return l.caps[b.cap]?.back ? 27 : 31;
      case "leave":
        return 40;
      default:
        return home;
    }
  }

  /** 땅 아래로 내려간 만큼 (친구 키에 대한 비율). 덤불 밑으로 몸이 삐져나오지 않게 잘라 낸다 */
  buried(b: HideBody): number {
    const l = this.layout;
    if (!l || b.at === "cap" || b.at === "leave" || b.at === "off") return 0;
    if (b.at === "air" && b.t > 0.45) return 0;
    return clamp((b.y - b.lift - this.home(b).y) / (l.s * b.k), 0, 1);
  }

  private launch(b: HideBody, at: "air" | "leave", delay: number, dur: number, arc: number) {
    const l = this.layout;
    if (!l) return;
    b.y0 = b.y - b.lift;
    b.x0 = b.x;
    b.k0 = b.k;
    b.at = at;
    b.t = 0;
    b.delay = delay;
    b.dur = this.still ? dur * 0.7 : dur;
    b.arc = l.s * (this.still ? 0.25 : arc);
    b.lift = 0;
    b.vy = 0;
    b.hopIn = -1;
    b.hold = 0;
    b.r = 0;
    b.spin = 0;
  }

  /** 아직 화면 밖에 있는 친구를 숨은 자리에 놓는다 (숨기도 전에 숫자를 눌렀을 때) */
  private place(b: HideBody) {
    const p = this.home(b);
    b.at = "spot";
    b.x = p.x;
    b.sink = b.sinkTo = DEPTH.gone;
    b.y = p.y + b.sink * (this.layout?.s ?? 0);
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
    [...this.covers, ...this.caps, this.house].forEach((v) => this.moveThing(v, dt));
    this.bodies.forEach((b) => this.moveBody(b, dt, l));
    if (this.hiding && this.bodies.every((b) => b.at !== "run")) {
      this.hiding = false;
      this.on.hid();
    }
    if (!this.hiding && this.pop && this.booed < 2) this.booStep(dt);
    else if (!this.hiding && !this.still) this.fidgetStep(dt);
    if (this.dancing) this.danceStep(dt);
  }

  /** 다 숨고 잠깐 뒤에 다 같이 까꿍! 하고 다시 숨는다 */
  private booStep(dt: number) {
    this.calm += dt;
    const ids = this.bodies.filter((b) => b.at === "spot").map((b) => b.f.id);
    if (this.booed === 0 && this.calm > 0.42) {
      if (this.calm < BOO_WAIT_S && this.on.wait()) {
        if (!this.still) this.fidgetStep(dt * 2.5);
        return;
      }
      this.booed = 1;
      this.calm = 0;
      this.peek(ids, POP_S);
      this.on.boo(true);
    } else if (this.booed === 1 && this.calm > POP_S) {
      this.booed = 2;
      this.on.boo(false);
    }
  }

  /** 숨은 친구들은 가만히 있지 못한다: 하나씩 살짝 들썩여서 덤불이 부스럭거린다 (세는 데 방해되지 않게 숨지는 않는다) */
  private fidgetStep(dt: number) {
    this.fidget -= dt;
    if (this.fidget > 0) return;
    this.fidget = FIDGET_S * (0.7 + Math.random() * 0.6);
    const calm = this.bodies.filter((b) => b.at === "spot" && b.hold <= 0 && b.lift === 0);
    if (calm.length === 0) return;
    const b = calm[Math.floor(Math.random() * calm.length)];
    this.rustle(b.f.spot, 0.4);
    if (!this.den) this.hop([b.f.id], 2);
  }

  private danceStep(dt: number) {
    const d = this.dancing;
    if (!d) return;
    d.t += dt;
    const on = this.out();
    const n = on.length;
    if (n === 0) return;
    const gap = d.kind === "jump" ? 0.5 : clamp(0.85 / n, 0.17, 0.34);
    // 물결은 한 바퀴 돌고 한 박자 쉰다
    const at = d.kind === "jump" ? d.n * gap : d.n * gap + Math.floor(d.n / n) * 0.22;
    if (d.t < at || at > 2.35) return;
    const k = d.n;
    d.n += 1;
    if (d.kind === "jump") {
      this.hop(on.map((b) => b.f.id), 5.4, 0);
      this.on.beat(k % 2 ? 2 : 0);
      return;
    }
    const b = on[k % n];
    this.hop([b.f.id], d.kind === "flip" ? 7 : 6, 0, d.kind === "flip");
    this.on.beat(b.cap);
  }

  private moveThing(v: HideThing, dt: number) {
    if (v.delay > 0) {
      v.delay -= dt;
      return;
    }
    v.qv += (-300 * v.q - 13 * v.qv) * dt;
    v.q += v.qv * dt;
    v.rv += (-210 * v.r - 7 * v.rv) * dt;
    v.r += v.rv * dt;
    // 쑥 자랄 때는 조금 넘쳤다가 돌아오고, 들어갈 때는 곧장 들어간다
    if (v.showTo > 0 && !this.still) {
      v.showV += (260 * (v.showTo - v.show) - 19 * v.showV) * dt;
      v.show += v.showV * dt;
    } else {
      v.showV = 0;
      v.show += (v.showTo - v.show) * (1 - Math.exp(-dt * 16));
    }
  }

  private moveBody(b: HideBody, dt: number, l: HideLayout) {
    b.qv += (-260 * b.q - 15 * b.qv) * dt;
    b.q += b.qv * dt;
    switch (b.at) {
      case "run":
        this.runStep(b, dt, l);
        return;
      case "spot": {
        const p = this.home(b);
        // 잠깐 내다봤으면 다시 숨는다
        if (b.hold > 0) {
          b.hold -= dt;
          if (b.hold <= 0) b.sinkTo = this.rest(b);
        } else if (b.sinkTo !== this.rest(b)) b.sinkTo = this.rest(b);
        b.sinkV += (230 * (b.sinkTo - b.sink) - 19 * b.sinkV) * dt;
        b.sink += b.sinkV * dt;
        this.hopStep(b, dt, l);
        b.x = p.x;
        b.y = p.y + b.sink * l.s;
        b.k = 1;
        return;
      }
      case "cap": {
        this.hopStep(b, dt, l);
        const p = this.capAt(b.cap);
        b.x = p.x;
        b.y = p.y;
        b.k = l.onCap;
        if (!b.spin) b.r = p.r;
        return;
      }
      case "off":
        return;
      default:
        this.flyStep(b, dt, l);
    }
  }

  /** 지금 있어야 할 숨은 깊이 */
  private rest(b: HideBody): number {
    if (b.f.open) return 0;
    // 까꿍 하기 전에는 꼭꼭 숨어 있는다
    if (this.pop && this.booed === 0) return DEPTH.gone;
    return DEPTH[this.pose];
  }

  /** 제자리에서 폴짝 */
  private hopStep(b: HideBody, dt: number, l: HideLayout) {
    if (b.hopIn >= 0) {
      b.hopIn -= dt;
      if (b.hopIn < 0) {
        b.vy = l.s * b.hopV;
        if (b.flip) b.spin = (2 * Math.PI) / ((2 * b.hopV) / GRAVITY);
      }
    }
    if (b.vy === 0 && b.lift <= 0) return;
    b.lift += b.vy * dt;
    b.vy -= l.s * GRAVITY * dt;
    if (b.spin) b.r = Math.min(2 * Math.PI, b.r + b.spin * dt);
    if (b.lift > 0) return;
    const hit = Math.abs(b.vy) / l.s;
    b.lift = 0;
    b.vy = 0;
    if (b.spin) b.r = 0;
    b.spin = 0;
    b.qv += Math.min(5, hit / 1.6);
    if (b.at === "cap") this.press(b.cap, Math.min(1, hit / 7));
    else this.rustle(b.f.spot, 0.25);
  }

  /** 옆에서 깡충깡충 뛰어와 숨는다 */
  private runStep(b: HideBody, dt: number, l: HideLayout) {
    const p = this.home(b);
    const from = b.side < 0 ? -0.8 * l.s : l.w + 0.8 * l.s;
    const dir = -b.side;
    b.k = 1;
    if (b.delay > 0) {
      b.delay -= dt;
      b.x = from;
      b.y = p.y;
      return;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const t = b.t;
    b.x = from + (p.x - from) * t;
    if (this.den) {
      // 두 번 깡충거리다가 바구니 위로 높이 뛰어올라 쏙
      const u = clamp((t - 0.52) / 0.48, 0, 1);
      b.lift = u > 0 ? 4 * u * (1 - u) * 1.35 * l.s : Math.abs(Math.sin((t / 0.52) * 2 * Math.PI)) * 0.24 * l.s;
      b.sink = clamp((u - 0.62) / 0.38, 0, 1) * DEPTH.gone;
      b.r = dir * (u > 0 ? Math.sin(u * Math.PI) * 0.3 : 0.08);
    } else {
      b.lift = Math.abs(Math.sin(t * 3 * Math.PI)) * 0.26 * l.s;
      b.r = dir * 0.1 * (1 - t);
    }
    b.y = p.y + b.sink * l.s;
    if (t < 1) return;
    b.at = "spot";
    b.lift = 0;
    b.r = 0;
    b.sinkV = 0;
    if (this.den) {
      this.rustle(0, 1.1);
      this.on.into(b, this.bodies.filter((v) => v.at === "spot").length);
      return;
    }
    // 머리끝까지 쏙 숨었다가 뛰어온 차례대로 내다본다. 가려 줄 것이 없는 친구는 그 자리에서 눈만 가린다
    this.rustle(b.f.spot, 0.6);
    b.qv += 3;
    if (b.f.open) return;
    b.sinkTo = DEPTH.gone;
    b.hold = PEEP_S;
  }

  /** 버섯으로 뛰거나 화면 밖으로 달아난다 */
  private flyStep(b: HideBody, dt: number, l: HideLayout) {
    if (b.delay > 0) {
      b.delay -= dt;
      return;
    }
    b.t = Math.min(1, b.t + dt / b.dur);
    const t = b.t;
    if (b.at === "leave") {
      const x1 = b.side < 0 ? -l.s : l.w + l.s;
      b.x = b.x0 + (x1 - b.x0) * t;
      b.y = b.y0 - b.arc * 4 * t * (1 - t) + t * l.s * 0.5;
      b.r = b.side * 0.25 * t;
      if (t >= 1) b.at = "off";
      return;
    }
    const p = this.capAt(b.cap);
    b.x = b.x0 + (p.x - b.x0) * t;
    b.y = b.y0 + (p.y - b.y0) * t - b.arc * 4 * t * (1 - t);
    b.k = b.k0 + (l.onCap - b.k0) * t;
    b.sink = 0;
    b.r = this.still ? 0 : b.flip ? 2 * Math.PI * t * Math.sign(p.x - b.x0 || 1) : Math.sin(t * Math.PI) * 0.2 * Math.sign(p.x - b.x0);
    if (t < 1) return;
    b.at = "cap";
    b.r = 0;
    b.flip = false;
    b.qv += this.still ? 2 : 6;
    this.press(b.cap, 1.25);
    this.on.land(b, b.cap);
  }
}
