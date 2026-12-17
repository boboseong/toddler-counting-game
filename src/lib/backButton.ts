import { useEffect, useRef } from "react";

/**
 * 폰의 뒤로 가기 버튼 (안드로이드의 ◁, 브라우저의 ←).
 *
 * 홈 화면에 깔아 둔 앱은 쌓인 방문 기록이 없어서, 뒤로 가기를 누르면 앱이 통째로 닫혀 버린다.
 * 그래서 지금 페이지 위에 같은 주소의 기록을 하나("지킴이") 더 올려 둔다. 뒤로 가기를 누르면 지킴이만
 * 빠지고(popstate) 앱은 그대로이니, 그때 지킴이를 다시 올리고 앱 안에서 한 단계만 뒤로 간다:
 *   열린 창(가장 나중에 열린 것부터) 닫기 → 없으면 화면의 기본 동작(놀이 → 처음 화면).
 * 처음 화면 · "오늘은 여기까지" 화면에서는 아무 일도 하지 않는다 (아이가 앱을 나가거나 잠금을 넘지 못하게).
 *
 * 크롬은 사용자가 누르지 않은 채 쌓인 기록을 뒤로 가기에서 건너뛰기도 해서, 화면을 누를 때마다 지킴이가
 * 제자리에 있는지 보고 없으면 다시 올린다.
 */

type Handler = { run: () => void };

/** 열린 창들의 뒤로 가기 (나중에 열린 것이 먼저) */
const stack: Handler[] = [];
/** 열린 창이 없을 때: 화면의 기본 동작 */
let fallback: (() => void) | null = null;

const GUARD = "sutja-nori-back";

function guarded(): boolean {
  const s = window.history.state as Record<string, unknown> | null;
  return !!s && s[GUARD] === true;
}

function arm() {
  if (guarded()) return;
  try {
    window.history.pushState({ ...(window.history.state ?? {}), [GUARD]: true }, "");
  } catch {
    // 기록을 못 쌓는 환경 (아주 드묾): 뒤로 가기는 원래대로 둔다
  }
}

/** 지금 뒤로 가기를 누른 것처럼 한 단계 뒤로 (시험용으로도 쓴다) */
export function goBackOnce() {
  const top = stack[stack.length - 1];
  if (top) top.run();
  else fallback?.();
}

/**
 * 앱 맨 위에서 한 번 쓴다. onBack: 열린 창이 하나도 없을 때 뒤로 가기가 할 일 (지금 화면에 맞게)
 */
export function useBackButton(onBack: () => void) {
  const ref = useRef(onBack);
  ref.current = onBack;
  useEffect(() => {
    fallback = () => ref.current();
    arm();
    const onPop = () => {
      // 지킴이가 빠졌다: 다시 올리고 앱 안에서 한 단계 뒤로
      arm();
      goBackOnce();
    };
    const onTouch = () => arm();
    window.addEventListener("popstate", onPop);
    window.addEventListener("pointerdown", onTouch, true);
    window.addEventListener("keydown", onTouch, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pointerdown", onTouch, true);
      window.removeEventListener("keydown", onTouch, true);
      fallback = null;
    };
  }, []);
}

/**
 * 창(설정 · 부모님 확인 · 의견 보내기 …)이 열려 있는 동안 뒤로 가기를 받는다. 나중에 열린 창이 먼저 받는다.
 * onBack 은 보통 그 창의 닫기와 같은 일을 한다. 아무것도 하지 않게 하려면 빈 함수를 준다
 */
export function useBack(active: boolean, onBack: () => void) {
  const ref = useRef(onBack);
  ref.current = onBack;
  useEffect(() => {
    if (!active) return;
    const h: Handler = { run: () => ref.current() };
    stack.push(h);
    return () => {
      const i = stack.lastIndexOf(h);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [active]);
}
