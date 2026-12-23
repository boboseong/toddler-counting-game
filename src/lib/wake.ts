/*
 * 잠꾸러기 숫자의 생김새 · 자리 잡기 · 움직임 셈 (그림은 art/wake, 놀이는 games/WakeGame).
 *
 * 숫자가 친구다. 자는 동안에는 숨만 쉬고, 이름이 불려 깨어나면 팔다리가 쏙 나와서 껑충 뛰고 제 모양대로 재주를 부린다.
 * 놀이는 "이 숫자를 깨워 줘 · 잠꼬대하게 해 줘 · 재워 줘" 만 알리고, 몸이 어디에 어떤 모습으로 있는지는
 * 여기서 한 순간씩 셈한다. 화면(DOM)은 모른다.
 *
 * 재는 단위는 숫자의 가운데 선 높이를 100 으로 본 것이고, 화면의 점(px)은 layout.u 를 곱한 것이다.
 */

/* ---------- 숫자의 생김새 ---------- */

/** 몸통 굵기 */
export const BODY = 30;
/** 숫자의 발밑 (가운데 선의 아래 끝 100 에 굵기의 절반을 더한 곳) */
export const FOOT = 100 + BODY / 2;
/** 몸의 가운데 높이 (돌 때의 가운데) */
const MIDDLE = FOOT / 2;
/** 다리 길이: 깨어나면 이만큼 일어선다 */
const LEG = 15;
/** 두 자리 수에서 두 숫자의 가운데 선 사이. 한 이불을 덮고 늘 같이 움직이는 한 친구로 보이게 바짝 붙인다 */
const DIGIT_GAP = 40;

export interface DigitShape {
  /** 가운데 선의 폭 (높이는 100) */
  w: number;
  /** 몸을 그리는 선. cap 은 따로 움직이는 윗부분 (5 의 모자 · 8 의 머리) */
  lines: string[];
  cap?: string;
  /** 반짝이는 자리 */
  shine: string[];
  /** 얼굴: 두 눈 사이의 가운데 x, y · 크기 · 두 눈 사이의 절반 */
  face: readonly [number, number, number, number];
  /** 얼굴이 cap 에 있다 (8) */
  faceUp?: boolean;
  /** 팔이 달린 곳: 왼팔 x, y · 오른팔 x, y */
  arms: readonly [number, number, number, number];
  /** 다리가 달린 곳: x 둘 */
  legs: readonly [number, number];
}

export const DIGITS: readonly DigitShape[] = [
  {
    w: 66,
    lines: ["M33 0 C54 0 66 21 66 50 C66 79 54 100 33 100 C12 100 0 79 0 50 C0 21 12 0 33 0 Z"],
    shine: ["M-5 42 C-4 24 4 7 15 -1"],
    face: [35, 0.5, 1.2, 9.6],
    arms: [0, 56, 66, 56],
    legs: [22, 44],
  },
  {
    w: 26,
    lines: ["M0 20 L26 0 V100"],
    shine: ["M-3 14 L11 3"],
    face: [25, 16, 1.1, 7.2],
    arms: [21, 58, 31, 58],
    legs: [19, 33],
  },
  {
    w: 66,
    lines: ["M3 26 C6 9 18 0 34 0 C53 0 65 12 65 29 C65 53 28 72 4 100 H67"],
    shine: ["M5 9 C11 -1 20 -7 30 -8"],
    face: [37, -0.5, 1.2, 9.6],
    arms: [34, 66, 54, 54],
    legs: [18, 52],
  },
  {
    w: 66,
    lines: ["M4 17 C10 6 20 0 33 0 C50 0 60 10 60 24 C60 38 49 47 30 47 C52 47 66 57 66 74 C66 90 51 100 33 100 C18 100 7 94 1 83"],
    shine: ["M6 4 C12 -4 21 -8 29 -8"],
    face: [36, -0.5, 1.2, 9.6],
    arms: [30, 48, 60, 54],
    legs: [23, 45],
  },
  {
    w: 84,
    lines: ["M60 100 V0 L1 71 H84"],
    shine: ["M46 2 L12 43"],
    face: [55, 10, 1.1, 8],
    arms: [20, 50, 62, 40],
    legs: [52, 68],
  },
  {
    w: 66,
    lines: ["M12 1 L8 46 C15 40 24 37 35 37 C53 37 66 50 66 69 C66 88 52 100 33 100 C18 100 8 94 1 84"],
    cap: "M12 0 H60",
    shine: ["M54 48 C61 54 64 62 64 70"],
    face: [37, 37, 1.15, 9.4],
    arms: [9, 40, 66, 66],
    legs: [22, 45],
  },
  {
    w: 66,
    lines: ["M58 5 C29 -7 0 22 0 66 C0 87 14 100 33 100 C52 100 66 86 66 68 C66 50 52 38 34 38 C17 38 3 48 0.5 64"],
    shine: ["M-5 50 C-2 30 9 10 22 2"],
    face: [43, 0, 1.2, 9.6],
    arms: [0, 62, 66, 64],
    legs: [23, 45],
  },
  {
    w: 64,
    lines: ["M0 0 H64 C50 24 34 58 27 100"],
    shine: ["M-1 -7 H20"],
    face: [38, -0.5, 1.2, 9.6],
    arms: [38, 48, 48, 44],
    legs: [20, 35],
  },
  {
    w: 66,
    lines: ["M33 47 C53 47 66 58 66 74 C66 90 51 100 33 100 C15 100 0 90 0 74 C0 58 13 47 33 47 Z"],
    cap: "M33 0 C50 0 60 10 60 24 C60 38 50 47 33 47 C16 47 6 38 6 24 C6 10 16 0 33 0 Z",
    shine: ["M-5 72 C-4 63 1 55 8 51"],
    face: [35, 0.5, 1.2, 9.6],
    faceUp: true,
    arms: [6, 58, 60, 58],
    legs: [22, 44],
  },
  {
    w: 66,
    lines: ["M66 33 C66 14 51 0 33 0 C14 0 0 14 0 32 C0 50 14 62 32 62 C49 62 64 52 66 34 C66 80 38 105 8 96"],
    shine: ["M-5 30 C-4 14 5 -1 17 -6"],
    face: [35, 0.5, 1.2, 9.6],
    arms: [3, 46, 65, 50],
    legs: [13, 35],
  },
];

