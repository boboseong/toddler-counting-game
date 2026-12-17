import { LEVEL_RULES } from "./data";

/**
 * 놀이 하나의 단계 판정에 쓰는 기록. 세션 안에서만 기억하고(앱을 다시 켜면 새로),
 * 단계가 바뀌거나 날이 바뀌면 새로 시작한다.
 */
export interface LevelTrack {
  /** 지금 단계에서 최근 판들을 한 번에 맞혔는지 (오래된 것부터, 길어야 LEVEL_RULES.upWindow 판) */
  recent: boolean[];
  /** 연속으로 어려워한 판 수 (보호받는 판은 세지 않는다) */
  miss: number;
  /** 단계가 오른 직후 보호: 앞으로 이만큼의 판은 어려워해도 내려가는 기준에 넣지 않는다 */
  grace: number;
  /** 이 기록을 쌓은 날 (YYYY-MM-DD) */
  day: string;
}

export function freshTrack(day: string, grace = 0): LevelTrack {
  return { recent: [], miss: 0, grace, day };
}

export interface LevelStep {
  track: LevelTrack;
  /** 이 판 뒤에 저장할 단계 */
  level: number;
  /** 단계가 올랐다 ("더 어려운 것도 해냈어!" 를 보여 준다). 복습 판을 맞혀 원래 단계로 돌아간 것은 치지 않는다 */
  up: boolean;
  /** 오늘 복습은 끝났다 (복습 판이 아니었거나, 복습을 마쳤다). 이제 저장된 단계로 논다 */
  settled: boolean;
}

/**
 * 한 판의 결과로 단계를 정한다.
 * - 올리기: 최근 upWindow 판 가운데 upNeed 판을 한 번에 맞히면 한 단계 위로 (연속이 아니어도 된다)
 * - 내리기: downStreak 판을 연속으로 어려워하면 한 단계 아래로 (지금은 1: 한 번 어려워하면 바로.
 *   내려가면 기록을 새로 쌓으므로 첫 단계가 아니면 실제로는 upNeed 판 연속으로 맞혀야 오른다)
 * - 보호: 단계가 오른 직후 graceRounds 판은 어려워해도 내리기에 세지 않는다 (지금은 0: 보호 없음)
 * - 복습(review): 날이 바뀐 뒤 첫 판은 한 단계 낮게 낸다. 한 번에 맞히면 바로 원래 단계로 돌아가고,
 *   어려워하면 한 번에 맞힐 때까지 낮은 단계에 머문다. reviewDownStreak 판을 연속으로 어려워하면 그 단계로 내려간다.
 *   복습 판은 원래 단계의 올리기 기록에 넣지 않는다 (더 쉬운 문제였으므로).
 *
 * level 은 저장된 단계(복습 중에도 원래 단계), max 는 그 놀이의 맨 위 단계.
 */
export function stepLevel(
  track: LevelTrack,
  o: { level: number; max: number; ok: boolean; review: boolean },
): LevelStep {
  const { level, max, ok } = o;
  const day = track.day;

  if (o.review) {
    if (ok) return { track: freshTrack(day), level, up: false, settled: true };
    const miss = track.miss + 1;
    if (miss >= LEVEL_RULES.reviewDownStreak) {
      const down = Math.max(1, level - LEVEL_RULES.reviewDrop);
      return { track: freshTrack(day), level: down, up: false, settled: true };
    }
    return { track: { ...track, miss }, level, up: false, settled: false };
  }

  const recent = [...track.recent, ok].slice(-LEVEL_RULES.upWindow);
  const grace = Math.max(0, track.grace - 1);
  if (ok) {
    const hits = recent.filter(Boolean).length;
    if (hits >= LEVEL_RULES.upNeed && level < max) {
      return {
        track: freshTrack(day, LEVEL_RULES.graceRounds),
        level: level + 1,
        up: true,
        settled: true,
      };
    }
    return { track: { recent, miss: 0, grace, day }, level, up: false, settled: true };
  }
  // 올라온 직후의 판은 어려워해도 내려가는 기준에 넣지 않는다
  if (track.grace > 0) return { track: { ...track, recent, grace }, level, up: false, settled: true };
  const miss = track.miss + 1;
  if (miss >= LEVEL_RULES.downStreak && level > 1) {
    return { track: freshTrack(day), level: level - 1, up: false, settled: true };
  }
  return { track: { recent, miss, grace, day }, level, up: false, settled: true };
}

/** 방금 판을 한 번에 맞혔는지 (빙글빙글이 "맞히는 중" 인지 볼 때 쓴다) */
export function lastWasClean(track: LevelTrack): boolean {
  return track.recent.length > 0 && track.recent[track.recent.length - 1];
}
