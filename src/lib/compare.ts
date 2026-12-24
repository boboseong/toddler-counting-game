/*
 * 누가 도와줄까? 의 자리 잡기와 움직임 셈 (그림은 art/compare, 놀이는 games/CompareGame).
 *
 * 병아리와 단짝이 길을 가다가 개울 · 사과나무 · 굴 · 언덕 · 연이 걸린 나무 · 연못을 만난다. 부른 친구는 정말로 해 본다.
 * 긴 강아지는 앞발이 건너편에 닿고 짧은 강아지는 허우적거리다 물에 코를 박는 것처럼, 되고 안 되는 까닭이 눈에 보이게
 * 하는 것은 모두 여기서 셈한다.
 *
 * 움직임은 "뛰어오른다 → 앞발을 뻗는다 → 닿았다" 를 차례로 적은 대본(제너레이터)이다. 대본은 한 순간(dt)마다 조금씩
 * 이어지고 언제든 그만둘 수 있어서, 해 보는 중에 다른 친구를 불러도 된다.
 * 길이는 병아리의 키(u)를 단위로 잡아서, 화면이 달라도 같은 모양 · 같은 빠르기로 움직인다. y 는 아래로 갈수록 크다.
 */

/** 길에서 만나는 곳: 개울(길이) · 사과나무(키) · 굴(크기) · 널뛰기(무게) · 열기구(무게) · 연못(넓이) */
export type ComparePlace = "bridge" | "apple" | "hole" | "launch" | "balloon" | "raft";

/** 부를 수 있는 친구 하나 */
export interface CompareFriend {
  id: string;
  /** 털 · 등딱지 색의 번호 */
  look: number;
  /** 재는 크기. 도와줄 수 있는 친구가 1 이고, 다른 친구는 그 몇 배인지 */
  size: number;
  /** 무게 0~1 (방석이 눌리는 만큼. 널뛰기 · 열기구에서만 쓴다) */
  mass: number;
  /**
   * 겉모습에 속기 쉽게 (u): 강아지의 머리가 긴 강아지보다 앞으로 나온 만큼 · 딛고 선 그루터기의 높이 · 더 솟은 등딱지.
   * 무게를 견주는 곳에서는 0 보다 크면 모두 몸 크기가 같고 무게만 다르다
   */
  trick: number;
  /** 도와줄 수 있는 친구 */
  right: boolean;
}

/* ---------- 친구들의 몸 (u) ---------- */

/** 강아지: 발에서 몸 끝까지 · 등의 높이 · 머리의 반지름과 높이 · 꼬리 */
export const DOG = { over: 0.24, back: 0.76, head: 0.37, headY: 0.86, tail: 0.3 } as const;
/** 기린: 목이 붙은 자리(몸 가운데에서) · 머리의 반지름 · 도와줄 수 있는 키 */
export const GIRAFFE = { neckX: -0.36, neckY: 1.08, head: 0.3, tall: 3.2 } as const;
/** 거북이: 등딱지의 두께(발밑부터) · 등을 비스듬히 내려다본 만큼 · 도와줄 수 있는 등의 폭 · 물에 잠기는 만큼 · 둘이 함께 앉는 데 드는 폭 */
export const TURTLE = { back: 0.42, tilt: 0.3, wide: 2.05, sink: 0.2, room: 1.78 } as const;
/** 굴에 들어가는 · 열기구에 타는 · 널을 뛰는 몸 크기 · 크기가 같고 무게만 다른 친구의 몸 크기 */
const BODY = { hole: 0.95, balloon: 0.8, launch: 1.9 } as const;
const SAME = 1.3;
/** 방석의 높이 (아무도 안 앉았을 때) */
export const CUSHION = 0.5;
/** 굴의 높이 · 공의 반지름 · 널빤지의 받침 높이와 한쪽 길이 · 두께 */
const HOLE = 0.94;
export const BALL = 0.24;
export const PLANK = { high: 0.44, half: 1.32, thick: 0.13 } as const;
/** 바구니 안에서 발을 딛는 높이 (가벼운 친구는 얼굴이 보이게 높은 데 앉고, 무거운 친구는 푹 꺼진다) */
const BASKET = { light: 0.3, heavy: 0.1 } as const;

/** 널빤지가 기우는 만큼 (오른쪽이 땅에 닿아 있을 때 +) */
const TILT = Math.asin(PLANK.high / PLANK.half);

export interface Spot {
  x: number;
  y: number;
}

/* ---------- 한 판에 나오는 친구들 ---------- */

/** 기린은 이보다 작으면 목이 없어 보인다 (도와줄 수 있는 기린의 몇 배) */
const SHORTEST = 0.5;

/** 작은 친구 · 가벼운 친구가 도와주는 곳 (다른 친구들이 더 크다) */
const wantsLittle = (place: ComparePlace) => place === "hole" || place === "balloon";

/**
 * 한 판의 친구들. 도와줄 수 있는 친구 하나를 at 번째에 두고 나머지는 sizes 로 만든다
 * (도와줄 수 있는 친구에 견준 크기. 작은 친구가 도와주는 곳에서는 거꾸로 그만큼 크다).
 * trick: 겉모습에 속기 쉽게 세운다. 짧은 강아지가 머리는 더 앞에 있고, 작은 기린이 그루터기에 올라서서 머리가 더 높고,
 * 좁은 등딱지가 더 솟아 있고, 무게를 견주는 곳에서는 몸 크기가 모두 같다 (방석이 눌린 것을 봐야 한다)
 */
export function compareFriends(p: {
  id: string;
  place: ComparePlace;
  sizes: readonly number[];
  trick: boolean;
  /** 친구마다의 털 · 등딱지 색 */
  looks: readonly number[];
  at: number;
}): CompareFriend[] {
  const { place, trick } = p;
  const little = wantsLittle(place);
  const biggest = Math.max(1, ...p.sizes.map((s) => (little ? 1 / s : s)));
  const rest = [...p.sizes];
  return Array.from({ length: p.sizes.length + 1 }, (_, i) => {
    const right = i === p.at;
    const like = right ? 1 : Math.max(place === "apple" ? SHORTEST : 0, rest.shift() ?? 1);
    const size = little ? 1 / like : like;
    return {
      id: `${p.id}-${i}`,
      look: p.looks[i % p.looks.length],
      size,
      mass: massOf(place, like, right),
      trick: trick ? trickOf(place, size, biggest, right) : 0,
      right,
    };
  });
}

/** 무게 0~1: 도와줄 수 있는 친구는 아주 무겁거나(널뛰기) 아주 가볍고(열기구), 다른 친구는 크기(like)만큼 다르다 */
function massOf(place: ComparePlace, like: number, right: boolean): number {
  if (place === "launch") return right ? 1 : clamp((like - 0.45) * 1.6, 0.05, 0.6);
  if (place === "balloon") return right ? 0.04 : 1 - clamp((like - 0.45) * 1.3, 0, 0.5);
  return 0.35;
}

function trickOf(place: ComparePlace, size: number, biggest: number, right: boolean): number {
  switch (place) {
    case "bridge":
      return right ? 0 : 0.3;
    case "apple":
      return right ? 0 : GIRAFFE.tall * (1 - size) + 0.12;
    case "hole":
      // 머리끝이 모두 나란해진다 (작은 친구가 조금 더 높다)
      return BODY.hole * (biggest - size) + (right ? 0.1 : 0);
    case "raft":
      return right ? 0 : 0.5;
    default:
      return 1;
  }
}

/* ---------- 자리 잡기 ---------- */

