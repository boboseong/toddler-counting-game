import { GAME_IDS, GAME_NAMES, LEVELS_VERSION, MAX_LEVELS, isFollowGame, type GameId } from "../lib/data";
import { CELL, emptyCell, type Cell, type PulseEnv } from "../lib/pulseModel";
import { daysBetween, shiftDay } from "../lib/stats";
import type { Mode } from "../lib/stats";
import type { PulseDoc } from "./types";

/**
 * 관리자 화면의 집계: 받은 하루 요약들(기기 × 날)을 화면에 보여 줄 표로 줄인다. 서버와 상관없는 계산만 있다.
 */

export interface Filters {
  /** 보는 기간 (이 날부터 이 날까지) */
  from: string;
  to: string;
  /** 앱 버전 ("" 은 전체) */
  version: string;
  /** 통계에서 뺀 기기 */
  excluded: ReadonlySet<string>;
}

export function inPeriod(docs: PulseDoc[], f: Filters): PulseDoc[] {
  return docs.filter(
    (d) => d.day >= f.from && d.day <= f.to && !f.excluded.has(d.id) && (f.version === "" || d.v === f.version),
  );
}

/** 하루 요약 한 장의 끝낸 판 수 */
export function roundsOf(d: PulseDoc): number {
  let n = 0;
  for (const levels of Object.values(d.p.g)) for (const c of Object.values(levels ?? {})) n += c[CELL.n];
  return n;
}

const median = (xs: number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const pct = (a: number, b: number): number | null => (b > 0 ? Math.round((a / b) * 100) : null);

export function versionSort(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pb[i] || 0) - (pa[i] || 0);
  return 0;
}

/* ---------- 기기 ---------- */

const COLORS = ["빨강", "주황", "노랑", "초록", "파랑", "보라", "분홍", "하늘", "연두", "갈색"];
const ANIMALS = ["토끼", "곰", "여우", "고래", "다람쥐", "펭귄", "사자", "코끼리", "고양이", "강아지", "기린", "부엉이", "거북", "판다", "오리", "하마"];

/** 기기의 무작위 번호로 지은 별명 (같은 번호는 늘 같은 별명) */
export function nickname(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return `${COLORS[h % COLORS.length]} ${ANIMALS[(h >>> 8) % ANIMALS.length]} ${10 + ((h >>> 16) % 90)}`;
}

export interface DeviceRow {
  id: string;
  name: string;
  first: string;
  last: string;
  days: number;
  rounds: number;
  ms: number;
  version: string;
  env: PulseEnv;
  /** 마지막으로 본 단계 */
  levels: Partial<Record<GameId, number>>;
  docs: PulseDoc[];
}

export function devices(docs: PulseDoc[]): DeviceRow[] {
  const by = new Map<string, PulseDoc[]>();
  for (const d of docs) (by.get(d.id) ?? by.set(d.id, []).get(d.id)!).push(d);
  const out: DeviceRow[] = [];
  for (const [id, list] of by) {
    list.sort((a, b) => (a.day < b.day ? -1 : 1));
    const lastDoc = list[list.length - 1];
    let levels: Partial<Record<GameId, number>> = {};
    for (const d of list) if (d.p.L) levels = { ...levels, ...d.p.L };
    out.push({
      id,
      name: nickname(id),
      first: list[0].day,
      last: lastDoc.day,
      days: list.length,
      rounds: list.reduce((n, d) => n + roundsOf(d), 0),
      ms: list.reduce((n, d) => n + d.p.ms, 0),
      version: lastDoc.v,
      env: lastDoc.p.env,
      levels,
      docs: list,
    });
  }
  return out.sort((a, b) => (a.last === b.last ? b.rounds - a.rounds : a.last < b.last ? 1 : -1));
}

/* ---------- 한눈에 ---------- */

export interface DayPoint {
  day: string;
  devices: number;
  rounds: number;
  minutes: number;
}

