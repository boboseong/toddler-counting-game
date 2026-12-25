import { useEffect, useRef, useState } from "react";
import { runScene } from "../lib/sceneLoop";
import { Svg } from "./Svg";
import { stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 배고픈 악어: 옆에서 본 악어 (오른쪽을 본다). 긴 주둥이의 위턱이 경첩처럼 들리며 입을 쩍 벌리고,
 * 닫으면 위아래 이가 맞물린다. 놀이에서는 CrocArt 를 크게 그리고 open(0~1) 으로 입을 여닫는다.
 * 홈 카드는 CrocIcon.
 */

import HungryCroc from "./designs/hungry-croc";
export type CrocMood = "hungry" | "happy" | "sad" | "chomp";

export function CrocArt({ open, mood }: { open: number; mood: CrocMood }) {
  const gap = useJaw(Math.max(0, Math.min(1, open)));
  return <HungryCroc open={gap} mood={mood === "chomp" ? "eating" : mood === "sad" ? "surprised" : mood} />;
}

/**
 * 턱이 target 으로 움직이는 값. 다물 때는 "앙!" 하고 빠르게, 벌릴 때는 살짝 튕기며 열린다.
 * (위턱과 입 안을 같은 값으로 그려야 해서 CSS 전환 대신 직접 움직인다)
 */
function useJaw(target: number): number {
  const [value, setValue] = useState(target);
  const st = useRef({ x: target, v: 0 });
  useEffect(() => {
    const s = st.current;
    const closing = target < s.x;
    const k = closing ? 1400 : 520;
    const c = closing ? 60 : 22;
    if (s.x === target && s.v === 0) return;
    const stop = runScene((elapsed) => {
      // 닫을 때는 탄성이 커서 30fps에서 한 번에 계산하면 턱이 점점 더 크게 튄다.
      let left = Math.min(elapsed, 0.1);
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        s.v += (k * (target - s.x) - c * s.v) * dt;
        s.x += s.v * dt;
        left -= dt;
      }
      if (Math.abs(target - s.x) < 0.002 && Math.abs(s.v) < 0.01) {
        s.x = target;
        s.v = 0;
        stop();
      }
      setValue(s.x);
    });
    return stop;
  }, [target]);
  return Math.max(-0.05, value);
}

/** 입 안 한가운데 (그림 폭·높이에 대한 비율, 오른쪽을 볼 때). 간식이 여기로 날아간다 */
export const CROC_MOUTH = { x: 0.74, y: 0.6 };
/** 그림의 가로세로 비 */
export const CROC_ASPECT = 200 / 140;

/** 홈 카드·빙글빙글 아이콘: 입을 쩍 벌린 악어 앞에 쿠키 하나 */
export function CrocIcon(_: ArtProps) {
  return (
    <Svg>
      <HungryCroc />
      {/* 쿠키 */}
      <circle cx="86" cy="62" r="11" fill="#e0a45c" {...stroke} />
      <circle cx="82" cy="59" r="1.8" fill="#7a4a26" />
      <circle cx="89" cy="61" r="1.7" fill="#7a4a26" />
      <circle cx="85" cy="66" r="1.7" fill="#7a4a26" />
    </Svg>
  );
}
