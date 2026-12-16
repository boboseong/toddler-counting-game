import { GAME_IDS, LEVELS_VERSION, isFollowGame, type GameId } from "./data";
import { APP_VERSION } from "./versions";
import { getPeers } from "../sync/state";

/**
 * 부모님 기록 탭의 재료: 판마다의 기록 · 날짜별 기록 · 단계 변화와 받은 것의 날짜.
 * 진행 기록(useProgress)과 따로, 이 기기의 localStorage 에 적는다. 부모님이 계정에 로그인하면
 * 이 폰의 것을 그대로 계정에 올리고(sync/cloud.ts), 기록 탭은 다른 폰의 사본까지 더해서 보여 준다.
 *
 * - 판마다의 기록은 날짜마다 따로 적고(roundsKey), KEEP_ROUND_DAYS 일이 지나면 날짜별 요약만 남기고 지운다
 * - 날짜별 기록(DAILY_KEY)은 논 시간 · 모은 별 · 그날 끝의 단계 · 앱 버전, 오래된 날은 요약까지
 * - 단계 변화와 받은 것(EVENTS_KEY)은 계속 둔다 (EVENTS_MAX 개까지)
 *
 * 한 판의 흐름: 놀이가 새 판을 만들 때(App.planRound) openRound → 결과가 나올 때마다 roundEvent ·
 * 수를 묻는 놀이는 roundAsked / roundWrong → 판을 끝내면(App.handleWin) closeRound.
 * 판을 끝내지 않고 다른 화면으로 가면 quitRounds: 어려워한 판만 '어려워하다 나간 판'으로 적는다.
 */

const PREFIX = "sutja-nori-stats-v1";
const DAILY_KEY = `${PREFIX}-daily`;
const EVENTS_KEY = `${PREFIX}-events`;
const ROUNDS_PREFIX = `${PREFIX}-r-`;
const roundsKey = (day: string) => `${ROUNDS_PREFIX}${day}`;

/** 판마다의 기록을 두는 날 수. 지난 날은 날짜별 요약만 남는다 */
export const KEEP_ROUND_DAYS = 90;
/** 단계 변화와 받은 것은 이만큼까지 (넘치면 오래된 것부터) */
const EVENTS_MAX = 3000;
/** 한 판에 적는 틀린 고름은 이만큼까지 */
const WRONG_MAX = 6;
/** 논 시간은 이만큼 쌓일 때마다 적는다 (그사이에 앱이 닫혀도 잃는 것은 이만큼까지) */
const MS_FLUSH = 10_000;

/**
 * 판의 결과
 * - c: 한 번에 맞혔다 (틀리지도 힌트를 받지도 않음)
 * - h: 힌트를 받거나 도움을 받고 맞혔다 (15초 힌트 · 엘리베이터 외우기 문제에서 한 번 틀림)
 * - s: 틀린 적이 있고 끝까지 했다
 * - g: 같이 하는 판을 끝냈다
 * - x: 어려워하다 끝내지 않고 나갔다
 */
export type Outcome = "c" | "h" | "s" | "g" | "x";

/**
 * 어떻게 논 판인지
 * - f: 혼자 고른 놀이 · c: 빙글빙글 · a: 모험의 정류장 · r: 모험의 정류장 사이 놀이 · d: 한 판 다녀오기
 */
export type Mode = "f" | "c" | "a" | "r" | "d";

/**
 * 저장되는 한 판: [끝난 시각(자정부터 초), 놀이, 낸 단계, 저장된 단계, 결과, 방식, 걸린 초, 표시, 물어본 수, 틀린 고름].
 * 단계가 없는 톡톡 세기 · 거품 팡팡은 단계가 0. 표시: 1 도전 판, 2 복습 판.
 * 틀린 고름: [그때 맞는 수, 고른 수] (물어본 수가 판 도중에 바뀌는 놀이도 있어서 짝으로 적는다)
 */
export type RoundRow = [number, GameId, number, number, Outcome, Mode, number, number, (number | null)?, ([number, number][])?];

/** 읽기 좋게 푼 한 판 */
export interface Round {
  day: string;
  /** 자정부터 초 */
  t: number;
  g: GameId;
  lv: number;
  sv: number;
  o: Outcome;
  m: Mode;
  sec: number;
  challenge: boolean;
  review: boolean;
  n: number | null;
  w: [number, number][];
}