export interface Overview {
  devices: number;
  deviceDays: number;
  rounds: number;
  hours: number;
  /** 기기 하나가 하루에 논 시간의 가운데 값 (분) */
  medianMinutes: number;
  /** 기기 하나가 기간 동안 논 날 수의 가운데 값 */
  medianDays: number;
  series: DayPoint[];
  versions: { key: string; value: number }[];
  kinds: { key: string; value: number }[];
  installed: number;
  signedIn: number;
}

const KIND_LABEL: Record<string, string> = { phone: "폰", tablet: "태블릿", pc: "컴퓨터" };
const OS_LABEL: Record<string, string> = { ios: "아이폰·아이패드", android: "안드로이드", etc: "그 밖에" };
export const kindLabel = (env: PulseEnv) => `${KIND_LABEL[env.k] ?? env.k} · ${OS_LABEL[env.os] ?? env.os}`;

export function overview(docs: PulseDoc[], f: Filters): Overview {
  const days = new Map<string, DayPoint>();
  for (let d = f.from; d <= f.to; d = shiftDay(d, -1)) days.set(d, { day: d, devices: 0, rounds: 0, minutes: 0 });
  const minutes: number[] = [];
  let rounds = 0;
  let ms = 0;
  for (const d of docs) {
    const r = roundsOf(d);
    rounds += r;
    ms += d.p.ms;
    if (d.p.ms > 0) minutes.push(d.p.ms / 60000);
    const p = days.get(d.day);
    if (p) {
      p.devices += 1;
      p.rounds += r;
      p.minutes += d.p.ms / 60000;
    }
  }
  const devs = devices(docs);
  const count = (key: (d: DeviceRow) => string) => {
    const m = new Map<string, number>();
    for (const d of devs) m.set(key(d), (m.get(key(d)) ?? 0) + 1);
    return [...m].map(([k, value]) => ({ key: k, value }));
  };
  return {
    devices: devs.length,
    deviceDays: docs.length,
    rounds,
    hours: ms / 3_600_000,
    medianMinutes: median(minutes),
    medianDays: median(devs.map((d) => d.days)),
    series: [...days.values()],
    versions: count((d) => d.version || "?").sort((a, b) => versionSort(a.key, b.key)),
    kinds: count((d) => kindLabel(d.env)).sort((a, b) => b.value - a.value),
    installed: devs.filter((d) => d.env.pwa === 1).length,
    signedIn: devs.filter((d) => d.env.acct === 1).length,
  };
}

/* ---------- 난이도 표 ---------- */

export type Verdict = "hard" | "easy" | "ok" | "few";

/** 판 수가 이보다 적으면 판단하지 않는다 */
export const MIN_ROUNDS = 20;
/** 한 번에 맞힌 비율이 이보다 낮으면 어려움 · 높으면(그리고 빠르면) 쉬움 */
export const HARD_BELOW = 50;
export const EASY_ABOVE = 95;

/** 내려간 일이 이만큼은 되고, 올라간 일의 두 배를 넘으면 어려움 */
export const DOWNS_MIN = 5;
export function tooManyDowns(c: { ups: number; downs: number; reviewDowns: number }): boolean {
  const downs = c.downs + c.reviewDowns;
  return downs >= DOWNS_MIN && downs > c.ups * 2;
}

export interface LevelCell {
  game: GameId;
  level: number;
  cell: Cell;
  /** 한 번에 맞힌 비율 (보통 판 가운데, %) */
  rate: number | null;
  devices: number;
  ups: number;
  downs: number;
  /** 복습에서 내려감 */
  reviewDowns: number;
  manualUps: number;
  manualDowns: number;
  /** 끝낸 판 하나에 걸린 초 */
  secPerRound: number | null;
  verdict: Verdict;
  /** 앱 버전별 [보통 판, 한 번에] */
  byVersion: { version: string; k: number; kc: number }[];
}

