import {
  ADVENTURE_MAP_IDS,
  ELEVATOR_TOP,
  FOLLOW_GAMES,
  GAME_IDS,
  LEVELS_VERSION,
  clampLevel,
  levelFromOld,
  type GameId,
} from "../lib/data";
import type { Progress } from "../hooks/useProgress";

/**
 * 계정에 올리는 진행 기록의 모양과 두 폰의 기록을 합치는 규칙.
 *
 * 진행 기록(Progress) 가운데 폰끼리 함께 쓰는 것만 '칸'(path → 값)으로 펼쳐서(flatten) 다룬다.
 * 합치기는 세 갈래(merge3)로 한다: 지난번에 맞춘 것(base) · 이 폰(local) · 계정(remote).
 * - 한쪽만 바뀐 칸은 바뀐 쪽을 쓴다
 * - 둘 다 바뀐 칸은 칸마다 정한 규칙(RULES)으로 고른다
 * - 세는 칸(별, 논 판 수 …)은 base 에서 양쪽이 늘린 만큼을 모두 더한다 (두 번 세지 않는다)
 */

/** 칸 하나의 값 (JSON 으로 저장되는 것) */
export type Val = null | number | string | boolean | Val[] | { [k: string]: Val };
export type Flat = Record<string, Val>;
/** 칸마다 마지막으로 바뀐 때 (ms). 둘 다 바뀐 칸에서 '나중에 바꾼 쪽'을 고를 때 쓴다 */
export type Stamps = Record<string, number>;

/**
 * - count: 세는 수. 양쪽이 늘린 만큼을 더한다
 * - max: 더 큰 쪽 (날짜 문자열도)
 * - union: 둘을 합친 목록 (한쪽에만 있어도 남는다)
 * - lww: 나중에 바꾼 쪽
 * - lwwMax: 나중에 바꾼 쪽, 언제 바꿨는지 모르면 더 큰 쪽
 */
export type Rule = "count" | "max" | "union" | "lww" | "lwwMax";

const TOP: [keyof Progress, Rule][] = [
  ["stars", "count"],
  ["totalRounds", "count"],
  ["adventuresDone", "count"],
  ["jar", "lww"],
  ["shiny", "max"],
  ["stickers", "union"],
  ["buddy", "lww"],
  ["scene", "lww"],
  ["adventure", "lww"],
  ["adventureRecent", "lww"],
  ["sessionMin", "lww"],
  ["pororoChance", "lww"],
  ["cyclePace", "lww"],
  ["adventureStops", "lww"],
  ["hiddenGames", "lww"],
  ["groupTap", "lww"],
  ["homeView", "lww"],
  ["byeDay", "lww"],
  ["playReset", "max"],
];

/** 함께 쓰는 칸과 그 규칙 */
export const RULES: Record<string, Rule> = (() => {
  const r: Record<string, Rule> = {};
  for (const [k, rule] of TOP) r[k] = rule;
  for (const g of GAME_IDS) {
    r[`levels.${g}`] = "lwwMax";
    r[`levelDays.${g}`] = "max";
    r[`bestLevels.${g}`] = "max";
  }
  // 톡톡 세기 · 거품 팡팡에서 고른 단계 (null = 자동): 나중에 고른 쪽
  for (const g of FOLLOW_GAMES) r[`followLevels.${g}`] = "lww";
  for (const m of ADVENTURE_MAP_IDS) {
    r[`adventureMaps.${m}`] = "count";
    r[`adventureBabies.${m}`] = "union";
  }
  for (let i = 0; i <= ELEVATOR_TOP; i++) r[`elevatorRides.${i}`] = "count";
  return r;
})();

export const PATHS = Object.keys(RULES);

function clone<T>(v: T): T {
  return v === undefined ? (null as T) : (JSON.parse(JSON.stringify(v)) as T);
}

/** 진행 기록에서 함께 쓰는 칸만 펼친다 (없는 값은 null) */
export function flatten(p: Progress): Flat {
  const out: Flat = {};
  for (const [k] of TOP) out[k] = clone((p[k] ?? null) as Val);
  for (const g of GAME_IDS) {
    out[`levels.${g}`] = p.levels[g] ?? null;
    out[`levelDays.${g}`] = p.levelDays[g] ?? null;
    out[`bestLevels.${g}`] = p.bestLevels[g] ?? null;
  }
  for (const g of FOLLOW_GAMES) out[`followLevels.${g}`] = p.followLevels?.[g] ?? null;
  for (const m of ADVENTURE_MAP_IDS) {
    out[`adventureMaps.${m}`] = p.adventureMaps[m] ?? 0;
    out[`adventureBabies.${m}`] = clone(p.adventureBabies[m] ?? []);
  }
  for (let i = 0; i <= ELEVATOR_TOP; i++) out[`elevatorRides.${i}`] = p.elevatorRides[i] ?? 0;
  return out;
}

