/*
 * 문장 속 긴 쉼 줄이기.
 * TTS 가 "와! (1초) 새 친구가 왔어요!" 처럼 문장 사이를 길게 쉬면 멘트에 비해 시간이 길어서 늘어진다.
 * 쉼이 capMs 보다 길면 가운데를 잘라 capMs 만 남긴다. 말소리는 건드리지 않고, 그보다 짧은 쉼도 그대로 둔다.
 * (2026-12 에 이미 있던 음성 903개에도 같은 처리를 했다)
 */
import type { Voice } from "../src/lib/voices";

/** 문장 속 쉼을 이만큼만 남긴다 (ms). 큰 친구는 느긋하게 말해서 조금 더 남긴다 */
const PAUSE_CAP_MS: Partial<Record<Voice, number>> = { big: 450 };
const PAUSE_CAP_DEFAULT_MS = 380;

export function pauseCapMs(voice: Voice): number {
  return PAUSE_CAP_MS[voice] ?? PAUSE_CAP_DEFAULT_MS;
}

export function capPauses(pcm: Int16Array, rate: number, capMs: number): Int16Array {
  const win = Math.round(rate * 0.02); // 20ms
  const n = Math.floor(pcm.length / win);
  if (n < 3) return pcm;
  const rms = new Float64Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = i * win; k < (i + 1) * win; k++) sum += (pcm[k] / 32768) ** 2;
    rms[i] = Math.sqrt(sum / win);
    peak = Math.max(peak, rms[i]);
  }
  // 가장 큰 소리의 5% 보다 작으면 쉼으로 본다 (숨소리도 쉼에 넣는다)
  const thresh = Math.max(peak * 0.05, 0.0005);
  const keep = new Uint8Array(n).fill(1);
  const capFrames = Math.round(capMs / 20);
  let last = -1;
  let cut = 0;
  for (let i = 0; i < n; i++) {
    if (rms[i] <= thresh) continue;
    const gap = i - last - 1;
    if (last >= 0 && gap > capFrames) {
      const drop = gap - capFrames;
      const start = last + 1 + Math.floor((gap - drop) / 2); // 쉼의 가운데를 자른다
      keep.fill(0, start, start + drop);
      cut += drop;
    }
    last = i;
  }
  if (cut === 0) return pcm;
  const out = new Int16Array(pcm.length - cut * win);
  const fade = Math.round(rate * 0.005);
  let o = 0;
  for (let i = 0; i < n; i++) {
    if (!keep[i]) continue;
    out.set(pcm.subarray(i * win, (i + 1) * win), o);
    // 이어 붙인 자리는 짧게 줄였다 키워서 딱 소리가 나지 않게
    if (i > 0 && !keep[i - 1]) {
      for (let k = 0; k < fade; k++) {
        out[o + k] = Math.round(out[o + k] * (k / fade));
        out[o - 1 - k] = Math.round(out[o - 1 - k] * (k / fade));
      }
    }
    o += win;
  }
  out.set(pcm.subarray(n * win), o);
  return out;
}
