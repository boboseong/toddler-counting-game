import { useEffect, useState } from "react";

/** 화면이 이 조건에 맞는지 (화면을 돌리면 다시 본다) */
function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setOn(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return on;
}

/** 가로 화면인지 */
export function useLandscape(): boolean {
  return useMedia("(orientation: landscape)");
}

/** 가로로 눕힌 폰처럼 낮은 화면인지 (index.css 의 short 와 같은 높이) */
export function useShort(): boolean {
  return useMedia("(max-height: 520px)");
}
