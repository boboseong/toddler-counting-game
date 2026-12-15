import { dayKey } from "../hooks/useProgress";

/**
 * 오늘 놀이 화면에 있던 시간 (놀이 시간 알림이 쓴다). 앱을 껐다 켜거나 휴대폰이 앱을 닫아도
 * 오늘 논 시간을 이어서 세도록 진행 기록과 따로 적어 둔다 (1초마다 바뀌어서, 진행 기록에 넣으면 화면 전체를 다시 그리게 된다)
 */
const KEY = "sutja-nori-playtime-v1";

/** 오늘 놀이 시간(ms). 다른 날의 기록이면 0 */
export function loadPlayMs(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return 0;
    const v = JSON.parse(raw) as { day?: unknown; ms?: unknown };
    return v.day === dayKey() && typeof v.ms === "number" && v.ms > 0 ? v.ms : 0;
  } catch {
    return 0;
  }
}

export function savePlayMs(ms: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: dayKey(), ms }));
  } catch {
    /* ignore */
  }
}
