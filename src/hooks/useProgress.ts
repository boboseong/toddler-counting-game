import { useCallback, useEffect, useRef, useState } from "react";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAP_IDS,
  ADVENTURE_RULES,
  CYCLE_ORDER,
  CYCLE_PACES,
  DEFAULT_PORORO_CHANCE,
  DEFAULT_TAP_GAP,
  PORORO_CHANCES,
  ELEVATOR_TOP,
  GAME_IDS,
  LEVEL_RULES,
  LEVELS_VERSION,
  MAX_LEVELS,
  SCENE_MAX,
  SESSION_LIMITS,
  STICKERS,
  TAP_GAP_VERSION,
  UNLOCK_TOTAL,
  FOLLOW_GAMES,
  clampFollowLevel,
  clampLevel,
  isFollowGame,
  levelFromOld,
  starsForUnlock,
  tapGapFromOld,
  type AdventureMapId,
  type CyclePace,
  type GroupTap,
  type HomeView,
  type FollowLevels,
  type GameId,
} from "../lib/data";
import {
  freshPicks,
  friendsFit,
  hatchedList,
  pickAdventureBaby,
  pickAdventureFriends,
  type HatchedBabies,
} from "../lib/adventure";
import { setSoundOn, setVoiceOn } from "../lib/audio";
import { setHapticsOn } from "../fx/bus";
import { setPororoChance } from "../lib/pororoRoll";
import { freshTrack, lastWasClean, stepLevel, type LevelTrack } from "../lib/leveling";
import { addStars, clearStats, noteEvent, noteLevels } from "../lib/stats";
import { resetPulse } from "../lib/pulse";
import { noteLocal, registerProgress } from "../sync/state";

export type { GameId };

/**
 * 놀이터(스티커 화면 위쪽의 꾸미기 장면)에 올라갈 수 있는 친구:
 * 스티커 친구(i: 스티커 인덱스) 또는 모험에서 알에서 나온 아기 친구(baby: ADVENTURE_BABIES 의 id)
 */
export type SceneFriend = { i: number } | { baby: string };

/** 놀이터에 올라간 친구 (x, y 는 0~1). 저장되는 모양: 스티커 친구 {i, x, y} · 아기 친구 {baby, x, y} */
export type SceneSpot = SceneFriend & { x: number; y: number };

/** 놀이터 친구를 가려내는 열쇠 (같은 친구가 두 번 올라가지 않게, 화면의 key 로도 쓴다) */
export function sceneKey(f: SceneFriend): string {
  return "baby" in f ? `baby:${f.baby}` : `sticker:${f.i}`;
}

/** 오늘 하루의 기록 (날짜가 바뀌면 새로 시작) */
export interface DayLog {
  day: string;
  stars: number;
  stickers: number[];
}

/** 별이 모여서 새로 열린 것: 새 스티커이거나, 이미 있는 스티커가 반짝이 스티커로 바뀐 것 */
export interface Unlock {
  index: number;
  shiny: boolean;
}

/** 하던 모험 (모험 떠나기). 도중에 그만둬도 그날 다시 누르면 끝낸 정류장 다음부터 이어서 간다 */
export interface AdventureSave {
  /** 떠난 날 (YYYY-MM-DD). 날이 바뀌면 새 모험을 떠난다 */
  day: string;
  /** 아이가 고른 지도 */
  map: AdventureMapId;
  /** 정류장마다의 놀이 (갈림길이면 둘, 아니면 하나) */
  stops: GameId[][];
  /** 정류장마다 고른 쪽 (갈림길이 아니면 0, 아직 안 고른 갈림길은 -1) */
  picks: number[];
  /** 끝낸 정류장 수 (정류장 수와 같으면 둥지에서 알을 깨는 일만 남았다) */
  done: number;
  /** 알에 든 아기 친구 (ADVENTURE_BABIES 의 id. 알이 깨질 때까지 비밀) */
  baby: string;
  /** 정류장마다 기다리는 친구 (그림 열쇠. 갈림길이면 길마다 하나씩). 끝낸 정류장의 친구는 줄지어 따라온다 */
  friends: string[][];
}

