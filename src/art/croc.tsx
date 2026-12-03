import { useEffect, useRef, useState } from "react";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, MOUTH, SHINE, TONGUE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 배고픈 악어: 옆에서 본 악어 (오른쪽을 본다). 긴 주둥이의 위턱이 경첩처럼 들리며 입을 쩍 벌리고,
 * 닫으면 위아래 이가 맞물린다. 놀이에서는 CrocArt 를 크게 그리고 open(0~1) 으로 입을 여닫는다.
 * 홈 카드는 CrocIcon.
 */

const FUR = "#6cc15a";
const DARK = "#4fa742";
const LIGHT = "#d8f2b8";
const thin = { ...stroke, strokeWidth: LINE * 0.8 };

export type CrocMood = "hungry" | "happy" | "sad" | "chomp";

/** 위턱 경첩 (viewBox 단위) */
const HINGE = { x: 104, y: 84 };
/** 입을 다 벌렸을 때 위턱이 들리는 각도 */
const OPEN_DEG = 34;

/** 이 한 줄 (down: 위턱에 붙어 아래를 보는 이) */
function Teeth({ xs, y, down, slope = 0 }: { xs: number[]; y: number; down: boolean; slope?: number }) {
  const h = down ? 8 : -8;
  return (
    <g fill="#fff" {...thin} strokeWidth={1.6}>
      {xs.map((x) => {
        const yy = y + (x - xs[0]) * slope;
        return <path key={x} d={`M${x - 4.5} ${yy} L${x} ${yy + h} L${x + 4.5} ${yy} Z`} />;
      })}
    </g>
  );
}

/** 등의 울퉁불퉁한 비늘 */
function Scutes({ pts }: { pts: [number, number, number][] }) {
  return (
    <g fill={DARK} {...thin}>
      {pts.map(([x, y, r]) => (
        <path key={`${x}-${y}`} d={`M${x - r} ${y + 1} Q${x} ${y - r * 1.6} ${x + r} ${y + 1} Z`} />
      ))}
    </g>
  );
}

function Body() {
  return (
    <g>
      {/* 꼬리 */}
      <path d="M30 98 Q4 96 6 70 Q14 86 34 82 Z" fill={FUR} {...stroke} />
      <Scutes
        pts={[
          [14, 79, 3.5],
          [22, 83, 4],
          [32, 81, 4.5],
          [46, 75, 5.5],
          [60, 72, 6],
          [74, 72, 6],
          [88, 74, 5.5],
        ]}
      />
      {/* 뒷발 · 앞발 */}
      <path d="M40 104 Q36 122 30 124 Q42 128 50 124 Q52 114 54 106 Z" fill={FUR} {...stroke} />
      <path d="M82 106 Q80 122 74 124 Q86 128 94 124 Q96 114 96 106 Z" fill={FUR} {...stroke} />
      {/* 몸 · 배 */}
      <path d="M26 96 Q28 74 64 74 Q100 74 112 92 Q104 114 64 114 Q30 114 26 96 Z" fill={FUR} {...stroke} />
      <path d="M36 104 Q64 114 104 102 Q96 112 64 112 Q42 112 36 104 Z" fill={LIGHT} />
      <g fill={DARK} opacity="0.55">
        <circle cx="52" cy="88" r="2.4" />
        <circle cx="66" cy="84" r="2" />
        <circle cx="80" cy="89" r="2.2" />
      </g>
    </g>
  );
}