export interface CompareLayout {
  w: number;
  h: number;
  wide: boolean;
  /** 병아리의 키. 모든 길이의 단위 (px) */
  u: number;
  /** 길의 높이(y) · 길 아래로 보이는 흙의 두께 */
  road: number;
  soil: number;
  /** 길이 보이는 곳의 왼쪽 끝과 폭 */
  x0: number;
  sw: number;
  /** 친구들이 기다리는 풀밭 */
  field: { x: number; y: number; w: number; h: number };
  /**
   * 장면의 뼈대.
   * a, b: 개울 · 연못의 양쪽 둑 / 사과(a)와 나무(b) / 굴의 입구와 공 / 널의 받침과 언덕 / 열기구와 연 의 x
   * rise: 사과 · 굴 천장 · 언덕 · 연의 높이 (px)
   */
  a: number;
  b: number;
  rise: number;
  /** 물 높이 (y) */
  water: number;
  /** 널뛰기 언덕: 위가 끝나고 미끄럼틀이 시작되는 x · 미끄럼틀이 땅에 닿는 x */
  lip: number;
  foot: number;
  /** 병아리 · 단짝이 부탁하며 서 있는 자리와 도움을 받고 나서 서는 자리 (발밑) */
  start: [Spot, Spot];
  end: [Spot, Spot];
  /** 친구마다 기다리는 자리의 땅 (방석이나 돌이 있으면 그 밑) */
  homes: Spot[];
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** 강아지의 앞발과 뒷발 사이 (px) */
export const spanOf = (l: Pick<CompareLayout, "a" | "b" | "u">, f: CompareFriend) => f.size * (l.b - l.a + 0.45 * l.u);
/** 기린의 머리 꼭대기까지의 키 · 목의 길이 (u) */
export const tallOf = (f: CompareFriend) => f.size * GIRAFFE.tall;
export const neckOf = (f: CompareFriend) => tallOf(f) - GIRAFFE.neckY - GIRAFFE.head;
/** 거북이 등의 폭 · 한가운데의 높이 (u) */
export const shellOf = (f: CompareFriend) => f.size * TURTLE.wide;
export const domeOf = (f: CompareFriend) => TURTLE.back + (shellOf(f) / 2) * TURTLE.tilt + f.trick;
/** 굴 · 널뛰기 · 열기구 친구의 몸 크기 (u) */
export const bodyOf = (place: ComparePlace, f: CompareFriend) =>
  weighed(place) && f.trick > 0 ? SAME : f.size * (place === "launch" ? BODY.launch : place === "balloon" ? BODY.balloon : BODY.hole);
/** 무게를 견주는 곳 (친구들이 방석에 앉아 있다) */
export const weighed = (place: ComparePlace) => place === "launch" || place === "balloon";
/** 앉아 있는 방석의 높이 (u): 무거울수록 납작하다 */
export const seatOf = (f: CompareFriend) => CUSHION * (1 - 0.68 * f.mass);
/** 딛고 선 돌의 높이 (u) */
export const rockOf = (place: ComparePlace, f: CompareFriend) => (place === "apple" || place === "hole" ? f.trick : 0);
/** 나란히 서는 곳 (나머지는 한 줄에 하나씩: 길이 · 폭을 위아래로 견준다) */
const inRow = (place: ComparePlace) => place !== "bridge" && place !== "raft";

/**
 * 화면(폭 w · 높이 h)에 길과 기다리는 풀밭을 놓는다.
 * 세로 화면은 길 아래에, 가로 화면은 길 왼쪽 언덕에서 친구들이 기다린다. 어디서나 친구의 크기는 길에서와 똑같다
 * (개울의 폭과 강아지의 길이를 눈으로 바로 대 볼 수 있게)
 */
export function compareLayout(w: number, h: number, place: ComparePlace, friends: readonly CompareFriend[]): CompareLayout {
  const wide = w > h * 1.15;
  // 길 위로는 키 큰 기린이 병아리를 태우고 사과에 닿을 만큼, 풀밭에는 강아지 셋이 한 줄에 하나씩 서 있을 만큼 든다
  const over = 4.85;
  const deep = 0.72;
  const meadow = 4;
  const u = wide
    ? clamp(Math.min(h / (over + 1.3), (w * 0.38) / 4.35, (w * 0.62) / 6.2), 26, 130)
    : clamp(Math.min(w / 6.2, h / (over + deep + meadow)), 26, 130);
  const x0 = wide ? w * 0.38 : 0;
  const sw = w - x0;
  const spare = Math.max(0, h - u * (wide ? over + 1.3 : over + deep + meadow));
  const road = Math.round(over * u + spare * (wide ? 0.55 : 0.3));
  const soil = wide ? h - road : deep * u;
  const field = wide ? { x: 0, y: h * 0.05, w: x0, h: h * 0.95 } : { x: 0, y: road + soil, w, h: h - road - soil };

  // 무대가 아주 넓어도 장면은 가운데에 모은다
  const s = Math.min(sw, 7.3 * u);
  const at = (k: number) => x0 + (sw - s) / 2 + k * s;
  const on = (x: number, y = road): Spot => ({ x, y });
  /** 물가에 선 병아리의 옆에 단짝이 선다. 좁은 폰에서 날개가 화면 밖으로 나가지 않게 */
  const beside = (x: number) => on(Math.max(x, 0.52 * u));
  const last = x0 + sw - 0.52 * u;
  let a = 0;
  let b = 0;
  let rise = 0;
  let start: [Spot, Spot] = [on(at(0.24)), on(at(0.24) - 0.88 * u)];
  let end: [Spot, Spot] = [on(last), on(last - 0.86 * u)];
  switch (place) {
    case "bridge":
      a = at(0.27);
      b = a + clamp(0.36 * s, 2 * u, 2.7 * u);
      start = [on(a - 0.48 * u), beside(a - 1.3 * u)];
      end = [on(Math.min(last, b + 1.85 * u)), on(Math.min(last, b + 1.85 * u) - 0.84 * u)];
      break;
    case "apple":
      a = at(0.56);
      b = at(0.84);
      rise = (GIRAFFE.tall + 1.2) * u;
      break;
    case "hole":
      a = at(0.54);
      b = a + 1.62 * u;
      rise = HOLE * u;
      break;
    case "launch":
      // 왼쪽 끝에 내려앉는 큰 친구가 좁은 폰에서도 화면 안에 다 들어오게
      a = Math.max(at(0.25), x0 + 1.76 * u);
      b = a + 1.6 * u;
      rise = 2 * u;
      start = [on(a + 0.98 * u, plankY(a + 0.98 * u, a, road, u)), on(a + 0.2 * u, plankY(a + 0.2 * u, a, road, u))];
      break;
    case "balloon":
      a = at(0.5);
      b = at(0.84);
      rise = 2.3 * u;
      break;
    case "raft":
      // 건너편에 내린 둘이 좁은 폰에서도 화면 안에 다 서게
      a = at(0.26);
      b = Math.min(at(0.84), last - 0.72 * u);
      start = [on(a - 0.46 * u), beside(a - 1.28 * u)];
      end = [on(b + 0.72 * u), on(b + 0.02 * u)];
      break;
  }

  const l: CompareLayout = {
    w,
    h,
    wide,
    u,
    road,
    soil,
    x0,
    sw,
    field,
    a,
    b,
    rise,
    water: road + 0.24 * u,
    lip: b + 1.3 * u,
    foot: last - 0.18 * u,
    start,
    end,
    homes: [],
  };
  l.homes = inRow(place) ? rowHomes(l, place, friends) : stackHomes(l, place, friends);
  return l;
}

/** 널빤지(오른쪽이 내려가 있을 때) 위의 x 자리의 높이 */
function plankY(x: number, a: number, road: number, u: number, tilt = TILT): number {
  return road - PLANK.high * u + (x - a) * Math.tan(tilt) - PLANK.thick * u;
}

/** 널뛰기 언덕의 x 자리의 높이: 위는 평평하고, 미끄럼틀은 부드럽게 휘어 내려온다 */
export function slideY(l: CompareLayout, x: number): number {
  return mix(l.road - l.rise, l.road, smooth(clamp((x - l.lip) / (l.foot - l.lip), 0, 1)));
}

/** 나란히: 발밑이 한 줄이라 머리끝의 높이를 바로 견줄 수 있다 */
function rowHomes(l: CompareLayout, place: ComparePlace, friends: readonly CompareFriend[]): Spot[] {
  const { u, field } = l;
  const width = (f: CompareFriend) => (place === "apple" ? 1.42 : Math.max(1.05, bodyOf(place, f) * (weighed(place) ? 1.1 : 1))) * u;
  const all = friends.reduce((sum, f) => sum + width(f), 0);
  const gap = clamp((field.w - all) / (friends.length + 1), 0.04 * u, 0.6 * u);
  const highest = Math.max(
    ...friends.map((f) =>
      place === "apple" ? tallOf(f) + 0.3 + f.trick : bodyOf(place, f) + rockOf(place, f) + (weighed(place) ? seatOf(f) : 0),
    ),
  );
  const y = Math.min(l.h - 0.3 * u, field.y + (field.h + highest * u) / 2 + (l.wide ? field.h : 0));
  let x = field.x + (field.w - all - gap * (friends.length - 1)) / 2;
  return friends.map((f) => {
    const home = { x: x + width(f) / 2, y };
    x += width(f) + gap;
    return home;
  });
}

/** 한 줄에 하나씩: 꼬리(왼쪽)를 맞춰 세워서 끝이 어디까지 오는지 견준다. trick 이 있으면 머리가 긴 강아지보다도 앞으로 나와 있다 */
function stackHomes(l: CompareLayout, place: ComparePlace, friends: readonly CompareFriend[]): Spot[] {
  const { u, field } = l;
  const dog = place === "bridge";
  /** 왼쪽 끝에서 발밑 가운데까지 · 전체 길이 · 한 줄의 높이 */
  const back = (f: CompareFriend) => (dog ? (DOG.tail + DOG.over) * u + spanOf(l, f) / 2 : 0.12 * u + (shellOf(f) * u) / 2);
  const full = (f: CompareFriend) => (dog ? (DOG.tail + DOG.over * 2 + DOG.head) * u + spanOf(l, f) : (shellOf(f) + 0.75) * u);
  const longest = Math.max(...friends.map((f) => spanOf(l, f)));
  const shift = (f: CompareFriend) => (dog && f.trick > 0 ? longest - spanOf(l, f) + f.trick * u : 0);
  const high = dog ? 1.3 : 1.05 + Math.max(0, ...friends.map((f) => f.trick)) * 0.8;
  const n = friends.length;
  const long = Math.max(...friends.map((f) => full(f) + shift(f)));
  const x = field.x + Math.max(0.12 * u, (field.w - long) / 2);
  const pitch = clamp((field.h - 0.2 * u) / n, high * 0.86 * u, (high + 0.42) * u);
  const top = field.y + (field.h - pitch * n) / 2;
  return friends.map((f, i) => ({ x: x + shift(f) + back(f), y: top + pitch * (i + 1) - (pitch - high * u) * 0.5 - 0.06 * u }));
}

/* ---------- 움직이는 것 하나 ---------- */

export interface CompareBody {
  /** 발밑 가운데 (px) · 기울기 (rad) */
  x: number;
  y: number;
  r: number;
  /** 납작하게 눌린 정도와 그 빠르기 (용수철) */
  q: number;
  qv: number;
  /** 제자리에서 폴짝 뛴 높이 (px) 와 빠르기 */
  lift: number;
  vy: number;
  /** 걸음 (rad) · 지금 걷고 있는 정도 0~1 */
  step: number;
  gait: number;
  /** 몸의 일부를 쓰는 만큼: 강아지가 앞발을 뻗은 정도 0~1 · 기린의 목이 (왼쪽으로) 숙은 각도 rad · 열기구가 당기는 힘 */
  bend: number;
  /** 물에 잠긴 만큼 (px) */
  sunk: number;
  /** 보이는 정도 0~1 */
  show: number;
  /** 겹치는 차례 */
  z: number;
  /** 무엇에 타고 있으면 그 자리 */
  hold: (() => Spot) | null;
}

const body = (p: Partial<CompareBody> = {}): CompareBody => ({
  x: 0,
  y: 0,
  r: 0,
  q: 0,
  qv: 0,
  lift: 0,
  vy: 0,
  step: 0,
  gait: 0,
  bend: 0,
  sunk: 0,
  show: 1,
  z: 0,
  hold: null,
  ...p,
});

/** 겹치는 차례: 길 위에서 해 보는 친구 · 풀밭에서 기다리는 친구 · 뛰는 친구 */
export const Z = { act: 14, home: 34, air: 40 } as const;

/* ---------- 놀이에 알리는 일 ---------- */

/** 소리와 조각이 필요한 순간 */
export type CompareCue =
  | "leap"
  | "land"
  | "stretch"
  | "reach"
  | "note"
  | "pedal"
  | "splash"
  | "rise"
  | "pick"
  | "munch"
  | "slide"
  | "bonk"
  | "push"
  | "roll"
  | "kick"
  | "thud"
  | "tap"
  | "fly"
  | "creak"
  | "float"
  | "swim"
  | "wobble"
  | "sit";

/** 모자라는(넘치는) 만큼을 보여 주는 점선 */
export interface CompareDash {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** 표정을 바꿀 수 있는 이: 친구의 id · 병아리 · 단짝 */
export type CompareWho = string;
export type CompareFace = "idle" | "happy" | "cheer" | "surprised" | "hmm" | "full" | "eating" | "hungry";

export interface CompareEvents {
  /** (x, y) 에서 일이 일어났다 (n: 몇 번째 · 세기) */
  cue: (kind: CompareCue, x: number, y: number, n: number) => void;
  face: (who: CompareWho, mood: CompareFace) => void;
  /** 도와줄 수 있는 친구였다: 닿은 순간 */
  won: (id: string) => void;
  /** 안 되는 까닭이 보이는 순간 (dash 가 없으면 점선 없이) */
  short: (id: string, dash: CompareDash | null) => void;
  /** 해 보던 친구가 제자리로 돌아왔다 */
  back: (id: string) => void;
  /** 화면이 다 옮겨 갔다 */
  arrived: () => void;
  /** 모두 도움을 받고 다시 길을 떠난다 */
  done: () => void;
}

const QUIET: CompareEvents = {
  cue: () => {},
  face: () => {},
  won: () => {},
  short: () => {},
  back: () => {},
  arrived: () => {},
  done: () => {},
};

/* ---------- 움직임 ---------- */

type Act = Generator<void, void, number>;

/** 풀밭에서 길로 뛰어오르는 시간 */
const HOP_S = 0.44;
/** 다음 장면으로 옮겨 가는 시간 */
const PAN_S = 1.05;
/** 떨어지는 빠르기 (u/s²) */
const GRAVITY = 34;
/** 이만큼 아무도 안 부르면 기다리는 친구들이 차례로 폴짝 */
const BORED_S = 3.4;
const TAU = Math.PI * 2;

const smooth = (k: number) => k * k * (3 - 2 * k);
const linear = (k: number) => k;
const speedUp = (k: number) => k * k;
const slowDown = (k: number) => 1 - (1 - k) * (1 - k);

/** 시작과 끝의 높이가 다른 포물선: 둘 가운데 높은 곳보다 clear 만큼 더 높이 오른다 */
function arcY(y0: number, y1: number, clear: number, k: number): number {
  const up = Math.max(0, y0 - y1) + clear;
  const down = up - (y0 - y1);
  const g = 2 * (Math.sqrt(up) + Math.sqrt(Math.max(0, down))) ** 2;
  return y0 - Math.sqrt(2 * g * up) * k + (g * k * k) / 2;
}

export class CompareStage {
  l: CompareLayout;
  /** 친구들 (friends 와 같은 차례) */
  bodies: CompareBody[];
  chick = body({ z: 60 });
  pal = body({ z: 58 });
  /** 장면의 소품: 사과 셋 · 공 · 널빤지(r) · 열기구 · 연 · 나무(q 로 흔들린다) */
  apples = [body(), body(), body()];
  ball = body();
  plank = body({ r: TILT });
  balloon = body();
  kite = body();
  tree = body();
  /** 친구마다 방석의 지금 높이 (u) 와 그 빠르기 */
  seats: { h: number; v: number }[] = [];
  /** 새 장면이 오른쪽에서 밀려 들어오는 만큼 (px. 0 이면 다 왔다) */
  pan = 0;
  /** ready 부르기를 기다린다 · try 해 보는 중 · won 도와주는 중 */
  phase: "ready" | "try" | "won" = "ready";
  /** 흘러간 시간 (숨쉬기 · 물결) */
  t = 0;
  /** 동작 줄이기: 폴짝거리기 · 숨쉬기 없이 까닭을 보여 주는 움직임만 */
  still = false;
  on: CompareEvents = QUIET;

