// 쑥쑥 콩나무의 콩 빛깔과 생김새. 홈 카드에도 나오므로 콩나무 장면(beans)과 떼어 두었다.

/** 콩의 빛깔 (판마다 다른 콩이 나온다. 깍지와 헷갈리지 않게 초록은 없다). 마지막은 부리가 있는 병아리콩 */
export const BEAN_KINDS = [
  { body: "#ffdb75", dark: "#eeb23d", light: "#fff2bf" },
  { body: "#fff1d8", dark: "#e3c592", light: "#ffffff" },
  { body: "#ffb0bd", dark: "#ee7f93", light: "#ffdbe1" },
  { body: "#cdb8f7", dark: "#a88be3", light: "#ebe2ff" },
  { body: "#ffc79f", dark: "#ee9c63", light: "#ffe6d2" },
  { body: "#ffe39a", dark: "#dfa94e", light: "#fff6d6", beak: true },
] as const;

/** 이불과 모자의 색: 왼쪽 산홋빛 · 오른쪽 하늘빛, 모으기에서는 다섯 가지 */
export const CAPS = [
  { main: "#ff8a78", dark: "#d94f3d", light: "#ffd0c8" },
  { main: "#63aef5", dark: "#1f6fc4", light: "#cce6ff" },
  { main: "#ae8cf0", dark: "#7546c9", light: "#e3d7ff" },
  { main: "#ffb24d", dark: "#c96a06", light: "#ffe4bd" },
  { main: "#48cbb4", dark: "#0f8574", light: "#c4f2ea" },
] as const;

/** 콩의 몸 */
export const BEAN_BODY = "M48 7 C 69 4 85 18 87 38 C 88 50 85 57 87 67 C 89 86 73 96 52 96 C 28 97 12 85 13 64 C 13 54 18 48 17 38 C 16 20 30 9 48 7 Z";