/** 놀이 하나의 판 수 (날짜별 요약에 쓴다) */
export interface GameCount {
  /** 끝낸 판 (나간 판은 빼고) */
  n: number;
  c: number;
  h: number;
  s: number;
  g: number;
  x: number;
  /** 저장된 단계로 낸 보통 판 (같이 하는 판 · 복습 판 · 다녀오는 판 · 모험의 쉬운 판은 빼고) */
  k: number;
  /** 그 가운데 한 번에 맞힌 판 */
  kc: number;
  /** 혼자 고른 판 */
  f: number;
  /** 걸린 초 */
  sec: number;
}

export interface DaySummary {
  games: Partial<Record<GameId, GameCount>>;
  modes: Partial<Record<Mode, number>>;
}

/** 날짜별 기록 */
export interface DailyRow {
  /** 논 시간 (놀이 화면에 있던 시간, 잠금을 풀어도 이어서 센다) */
  ms: number;
  /** 모은 별 */
  st: number;
  /** 그날 마지막으로 본 단계 (단계가 있는 놀이만) */
  L?: Partial<Record<GameId, number>>;
  /** 단계 표 버전 (LEVELS_VERSION. 단계 번호의 뜻이 바뀌면 그래프에 경계를 긋는다) */
  lvv?: number;
  /** 앱 버전 */
  v?: string;
  /** 판마다의 기록을 지운 날의 요약 */
  s?: DaySummary;
}

export type EventKind =
  | "up"
  | "down"
  | "review"
  | "manual"
  | "best"
  | "sticker"
  | "shiny"
  | "adv"
  | "baby"
  | "bye"
  | "unlock";

/**
 * 단계 변화와 받은 것
 * - up/down/review(복습에서 내려감)/manual(부모님이 바꿈): a 에서 b 단계로
 * - best: b 단계를 처음 한 번에 맞힘
 * - sticker/shiny: a 번 스티커 · adv: 모험 완주 (x 지도) · baby: 새 아기 친구 (x id)
 * - bye: "오늘은 여기까지" · unlock: 부모님이 풀어 줌
 */
export interface StatEvent {
  d: string;
  t: number;
  k: EventKind;
  g?: GameId;
  a?: number;
  b?: number;
  x?: string;
}