export interface GameDifficulty {
  game: GameId;
  name: string;
  maxLevel: number;
  cells: (LevelCell | null)[];
  /** 놀이 전체에서 끝낸 판 하나에 걸린 초 */
  secPerRound: number | null;
  /** 물어본 수: [수, 물어본 판, 한 번에] */
  asked: [number, number, number][];
  /** 틀린 고름: [맞는 수, 고른 수, 횟수] */
  wrong: [number, number, number][];
}

/** 단계 표 버전이 지금과 같은 요약만 쓴다 (단계 번호의 뜻이 달라서) */
export function difficulty(docs: PulseDoc[], lvv = LEVELS_VERSION): GameDifficulty[] {
  const same = docs.filter((d) => d.p.lvv === lvv);
  const out: GameDifficulty[] = [];
  for (const game of GAME_IDS) {
    // 톡톡 세기 · 거품 팡팡은 단계가 없다
    if (isFollowGame(game)) continue;
    const max = MAX_LEVELS[game];
    const cells = new Map<number, LevelCell & { ids: Set<string>; vers: Map<string, [number, number]> }>();
    const at = (level: number) => {
      let c = cells.get(level);
      if (!c) {
        c = {
          game, level, cell: emptyCell(), rate: null, devices: 0, ups: 0, downs: 0, reviewDowns: 0, manualUps: 0,
          manualDowns: 0, secPerRound: null, verdict: "few", byVersion: [], ids: new Set(), vers: new Map(),
        };
        cells.set(level, c);
      }
      return c;
    };
    const asked = new Map<number, [number, number]>();
    const wrong = new Map<string, number>();
    let allN = 0;
    let allSec = 0;
    for (const d of same) {
      for (const [lv, cell] of Object.entries(d.p.g[game] ?? {})) {
        const level = Number(lv);
        if (level < 1 || level > max) continue;
        const c = at(level);
        for (let i = 0; i < cell.length; i++) c.cell[i] += cell[i];
        c.ids.add(d.id);
        const v = c.vers.get(d.v) ?? [0, 0];
        v[0] += cell[CELL.k];
        v[1] += cell[CELL.kc];
        c.vers.set(d.v, v);
        allN += cell[CELL.n];
        allSec += cell[CELL.sec];
      }
      for (const [kind, g, a, b, n] of d.p.ev ?? []) {
        if (g !== game || a < 1 || a > max) continue;
        const c = at(a);
        if (kind === "u") c.ups += n;
        else if (kind === "d") c.downs += n;
        else if (kind === "r") c.reviewDowns += n;
        else if (kind === "m") (b > a ? (c.manualUps += n) : (c.manualDowns += n));
      }
      for (const [num, n, clean] of d.p.q?.[game] ?? []) {
        const a = asked.get(num) ?? [0, 0];
        a[0] += n;
        a[1] += clean;
        asked.set(num, a);
      }
      for (const [want, picked, n] of d.p.w?.[game] ?? []) {
        const key = `${want}:${picked}`;
        wrong.set(key, (wrong.get(key) ?? 0) + n);
      }
    }
    const gameSec = allN > 0 ? allSec / allN : null;
    const row: (LevelCell | null)[] = [];
    for (let level = 1; level <= max; level++) {
      const c = cells.get(level);
      if (!c) {
        row.push(null);
        continue;
      }
      const k = c.cell[CELL.k];
      c.rate = pct(c.cell[CELL.kc], k);
      c.devices = c.ids.size;
      c.secPerRound = c.cell[CELL.n] > 0 ? c.cell[CELL.sec] / c.cell[CELL.n] : null;
      c.byVersion = [...c.vers]
        .map(([version, [vk, vkc]]) => ({ version, k: vk, kc: vkc }))
        .sort((a, b) => versionSort(a.version, b.version));
      const fast = c.secPerRound !== null && gameSec !== null && c.secPerRound <= gameSec;
      c.verdict =
        k < MIN_ROUNDS || c.rate === null
          ? "few"
          : c.rate < HARD_BELOW || tooManyDowns(c)
            ? "hard"
            : c.rate > EASY_ABOVE && fast
              ? "easy"
              : "ok";
      row.push(c);
    }
    out.push({
      game,
      name: GAME_NAMES[game],
      maxLevel: max,
      cells: row,
      secPerRound: gameSec,
      asked: [...asked].map(([n, [a, c]]) => [n, a, c] as [number, number, number]).sort((a, b) => a[0] - b[0]),
      wrong: [...wrong]
        .map(([key, n]) => [...key.split(":").map(Number), n] as [number, number, number])
        .sort((a, b) => b[2] - a[2]),
    });
  }
  return out;
}