  /** 이번 판에 이미 해 본 친구들 */
  private out = new Set<string>();
  private trying: number | null = null;
  private acts: { tag: string; act: Act }[] = [];
  private bored = 0;
  private turn = 0;
  private finished = false;

  constructor(
    readonly place: ComparePlace,
    readonly friends: CompareFriend[],
    layout: CompareLayout,
  ) {
    this.l = layout;
    this.bodies = friends.map(() => body());
    this.rest();
  }

  /* ----- 밖에서 부르는 것 ----- */

  /** 화면 크기가 바뀌었다: 하던 움직임을 그만두고 새 자리에 선다 */
  relayout(layout: CompareLayout) {
    const tried = this.trying;
    const was = this.phase;
    this.l = layout;
    this.acts = [];
    this.pan = 0;
    this.trying = null;
    this.rest();
    if (was === "won") {
      this.put(this.chick, layout.end[0]);
      this.put(this.pal, layout.end[1]);
      this.finish();
    } else {
      this.phase = "ready";
      if (tried !== null) this.on.back(this.friends[tried].id);
    }
    this.on.arrived();
  }

  /** 들어온다: from 이 있으면 앞 장면에서 서 있던 자리에서 이어서 걸어오고, 화면도 함께 옮겨 간다 */
  enter(from: CompareStage | null) {
    const { w, u, road } = this.l;
    if (from) {
      this.pan = w;
      const follow: [CompareBody, CompareBody][] = [
        [this.chick, from.chick],
        [this.pal, from.pal],
      ];
      // 앞 장면에서 되찾은 연과 공도 따라온다 (이 장면에 따로 나오는 것이면 두고 온다)
      if (from.place === "balloon" && this.place !== "balloon") follow.push([this.kite, from.kite]);
      if (from.place === "hole" && this.place !== "hole") follow.push([this.ball, from.ball]);
      for (const [me, was] of follow) this.put(me, { x: was.x - w, y: was.y - was.lift });
      if (follow.some(([me]) => me === this.kite)) this.run("carry", this.kiteAway());
      if (follow.some(([me]) => me === this.ball)) this.run("carry", this.rollOn());
      this.run("pan", this.slideIn());
    } else {
      this.chick.x = this.l.x0 - 0.7 * u;
      this.pal.x = this.l.x0 - 1.6 * u;
      this.chick.y = this.pal.y = road;
      this.on.arrived();
    }
    this.chick.hold = this.pal.hold = null;
    this.run("walk", this.comeIn(this.chick, 0, from !== null));
    this.run("walk", this.comeIn(this.pal, 1, from !== null));
    this.run("prop", this.prologue(from !== null));
  }

