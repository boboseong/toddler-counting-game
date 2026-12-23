import {
  ADVENTURE_BABIES,
  ADVENTURE_KINDS,
  ADVENTURE_MAPS,
  ADVENTURE_PALS,
  ADVENTURE_RULES,
  GAME_IDS,
  MAX_LEVELS,
  adventureBaby,
  isFollowGame,
  pick,
  shuffle,
  type AdventureMapId,
  type AdventureStepKind,
  type GameId,
} from "./data";

/*
 * 모험 떠나기의 규칙 (화면과 상관없는 계산만. 진행은 App.tsx, 그림은 components/adventure.tsx).
 *
 * 길: 출발 → 정류장 1 → 사이 놀이 → 정류장 2 → 사이 놀이 → … → 마지막 정류장 → 둥지
 * - 떠날 때 아이가 지도를 고른다. 지도마다 세 갈래 길이 놓인 정류장이 다르다 (data.ts 의 ADVENTURE_MAPS)
 * - 정류장마다 다른 놀이가 나오고, 그 놀이 안에서 쉬운 단계부터 계단처럼 올라간다 (stopLadder)
 * - 모든 정류장이 갈림길이다: 놀이가 둘 또는 셋 놓이고, 아이가 그 가운데 한 길을 고른다
 * - 정류장 사이에서는 톡톡 세기·거품 팡팡을 한다. 첫째 정류장 뒤에는 한 판, 그 뒤로는 두 판 (restRounds)
 * - 어려워한 판 다음에는 같은 단계를 '도와주는 판'(같이 하는 판)으로 한 번 더 하고 다음으로 넘어간다
 * - 알은 처음부터 길 끝의 둥지에 있다. 정류장을 끝낼 때마다 거기서 기다리던 친구가 줄지어 따라오고(joinedFriends) 알에 금이 간다.
 *   둥지에서 알을 두드리면 아기 친구가 나온다 (pickAdventureBaby). 어려워한 판이 있어도 알은 꼭 깨진다
 */

/** 정류장에서 내는 한 판 */
export interface AdventureStep {
  kind: AdventureStepKind;
  level: number;
}

/**
 * 지도 위의 자리: 출발 · stop 번째(0부터) 정류장의 side 쪽 길(갈림길이 아니면 0) ·
 * stop 번째 정류장 뒤의 사이 놀이 자리 · 둥지 (길의 끝. 코드에서는 예전 이름 그대로 chest)
 */
export type MapSpot =
  | { at: "home" }
  | { at: "stop"; stop: number; side: number }
  | { at: "rest"; stop: number }
  | { at: "chest" };

/** stop 번째 정류장으로 가기 바로 앞의 자리 (출발 또는 앞 정류장 뒤의 사이 놀이 자리). 갈림길은 여기서 갈라진다 */
export function spotBefore(stop: number): MapSpot {
  return stop <= 0 ? { at: "home" } : { at: "rest", stop: stop - 1 };
}

/** stop 번째 정류장을 지나 다시 만나는 자리 (사이 놀이 자리 또는 둥지) */
export function spotAfter(stop: number, stops: number): MapSpot {
  return stop >= stops - 1 ? { at: "chest" } : { at: "rest", stop };
}

/** 길을 따라 몇 번째 칸인지: 출발 0, 정류장 i 는 1 + 2i, 그 뒤의 사이 놀이 자리는 2 + 2i, 둥지는 2 × 정류장 수 */
export function spotIndex(spot: MapSpot, stops: number): number {
  switch (spot.at) {
    case "home":
      return 0;
    case "stop":
      return 1 + spot.stop * 2;
    case "rest":
      return 2 + spot.stop * 2;
    case "chest":
      return stops * 2;
  }
}

/**
 * i 번째 정류장에서 하는(할) 놀이. 갈림길인데 아직 길을 고르지 않았으면 null.
 * picks 는 정류장마다 고른 쪽 (갈림길이 아니면 0, 아직 안 고른 갈림길은 -1)
 */
export function stopGame(stops: GameId[][], picks: number[], i: number): GameId | null {
  const opts = stops[i];
  if (!opts || opts.length === 0) return null;
  if (opts.length === 1) return opts[0];
  const k = picks[i];
  return Number.isInteger(k) && k >= 0 && k < opts.length ? opts[k] : null;
}