export const digitsOf = (n: number): number[] => String(n).split("").map(Number);

/** 숫자마다 가운데 선의 왼쪽 끝 x (첫 숫자가 0) 와 전체 폭 */
export function numeralSpan(n: number): { at: number[]; w: number } {
  let x = 0;
  const at = digitsOf(n).map((d) => {
    const left = x;
    x += DIGITS[d].w + DIGIT_GAP;
    return left;
  });
  return { at, w: x - DIGIT_GAP };
}

/* ---------- 자리 잡기 ---------- */

/** 자는 곳: 농장 하늘의 구름 · 꽃밭의 꽃 · 숲의 새 둥지 · 눈 나라의 얼음 구름 */
export type WakePlace = "farm" | "garden" | "forest" | "winter";
export const WAKE_PLACES: readonly WakePlace[] = ["farm", "garden", "forest", "winter"];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 침대가 숫자보다 양옆으로 넓은 만큼 · 발밑으로 두꺼운 만큼 */
export const BED_SIDE = 20;
const BED_DEEP = 34;
/** 머리 위에 비워 두는 자리 (Zzz 와 껑충 뛰는 만큼) */
const HEAD_ROOM = 30;
/** 나란히 자는 숫자 사이: 2 와 3 이 23 으로 읽히지 않게 두 자리 수의 숫자 사이보다 훨씬 넓게 띄운다 */
const APART = 52;
/** 이보다 크면 화면을 꽉 채워서 도리어 답답하다 */
const U_MAX = 3.2;

export interface WakeSpot {
  /** 발밑의 가운데 (px) */
  x: number;
  y: number;
  /** 숫자의 바깥 폭 (단위) */
  w: number;
  /** 날아오를 수 있는 높이 (단추 줄 뒤까지) · 얼굴이 단추 줄에 가리지 않고 뛰어오를 수 있는 높이 (단위) */
  room: number;
  clear: number;
  /** 누르는 자리 (px) */
  cell: { x: number; y: number; w: number; h: number };
  /** 뒷줄이 0 */
  row: number;
}

export interface WakeLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 한 단위가 몇 px 인지 */
  u: number;
  spots: WakeSpot[];
  /** 병아리: 발밑의 가운데와 크기 */
  chick: { x: number; y: number; s: number };
  /** 말풍선이 들어갈 자리 (꼬리는 병아리 쪽) */
  bubble: { x: number; y: number; w: number; h: number; tail: "left" | "bottom" };
  /** 땅이 시작되는 높이 */
  ground: number;
  /** 병아리 위의 빈 하늘: 달이 지고 해가 뜨는 곳의 가운데 x · 달의 높이 · 다 뜬 해의 높이 · 해의 반지름 */
  sky: { x: number; moon: number; sun: number; r: number };
}

/**
 * 화면(폭 w · 높이 h)에 자는 숫자들을 되도록 크게 놓는다. 숫자는 모두 같은 크기다.
 * 세로 화면은 아래 언덕에 병아리, 그 위에 숫자들을 두세 줄로 (한 줄에 하나면 오른쪽 · 왼쪽으로 엇갈린다).
 * 가로 화면은 왼쪽 언덕에 병아리, 오른쪽에 한 줄. 어느 쪽이든 병아리 바로 위의 하늘은 비워서 해가 뜨는 자리로 쓴다.
 * over 는 이 칸의 위로 더 뛰어오를 수 있는 높이 (단추 줄의 뒤)
 */