function Eye({ mood }: { mood: CrocMood }) {
  const cx = 104;
  const cy = 50;
  return (
    <g>
      <circle cx={cx} cy={cy} r={13} fill={FUR} {...stroke} />
      {mood === "happy" || mood === "chomp" ? (
        <path d={`M${cx - 6.5} ${cy + 2} Q${cx} ${cy - 7} ${cx + 6.5} ${cy + 2}`} fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      ) : (
        <g>
          <circle cx={cx + 1} cy={cy + 1} r={8.5} fill="#fff" {...thin} />
          <circle cx={cx + 3.5} cy={cy + (mood === "sad" ? 4 : 1.5)} r={4.6} fill={INK} />
          <circle cx={cx + 2} cy={cy + (mood === "sad" ? 2.4 : 0)} r={1.6} fill="#fff" />
          {mood === "sad" ? (
            <>
              {/* 처진 눈썹 · 눈물 */}
              <path d={`M${cx - 8} ${cy - 8} L${cx + 8} ${cy - 13}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
              <path d={`M${cx + 9} ${cy + 8} Q${cx + 5} ${cy + 15} ${cx + 9} ${cy + 18} Q${cx + 13} ${cy + 15} ${cx + 9} ${cy + 8} Z`} fill="#7cc8ff" {...thin} strokeWidth={1.4} />
            </>
          ) : null}
        </g>
      )}
    </g>
  );
}

/** 위턱 (머리) */
function UpperJaw({ mood }: { mood: CrocMood }) {
  return (
    <g>
      <Teeth xs={[124, 138, 152, 166, 178]} y={86} down slope={0.02} />
      <path d="M88 88 Q84 58 108 54 Q130 52 160 60 Q186 64 192 74 Q194 84 186 88 Q140 90 88 88 Z" fill={FUR} {...stroke} />
      {/* 콧등 혹 · 콧구멍 */}
      <circle cx="184" cy="66" r="6" fill={FUR} {...stroke} />
      <ellipse cx="185" cy="64.5" rx="2.4" ry="1.6" fill={INK} opacity="0.75" />
      <g fill={DARK} opacity="0.7">
        <circle cx="132" cy="64" r="2" />
        <circle cx="146" cy="66" r="1.8" />
        <circle cx="160" cy="69" r="1.6" />
      </g>
      <path d="M112 62 Q128 58 146 61" fill="none" stroke={SHINE} strokeWidth={3.6} strokeLinecap="round" />
      {mood !== "sad" ? <ellipse cx="120" cy="77" rx="7" ry="4" fill={BLUSH} opacity="0.55" /> : null}
      <Eye mood={mood} />
    </g>
  );
}

/** (x, y) 를 경첩을 축으로 deg 만큼 돌린 점 */
function turn(x: number, y: number, deg: number): string {
  const a = (deg * Math.PI) / 180;
  const dx = x - HINGE.x;
  const dy = y - HINGE.y;
  return `${(HINGE.x + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(1)} ${(HINGE.y + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(1)}`;
}

/** 아래턱 · 입 안. 입 안은 위턱이 들린 만큼만 벌어진다 (다물면 턱 뒤에 숨는다) */
function LowerJaw({ deg }: { deg: number }) {
  return (
    <g>
      <path
        d={`M98 88 L182 92 Q${turn(192, 89, deg / 2)} ${turn(182, 86, deg)} Z`}
        fill={MOUTH}
        {...stroke}
      />
      <path d="M118 90 Q150 80 178 88 Q150 94 118 90 Z" fill={TONGUE} />
      <path d="M90 86 L186 88 Q196 90 194 98 Q190 108 176 108 Q130 112 96 106 Z" fill={FUR} {...stroke} />
      <path d="M108 102 Q144 106 178 102" fill="none" stroke={LIGHT} strokeWidth={4} strokeLinecap="round" opacity="0.9" />
      <Teeth xs={[118, 132, 146, 160, 174, 186]} y={89} down={false} slope={0.01} />
    </g>
  );
}

/**
 * 크게 그리는 악어 (viewBox 200 × 140, 오른쪽을 본다). open: 입을 벌린 정도 0~1.
 * 왼쪽을 보게 하려면 감싸는 요소를 좌우로 뒤집는다.
 */
export function CrocArt({ open, mood }: { open: number; mood: CrocMood }) {
  const deg = -OPEN_DEG * useJaw(Math.max(0, Math.min(1, open)));
  return (
    <svg viewBox="0 0 200 140" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      <Body />
      <LowerJaw deg={deg} />
      <g transform={`rotate(${deg.toFixed(2)} ${HINGE.x} ${HINGE.y})`}>
        <UpperJaw mood={mood} />
      </g>
    </svg>
  );
}

/**
 * 턱이 target 으로 움직이는 값. 다물 때는 "앙!" 하고 빠르게, 벌릴 때는 살짝 튕기며 열린다.
 * (위턱과 입 안을 같은 값으로 그려야 해서 CSS 전환 대신 직접 움직인다)
 */
function useJaw(target: number): number {
  const [value, setValue] = useState(target);
  const st = useRef({ x: target, v: 0, raf: 0, last: 0 });
  useEffect(() => {
    const s = st.current;
    const closing = target < s.x;
    const k = closing ? 1400 : 520;
    const c = closing ? 60 : 22;
    s.last = performance.now();
    cancelAnimationFrame(s.raf);
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      s.v += (k * (target - s.x) - c * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(target - s.x) < 0.002 && Math.abs(s.v) < 0.01) {
        s.x = target;
        s.v = 0;
        setValue(target);
        return;
      }
      setValue(s.x);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.raf);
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
    <Svg vb="0 0 100 100">
      <g transform="translate(-6 14) scale(0.52)">
        <Body />
        <LowerJaw deg={-OPEN_DEG} />
        <g transform={`rotate(${-OPEN_DEG} ${HINGE.x} ${HINGE.y})`}>
          <UpperJaw mood="hungry" />
        </g>
      </g>
      {/* 쿠키 */}
      <circle cx="86" cy="62" r="11" fill="#e0a45c" {...stroke} />
      <circle cx="82" cy="59" r="1.8" fill="#7a4a26" />
      <circle cx="89" cy="61" r="1.7" fill="#7a4a26" />
      <circle cx="85" cy="66" r="1.7" fill="#7a4a26" />
    </Svg>
  );
}