/** 정류장마다 고른 쪽의 처음 값: 갈림길이 아니면 0, 갈림길은 아직 안 골랐으니 -1 */
export function freshPicks(stops: GameId[][]): number[] {
  return stops.map((opts) => (opts.length > 1 ? -1 : 0));
}

/** 이 단계를 하는 아이에게 kind 판을 어느 단계로 낼지 */
export function adventureLevel(kind: AdventureStepKind, level: number, max: number): number {
  switch (kind) {
    case "easy":
      return Math.max(1, Math.floor(level / 2));
    case "familiar":
      return Math.max(1, level - 1);
    case "current":
      return level;
    case "next":
      return Math.min(max, level + 1);
  }
}

/** stop 번째(0부터) 정류장의 판 모양. 마지막 정류장만 '다음 단계' 판이 있다 */
export function ladderShape(stop: number, stops: number): AdventureStepKind[] {
  if (stop >= stops - 1) return ADVENTURE_RULES.last;
  const shapes = ADVENTURE_RULES.ladders;
  return shapes[Math.min(stop, shapes.length - 1)];
}

/**
 * 정류장의 계단: 그 놀이의 지금 단계(level)를 기준으로 판마다 낼 단계.
 * 맨 위 단계라 '다음 단계'가 없으면 쉬운 단계 · 익숙한 단계 · 지금 단계로 낸다.
 * 정류장에 들어설 때 한 번 정하고, 그 정류장에서는 도중에 단계가 바뀌어도 그대로 쓴다.
 */
export function stopLadder(level: number, max: number, stop: number, stops: number): AdventureStep[] {
  let shape = ladderShape(stop, stops);
  if (shape.includes("next") && level >= max) {
    shape = shape.map((k, i) => (k === "next" ? "current" : k === "current" && i > 0 ? "familiar" : k));
  }
  return shape.map((kind) => ({ kind, level: adventureLevel(kind, level, max) }));
}

/** 모험 하나의 판 수 (사이 놀이는 빼고) */
export function adventureRounds(stops: number): number {
  let n = 0;
  for (let s = 0; s < stops; s++) n += ladderShape(s, stops).length;
  return n;
}

/**
 * stop 번째(0부터) 정류장을 끝낸 뒤에 하는 사이 놀이(톡톡 세기·거품 팡팡)의 판 수.
 * 첫째 정류장 뒤에는 한 판, 그 뒤로는 두 판: 애쓴 것이 쌓인 만큼 더 오래 논다 (세 판은 너무 길다)
 */
export function restRounds(stop: number): number {
  const r = ADVENTURE_RULES.restRounds;
  return r[Math.max(0, Math.min(stop, r.length - 1))];
}

/** 모험 하나에서 하는 사이 놀이의 판 수 (마지막 정류장 뒤에는 둥지라 없다) */
export function adventureRestRounds(stops: number): number {
  let n = 0;
  for (let s = 0; s < stops - 1; s++) n += restRounds(s);
  return n;
}

