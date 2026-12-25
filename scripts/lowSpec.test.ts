// node --import tsx --test scripts/lowSpec.test.ts
import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import { canvasScale, enableAutoLowSpec, isLowSpec, qualityMode, setQualityMode } from "../src/lib/lowSpec";
import { watchFrameRate } from "../src/lib/frameMonitor";
import { runScene, setSceneCovered } from "../src/lib/sceneLoop";
import { VoiceCache } from "../src/lib/voiceCache";

function browser(t: TestContext, light = false) {
  const local = new Map<string, string>();
  const storage = {
    setItem: (k: string, v: string) => local.set(k, v),
    removeItem: (k: string) => local.delete(k),
  };
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  let clock = 0;
  t.mock.method(performance, "now", () => clock);
  const globals = {
    localStorage: storage,
    window: Object.assign(new EventTarget(), { devicePixelRatio: 3 }),
    document: doc,
    requestAnimationFrame: (cb: FrameRequestCallback) => { frames.set(++id, cb); return id; },
    cancelAnimationFrame: (n: number) => frames.delete(n),
  };
  const restore = Object.entries(globals).map(([name, value]) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    return () => old ? Object.defineProperty(globalThis, name, old) : Reflect.deleteProperty(globalThis, name);
  });
  setQualityMode(light ? "low" : "auto");
  t.after(() => {
    setSceneCovered(false);
    setQualityMode("normal");
    setQualityMode("auto");
    restore.forEach((undo) => undo());
  });
  function frame(now: number) {
    clock = now;
    for (const [n, cb] of [...frames]) {
      if (frames.delete(n)) cb(now);
    }
  }
  return {
    local, storage, frames, frame,
    play(ms: number, hz: number) {
      const start = clock;
      for (let i = 1; i <= (ms * hz) / 1000; i++) frame(start + (i * 1000) / hz);
    },
    hide(hidden: boolean) {
      doc.hidden = hidden;
      doc.dispatchEvent(new Event("visibilitychange"));
    },
  };
}

test("자동은 일반 화질로 시작하고 자동 판정은 저장하지 않는다. 수동 설정이 항상 우선이다", (t) => {
  const { local, storage } = browser(t);
  assert.equal(qualityMode(), "auto");
  assert.equal(isLowSpec(), false);
  assert.equal(canvasScale(), 2);
  enableAutoLowSpec();
  assert.equal(canvasScale(), 1);
  assert.equal(qualityMode(), "auto");
  assert.equal(local.size, 0);
  setQualityMode("low");
  assert.deepEqual([...local], [["sutja-nori-low-spec-v1", "1"]]);
  setQualityMode("normal");
  enableAutoLowSpec();
  assert.equal(isLowSpec(), false);
  assert.deepEqual([...local], [["sutja-nori-low-spec-v1", "0"]]);
  setQualityMode("auto");
  assert.equal(isLowSpec(), false);
  assert.equal(local.size, 0);
  storage.setItem = () => { throw new Error("blocked"); };
  setQualityMode("low");
  assert.equal(isLowSpec(), true);
  setQualityMode("normal");
  assert.equal(canvasScale(), 2);
});

test("절전 30Hz, 시작 애니메이션, 가끔 긴 작업이나 3초간의 끊김은 일반 화질을 유지한다", (t) => {
  const { frame, play, frames } = browser(t);
  const stop = watchFrameRate(enableAutoLowSpec);
  play(2500, 8);
  for (const hz of [30, 60, 90, 120]) {
    play(4000, hz);
    frame(performance.now() + 900);
    play(3000, 15);
    play(6000, hz);
  }
  assert.equal(isLowSpec(), false);
  stop();
  assert.equal(frames.size, 0);
});

test("지속적인 끊김은 한 번만 감지한다. 같은 장면에서 즉시 경량화하고 회복해도 유지한다", (t) => {
  const { play, frames, local } = browser(t);
  let calls = 0;
  let drawn = 0;
  const stopScene = runScene(() => drawn++);
  const stop = watchFrameRate(() => { calls++; enableAutoLowSpec(); });
  play(7400, 20);
  assert.equal(isLowSpec(), false);
  play(100, 20);
  assert.equal(isLowSpec(), true);
  assert.equal(local.size, 0);
  assert.equal(frames.size, 1);
  window.dispatchEvent(new Event("resize"));
  drawn = 0;
  play(2000, 60);
  assert.equal(drawn, 60);
  assert.equal(calls, 1);
  assert.equal(isLowSpec(), true);
  setQualityMode("normal");
  play(1000, 60);
  assert.equal(drawn, 120);
  stop();
  stopScene();
  assert.equal(frames.size, 0);
});

test("잠금·백그라운드·회전·화면 전환 전후의 느린 구간을 합치지 않는다", (t) => {
  const { frame, play, frames, hide } = browser(t);
  let stop = watchFrameRate(enableAutoLowSpec);
  play(6500, 20);
  hide(true);
  assert.equal(frames.size, 0);
  play(20000, 1);
  hide(false);
  play(6500, 20);
  window.dispatchEvent(new Event("resize"));
  play(6500, 20);
  frame(performance.now() + 30000);
  play(6500, 20);
  window.dispatchEvent(new Event("pageshow"));
  play(6500, 20);
  stop();
  stop = watchFrameRate(enableAutoLowSpec);
  play(6500, 20);
  assert.equal(isLowSpec(), false);
  play(1000, 20);
  assert.equal(isLowSpec(), true);
  assert.equal(frames.size, 0);
  stop();
});

