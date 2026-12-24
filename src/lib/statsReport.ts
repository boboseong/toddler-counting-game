import {
  ADVENTURE_KINDS,
  GAME_IDS,
  GAME_NAMES,
  MAX_LEVELS,
  isFollowGame,
  obj,
  subj,
  topic,
  type GameId,
} from "./data";
import {
  KEEP_ROUND_DAYS,
  daysBetween,
  isNormal,
  shiftDay,
  type DaySummary,
  type GameCount,
  type Mode,
  type Round,
  type StatEvent,
  type StatsData,
} from "./stats";

/**
 * 부모님 기록 탭에 보여 줄 숫자를 기록(lib/stats.ts)에서 뽑는다. 화면은 components/StatsPanel.tsx.
 * 점수나 또래 비교는 만들지 않는다. '한 번에 맞힌 판'은 저장된 단계로 낸 보통 판으로만 센다 (isNormal).
 */

export type Period = "today" | "7" | "30" | "all";

export const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "오늘" },
  { id: "7", label: "7일" },
  { id: "30", label: "30일" },
  { id: "all", label: "전체" },
];

export interface Range {
  from: string;
  to: string;
  days: string[];
}

export function rangeOf(period: Period, today: string, since: string | null): Range {
  const back = period === "today" ? 0 : period === "7" ? 6 : period === "30" ? 29 : null;
  let from = back === null ? (since ?? today) : shiftDay(today, back);
  if (from > today) from = today;
  const days: string[] = [];
  for (let d = from; d <= today; d = shiftDay(d, -1)) days.push(d);
  return { from, to: today, days };
}

/** 수를 묻는 놀이 (숫자별 기록이 쌓이는 놀이) */
export const NUMBER_GAMES: GameId[] = ["howmany", "dentist", "find", "hidden", "elevator", "stairs", "share", "bus", "dial", "hideseek", "wake", "bath"];

/** 놀이별 현황의 묶음 (모험의 놀이 갈래와 같다) */
export const KIND_GROUPS: { id: string; label: string; games: GameId[] }[] = [
  { id: "count", label: "세기", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "count") },
  { id: "numeral", label: "숫자 알기", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "numeral") },
  { id: "amount", label: "양 견주기", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "amount") },
  { id: "size", label: "크기 · 길이 견주기", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "size") },
  { id: "order", label: "몇 번째", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "order") },
  { id: "pattern", label: "규칙", games: GAME_IDS.filter((g) => ADVENTURE_KINDS[g] === "pattern") },
  { id: "follow", label: "따라 세기", games: GAME_IDS.filter((g) => isFollowGame(g)) },
];

export const MODE_LABELS: Record<Mode, string> = {
  f: "혼자 고르기",
  c: "빙글빙글",
  a: "모험 정류장",
  r: "모험 사이 놀이",
  d: "한 판 다녀오기",
};

function emptyCount(): GameCount {
  return { n: 0, c: 0, h: 0, s: 0, g: 0, x: 0, k: 0, kc: 0, f: 0, sec: 0 };
}

function addCount(to: GameCount, c: GameCount) {
  for (const k of Object.keys(to) as (keyof GameCount)[]) to[k] += c[k] ?? 0;
}

/** 기간 안의 놀이별 판 수 */
export function gameCounts(data: StatsData, range: Range): Partial<Record<GameId, GameCount>> {
  const out: Partial<Record<GameId, GameCount>> = {};
  for (const d of range.days) {
    const s = data.summaries[d];
    if (!s) continue;
    for (const [g, c] of Object.entries(s.games) as [GameId, GameCount][]) addCount((out[g] ??= emptyCount()), c);
  }
  return out;
}

function totalOf(counts: Partial<Record<GameId, GameCount>>): GameCount {
  const t = emptyCount();
  for (const c of Object.values(counts)) if (c) addCount(t, c);
  return t;
}