  /** 이 친구를 부른다. 부를 수 없으면 false (이미 해 봤거나, 지금 하고 있거나, 벌써 도와주는 중이다) */
  call(id: string): boolean {
    const i = this.friends.findIndex((f) => f.id === id);
    if (i < 0 || this.phase === "won" || this.out.has(id) || this.trying === i) return false;
    if (this.trying !== null) this.giveUp();
    this.trying = i;
    this.phase = "try";
    this.bored = 0;
    this.stop(`home${i}`);
    this.run("main", this.script(i));
    return true;
  }

  /** 지금 해 보고 있는 친구 */
  get busy(): string | null {
    return this.trying === null ? null : this.friends[this.trying].id;
  }

  /** 지나온 장면이 되었다: 이제 아무것도 알리지 않는다 */
  mute() {
    this.on = QUIET;
  }

  /** 이번 판에는 다시 부르지 않는다 */
  retire(id: string) {
    this.out.add(id);
  }

  /** 이번 판에 이미 해 본 친구 */
  tried(id: string): boolean {
    return this.out.has(id);
  }

  /** 제자리에서 폴짝 (무거우면 낮게 쿵, 가벼우면 높이 폭). 길에 나가 있는 친구는 말랑하게 눌리기만 한다 */
  hop(id: string, power = 1) {
    const i = this.friends.findIndex((f) => f.id === id);
    const b = this.bodies[i];
    if (!b) return;
    if (b.z !== Z.home) {
      b.qv += 3.6 * power;
      return;
    }
    if (b.lift > 0) return;
    const mass = weighed(this.place) ? this.friends[i].mass : 0.35;
    b.vy = this.l.u * mix(7.4, 3.6, mass) * power;
    b.qv -= 2;
  }

  /** 병아리와 단짝이 제자리에서 폴짝 */
  cheer(power = 1) {
    for (const b of [this.chick, this.pal]) if (b.lift <= 0 && !b.hold) b.vy = this.l.u * 5.4 * power;
  }

  /** 누를 때마다 부른다 */
  touch() {
    this.bored = 0;
  }

  /** 기린 머리 꼭대기 (병아리가 타는 자리) */
  crown(i: number): Spot {
    const b = this.bodies[i];
    const { u } = this.l;
    const neck = neckOf(this.friends[i]) * u;
    const x = b.x + GIRAFFE.neckX * u;
    const y = b.y - b.lift - GIRAFFE.neckY * u;
    return { x: x - Math.sin(b.bend) * neck, y: y - Math.cos(b.bend) * neck - (GIRAFFE.head - 0.03) * u };
  }

  /* ----- 대본을 돌리는 것 ----- */

  private run(tag: string, act: Act) {
    this.acts.push({ tag, act });
  }

  private stop(tag: string) {
    this.acts = this.acts.filter((a) => a.tag !== tag);
  }

  private has(tag: string): boolean {
    return this.acts.some((a) => a.tag === tag);
  }

  private *wait(s: number): Act {
    let t = 0;
    while (t < s) t += yield;
  }

  private *until(ok: () => boolean): Act {
    while (!ok()) yield;
  }

  /** s 초 동안 fn(0 → 1) */
  private *over(s: number, fn: (k: number) => void, ease: (k: number) => number = smooth): Act {
    let t = 0;
    while (t < s) {
      t += yield;
      fn(ease(Math.min(1, t / s)));
    }
  }

  /** 여럿을 한꺼번에. 모두 끝날 때까지 */
  private *all(...acts: Act[]): Act {
    let live = acts.filter((a) => !a.next(0).done);
    while (live.length > 0) {
      const dt = yield;
      live = live.filter((a) => !a.next(dt).done);
    }
  }

  private *after(s: number, act: Act): Act {
    yield* this.wait(s);
    yield* act;
  }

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
    this.t += dt;
    for (const a of [...this.acts]) {
      if (!this.acts.includes(a)) continue;
      if (a.act.next(dt).done) this.acts = this.acts.filter((v) => v !== a);
    }
    const { u } = this.l;
    if (weighed(this.place)) this.seats.forEach((s, i) => this.cushion(s, i, dt));
    this.bodies.forEach((b, i) => {
      const hit = this.spring(b, dt, u);
      if (hit > 0 && b.z === Z.home) this.sitDown(i, hit);
    });
    for (const b of [this.chick, this.pal, this.ball, this.kite, this.balloon, this.tree, ...this.apples]) this.spring(b, dt, u);
    for (const b of [this.chick, this.pal, this.kite, this.ball, ...this.bodies]) {
      if (!b.hold) continue;
      const p = b.hold();
      b.x = p.x;
      b.y = p.y;
    }
    // 한참 가만히 있으면 기다리는 친구들이 차례로 폴짝
    this.bored += dt;
    if (this.bored > BORED_S && this.phase === "ready" && !this.still) {
      this.bored = 0;
      const ready = this.friends.filter((f) => !this.out.has(f.id));
      const f = ready[this.turn++ % Math.max(1, ready.length)];
      if (f) this.hop(f.id, 0.9);
    }
  }

  /** 눌림 · 폴짝을 셈한다. 방금 땅에 닿았으면 그 세기 (아니면 0) */
  private spring(b: CompareBody, dt: number, u: number): number {
    b.qv += (-300 * b.q - 15 * b.qv) * dt;
    b.q += b.qv * dt;
    if (b.vy === 0 && b.lift <= 0) return 0;
    b.lift += b.vy * dt;
    b.vy -= GRAVITY * u * dt;
    if (b.lift > 0) return 0;
    const hit = Math.abs(b.vy) / u;
    b.lift = 0;
    b.vy = 0;
    b.qv += Math.min(6, hit * 0.75);
    return hit;
  }

  /** 방석: 앉아 있으면 무거운 만큼 눌리고, 비면 도로 부푼다 */
  private cushion(s: { h: number; v: number }, i: number, dt: number) {
    const b = this.bodies[i];
    const on = b.z === Z.home && b.lift <= 0;
    const f = this.friends[i];
    s.v += (170 * ((on ? seatOf(f) : CUSHION) - s.h) - (on ? 11 : 15) * s.v) * dt;
    s.h = Math.max(0.05, s.h + s.v * dt);
  }

  /** 방석에 내려앉는다: 무거우면 쿵, 가벼우면 폭 */
  private sitDown(i: number, hit: number) {
    if (!weighed(this.place)) return;
    const { mass } = this.friends[i];
    const b = this.bodies[i];
    this.seats[i].v -= mix(0.25, 1.1, mass) * Math.min(3, hit * 0.5);
    if (hit > 1) this.on.cue(mass > 0.6 ? "thud" : "sit", b.x, b.y, mass * 0.6);
  }

  /* ----- 자리 ----- */

  private put(b: CompareBody, p: Spot) {
    Object.assign(b, body({ x: p.x, y: p.y, z: b.z, step: b.step }));
  }

  /** 기다리는 자리의 발밑: 방석이나 돌 위 */
  private standAt(i: number): Spot {
    const { homes, u } = this.l;
    const f = this.friends[i];
    const high = weighed(this.place) ? this.seats[i].h : rockOf(this.place, f);
    return { x: homes[i].x, y: homes[i].y - high * u };
  }