export function wakeLayout(w: number, h: number, nums: number[], over = 0): WakeLayout {
  const wide = w > h * 1.12;
  const side = wide ? clamp(w * 0.21, 132, 300) : 0;
  const foot = wide ? clamp(h * 0.09, 20, 70) : clamp(h * 0.2, 96, 250);
  const zone = { x: side + 6, y: 4, w: w - side - 12, h: h - foot - 4 };
  const outer = nums.map((n) => numeralSpan(n).w + BODY);
  const all = nums.map((_, i) => i);
  const plans = nums.length > 2 ? [[all], [all.slice(0, 2), all.slice(2)], all.map((i) => [i])] : [[all], all.map((i) => [i])];
  const rowW = (r: number[]) => r.reduce((sum, i) => sum + outer[i], 0) + (r.length - 1) * APART + BED_SIDE * 2;
  const tall = FOOT + BODY / 2 + BED_DEEP + HEAD_ROOM;
  const fit = (rows: number[][]) => Math.min(...rows.map((r) => zone.w / rowW(r)), zone.h / (rows.length * tall), U_MAX);
  // 줄을 늘리는 것은 숫자가 눈에 띄게 커질 때만. 세로 화면에 둘이면 크기가 같아도 위아래로 엇갈려 놓는다
  const rows = plans.reduce((a, b) => (fit(b) > fit(a) * (!wide && nums.length === 2 ? 0.94 : 1.1) ? b : a));
  const u = fit(rows);
  const spots: WakeSpot[] = [];
  const spare = zone.h - rows.length * tall * u;
  const step = spare / (rows.length + 0.6);
  rows.forEach((r, ri) => {
    const used = r.reduce((sum, i) => sum + outer[i], 0) * u;
    const gap = r.length > 1 ? clamp((zone.w - used - BED_SIDE * 2 * u) / r.length, APART * u, APART * 2.4 * u) : 0;
    const free = zone.w - used - gap * (r.length - 1) - BED_SIDE * 2 * u;
    // 한 줄에 하나면 엇갈려 놓는다. 마지막 줄은 늘 오른쪽이라 병아리 위의 하늘이 비어 있다
    const lean = wide || r.length > 1 ? 0.5 : (rows.length - 1 - ri) % 2 ? 0.16 : 0.84;
    let x = zone.x + BED_SIDE * u + free * lean;
    const base = zone.y + step * (ri + 0.8) + (ri + 1) * tall * u - BED_DEEP * u;
    r.forEach((i, k) => {
      const ow = outer[i] * u;
      const cx = x + ow / 2;
      // 자로 잰 듯 나란하지 않게 조금씩 높낮이를 둔다
      const lift = r.length > 1 ? (k % 2 ? -1 : 1) * Math.min(7 * u, Math.max(step, 0) * 0.3 + 3 * u) : 0;
      const y = base + lift;
      const top = y - tall * u + BED_DEEP * u;
      const cw = Math.min(ow + (gap || APART * u) * 0.92, zone.w);
      const cx0 = clamp(cx - cw / 2, 0, w - cw);
      // 머리 위로 이 칸의 끝까지 남은 높이
      const head = y / u - FOOT - BODY / 2;
      // 1 · 4 · 5 는 얼굴이 조금 아래에 있어서 그만큼 더 높이 뛸 수 있다
      const brow = Math.min(...digitsOf(nums[i]).map((d) => DIGITS[d].face[1]));
      spots[i] = {
        x: cx,
        y,
        w: outer[i],
        room: Math.max(26, head + (over - 4) / u),
        clear: Math.max(14, head - 22 + brow * 1.1),
        cell: { x: cx0, y: Math.max(0, top - step * 0.3), w: cw, h: (tall + 4) * u + step * 0.3 },
        row: ri,
      };
      x += ow + gap;
    });
  });
  const s = wide ? clamp(Math.min(side * 0.62, h * 0.32), 74, 170) : clamp(foot * 0.74, 72, 170);
  const chick = wide ? { x: side * 0.5, y: h - foot * 0.55, s } : { x: Math.max(s * 0.72, w * 0.17), y: h - foot * 0.14, s };
  const bubble = wide
    ? { x: 8, y: Math.max(4, chick.y - s * 2.02), w: side - 8, h: s * 0.92, tail: "bottom" as const }
    : { x: chick.x + s * 0.62, y: chick.y - s * 1.02, w: Math.min(w - chick.x - s * 0.62 - 10, s * 2.7), h: s * 0.86, tail: "left" as const };
  const last = rows[rows.length - 1];
  const low = spots[last[0]];
  const open = low.x - (low.w / 2 + BED_SIDE) * u;
  const sky = wide
    ? { x: side * 0.5, moon: Math.max(26, h * 0.11), sun: bubble.y + bubble.h * 0.4, r: clamp(Math.min(side * 0.27, h * 0.15), 28, 84) }
    : last.length === 1
      ? { x: open * 0.52, moon: low.y - 86 * u, sun: low.y - 60 * u, r: clamp(Math.min(open * 0.34, 46 * u), 26, 100) }
      : { x: w * 0.5, moon: Math.max(26, h * 0.06), sun: Math.max(40, step * 0.6), r: clamp(step * 0.5, 30, 80) };
  return { w, h, wide, u, spots, chick, bubble, ground: wide ? h - foot * 1.15 : h - foot * 0.62, sky };
}

