import {
  ADVENTURE_KINDS,
  ADVENTURE_RULES,
  GAME_IDS,
  MAX_LEVELS,
  isFollowGame,
  shuffle,
  type AdventureStepKind,
  type GameId,
} from "./data";

/*
 * 모험 떠나기의 규칙 (화면과 상관없는 계산만. 진행은 App.tsx, 그림은 components/adventure.tsx).
 *
 * 길: 출발 → 정류장 1 → 쉼터 → 정류장 2 → 쉼터 → … → 마지막 정류장 → 보물 상자
 * - 정류장마다 다른 놀이가 나오고, 그 놀이 안에서 쉬운 단계부터 계단처럼 올라간다 (stopLadder)
 * - 쉼터에서는 톡톡 세기·거품 팡팡을 한 판 한다
 * - 어려워한 판 다음에는 같은 단계를 '도와주는 판'(같이 하는 판)으로 한 번 더 하고 다음으로 넘어간다
 */

/** 정류장에서 내는 한 판 */
export interface AdventureStep {
  kind: AdventureStepKind;
  level: number;
}

/** 길 위의 자리 번호: 출발 0, 정류장 i(0부터)는 1 + 2i, 그 뒤의 쉼터는 2 + 2i, 보물 상자는 2 × 정류장 수 */
export function stopNode(stop: number): number {
  return 1 + stop * 2;
}

export function restNode(stop: number): number {
  return 2 + stop * 2;
}

export function treasureNode(stops: number): number {
  return stops * 2;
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

/** 모험 하나의 판 수 (쉬는 판은 빼고) */
export function adventureRounds(stops: number): number {
  let n = 0;
  for (let s = 0; s < stops; s++) n += ladderShape(s, stops).length;
  return n;
}

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest]));
}

/**
 * 이번 모험의 정류장 놀이를 고른다 (아이나 부모가 고르지 않는다).
 * - 최근 모험에 나온 놀이(recent, 새것이 앞)는 피해서, 모험을 몇 번 하면 모든 놀이가 골고루 나온다
 * - 될수록 갈래(세기 · 숫자 · 양 견주기 · 크기 차례)가 다른 놀이를 넣고, 같은 갈래가 이어 나오지 않게 놓는다
 * - 첫 정류장은 고른 놀이 가운데 단계가 가장 높은 놀이 (가장 많이 깨 본 놀이: 쉬운 판 하나로 가볍게 출발)
 * - 마지막 정류장은 될수록 위 단계가 남아 있는 놀이 ('다음 단계' 판을 낼 수 있게)
 */
export function pickAdventureGames(o: {
  levels: Record<GameId, number>;
  /** 놀이마다 마지막으로 논 날 (한 번도 안 한 놀이는 없다) */
  played: Partial<Record<GameId, string>>;
  recent: GameId[];
  stops: number;
}): GameId[] {
  const pool = GAME_IDS.filter((g) => !isFollowGame(g));
  const stops = Math.max(1, Math.min(o.stops, pool.length));
  // 최근에 나온 놀이는 빼되, 고를 놀이가 모자라지 않을 만큼만 뺀다 (오래된 것부터 다시 넣는다)
  const avoid = o.recent.filter((g) => pool.includes(g)).slice(0, Math.min(ADVENTURE_RULES.recentKeep, pool.length - stops));
  const fresh = shuffle(pool.filter((g) => !avoid.includes(g)));

  const picked: GameId[] = [];
  const kinds = new Set<string>();
  // 갈래가 겹치지 않는 놀이부터, 모자라면 겹쳐도 넣는다
  for (const g of fresh) {
    if (picked.length >= stops) break;
    const k = ADVENTURE_KINDS[g] ?? g;
    if (kinds.has(k)) continue;
    kinds.add(k);
    picked.push(g);
  }
  for (const g of fresh) {
    if (picked.length >= stops) break;
    if (!picked.includes(g)) picked.push(g);
  }

  const top = Math.max(...picked.map((g) => o.levels[g]));
  let best = picked;
  let bestScore = -Infinity;
  for (const order of permutations(picked)) {
    const first = order[0];
    const last = order[order.length - 1];
    let score = Math.random();
    if (o.levels[first] === top) score += 100;
    if (o.played[first] !== undefined) score += 10;
    if (order.length > 1 && o.levels[last] < MAX_LEVELS[last]) score += 50;
    for (let i = 1; i < order.length; i++) {
      if (ADVENTURE_KINDS[order[i]] === ADVENTURE_KINDS[order[i - 1]]) score -= 20;
    }
    if (score > bestScore) {
      bestScore = score;
      best = order;
    }
  }
  return best;
}