  /** 모두 부르기를 기다리는 자리로 */
  private rest() {
    const { l } = this;
    this.seats = this.friends.map((f) => ({ h: seatOf(f), v: 0 }));
    this.bodies.forEach((b, i) => {
      Object.assign(b, body({ ...this.standAt(i), z: Z.home, hold: () => this.standAt(i) }));
    });
    this.put(this.chick, l.start[0]);
    this.put(this.pal, l.start[1]);
    const { u, a, b, road, rise } = l;
    // 사과: 딸 사과 하나 · 나무에 더 달린 둘
    const apples: [number, number][] = [
      [a, road - rise],
      [a + 0.72 * u, road - rise - 0.34 * u],
      [a + 1.42 * u, road - rise + 0.3 * u],
    ];
    this.apples.forEach((p, i) => Object.assign(p, body({ x: apples[i][0], y: apples[i][1] })));
    Object.assign(this.ball, body({ x: b, y: road, show: this.place === "hole" ? 1 : 0 }));
    Object.assign(this.plank, body({ x: a, y: road, r: TILT }));
    Object.assign(this.balloon, body({ x: a, y: road }));
    Object.assign(this.kite, body({ x: b - 0.52 * u, y: road - rise, r: 0.5, show: this.place === "balloon" ? 1 : 0 }));
    if (this.place === "launch") this.boardPlank();
  }

  /** 널빤지 위 x 자리 (가운데에서 dx px) */
  private plankAt(dx: number): Spot {
    const { a, road, u } = this.l;
    const r = this.plank.r;
    return {
      x: a + dx * Math.cos(r) + PLANK.thick * u * Math.sin(r),
      y: road - PLANK.high * u + dx * Math.sin(r) - PLANK.thick * u * Math.cos(r),
    };
  }

  /** 병아리와 단짝이 널의 오른쪽 끝에 선다 */
  private boardPlank() {
    const { u } = this.l;
    this.chick.hold = () => this.plankAt(1.02 * u);
    this.pal.hold = () => this.plankAt(0.24 * u);
  }

  /* ----- 여러 장면이 같이 쓰는 움직임 ----- */

  private cue(kind: CompareCue, x: number, y: number, n = 1) {
    this.on.cue(kind, x, y, n);
  }

  /** (x, y) 로 폴짝. 둘 가운데 높은 곳보다 clear(u) 만큼 더 높이 */
  private *leap(b: CompareBody, x: number, y: number, s = HOP_S, clear = 0.7, turn = 0.16): Act {
    const from = { x: b.x, y: b.y - b.lift, r: b.r };
    b.hold = null;
    b.lift = 0;
    b.vy = 0;
    b.gait = 0;
    b.qv -= 3.4;
    const lean = Math.sign(x - from.x) * turn;
    yield* this.over(
      s,
      (k) => {
        b.x = mix(from.x, x, k);
        b.y = arcY(from.y, y, clear * this.l.u, k);
        b.r = mix(from.r, 0, k) + lean * Math.sin(k * Math.PI);
      },
      linear,
    );
    b.r = 0;
    b.qv += 5.4;
  }

  /** 길을 따라 x 까지 걷는다 (다리를 젓거나 뒤뚱거린다) */
  private *walk(b: CompareBody, x: number, s: number, ease: (k: number) => number = smooth): Act {
    const x0 = b.x;
    const y0 = b.y;
    const s0 = b.step;
    const steps = Math.max(1, Math.round(Math.abs(x - x0) / (0.78 * this.l.u)));
    yield* this.over(
      s,
      (k) => {
        b.x = mix(x0, x, k);
        b.y = mix(y0, this.l.road, Math.min(1, k * 4));
        b.step = s0 + k * steps * Math.PI;
        b.gait = Math.min(1, k * 8, (1 - k) * 8);
      },
      ease,
    );
    b.gait = 0;
  }

  /** 풀밭에서 길로 뛰어오른다 */
  private *stepUp(b: CompareBody, x: number, y: number, s = HOP_S, clear = 0.55): Act {
    this.cue("leap", b.x, b.y);
    b.z = Z.air;
    yield* this.leap(b, x, y, s, clear);
    b.z = Z.act;
  }

  /** 풀밭의 제자리로 돌아간다 */
  private *goHome(i: number): Act {
    const b = this.bodies[i];
    const f = this.friends[i];
    const { homes, u } = this.l;
    const bend = b.bend;
    b.z = Z.air;
    this.cue("leap", b.x, b.y, 0);
    const high = weighed(this.place) ? seatOf(f) : rockOf(this.place, f);
    yield* this.all(
      this.leap(b, homes[i].x, homes[i].y - high * u, HOP_S, 0.5),
      this.over(0.3, (k) => (b.bend = bend * (1 - k))),
    );
    b.z = Z.home;
    b.hold = () => this.standAt(i);
    this.sitDown(i, 5);
    this.on.face(f.id, "idle");
    this.on.back(f.id);
  }

  /** 해 보던 친구는 풀밭으로, 병아리와 단짝은 부탁하던 자리로 */
  private regroup(i: number) {
    this.stop("float");
    this.trying = null;
    this.phase = "ready";
    this.bored = 0;
    this.on.face("chick", "idle");
    this.on.face("pal", "idle");
    this.run(`home${i}`, this.goHome(i));
    this.run("walk", this.backTo(this.chick, 0));
    this.run("walk", this.backTo(this.pal, 1));
    this.run("prop", this.tidy());
  }

  private *backTo(b: CompareBody, k: 0 | 1): Act {
    const to = this.l.start[k];
    b.sunk = 0;
    if (Math.abs(b.x - to.x) + Math.abs(b.y - to.y) > 3) yield* this.leap(b, to.x, to.y, 0.36, 0.4);
    else b.r = 0;
    if (this.place === "launch") this.boardPlank();
  }

  /** 소품을 처음 자리로 */
  private *tidy(): Act {
    const { road, a, b, u } = this.l;
    const r = this.plank.r;
    const ball = this.ball.x;
    const { x, y, bend } = this.balloon;
    yield* this.over(0.28, (k) => {
      this.plank.r = mix(r, TILT, k);
      this.balloon.x = mix(x, a, k);
      this.balloon.y = mix(y, road, k);
      this.balloon.bend = mix(bend, 0, k);
      // 들어오자마자 부르고 바꾸면 공이 아직 굴에 다 굴러 들어가지 못했을 수 있다
      if (this.place !== "hole") return;
      this.ball.x = mix(ball, b, k);
      this.ball.r = (this.ball.x - b) / (BALL * u);
    });
  }

  /** 해 보던 친구를 돌려보내고 다른 친구를 부른다 */
  private giveUp() {
    const i = this.trying;
    if (i === null) return;
    this.stop("main");
    this.stop("prop");
    this.stop("walk");
    this.regroup(i);
  }

  private won(i: number) {
    this.phase = "won";
    this.on.won(this.friends[i].id);
  }

  private finish() {
    if (this.finished) return;
    this.finished = true;
    this.on.done();
  }

  /* ----- 들어오기 ----- */

  private *slideIn(): Act {
    const from = this.pan;
    yield* this.over(PAN_S, (k) => (this.pan = from * (1 - k)));
    this.pan = 0;
    this.on.arrived();
  }

  /** 앞 장면에서 걸어와 부탁하는 자리에 선다 */
  private *comeIn(b: CompareBody, k: 0 | 1, far: boolean): Act {
    const to = this.l.start[k];
    const { u, road } = this.l;
    // 언덕 · 널 위처럼 높은 데서 시작하면 먼저 길로 내려온다
    if (b.y < road - 2) yield* this.leap(b, b.x + 0.8 * u, road, 0.26, 0.2);
    if (this.place === "launch") {
      yield* this.walk(b, this.l.a - (1.75 + k * 0.5) * u, far ? PAN_S * 0.78 : 0.5, slowDown);
      if (k) yield* this.wait(0.1);
      yield* this.leap(b, to.x, to.y, 0.4, 0.75);
      this.cue("land", b.x, b.y, 0);
      this.boardPlank();
      return;
    }
    yield* this.walk(b, to.x, far ? PAN_S * (0.96 + k * 0.06) : 0.55 + k * 0.1, far ? smooth : slowDown);
  }