export interface Progress {
  stars: number;
  /** 다음 선물(새 스티커·반짝이 스티커)까지 채운 별 */
  jar: number;
  stickers: number[]; // unlocked sticker indices
  /** 스티커를 모두 모은 뒤: 앞에서부터 이만큼이 반짝이 스티커 */
  shiny: number;
  /** 놀이 화면에 같이 나오는 친구 (스티커 인덱스) */
  buddy: number | null;
  /** 놀이터(스티커 화면 위쪽의 꾸미기 장면)에 올라간 친구: 스티커 친구와 모험에서 만난 아기 친구 */
  scene: SceneSpot[];
  /** 마지막으로 논 날 (YYYY-MM-DD) */
  lastDay: string;
  today: DayLog;
  /** 놀이 시간 알림(분). 0 이면 끔 */
  sessionMin: number;
  /**
   * "오늘은 여기까지" 가 나온 날 (YYYY-MM-DD, 없으면 ""). 이 날은 하루 내내 그 화면에 머문다 (dayLocked).
   * 부모님이 길게 누르고 문제를 풀면 지운다
   */
  byeDay: string;
  /**
   * 부모님이 "오늘은 여기까지" 잠금을 마지막으로 푼 때 (ms, 없으면 0). 놀이 시간은 이때부터 다시 센다.
   * 계정으로 이어진 다른 폰도 이 값을 보고 함께 다시 센다
   */
  playReset: number;
  levels: Record<GameId, number>;
  /** levels 가 어느 단계 표 기준인지 (LEVELS_VERSION) */
  levelsVersion: number;
  /**
   * 놀이마다 저장된 단계로 마지막으로 논 날 (YYYY-MM-DD). 이 날이 오늘보다 앞이면
   * 그 놀이의 첫 판은 한 단계 낮게 복습한다 (reviewDue). 한 번도 안 한 놀이는 적혀 있지 않다 (복습 없음).
   */
  levelDays: Partial<Record<GameId, string>>;
  /**
   * 놀이마다 한 번에 맞혀 본 가장 높은 단계 (bestLevel 로 읽는다). 이보다 높은 단계에 처음 오르면 그 단계의
   * 첫 판을 '도전 판'으로 꾸미고, 맞히면 크게 축하한 뒤 여기에 적는다. 이 기록이 생기기 전(1.27.0 이전)에
   * 놀던 기록은 그때의 단계까지 가 본 것으로 친다
   */
  bestLevels: Partial<Record<GameId, number>>;
  /**
   * 톡톡 세기 · 거품 팡팡에서 부모님이 직접 고른 단계 (FOLLOW_TOPS 의 번호). 적혀 있지 않으면 자동:
   * 다른 놀이의 가장 큰 수까지 센다 (followMax). 고른 단계는 저절로 오르내리지 않는다
   */
  followLevels: FollowLevels;
  soundOn: boolean;
  voiceOn: boolean;
  /** 누를 때 짧은 진동 (지원하는 기기만) */
  hapticsOn: boolean;
  totalRounds: number;
  /** 세는 탭 사이 최소 간격(ms) */
  tapGap: number;
  /** tapGap 이 어느 표 기준인지 (TAP_GAP_VERSION) */
  tapGapVersion: number;
  /** 빙글빙글: 다음에 시작할 놀이 (CYCLE_ORDER 인덱스) */
  cycleNext: number;
  /** 빙글빙글: 놀이를 바꾸는 빠르기 */
  cyclePace: CyclePace;
  /** 딩동 엘리베이터: 층마다 손님을 집에 데려다 준 횟수 (인덱스 = 층) */
  elevatorRides: number[];
  /** 뽀로로 친구가 나올 확률 (PORORO_CHANCES 중 하나) */
  pororoChance: number;
  /** 모험 떠나기: 하던 모험 (없으면 null) */
  adventure: AdventureSave | null;
  /** 모험 떠나기: 최근 모험에 나온 놀이 (새것이 앞). 다음 모험에서는 피한다 */
  adventureRecent: GameId[];
  /** 모험 떠나기: 정류장 수 (ADVENTURE_RULES.stopOptions 중 하나) */
  adventureStops: number;
  /** 모험 떠나기: 둥지까지 간 횟수 */
  adventuresDone: number;
  /** 모험 떠나기: 지도마다 둥지까지 간 횟수 (한참 안 고르면 덜 가 본 지도로) */
  adventureMaps: Partial<Record<AdventureMapId, number>>;
  /** 지도마다 알에서 나온 아기 친구 (ADVENTURE_BABIES 의 id, 만난 차례대로) */
  adventureBabies: HatchedBabies;
  /** 부모님이 숨긴 놀이: 처음 화면 · 빙글빙글 · 모험 떠나기 · 한 판 다녀오기에 나오지 않는다 (단계가 있는 놀이는 하나는 남긴다) */
  hiddenGames: GameId[];
  /** 부모 설정: 홈의 묶음 카드를 누르면 섞어서 바로 시작할지, 묶음 안 놀이를 골라서 할지 */
  groupTap: GroupTap;
  /** 부모 설정: 홈 화면을 묶음 카드로 보일지, 놀이 카드를 다 보일지 */
  homeView: HomeView;
}

const KEY = "sutja-nori-progress-v1";

export function dayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

const DEFAULT: Progress = {
  stars: 0,
  jar: 0,
  stickers: [],
  shiny: 0,
  buddy: null,
  scene: [],
  lastDay: "",
  today: { day: "", stars: 0, stickers: [] },
  sessionMin: 0,
  byeDay: "",
  playReset: 0,
  levels: { tap: 1, howmany: 1, stairs: 1, bubbles: 1, find: 1, elevator: 1, dial: 1, share: 1, bus: 1, fair: 1, croc: 1, dentist: 1, blocks: 1, bears: 1, photo: 1, dolls: 1, hidden: 1, race: 1, pattern: 1, squish: 1, seesaw: 1, hideseek: 1, compare: 1, wake: 1, scoop: 1, bath: 1, tower: 1, beans: 1 },
  levelsVersion: LEVELS_VERSION,
  levelDays: {},
  bestLevels: {},
  followLevels: {},
  soundOn: true,
  voiceOn: true,
  hapticsOn: true,
  totalRounds: 0,
  tapGap: DEFAULT_TAP_GAP,
  tapGapVersion: TAP_GAP_VERSION,
  cycleNext: 0,
  cyclePace: "normal",
  elevatorRides: [],
  pororoChance: DEFAULT_PORORO_CHANCE,
  adventure: null,
  adventureRecent: [],
  adventureStops: ADVENTURE_RULES.defaultStops,
  adventuresDone: 0,
  adventureMaps: {},
  adventureBabies: {},
  hiddenGames: [],
  groupTap: "shuffle",
  homeView: "groups",
};

function freshTracks(): Record<GameId, LevelTrack> {
  const day = dayKey();
  return Object.fromEntries(GAME_IDS.map((g) => [g, freshTrack(day)])) as Record<GameId, LevelTrack>;
}

/**
 * 오늘(today, useProgress 가 주는 날짜) 이 놀이의 복습 판이 남아 있는지:
 * 전에 한 적이 있고, 날이 바뀐 뒤로 아직 복습을 마치지 않았다.
 * 첫 단계(더 내릴 곳이 없음)와 단계가 없는 톡톡 세기·거품 팡팡은 복습하지 않는다.
 */
export function reviewDue(p: Progress, game: GameId, today: string): boolean {
  if (isFollowGame(game) || p.levels[game] <= 1) return false;
  const last = p.levelDays[game];
  return last !== undefined && last < today;
}

/** 이 놀이에서 한 번에 맞혀 본 가장 높은 단계 (적힌 게 없으면 첫 단계) */
export function bestLevel(p: Progress, game: GameId): number {
  return Math.max(1, p.bestLevels[game] ?? 1);
}

/**
 * 이 놀이의 다음 판이 도전 판인지: 저장된 단계가 한 번에 맞혀 본 가장 높은 단계보다 높다
 * (복습 판은 한 단계 낮게 나오므로 도전 판이 아니다)
 */
