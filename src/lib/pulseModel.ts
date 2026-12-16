import { GAME_IDS, LEVELS_VERSION, type GameId } from "./data";
import { isNormal, type DailyRow, type Mode, type Round, type StatEvent } from "./stats";

/**
 * 이름 없는 하루 요약: 한 기기가 하루 동안 논 것을 놀이 · 단계별 판 수로 줄인 것.
 * 어느 놀이의 어느 단계가 어려운지 알아보는 데 쓴다 (관리자 화면 src/admin).
 * 판마다의 기록 · 시각 · 이름 · 계정은 들어가지 않는다.
 */

/** 놀이 · 단계 한 칸의 판 수: [끝낸 판, 한 번에, 힌트, 틀림, 같이, 나감, 보통 판, 보통 판 가운데 한 번에, 혼자 고른 판, 걸린 초] */
export type Cell = [number, number, number, number, number, number, number, number, number, number];
export const CELL = { n: 0, c: 1, h: 2, s: 3, g: 4, x: 5, k: 6, kc: 7, f: 8, sec: 9 } as const;

export function emptyCell(): Cell {
  return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
}

export type LevelMove = "u" | "d" | "r" | "m" | "b";
export type Got = "sticker" | "shiny" | "adv" | "baby" | "bye" | "unlock";

export interface PulseEnv {
  /** 기기 종류 */
  k: "phone" | "tablet" | "pc";
  os: "ios" | "android" | "etc";
  /** 홈 화면에 설치해서 쓰는지 */
  pwa: 0 | 1;
  /** 부모님이 로그인했는지 (누구인지는 싣지 않는다) */
  acct: 0 | 1;
}

export interface PulseDay {
  /** 요약 모양의 버전 */
  s: 1;
  /** 단계 표 버전 */
  lvv: number;
  /** 논 시간 (ms) · 모은 별 */
  ms: number;
  st: number;
  /** 그날 끝의 단계 */
  L?: Partial<Record<GameId, number>>;
  /** 놀이 → 낸 단계 → 판 수 (단계가 없는 놀이는 0) */
  g: Partial<Record<GameId, Record<string, Cell>>>;
  /** 방식별 끝낸 판 */
  m: Partial<Record<Mode, number>>;
  /** 물어본 수: 놀이 → [수, 물어본 판, 한 번에 맞힌 판] */
  q?: Partial<Record<GameId, [number, number, number][]>>;
  /** 틀린 고름: 놀이 → [맞는 수, 고른 수, 횟수] */
  w?: Partial<Record<GameId, [number, number, number][]>>;
  /** 단계 변화: [종류, 놀이, 앞 단계, 뒤 단계, 횟수] (u 올라감 · d 내려감 · r 복습에서 내려감 · m 부모님이 바꿈 · b 처음 한 번에 맞힘) */
  ev?: [LevelMove, GameId, number, number, number][];
  /** 받은 것 · 있었던 일의 횟수 */
  c?: Partial<Record<Got, number>>;
  env: PulseEnv;
}

const MOVES: Record<string, LevelMove> = { up: "u", down: "d", review: "r", manual: "m", best: "b" };
const GOTS: Got[] = ["sticker", "shiny", "adv", "baby", "bye", "unlock"];
/** 한 놀이에 싣는 물어본 수 · 틀린 고름의 가짓수 */
const PAIRS_MAX = 30;