/* ---------- 움직임 ---------- */

/** 깨어나는 시간 · 재주 부리는 시간 · 하품하고 잠드는 시간 · 잠꼬대하는 시간 (초) */
const WAKE_S = 0.86;
const TRICK_S = 1.75;
const YAWN_S = 1.5;
const MUMBLE_S = 1.05;
/** 다 같이 체조하는 박자 */
const BEAT_S = 0.46;

/**
 * sleep 쿨쿨 · deep 잠꼬대하고 더 깊이 잠듦 · stir 부른 숫자가 꿈틀거림 (깨워 달라고) · mumble 잠꼬대 ·
 * wake 벌떡 일어남 · trick 재주 · up 깨어 있음 · party 다 같이 체조 · yawn 하품하고 잠듦
 */
export type WakeAt = "sleep" | "deep" | "stir" | "mumble" | "wake" | "trick" | "up" | "party" | "yawn";

export type WakeFace = "sleep" | "peek" | "mumble" | "wow" | "glad" | "up" | "sing" | "dizzy" | "yawn";

/** 숫자 하나의 모습 (몸의 가운데를 축으로 돈다. 위가 음수) */
export interface PartPose {
  x: number;
  y: number;
  r: number;
  sx: number;
  sy: number;
  /** 팔 (0 은 아래로, 바깥으로 들수록 커진다. 180 이면 만세) · 다리 (앞뒤로 흔들리는 각도) */
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  /** 팔다리가 나온 정도 (0~1) */
  limb: number;
  /** 따로 움직이는 윗부분 (5 의 모자 · 8 의 머리) */
  capX: number;
  capY: number;
  capR: number;
}

export interface WakeBody {
  id: string;
  n: number;
  at: WakeAt;
  /** 이 모습으로 있은 시간 */
  t: number;
  face: WakeFace;
  /** 발밑을 축으로 하는 온몸의 기울기 */
  lean: number;
  /** 콕 누르면 말랑하게 눌렸다가 돌아온다 */
  q: number;
  qv: number;
  parts: PartPose[];
  /** 날아오를 수 있는 높이 · 얼굴이 가리지 않고 뛰어오를 수 있는 높이 */
  room: number;
  clear: number;
  /** 화면 안쪽이 어느 쪽인지 (1 이면 오른쪽) */
  side: 1 | -1;
  /** 친구마다 숨 쉬는 때가 다르게 */
  seed: number;
  /** 바뀌기 전의 모습 (스르르 이어지게) */
  from: { lean: number; parts: PartPose[] };
}

const REST: PartPose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, armL: 26, armR: 26, legL: 0, legR: 0, limb: 0, capX: 0, capY: 0, capR: 0 };
const KEYS = Object.keys(REST) as (keyof PartPose)[];

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const wave = (t: number, period: number) => Math.sin((t / period) * TAU);
/** a 부터 b 까지 0 에서 1 로 (부드럽게) */
const ramp = (t: number, a: number, b: number) => {
  const s = clamp((t - a) / (b - a), 0, 1);
  return s * s * (3 - 2 * s);
};
/** a 부터 b 까지 올라갔다 내려온다 (공을 던진 것처럼) */
const hump = (t: number, a: number, b: number) => {
  const s = clamp((t - a) / (b - a), 0, 1);
  return 4 * s * (1 - s);
};
const soften = (s: number) => s * s * (3 - 2 * s);

/** 발밑을 축으로 기울인다 (돌리는 축은 몸 가운데라서 그만큼 옮겨 준다) */
function tilt(p: PartPose, deg: number) {
  const a = deg * RAD;
  p.r += deg;
  p.x += Math.sin(a) * MIDDLE;
  p.y += (1 - Math.cos(a)) * MIDDLE;
}

