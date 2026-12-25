// 카드가 나타나고 놀이 안내가 시작될 때까지 기다린다. 30Hz 절전 화면도 일반으로 둔다.
const WARMUP_MS = 2500;
const WINDOW_MS = 1000;
const MIN_FPS = 25;
const SLOW_WINDOWS = 5;

/** 같은 화면에서 연속으로 느린 경우에만 한 번 알린다. 프레임마다 React 상태를 바꾸지 않는다. */
export function watchFrameRate(onSlow: () => void) {
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let frames = 0;
  let slow = 0;

  function reset() {
    cancelAnimationFrame(raf);
    elapsed = frames = slow = 0;
    if (document.hidden) return;
    last = performance.now() + WARMUP_MS;
    raf = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    if (now > last) {
      const gap = now - last;
      if (gap > 1000) {
        // 화면 잠금이나 브라우저 정지로 생긴 공백은 느린 프레임으로 세지 않는다.
        reset();
        return;
      }
      last = now;
      // 한 번의 긴 작업이 측정 구간 전체를 차지하지 않게 한다.
      elapsed += Math.min(gap, 150);
      frames++;
      if (elapsed >= WINDOW_MS) {
        slow = frames * 1000 < MIN_FPS * elapsed ? slow + 1 : 0;
        if (slow >= SLOW_WINDOWS) {
          stop();
          onSlow();
          return;
        }
        elapsed = frames = 0;
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", reset);
    window.removeEventListener("resize", reset);
    window.removeEventListener("pageshow", reset);
  }

  document.addEventListener("visibilitychange", reset);
  window.addEventListener("resize", reset);
  window.addEventListener("pageshow", reset);
  reset();
  return stop;
}