const mean = (xs: number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

/** 놀이를 정류장에 놓아 볼 때 처음부터 다시 놓아 보는 번 수 (pickAdventureStops) */
const ARRANGE_TRIES = 12;

/**
 * 이번 모험의 정류장 놀이를 고른다. 모든 정류장이 갈림길이라 정류장마다 놀이를 ways 개(둘 또는 셋) 놓고,
 * 아이가 그 가운데 하나를 고른다.
 * - 최근 모험에서 한 놀이(recent, 새것이 앞: 아이가 고른 놀이)는 피해서, 늘 고르는 놀이만 나오지 않고
 *   모험을 몇 번 하면 모든 놀이가 골고루 나온다
 * - 갈래(세기 · 숫자 · 양 견주기 · 크기와 길이 견주기)를 골고루 넣고, 한 갈림길의 놀이들은 될수록 갈래가 다르게
 *   (고르는 맛이 나게), 이어지는 정류장도 될수록 갈래가 다르게 놓는다
 * - 첫 정류장은 될수록 고른 놀이 가운데 단계가 가장 높은 놀이 (가장 많이 깨 본 놀이: 쉬운 판 하나로 가볍게 출발)
 * - 마지막 정류장은 될수록 위 단계가 남아 있는 놀이 ('다음 단계' 판을 낼 수 있게)
 * 돌려주는 값은 정류장마다의 놀이 (길이 갈라지는 수만큼)
 */
export function pickAdventureStops(o: {
  levels: Record<GameId, number>;
  /** 놀이마다 마지막으로 논 날 (한 번도 안 한 놀이는 없다) */
  played: Partial<Record<GameId, string>>;
  recent: GameId[];
  stops: number;
  /** 정류장마다 갈라지는 길의 수 (앞에서부터. 없으면 둘) */
  ways: number[];
  /** 부모님이 숨긴 놀이 (정류장에 놓지 않는다) */
  hidden?: readonly GameId[];
}): GameId[][] {
  const pool = GAME_IDS.filter((g) => !isFollowGame(g) && !o.hidden?.includes(g));
  const stops = Math.max(1, Math.min(o.stops, pool.length));
  // 정류장마다 놓을 놀이 수 (하나에서 셋). 놀이가 모자라면 갈래가 가장 많은 정류장부터 (뒤쪽부터) 한 갈래씩 줄인다
  const sizes = Array.from({ length: stops }, (_, i) => Math.max(1, Math.min(3, Math.floor(o.ways[i] ?? 2))));
  let need = sizes.reduce((a, b) => a + b, 0);
  while (need > pool.length) {
    const most = Math.max(...sizes);
    if (most <= 1) break;
    sizes[sizes.lastIndexOf(most)] -= 1;
    need -= 1;
  }
  // 최근에 한 놀이는 빼되, 고를 놀이가 모자라지 않을 만큼만 뺀다 (오래된 것부터 다시 넣는다)
  const avoid = o.recent.filter((g) => pool.includes(g)).slice(0, Math.max(0, Math.min(ADVENTURE_RULES.recentKeep, pool.length - need)));
  const fresh = shuffle(pool.filter((g) => !avoid.includes(g)));

  // 갈래를 돌아가며 하나씩 고른다 (갈래가 골고루 섞이게)
  const byKind = new Map<string, GameId[]>();
  for (const g of fresh) {
    const k = ADVENTURE_KINDS[g] ?? g;
    byKind.set(k, [...(byKind.get(k) ?? []), g]);
  }
  const groups = shuffle([...byKind.values()]);
  const picked: GameId[] = [];
  for (let round = 0; picked.length < need && groups.some((gs) => gs.length > round); round++) {
    for (const gs of groups) {
      if (picked.length >= need) break;
      if (gs[round]) picked.push(gs[round]);
    }
  }

  // 차례대로 늘어놓은 놀이를 정류장마다 나눈다
  const slotOf: number[] = sizes.flatMap((n, i) => Array.from({ length: n }, () => i));
  const toSlots = (order: GameId[]): GameId[][] => {
    const slots: GameId[][] = [];
    let at = 0;
    for (const n of sizes) {
      slots.push(order.slice(at, at + n));
      at += n;
    }
    return slots;
  };
  const top = Math.max(...picked.map((g) => o.levels[g]));
  const sameKind = (a: GameId, b: GameId) => ADVENTURE_KINDS[a] === ADVENTURE_KINDS[b];
  const score = (order: GameId[]): number => {
    const slots = toSlots(order);
    const first = slots[0];
    const last = slots[slots.length - 1];
    let sc = 0;
    sc += 100 * mean(first.map((g) => (o.levels[g] === top ? 1 : 0)));
    sc += 40 * mean(first.map((g) => o.levels[g] / top));
    sc += 10 * mean(first.map((g) => (o.played[g] !== undefined ? 1 : 0)));
    if (slots.length > 1) sc += 50 * mean(last.map((g) => (o.levels[g] < MAX_LEVELS[g] ? 1 : 0)));
    for (let i = 0; i < slots.length; i++) {
      // 한 갈림길의 놀이들은 갈래가 달라야 고르는 맛이 난다
      const opts = slots[i];
      for (let a = 0; a < opts.length; a++) {
        for (let b = a + 1; b < opts.length; b++) if (sameKind(opts[a], opts[b])) sc -= 30;
      }
      // 이어지는 정류장: 어느 길로 가든 같은 갈래가 이어지지 않게
      if (i > 0) {
        sc -= 20 * mean(slots[i - 1].flatMap((a) => opts.map((b) => (sameKind(a, b) ? 1 : 0))));
      }
    }
    return sc;
  };

  // 놓는 차례는 모두 따져 보기에는 너무 많아서, 아무렇게나 놓은 다음 다른 정류장의 두 놀이를 맞바꿔
  // 나아지는 동안 바꿔 나간다. 이것을 몇 번 처음부터 다시 해서 가장 나은 것을 고른다 (같으면 먼저 찾은 것: 섞은 차례라 아무것이나)
  let best = picked;
  let bestScore = -Infinity;
  for (let t = 0; t < ARRANGE_TRIES; t++) {
    const order = shuffle(picked);
    let sc = score(order);
    for (let improved = true; improved; ) {
      improved = false;
      for (let a = 0; a < order.length; a++) {
        for (let b = a + 1; b < order.length; b++) {
          if (slotOf[a] === slotOf[b]) continue;
          [order[a], order[b]] = [order[b], order[a]];
          const next = score(order);
          if (next > sc + 1e-9) {
            sc = next;
            improved = true;
          } else {
            [order[a], order[b]] = [order[b], order[a]];
          }
        }
      }
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = order;
    }
  }
  return toSlots(best);
}

/* ---------- 알과 친구들 ---------- */

/** 지도마다 만난 아기 친구 (id, 만난 차례대로) */
export type HatchedBabies = Partial<Record<AdventureMapId, string[]>>;

/** 만난 아기 친구 모두 (지도 차례로) */
export function hatchedList(hatched: HatchedBabies): string[] {
  return ADVENTURE_MAPS.flatMap((m) => hatched[m.id] ?? []);
}

/**
 * 이번 모험의 알에 든 아기 친구 (id). 이 지도에서 아직 못 만난 친구 가운데 하나를 고르고,
 * 다 만났으면 만났던 친구 가운데 하나가 다시 나온다 (바로 앞에 나온 친구는 빼고)
 */
export function pickAdventureBaby(map: AdventureMapId, hatched: HatchedBabies): string {
  const all = ADVENTURE_BABIES[map].map((b) => b.id);
  const met = hatched[map] ?? [];
  const unmet = all.filter((id) => !met.includes(id));
  if (unmet.length > 0) return pick(unmet);
  return pick(all, met[met.length - 1]);
}

/**
 * 정류장마다 기다리는 친구 (그림 열쇠. 갈림길이면 길마다 하나씩). 그 정류장을 끝내면 줄지어 따라온다.
 * 알에서 나온 친구들이 먼저 서고 (이번 알에 든 친구는 빼고), 모자라면 ADVENTURE_PALS 의 동물이 채운다
 */
export function pickAdventureFriends(stops: GameId[][], hatched: HatchedBabies, baby: string): string[][] {
  const need = stops.reduce((n, opts) => n + opts.length, 0);
  const babies = shuffle(hatchedList(hatched).filter((id) => id !== baby))
    .map((id) => adventureBaby(id)?.emoji)
    .filter((e): e is string => e !== undefined);
  const pals = shuffle(ADVENTURE_PALS);
  // 처음 몇 번은 알에서 나온 친구가 한둘뿐이라, 다른 동물 사이에 섞여 서게 한 번 더 섞는다
  const line = shuffle([...babies, ...pals].slice(0, need));
  let at = 0;
  return stops.map((opts) => opts.map(() => line[at++ % line.length]));
}

/** 줄지어 따라오는 친구들 (끝낸 정류장에서 기다리던 친구, 따라온 차례대로) */
export function joinedFriends(friends: string[][], picks: number[], done: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < Math.min(done, friends.length); i++) {
    const f = friends[i]?.[Math.max(0, picks[i] ?? 0)] ?? friends[i]?.[0];
    if (f) out.push(f);
  }
  return out;
}

/** 저장된 '기다리는 친구'가 정류장 모양과 맞는지 (맞지 않으면 새로 고른다) */
export function friendsFit(friends: unknown, stops: GameId[][]): friends is string[][] {
  return (
    Array.isArray(friends) &&
    friends.length === stops.length &&
    friends.every(
      (opts, i) => Array.isArray(opts) && opts.length === stops[i].length && opts.every((e) => typeof e === "string" && e.length > 0),
    )
  );
}