export function challengeDue(p: Progress, game: GameId, today: string): boolean {
  if (isFollowGame(game) || reviewDue(p, game, today)) return false;
  return p.levels[game] > bestLevel(p, game);
}

/** 지금 이 놀이에 낼 단계: 복습 판이면 저장된 단계보다 한 단계 낮게 */
export function playLevel(p: Progress, game: GameId, today: string): number {
  const level = p.levels[game];
  return reviewDue(p, game, today) ? Math.max(1, level - LEVEL_RULES.reviewDrop) : level;
}

/**
 * 오늘이 "오늘은 여기까지" 로 끝난 날인지. 날짜(today)는 1분마다 다시 보므로, 자정 바로 뒤에 끝나서
 * 적힌 날이 아직 바뀌지 않은 today 보다 하루 뒤일 수도 있다 (그때도 잠근다)
 */
export function dayLocked(p: Progress, today: string): boolean {
  return p.byeDay !== "" && p.byeDay >= today;
}

/** 기록을 지워도 남기는 부모 설정 */
const SETTINGS = ["soundOn", "voiceOn", "hapticsOn", "tapGap", "tapGapVersion", "cyclePace", "sessionMin", "pororoChance", "adventureStops", "hiddenGames", "groupTap", "homeView"] as const;

function settingsOf(p: Partial<Progress>): Partial<Progress> {
  const out: Partial<Progress> = {};
  for (const k of SETTINGS) if (p[k] !== undefined) Object.assign(out, { [k]: p[k] });
  return out;
}

/**
 * 별 3개마다 친구가 오던 때의 기록(jar 없음): 모은 별은 그대로 두고,
 * 친구는 그 별로 지금 규칙(STICKER_PACE)에서 올 만큼만 남긴다. 남은 별은 다음 칸에 채운다.
 */
function fromOldPace(p: Partial<Progress>): Partial<Progress> {
  const stars = typeof p.stars === "number" && p.stars > 0 ? Math.floor(p.stars) : 0;
  let n = 0;
  let jar = stars;
  while (n < UNLOCK_TOTAL && jar >= starsForUnlock(n)) {
    jar -= starsForUnlock(n);
    n += 1;
  }
  return {
    ...p,
    stars,
    jar: n < UNLOCK_TOTAL ? jar : 0,
    stickers: Array.from({ length: Math.min(n, STICKERS.length) }, (_, i) => i),
    shiny: Math.max(0, n - STICKERS.length),
  };
}

/**
 * 저장된 '하던 모험'을 읽는다. 지도와 갈림길이 생기기 전(1.28.0)의 기록은 정류장마다 놀이가 하나씩인
 * 풀밭 지도의 모험으로 옮긴다 (갈림길 없이 하던 대로 이어서 간다).
 * hatched: 지금까지 알에서 나온 친구 (알과 친구가 적혀 있지 않은 기록을 채울 때 쓴다)
 */
function loadAdventure(
  raw: unknown,
  isStop: (g: unknown) => g is GameId,
  hatched: HatchedBabies,
): AdventureSave | null {
  if (!raw || typeof raw !== "object") return null;
  const adv = raw as {
    day?: unknown;
    map?: unknown;
    stops?: unknown;
    picks?: unknown;
    games?: unknown;
    done?: unknown;
    baby?: unknown;
    friends?: unknown;
  };
  if (typeof adv.day !== "string") return null;
  const rawStops: unknown[] | null = Array.isArray(adv.stops)
    ? adv.stops
    : Array.isArray(adv.games)
      ? adv.games.map((g) => [g])
      : null;
  if (!rawStops || rawStops.length === 0) return null;
  const stops: GameId[][] = [];
  for (const opts of rawStops) {
    if (!Array.isArray(opts) || opts.length < 1 || opts.length > 3 || !opts.every(isStop)) return null;
    stops.push([...opts]);
  }
  const all = stops.flat();
  if (new Set(all).size !== all.length) return null;
  const done = adv.done;
  if (typeof done !== "number" || !Number.isInteger(done) || done < 0 || done > stops.length) return null;
  const rawPicks = Array.isArray(adv.picks) ? adv.picks : [];
  const picks = stops.map((opts, i) => {
    if (opts.length === 1) return 0;
    const k = rawPicks[i];
    return typeof k === "number" && Number.isInteger(k) && k >= 0 && k < opts.length ? k : -1;
  });
  // 끝낸 정류장인데 고른 길이 적혀 있지 않으면 믿을 수 없는 기록
  if (picks.some((k, i) => i < done && k < 0)) return null;
  const map = (ADVENTURE_MAP_IDS as string[]).includes(adv.map as string) ? (adv.map as AdventureMapId) : ADVENTURE_MAP_IDS[0];
  // 알과 친구가 생기기 전(1.29.0)에 떠난 모험이면 지금 정한다
  const baby =
    typeof adv.baby === "string" && ADVENTURE_BABIES[map].some((b) => b.id === adv.baby)
      ? adv.baby
      : pickAdventureBaby(map, hatched);
  const friends = friendsFit(adv.friends, stops) ? adv.friends : pickAdventureFriends(stops, hatched, baby);
  return { day: adv.day, map, stops, picks, done, baby, friends };
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    return normalizeProgress(JSON.parse(raw) as Partial<Progress>);
  } catch {
    return DEFAULT;
  }
}