export function statsDay(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function secOfDay(d = new Date()): number {
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}

/** day 에서 n 일 앞 (음수면 뒤) */
export function shiftDay(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return statsDay(new Date(y, m - 1, d - n));
}

/** a 에서 b 까지 며칠 (b 가 뒤면 양수) */
export function daysBetween(a: string, b: string): number {
  const p = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((p(b) - p(a)) / 86_400_000);
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 공간이 모자라면 이번 기록은 건너뛴다 */
  }
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/* ---------- 기록하기 ---------- */

// 저장할 때마다 저장된 것을 다시 읽어서 고친다 (다른 탭이나 예전 화면이 적은 것을 덮어쓰지 않게).
// 논 시간만 조금씩 모았다가(msPending) 한꺼번에 더한다
let msPending = 0;
let msDay = "";
let pruned = false;

function readDaily(): Record<string, DailyRow> {
  const raw = read<Record<string, DailyRow>>(DAILY_KEY, {});
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

/** 날짜별 기록의 그날 줄을 고친다 */
function editDay(day: string, edit: (row: DailyRow) => boolean | void) {
  const all = readDaily();
  const row = (all[day] ??= { ms: 0, st: 0 });
  if (edit(row) === false) return;
  row.v = APP_VERSION;
  row.lvv = LEVELS_VERSION;
  write(DAILY_KEY, all);
}

function readEvents(): StatEvent[] {
  const raw = read<StatEvent[]>(EVENTS_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

/** 놀이 화면에 있던 시간을 더한다 (App 이 1초마다) */
export function addPlayMs(ms: number) {
  if (ms <= 0) return;
  const day = statsDay();
  if (msDay !== day) flushStats();
  msDay = day;
  msPending += ms;
  if (msPending >= MS_FLUSH) flushStats();
}

/** 별을 받았다 */
export function addStars(n: number) {
  if (n <= 0) return;
  editDay(statsDay(), (row) => {
    row.st += n;
  });
}

/** 지금 단계를 오늘의 단계로 적어 둔다 (바뀌었을 때만 저장) */
export function noteLevels(levels: Record<GameId, number>) {
  editDay(statsDay(), (row) => {
    const L: Partial<Record<GameId, number>> = {};
    let changed = !row.L;
    for (const g of GAME_IDS) {
      if (isFollowGame(g)) continue;
      L[g] = levels[g];
      if (row.L?.[g] !== levels[g]) changed = true;
    }
    if (!changed) return false;
    row.L = L;
  });
}

/** 단계 변화나 받은 것을 적는다 */
export function noteEvent(e: Omit<StatEvent, "d" | "t">) {
  const list = readEvents();
  const now = new Date();
  list.push({ d: statsDay(now), t: secOfDay(now), ...e });
  if (list.length > EVENTS_MAX) list.splice(0, list.length - EVENTS_MAX);
  write(EVENTS_KEY, list);
}

/** 모아 둔 논 시간을 적는다 (화면이 꺼지거나 앱이 닫힐 때도) */
export function flushStats() {
  if (msPending <= 0 || !msDay) return;
  const ms = msPending;
  msPending = 0;
  editDay(msDay, (row) => {
    row.ms += ms;
  });
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushStats);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushStats();
  });
}

/* ---------- 한 판 ---------- */

export interface RoundStart {
  lv: number;
  sv: number;
  m: Mode;
  guided: boolean;
  challenge: boolean;
  review: boolean;
}

interface OpenRound extends RoundStart {
  g: GameId;
  t0: number;
  idle: boolean;
  miss: boolean;
  n: number | null;
  w: [number, number][];
}

const open: Partial<Record<GameId, OpenRound>> = {};
/** 마지막으로 시작한 판의 놀이 (놀이가 알리는 물어본 수 · 틀린 고름을 여기에 붙인다) */
let lastOpen: GameId | null = null;

export function roundOpen(game: GameId): boolean {
  return !!open[game];
}

/** 새 판이 시작됐다. 다른 놀이에서 끝내지 않은 판은 나간 것으로 친다 */
export function openRound(game: GameId, start: RoundStart) {
  quitRounds(game);
  const prev = open[game];
  // 같은 판을 두 번 묻는 일이 있어도(새 판을 만들다 다시 만들기) 아직 아무 일이 없었으면 새것으로 바꾼다
  if (prev && (prev.idle || prev.miss || prev.w.length > 0)) closeAs(prev, "x");
  open[game] = { ...start, g: game, t0: performance.now(), idle: false, miss: false, n: null, w: [] };
  lastOpen = game;
}

/** 이 판에서 물어본 수 (수를 묻는 놀이가 판을 시작할 때) */
export function roundAsked(n: number) {
  const r = lastOpen ? open[lastOpen] : undefined;
  if (r && Number.isFinite(n)) r.n = n;
}

/** 틀리게 골랐다: picked 를 골랐는데 expected 가 맞았다 (expected 가 없으면 물어본 수) */
export function roundWrong(picked: number, expected?: number) {
  const r = lastOpen ? open[lastOpen] : undefined;
  const want = expected ?? r?.n;
  if (!r || want === null || want === undefined || !Number.isFinite(picked) || picked === want) return;
  if (r.w.length < WRONG_MAX) r.w.push([want, picked]);
}

/** 판의 결과 (App.handleResult 가 놀이가 알린 그대로 넘긴다) */
export function roundEvent(game: GameId, ok: boolean, how?: "idle" | "idleMiss" | "guided") {
  const r = open[game];
  if (!r || ok) return;
  if (how === "idle") r.idle = true;
  else r.miss = true;
}

function outcomeOf(r: OpenRound): Outcome {
  if (r.guided) return "g";
  if (r.miss) return "s";
  if (r.idle || r.w.length > 0) return "h";
  return "c";
}

function closeAs(r: OpenRound, outcome: Outcome) {
  delete open[r.g];
  if (lastOpen === r.g) lastOpen = null;
  const now = new Date();
  const day = statsDay(now);
  const sec = Math.min(3600, Math.max(0, Math.round((performance.now() - r.t0) / 1000)));
  const flags = (r.challenge ? 1 : 0) | (r.review ? 2 : 0);
  const row: RoundRow = [secOfDay(now), r.g, r.lv, r.sv, outcome, r.m, sec, flags];
  if (r.n !== null || r.w.length > 0) row.push(r.n);
  if (r.w.length > 0) row.push(r.w);
  const raw = read<RoundRow[]>(roundsKey(day), []);
  const rows = Array.isArray(raw) ? raw : [];
  rows.push(row);
  write(roundsKey(day), rows);
  if (!pruned) pruneOld(day);
}

/** 판을 끝냈다 */
export function closeRound(game: GameId) {
  const r = open[game];
  if (r) closeAs(r, outcomeOf(r));
}

/** 끝내지 않은 판을 버린다 (except 놀이는 그대로). 어려워한 판은 '어려워하다 나간 판'으로 적는다 */
export function quitRounds(except: GameId | null = null) {
  for (const g of Object.keys(open) as GameId[]) {
    if (g === except) continue;
    const r = open[g]!;
    if (!r.guided && (r.miss || r.idle || r.w.length > 0)) closeAs(r, "x");
    else {
      delete open[g];
      if (lastOpen === g) lastOpen = null;
    }
  }
}

/* ---------- 오래된 판 정리 ---------- */

function emptyCount(): GameCount {
  return { n: 0, c: 0, h: 0, s: 0, g: 0, x: 0, k: 0, kc: 0, f: 0, sec: 0 };
}

/** 저장된 단계로 낸 보통 판인지 (한 번에 맞힌 비율은 이런 판으로만 본다) */
export function isNormal(r: Pick<Round, "lv" | "sv" | "o" | "m" | "review">): boolean {
  return r.lv > 0 && r.lv === r.sv && r.o !== "g" && !r.review && r.m !== "d" && r.m !== "r";
}

export function summarize(rounds: Round[]): DaySummary {
  const games: Partial<Record<GameId, GameCount>> = {};
  const modes: Partial<Record<Mode, number>> = {};
  for (const r of rounds) {
    const c = (games[r.g] ??= emptyCount());
    c[r.o] += 1;
    if (r.o !== "x") {
      c.n += 1;
      modes[r.m] = (modes[r.m] ?? 0) + 1;
      if (r.m === "f") c.f += 1;
    }
    if (isNormal(r) && r.o !== "x") {
      c.k += 1;
      if (r.o === "c") c.kc += 1;
    }
    c.sec += r.sec;
  }
  return { games, modes };
}

function decode(day: string, row: RoundRow): Round | null {
  if (!Array.isArray(row) || row.length < 8) return null;
  const [t, g, lv, sv, o, m, sec, fl, n, w] = row;
  if (!(GAME_IDS as string[]).includes(g)) return null;
  return {
    day,
    t: Number(t) || 0,
    g,
    lv: Number(lv) || 0,
    sv: Number(sv) || 0,
    o,
    m,
    sec: Number(sec) || 0,
    challenge: (fl & 1) !== 0,
    review: (fl & 2) !== 0,
    n: typeof n === "number" ? n : null,
    w: Array.isArray(w) ? w.filter((p) => Array.isArray(p) && p.length === 2) : [],
  };
}

function roundDays(): string[] {
  const days: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(ROUNDS_PREFIX)) {
        const d = k.slice(ROUNDS_PREFIX.length);
        if (DAY_RE.test(d)) days.push(d);
      }
    }
  } catch {
    /* ignore */
  }
  return days.sort();
}