/* ---------- 놀이 인기와 꾸준함 ---------- */

export interface GameUse {
  game: GameId;
  name: string;
  rounds: number;
  /** 전체 끝낸 판 가운데 이 놀이의 몫 (%) */
  share: number;
  hours: number;
  devices: number;
  /** 끝낸 판 가운데 아이가 혼자 고른 판의 몫 (%) */
  freeShare: number | null;
  /** 시작한 판 가운데 도중에 나간 판의 몫 (%) */
  quitRate: number | null;
  secPerRound: number | null;
}

export function gameUse(docs: PulseDoc[]): GameUse[] {
  const rows = GAME_IDS.map((game) => ({ game, n: 0, x: 0, f: 0, sec: 0, ids: new Set<string>() }));
  const idx = new Map(rows.map((r) => [r.game, r]));
  for (const d of docs) {
    for (const [game, levels] of Object.entries(d.p.g) as [GameId, Record<string, Cell>][]) {
      const r = idx.get(game);
      if (!r) continue;
      for (const c of Object.values(levels)) {
        r.n += c[CELL.n];
        r.x += c[CELL.x];
        r.f += c[CELL.f];
        r.sec += c[CELL.sec];
      }
      r.ids.add(d.id);
    }
  }
  const total = rows.reduce((n, r) => n + r.n, 0);
  return rows
    .map((r) => ({
      game: r.game,
      name: GAME_NAMES[r.game],
      rounds: r.n,
      share: total > 0 ? Math.round((r.n / total) * 1000) / 10 : 0,
      hours: r.sec / 3600,
      devices: r.ids.size,
      freeShare: pct(r.f, r.n),
      quitRate: pct(r.x, r.n + r.x),
      secPerRound: r.n > 0 ? r.sec / r.n : null,
    }))
    .sort((a, b) => b.rounds - a.rounds);
}

export const MODE_LABEL: Record<Mode, string> = {
  f: "혼자 고르기",
  c: "빙글빙글",
  a: "모험 정류장",
  r: "모험 사이 놀이",
  d: "잠깐 다른 놀이",
};

export function modeUse(docs: PulseDoc[]): { key: string; value: number }[] {
  const m = new Map<Mode, number>();
  for (const d of docs) for (const [k, n] of Object.entries(d.p.m) as [Mode, number][]) m.set(k, (m.get(k) ?? 0) + n);
  return (Object.keys(MODE_LABEL) as Mode[])
    .map((k) => ({ key: MODE_LABEL[k], value: m.get(k) ?? 0 }))
    .filter((x) => x.value > 0);
}

export interface Retention {
  /** 처음 논 다음 날 다시 왔는지 */
  d1: { came: number; of: number };
  /** 처음 논 뒤 7일 안에 다시 왔는지 */
  w1: { came: number; of: number };
  /** 처음 논 지 7일이 지난 뒤에도 왔는지 */
  later: { came: number; of: number };
}