/* ---------- 한눈에 ---------- */

export interface DayBar {
  day: string;
  ms: number;
  rounds: number;
}

export interface Overview {
  ms: number;
  /** 논 날 (논 시간이나 판이 있는 날) */
  playedDays: number;
  rounds: number;
  normal: number;
  clean: number;
  bars: DayBar[];
  /** 막대 하나가 일주일이면 true (기간이 길 때) */
  weekly: boolean;
}

function roundsOn(s: DaySummary | undefined): number {
  if (!s) return 0;
  let n = 0;
  for (const c of Object.values(s.games)) n += c?.n ?? 0;
  return n;
}

export function overview(data: StatsData, range: Range): Overview {
  const counts = totalOf(gameCounts(data, range));
  let ms = 0;
  let playedDays = 0;
  const daily: DayBar[] = range.days.map((day) => {
    const m = data.daily[day]?.ms ?? 0;
    const r = roundsOn(data.summaries[day]);
    ms += m;
    if (m > 0 || r > 0) playedDays += 1;
    return { day, ms: m, rounds: r };
  });
  const weekly = daily.length > 31;
  let bars = daily;
  if (weekly) {
    bars = [];
    for (let i = 0; i < daily.length; i += 7) {
      const chunk = daily.slice(i, i + 7);
      bars.push({
        day: chunk[0].day,
        ms: chunk.reduce((a, b) => a + b.ms, 0),
        rounds: chunk.reduce((a, b) => a + b.rounds, 0),
      });
    }
  }
  return { ms, playedDays, rounds: counts.n, normal: counts.k, clean: counts.kc, bars, weekly };
}

/* ---------- 단계의 흐름 ---------- */

/** 날마다 그날 끝의 단계 (적힌 날이 없으면 앞날의 단계를 이어 쓴다. 기록이 시작되기 전은 null) */
export function levelSeries(data: StatsData, game: GameId, days: string[], current: number, today: string): (number | null)[] {
  const known = Object.keys(data.daily)
    .filter((d) => data.daily[d].L?.[game] !== undefined)
    .sort();
  let ki = 0;
  let last: number | null = null;
  // 첫날 앞에 적힌 단계가 있으면 그것부터
  while (ki < known.length && known[ki] < days[0]) last = data.daily[known[ki++]].L![game]!;
  return days.map((d) => {
    while (ki < known.length && known[ki] <= d) last = data.daily[known[ki++]].L![game]!;
    if (d === today) return current;
    return last;
  });
}

/** 단계 표가 바뀐 날 (그래프에 경계를 긋는다) */
export function tableChanges(data: StatsData, days: string[]): string[] {
  const out: string[] = [];
  let prev: number | undefined;
  for (const d of days) {
    const v = data.daily[d]?.lvv;
    if (v === undefined) continue;
    if (prev !== undefined && v !== prev) out.push(d);
    prev = v;
  }
  return out;
}

/* ---------- 놀이별 현황 ---------- */

export interface GameStatus {
  game: GameId;
  /** 최근 판 (저장된 단계로 낸 보통 판, 최근 RECENT 판) */
  recent: number;
  recentClean: number;
  /** 최근 14일의 단계 */
  trend: (number | null)[];
  /** 마지막으로 한 날 (없으면 null) */
  last: string | null;
  /** 기간 안에 끝낸 판 */
  rounds: number;
}

export const RECENT = 20;