function loadRounds(day: string): Round[] {
  const raw = read<RoundRow[]>(roundsKey(day), []);
  if (!Array.isArray(raw)) return [];
  return raw.map((r) => decode(day, r)).filter((r): r is Round => r !== null);
}

/** KEEP_ROUND_DAYS 일이 지난 판마다의 기록은 날짜별 요약으로 바꾸고 지운다 */
export function pruneOld(today = statsDay()) {
  pruned = true;
  const cutoff = shiftDay(today, KEEP_ROUND_DAYS);
  const old = roundDays().filter((day) => day < cutoff);
  if (old.length === 0) return;
  const all = readDaily();
  for (const day of old) {
    const row = (all[day] ??= { ms: 0, st: 0 });
    row.s = summarize(loadRounds(day));
  }
  write(DAILY_KEY, all);
  for (const day of old) {
    try {
      localStorage.removeItem(roundsKey(day));
    } catch {
      /* ignore */
    }
  }
}

/* ---------- 계정에 올리기 (sync/cloud.ts) ---------- */

/** 올릴 것: 날짜별 기록 · 단계 변화와 받은 것 · 날짜마다 판마다의 기록 (모아 둔 논 시간도 먼저 적는다) */
export function rawStats(): { daily: Record<string, DailyRow>; events: StatEvent[]; rounds: Record<string, RoundRow[]> } {
  flushStats();
  if (!pruned) pruneOld();
  const rounds: Record<string, RoundRow[]> = {};
  for (const day of roundDays()) {
    const raw = read<RoundRow[]>(roundsKey(day), []);
    if (Array.isArray(raw)) rounds[day] = raw;
  }
  return { daily: readDaily(), events: readEvents(), rounds };
}

/* ---------- 이름 없는 하루 요약 (lib/pulse.ts) ---------- */

/** 이 기기에서 그날 있었던 것 (다른 기기의 사본은 넣지 않는다) */
export function ownDay(day: string): { row: DailyRow | undefined; rounds: Round[]; events: StatEvent[] } {
  flushStats();
  return { row: readDaily()[day], rounds: loadRounds(day), events: readEvents().filter((e) => e.d === day) };
}