/** 두 팔을 흔든다 */
function arms(p: PartPose, l: number, r = l) {
  p.armL = l;
  p.armR = r;
}

/* ---- 재주: 숫자마다 제 모양을 닮은 것 ---- */

/** p 는 두 다리로 선 모습에서 시작한다 (t 는 재주를 시작한 때부터의 시간) */
type Trick = (p: PartPose, t: number, b: WakeBody) => void;

/** 1: 로켓처럼 슝 솟았다가 내려온다 */
const rocket: Trick = (p, t, { room }) => {
  const high = Math.min(room, 96);
  const up = ramp(t, 0.16, 0.62) - ramp(t, 0.86, 1.36);
  p.y -= high * up;
  p.r += wave(t, 0.09) * 1.6 * up;
  const crouch = hump(t, 0, 0.2);
  const land = hump(t, 1.32, 1.6);
  p.sy *= 1 - 0.16 * crouch + 0.07 * up - 0.17 * land;
  p.sx *= 1 + 0.12 * crouch - 0.05 * up + 0.13 * land;
  arms(p, 14 + 130 * ramp(t, 1.3, 1.5));
};

/** 2: 오리처럼 뒤뚱뒤뚱 */
const duck: Trick = (p, t) => {
  tilt(p, wave(t, 0.5) * 9);
  p.x += wave(t, TRICK_S) * 15;
  p.y -= Math.abs(wave(t, 0.5)) * 5;
  arms(p, 58 + wave(t, 0.25) * 26);
  p.legL = wave(t, 0.5) * 24;
  p.legR = -p.legL;
};

/** 3: 볼록볼록한 엉덩이를 씰룩씰룩 */
const wiggle: Trick = (p, t) => {
  const w = wave(t, 0.38) * (1 - ramp(t, 1.5, TRICK_S));
  tilt(p, w * 8);
  p.x += w * 9;
  p.sx *= 1 + 0.06 * Math.abs(w);
  p.sy *= 1 - 0.07 * Math.abs(w);
  arms(p, 66);
};

/** 4: 돛단배처럼 물결을 탄다 */
const boat: Trick = (p, t) => {
  tilt(p, wave(t, 0.88) * 8);
  p.x += wave(t, TRICK_S) * 16;
  p.y -= 5 + wave(t + 0.2, 0.58) * 4;
  arms(p, 40);
};

/** 5: 모자를 벗어 꾸벅 인사한다 */
const hat: Trick = (p, t) => {
  const bow = hump(t, 0.1, 0.78) + hump(t, 0.86, 1.56);
  tilt(p, bow * 7);
  p.capY = -bow * 34;
  p.capX = bow * 26;
  p.capR = bow * 32;
  arms(p, 30, 30 + bow * 122);
  p.sy *= 1 - 0.04 * bow;
};

/** 6: 숨을 들이마셨다가 비눗방울을 후우 분다 */
const blow: Trick = (p, t) => {
  const breath = ramp(t, 0, 0.34) - ramp(t, 0.36, 0.6);
  const puff = ramp(t, 0.36, 0.5) - ramp(t, 1.4, 1.65);
  p.sx *= 1 + 0.13 * breath - 0.03 * puff;
  p.sy *= 1 + 0.06 * breath - 0.03 * puff;
  tilt(p, -7 * breath + (6 + wave(t, 0.12) * 0.8) * puff);
  arms(p, 40 + 70 * puff);
};

/** 7: 부메랑처럼 휘리릭 날아갔다 돌아온다 */
const boomerang: Trick = (p, t, { room, side }) => {
  const s = clamp((t - 0.12) / 1.12, 0, 1);
  const a = soften(s) * TAU;
  p.r += (a / TAU) * 720 * side;
  p.x += (1 - Math.cos(a)) * 44 * side;
  p.y -= (1 - Math.cos(a)) * Math.min(36, (room - LEG) * 0.5) + Math.sin(a) * 14;
  const far = hump(s, 0, 1);
  p.sx *= 1 - 0.24 * far;
  p.sy *= 1 - 0.24 * far;
  p.limb *= 1 - ramp(t, 0.02, 0.14) + ramp(t, 1.2, 1.32);
  // 돌아오면 어질어질
  if (t > 1.24) tilt(p, wave(t - 1.24, 0.3) * 8 * (1 - ramp(t, 1.3, TRICK_S)));
};

/** 8: 눈사람처럼 머리가 통통 튀어 올랐다가 제자리에 얹힌다 */
const snowman: Trick = (p, t, { clear }) => {
  const a = hump(t, 0.16, 0.72);
  const b = hump(t, 0.82, 1.28);
  p.capY = -a * Math.min(44, clear + 16) - b * 22;
  p.capR = ramp(t, 0.16, 0.72) * 360;
  const land = hump(t, 0.7, 0.86) + hump(t, 1.26, 1.42) * 0.7;
  const load = hump(t, 0, 0.18);
  p.sy *= 1 - 0.13 * land - 0.1 * load;
  p.sx *= 1 + 0.12 * land + 0.08 * load;
  arms(p, 40 + 110 * Math.max(a, b));
};

