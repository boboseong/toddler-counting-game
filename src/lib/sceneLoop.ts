import { isLowSpec } from "./lowSpec";

// 성공 직후에는 아직 아이가 장면을 보고 있다. 선물이 실제로 덮을 때부터 그리기를 멈춘다.
let covered = false;
const scenes = new Set<() => void>();

export function setSceneCovered(value: boolean) {
  if (covered === value) return;
  covered = value;
  scenes.forEach((sync) => sync());
}

/** 프레임을 건너뛰어도 직전 그림부터 흐른 시간을 모두 넘긴다. 물리 계산은 각 놀이에서 잘게 나눈다. */
export function runScene(draw: (dt: number, now: number) => void): () => void {
  let raf = 0;
  let last = 0;
  let next = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    // 수직동기 시각의 반올림 오차(33.3ms 등) 때문에 한 프레임 더 기다리지 않는다.
    if (isLowSpec()) {
      if (now + 1 < next) return;
      const interval = 1000 / 30;
      next = (!next || now - next >= interval ? now : next) + interval;
    } else next = 0;
    const dt = Math.max(0, now - last) / 1000;
    last = now;
    draw(dt, now);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (document.hidden || covered) return;
    last = performance.now();
    next = 0;
    raf = requestAnimationFrame(tick);
  };
  scenes.add(sync);
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    cancelAnimationFrame(raf);
    scenes.delete(sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