/** 이 기기에 기록이 있는 날들 (오래된 날부터) */
export function ownDays(): string[] {
  const days = new Set<string>([...Object.keys(readDaily()), ...roundDays()]);
  return [...days].filter((d) => DAY_RE.test(d)).sort();
}

/* ---------- 읽기 (기록 탭) ---------- */

export interface StatsData {
  daily: Record<string, DailyRow>;
  events: StatEvent[];
  /** 남아 있는 판마다의 기록 (최근 KEEP_ROUND_DAYS 일), 오래된 것부터 */
  rounds: Round[];
  /** 날짜마다 판 수 요약 (판마다의 기록이 있으면 거기서, 없으면 저장된 요약) */
  summaries: Record<string, DaySummary>;
  /** 기록이 시작된 날 (없으면 null) */
  since: string | null;
  /** 기록을 합친 폰 수 (이 폰 + 계정으로 이어진 다른 폰) */
  devices: number;
}

function addSummary(a: DaySummary | undefined, b: DaySummary): DaySummary {
  if (!a) return JSON.parse(JSON.stringify(b)) as DaySummary;
  const games = { ...a.games };
  for (const [g, c] of Object.entries(b.games) as [GameId, GameCount][]) {
    const t = { ...(games[g] ?? emptyCount()) };
    for (const k of Object.keys(t) as (keyof GameCount)[]) t[k] += c[k] ?? 0;
    games[g] = t;
  }
  const modes = { ...a.modes };
  for (const [m, n] of Object.entries(b.modes) as [Mode, number][]) modes[m] = (modes[m] ?? 0) + n;
  return { games, modes };
}

export function loadStats(): StatsData {
  flushStats();
  if (!pruned) pruneOld();
  const own = readDaily();
  const peers = Object.values(getPeers());
  // 날짜별 기록: 논 시간 · 별은 폰마다 더하고, 그날의 단계는 이 폰 것이 없으면 다른 폰 것
  const d: Record<string, DailyRow> = {};
  for (const [day, row] of Object.entries(own)) d[day] = { ...row };
  const storedSummaries: Record<string, DaySummary> = {};
  for (const [day, row] of Object.entries(own)) if (row.s) storedSummaries[day] = row.s;
  for (const p of peers) {
    for (const [day, row] of Object.entries(p.daily ?? {})) {
      if (!DAY_RE.test(day) || !row) continue;
      const t = (d[day] ??= { ms: 0, st: 0 });
      t.ms += Number(row.ms) || 0;
      t.st += Number(row.st) || 0;
      if (!t.L && row.L) {
        t.L = row.L;
        t.lvv = row.lvv;
      }
      if (row.s) storedSummaries[day] = addSummary(storedSummaries[day], row.s);
    }
  }
  const byDay: Record<string, Round[]> = {};
  for (const day of roundDays()) byDay[day] = loadRounds(day);
  for (const p of peers) {
    for (const [day, rows] of Object.entries(p.rounds ?? {})) {
      if (!DAY_RE.test(day) || !Array.isArray(rows)) continue;
      const rs = rows.map((r) => decode(day, r)).filter((r): r is Round => r !== null);
      (byDay[day] ??= []).push(...rs);
    }
  }
  const rounds: Round[] = [];
  const summaries: Record<string, DaySummary> = {};
  for (const [day, rs] of Object.entries(byDay)) {
    rounds.push(...rs);
    summaries[day] = summarize(rs);
  }
  for (const [day, s] of Object.entries(storedSummaries)) {
    if (!summaries[day]) summaries[day] = s;
  }
  const ev = [...readEvents(), ...peers.flatMap((p) => (Array.isArray(p.events) ? p.events : []))].sort((a, b) =>
    a.d === b.d ? a.t - b.t : a.d < b.d ? -1 : 1,
  );
  const days = [...Object.keys(d), ...Object.keys(summaries), ...ev.map((e) => e.d)].filter((x) => DAY_RE.test(x)).sort();
  return {
    daily: d,
    events: ev,
    rounds: rounds.sort((a, b) => (a.day === b.day ? a.t - b.t : a.day < b.day ? -1 : 1)),
    summaries,
    since: days[0] ?? null,
    devices: 1 + peers.length,
  };
}

/** 기록 초기화: 통계도 모두 지운다 */
export function clearStats() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
  msPending = 0;
  for (const g of Object.keys(open) as GameId[]) delete open[g];
  lastOpen = null;
}