/** 9: 풍선처럼 두둥실 떠올랐다가 내려온다 */
const balloon: Trick = (p, t, { clear }) => {
  const up = ramp(t, 0.08, 0.9) - ramp(t, 1.0, 1.62);
  p.y -= Math.min(clear + 8, 74) * up;
  p.r += wave(t, 1.1) * 7 * up;
  p.x += wave(t, 1.5) * 9 * up;
  const big = 1 + 0.1 * ramp(t, 0, 0.3) - 0.1 * ramp(t, 1.3, 1.6);
  p.sx *= big;
  p.sy *= big;
  arms(p, 50 + 60 * up);
  p.legL = wave(t, 0.4) * 20 * up;
  p.legR = -p.legL;
};

/** 10 의 1: 0 을 공처럼 뻥 찬다 */
const kicker: Trick = (p, t) => {
  const back = ramp(t, 0, 0.26) - ramp(t, 0.27, 0.36);
  const hit = ramp(t, 0.27, 0.38) - ramp(t, 0.5, 0.8);
  tilt(p, back * -15 + hit * 13);
  p.legR = back * 40 - hit * 82;
  const joy = hump(t, 1.0, 1.32) + hump(t, 1.34, 1.66);
  p.y -= joy * 14;
  arms(p, 30 + 40 * back + 125 * ramp(t, 0.95, 1.1));
};
const ball: Trick = (p, t, { room }) => {
  const s = clamp((t - 0.33) / 0.82, 0, 1);
  p.r += s * 720;
  p.x += Math.sin(s * Math.PI) * 30;
  p.y -= hump(s, 0, 1) * Math.min(room - 5, 92) + hump(t, 1.15, 1.45) * 14;
  const land = hump(t, 1.12, 1.26);
  p.sy *= 1 - 0.13 * land;
  p.sx *= 1 + 0.1 * land;
  p.limb *= 1 - ramp(t, 0.24, 0.34) + ramp(t, 1.2, 1.36);
};

/** 20 의 0: 오리가 낳은 알처럼 뒤뚱거리며 따라간다 */
const egg: Trick = (p, t) => {
  tilt(p, wave(t - 0.12, 0.5) * 13);
  p.x += wave(t - 0.16, TRICK_S) * 13;
  p.y -= hump(t, 0.06, 0.36) * 16;
  p.limb *= 1 - ramp(t, 0, 0.12) + ramp(t, 1.5, 1.7);
};

/** 11: 두 다리처럼 척척 걷다가 짝! 하고 손뼉을 친다 */
const march =
  (i: number): Trick =>
  (p, t) => {
    const w = wave(t + (i ? 0.26 : 0), 0.52);
    const walk = 1 - ramp(t, 1.04, 1.12);
    p.y -= Math.max(0, w) * 17 * walk;
    p.legL = w * 24 * walk;
    p.legR = -w * 24 * walk;
    const clap = hump(t, 1.12, 1.4) + hump(t, 1.4, 1.68);
    tilt(p, clap * (i ? -7 : 7));
    arms(p, 40 + 90 * clap);
  };

/** 12~19 의 1: 옆에서 껑충껑충 응원한다 */
const cheer: Trick = (p, t) => {
  p.y -= Math.abs(wave(t, 0.76)) * 13;
  tilt(p, wave(t, 0.76) * 4);
  arms(p, 150 + wave(t, 0.26) * 14);
};

const TRICKS: readonly Trick[] = [ball, rocket, duck, wiggle, boat, hat, blow, boomerang, snowman, balloon];

function trickOf(n: number, i: number): Trick {
  const ds = digitsOf(n);
  if (ds.length === 1) return TRICKS[ds[0]];
  if (n === 10) return i ? ball : kicker;
  if (n === 11) return march(i);
  if (n === 20) return i ? egg : duck;
  return i ? TRICKS[ds[1]] : cheer;
}

/** 재주에 곁들이는 그림이 붙는 자리 (두 자리 수는 일의 자리. 10 은 차는 1) */
export const trickPart = (n: number) => (n > 9 && n !== 10 && n !== 20 ? 1 : 0);

/* ---- 모습마다의 몸짓 ---- */

const BLEND_S: Record<WakeAt, number> = { sleep: 0.5, deep: 0.35, stir: 0.25, mumble: 0.12, wake: 0.05, trick: 0.1, up: 0.2, party: 0.14, yawn: 0.2 };