export function gameStatus(
  data: StatsData,
  range: Range,
  levels: Record<GameId, number>,
  levelDays: Partial<Record<GameId, string>>,
  today: string,
): GameStatus[] {
  const counts = gameCounts(data, range);
  const trendDays = rangeOf("all", today, shiftDay(today, 13)).days;
  return GAME_IDS.map((game) => {
    const normal = data.rounds.filter((r) => r.g === game && r.o !== "x" && isNormal(r));
    const recent = normal.slice(-RECENT);
    const lastRound = [...data.rounds].reverse().find((r) => r.g === game)?.day ?? null;
    const lastSaved = levelDays[game] ?? null;
    const last = [lastRound, lastSaved].filter((x): x is string => !!x).sort().pop() ?? null;
    return {
      game,
      recent: recent.length,
      recentClean: recent.filter((r) => r.o === "c").length,
      trend: isFollowGame(game) ? [] : levelSeries(data, game, trendDays, levels[game], today),
      last,
      rounds: counts[game]?.n ?? 0,
    };
  });
}

export function agoLabel(day: string | null, today: string): string {
  if (!day) return "안 해 봄";
  const n = daysBetween(day, today);
  if (n <= 0) return "오늘";
  if (n === 1) return "어제";
  return `${n}일 전`;
}

/* ---------- 놀이 상세 ---------- */

export interface LevelCount {
  level: number;
  rounds: number;
  clean: number;
}

export interface NumberCount {
  n: number;
  asked: number;
  clean: number;
}

export interface Confusion {
  want: number;
  picked: number;
  count: number;
}

export interface GameDetail {
  /** 기간 안의 단계별 판 수 (저장된 단계로 낸 보통 판만, 판마다의 기록이 남은 날만) */
  levels: LevelCount[];
  /** 기간 안의 날마다 끝낸 판 */
  perDay: { day: string; rounds: number }[];
  /** 물어본 수마다 (수를 묻는 놀이만) */
  numbers: NumberCount[];
  /** 자주 틀리게 고른 수 (많은 것부터) */
  confusions: Confusion[];
  /** 한 판에 걸린 시간 (초, 끝낸 판의 가운데 값) */
  medianSec: number | null;
  /** 같이 하는 판 · 힌트 받고 맞힌 판 · 어려워하다 나간 판 */
  guided: number;
  hinted: number;
  quit: number;
  /** 기간 일부가 판마다의 기록이 지워진 날이다 (단계별 · 숫자별은 최근 KEEP_ROUND_DAYS 일만) */
  partial: boolean;
}

function roundsIn(data: StatsData, range: Range, game?: GameId): Round[] {
  return data.rounds.filter((r) => r.day >= range.from && r.day <= range.to && (!game || r.g === game));
}

