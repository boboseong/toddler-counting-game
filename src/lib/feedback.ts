import type { GameId } from "./data";
import { pulseOf } from "./pulse";
import type { PulseDay } from "./pulseModel";
import { createDoc, REMOTE_READY, secretId } from "./remote";
import { shiftDay, statsDay } from "./stats";
import { APP_VERSION } from "./versions";

/**
 * 의견 보내기: 부모님이 [계정] · [기록] 탭에서 적은 의견을 서버에 올린다 (읽는 것은 관리자만).
 * 인터넷이 끊겨 있으면 이 기기에 두었다가 연결되면 보낸다. 로그인하지 않아도 보낼 수 있다.
 */

const KEY = "sutja-nori-feedback-v1";
/** 한 기기에서 하루에 보낼 수 있는 의견 */
export const FEEDBACK_DAILY_MAX = 5;
export const FEEDBACK_TEXT_MAX = 1000;
const EMAIL_MAX = 200;
/** 함께 보내는 요약의 날 수 · 글자 수 */
const SNAPSHOT_DAYS = 7;
const SNAPSHOT_MAX = 30_000;

export type FeedbackKind = "hard" | "easy" | "bug" | "idea" | "etc";

export const FEEDBACK_KINDS: { id: FeedbackKind; emoji: string; label: string }[] = [
  { id: "hard", emoji: "🥵", label: "너무 어려워요" },
  { id: "easy", emoji: "😴", label: "너무 쉬워요" },
  { id: "bug", emoji: "🔧", label: "고장났어요" },
  { id: "idea", emoji: "💡", label: "이런 놀이가 있으면 좋겠어요" },
  { id: "etc", emoji: "💬", label: "그 밖에" },
];

/** 의견에 붙이는 것: 지금 단계와 최근 며칠의 하루 요약 (부모님이 체크했을 때만) */
export interface FeedbackSnapshot {
  L: Partial<Record<GameId, number>>;
  days: Record<string, PulseDay>;
}

export interface FeedbackInput {
  kind: FeedbackKind;
  game: GameId | "";
  text: string;
  email: string;
  /** 붙일 단계 (붙이지 않으면 null) */
  levels: Partial<Record<GameId, number>> | null;
}

interface Stored {
  id: string;
  tries: number;
  data: Record<string, string | number>;
}

interface State {
  queue: Stored[];
  day: string;
  count: number;
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<State>;
      return { queue: Array.isArray(s.queue) ? s.queue : [], day: s.day ?? "", count: Number(s.count) || 0 };
    }
  } catch {
    /* ignore */
  }
  return { queue: [], day: "", count: 0 };
}

function save(s: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/** 오늘 더 보낼 수 있는 의견 수 */
export function feedbackLeft(): number {
  const s = load();
  return s.day === statsDay() ? Math.max(0, FEEDBACK_DAILY_MAX - s.count) : FEEDBACK_DAILY_MAX;
}

/** 보내려고 기다리는 의견 수 */
export function feedbackWaiting(): number {
  return load().queue.length;
}

function deviceKind(): string {
  const ua = navigator.userAgent;
  const touch = navigator.maxTouchPoints > 0;
  const os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch) ? "ios" : /Android/.test(ua) ? "android" : "etc";
  const short = Math.min(window.screen.width, window.screen.height);
  return `${!touch ? "pc" : short >= 600 ? "tablet" : "phone"}/${os}`;
}

function snapshotOf(levels: Partial<Record<GameId, number>>): string {
  const today = statsDay();
  const days: Record<string, PulseDay> = {};
  for (let i = 0; i < SNAPSHOT_DAYS; i++) {
    const day = shiftDay(today, i);
    const p = pulseOf(day);
    if (!p) continue;
    days[day] = p;
    // 너무 길어지면 오래된 날은 붙이지 않는다
    if (JSON.stringify({ L: levels, days }).length > SNAPSHOT_MAX) {
      delete days[day];
      break;
    }
  }
  const snap: FeedbackSnapshot = { L: levels, days };
  return JSON.stringify(snap);
}

async function push(item: Stored): Promise<"sent" | "wait" | "bad"> {
  const res = await createDoc("feedback", item.id, item.data);
  if (res === "ok" || res === "exists") return "sent";
  // 앞서 보낸 것이 닿았는지 모르는 채로 다시 보냈는데 거절되면, 이미 닿은 것으로 본다
  if (res === "denied") return item.tries > 0 ? "sent" : "bad";
  return "wait";
}

/**
 * 의견을 보낸다.
 * - sent: 보냈다 · queued: 인터넷이 없어서 두었다 (연결되면 보낸다)
 * - limit: 오늘 보낼 수 있는 만큼 다 보냈다 · failed: 서버가 받지 않았다
 */
export async function sendFeedback(input: FeedbackInput): Promise<"sent" | "queued" | "limit" | "failed"> {
  const text = input.text.trim().slice(0, FEEDBACK_TEXT_MAX);
  if (!text || !REMOTE_READY) return "failed";
  const s = load();
  const today = statsDay();
  if (s.day !== today) {
    s.day = today;
    s.count = 0;
  }
  if (s.count >= FEEDBACK_DAILY_MAX) return "limit";
  const item: Stored = {
    id: secretId(),
    tries: 0,
    data: {
      k: input.kind,
      g: input.game,
      m: text,
      e: input.email.trim().slice(0, EMAIL_MAX),
      v: APP_VERSION,
      ua: deviceKind(),
      d: today,
      t: Date.now(),
      s: input.levels ? snapshotOf(input.levels) : "",
    },
  };
  s.count += 1;
  const res = await push(item);
  if (res === "bad") {
    s.count -= 1;
    save(s);
    return "failed";
  }
  if (res === "wait") {
    item.tries = 1;
    s.queue.push(item);
  }
  save(s);
  return res === "sent" ? "sent" : "queued";
}

let flushing = false;

/** 두었던 의견을 보낸다 (앱을 켰을 때 · 인터넷이 돌아왔을 때) */
export async function flushFeedback(): Promise<void> {
  if (flushing || !REMOTE_READY) return;
  if (load().queue.length === 0 || navigator.onLine === false) return;
  flushing = true;
  try {
    for (const item of load().queue) {
      const res = await push(item);
      const s = load();
      const i = s.queue.findIndex((x) => x.id === item.id);
      if (i < 0) continue;
      if (res === "wait") {
        s.queue[i].tries += 1;
        save(s);
        break;
      }
      s.queue.splice(i, 1);
      save(s);
    }
  } finally {
    flushing = false;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void flushFeedback());
}