  /** 장면마다의 첫 모습: 공이 굴로 굴러 들어가고, 병아리는 사과에 닿아 보려고 폴짝 뛴다 */
  private *prologue(far: boolean): Act {
    const { l } = this;
    if (this.place === "hole") {
      // 병아리보다 앞서 굴러와 굴로 쏙 들어간다
      const { ball } = this;
      const x0 = this.chick.x + 0.9 * l.u;
      ball.x = x0;
      yield* this.over(
        far ? PAN_S * 1.15 : 0.85,
        (k) => {
          ball.x = mix(x0, l.b, k);
          ball.r = (ball.x - x0) / (BALL * l.u);
        },
        slowDown,
      );
      this.cue("roll", l.b, l.road);
      return;
    }
    if (this.place !== "apple") return;
    yield* this.wait(far ? PAN_S + 0.1 : 0.75);
    if (this.phase === "ready" && !this.still) {
      this.chick.vy = l.u * 7;
      yield* this.wait(0.55);
      if (this.phase === "ready") this.chick.vy = l.u * 6;
    }
  }

  /* ----- 장면마다의 대본 ----- */

  private script(i: number): Act {
    switch (this.place) {
      case "bridge":
        return this.bridge(i);
      case "apple":
        return this.apple(i);
      case "hole":
        return this.hole(i);
      case "launch":
        return this.launch(i);
      case "balloon":
        return this.fly(i);
      case "raft":
        return this.raft(i);
    }
  }

  private settled = () => !this.has("walk");

  /* 개울: 앞발을 건너편으로 쭈욱 */

  private *bridge(i: number): Act {
    const { l, chick, pal } = this;
    const { u, a, b, road } = l;
    const f = this.friends[i];
    const d = this.bodies[i];
    const half = spanOf(l, f) / 2;
    yield* this.stepUp(d, a - 0.12 * u - half, road);
    this.cue("land", d.x, road);
    this.on.face(f.id, "happy");
    const x0 = d.x;
    // 짧은 강아지는 앞발과 건너편 사이가 눈에 띄게 남는 데까지만 간다
    const x1 = f.right ? b + 0.24 * u - half : Math.min(a - 0.1 * u + half, b - 0.72 * u - half);
    this.cue("stretch", a, road);
    const s0 = d.step;
    yield* this.over(0.34 + 0.14 * ((x1 - x0) / u), (k) => {
      d.x = mix(x0, x1, k);
      d.bend = Math.min(1, k * 5, f.right ? (1 - k) * 9 + 0.15 : 1);
      d.step = s0 + ((d.x - x0) / u) * 5;
      d.gait = Math.min(1, k * 8, (1 - k) * 8);
    });
    d.gait = 0;

    if (!f.right) {
      // 앞발이 허공을 젓다가 앞으로 기울어 물에 코를 박는다
      const paw = d.x + half;
      this.on.face(f.id, "surprised");
      this.on.short(f.id, { x0: paw + 0.3 * u, y0: road - 0.06 * u, x1: b - 0.03 * u, y1: road - 0.06 * u });
      this.cue("pedal", paw, road);
      yield* this.over(0.66, (k) => {
        d.bend = mix(1, 0.5, Math.min(1, k * 4)) + 0.42 * Math.sin(k * TAU * 3);
        d.r = 0.05 * Math.sin(k * TAU * 1.5);
      }, linear);
      const lever = d.x - a;
      const reach = (d.x + half + DOG.over * u - a) / u;
      const size = Math.hypot(reach, DOG.headY);
      const down = Math.atan2(DOG.headY, reach) + Math.asin(clamp(0.52 / size, 0, 1));
      yield* this.over(
        0.27,
        (k) => {
          d.r = down * k;
          d.x = a + lever * Math.cos(d.r);
          d.y = road + lever * Math.sin(d.r);
        },
        speedUp,
      );
      const nose = { x: a + size * u * Math.cos(down - Math.atan2(DOG.headY, reach)), y: l.water };
      this.cue("splash", Math.min(nose.x, b - 0.3 * u), nose.y, 1);
      this.on.face(f.id, "full");
      this.on.face("chick", "surprised");
      this.on.face("pal", "surprised");
      yield* this.over(0.42, (k) => (d.r = down - 0.09 * Math.sin(k * TAU * 1.5)), linear);
      this.regroup(i);
      return;
    }

    d.bend = 0;
    d.qv += 4;
    this.cue("reach", b + 0.24 * u, road);
    this.won(i);
    this.on.face(f.id, "cheer");
    this.on.face("chick", "happy");
    this.on.face("pal", "happy");
    yield* this.until(this.settled);
    const top = road - DOG.back * u;
    const steps = [0.16, 0.5, 0.84].map((k) => mix(a, b, k));
    let n = 0;
    const cross = function* (this: CompareStage, me: CompareBody, xs: number[], end: Spot): Act {
      for (const x of xs) {
        yield* this.leap(me, x, top, 0.21, 0.34, 0.1);
        d.qv += 1.5;
        this.cue("note", x, top, n++);
      }
      yield* this.leap(me, end.x, end.y, 0.3, 0.5, 0.1);
      this.cue("land", end.x, end.y, 0);
    }.bind(this);
    yield* this.wait(0.12);
    yield* this.all(cross(chick, steps, l.end[0]), this.after(0.2, cross(pal, steps, l.end[1])));
    yield* this.celebrate();
  }

  /** 다 됐다! 폴짝 뛰고 다시 길을 떠난다 */
  private *celebrate(): Act {
    this.on.face("chick", "cheer");
    this.on.face("pal", "cheer");
    this.cheer();
    yield* this.wait(0.42);
    this.finish();
  }

  /* 사과나무: 기린이 목을 숙여 병아리를 태우고 번쩍 들어 올린다 */

  private *apple(i: number): Act {
    const { l, chick, pal } = this;
    const { u, a, road } = l;
    const f = this.friends[i];
    const g = this.bodies[i];
    const neck = neckOf(f);
    yield* this.stepUp(g, a - GIRAFFE.neckX * u, road);
    this.cue("land", g.x, road);
    this.on.face(f.id, "happy");
    // 머리가 땅에 가까워질 때까지 목을 숙인다 (목이 짧으면 덜 내려온다)
    const down = Math.PI / 2 + Math.min(0.9, Math.asin(clamp((GIRAFFE.neckY - 0.42) / Math.max(0.3, neck), 0, 0.78)));
    yield* this.over(0.36, (k) => (g.bend = down * k));
    yield* this.until(this.settled);
    const seat = this.crown(i);
    yield* this.leap(chick, seat.x, seat.y, 0.3, 0.45);
    this.cue("sit", seat.x, seat.y, 0);
    chick.hold = () => this.crown(i);
    this.on.face("chick", "hungry");
    this.cue("rise", seat.x, seat.y);
    yield* this.over(0.5, (k) => (g.bend = down * (1 - k)));
    g.bend = 0;
    g.qv += 2.4;

    const head = this.crown(i);
    if (!f.right) {
      // 닿을까? 머리 위에서 폴짝폴짝 뛰어도 모자란다
      const beak = head.y - 0.98 * u;
      this.on.face(f.id, "hmm");
      this.on.short(f.id, { x0: a, y0: beak - 0.1 * u, x1: a, y1: road - l.rise + 0.3 * u });
      // 가장 크게 뛰어도 모자란 만큼의 절반까지만 오른다
      const need = beak - (road - l.rise + 0.25 * u);
      const jump = Math.sqrt(2 * GRAVITY * u * Math.min(need * 0.5, 0.5 * u));
      for (let k = 0; k < 2; k++) {
        chick.vy = jump;
        this.cue("tap", head.x, head.y, k);
        yield* this.wait(0.44);
      }
      yield* this.over(0.26, (k) => (g.bend = down * 0.8 * k));
      this.regroup(i);
      return;
    }

    // 톡! 사과 셋이 떨어진다: 병아리 · 단짝 · 기린이 하나씩
    this.cue("pick", this.apples[0].x, this.apples[0].y);
    this.won(i);
    this.tree.qv += 9;
    this.on.face("chick", "cheer");
    this.on.face("pal", "cheer");
    this.on.face(f.id, "happy");
    const [end0, end1] = l.end;
    const drops: [number, number][] = [
      [end0.x + 0.36 * u, 0.02],
      [end1.x + 0.36 * u, 0.1],
      [g.x - 1.15 * u, 0.18],
    ];
    drops.forEach(([x, s], k) => this.run("prop", this.after(s, this.drop(this.apples[k], x))));
    yield* this.wait(0.2);
    // 병아리는 목을 타고 주르륵 미끄러져 내려온다
    yield* this.over(0.22, (k) => (g.bend = 0.6 * k));
    this.run("prop", this.walk(pal, end1.x, 0.72));
    this.cue("slide", head.x, head.y);
    const from = { x: chick.x, y: chick.y };
    chick.hold = null;
    const hip = { x: g.x + 0.42 * u, y: road - 1.36 * u };
    yield* this.over(
      0.34,
      (k) => {
        chick.x = mix(from.x, hip.x, k);
        chick.y = mix(from.y, hip.y, k);
        chick.r = 0.5 * Math.sin(k * Math.PI * 0.5);
      },
      speedUp,
    );
    this.run("prop", this.over(0.4, (k) => (g.bend = 0.6 * (1 - k))));
    yield* this.leap(chick, end0.x, end0.y, 0.32, 0.3);
    this.cue("land", end0.x, end0.y);
    this.on.face("chick", "eating");
    this.on.face("pal", "eating");
    this.on.face(f.id, "eating");
    this.cue("munch", end0.x, end0.y);
    yield* this.over(0.6, (k) => this.apples.forEach((p) => (p.show = 1 - k)), linear);
    this.finish();
  }

