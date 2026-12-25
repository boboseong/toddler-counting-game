import { useSyncExternalStore } from "react";

// 같은 계정으로 쓰는 폰과 태블릿의 성능은 다를 수 있다. 이 선택은 기기 안에만 둔다.
const KEY = "sutja-nori-low-spec-v1";
const listeners = new Set<() => void>();
export type QualityMode = "auto" | "normal" | "low";

function load(): QualityMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "1") return "low";
    if (saved === "0") return "normal";
  } catch {
    // 저장소를 쓸 수 없는 브라우저에서도 자동으로 시작한다.
  }
  return "auto";
}

let mode = load();
let detected = false;

export function qualityMode() {
  return mode;
}

export function isLowSpec() {
  return mode === "low" || (mode === "auto" && detected);
}

export function setQualityMode(value: QualityMode) {
  if (mode === value) return;
  mode = value;
  detected = false;
  try {
    if (mode === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, mode === "low" ? "1" : "0");
  } catch {
    // 저장할 수 없어도 이번에 노는 동안은 적용한다.
  }
  listeners.forEach((notify) => notify());
}

// 가벼워진 뒤 프레임이 늘어도 다시 무거운 효과를 켜지 않는다. 자동 판정은 저장하지 않는다.
export function enableAutoLowSpec() {
  if (mode !== "auto" || detected) return;
  detected = true;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function useQualityMode() {
  return useSyncExternalStore(subscribe, qualityMode);
}

export function useLowSpec() {
  return useSyncExternalStore(subscribe, isLowSpec);
}

/** 글자와 동물은 SVG로 선명하게 두고 비·눈·물만 해상도를 낮춘다. */
export function canvasScale() {
  return Math.min(isLowSpec() ? 1 : 2, window.devicePixelRatio || 1);
}