export function confusionsOf(rounds: Round[]): Confusion[] {
  const map = new Map<string, Confusion>();
  for (const r of rounds) {
    for (const [want, picked] of r.w) {
      const key = `${want}>${picked}`;
      const c = map.get(key) ?? { want, picked, count: 0 };
      c.count += 1;
      map.set(key, c);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.want - b.want);
}

export function gameDetail(data: StatsData, range: Range, game: GameId, today: string): GameDetail {
  const rs = roundsIn(data, range, game);
  const byLevel = new Map<number, LevelCount>();
  for (const r of rs) {
    if (r.o === "x" || !isNormal(r)) continue;
    const c = byLevel.get(r.lv) ?? { level: r.lv, rounds: 0, clean: 0 };
    c.rounds += 1;
    if (r.o === "c") c.clean += 1;
    byLevel.set(r.lv, c);
  }
  const byNum = new Map<number, NumberCount>();
  for (const r of rs) {
    if (r.n === null || r.o === "g") continue;
    const c = byNum.get(r.n) ?? { n: r.n, asked: 0, clean: 0 };
    c.asked += 1;
    if (r.o === "c") c.clean += 1;
    byNum.set(r.n, c);
  }
  const done = rs.filter((r) => r.o !== "x").map((r) => r.sec).sort((a, b) => a - b);
  return {
    levels: [...byLevel.values()].sort((a, b) => a.level - b.level),
    perDay: range.days.map((day) => ({ day, rounds: data.summaries[day]?.games[game]?.n ?? 0 })),
    numbers: [...byNum.values()].sort((a, b) => a.n - b.n),
    confusions: confusionsOf(rs.filter((r) => r.o !== "g")).slice(0, 6),
    medianSec: done.length > 0 ? done[Math.floor(done.length / 2)] : null,
    guided: rs.filter((r) => r.o === "g").length,
    hinted: rs.filter((r) => r.o === "h").length,
    quit: rs.filter((r) => r.o === "x").length,
    partial: range.from < shiftDay(today, KEEP_ROUND_DAYS - 1),
  };
}

/* ---------- 놀이 방식 ---------- */

export interface Style {
  modes: { mode: Mode; rounds: number }[];
  total: number;
  top: { game: GameId; rounds: number }[];
  /** 혼자 고른 판 · 그 가운데 톡톡 세기 · 거품 팡팡 */
  free: number;
  freeFollow: number;
  guided: number;
  hinted: number;
  quit: number;
  /** 한 판 다녀오기 (다녀온 판 수) */
  detours: number;
}

export function playStyle(data: StatsData, range: Range): Style {
  const counts = gameCounts(data, range);
  const modes = new Map<Mode, number>();
  for (const d of range.days) {
    const s = data.summaries[d];
    if (!s) continue;
    for (const [m, n] of Object.entries(s.modes) as [Mode, number][]) modes.set(m, (modes.get(m) ?? 0) + n);
  }
  const order: Mode[] = ["f", "c", "a", "r", "d"];
  const total = totalOf(counts);
  return {
    modes: order.map((mode) => ({ mode, rounds: modes.get(mode) ?? 0 })).filter((m) => m.rounds > 0),
    total: total.n,
    top: (Object.entries(counts) as [GameId, GameCount][])
      .map(([game, c]) => ({ game, rounds: c.n }))
      .filter((x) => x.rounds > 0)
      .sort((a, b) => b.rounds - a.rounds)
      .slice(0, 5),
    free: total.f,
    freeFollow: (counts.tap?.f ?? 0) + (counts.bubbles?.f ?? 0),
    guided: total.g,
    hinted: total.h,
    quit: total.x,
    detours: modes.get("d") ?? 0,
  };
}

/* ---------- 단계 변화 기록 ---------- */

export const LEVEL_EVENT_KINDS = ["up", "down", "review", "manual", "best"] as const;

export function levelEvents(data: StatsData, range: Range): StatEvent[] {
  return data.events
    .filter((e) => (LEVEL_EVENT_KINDS as readonly string[]).includes(e.k) && e.d >= range.from && e.d <= range.to)
    .reverse();
}

export function eventText(e: StatEvent): string {
  const name = e.g ? GAME_NAMES[e.g] : "";
  switch (e.k) {
    case "up":
      return `${name} ${e.a}단계에서 ${e.b}단계로 올라감`;
    case "down":
      return `${name} ${e.a}단계에서 ${e.b}단계로 내려감`;
    case "review":
      return `${name} 복습에서 ${e.b}단계로 내려감`;
    case "manual":
      // 톡톡 세기 · 거품 팡팡은 0 단계가 자동
      if (e.g && isFollowGame(e.g)) {
        const lv = (n: number | undefined) => (n ? `${n}단계` : "자동");
        return `${name} 부모님이 ${lv(e.a)}에서 ${lv(e.b)}${e.b ? "로" : "으로"} 바꿈`;
      }
      return `${name} 부모님이 ${e.a}단계에서 ${e.b}단계로 바꿈`;
    case "best":
      return `${name} ${e.b}단계 처음 한 번에 성공`;
    default:
      return "";
  }
}

/* ---------- 눈에 띄는 것 ---------- */

/** 숫자 뒤의 을/를 (한자어 읽기: 일·삼·육·칠·팔·십·영은 받침이 있다) */
export function numObj(n: number): string {
  const d = Math.abs(n) % 10;
  return `${n}${[0, 1, 3, 6, 7, 8].includes(d) ? "을" : "를"}`;
}

export function notables(
  data: StatsData,
  range: Range,
  levels: Record<GameId, number>,
  levelDays: Partial<Record<GameId, string>>,
  today: string,
): string[] {
  const ups: string[] = [];
  const downs: string[] = [];
  const before = shiftDay(range.from, 1);
  for (const g of GAME_IDS) {
    if (isFollowGame(g)) continue;
    const [start] = levelSeries(data, g, [before], levels[g], today);
    const now = levels[g];
    if (start === null || start === now) continue;
    if (now > start) ups.push(`${subj(GAME_NAMES[g])} ${start}단계에서 ${now}단계로 올랐어요`);
    else downs.push(`${topic(GAME_NAMES[g])} ${start}단계에서 ${now}단계로 내려와 있어요`);
  }

  // 자주 틀리게 고른 수 (놀이마다 가장 많은 것, 세 번 넘게)
  const confs: { text: string; count: number }[] = [];
  for (const g of NUMBER_GAMES) {
    const top = confusionsOf(roundsIn(data, range, g).filter((r) => r.o !== "g"))[0];
    if (top && top.count >= 3) {
      confs.push({
        text: `${GAME_NAMES[g]}에서 답이 ${top.want}일 때 ${numObj(top.picked)} 고른 일이 ${top.count}번 있었어요`,
        count: top.count,
      });
    }
  }
  confs.sort((a, b) => b.count - a.count);

  // 한 단계에 오래 머무는 놀이: 최근 7일 가운데 사흘 넘게 했고, 일주일 넘게 같은 단계
  const stuck: { text: string; days: number }[] = [];
  const week = rangeOf("7", today, null);
  for (const g of GAME_IDS) {
    if (isFollowGame(g) || levels[g] >= MAX_LEVELS[g]) continue;
    const playedDays = week.days.filter((d) => (data.summaries[d]?.games[g]?.k ?? 0) > 0).length;
    if (playedDays < 3) continue;
    const series = levelSeries(data, g, rangeOf("all", today, shiftDay(today, 60)).days, levels[g], today);
    let same = 0;
    for (let i = series.length - 1; i >= 0 && series[i] === levels[g]; i--) same += 1;
    if (same >= 8 && series[series.length - same - 1] !== null) {
      stuck.push({ text: `${topic(GAME_NAMES[g])} ${levels[g]}단계에서 ${same}일째 머물러요`, days: same });
    }
  }
  stuck.sort((a, b) => b.days - a.days);

  // 한동안 안 한 놀이 (해 본 적이 있는 놀이 가운데 가장 오래된 것)
  const away: { text: string; days: number }[] = [];
  for (const g of GAME_IDS) {
    if (isFollowGame(g)) continue;
    const lastRound = [...data.rounds].reverse().find((r) => r.g === g)?.day;
    const last = [lastRound, levelDays[g]].filter((x): x is string => !!x).sort().pop();
    if (!last) continue;
    const n = daysBetween(last, today);
    if (n >= 7) away.push({ text: `${obj(GAME_NAMES[g])} ${n}일째 안 했어요`, days: n });
  }
  away.sort((a, b) => b.days - a.days);

  // 혼자 고를 때 톡톡 세기 · 거품 팡팡으로 돌아가는지
  const style = playStyle(data, range);
  const retreat =
    style.free >= 20 && style.freeFollow / style.free >= 0.4
      ? [`혼자 고른 ${style.free}판 가운데 ${style.freeFollow}판이 톡톡 세기·거품 팡팡이에요`]
      : [];

  const out = [
    ...ups.slice(0, 2),
    ...confs.slice(0, 1).map((c) => c.text),
    ...stuck.slice(0, 1).map((s) => s.text),
    ...away.slice(0, 1).map((a) => a.text),
    ...downs.slice(0, 1),
    ...retreat,
  ];
  return out.slice(0, 4);
}