  /** 떨어져서 통통 튄다 */
  private *drop(p: CompareBody, x: number): Act {
    const { road, u } = this.l;
    const from = { x: p.x, y: p.y };
    // 사과는 가운데가 자리라서 반지름만큼 위에 멈춘다
    const ground = road - 0.2 * u;
    yield* this.over(0.34, (k) => {
      p.x = mix(from.x, mix(from.x, x, 0.7), k);
      p.y = mix(from.y, ground, k * k);
      p.r = k * 2;
    }, linear);
    this.cue("tap", p.x, ground, 1);
    for (const [part, s, high] of [
      [1, 0.24, 0.42],
      [1, 0.14, 0.14],
    ] as const) {
      const x1 = part === 1 && high > 0.2 ? mix(from.x, x, 0.92) : x;
      const x2 = p.x;
      yield* this.over(s, (k) => {
        p.x = mix(x2, x1, k);
        p.y = ground - 4 * high * u * k * (1 - k);
        p.r += 0.04;
      }, linear);
    }
  }

  /* 굴: 작으면 쏙 들어가고, 크면 이마를 쿵 */

  private *hole(i: number): Act {
    const { l, chick, ball } = this;
    const { u, a, b, road, rise } = l;
    const f = this.friends[i];
    const c = this.bodies[i];
    const size = bodyOf(this.place, f);
    yield* this.stepUp(c, a - (0.62 * size + 0.55) * u, road);
    this.cue("land", c.x, road);

    if (!f.right) {
      this.on.face(f.id, "happy");
      yield* this.walk(c, a - 0.3 * size * u, 0.24, speedUp);
      const face = c.x;
      c.qv -= 5;
      this.cue("bonk", a, road - rise);
      this.on.face(f.id, "full");
      this.on.face("chick", "surprised");
      // 굴의 천장 높이를 친구 몸에 대 본다: 점선 위로 솟은 만큼이 안 들어간다
      this.on.short(f.id, { x0: a - 0.08 * u, y0: road - rise, x1: face - 0.62 * size * u, y1: road - rise });
      yield* this.over(0.2, (k) => (c.x = face - 0.22 * u * Math.sin(k * Math.PI * 0.5)), linear);
      // 끄응, 다시 밀어 봐도 머리가 천장에 걸린다
      for (let k = 0; k < 2; k++) {
        const x = c.x;
        this.cue("push", a, road - rise, k);
        yield* this.over(0.16, (t) => {
          c.x = mix(x, face + 0.05 * u, t);
          c.r = 0.1 * t;
        });
        yield* this.over(0.2, (t) => {
          c.x = mix(face + 0.05 * u, face - 0.12 * u, t);
          c.r = 0.1 * (1 - t);
          this.tree.q = 0.03 * Math.sin(t * TAU);
        });
      }
      this.regroup(i);
      return;
    }

    this.on.face(f.id, "happy");
    const inside = b - 0.5 * u;
    this.run("prop", this.after(0.16, this.oneShot(() => this.won(i))));
    this.phase = "won";
    yield* this.walk(c, inside, 0.46, linear);
    this.cue("pick", b, road);
    ball.hold = () => ({ x: c.x + 0.02 * u, y: c.y - 0.12 * u });
    yield* this.wait(0.08);
    this.on.face("chick", "happy");
    this.on.face("pal", "happy");
    yield* this.walk(c, a - 0.62 * u, 0.44, smooth);
    // 병아리에게 던져 주면 병아리가 머리로 통!
    ball.hold = null;
    c.qv += 3;
    const head = { x: chick.x + 0.1 * u, y: road - 1.0 * u };
    yield* this.leap(ball, head.x, head.y, 0.26, 0.5, 0);
    chick.qv += 5;
    this.cue("kick", head.x, head.y);
    this.on.face("chick", "cheer");
    this.on.face("pal", "cheer");
    this.on.face(f.id, "cheer");
    this.cheer(0.8);
    // 공이 앞서 굴러가고 모두 뒤따라간다
    yield* this.leap(ball, chick.x + 1.6 * u, road, 0.42, 0.9, 0);
    this.cue("roll", ball.x, road);
    this.finish();
  }

  private *oneShot(fn: () => void): Act {
    fn();
    yield* this.wait(0);
  }

  /** 공이 앞서 굴러 화면 밖으로 간다 */
  private *rollOn(): Act {
    const { ball } = this;
    const { w, u, road } = this.l;
    const x0 = ball.x;
    ball.y = road;
    yield* this.over(
      1.5,
      (k) => {
        ball.x = mix(x0, w + u, k);
        ball.r = (ball.x - x0) / (BALL * u);
      },
      linear,
    );
    ball.show = 0;
  }

  /** 되찾은 연이 병아리 위에서 따라오다가 하늘로 날아간다 */
  private *kiteAway(): Act {
    const { kite, chick } = this;
    const { u, w } = this.l;
    kite.hold = () => ({ x: chick.x + 0.2 * u, y: chick.y - 2 * u + 0.1 * u * Math.sin(this.t * 5) });
    yield* this.wait(PAN_S);
    kite.hold = null;
    const from = { x: kite.x, y: kite.y };
    yield* this.over(
      1.1,
      (k) => {
        kite.x = mix(from.x, from.x + 0.5 * w, k);
        kite.y = mix(from.y, -1.5 * u, k);
        kite.r = 0.4 * k;
      },
      speedUp,
    );
    kite.show = 0;
  }

  /* 널뛰기: 왼쪽 끝에 쿵 내려앉으면 오른쪽 끝의 둘이 튀어 오른다 */

  private *launch(i: number): Act {
    const { l, chick, pal, plank } = this;
    const { u, b, road, rise } = l;
    const f = this.friends[i];
    const c = this.bodies[i];
    const end = -1.02 * u;
    yield* this.until(this.settled);
    const seat = this.plankAt(end);
    this.on.face(f.id, "happy");
    yield* this.stepUp(c, seat.x, seat.y, 0.56, f.right ? 1.5 : 1.7);
    c.hold = () => this.plankAt(end);

    if (!f.right) {
      // 가벼우면 널이 조금 들썩할 뿐
      const kick = 0.18 + 0.5 * f.size * f.size;
      const high = 0.14 + 0.62 * f.size * f.size;
      this.cue("tap", seat.x, seat.y, 0);
      this.run("prop", this.dip(TILT * kick));
      for (const me of [chick, pal]) me.vy = Math.sqrt(2 * GRAVITY * high) * u;
      this.on.face("chick", "surprised");
      this.on.face(f.id, "hmm");
      const apex = this.plankAt(1.02 * u);
      this.on.short(f.id, { x0: b - 0.24 * u, y0: apex.y - high * u, x1: b - 0.24 * u, y1: road - rise });
      yield* this.wait(0.42);
      for (let k = 0; k < 2; k++) {
        c.vy = u * 4.4;
        yield* this.wait(0.29);
        this.cue("tap", seat.x, seat.y, k + 1);
        this.run("prop", this.dip(TILT * kick * 0.6));
        for (const me of [chick, pal]) me.vy = Math.sqrt(2 * GRAVITY * high * 0.4) * u;
        yield* this.wait(0.12);
      }
      yield* this.wait(0.12);
      this.regroup(i);
      return;
    }

    this.cue("thud", seat.x, road, 1);
    c.qv += 7;
    this.won(i);
    this.on.face("chick", "surprised");
    this.on.face("pal", "surprised");
    this.on.face(f.id, "cheer");
    this.run("prop", this.over(0.13, (k) => (plank.r = mix(TILT, -TILT, k)), speedUp));
    this.cue("fly", chick.x, chick.y);
    const top = road - rise;
    const spots = [b + 0.98 * u, b + 0.34 * u];
    yield* this.wait(0.05);
    yield* this.all(this.leap(chick, spots[0], top, 0.68, 0.95, 0.5), this.after(0.07, this.leap(pal, spots[1], top, 0.64, 0.7, 0.4)));
    this.cue("land", spots[0], top);
    this.on.face("chick", "cheer");
    this.on.face("pal", "cheer");
    this.cheer(0.9);
    yield* this.wait(0.36);
    // 언덕 너머 미끄럼틀로 슈웅. 단짝이 내려오는 동안 길을 떠난다
    this.cue("slide", spots[0], top);
    const down = (me: CompareBody, s: number, to: number) => {
      const x0 = me.x;
      return this.over(
        s,
        (k) => {
          me.x = mix(x0, to, k);
          me.y = slideY(l, me.x);
          me.r = 0.4 * Math.sin(clamp((me.x - l.lip) / (l.foot - l.lip), 0, 1) * Math.PI);
        },
        speedUp,
      );
    };
    this.run("prop", this.after(0.14, down(pal, 0.5, l.end[0].x - 0.5 * u)));
    yield* down(chick, 0.5, l.end[0].x);
    chick.r = 0;
    chick.qv += 4;
    this.cue("land", chick.x, road, 0);
    this.finish();
  }