/** 저장된(또는 계정에서 합친) 기록을 지금 앱이 쓰는 모양으로 고르고 다듬는다 */
export function normalizeProgress(saved: Partial<Progress>): Progress {
  try {
    const parsed = typeof saved.jar === "number" ? saved : fromOldPace(saved);
    const levels = { ...DEFAULT.levels };
    // 단계 표가 바뀌기 전의 기록이면 하던 숫자 범위의 단계로 옮긴다
    const savedVersion = parsed.levelsVersion ?? 1;
    for (const g of GAME_IDS) {
      const v = parsed.levels?.[g];
      if (typeof v === "number") {
        levels[g] = clampLevel(g, savedVersion < LEVELS_VERSION ? levelFromOld(g, savedVersion, v) : v);
      }
    }
    const levelDays: Partial<Record<GameId, string>> = {};
    for (const g of GAME_IDS) {
      const d = parsed.levelDays?.[g];
      if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) levelDays[g] = d;
    }
    // 가 본 가장 높은 단계: 적힌 게 없으면(이 기록이 생기기 전에 놀던 기록) 지금 단계까지 가 본 것으로 친다
    const bestLevels: Partial<Record<GameId, number>> = {};
    for (const g of GAME_IDS) {
      const b = parsed.bestLevels?.[g];
      bestLevels[g] =
        typeof b === "number"
          ? clampLevel(g, savedVersion < LEVELS_VERSION ? levelFromOld(g, savedVersion, b) : b)
          : levels[g];
    }
    // 톡톡 세기 · 거품 팡팡에서 고른 단계 (없거나 0 이면 자동)
    const followLevels: FollowLevels = {};
    for (const g of FOLLOW_GAMES) {
      const l = clampFollowLevel(parsed.followLevels?.[g]);
      if (l > 0) followLevels[g] = l;
    }
    const cyclePace: CyclePace =
      parsed.cyclePace && parsed.cyclePace in CYCLE_PACES ? parsed.cyclePace : DEFAULT.cyclePace;
    const cycleNext =
      typeof parsed.cycleNext === "number"
        ? ((Math.round(parsed.cycleNext) % CYCLE_ORDER.length) + CYCLE_ORDER.length) %
          CYCLE_ORDER.length
        : 0;
    const isIdx = (v: unknown): v is number =>
      typeof v === "number" && Number.isInteger(v) && v >= 0 && v < STICKERS.length;
    const stickers = Array.isArray(parsed.stickers) ? parsed.stickers.filter(isIdx) : [];
    const shiny =
      typeof parsed.shiny === "number" ? Math.max(0, Math.min(stickers.length, parsed.shiny)) : 0;
    const jar = Math.min(
      typeof parsed.jar === "number" && parsed.jar >= 0 ? Math.floor(parsed.jar) : 0,
      starsForUnlock(stickers.length + shiny) - 1,
    );
    const buddy =
      isIdx(parsed.buddy) && stickers.includes(parsed.buddy)
        ? parsed.buddy
        : stickers.length > 0
          ? stickers[stickers.length - 1]
          : null;
    const t = parsed.today;
    const today: DayLog =
      t && typeof t.day === "string" && typeof t.stars === "number" && Array.isArray(t.stickers)
        ? { day: t.day, stars: t.stars, stickers: t.stickers.filter((i) => isIdx(i) && stickers.includes(i)) }
        : DEFAULT.today;
    const sessionMin = SESSION_LIMITS.includes(parsed.sessionMin as number)
      ? (parsed.sessionMin as number)
      : 0;
    // 누르기 간격을 절반으로 줄이기 전의 기록이면 같은 칸(빠르게·보통·천천히)의 새 간격으로 옮긴다
    const savedGap = typeof parsed.tapGap === "number" && parsed.tapGap > 0 ? parsed.tapGap : DEFAULT.tapGap;
    const tapGap = (parsed.tapGapVersion ?? 1) < TAP_GAP_VERSION ? tapGapFromOld(savedGap) : savedGap;
    const elevatorRides = Array.isArray(parsed.elevatorRides)
      ? parsed.elevatorRides
          .slice(0, ELEVATOR_TOP + 1)
          .map((v) => (typeof v === "number" && v > 0 ? Math.floor(v) : 0))
      : [];
    const pororoChance = (PORORO_CHANCES as readonly number[]).includes(parsed.pororoChance as number)
      ? (parsed.pororoChance as number)
      : DEFAULT_PORORO_CHANCE;
    // 모험 떠나기: 정류장이 될 수 있는 놀이(단계가 있는 놀이)만 남긴다
    const isStop = (g: unknown): g is GameId =>
      typeof g === "string" && (GAME_IDS as string[]).includes(g) && !isFollowGame(g as GameId);
    // 알에서 나온 친구: 아는 id 만, 지도마다 한 번씩
    const adventureBabies: HatchedBabies = {};
    for (const id of ADVENTURE_MAP_IDS) {
      const ids = (parsed.adventureBabies as Partial<Record<string, unknown>> | undefined)?.[id];
      if (!Array.isArray(ids)) continue;
      const known = [...new Set(ids)].filter(
        (b): b is string => typeof b === "string" && ADVENTURE_BABIES[id].some((x) => x.id === b),
      );
      if (known.length > 0) adventureBabies[id] = known;
    }
    // 놀이터: 모은 스티커 친구와 만난 아기 친구만, 한 번씩
    const metBabies = hatchedList(adventureBabies);
    const sceneSeen = new Set<string>();
    const scene = Array.isArray(parsed.scene)
      ? (parsed.scene as unknown[])
          .filter((raw): raw is SceneSpot => {
            if (!raw || typeof raw !== "object") return false;
            const s = raw as { i?: unknown; baby?: unknown; x?: unknown; y?: unknown };
            if (typeof s.x !== "number" || typeof s.y !== "number") return false;
            const ok =
              typeof s.baby === "string"
                ? metBabies.includes(s.baby)
                : isIdx(s.i) && stickers.includes(s.i);
            if (!ok) return false;
            const key = sceneKey(raw as SceneSpot);
            if (sceneSeen.has(key)) return false;
            sceneSeen.add(key);
            return true;
          })
          .map((s) => ("baby" in s ? { baby: s.baby, x: s.x, y: s.y } : { i: s.i, x: s.x, y: s.y }))
          .slice(-SCENE_MAX)
      : [];
    const adventure = loadAdventure(parsed.adventure, isStop, adventureBabies);
    const adventureRecent = Array.isArray(parsed.adventureRecent)
      ? [...new Set(parsed.adventureRecent.filter(isStop))].slice(0, ADVENTURE_RULES.recentKeep)
      : [];
    const adventureStops = ADVENTURE_RULES.stopOptions.includes(parsed.adventureStops as number)
      ? (parsed.adventureStops as number)
      : ADVENTURE_RULES.defaultStops;
    const adventuresDone =
      typeof parsed.adventuresDone === "number" && parsed.adventuresDone > 0 ? Math.floor(parsed.adventuresDone) : 0;
    const adventureMaps: Partial<Record<AdventureMapId, number>> = {};
    for (const id of ADVENTURE_MAP_IDS) {
      const n = (parsed.adventureMaps as Partial<Record<string, unknown>> | undefined)?.[id];
      if (typeof n === "number" && n > 0) adventureMaps[id] = Math.floor(n);
    }
    const hiddenGames = loadHidden(parsed.hiddenGames);
    return {
      ...DEFAULT,
      ...parsed,
      jar,
      stickers,
      shiny,
      buddy,
      scene,
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay : "",
      today,
      sessionMin,
      byeDay: typeof parsed.byeDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.byeDay) ? parsed.byeDay : "",
      playReset: typeof parsed.playReset === "number" && parsed.playReset > 0 ? parsed.playReset : 0,
      levels,
      levelsVersion: LEVELS_VERSION,
      levelDays,
      bestLevels,
      followLevels,
      tapGap,
      tapGapVersion: TAP_GAP_VERSION,
      cyclePace,
      cycleNext,
      elevatorRides,
      pororoChance,
      adventure,
      adventureRecent,
      adventureStops,
      adventuresDone,
      adventureMaps,
      adventureBabies,
      hiddenGames,
      groupTap: parsed.groupTap === "pick" ? "pick" : "shuffle",
      homeView: parsed.homeView === "all" ? "all" : "groups",
    };
  } catch {
    return DEFAULT;
  }
}

