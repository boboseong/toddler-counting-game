/* 자체 제작 그림의 공통 색·선. 모든 캐릭터·물건이 한 그림체로 보이게 여기 값만 쓴다 */

/** 외곽선 (진한 밤색: 검정보다 부드럽다) */
export const INK = "#4a3426";
/** 외곽선 두께 (viewBox 100 기준) */
export const LINE = 3.2;
/** 볼터치 */
export const BLUSH = "#ff8fab";
/** 입 안 */
export const MOUTH = "#8a2f3a";
/** 혀 */
export const TONGUE = "#ff7b93";
/** 하이라이트 */
export const SHINE = "rgba(255,255,255,0.6)";

/** 외곽선 공통 속성 */
export const stroke = {
  stroke: INK,
  strokeWidth: LINE,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/** 색을 어둡게 (k < 0) · 밝게 (k > 0) */
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const to = k < 0 ? 0 : 255;
  const mix = (v: number) => Math.round(v + (to - v) * Math.abs(k));
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/** 왼쪽 자리 · 오른쪽 자리의 색 (앞판 · 뒤판 · 글씨) */
export const SEESAW_SEATS = {
  L: { front: "#ff9aa5", back: "#e9707f", text: "#be123c" },
  R: { front: "#8fd0ff", back: "#5fb1ea", text: "#0369a1" },
} as const;

/** 털 · 짙은 털(귀) · 밝은 털 · 줄무늬 옷의 두 색 */
export const DOG_COATS = [
  { fur: "#e0a05c", dark: "#a8683a", light: "#fbe3bd", knit: "#ff8b7b", stripe: "#fff1e2" },
  { fur: "#b98058", dark: "#7c4f35", light: "#f2d6b8", knit: "#63bdf0", stripe: "#eef9ff" },
  { fur: "#f1d3a0", dark: "#c89455", light: "#fff4dc", knit: "#8fd07f", stripe: "#f7ffe9" },
  { fur: "#c9ab8b", dark: "#8d6c50", light: "#f6e7d6", knit: "#b89bf2", stripe: "#f6f0ff" },
] as const;