  /** 널이 한쪽으로 들썩했다가 돌아온다 */
  private *dip(by: number): Act {
    yield* this.over(0.1, (k) => (this.plank.r = TILT - by * k), slowDown);
    yield* this.over(0.2, (k) => (this.plank.r = TILT - by * (1 - k)), speedUp);
  }

  /* 열기구: 가벼우면 둥실 떠서 나무에 걸린 연을 내려 온다 */

  private *fly(i: number): Act {
    const { l, balloon, kite, chick } = this;
    const { u, a, road, rise } = l;
    const f = this.friends[i];
    const c = this.bodies[i];
    const deep = (f.right ? BASKET.light : BASKET.heavy) * u;
    const floor = () => ({ x: balloon.x, y: balloon.y - deep });
    this.on.face(f.id, "happy");
    yield* this.stepUp(c, a, road - deep, 0.52, f.right ? 1.1 : 0.9);
    c.hold = floor;

    if (!f.right) {
      this.cue("thud", a, road, 0.55 + 0.45 * f.mass);
      balloon.qv += 5;
      this.on.short(f.id, null);
      this.on.face(f.id, "hmm");
      this.on.face("chick", "surprised");
      // 끙차, 끙차. 풍선이 당겨도 바구니가 꼼짝하지 않는다
      for (let k = 0; k < 3; k++) {
        this.cue("creak", a, road - 1.6 * u, k);
        yield* this.over(0.2, (t) => (balloon.bend = t), slowDown);
        yield* this.over(0.17, (t) => (balloon.bend = 1 - t), speedUp);
        balloon.qv += 1.6;
      }
      this.on.face(f.id, "full");
      yield* this.wait(0.12);
      this.regroup(i);
      return;
    }

    this.cue("float", a, road);
    balloon.qv -= 2;
    yield* this.wait(0.1);
    this.won(i);
    this.on.face(f.id, "cheer");
    const up = rise - 0.62 * u;
    const over = kite.x - 0.86 * u - a;
    yield* this.over(0.95, (k) => {
      balloon.y = road - up * k;
      balloon.x = a + over * smooth(clamp((k - 0.25) / 0.75, 0, 1));
      balloon.r = 0.05 * Math.sin(k * TAU);
    });
    // 연을 톡 빼서 데리고 내려온다
    this.cue("pick", kite.x, kite.y);
    this.tree.qv += 6;
    kite.hold = () => ({ x: balloon.x + 0.86 * u, y: balloon.y - 0.66 * u });
    this.on.face("chick", "cheer");
    this.on.face("pal", "cheer");
    this.cheer(0.9);
    yield* this.over(0.75, (k) => {
      balloon.y = road - up * (1 - k);
      balloon.x = a + over * (1 - smooth(clamp(k / 0.8, 0, 1)));
      balloon.r = -0.05 * Math.sin(k * TAU);
      kite.r = mix(0.5, 0, k);
    });
    balloon.r = 0;
    balloon.qv += 2.5;
    this.cue("land", a, road);
    // 연이 병아리 머리 위로 날아오른다
    const from = { x: kite.x, y: kite.y };
    kite.hold = null;
    yield* this.over(0.34, (k) => {
      kite.x = mix(from.x, chick.x + 0.2 * u, k);
      kite.y = mix(from.y, chick.y - 2.0 * u, k);
    });
    kite.hold = () => ({ x: chick.x + 0.2 * u, y: chick.y - 2.0 * u });
    this.finish();
  }

  /* 연못: 넓은 등에는 둘이 다 타고, 좁은 등에서는 단짝이 미끄러진다 */

  private *raft(i: number): Act {
    const { l, chick, pal } = this;
    const { u, a, b, water } = l;
    const f = this.friends[i];
    const t = this.bodies[i];
    const wide = shellOf(f) * u;
    const level = water + TURTLE.sink * u;
    // 좁은 등에서는 단짝이 미끄러지므로 둑과의 사이를 비워 둔다
    yield* this.stepUp(t, a + wide / 2 + (f.right ? 0.18 : 0.92) * u, level, 0.5, 0.7);
    this.cue("splash", t.x, water, 0.6);
    this.on.face(f.id, "happy");
    const bob = () => 0.035 * u * Math.sin(this.t * 4.2);
    this.run("float", this.afloat(t, level, bob));
    const seat = (dx: number) => () => ({ x: t.x + dx, y: t.y - (domeOf(f) - 0.02) * u * (1 - clamp(t.q, -0.3, 0.3)) });
    yield* this.until(this.settled);

    const hopOn = function* (this: CompareStage, me: CompareBody, dx: number): Act {
      const p = seat(dx)();
      yield* this.leap(me, p.x, p.y, 0.3, 0.4);
      me.hold = seat(dx);
      t.qv += 3.4;
      this.cue("sit", p.x, p.y, 1);
    }.bind(this);

    if (!f.right) {
      yield* hopOn(chick, 0.06 * u);
      // 단짝이 앉을 자리가 모자라서 끝에 걸쳤다가 미끄러진다
      const edge = -wide / 2 + 0.06 * u;
      yield* hopOn(pal, edge);
      this.on.face("pal", "surprised");
      this.cue("wobble", pal.x, pal.y);
      const top = seat(0)().y;
      const side = t.x - wide / 2;
      this.on.short(f.id, { x0: Math.min(side - 0.3 * u, t.x + wide / 2 - TURTLE.room * u), y0: top, x1: side, y1: top });
      yield* this.over(0.46, (k) => (pal.r = -0.3 * k + 0.16 * Math.sin(k * TAU * 2)), linear);
      const sink = 0.5 * u;
      yield* this.leap(pal, side - 0.44 * u, water + sink, 0.28, 0.12, 0.5);
      pal.sunk = sink;
      this.cue("splash", pal.x, water, 1);
      this.on.face("pal", "full");
      this.on.face("chick", "surprised");
      const y = pal.y;
      yield* this.over(0.5, (k) => {
        const by = 0.1 * u * Math.sin(k * TAU * 1.5);
        pal.y = y + by;
        pal.sunk = sink + by;
      }, linear);
      this.regroup(i);
      return;
    }

    yield* this.all(hopOn(chick, 0.46 * u), this.after(0.17, hopOn(pal, -0.4 * u)));
    this.won(i);
    this.on.face(f.id, "cheer");
    this.on.face("chick", "happy");
    this.on.face("pal", "happy");
    this.cue("swim", t.x, water);
    const x0 = t.x;
    const x1 = b - wide / 2 - 0.12 * u;
    yield* this.over(0.95, (k) => {
      t.x = mix(x0, x1, k);
      t.step = k * TAU * 2.2;
      t.gait = Math.min(1, k * 8, (1 - k) * 8);
    });
    t.gait = 0;
    yield* this.all(
      this.leap(chick, l.end[0].x, l.end[0].y, 0.34, 0.5),
      this.after(0.12, this.leap(pal, l.end[1].x, l.end[1].y, 0.34, 0.5)),
    );
    this.cue("land", l.end[0].x, l.end[0].y, 0);
    yield* this.celebrate();
  }

  /** 물 위에서 일렁인다 */
  private *afloat(b: CompareBody, level: number, bob: () => number): Act {
    for (;;) {
      b.y = level + bob();
      yield;
    }
  }
}