function act(b: WakeBody, parts: PartPose[]): number {
  const { t, seed } = b;
  let lean = 0;
  parts.forEach((p, i) => {
    Object.assign(p, REST);
    switch (b.at) {
      case "sleep":
      case "deep": {
        // 고개가 천천히 넘어가다가 화들짝 바로 앉는다
        const nod = (t + seed * 3.4) % 3.4;
        const droop = nod < 2.9 ? soften(nod / 2.9) : 1 - soften((nod - 2.9) / 0.18 > 1 ? 1 : (nod - 2.9) / 0.18);
        lean = (seed > 0.5 ? 1 : -1) * droop * (b.at === "deep" ? 4 : 7);
        const breath = wave(t + seed * 2.6 + i * 0.12, 2.6);
        p.sy = 1 + 0.024 * breath - (b.at === "deep" ? 0.05 : 0);
        p.sx = 1 - 0.014 * breath + (b.at === "deep" ? 0.03 : 0);
        break;
      }
      case "stir": {
        // 꿈틀꿈틀: 잠깐 쉬었다가 또
        const s = t % 1.25;
        const on = s < 0.72 ? 1 - s / 0.72 : 0;
        lean = Math.sin(s * 26) * 6.5 * on;
        p.y = -hump(s, 0, 0.26) * 7;
        p.sy = 1 + 0.03 * on;
        break;
      }
      case "mumble": {
        const sit = ramp(t, 0, 0.16) - ramp(t, 0.62, MUMBLE_S);
        lean = wave(t, 0.62) * 7 * sit;
        p.sy = 1 + 0.07 * sit - 0.05 * ramp(t, 0.7, MUMBLE_S);
        p.sx = 1 - 0.04 * sit + 0.03 * ramp(t, 0.7, MUMBLE_S);
        break;
      }
      case "wake": {
        const crouch = hump(t, 0, 0.17);
        const jump = hump(t, 0.13, 0.62);
        const land = hump(t, 0.6, 0.84);
        p.limb = clamp(ramp(t, 0.1, 0.26) * 1.25 - ramp(t, 0.26, 0.36) * 0.25, 0, 1.25);
        p.y = -LEG * Math.min(1, p.limb) - jump * Math.min(46, b.clear);
        p.sy = 1 - 0.24 * crouch + 0.13 * jump - 0.14 * land;
        p.sx = 1 + 0.18 * crouch - 0.08 * jump + 0.11 * land;
        arms(p, 26 + 136 * (ramp(t, 0.12, 0.3) - ramp(t, 0.66, 0.86) * 0.5));
        p.legL = -18 * jump;
        p.legR = 18 * jump;
        break;
      }
      case "trick":
        p.limb = 1;
        p.y = -LEG;
        trickOf(b.n, i)(p, t, b);
        break;
      case "up": {
        p.limb = 1;
        const s = (t + seed * 1.8) % 1.8;
        p.y = -LEG - hump(s, 0, 0.34) * 6;
        p.sy = 1 - 0.05 * hump(s, 0.32, 0.5);
        lean = wave(t + seed * 2, 3.6) * 2.4;
        arms(p, 34 + 14 * wave(t + seed, 0.9));
        break;
      }
      case "party": {
        p.limb = 1;
        const beat = t / BEAT_S;
        const s = beat % 1;
        const even = Math.floor(beat) % 2 === 0;
        const jump = hump(s, 0, 0.82);
        p.y = -LEG - jump * 17;
        p.sy = 1 + 0.05 * jump - 0.09 * hump(s, 0.8, 1);
        p.sx = 1 - 0.03 * jump + 0.07 * hump(s, 0.8, 1);
        lean = (even ? 1 : -1) * 7 * soften(Math.min(1, s * 2.4)) * (1 - ramp(s, 0.8, 1) * 0.5);
        arms(p, even ? 158 : 62, even ? 62 : 158);
        p.legL = even ? -20 * jump : 0;
        p.legR = even ? 0 : 20 * jump;
        break;
      }
      case "yawn": {
        const stretch = ramp(t, 0.05, 0.4) - ramp(t, 0.66, 0.92);
        p.limb = 1 - ramp(t, 0.9, 1.12);
        p.y = -LEG * p.limb;
        p.sy = 1 + 0.12 * stretch - 0.1 * hump(t, 1.04, 1.3);
        p.sx = 1 - 0.05 * stretch + 0.08 * hump(t, 1.04, 1.3);
        arms(p, 26 + 130 * stretch);
        lean = wave(t, 0.8) * 2 * stretch;
        break;
      }
    }
  });
  return lean;
}