/** 그날의 기록을 하루 요약으로 줄인다. 논 것이 없으면 null */
export function buildPulse(
  row: DailyRow | undefined,
  rounds: Round[],
  events: StatEvent[],
  env: PulseEnv,
): PulseDay | null {
  // 앱을 열기만 하고 한 판도 하지 않은 날은 싣지 않는다
  if (rounds.length === 0 && events.length === 0) return null;
  const g: PulseDay["g"] = {};
  const m: PulseDay["m"] = {};
  const asked = new Map<string, [number, number]>();
  const wrong = new Map<string, number>();
  for (const r of rounds) {
    const cell = ((g[r.g] ??= {})[String(r.lv)] ??= emptyCell());
    cell[CELL[r.o]] += 1;
    if (r.o !== "x") {
      cell[CELL.n] += 1;
      m[r.m] = (m[r.m] ?? 0) + 1;
      if (r.m === "f") cell[CELL.f] += 1;
      if (isNormal(r)) {
        cell[CELL.k] += 1;
        if (r.o === "c") cell[CELL.kc] += 1;
      }
    }
    cell[CELL.sec] += r.sec;
    if (r.o === "g") continue;
    if (r.n !== null) {
      const a = asked.get(`${r.g}:${r.n}`) ?? [0, 0];
      a[0] += 1;
      if (r.o === "c") a[1] += 1;
      asked.set(`${r.g}:${r.n}`, a);
    }
    for (const [want, picked] of r.w) {
      const key = `${r.g}:${want}:${picked}`;
      wrong.set(key, (wrong.get(key) ?? 0) + 1);
    }
  }
  const q: NonNullable<PulseDay["q"]> = {};
  for (const [key, [n, c]] of asked) {
    const [game, num] = key.split(":");
    (q[game as GameId] ??= []).push([Number(num), n, c]);
  }
  const w: NonNullable<PulseDay["w"]> = {};
  for (const [key, n] of wrong) {
    const [game, want, picked] = key.split(":");
    (w[game as GameId] ??= []).push([Number(want), Number(picked), n]);
  }
  for (const list of Object.values(q)) list.sort((a, b) => a[0] - b[0]).splice(PAIRS_MAX);
  for (const list of Object.values(w)) list.sort((a, b) => b[2] - a[2]).splice(PAIRS_MAX);

  const moves = new Map<string, number>();
  const c: NonNullable<PulseDay["c"]> = {};
  for (const e of events) {
    const mv = MOVES[e.k];
    if (mv && e.g) {
      const key = `${mv}:${e.g}:${e.a ?? 0}:${e.b ?? 0}`;
      moves.set(key, (moves.get(key) ?? 0) + 1);
    } else if ((GOTS as string[]).includes(e.k)) {
      c[e.k as Got] = (c[e.k as Got] ?? 0) + 1;
    }
  }
  const ev: NonNullable<PulseDay["ev"]> = [...moves].map(([key, n]) => {
    const [mv, game, a, b] = key.split(":");
    return [mv as LevelMove, game as GameId, Number(a), Number(b), n];
  });

  const out: PulseDay = { s: 1, lvv: row?.lvv ?? LEVELS_VERSION, ms: Math.round(row?.ms ?? 0), st: row?.st ?? 0, g, m, env };
  if (row?.L) out.L = row.L;
  if (Object.keys(q).length > 0) out.q = q;
  if (Object.keys(w).length > 0) out.w = w;
  if (ev.length > 0) out.ev = ev;
  if (Object.keys(c).length > 0) out.c = c;
  return out;
}

/** 받은 글자가 하루 요약이 맞으면 돌려준다 (관리자 화면이 읽을 때) */
export function parsePulse(json: unknown): PulseDay | null {
  try {
    const p = typeof json === "string" ? (JSON.parse(json) as PulseDay) : null;
    if (!p || typeof p !== "object" || p.s !== 1 || typeof p.g !== "object" || !p.g) return null;
    const g: PulseDay["g"] = {};
    for (const id of GAME_IDS) {
      const levels = p.g[id];
      if (!levels || typeof levels !== "object") continue;
      const clean: Record<string, Cell> = {};
      for (const [lv, cell] of Object.entries(levels)) {
        if (!/^\d{1,2}$/.test(lv) || !Array.isArray(cell)) continue;
        const nums = emptyCell();
        for (let i = 0; i < nums.length; i++) nums[i] = Math.max(0, Number(cell[i]) || 0);
        clean[lv] = nums;
      }
      g[id] = clean;
    }
    return {
      ...p,
      g,
      ms: Math.max(0, Number(p.ms) || 0),
      st: Math.max(0, Number(p.st) || 0),
      lvv: Number(p.lvv) || 0,
      m: p.m && typeof p.m === "object" ? p.m : {},
      env: p.env && typeof p.env === "object" ? p.env : { k: "phone", os: "etc", pwa: 0, acct: 0 },
    };
  } catch {
    return null;
  }
}