/** 저장된 '숨긴 놀이' 를 읽는다: 아는 놀이만, 한 번씩. 단계가 있는 놀이가 모두 숨겨져 있으면 (다른 폰과 맞추다 생길 수 있다) 숨기지 않는다 */
function loadHidden(raw: unknown): GameId[] {
  if (!Array.isArray(raw)) return [];
  const ids = [...new Set(raw)].filter((g): g is GameId => typeof g === "string" && (GAME_IDS as string[]).includes(g));
  return GAME_IDS.some((g) => !isFollowGame(g) && !ids.includes(g)) ? ids : [];
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** 앱을 연 순간의 방문 정보 (홈 인사말에 쓴다) */
export interface Visit {
  /** 전에 논 적이 있고, 그게 오늘이 아님 */
  returning: boolean;
  /** 마지막으로 논 날이 어제 */
  yesterday: boolean;
}

/** 오늘 기록: 날짜가 바뀌었으면 새로 */
function todayOf(p: Progress): DayLog {
  const day = dayKey();
  return p.today.day === day ? p.today : { day, stars: 0, stickers: [] };
}

/** 겹치지 않게 장면 안의 빈 자리를 고른다 */
function freeSpot(taken: SceneSpot[]): { x: number; y: number } {
  let best = { x: 0.5, y: 0.6 };
  let bestD = -1;
  for (let k = 0; k < 24; k++) {
    const c = { x: 0.08 + Math.random() * 0.84, y: 0.34 + Math.random() * 0.46 };
    // 오른쪽 아래는 "같이 세기" 버튼 자리
    if (c.x > 0.6 && c.y > 0.62) continue;
    const d = taken.reduce(
      (m, s) => Math.min(m, Math.hypot((s.x - c.x) * 1.6, s.y - c.y)),
      Infinity,
    );
    if (d > bestD) {
      best = c;
      bestD = d;
    }
  }
  return best;
}

/** 별 칸에 보여 줄 것: 다음 선물까지 몇 칸 중 몇 칸 찼는지 */
export interface StarMeter {
  /** 모은 별 전체 */
  total: number;
  fill: number;
  goal: number;
  /** 지금 채우는 칸이 반짝이 스티커 칸 */
  shiny: boolean;
  /** 반짝이 스티커까지 모두 모았다 */
  done: boolean;
}

/**
 * 별 칸 계산. 날아가는 별(flying)은 아직 항아리에 안 들어온 걸로 친다.
 * 방금 선물이 열렸는데 그 별이 아직 날아가는 중이면 지난 칸을 보여 준다.
 */
export function starMeter(p: Progress, flying = 0): StarMeter {
  const total = p.stars - flying;
  const owned = p.stickers.length + p.shiny;
  if (owned >= UNLOCK_TOTAL) {
    const goal = starsForUnlock(UNLOCK_TOTAL - 1);
    return { total, fill: goal, goal, shiny: true, done: true };
  }
  let n = owned;
  let fill = p.jar - flying;
  if (fill < 0 && n > 0) {
    n -= 1;
    fill += starsForUnlock(n);
  }
  return { total, fill: Math.max(0, fill), goal: starsForUnlock(n), shiny: n >= STICKERS.length, done: false };
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => {
    const p = load();
    return { ...p, lastDay: dayKey(), today: todayOf(p) };
  });
  const ref = useRef(progress);
  ref.current = progress;

  // 불러온 순간의 마지막 방문일로 "다시 왔구나" 를 판단한다 (한 번만)
  const [visit] = useState<Visit>(() => {
    const last = load().lastDay;
    return {
      returning: last !== "" && last !== dayKey(),
      yesterday: last === yesterdayKey(),
    };
  });

  // 놀이마다 최근 판의 결과 (세션 내 메모리)
  const tracks = useRef(freshTracks());

  // 오늘 날짜. 앱을 켜 둔 채 날이 바뀌어도(다음 날 그대로 다시 꺼내 들어도) 복습 판이 나오게,
  // 화면으로 돌아올 때와 1분마다 다시 본다. 화면에 낼 단계(playLevel)와 판정(reportResult)이 같은 날짜를 쓴다
  const [today, setToday] = useState(() => dayKey());
  const todayRef = useRef(today);
  todayRef.current = today;
  useEffect(() => {
    const sync = () => setToday(dayKey());
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", sync);
    const id = window.setInterval(sync, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", sync);
      window.clearInterval(id);
    };
  }, []);

  // 계정에서 합쳐 넣은 기록 (이 폰에서 바꾼 것으로 치지 않는다)
  const fromRemote = useRef<Progress | null>(null);
  const saved = useRef(progress);
  useEffect(() => {
    noteLocal(saved.current, progress, fromRemote.current === progress);
    saved.current = progress;
    fromRemote.current = null;
    save(progress);
    setSoundOn(progress.soundOn);
    setVoiceOn(progress.voiceOn);
    setHapticsOn(progress.hapticsOn);
    setPororoChance(progress.pororoChance);
  }, [progress]);

  // 부모님 기록: 오늘의 단계를 적어 둔다 (바뀌었을 때만 저장한다)
  useEffect(() => {
    noteLevels(progress.levels);
  }, [progress.levels]);

  /**
   * 라운드 성공: 별 count 개 추가 (보너스면 2개).
   * 별이 STICKER_PACE 만큼 차면 새 스티커가 열리고, 다 모았으면 앞에서부터 반짝이 스티커로 바뀐다.
   * 한 번에 선물은 하나만 열고, 넘친 별은 다음 칸에 채운다.
   * round: 한 판을 끝내고 받은 별인지 (판 없이 주는 별은 판 수에 넣지 않는다)
   */
  const addStar = useCallback((count = 1, round = true): Unlock | null => {
    const cur = ref.current;
    let { stars, jar, stickers, shiny, buddy } = cur;
    const today = todayOf(cur);
    let todayStickers = today.stickers;
    let unlocked: Unlock | null = null;
    for (let k = 0; k < count; k++) {
      stars += 1;
      const owned = stickers.length + shiny;
      if (owned >= UNLOCK_TOTAL) continue;
      jar += 1;
      if (unlocked || jar < starsForUnlock(owned)) continue;
      jar = 0;
      if (stickers.length < STICKERS.length) {
        const index = stickers.length;
        stickers = [...stickers, index];
        buddy = index; // 새로 온 친구가 같이 놀아 준다
        todayStickers = [...todayStickers, index];
        unlocked = { index, shiny: false };
      } else {
        unlocked = { index: shiny, shiny: true };
        shiny += 1;
      }
    }
    const next: Progress = {
      ...cur,
      stars,
      jar,
      stickers,
      shiny,
      buddy,
      totalRounds: cur.totalRounds + (round ? 1 : 0),
      lastDay: today.day,
      today: { day: today.day, stars: today.stars + count, stickers: todayStickers },
    };
    ref.current = next;
    setProgress(next);
    addStars(count);
    if (unlocked) noteEvent({ k: unlocked.shiny ? "shiny" : "sticker", a: unlocked.index });
    return unlocked;
  }, []);

  /**
   * 적응형 난이도 (LEVEL_RULES, 판정은 lib/leveling.ts 의 stepLevel):
   * 최근 4판 가운데 3판을 한 번에 맞히면 레벨업, 한 번 어려워하면 조용히 한 단계 레벨다운.
   * 날이 바뀐 뒤 첫 판은 한 단계 낮게 복습한다.
   * 톡톡 세기·거품 팡팡은 다른 놀이의 최고 수를 따라가므로 여기서 바꾸지 않는다.
   * up: 레벨이 올라갔다 (복습 판을 맞혀 원래 단계로 돌아간 것은 false). level: 이 판 뒤의 저장된 단계.
   * 같이 하는 판 · 한 판 다녀오는 판 · 봐준 15초 힌트는 App 이 여기로 보내지 않는다.
   */
  const reportResult = useCallback((game: GameId, ok: boolean): { up: boolean; level: number } => {
    if (isFollowGame(game)) return { up: false, level: ref.current.levels[game] };
    const cur = ref.current;
    const today = todayRef.current;
    const stored = cur.levels[game];
    const prev = tracks.current[game];
    const step = stepLevel(prev.day === today ? prev : freshTrack(today), {
      level: stored,
      max: MAX_LEVELS[game],
      ok,
      review: reviewDue(cur, game, today),
    });
    tracks.current[game] = step.track;
    if (step.level !== stored) {
      const review = reviewDue(cur, game, today);
      noteEvent({ k: review ? "review" : step.level > stored ? "up" : "down", g: game, a: stored, b: step.level });
    }
    // 복습이 끝났으면(또는 복습할 것이 없었으면) 오늘은 이 놀이를 저장된 단계로 논 것으로 적는다
    const settle = step.settled && cur.levelDays[game] !== today;
    if (step.level !== stored || settle) {
      const next: Progress = {
        ...cur,
        levels: step.level !== stored ? { ...cur.levels, [game]: step.level } : cur.levels,
        levelDays: settle ? { ...cur.levelDays, [game]: today } : cur.levelDays,
      };
      ref.current = next;
      setProgress(next);
    }
    return { up: step.up, level: step.level };
  }, []);

  /** 도전 판을 한 번에 맞혔다: 이 단계까지 가 본 것으로 적는다 */
  const noteBest = useCallback((game: GameId, level: number) => {
    const cur = ref.current;
    if (level <= bestLevel(cur, game)) return;
    noteEvent({ k: "best", g: game, b: level });
    const next: Progress = { ...cur, bestLevels: { ...cur.bestLevels, [game]: level } };
    ref.current = next;
    setProgress(next);
  }, []);

  /**
   * 이 놀이에서 방금 판을 한 번에 맞혔고, 더 오를 단계가 남아 있는지.
   * 빙글빙글이 이럴 때는 놀이를 바꾸지 않고 단계가 오를 때까지 기다린다
   * (이어서 한 번에 맞히면 길어야 LEVEL_RULES.upNeed 판 안에 오른다).
   */
  const climbingIn = useCallback((game: GameId): boolean => {
    if (isFollowGame(game)) return false;
    const cur = ref.current;
    const today = todayRef.current;
    const t = tracks.current[game];
    return (
      t.day === today &&
      lastWasClean(t) &&
      !reviewDue(cur, game, today) &&
      cur.levels[game] < MAX_LEVELS[game]
    );
  }, []);

  /**
   * 모험을 떠난다: 고른 지도와 정류장 놀이를 적어 둔다. 갈림길이 아닌 정류장의 놀이는 다음 모험에서 피하게
   * 최근 놀이에 넣는다 (갈림길의 놀이는 아이가 그 길을 고를 때 넣는다: noteAdventurePick).
   * 알에 든 아기 친구와 정류장마다 기다리는 친구도 여기서 정해서 같이 적는다. 적어 둔 모험을 돌려준다
   */
  const beginAdventure = useCallback((map: AdventureMapId, stops: GameId[][]): AdventureSave => {
    const cur = ref.current;
    const sure = stops.filter((opts) => opts.length === 1).map((opts) => opts[0]);
    const baby = pickAdventureBaby(map, cur.adventureBabies);
    const adventure: AdventureSave = {
      day: todayRef.current,
      map,
      stops,
      picks: freshPicks(stops),
      done: 0,
      baby,
      friends: pickAdventureFriends(stops, cur.adventureBabies, baby),
    };
    const next: Progress = {
      ...cur,
      adventure,
      adventureRecent: [...sure, ...cur.adventureRecent.filter((g) => !sure.includes(g))].slice(
        0,
        ADVENTURE_RULES.recentKeep,
      ),
    };
    ref.current = next;
    setProgress(next);
    return adventure;
  }, []);

  /** 갈림길에서 길을 골랐다: stop 번째 정류장의 side 쪽 놀이로 간다 (그만뒀다 다시 와도 고른 길로 이어서 간다) */
  const noteAdventurePick = useCallback((stop: number, side: number) => {
    const cur = ref.current;
    const a = cur.adventure;
    const game = a?.stops[stop]?.[side];
    if (!a || game === undefined) return;
    const picks = [...a.picks];
    picks[stop] = side;
    const next: Progress = {
      ...cur,
      adventure: { ...a, picks },
      adventureRecent: [game, ...cur.adventureRecent.filter((g) => g !== game)].slice(0, ADVENTURE_RULES.recentKeep),
    };
    ref.current = next;
    setProgress(next);
  }, []);

  /** 모험의 정류장을 done 곳 끝냈다 (그만뒀다 다시 오면 그다음부터 이어서 간다) */
  const noteAdventureStop = useCallback((done: number) => {
    const cur = ref.current;
    const a = cur.adventure;
    if (!a || done <= a.done) return;
    const next: Progress = { ...cur, adventure: { ...a, done: Math.min(done, a.stops.length) } };
    ref.current = next;
    setProgress(next);
  }, []);

  /**
   * 둥지에서 알이 깨졌다: 하던 모험을 지우고 횟수를 센다 (지도마다도 센다).
   * 알에서 나온 아기 친구는 '내 친구들'에 들어간다 (처음 만난 친구일 때만 새로 적는다)
   */
  const endAdventure = useCallback(() => {
    const cur = ref.current;
    const a = cur.adventure;
    if (!a) return;
    const met = cur.adventureBabies[a.map] ?? [];
    noteEvent({ k: "adv", x: a.map });
    if (!met.includes(a.baby)) noteEvent({ k: "baby", x: a.baby });
    const next: Progress = {
      ...cur,
      adventure: null,
      adventuresDone: cur.adventuresDone + 1,
      adventureMaps: { ...cur.adventureMaps, [a.map]: (cur.adventureMaps[a.map] ?? 0) + 1 },
      adventureBabies: met.includes(a.baby) ? cur.adventureBabies : { ...cur.adventureBabies, [a.map]: [...met, a.baby] },
    };
    ref.current = next;
    setProgress(next);
  }, []);

  const setAdventureStops = useCallback((n: number) => {
    setProgress((p) => ({ ...p, adventureStops: n }));
  }, []);

  /** 딩동 엘리베이터: 손님을 floor 층 집에 데려다 줬다 */
  const noteRide = useCallback((floor: number) => {
    const cur = ref.current;
    const rides = [...cur.elevatorRides];
    while (rides.length <= floor) rides.push(0);
    rides[floor] += 1;
    const next = { ...cur, elevatorRides: rides };
    ref.current = next;
    setProgress(next);
  }, []);

  /** 같이 놀 친구 고르기 */
  const setBuddy = useCallback((i: number) => {
    const cur = ref.current;
    if (!cur.stickers.includes(i) || cur.buddy === i) return;
    const next = { ...cur, buddy: i };
    ref.current = next;
    setProgress(next);
  }, []);

  /**
   * 친구를 놀이터(꾸미기 장면)에 올린다: 모은 스티커 친구, 또는 모험에서 만난 아기 친구.
   * 이미 올라가 있거나 아직 못 만난 친구면 false (그 자리에서 폴짝 뛰게)
   */
  const placeInScene = useCallback((friend: SceneFriend): boolean => {
    const cur = ref.current;
    const owned =
      "baby" in friend
        ? hatchedList(cur.adventureBabies).includes(friend.baby)
        : cur.stickers.includes(friend.i);
    const key = sceneKey(friend);
    if (!owned || cur.scene.some((s) => sceneKey(s) === key)) return false;
    // 가득 차면 가장 먼저 올라간 친구가 자리를 비켜 준다
    const kept = cur.scene.length >= SCENE_MAX ? cur.scene.slice(1) : cur.scene;
    const spot: SceneSpot =
      "baby" in friend ? { baby: friend.baby, ...freeSpot(kept) } : { i: friend.i, ...freeSpot(kept) };
    const next = { ...cur, scene: [...kept, spot] };
    ref.current = next;
    setProgress(next);
    return true;
  }, []);

  const setSessionMin = useCallback((m: number) => {
    setProgress((p) => ({ ...p, sessionMin: m }));
  }, []);

  /** "오늘은 여기까지": 오늘은 이 화면에 머문다 */
  const lockDay = useCallback(() => {
    if (ref.current.byeDay !== dayKey()) noteEvent({ k: "bye" });
    setProgress((p) => ({ ...p, byeDay: dayKey() }));
  }, []);

  /** 부모님이 잠금을 풀었다: 오늘 다시 놀 수 있다 */
  const unlockDay = useCallback(() => {
    noteEvent({ k: "unlock" });
    setProgress((p) => ({ ...p, byeDay: "", playReset: Math.max(Date.now(), p.playReset + 1) }));
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((p) => ({ ...p, soundOn: !p.soundOn }));
  }, []);

  const toggleVoice = useCallback(() => {
    setProgress((p) => ({ ...p, voiceOn: !p.voiceOn }));
  }, []);

  const toggleHaptics = useCallback(() => {
    setProgress((p) => ({ ...p, hapticsOn: !p.hapticsOn }));
  }, []);

  const setTapGap = useCallback((ms: number) => {
    setProgress((p) => ({ ...p, tapGap: ms }));
  }, []);

  const setPororoChanceSetting = useCallback((c: number) => {
    setProgress((p) => ({ ...p, pororoChance: c }));
  }, []);

  const setCycleNext = useCallback((i: number) => {
    setProgress((p) => ({ ...p, cycleNext: i % CYCLE_ORDER.length }));
  }, []);

  const setCyclePace = useCallback((pace: CyclePace) => {
    setProgress((p) => ({ ...p, cyclePace: pace }));
  }, []);

  const setGroupTap = useCallback((groupTap: GroupTap) => {
    setProgress((p) => ({ ...p, groupTap }));
  }, []);

  const setHomeView = useCallback((homeView: HomeView) => {
    setProgress((p) => ({ ...p, homeView }));
  }, []);

  /** 부모 설정: 놀이를 숨기거나 다시 보인다 (마지막 남은 놀이는 숨기지 않는다) */
  const setGameHidden = useCallback((game: GameId, hide: boolean) => {
    setProgress((p) => {
      const rest = p.hiddenGames.filter((g) => g !== game);
      const hiddenGames = hide ? [...rest, game] : rest;
      // 모험 떠나기에 나올 놀이(단계가 있는 놀이)는 하나는 남긴다
      if (!GAME_IDS.some((g) => !isFollowGame(g) && !hiddenGames.includes(g))) return p;
      return { ...p, hiddenGames };
    });
  }, []);

  /**
   * 부모 설정에서 놀이별 단계를 직접 맞춘다. 고른 단계 그대로 나오게, 오늘 남은 복습 판은 건너뛴다.
   * 직접 올려 준 단계는 가 본 단계로 친다 (도전 판으로 꾸미지 않는다)
   */
  const setLevel = useCallback((game: GameId, level: number) => {
    const today = todayRef.current;
    tracks.current[game] = freshTrack(today);
    const from = ref.current.levels[game];
    const to = clampLevel(game, level);
    if (from !== to) noteEvent({ k: "manual", g: game, a: from, b: to });
    setProgress((p) => {
      const lv = clampLevel(game, level);
      return {
        ...p,
        levels: { ...p.levels, [game]: lv },
        levelDays: { ...p.levelDays, [game]: today },
        bestLevels: lv > bestLevel(p, game) ? { ...p.bestLevels, [game]: lv } : p.bestLevels,
      };
    });
  }, []);

  /**
   * 부모 설정에서 톡톡 세기 · 거품 팡팡의 단계를 고른다 (0 = 자동: 다른 놀이의 가장 큰 수를 따라간다).
   * 고른 단계는 저절로 오르내리지 않는다
   */
  const setFollowLevel = useCallback((game: GameId, level: number) => {
    if (!isFollowGame(game)) return;
    const from = clampFollowLevel(ref.current.followLevels[game]);
    const to = clampFollowLevel(level);
    if (from === to) return;
    noteEvent({ k: "manual", g: game, a: from, b: to });
    const cur = ref.current;
    const followLevels = { ...cur.followLevels };
    if (to > 0) followLevels[game] = to;
    else delete followLevels[game];
    const next: Progress = { ...cur, followLevels };
    ref.current = next;
    setProgress(next);
  }, []);

  const reset = useCallback(() => {
    const next: Progress = {
      ...DEFAULT,
      ...settingsOf(ref.current),
      lastDay: dayKey(),
      today: { day: dayKey(), stars: 0, stickers: [] },
    };
    ref.current = next;
    setProgress(next);
    tracks.current = freshTracks();
    clearStats();
    resetPulse();
  }, []);

  // 부모님 계정: 합친 기록을 넣는 곳 (sync/state.ts)
  useEffect(() => {
    registerProgress({
      get: () => ref.current,
      apply: (merged) => {
        const cur = ref.current;
        const next = normalizeProgress({ ...cur, ...merged });
        // 다른 폰에서 단계가 바뀐 놀이는 최근 판 흐름을 새로 센다
        for (const g of GAME_IDS) {
          if (next.levels[g] !== cur.levels[g]) tracks.current[g] = freshTrack(todayRef.current);
        }
        const kept: Progress = { ...next, lastDay: cur.lastDay, today: todayOf(next) };
        fromRemote.current = kept;
        ref.current = kept;
        setProgress(kept);
      },
      wipe: () => {
        const next: Progress = {
          ...DEFAULT,
          ...settingsOf(ref.current),
          lastDay: dayKey(),
          today: { day: dayKey(), stars: 0, stickers: [] },
        };
        fromRemote.current = next;
        ref.current = next;
        setProgress(next);
        tracks.current = freshTracks();
        clearStats();
        resetPulse();
      },
      defaults: DEFAULT,
    });
  }, []);

  return {
    progress,
    today,
    visit,
    addStar,
    reportResult,
    noteBest,
    climbingIn,
    noteRide,
    setBuddy,
    placeInScene,
    setSessionMin,
    lockDay,
    unlockDay,
    toggleSound,
    toggleVoice,
    toggleHaptics,
    setTapGap,
    setCycleNext,
    setCyclePace,
    setGameHidden,
    setGroupTap,
    setHomeView,
    setPororoChance: setPororoChanceSetting,
    beginAdventure,
    noteAdventurePick,
    noteAdventureStop,
    endAdventure,
    setAdventureStops,
    setLevel,
    setFollowLevel,
    reset,
  };
}