function faceOf(b: WakeBody): WakeFace {
  const { at, t, n } = b;
  switch (at) {
    case "sleep":
    case "deep":
      return "sleep";
    case "stir":
      return "peek";
    case "mumble":
      return t < 0.72 ? "mumble" : "sleep";
    case "wake":
      return t < 0.42 ? "wow" : "glad";
    case "trick": {
      const d = n % 10;
      if (d === 7 && n !== 17) return t > 1.2 ? "dizzy" : "wow";
      if (n === 2 || n === 12 || n === 20 || n === 6 || n === 16) return "sing";
      return t < 1.3 ? "glad" : "up";
    }
    case "up":
      return "up";
    case "party":
      return Math.floor(t / BEAT_S) % 2 ? "glad" : "sing";
    case "yawn":
      return t < 0.86 ? "yawn" : "sleep";
  }
}

const copy = (p: PartPose): PartPose => ({ ...p });

/** 숫자 친구들의 몸을 한 순간씩 셈한다 */
export class WakeRoom {
  bodies: WakeBody[] = [];
  /** 동작 줄이기: 뛰고 도는 폭을 확 줄인다 */
  still = false;
  /** 재주를 시작할 때 (놀이가 소리를 낸다) */
  onTrick: ((b: WakeBody) => void) | null = null;
  private scratch: PartPose[] = [copy(REST), copy(REST)];

  /** 새 판의 친구들 (awake 는 깨어 있는 채로 들어온다) */
  fill(list: { id: string; n: number; awake?: boolean }[]) {
    this.bodies = list.map(({ id, n, awake }) => {
      const parts = digitsOf(n).map(() => copy(REST));
      const body: WakeBody = {
        id,
        n,
        at: awake ? "up" : "sleep",
        t: 0,
        face: awake ? "up" : "sleep",
        lean: 0,
        q: 0,
        qv: 0,
        parts,
        room: 40,
        clear: 40,
        side: 1,
        seed: Math.random(),
        from: { lean: 0, parts },
      };
      // 처음부터 제 모습으로 (팔다리가 돋는 모습이 보이지 않게)
      body.lean = act(body, body.parts);
      body.from = { lean: body.lean, parts: body.parts.map(copy) };
      return body;
    });
  }

  /** 자리가 정해지면 머리 위로 얼마나 뛸 수 있는지, 어느 쪽이 화면 안쪽인지 알려 준다 */
  place(l: WakeLayout) {
    this.bodies.forEach((b, i) => {
      const s = l.spots[i];
      if (!s) return;
      b.room = s.room;
      b.clear = s.clear;
      b.side = s.x > l.w / 2 ? -1 : 1;
    });
  }

  of(id: string): WakeBody | undefined {
    return this.bodies.find((b) => b.id === id);
  }

  set(id: string, at: WakeAt) {
    const b = this.of(id);
    if (!b || b.at === at) return;
    b.from = { lean: b.lean, parts: b.parts.map(copy) };
    b.at = at;
    b.t = 0;
    b.face = faceOf(b);
  }

  /** 콕! (power 1 이면 보통으로 눌렸다가 돌아온다) */
  poke(id: string, power = 1) {
    const b = this.of(id);
    if (b) b.qv += 5.4 * power;
  }

  advance(dt: number) {
    for (const b of this.bodies) {
      b.t += dt;
      if (b.at === "wake" && b.t >= WAKE_S) {
        this.set(b.id, "trick");
        this.onTrick?.(b);
      } else if (b.at === "trick" && b.t >= TRICK_S) this.set(b.id, "up");
      else if (b.at === "mumble" && b.t >= MUMBLE_S) this.set(b.id, "deep");
      else if (b.at === "yawn" && b.t >= YAWN_S) this.set(b.id, "sleep");

      b.face = faceOf(b);
      const next = this.scratch.slice(0, b.parts.length);
      const lean = act(b, next);
      const k = soften(clamp(b.t / BLEND_S[b.at], 0, 1));
      b.lean = b.from.lean + (lean - b.from.lean) * k;
      b.parts.forEach((p, i) => {
        const a = b.from.parts[i];
        const z = next[i];
        for (const key of KEYS) p[key] = a[key] + (z[key] - a[key]) * k;
        if (this.still) calm(p);
      });
      if (this.still) b.lean *= 0.25;
      // 말랑한 용수철
      b.qv += (-260 * b.q - 15 * b.qv) * dt;
      b.q = clamp(b.q + b.qv * dt, -0.3, 0.3);
    }
  }
}

/** 동작 줄이기: 제자리에서 살짝만 움직인다 (팔다리와 표정은 그대로라 깨어난 것은 보인다) */
function calm(p: PartPose) {
  p.x *= 0.2;
  p.y = -LEG * Math.min(1, p.limb) + (p.y + LEG * Math.min(1, p.limb)) * 0.15;
  p.r = 0;
  p.capX *= 0.4;
  p.capY *= 0.4;
  p.capR = 0;
}