/** 다시 오는 비율: 처음 논 날부터 충분히 지난 기기만 센다 (기간과 상관없이 받은 것 전체로) */
export function retention(devs: DeviceRow[], today: string): Retention {
  const r: Retention = { d1: { came: 0, of: 0 }, w1: { came: 0, of: 0 }, later: { came: 0, of: 0 } };
  for (const d of devs) {
    const age = daysBetween(d.first, today);
    const offsets = d.docs.map((x) => daysBetween(d.first, x.day));
    if (age >= 1) {
      r.d1.of += 1;
      if (offsets.includes(1)) r.d1.came += 1;
    }
    if (age >= 7) {
      r.w1.of += 1;
      if (offsets.some((o) => o >= 1 && o <= 7)) r.w1.came += 1;
    }
    if (age >= 14) {
      r.later.of += 1;
      if (offsets.some((o) => o >= 7)) r.later.came += 1;
    }
  }
  return r;
}

const TIME_BINS: [string, number, number][] = [
  ["5분 아래", 0, 5],
  ["5~10분", 5, 10],
  ["10~15분", 10, 15],
  ["15~20분", 15, 20],
  ["20~30분", 20, 30],
  ["30분 넘게", 30, Infinity],
];

/** 기기 하나가 하루에 논 시간의 분포 */
export function playTimeBins(docs: PulseDoc[]): { key: string; value: number }[] {
  const out = TIME_BINS.map(([key]) => ({ key, value: 0 }));
  for (const d of docs) {
    if (d.p.ms <= 0) continue;
    const m = d.p.ms / 60000;
    const i = TIME_BINS.findIndex(([, lo, hi]) => m >= lo && m < hi);
    if (i >= 0) out[i].value += 1;
  }
  return out;
}

export function eventCounts(docs: PulseDoc[]): Record<string, number> {
  const c: Record<string, number> = {};
  for (const d of docs) for (const [k, n] of Object.entries(d.p.c ?? {})) c[k] = (c[k] ?? 0) + (n ?? 0);
  return c;
}

/* ---------- 요약 내려받기 ---------- */

/** 단계 표를 고칠 때 Claude 에게 줄 요약 (기기 번호는 넣지 않는다) */
export function exportSummary(docs: PulseDoc[], f: Filters) {
  const table = difficulty(docs);
  return {
    what: "숫자 놀이터 익명 놀이 통계 요약",
    period: { from: f.from, to: f.to },
    appVersion: f.version || "전체",
    levelsVersion: LEVELS_VERSION,
    devices: new Set(docs.map((d) => d.id)).size,
    deviceDays: docs.length,
    rule: `한 번에 맞힌 비율 = 저장된 단계에서 한 보통 판 가운데 한 번에 맞힌 판. ${MIN_ROUNDS}판 아래는 판단하지 않음. 어려움 = ${HARD_BELOW}% 아래이거나 내려간 횟수(${DOWNS_MIN}번 이상)가 올라간 횟수의 두 배를 넘음. 쉬움 = ${EASY_ABOVE}% 넘고 놀이 평균보다 빠름.`,
    games: table.map((g) => ({
      game: g.game,
      name: g.name,
      secPerRound: g.secPerRound === null ? null : Math.round(g.secPerRound),
      levels: g.cells
        .filter((c): c is LevelCell => c !== null)
        .map((c) => ({
          level: c.level,
          verdict: c.verdict,
          firstTryRate: c.rate,
          normalRounds: c.cell[CELL.k],
          rounds: c.cell[CELL.n],
          firstTry: c.cell[CELL.c],
          hinted: c.cell[CELL.h],
          struggled: c.cell[CELL.s],
          guided: c.cell[CELL.g],
          quit: c.cell[CELL.x],
          secPerRound: c.secPerRound === null ? null : Math.round(c.secPerRound),
          devices: c.devices,
          ups: c.ups,
          downs: c.downs,
          reviewDowns: c.reviewDowns,
          manualUps: c.manualUps,
          manualDowns: c.manualDowns,
          byVersion: c.byVersion,
        })),
      askedNumbers: g.asked.map(([n, a, c]) => ({ n, asked: a, firstTry: c })),
      wrongPicks: g.wrong.slice(0, 15).map(([want, picked, n]) => ({ want, picked, n })),
    })),
    use: gameUse(docs),
  };
}
