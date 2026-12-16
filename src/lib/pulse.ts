import { useSyncExternalStore } from "react";
import { getMeta } from "../sync/state";
import { LEVELS_VERSION, type GameId } from "./data";
import { CELL, emptyCell, type Got, type LevelMove, type PulseDay, type PulseEnv } from "./pulseModel";
import { deleteDoc, putDoc, REMOTE_READY, secretId } from "./remote";
import { daysBetween, isNormal, ownDay, ownDays, shiftDay, statsDay, type DailyRow, type Round, type StatEvent } from "./stats";
import { APP_VERSION } from "./versions";

/**
 * 이름 없는 놀이 통계 보내기: 이 기기의 하루 요약(lib/pulseModel.ts)을 서버에 올린다.
 * 어느 놀이의 어느 단계가 어려운지 알아보고 놀이를 고치는 데 쓴다 (관리자 화면에서만 읽는다).
 *
 * - 기본으로 켜져 있고 부모님 설정에서 끌 수 있다. 로그인과는 상관없다
 * - 기기는 처음 보낼 때 만든 무작위 번호로만 구분한다. 계정 · 이메일과 잇지 않는다
 * - 기록 초기화를 하면 번호를 새로 만들어서 그 전의 요약과 이어지지 않는다
 * - 처음 화면으로 돌아올 때와 화면이 꺼질 때 보내고, 같은 내용이면 다시 보내지 않는다
 */

const KEY = "sutja-nori-pulse-v1";
/** 처음 켰을 때 지난 며칠 치까지 올릴지 */
const FIRST_DAYS = 30;
/** 그 뒤로는 지난 며칠 치를 다시 살필지 (앱을 닫아서 못 보낸 마지막 요약) */
const LOOK_BACK = 7;
/** 오늘 것은 이만큼 지나야 다시 보낸다 */
const GAP_MS = 15 * 60_000;
/** 화면이 꺼질 때는 이만큼만 지나도 보낸다 */
const GAP_HIDDEN_MS = 3 * 60_000;
/** 하루에 보내는 횟수 */
const DAILY_MAX = 12;
/** 보낸 날은 이만큼 기억한다 (끌 때 지울 수 있게) */
const KEEP_DAYS = 400;

interface PulseState {
  on: boolean;
  /** 이 기기의 무작위 번호 */
  id: string;
  /** 날짜마다 올려 둔 요약의 해시 */
  sent: Record<string, string>;
  /** 오늘 것을 마지막으로 보낸 때 · 오늘 보낸 횟수 */
  at: number;
  n: { day: string; count: number };
  /** 지난 날들을 처음 한 번 올렸는지 */
  first: boolean;
}

function fresh(): PulseState {
  return { on: true, id: secretId(), sent: {}, at: 0, n: { day: "", count: 0 }, first: false };
}

let state: PulseState | null = null;
const listeners = new Set<() => void>();

function load(): PulseState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<PulseState>;
      if (typeof s.id === "string" && s.id.length === 22) {
        state = { ...fresh(), ...s, sent: s.sent && typeof s.sent === "object" ? s.sent : {} } as PulseState;
        return state;
      }
    }
  } catch {
    /* ignore */
  }
  state = fresh();
  save();
  return state;
}

function save() {
  if (!state) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function pulseOn(): boolean {
  return load().on;
}

export function usePulseOn(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    pulseOn,
    () => true,
  );
}

function hashOf(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${s.length}.${(h >>> 0).toString(36)}`;
}

function envNow(): PulseEnv {
  const ua = navigator.userAgent;
  const touch = navigator.maxTouchPoints > 0;
  const os: PulseEnv["os"] =
    /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch) ? "ios" : /Android/.test(ua) ? "android" : "etc";
  const short = Math.min(window.screen.width, window.screen.height);
  const k: PulseEnv["k"] = !touch ? "pc" : short >= 600 ? "tablet" : "phone";
  const pwa =
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return { k, os, pwa: pwa ? 1 : 0, acct: getMeta().account ? 1 : 0 };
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

/** 그날의 하루 요약 (의견에 붙일 때도 쓴다) */
export function pulseOf(day: string): PulseDay | null {
  const { row, rounds, events } = ownDay(day);
  return buildPulse(row, rounds, events, envNow());
}

const docPath = (id: string, day: string) => `pulse/${id}_${day}`;

let running = false;

/**
 * 보낼 것이 있으면 보낸다.
 * - start: 앱을 켰을 때 (지난 날들 가운데 못 보낸 것도 살핀다)
 * - home: 처음 화면 · "오늘은 여기까지" 로 돌아왔을 때
 * - hidden: 화면이 꺼지거나 다른 앱으로 갈 때
 */
export async function pulseSync(reason: "start" | "home" | "hidden"): Promise<void> {
  if (!REMOTE_READY || running) return;
  const s = load();
  if (!s.on || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  running = true;
  try {
    const today = statsDay();
    if (s.n.day !== today) s.n = { day: today, count: 0 };
    const days: string[] = [];
    if (reason === "start" || !s.first) {
      const back = s.first ? LOOK_BACK : FIRST_DAYS;
      days.push(...ownDays().filter((d) => d < today && daysBetween(d, today) <= back));
    }
    const gap = reason === "hidden" ? GAP_HIDDEN_MS : GAP_MS;
    if (Date.now() - s.at >= gap && s.n.count < DAILY_MAX) days.push(today);
    let changed = false;
    for (const day of days) {
      const p = pulseOf(day);
      if (!p) continue;
      const j = JSON.stringify(p);
      const h = hashOf(j);
      if (s.sent[day] === h) continue;
      const res = await putDoc(docPath(s.id, day), { i: s.id, d: day, v: APP_VERSION, j }, reason === "hidden");
      if (res === "offline") break;
      // 서버가 받지 않은 것(규칙에 맞지 않음)도 다시 보내지 않게 적어 둔다
      s.sent[day] = h;
      changed = true;
      if (day === today) {
        s.at = Date.now();
        s.n.count += 1;
      }
    }
    if (!s.first) {
      s.first = true;
      changed = true;
    }
    const cutoff = shiftDay(today, KEEP_DAYS);
    for (const d of Object.keys(s.sent)) {
      if (d < cutoff) {
        delete s.sent[d];
        changed = true;
      }
    }
    if (changed) save();
  } finally {
    running = false;
  }
}

/** 보내기를 켜거나 끈다. 끄면서 wipe 면 이미 올린 요약도 지우고 번호를 새로 만든다 (못 지운 것이 있으면 false) */
export async function setPulseOn(on: boolean, wipe = false): Promise<boolean> {
  const s = load();
  s.on = on;
  save();
  if (on) {
    void pulseSync("start");
    return true;
  }
  if (!wipe) return true;
  let all = true;
  for (const day of Object.keys(s.sent)) {
    const res = await deleteDoc(docPath(s.id, day));
    if (res === "ok") delete s.sent[day];
    else all = false;
  }
  if (all) {
    s.id = secretId();
    s.at = 0;
    s.first = true;
  }
  save();
  return all;
}

/** 올려 둔 날이 있는지 (끌 때 "보낸 것도 지우기"를 보여 줄지) */
export function pulseSentDays(): number {
  return Object.keys(load().sent).length;
}

/** 기록 초기화: 번호를 새로 만들어서 그 전에 올린 요약과 이어지지 않게 한다 */
export function resetPulse() {
  const s = load();
  state = { ...fresh(), on: s.on, first: true };
  save();
}

if (typeof window !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void pulseSync("hidden");
  });
}
