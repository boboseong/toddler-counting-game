import { GAME_IDS, type GameId } from "./data";
import type { Mode } from "./stats";

/**
 * 이름 없는 하루 요약: 한 기기가 하루 동안 논 것을 놀이 · 단계별 판 수로 줄인 것.
 * 어느 놀이의 어느 단계가 어려운지 알아보는 데 쓴다 (관리자 화면 src/admin).
 * 판마다의 기록 · 시각 · 이름 · 계정은 들어가지 않는다.
 * 여기에는 모양과 읽는 법만 있다 (관리자 화면도 불러오므로 놀이 앱의 다른 것을 불러오지 않는다). 만드는 것은 lib/pulse.ts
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
