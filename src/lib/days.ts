/** 날짜 글자(YYYY-MM-DD) 다루기. 놀이 앱과 관리자 화면이 함께 쓴다 (다른 것을 불러오지 않는다) */

export function statsDay(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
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