test("프레임 간격이 고르지 않거나 아주 느린 기기에서도 지속적인 끊김을 감지한다", (t) => {
  const { frame } = browser(t);
  for (const pattern of [[16, 66, 33, 90], [300], [1000 / 24]]) {
    setQualityMode("normal");
    setQualityMode("auto");
    const stop = watchFrameRate(enableAutoLowSpec);
    for (let i = 0; i < 250; i++) frame(performance.now() + pattern[i % pattern.length]);
    assert.equal(isLowSpec(), true);
    stop();
  }
});

test("저사양에서만 초당 30회 그린다. 건너뛴 시간은 다음 물리 계산에 넣는다", (t) => {
  const { frame, frames } = browser(t);
  for (const light of [false, true]) {
    setQualityMode(light ? "low" : "normal");
    for (const hz of [20, 60, 90, 120]) {
      let calls = 0;
      let total = 0;
      const stop = runScene((dt) => { calls++; total += dt; });
      const start = performance.now();
      for (let i = 0; i <= hz; i++) frame(start + (i * 1000) / hz);
      assert.equal(calls, (light ? Math.min(hz, 30) : hz) + 1);
      assert.ok(Math.abs(total - 1) < 1e-8);
      stop();
      assert.equal(frames.size, 0);
    }
  }
});

test("가려진 동안에는 멈추고 화면이 다시 보이면 긴 공백을 건너뛴다", (t) => {
  const { frame, frames, hide } = browser(t, true);
  const elapsed: number[] = [];
  const stop = runScene((dt) => elapsed.push(dt));
  frame(performance.now());
  setSceneCovered(true);
  hide(true);
  setSceneCovered(false);
  assert.equal(frames.size, 0);
  frame(performance.now() + 60000);
  hide(false);
  assert.equal(frames.size, 1);
  frame(performance.now() + 16);
  assert.equal(elapsed.length, 2);
  assert.equal(elapsed[1], 0.016);
  stop();
  hide(true);
  hide(false);
  assert.equal(frames.size, 0);
});

test("장면이 스스로 멈추면 다음 프레임을 예약하지 않고 다시 보일 때도 살아나지 않는다", (t) => {
  const { frame, frames } = browser(t, true);
  setSceneCovered(true);
  let calls = 0;
  const stop = runScene(() => { calls++; stop(); });
  assert.equal(frames.size, 0);
  setSceneCovered(false);
  frame(40);
  setSceneCovered(true);
  setSceneCovered(false);
  frame(80);
  assert.equal(calls, 1);
  assert.equal(frames.size, 0);
});

const clip = { length: 1024 * 1024, numberOfChannels: 2 } as AudioBuffer; // 8 MiB

test("음성 캐시는 일반 모드에서 기존 120개, 저사양에서는 두 채널을 합해 16 MiB까지 보관한다", async (t) => {
  browser(t);
  const reads: string[] = [];
  const cache = new VoiceCache(async (file) => { reads.push(file); return clip; });
  for (let i = 0; i <= 120; i++) await cache.get(String(i));
  await cache.get("1");
  assert.equal(reads.length, 121);
  await cache.get("0");
  assert.equal(reads.length, 122);
  setQualityMode("low");
  cache.clearPending();
  await cache.get("1");
  await cache.get("0");
  assert.equal(reads.length, 122);
  await cache.get("120");
  await cache.get("1");
  assert.deepEqual(reads.slice(122), ["120", "1"]);
});

test("미리 받기 3개 제한, 안내 우선, 중복 합치기, 화면 전환 때 대기열 취소", async (t) => {
  browser(t, true);
  const requests = new Map<string, (value: AudioBuffer) => void>();
  const cache = new VoiceCache((file) => new Promise((resolve) => requests.set(file, resolve)));
  for (const file of ["a", "b", "c", "d", "d", "e", "f"]) cache.prefetch(file);
  assert.deepEqual([...requests.keys()], ["a", "b", "c"]);
  const urgent = cache.get("e");
  assert.equal(cache.get("e"), urgent);
  assert.deepEqual([...requests.keys()], ["a", "b", "c", "e"]);
  requests.get("b")!(clip);
  await setImmediate();
  assert.deepEqual([...requests.keys()], ["a", "b", "c", "e", "d"]);
  cache.clearPending();
  for (const resolve of requests.values()) resolve(clip);
  await setImmediate();
  assert.equal(await urgent, clip);
  assert.equal(requests.has("f"), false);
});

test("음성 파일 받기에 실패해도 다음 요청에서는 다시 받는다", async (t) => {
  browser(t, true);
  let reads = 0;
  const cache = new VoiceCache(async () => {
    if (++reads === 1) throw new Error("offline");
    return clip;
  });
  assert.equal(await cache.get("a"), null);
  assert.equal(await cache.get("a"), clip);
});
