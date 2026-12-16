import { dayKey } from "../hooks/useProgress";

/**
 * 오늘 놀이 화면에 있던 시간 (놀이 시간 알림이 쓴다). 앱을 껐다 켜거나 휴대폰이 앱을 닫아도
 * 오늘 논 시간을 이어서 세도록 진행 기록과 따로 적어 둔다 (1초마다 바뀌어서, 진행 기록에 넣으면 화면 전체를 다시 그리게 된다).
 * from: 이 시간을 어느 잠금 풀기(Progress.playReset) 뒤부터 셌는지. 부모님 계정으로 이어진 다른 폰이
 * 이 폰의 놀이 시간을 함께 셀 때 같은 잠금 풀기 뒤의 시간인지 본다
 */
const KEY = "sutja-nori-playtime-v1";

interface Saved {
  day: string;
  ms: number;
  from: number;
}

function read(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { day?: unknown; ms?: unknown; from?: unknown };
    if (typeof v.day !== "string" || typeof v.ms !== "number") return null;
    return { day: v.day, ms: Math.max(0, v.ms), from: typeof v.from === "number" ? v.from : 0 };
  } catch {
    return null;
  }
}

/** 오늘 놀이 시간(ms). 다른 날의 기록이거나 from 뒤에 센 것이 아니면 0 */
export function loadPlayMs(from = 0): number {
  const v = read();
  return v && v.day === dayKey() && v.from >= from ? v.ms : 0;
}

export function savePlayMs(ms: number, from = 0) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: dayKey(), ms, from }));
  } catch {
    /* ignore */
  }
}

/** 계정에 올릴 이 폰의 오늘 놀이 시간 */
export function playInfo(): Saved | null {
  return read();
}