/** 펼친 칸을 진행 기록에 다시 넣는다 (함께 쓰지 않는 것은 p 그대로). 결과는 normalize 를 거쳐 쓴다 */
export function unflatten(p: Progress, f: Flat): Partial<Progress> {
  const next: Record<string, unknown> = { ...p };
  for (const [k] of TOP) if (k in f) next[k] = clone(f[k]);
  const levels = { ...p.levels };
  const levelDays: Partial<Record<GameId, string>> = { ...p.levelDays };
  const bestLevels: Partial<Record<GameId, number>> = { ...p.bestLevels };
  for (const g of GAME_IDS) {
    const lv = f[`levels.${g}`];
    if (typeof lv === "number") levels[g] = lv;
    const d = f[`levelDays.${g}`];
    if (typeof d === "string") levelDays[g] = d;
    else if (`levelDays.${g}` in f) delete levelDays[g];
    const b = f[`bestLevels.${g}`];
    if (typeof b === "number") bestLevels[g] = b;
    else if (`bestLevels.${g}` in f) delete bestLevels[g];
  }
  const followLevels: Partial<Record<GameId, number>> = { ...p.followLevels };
  for (const g of FOLLOW_GAMES) {
    const l = f[`followLevels.${g}`];
    if (typeof l === "number" && l > 0) followLevels[g] = l;
    else if (`followLevels.${g}` in f) delete followLevels[g];
  }
  const adventureMaps: Record<string, number> = { ...p.adventureMaps };
  const adventureBabies: Record<string, string[]> = { ...p.adventureBabies } as Record<string, string[]>;
  for (const m of ADVENTURE_MAP_IDS) {
    const n = f[`adventureMaps.${m}`];
    if (typeof n === "number") {
      if (n > 0) adventureMaps[m] = n;
      else delete adventureMaps[m];
    }
    const b = f[`adventureBabies.${m}`];
    if (Array.isArray(b)) {
      if (b.length > 0) adventureBabies[m] = b.filter((x): x is string => typeof x === "string");
      else delete adventureBabies[m];
    }
  }
  const rides = [...p.elevatorRides];
  for (let i = 0; i <= ELEVATOR_TOP; i++) {
    const n = f[`elevatorRides.${i}`];
    if (typeof n === "number") {
      while (rides.length <= i) rides.push(0);
      rides[i] = n;
    }
  }
  while (rides.length > 0 && rides[rides.length - 1] === 0) rides.pop();
  next.levels = levels;
  next.levelDays = levelDays;
  next.bestLevels = bestLevels;
  next.followLevels = followLevels;
  next.adventureMaps = adventureMaps;
  next.adventureBabies = adventureBabies;
  next.elevatorRides = rides;
  return next as Partial<Progress>;
}

export function same(a: Val | undefined, b: Val | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/** 두 펼친 기록에서 값이 다른 칸 */
export function changedPaths(a: Flat, b: Flat): string[] {
  return PATHS.filter((k) => !same(a[k], b[k]));
}

function bigger(a: Val, b: Val): Val {
  if (a === null) return b;
  if (b === null) return a;
  if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
  if (typeof a === "string" && typeof b === "string") return a >= b ? a : b;
  return a;
}

function joined(a: Val, b: Val, numeric: boolean): Val {
  const la = Array.isArray(a) ? a : [];
  const lb = Array.isArray(b) ? b : [];
  const out = [...la];
  for (const x of lb) if (!out.some((y) => same(y, x))) out.push(x);
  if (numeric) (out as number[]).sort((x, y) => x - y);
  return out;
}

export interface Merged {
  flat: Flat;
  ts: Stamps;
}

/**
 * 세 갈래 합치기. base 는 지난번에 local 과 remote 가 같았던 때의 값 (처음이면 기본값).
 * lts / rts: local · remote 쪽 칸마다 바뀐 때
 */
export function merge3(base: Flat, local: Flat, remote: Flat, lts: Stamps, rts: Stamps): Merged {
  const flat: Flat = {};
  const ts: Stamps = {};
  for (const k of PATHS) {
    const rule = RULES[k];
    const b = base[k] ?? null;
    const l = local[k] ?? null;
    const r = remote[k] ?? null;
    const lt = lts[k] ?? 0;
    const rt = rts[k] ?? 0;
    if (rule === "count") {
      const n = (v: Val) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
      flat[k] = Math.max(0, n(r) + n(l) - n(b));
      ts[k] = Math.max(lt, rt);
      continue;
    }
    if (same(l, b)) {
      flat[k] = clone(r);
      ts[k] = rt;
      continue;
    }
    if (same(r, b) || same(l, r)) {
      flat[k] = clone(l);
      ts[k] = Math.max(lt, same(l, r) ? rt : 0);
      continue;
    }
    // 두 폰에서 다르게 바뀌었다
    ts[k] = Math.max(lt, rt);
    switch (rule) {
      case "max":
        flat[k] = clone(bigger(l, r));
        break;
      case "union":
        flat[k] = joined(l, r, k === "stickers");
        break;
      case "lww":
        flat[k] = clone(lt > rt ? l : r);
        break;
      case "lwwMax":
        flat[k] = clone(lt > rt ? l : rt > lt ? r : bigger(l, r));
        break;
    }
  }
  return { flat, ts };
}

/** 예전 단계 표(lvv)로 적힌 계정 기록의 단계를 지금 단계 표로 옮긴다 */
export function upgradeLevels(f: Flat, lvv: number): Flat {
  if (lvv >= LEVELS_VERSION) return f;
  const out = { ...f };
  for (const g of GAME_IDS) {
    for (const key of [`levels.${g}`, `bestLevels.${g}`]) {
      const v = out[key];
      if (typeof v === "number") out[key] = clampLevel(g, levelFromOld(g, lvv, v));
    }
  }
  return out;
}

/** 짧은 해시 (올린 것과 같은지 볼 때) */
export function hashOf(s: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
