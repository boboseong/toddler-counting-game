import { memo, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { reducedMotion } from "../fx/bus";
import {
  BED_SIDE,
  BODY,
  DIGITS,
  FOOT,
  digitsOf,
  numeralSpan,
  trickPart,
  type DigitShape,
  type WakeAt,
  type WakeBody,
  type WakeFace,
  type WakeLayout,
  type WakePlace,
  type WakeRoom,
} from "../lib/wake";
import { useStableRandom } from "./Face";
import { PointUp } from "./icons";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, MOUTH, TONGUE, stroke } from "./palette";
import type { ArtProps } from "./types";
import "./wake.css";

/*
 * 잠꾸러기 숫자의 그림: 숫자 친구 · 침대 · 밤에서 아침으로 바뀌는 하늘과 땅.
 * 몸짓은 lib/wake 가 한 순간씩 셈하고, 여기서는 그 값을 바깥 요소의 transform 에 바로 적는다. SVG 속은 가만히 두고
 * (속이 움직이면 매 순간 다시 칠해야 해서 느린 전화기에서 뚝뚝 끊긴다), React 로 다시 그리는 것은 표정처럼 가끔 바뀌는 것뿐이다.
 * 숫자의 모양은 자는 동안 조금도 가리지 않는다: 이불이나 모자를 씌우지 않고, 눈 감은 얼굴과 Z 로만 잔다는 것을 보인다.
 */

/** 숫자 친구의 색: 서로 멀리 떨어진 네 갈래. 한 판에는 갈래마다 하나씩만 써서 뚜렷하게 다르다 */
export const WAKE_COLORS: readonly (readonly string[])[] = [
  ["#ff7d7d", "#ff9f45", "#ffcb3d"],
  ["#67d06a", "#3ccdb0"],
  ["#4dc0f5", "#7a99ff"],
  ["#b48cf2", "#ff8cc3"],
];

const NIGHT = "#2b2d68";
const mixed = new Map<string, string>();

/** 색 a 에 b 를 k 만큼 섞는다 */
function mix(a: string, b: string, k: number): string {
  const key = `${a}${b}${k}`;
  let hit = mixed.get(key);
  if (!hit) {
    const at = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    hit = `#${[0, 1, 2].map((i) => Math.round(at(a, i) + (at(b, i) - at(a, i)) * k).toString(16).padStart(2, "0")).join("")}`;
    mixed.set(key, hit);
  }
  return hit;
}

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/* ---------- 숫자의 몸 ---------- */

/** 그림 칸의 여유 */
const PAD = 36;

/** 숫자 하나의 그림 칸 (가운데 선의 왼쪽 위가 0). 발밑의 가운데가 자리의 (0, 0) 에 온다 */
function sheet(s: DigitShape, u: number) {
  const box = { x: -PAD, y: -PAD, w: s.w + PAD * 2, h: FOOT + PAD * 2 };
  return {
    viewBox: `${box.x} ${box.y} ${box.w} ${box.h}`,
    style: { left: (box.x - s.w / 2) * u, top: (box.y - FOOT) * u, width: box.w * u, height: box.h * u } as CSSProperties,
  };
}

const Ink = memo(function Ink({ lines, color }: { lines: string[]; color: string }) {
  const dark = mix(color, "#3b1d5e", 0.24);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {lines.map((d) => (
        <path key={d} d={d} stroke={INK} strokeWidth={BODY + LINE * 2} />
      ))}
      {lines.map((d) => (
        <path key={d} d={d} stroke={dark} strokeWidth={BODY} />
      ))}
      {lines.map((d) => (
        <path key={d} d={d} stroke={color} strokeWidth={BODY - 5} transform="translate(-1.4 -2.3)" />
      ))}
    </g>
  );
});

function Gloss({ lines, color }: { lines: string[]; color: string }) {
  const lite = mix(color, "#ffffff", 0.55);
  return (
    <g fill="none" stroke={lite} strokeWidth={5} strokeLinecap="round">
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

/** 8 의 머리에 있는 반짝임 (머리가 따로 튀어 오를 때 같이 간다) */
const HEAD_SHINE = ["M1 22 C2 10 8 0 17 -5"];

/** 숫자 하나. split 이면 따로 움직이는 윗부분(5 의 모자 · 8 의 머리)을 빼고 그린다 */
const Numeral = memo(function Numeral({ d, color, u, split }: { d: number; color: string; u: number; split: boolean }) {
  const s = DIGITS[d];
  const box = sheet(s, u);
  return (
    <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
      <Ink lines={s.cap && !split ? [...s.lines, s.cap] : s.lines} color={color} />
      <Gloss lines={s.cap && !split ? [...s.shine, ...(d === 8 ? HEAD_SHINE : ["M8 -7 H28"])] : s.shine} color={color} />
    </svg>
  );
});

/* ---------- 얼굴 ---------- */

function Eyes({ face, gap, blink }: { face: WakeFace; gap: number; blink: CSSProperties }) {
  const line = { fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <>
      {[-1, 1].map((side) => {
        let eye: ReactNode;
        if (face === "sleep" || (face === "peek" && side < 0) || (face === "mumble" && side < 0)) eye = <path d="M-4.8 -0.6 Q0 4 4.8 -0.6" {...line} />;
        else if (face === "glad" || face === "sing") eye = <path d="M-4.8 1.8 Q0 -5 4.8 1.8" {...line} />;
        else if (face === "yawn") eye = <path d={side < 0 ? "M-4 -3.4 L3 0 L-4 3.4" : "M4 -3.4 L-3 0 L4 3.4"} {...line} />;
        else if (face === "dizzy") eye = <path d="M0.4 0 C0.6 -1.8 -2.2 -1.8 -2.2 0.4 C-2.2 3 2.6 3 2.8 -0.2 C3 -4.2 -4.6 -4.4 -4.8 0.6 C-4.8 4 -2 5 0 5" {...line} strokeWidth={2} />;
        else if (face === "mumble" || face === "peek")
          // 한쪽 눈만 반쯤 뜬다
          eye = (
            <>
              <path d="M-4.6 0 A4.6 5.4 0 0 0 4.6 0 Z" fill={INK} />
              <circle cx={-1.2} cy={1.8} r={1.1} fill="#fff" />
              <path d="M-5.4 -0.4 H5.4" {...line} strokeWidth={2.8} />
            </>
          );
        else {
          const big = face === "wow";
          eye = (
            <g className={big ? undefined : "blink"} style={big ? undefined : blink}>
              {big ? <ellipse rx={6.9} ry={7.9} fill="#fff" stroke={INK} strokeWidth={1.8} /> : null}
              <ellipse rx={big ? 4.4 : 4.5} ry={big ? 5 : 5.6} fill={INK} />
              <circle cx={-1.5} cy={-2.1} r={1.8} fill="#fff" />
              <circle cx={1.6} cy={1.9} r={0.9} fill="#fff" opacity={0.8} />
            </g>
          );
        }
        return (
          <g key={side} transform={`translate(${side * (face === "wow" ? Math.max(gap, 7.4) : gap)} 0)`}>
            {eye}
          </g>
        );
      })}
    </>
  );
}

function Lips({ face, bill }: { face: WakeFace; bill: boolean }) {
  const lip = { stroke: INK, strokeWidth: 2.3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (bill)
    return (
      <g transform="translate(0 8.6) scale(1.28)">
        <g className="wake-quack">
          <path d="M-9 0 Q0 10 9 0 Z" fill="#f08a1c" {...lip} />
        </g>
        <path d="M-12 0.6 C-12 -4.6 -4 -4 0 -5 C4 -4 12 -4.6 12 0.6 C8 3.4 -8 3.4 -12 0.6 Z" fill="#ffa62b" {...lip} />
      </g>
    );
  switch (face) {
    case "wow":
      return <ellipse cx={0} cy={10.4} rx={3.2} ry={4} fill={MOUTH} {...lip} strokeWidth={1.9} />;
    case "glad":
      return (
        <>
          <path d="M-6 5.6 Q0 17 6 5.6 Z" fill={MOUTH} {...lip} />
          <ellipse cx={0} cy={10.4} rx={2.9} ry={1.7} fill={TONGUE} />
        </>
      );
    case "up":
      return (
        <>
          <path d="M-4.6 6.6 Q0 14 4.6 6.6 Z" fill={MOUTH} {...lip} />
          <ellipse cx={0} cy={9.6} rx={2} ry={1.2} fill={TONGUE} />
        </>
      );
    case "sing":
      return (
        <>
          <ellipse cx={0} cy={9} rx={4.6} ry={5} fill={MOUTH} {...lip} />
          <ellipse cx={0} cy={11.6} rx={2.7} ry={1.6} fill={TONGUE} />
        </>
      );
    case "yawn":
      return (
        <>
          <ellipse cx={0} cy={9.4} rx={5.4} ry={6.4} fill={MOUTH} {...lip} />
          <ellipse cx={0} cy={13} rx={3.2} ry={1.9} fill={TONGUE} />
        </>
      );
    case "dizzy":
    case "mumble":
      return <path d="M-5.4 9 q2.7 -3.4 5.4 0 q2.7 3.4 5.4 0" fill="none" {...lip} />;
    case "peek":
      return <path d="M-3.6 7.4 Q0 11 3.6 7.4" fill="none" {...lip} />;
    default:
      return <ellipse cx={0} cy={8.4} rx={2.6} ry={3} fill={MOUTH} {...lip} strokeWidth={1.7} />;
  }
}

const NumFace = memo(function NumFace({ d, face, u, bill }: { d: number; face: WakeFace; u: number; bill: boolean }) {
  const s = DIGITS[d];
  const box = sheet(s, u);
  const r = useStableRandom();
  const [x, y, k, gap] = s.face;
  return (
    <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        {[-1, 1].map((side) => (
          <ellipse key={side} cx={side * (gap + 6.6)} cy={6.6} rx={4.1} ry={2.8} fill={BLUSH} opacity={face === "glad" || face === "sing" ? 0.95 : 0.72} />
        ))}
        <Eyes face={face} gap={gap} blink={{ animationDelay: `${(r * 4).toFixed(2)}s` }} />
        <Lips face={face} bill={bill} />
      </g>
    </svg>
  );
});

/* ---------- 팔다리 ---------- */

/** 팔 · 다리 하나. 붙은 자리가 (0, 0) 이고 아래로 뻗는다 (돌리는 것은 바깥에서) */
const Limb = memo(function Limb({ foot, color, u, flip }: { foot?: boolean; color: string; u: number; flip?: boolean }) {
  const len = foot ? 27 : 31;
  return (
    <svg viewBox="-16 -8 32 52" className="wake-sheet" style={{ left: -16 * u, top: -8 * u, width: 32 * u, height: 52 * u }} aria-hidden>
      <g transform={flip ? "scale(-1 1)" : undefined}>
        <path d={`M0 0 V${len}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        {foot ? (
          <path
            d={`M-7.6 ${len + 5} C-9 ${len - 6} 8 ${len - 7} 11 ${len + 1} C14 ${len + 7} 10 ${len + 8} 4 ${len + 8} H-3 C-7 ${len + 8} -7.6 ${len + 7} -7.6 ${len + 5} Z`}
            fill={mix(color, "#3b1d5e", 0.38)}
            stroke={INK}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
        ) : (
          <circle cy={len + 3} r={7.4} fill={mix(color, "#ffffff", 0.25)} stroke={INK} strokeWidth={LINE} />
        )}
        <path d={`M0 0 V${foot ? len - 3 : len - 2}`} stroke={color} strokeWidth={7} strokeLinecap="round" />
      </g>
    </svg>
  );
});

/* ---------- 재주에 곁들이는 그림 ---------- */

/** 재주를 부리는 동안만 뿅 나왔다 들어가는 것들. 때는 wake.css 가 재주 길이(1.75초)에 맞춰 잰다 */
const PROPS: Partial<Record<number, { back?: ReactNode; front?: ReactNode; cap?: ReactNode; under?: ReactNode }>> = {
  1: {
    back: (
      <>
        <g className="wake-pop" style={{ transformOrigin: "26px 92px" }}>
          <path d="M14 74 C-6 84 -12 100 -10 114 C0 106 8 104 16 104 Z" fill="#ff6b6b" {...stroke} />
          <path d="M38 74 C58 84 64 100 62 114 C52 106 44 104 36 104 Z" fill="#ff6b6b" {...stroke} />
        </g>
        <g className="wake-flame">
          <path d="M11 112 C8 132 18 142 26 162 C34 142 44 132 41 112 Z" fill="#ff9d2e" {...stroke} />
          <path d="M18 113 C16 126 22 133 26 144 C30 133 36 126 34 113 Z" fill="#fff2a8" />
        </g>
      </>
    ),
  },
  2: {
    back: (
      <g className="wake-pop" style={{ transformOrigin: "78px 94px" }}>
        <path d="M70 84 C84 70 100 72 98 82 C108 84 104 98 94 98 C90 108 76 108 70 102 Z" fill="#ffffff" {...stroke} />
      </g>
    ),
    front: (
      <g className="wake-pop" style={{ transformOrigin: "36px 86px" }}>
        <g className="wake-wing" style={{ transformOrigin: "58px 84px" }}>
          <path d="M60 78 C50 68 26 70 18 80 C22 82 22 84 18 86 C24 88 24 91 21 94 C36 102 56 98 60 88 Z" fill="#ffffff" {...stroke} />
        </g>
      </g>
    ),
    under: <Ripples />,
  },
  3: {
    front: (
      <g className="wake-hum" fill="none" stroke="#fff" strokeWidth={4.4} strokeLinecap="round">
        <path d="M88 12 q8 12 0 24" />
        <path d="M95 60 q9 14 0 28" />
        <path d="M-17 76 q-8 11 0 22" />
      </g>
    ),
  },
  4: {
    front: (
      <>
        <g className="wake-pop" style={{ transformOrigin: "60px 116px" }}>
          <path d="M12 94 H108 C104 122 92 134 76 134 H44 C28 134 16 122 12 94 Z" fill="#c9763c" {...stroke} />
          <path d="M14.6 104 H105.4 C104.6 108 103.6 111 102.4 114 H17.6 C16.4 111 15.4 108 14.6 104 Z" fill="#fff3dc" />
          <circle cx={44} cy={122} r={4.4} fill="#8fd3ff" {...thin} />
          <circle cx={76} cy={122} r={4.4} fill="#8fd3ff" {...thin} />
        </g>
        <g className="wake-pop" style={{ transformOrigin: "60px -14px" }}>
          <path d="M60 -14 V-40" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M60 -40 L38 -32 L60 -24 Z" fill="#ff6b6b" {...thin} />
        </g>
      </>
    ),
    under: <Sea />,
  },
  5: {
    front: (
      <g className="wake-flower" style={{ transformOrigin: "16px -2px" }}>
        <path d="M16 0 V-20" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
        <path d="M16 0 V-20" stroke="#5cb350" strokeWidth={2.8} strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={16 + 7.4 * Math.sin((a * Math.PI) / 180)} cy={-26 - 7.4 * Math.cos((a * Math.PI) / 180)} r={5.6} fill="#ff9ac2" {...thin} />
        ))}
        <circle cx={16} cy={-26} r={4.6} fill="#ffe066" {...thin} />
      </g>
    ),
  },
  6: { under: <Bubbles /> },
  7: { under: <Dizzy /> },
  8: {
    front: (
      <g className="wake-pop" style={{ transformOrigin: "33px 48px" }}>
        <path d="M44 48 C50 58 50 70 46 80 L58 82 C62 70 62 58 56 46 Z" fill="#ff5f7a" {...thin} />
        <path d="M5 42 C18 52 48 52 61 42 L64 53 C48 64 18 64 2 53 Z" fill="#ff7b91" {...stroke} />
      </g>
    ),
    cap: (
      <>
        <g className="wake-pop" style={{ transformOrigin: "33px -12px" }}>
          <path d="M14 -13 L19 -40 H47 L52 -13 Z" fill="#5b7bd8" {...stroke} />
          <path d="M8 -12 C20 -6 46 -6 58 -12" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <path d="M8 -12 C20 -6 46 -6 58 -12" fill="none" stroke="#7d99ea" strokeWidth={5.8} strokeLinecap="round" />
        </g>
        <g className="wake-pop" style={{ transformOrigin: "34px 9px" }}>
          <path d="M33 4 L57 11 L33 15 Z" fill="#ff9a3c" {...thin} />
        </g>
      </>
    ),
  },
  9: {
    back: (
      <g className="wake-pop" style={{ transformOrigin: "22px 112px" }}>
        <g className="wake-string" style={{ transformOrigin: "22px 118px" }}>
          <path d="M22 118 C10 130 36 140 22 154 C12 164 28 170 24 180" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </g>
        <path d="M22 110 L13 124 H31 Z" fill="#fff" {...thin} />
      </g>
    ),
  },
};

/** 10: 뻥! 하고 차는 순간 */
const KICK = (
  <g className="wake-bang" style={{ transformOrigin: "50px 92px" }}>
    <path d="M50 66 L56 82 L72 76 L65 91 L80 98 L64 102 L68 118 L54 109 L44 122 L41 106 L25 108 L36 96 L24 84 L41 84 Z" fill="#ffe14d" {...stroke} />
  </g>
);

/** 11: 짝! */
const CLAP = (
  <g className="wake-clap" stroke="#fff" strokeWidth={5} strokeLinecap="round">
    <path d="M46 -14 V-32 M34 -10 L24 -24 M58 -10 L68 -24" />
  </g>
);

/** 몸을 따라다니지 않고 발밑 · 공중에 남는 그림의 칸 (발밑의 가운데가 0) */
function Around({ u, children }: { u: number; children: ReactNode }) {
  return (
    <svg viewBox="-120 -190 240 240" className="wake-sheet" style={{ left: -120 * u, top: -190 * u, width: 240 * u, height: 240 * u }} aria-hidden>
      {children}
    </svg>
  );
}

function Ripples() {
  return (
    <g className="wake-pop" style={{ transformOrigin: "0px 8px" }}>
      <ellipse cx={0} cy={8} rx={66} ry={13} fill="#7fd0f5" stroke="#d9f3ff" strokeWidth={3} />
      <ellipse className="wake-ring" cx={0} cy={8} rx={40} ry={7} fill="none" stroke="#fff" strokeWidth={3} style={{ transformOrigin: "0px 8px" }} />
    </g>
  );
}

function Sea() {
  return (
    <g className="wake-pop" style={{ transformOrigin: "0px 14px" }}>
      <g className="wake-sea">
        <path d="M-100 12 q12.5 -13 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V24 C100 32 -100 32 -100 24 Z" fill="#5bbdf0" stroke="#e2f6ff" strokeWidth={3.4} strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** 6 의 코끝에서 피어오르는 비눗방울 */
const PUFFS = [
  [34, -92, 9, 0.36],
  [52, -58, 12, 0.5],
  [22, -118, 11, 0.64],
  [66, -96, 14, 0.8],
  [44, -134, 9, 0.94],
  [78, -52, 10, 1.08],
  [30, -84, 13, 1.2],
] as const;

function Bubbles() {
  return (
    <>
      {PUFFS.map(([x, y, r, delay], i) => (
        <g key={i} className="wake-puff" style={{ "--x": `${x}px`, "--y": `${y + 40}px`, animationDelay: `${delay}s` } as CSSProperties}>
          <circle cx={26} cy={-114} r={r} fill="rgba(255,255,255,.3)" stroke="#fff" strokeWidth={2.6} />
          <path d={`M${26 - r * 0.5} ${-114 - r * 0.2} q${r * 0.1} ${-r * 0.4} ${r * 0.45} ${-r * 0.5}`} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

const STAR = "M0 -8 L2.4 -2.6 L8 -2 L3.8 2 L5 8 L0 5 L-5 8 L-3.8 2 L-8 -2 L-2.4 -2.6 Z";

/** 빙글빙글 돌다 온 7 의 머리 위를 도는 별 */
function Dizzy() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} className="wake-orbit" style={{ animationDelay: `${1.22 - i * 0.2}s` }}>
          <path d={STAR} transform="translate(8 -146)" fill="#ffe14d" {...thin} />
        </g>
      ))}
    </>
  );
}

/* ---------- 친구 하나 ---------- */

interface PartRig {
  el: HTMLDivElement | null;
  limbs: (HTMLDivElement | null)[];
  cap: HTMLDivElement | null;
}
interface Rig {
  body: HTMLDivElement | null;
  shade: HTMLDivElement | null;
  parts: PartRig[];
}

const newRig = (n: number): Rig => ({ body: null, shade: null, parts: digitsOf(n).map(() => ({ el: null, limbs: [], cap: null })) });

/** 부른 숫자가 반짝인다: 숫자의 둘레를 따라 노란 빛이 번진다 */
function Glow({ d, u }: { d: number; u: number }) {
  const s = DIGITS[d];
  const box = sheet(s, u);
  const lines = s.cap ? [...s.lines, s.cap] : s.lines;
  return (
    <svg viewBox={box.viewBox} className="wake-sheet wake-glow" style={box.style} aria-hidden>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {lines.map((l) => (
          <path key={l} d={l} stroke="#ffd83d" strokeOpacity={0.42} strokeWidth={BODY + 34} />
        ))}
        {lines.map((l) => (
          <path key={l} d={l} stroke="#fff09a" strokeWidth={BODY + 19} />
        ))}
      </g>
    </svg>
  );
}

/** 새근새근: Z 가 하나씩 떠오른다 */
function Zzz({ x, y, u, delay }: { x: number; y: number; u: number; delay: number }) {
  return (
    <span className="pointer-events-none absolute" style={{ left: x * u, top: y * u, fontSize: 24 * u }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="wake-z" style={{ animationDelay: `${(i * 0.95 - delay * 2.8).toFixed(2)}s` }}>
          Z
        </span>
      ))}
    </span>
  );
}

const Friend = memo(function Friend({
  id,
  n,
  color,
  face,
  at,
  u,
  glow,
  rigs,
}: {
  id: string;
  n: number;
  color: string;
  face: WakeFace;
  at: WakeAt;
  u: number;
  glow: boolean;
  rigs: Map<string, Rig>;
}) {
  const rig = useRef<Rig | null>(null);
  if (!rig.current) rig.current = newRig(n);
  const r = rig.current;
  useLayoutEffect(() => {
    rigs.set(id, r);
    return () => {
      rigs.delete(id);
    };
  }, [rigs, id, r]);

  const seed = useStableRandom();
  const ds = digitsOf(n);
  const span = numeralSpan(n);
  const lying = at === "sleep" || at === "deep" || at === "stir" || at === "mumble";
  const limbs = !lying;
  const body = lying ? mix(color, NIGHT, 0.12) : color;
  // 소품은 재주를 부린 다음에도 잠깐 남는다 (비눗방울이 마저 떠오르게). 처음부터 깨어 있던 친구에게는 나오지 않는다
  const tricked = useRef(false);
  if (at === "trick") tricked.current = true;
  else if (at !== "up") tricked.current = false;
  const main = trickPart(n);
  // 10 과 11 은 두 숫자가 함께 하는 재주라 소품이 따로 있다 (KICK · CLAP)
  const props = tricked.current && n !== 10 && n !== 11 ? PROPS[ds[main]] : undefined;
  const lead = DIGITS[ds[0]];
  const headX = span.w / 2 + 8;

  return (
    <>
      <div ref={(el) => void (r.shade = el)} className="wake-shade" style={{ width: span.w * u + BODY * u, height: 13 * u, left: (-(span.w + BODY) * u) / 2, top: -7 * u }} />
      {props?.under ? (
        <div className="absolute" style={{ left: (span.at[main] + DIGITS[ds[main]].w / 2 - span.w / 2) * u, top: 0 }}>
          <Around u={u}>{props.under}</Around>
        </div>
      ) : null}
      <div ref={(el) => void (r.body = el)} className={`absolute left-0 top-0 ${at === "deep" ? "wake-deep" : ""}`} style={{ willChange: "transform" }}>
        {ds.map((d, i) => {
          const s = DIGITS[d];
          const box = sheet(s, u);
          const split = at === "trick" && !!s.cap && (ds.length === 1 || i === 1);
          const own = i === main ? props : undefined;
          const bill = at === "trick" && d === 2 && (i === main || n === 20);
          const part = r.parts[i];
          const [lx, ly, rx, ry] = s.arms;
          // 두 자리 수는 바깥쪽 팔만 (가운데서는 서로 붙어 있다)
          const hooks = [
            { x: s.legs[0], y: 101, foot: true, flip: true, on: true },
            { x: s.legs[1], y: 101, foot: true, flip: false, on: true },
            { x: lx, y: ly, foot: false, flip: false, on: i === 0 },
            { x: rx, y: ry, foot: false, flip: false, on: i === ds.length - 1 },
          ];
          return (
            <div
              key={i}
              ref={(el) => void (part.el = el)}
              className="absolute top-0"
              style={{ left: (span.at[i] + s.w / 2 - span.w / 2) * u, willChange: "transform", transformOrigin: `0 ${(-FOOT / 2) * u}px` }}
            >
              {glow ? <Glow d={d} u={u} /> : null}
              {own?.back ? (
                <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
                  {own.back}
                </svg>
              ) : null}
              {limbs
                ? hooks.map((h, k) =>
                    h.on ? (
                      <div
                        key={k}
                        ref={(el) => void (part.limbs[k] = el)}
                        className="absolute"
                        style={{ left: (h.x - s.w / 2) * u, top: (h.y - FOOT) * u, transform: "scale(0)", willChange: "transform" }}
                      >
                        <Limb foot={h.foot} color={body} u={u} flip={h.flip} />
                      </div>
                    ) : null,
                  )
                : null}
              <Numeral d={d} color={body} u={u} split={split} />
              {split ? null : <NumFace d={d} face={face} u={u} bill={bill} />}
              {own?.front ? (
                <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
                  {own.front}
                </svg>
              ) : null}
              {split && s.cap ? (
                <>
                  {s.faceUp ? null : <NumFace d={d} face={face} u={u} bill={false} />}
                  <div
                    ref={(el) => void (part.cap = el)}
                    className="absolute left-0 top-0"
                    style={{ willChange: "transform", transformOrigin: `${((d === 8 ? 33 : 12) - s.w / 2) * u}px ${((d === 8 ? 24 : 0) - FOOT) * u}px` }}
                  >
                    <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
                      <Ink lines={[s.cap]} color={body} />
                      <Gloss lines={d === 8 ? HEAD_SHINE : ["M12 -7 H40"]} color={body} />
                    </svg>
                    {s.faceUp ? <NumFace d={d} face={face} u={u} bill={false} /> : null}
                    {own?.cap ? (
                      <svg viewBox={box.viewBox} className="wake-sheet" style={box.style} aria-hidden>
                        {own.cap}
                      </svg>
                    ) : null}
                  </div>
                </>
              ) : null}
              {at === "trick" && i === 0 && (n === 10 || n === 11) ? (
                <svg viewBox={box.viewBox} className="wake-sheet" style={{ ...box.style, zIndex: 2 }} aria-hidden>
                  {n === 10 ? KICK : CLAP}
                </svg>
              ) : null}
              {/* 콧물 방울: 숨 쉴 때마다 부풀었다 줄었다 */}
              {(at === "sleep" || at === "deep") && i === 0 && seed < 0.55 ? (
                <span
                  className="wake-snot"
                  style={{
                    left: (lead.face[0] + 5 - s.w / 2) * u,
                    top: (lead.face[1] + 7 - FOOT) * u,
                    width: 21 * u,
                    height: 21 * u,
                    animationDelay: `${(-seed * 5).toFixed(2)}s`,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      {at === "sleep" || at === "deep" ? <Zzz x={headX} y={-FOOT - 26} u={u} delay={seed} /> : null}
    </>
  );
});

/* ---------- 장면 ---------- */

export interface WakeFriend {
  id: string;
  n: number;
  color: string;
}

interface SceneProps {
  room: WakeRoom;
  layout: WakeLayout;
  roundId: number;
  place: WakePlace;
  friends: WakeFriend[];
  /** 깨어난 만큼 (0 한밤중 ~ 1 아침) */
  light: number;
  /** 반짝이는 친구 (부른 숫자를 알려 줄 때) */
  glow: string | null;
  /** 손가락으로 가리킨다 */
  point: boolean;
  /** 판이 바뀔 때 친구들이 나간다 */
  leaving: boolean;
  onFriend: (id: string) => void;
  onMoon: () => void;
  onSky: (x: number, y: number) => void;
}

export function WakeScene(p: SceneProps) {
  const { room, layout: l } = p;
  const rigs = useRef(new Map<string, Rig>());
  const unit = useRef(l.u);
  unit.current = l.u;
  const [look, setLook] = useState<Record<string, { face: WakeFace; at: WakeAt }>>({});
  const shown = useRef(look);

  useLayoutEffect(() => {
    room.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    const draw = () => {
      const u = unit.current;
      let changed = false;
      for (const b of room.bodies) {
        const was = shown.current[b.id];
        if (!was || was.face !== b.face || was.at !== b.at) changed = true;
        const rig = rigs.current.get(b.id);
        if (rig) put(rig, b, u);
      }
      if (changed) {
        const next: typeof look = {};
        for (const b of room.bodies) next[b.id] = { face: b.face, at: b.at };
        shown.current = next;
        setLook(next);
      }
    };
    const loop = (now: number) => {
      room.advance(Math.min(0.05, Math.max(0, (now - last) / 1000)));
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [room]);

  const pointed = p.point && p.glow ? p.friends.findIndex((f) => f.id === p.glow) : -1;
  const hand = pointed >= 0 ? l.spots[pointed] : null;
  const lastRow = Math.max(...l.spots.map((s) => s.row));

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      {/* 판이 바뀌면 아침 풍경이 스르르 걷히고 새로운 곳의 밤이 드러난다 */}
      <AnimatePresence initial={false}>
        <motion.div key={p.roundId} className="absolute inset-0" initial={{ zIndex: 0 }} animate={{ zIndex: 0 }} exit={{ opacity: 0, zIndex: 1 }} transition={{ duration: 0.65, zIndex: { duration: 0 } }}>
          <Night l={l} place={p.place} light={p.light} onMoon={p.onMoon} onSky={p.onSky} />
        </motion.div>
      </AnimatePresence>
      {p.friends.map((f, i) => {
        const s = l.spots[i];
        if (!s) return null;
        const b = room.of(f.id);
        const now = look[f.id] ?? { face: b?.face ?? "sleep", at: b?.at ?? "sleep" };
        const active = now.at === "wake" || now.at === "trick";
        const awake = active || now.at === "up" || now.at === "party" || now.at === "yawn";
        const half = s.w / 2 + BED_SIDE - 9;
        // 뒷줄 꽃의 줄기는 화면 가장자리로 휘어 내려간다 (앞줄 숫자와 해가 뜨는 자리를 가로지르지 않게)
        const sway = s.row === lastRow ? 0 : s.x < l.w / 2 ? 9 - s.x : l.w - 9 - s.x;
        return (
          <motion.div
            key={f.id}
            data-friend={f.id}
            data-n={f.n}
            data-at={now.at}
            data-face={now.face}
            className="absolute"
            style={{ left: s.x, top: s.y, zIndex: active ? 30 : 10 + s.row * 4 }}
            initial={{ opacity: 0, y: l.u * 26 }}
            animate={p.leaving ? { opacity: 0, y: l.u * 30 } : { opacity: 1, y: 0 }}
            transition={{ duration: p.leaving ? 0.34 : 0.5, delay: p.leaving ? i * 0.05 : i * 0.09, ease: "easeOut" }}
          >
            <Bed place={p.place} half={half} u={l.u} lit={awake} drop={l.h - s.y} sway={sway} />
            <Friend id={f.id} n={f.n} color={f.color} face={now.face} at={now.at} u={l.u} glow={p.glow === f.id} rigs={rigs.current} />
            <Bed place={p.place} half={half} u={l.u} lit={awake} front drop={0} sway={0} />
          </motion.div>
        );
      })}
      {/* 누르는 자리: 몸이 뛰고 구르는 동안에도 제자리에 있어서 놓치지 않는다 */}
      {p.friends.map((f, i) => {
        const s = l.spots[i];
        return s ? (
          <button
            key={`tap-${f.id}`}
            data-tap={f.n}
            aria-label={`${f.n}`}
            className="absolute block"
            style={{ left: s.cell.x, top: s.cell.y, width: s.cell.w, height: s.cell.h, zIndex: 40, touchAction: "manipulation" }}
            onPointerDown={() => p.onFriend(f.id)}
          />
        ) : null;
      })}
      <AnimatePresence>
        {hand ? <Hand key="hand" x={hand.x} y={hand.y - l.u * 34} size={Math.max(54, l.u * 58)} /> : null}
      </AnimatePresence>
    </div>
  );
}

/** 셈한 몸짓을 요소에 적는다 */
function put(rig: Rig, b: WakeBody, u: number) {
  const body = rig.body;
  if (!body) return;
  const q = b.q;
  body.style.transform = `rotate(${b.lean.toFixed(2)}deg) scale(${(1 + q * 0.55).toFixed(3)},${(1 - q).toFixed(3)})`;
  let low = 0;
  b.parts.forEach((p, i) => {
    const part = rig.parts[i];
    if (!part?.el) return;
    // 눌리거나 늘어나도 발은 땅에 붙어 있게
    const y = p.y + (1 - p.sy) * (FOOT / 2);
    part.el.style.transform = `translate3d(${(p.x * u).toFixed(2)}px,${(y * u).toFixed(2)}px,0) rotate(${p.r.toFixed(2)}deg) scale(${p.sx.toFixed(3)},${p.sy.toFixed(3)})`;
    const k = Math.max(0, p.limb);
    const [legL, legR, armL, armR] = part.limbs;
    if (legL) legL.style.transform = `rotate(${(p.legL + 3).toFixed(1)}deg) scale(${k.toFixed(3)})`;
    if (legR) legR.style.transform = `rotate(${(p.legR - 3).toFixed(1)}deg) scale(${k.toFixed(3)})`;
    if (armL) armL.style.transform = `rotate(${p.armL.toFixed(1)}deg) scale(${k.toFixed(3)})`;
    if (armR) armR.style.transform = `rotate(${(-p.armR).toFixed(1)}deg) scale(${k.toFixed(3)})`;
    if (part.cap) part.cap.style.transform = `translate3d(${(p.capX * u).toFixed(2)}px,${(p.capY * u).toFixed(2)}px,0) rotate(${p.capR.toFixed(1)}deg)`;
    low = Math.min(low, p.y + 15 * Math.min(1, k));
  });
  if (rig.shade) {
    const k = Math.max(0.35, 1 + low / 110);
    rig.shade.style.transform = `scale(${k.toFixed(3)})`;
  }
}

/** 반짝이는 숫자를 가리키는 손 */
function Hand({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <motion.span
      className="pointer-events-none absolute block drop-shadow-lg"
      style={{ left: x - size * 0.36, top: y, width: size, height: size, zIndex: 45 }}
      initial={{ opacity: 0, y: size * 0.4 }}
      animate={{ opacity: 1, y: [size * 0.26, 0, size * 0.26] }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
    >
      <PointUp />
    </motion.span>
  );
}

/* ---------- 침대 ---------- */

interface BedProps {
  place: WakePlace;
  /** 폭의 절반 (단위) */
  half: number;
  u: number;
  /** 주인이 깨어났다: 밤빛에서 아침빛으로 */
  lit: boolean;
  /** 숫자의 발끝을 살짝 덮는 앞자락 */
  front?: boolean;
  /** 땅까지의 거리와, 땅에 닿는 자리가 옆으로 비낀 거리 (px) */
  drop: number;
  sway: number;
}

const Bed = memo(function Bed({ place, half, u, lit, front = false, drop, sway }: BedProps) {
  const h = half + 30;
  const deep = front ? 56 : Math.max(56, drop / u);
  const art = (day: boolean) => BEDS[place](half, day, front, deep, sway / u);
  return (
    <svg
      viewBox={`${-h} -40 ${h * 2} ${deep + 40}`}
      className="wake-sheet"
      style={{ left: -h * u, top: -40 * u, width: h * 2 * u, height: (deep + 40) * u, zIndex: front ? 1 : -1 }}
      aria-hidden
    >
      {art(false)}
      <g style={{ opacity: lit ? 1 : 0, transition: "opacity .5s" }}>{art(true)}</g>
    </svg>
  );
});

/** 겹친 동그라미의 바깥 둘레만 선이 남게 그린다 */
function Puffs({ dots, fill, line, w = LINE }: { dots: (readonly [number, number, number])[]; fill: string; line: string; w?: number }) {
  return (
    <>
      {dots.map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={r + w} fill={line} />
      ))}
      {dots.map(([x, y, r], i) => (
        <circle key={`i${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
    </>
  );
}

/** 폭 half 에 동그라미를 고르게 */
function row(half: number, y: number, r: number, gap: number, odd = 0): [number, number, number][] {
  const n = Math.max(4, Math.round((half * 2) / gap) + 1);
  return Array.from({ length: n }, (_, i) => {
    const s = n > 1 ? i / (n - 1) : 0.5;
    const edge = 1 - Math.abs(s - 0.5) * 2;
    return [-half + s * half * 2, y - edge * 2.5 + ((i + odd) % 2 ? 2.4 : 0), r * (0.78 + 0.22 * Math.min(1, edge * 2.4)) + ((i + odd) % 2 ? 1.6 : 0)];
  });
}

type BedArt = (half: number, day: boolean, front: boolean, deep: number, sway: number) => ReactNode;

const cloud =
  (night: [string, string, string], morning: [string, string, string], extra?: (half: number, day: boolean) => ReactNode): BedArt =>
  (half, day, front) => {
    const [fill, low, line] = day ? morning : night;
    if (!front) return <Puffs dots={row(half * 0.92, 3, 19, 27, 1)} fill={low} line={line} />;
    return (
      <>
        {extra?.(half, day)}
        <Puffs dots={row(half, 15, 17.5, 25)} fill={fill} line={line} />
        <g fill={low}>
          {row(half * 0.86, 27, 7.6, 25).map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y + 1} rx={r * 1.5} ry={r * 0.55} />
          ))}
        </g>
      </>
    );
  };

const BEDS: Record<WakePlace, BedArt> = {
  farm: cloud(["#8792dc", "#6b76c4", "#3d4390"], ["#ffffff", "#d6eafa", "#9cc3e2"]),
  winter: cloud(["#a4b8ea", "#7f95d3", "#465aa0"], ["#ffffff", "#dcebfb", "#a3c2e6"], (half, day) => (
    <g fill={day ? "#c9ecff" : "#8fb0ea"} stroke={day ? "#8fbfe6" : "#465aa0"} strokeWidth={2.4} strokeLinejoin="round">
      {[-0.7, -0.3, 0.12, 0.5, 0.82].map((k, i) => (
        <path key={k} d={`M${half * k - 5} 28 L${half * k} ${44 + (i % 2) * 9} L${half * k + 5} 28 Z`} />
      ))}
    </g>
  )),
  garden: (half, day, front, deep, sway) => {
    const petal = day ? "#ffb3cf" : "#a173c4";
    const back = day ? "#ff8fb8" : "#8059ab";
    const line = day ? INK : "#3a2a66";
    const n = Math.max(5, Math.round(half / 11));
    if (!front) {
      const stem = sway
        ? `M0 20 C0 62 ${sway} 40 ${sway} ${Math.min(deep * 0.5, 150)} V${deep}`
        : `M0 22 C-9 ${deep * 0.4} 10 ${deep * 0.65} 0 ${deep}`;
      // 잎은 줄기가 곧게 내려가는 데에 (자리가 넉넉할 때만)
      const ly = sway ? Math.min(deep * 0.5, 150) + 34 : 78;
      return (
        <>
          <path d={stem} fill="none" stroke={line} strokeWidth={17} />
          <path d={stem} fill="none" stroke={day ? "#6cc75f" : "#3f7a72"} strokeWidth={10.6} />
          {deep > ly + 30 ? (
            <path
              d={sway ? `M${sway} ${ly} C${sway - Math.sign(sway) * 16} ${ly - 24} ${sway - Math.sign(sway) * 40} ${ly - 20} ${sway - Math.sign(sway) * 48} ${ly - 8} C${sway - Math.sign(sway) * 36} ${ly + 10} ${sway - Math.sign(sway) * 14} ${ly + 12} ${sway} ${ly} Z` : "M0 82 C16 56 46 56 58 66 C46 86 18 94 0 82 Z M0 68 C-16 46 -44 48 -54 58 C-42 76 -16 80 0 68 Z"}
              fill={day ? "#84d573" : "#4b8a7e"}
              stroke={line}
              strokeWidth={LINE}
              strokeLinejoin="round"
            />
          ) : null}
          <g fill={back} stroke={line} strokeWidth={LINE}>
            {Array.from({ length: n }, (_, i) => {
              const a = -78 + (156 * i) / (n - 1);
              return <ellipse key={i} rx={14} ry={25} transform={`translate(${(half * 0.86 * Math.sin((a * Math.PI) / 180)).toFixed(1)} 8) rotate(${(a * 0.62).toFixed(1)}) translate(0 -15.5)`} />;
            })}
          </g>
        </>
      );
    }
    return (
      <>
        <path d={`M${-half * 0.98} 4 C${-half * 0.9} 34 ${half * 0.9} 34 ${half * 0.98} 4 C${half * 0.6} 15 ${-half * 0.6} 15 ${-half * 0.98} 4 Z`} fill={petal} stroke={line} strokeWidth={LINE} strokeLinejoin="round" />
        <g fill={petal} stroke={line} strokeWidth={LINE}>
          {Array.from({ length: n }, (_, i) => {
            const x = -half * 0.8 + (half * 1.6 * i) / (n - 1);
            const y = 13 + (1 - (x / half) ** 2) * 9;
            return <ellipse key={i} cx={x} cy={y} rx={half / n + 8} ry={12.5} transform={`rotate(${(x / half) * -24} ${x} ${y})`} />;
          })}
        </g>
      </>
    );
  },
  forest: (half, day, front) => {
    const line = day ? INK : "#2b2350";
    const twig = day ? "#a8713a" : "#54467c";
    const straw = day ? "#e3b26b" : "#8877b4";
    const edge = { fill: "none", strokeLinecap: "round" as const };
    const w = half + 3;
    if (!front)
      return (
        <>
          <g {...edge}>
            <path d={`M${-w - 8} -6 L${-w + 12} 6 M${w + 9} -8 L${w - 12} 6 M${-w + 2} -13 L${-w + 18} 3`} stroke={line} strokeWidth={8} />
            <path d={`M${-w - 8} -6 L${-w + 12} 6 M${w + 9} -8 L${w - 12} 6 M${-w + 2} -13 L${-w + 18} 3`} stroke={straw} strokeWidth={3.4} />
          </g>
          <ellipse cx={0} cy={4} rx={w} ry={13} fill={day ? "#8a5a30" : "#3f3466"} stroke={line} strokeWidth={LINE} />
        </>
      );
    const knots = Math.max(3, Math.round(half / 15));
    return (
      <>
        <path d={`M${-w} 3 C${-w * 0.92} 26 ${-w * 0.5} 39 0 39 C${w * 0.5} 39 ${w * 0.92} 26 ${w} 3 C${w * 0.6} 15 ${-w * 0.6} 15 ${-w} 3 Z`} fill={day ? "#c98f4e" : "#6d5d99"} stroke={line} strokeWidth={LINE} strokeLinejoin="round" />
        <g {...edge} stroke={twig} strokeWidth={3.4}>
          {Array.from({ length: knots * 2 }, (_, i) => {
            const k = -0.84 + (1.68 * i) / (knots * 2 - 1);
            const y = 14 + (1 - k * k) * 5;
            return <path key={i} d={`M${w * k - 7} ${y + (i % 2) * 5} q7 ${i % 2 ? 7 : -1} 14 ${i % 2 ? -1 : 6}`} />;
          })}
        </g>
        <g {...edge} stroke={straw} strokeWidth={3.4}>
          {Array.from({ length: knots }, (_, i) => {
            const k = -0.7 + (1.4 * i) / (knots - 1);
            return <path key={i} d={`M${w * k - 10} ${21 + (1 - k * k) * 4} q10 6 20 ${i % 2 ? -4 : 2}`} />;
          })}
        </g>
        <g {...edge}>
          <path d={`M${-w - 5} 13 L${-w + 13} 9 M${w + 6} 12 L${w - 13} 10`} stroke={line} strokeWidth={8} />
          <path d={`M${-w - 5} 13 L${-w + 13} 9 M${w + 6} 12 L${w - 13} 10`} stroke={straw} strokeWidth={3.4} />
        </g>
      </>
    );
  },
};

/* ---------- 하늘과 땅 ---------- */

interface PlaceSpec {
  /** 밤 · 새벽 · 아침 하늘 */
  sky: [string, string, string];
  /** 먼 언덕 · 가운데 · 가까운 언덕: 밤 · 아침 */
  hills: [string, string, string, string, string, string];
}

const PLACES: Record<WakePlace, PlaceSpec> = {
  farm: {
    sky: [
      "linear-gradient(#171b4a, #2e357f 48%, #55559f 82%)",
      "linear-gradient(#5b57ad, #c07fb4 52%, #ffb98a 84%)",
      "linear-gradient(#63c2ff, #b8e6ff 55%, #fff2cf 86%)",
    ],
    hills: ["#3c4683", "#2f3a72", "#263062", "#c6ecae", "#a9e08d", "#8fd374"],
  },
  garden: {
    sky: [
      "linear-gradient(#1a1846, #3b2f7d 50%, #6b4f9c 84%)",
      "linear-gradient(#6a58b4, #d584b2 52%, #ffc291 84%)",
      "linear-gradient(#7fd0ff, #c9efff 55%, #fff0dc 86%)",
    ],
    hills: ["#3b4a80", "#2f4070", "#26365f", "#bdeab8", "#9adf9b", "#7ccf80"],
  },
  winter: {
    sky: [
      "linear-gradient(#11224f, #23478a 50%, #4c79b4 84%)",
      "linear-gradient(#5a6cc0, #b99ad2 52%, #ffc7b0 84%)",
      "linear-gradient(#7cc9ff, #cdeaff 55%, #fff6ea 86%)",
    ],
    hills: ["#6580bd", "#7f9ad0", "#93addd", "#e6f2fd", "#f5faff", "#ffffff"],
  },
  forest: {
    sky: [
      "linear-gradient(#14234a, #24476f 50%, #3f6c86 84%)",
      "linear-gradient(#5a63b0, #c58fae 52%, #ffc08a 84%)",
      "linear-gradient(#74cdf5, #c6f0ee 55%, #fdf6cf 86%)",
    ],
    hills: ["#2c5268", "#234458", "#1c384b", "#bfe8a4", "#98d583", "#78c06c"],
  },
};

/** 별 자리 (폭과 높이에 대한 비율 · 크기 · 반짝이는 무리) */
const STARS: readonly (readonly [number, number, number, number])[] = [
  [0.06, 0.05, 1, 0],
  [0.2, 0.12, 0.7, 1],
  [0.37, 0.03, 0.9, 2],
  [0.63, 0.08, 0.7, 0],
  [0.8, 0.03, 1, 1],
  [0.94, 0.13, 0.8, 2],
  [0.04, 0.26, 0.8, 2],
  [0.5, 0.2, 1, 1],
  [0.95, 0.31, 0.9, 0],
  [0.12, 0.42, 0.7, 1],
  [0.52, 0.38, 0.8, 0],
  [0.88, 0.47, 0.7, 2],
  [0.03, 0.56, 0.9, 0],
  [0.45, 0.55, 0.7, 2],
  [0.96, 0.62, 0.9, 1],
  [0.2, 0.66, 0.7, 2],
  [0.76, 0.7, 0.8, 0],
];

/** 네 갈래로 반짝이는 별 */
const TWINKLE = "M0 -9 C1.2 -2.6 2.6 -1.2 9 0 C2.6 1.2 1.2 2.6 0 9 C-1.2 2.6 -2.6 1.2 -9 0 C-2.6 -1.2 -1.2 -2.6 0 -9 Z";

/** 이 칸의 위(단추 줄 뒤)까지 하늘이 이어지는 높이 */
const UP = 130;

/** 동트기 전의 보랏빛. 노을빛이 밤빛과 바로 섞이면 흙빛이 되어서 사이에 한 번 거친다 */
const BEFORE_DAWN = "linear-gradient(#2f3a80, #5c60ab 46%, #a486c1 78%, #dba3b8)";
const fadeIn = (light: number, from: number, to: number) => Math.max(0, Math.min(1, (light - from) / (to - from)));

/** 밤에서 아침으로: 한 친구가 일어날 때마다 하늘이 한 겹씩 밝아지고, 모두 일어나면 병아리 위로 해가 뜬다 */
const Night = memo(function Night({
  l,
  place,
  light,
  onMoon,
  onSky,
}: {
  l: WakeLayout;
  place: WakePlace;
  light: number;
  onMoon: () => void;
  onSky: (x: number, y: number) => void;
}) {
  const { sky, hills } = PLACES[place];
  const { w, h, ground } = l;
  const day = light >= 1;
  const { x, r } = l.sky;
  // 해는 언덕 뒤에서 조금씩 고개를 내밀다가 다 깨어나면 쑥 올라온다
  const sunY = day ? l.sky.sun : ground - (h - ground) * 0.3 + r * (light ? 1.12 - light : 1.8);
  const moonR = r * 0.56;
  const starK = Math.max(0.8, Math.min(1.5, Math.min(w, h) / 420));
  return (
    <div
      className="absolute inset-0"
      onPointerDown={(e) => onSky(e.clientX, e.clientY)}
      data-light={light.toFixed(2)}
    >
      <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP }}>
        <div className="absolute inset-0" style={{ background: sky[0] }} />
        <div className="wake-fade absolute inset-0" style={{ background: BEFORE_DAWN, opacity: fadeIn(light, 0, 0.45) }} />
        <div className="wake-fade absolute inset-0" style={{ background: sky[1], opacity: fadeIn(light, 0.34, 0.66) }} />
        <div className="wake-fade absolute inset-0" style={{ background: sky[2], opacity: day ? 1 : 0 }} />
        <div className="wake-fade absolute inset-0" style={{ opacity: Math.max(0, 1 - light * 1.05) }}>
          {[0, 1, 2].map((g) => (
            <svg key={g} className="wake-star absolute inset-0 h-full w-full" style={{ animationDelay: `${g * 0.9}s` }} aria-hidden>
              {STARS.filter((s) => s[3] === g).map(([sx, sy, k]) => (
                <path key={sx} d={TWINKLE} fill="#fff6c9" transform={`translate(${sx * w} ${UP * 0.5 + sy * (h + UP * 0.5)}) scale(${k * starK})`} />
              ))}
            </svg>
          ))}
        </div>
        <div
          className="wake-fade absolute"
          data-moon
          style={{ left: x - moonR, top: UP + l.sky.moon - moonR, width: moonR * 2, height: moonR * 2, opacity: light > 0.6 ? 0 : 1, transform: `translateY(${light * r * 1.5}px)` }}
          onPointerDown={(e) => {
            e.stopPropagation();
            onMoon();
          }}
        >
          <Moon />
        </div>
        <div className="wake-sun pointer-events-none absolute" style={{ left: x - r * 1.6, top: UP - r * 1.6, width: r * 3.2, height: r * 3.2, transform: `translateY(${sunY.toFixed(1)}px)` }}>
          <Sun awake={day} />
        </div>
      </div>
      <Ground l={l} place={place} hills={hills} light={light} />
      {place === "winter" ? <Snowfall w={w} h={h} /> : null}
      {place === "garden" ? <Fireflies w={w} h={h} on={!day} /> : null}
    </div>
  );
});

function Moon() {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden>
      <circle cx={50} cy={50} r={62} fill="#fff3b0" opacity={0.13} />
      <path d="M62 8 C36 8 16 27 16 51 C16 76 37 94 61 93 C72 92 81 88 88 80 C66 82 48 68 48 47 C48 29 56 16 70 10 C67 8 64 8 62 8 Z" fill="#ffe98f" stroke={INK} strokeWidth={LINE * 1.2} strokeLinejoin="round" />
      <path d="M26 50 q4.4 4 8.8 0" fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
      <ellipse cx={34} cy={62} rx={4.6} ry={3} fill={BLUSH} opacity={0.7} />
      <path d="M36 68 q4 3.4 8 1" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

function Sun({ awake }: { awake: boolean }) {
  return (
    <svg viewBox="-80 -80 160 160" className="block h-full w-full overflow-visible" aria-hidden>
      <circle r={78} fill="#ffe680" opacity={0.28} />
      <circle r={64} fill="#ffe680" opacity={0.35} />
      <circle r={48} fill="#ffcf40" stroke={INK} strokeWidth={LINE * 1.1} />
      <path d="M-34 -18 C-28 -30 -16 -37 -4 -38" fill="none" stroke="#fff3bd" strokeWidth={6} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 26} cy={6} rx={6.4} ry={4.4} fill={BLUSH} opacity={0.85} />
          <path d={awake ? `M${s * 15 - 5.6} -6 Q${s * 15} -14 ${s * 15 + 5.6} -6` : `M${s * 15 - 5.6} -10 Q${s * 15} -5 ${s * 15 + 5.6} -10`} fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />
        </g>
      ))}
      <path d="M-9 4 Q0 19 9 4 Z" fill={MOUTH} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={0} cy={10.4} rx={4.2} ry={2.4} fill={TONGUE} />
    </svg>
  );
}

const Ground = memo(function Ground({ l, place, hills, light }: { l: WakeLayout; place: WakePlace; hills: PlaceSpec["hills"]; light: number }) {
  const { w, h } = l;
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} aria-hidden>
        <Land l={l} place={place} colors={hills.slice(0, 3)} day={false} />
      </svg>
      <svg className="wake-fade pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} style={{ opacity: light >= 1 ? 1 : light * 0.62 }} aria-hidden>
        <Land l={l} place={place} colors={hills.slice(3)} day />
      </svg>
    </>
  );
});

/** 언덕 세 겹과 그 위의 것들. 밤과 아침을 한 장씩 그려 두고 겹쳐서 밝힌다 */
const Land = memo(function Land({ l, place, colors: [a, b, c], day }: { l: WakeLayout; place: WakePlace; colors: string[]; day: boolean }) {
  const { w, h, ground: g, wide } = l;
  const s = Math.min(l.chick.s, 150) / 100;
  const deep = h - g;
  const far = g - deep * 0.34;
  const line = day ? INK : "#1f2450";
  const edge = { stroke: line, strokeWidth: LINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const soft = { ...edge, strokeWidth: 2.6 };
  const wood = day ? "#b98350" : "#4b3d68";
  const at = (x: number, y: number, k: number, art: ReactNode) => <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * s).toFixed(3)})`}>{art}</g>;
  const barn = (
    <>
      <path d="M-34 0 V-34 L0 -62 L34 -34 V0 Z" fill={day ? "#f0685e" : "#5b4a86"} {...edge} />
      <path d="M-42 -30 L0 -66 L42 -30" fill="none" {...edge} strokeWidth={13} />
      <path d="M-42 -30 L0 -66 L42 -30" fill="none" {...edge} stroke={day ? "#c9423a" : "#443872"} strokeWidth={7} />
      <path d="M-12 0 V-24 H12 V0 Z" fill={day ? "#fff4e3" : "#8b78b8"} {...soft} />
      <circle cx={0} cy={-41} r={6} fill={day ? "#fff4e3" : "#ffe28a"} {...soft} />
    </>
  );
  const tree = (
    <>
      <path d="M-5 0 L-4 -26 H4 L5 0 Z" fill={wood} {...soft} />
      <path d="M-26 -24 C-36 -40 -24 -56 -12 -54 C-8 -70 14 -70 16 -54 C30 -54 36 -36 24 -24 C14 -16 -16 -16 -26 -24 Z" fill={day ? "#6cc460" : "#2c4a6b"} {...soft} />
    </>
  );
  const fir = (snow: boolean) => (
    <>
      <path d="M-5 0 V-14 H5 V0 Z" fill={wood} {...soft} />
      <path d="M0 -76 L-18 -50 H-10 L-26 -30 H-16 L-30 -12 H30 L16 -30 H26 L10 -50 H18 Z" fill={snow ? (day ? "#7dbf9f" : "#3f6f8f") : day ? "#5fb26c" : "#1f4358"} {...soft} />
      {snow ? <path d="M0 -76 L-10 -61 C-5 -56 -3 -64 1 -59 C4 -55 7 -61 10 -61 Z" fill={day ? "#fff" : "#c4d6f4"} /> : null}
    </>
  );
  const igloo = (
    <>
      <path d="M-44 0 C-44 -30 -26 -48 0 -48 C26 -48 44 -30 44 0 Z" fill={day ? "#eaf5ff" : "#a9bfe8"} {...edge} />
      <path d="M-38 -18 H38 M-26 -33 H26 M-14 -48 V-33 M12 -47 V-33 M-26 -33 V-18 M2 -33 V-18 M28 -30 V-18 M-34 -18 V0 M22 -18 V0" stroke={day ? "#b5d0ea" : "#7e98cc"} strokeWidth={2.6} fill="none" />
      <path d="M-15 0 V-10 C-15 -30 15 -30 15 -10 V0 Z" fill={day ? "#7fa3cf" : "#ffd98a"} {...edge} />
    </>
  );
  const fence = (n: number) => (
    <g fill={day ? "#fffaf0" : "#8f97cc"} {...edge} strokeWidth={2.4}>
      <path d={`M-6 -13 H${n * 15 - 3} V-8 H-6 Z`} />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${i * 15 - 4} 2 V-19 L${i * 15} -24 L${i * 15 + 4} -19 V2 Z`} />
      ))}
    </g>
  );
  const bloom = (color: string) => (
    <>
      <path d="M0 0 V-16" stroke={day ? "#4fa84a" : "#2a5560"} strokeWidth={3.6} strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((r) => (
        <circle key={r} cx={6 * Math.sin((r * Math.PI) / 180)} cy={-20 - 6 * Math.cos((r * Math.PI) / 180)} r={4.6} fill={day ? color : mix(color, NIGHT, 0.5)} stroke={line} strokeWidth={1.6} />
      ))}
      <circle cx={0} cy={-20} r={3.8} fill={day ? "#ffe066" : "#b9a05c"} stroke={line} strokeWidth={1.4} />
    </>
  );
  const cap = (color: string) => (
    <>
      <path d="M-5 0 C-6 -8 -5 -12 -4 -14 H4 C5 -12 6 -8 5 0 Z" fill={day ? "#fff6e6" : "#9a93c4"} {...soft} />
      <path d="M-15 -12 C-15 -30 15 -30 15 -12 C8 -9 -8 -9 -15 -12 Z" fill={day ? color : mix(color, NIGHT, 0.5)} {...soft} />
      <g fill={day ? "#fff" : "#b8b2dd"}>
        <circle cx={-6} cy={-18} r={2.4} />
        <circle cx={4} cy={-21} r={2.8} />
        <circle cx={9} cy={-15} r={1.9} />
      </g>
    </>
  );
  return (
    <>
      <path d={`M0 ${far + 8} C${w * 0.2} ${far - deep * 0.22} ${w * 0.38} ${far + deep * 0.12} ${w * 0.6} ${far} S${w * 0.9} ${far - deep * 0.2} ${w} ${far + 4} V${h + 6} H0 Z`} fill={a} />
      {place === "farm" ? (
        <>
          {at(w * (wide ? 0.62 : 0.6), far + deep * 0.1, 0.62, barn)}
          {at(w * (wide ? 0.94 : 0.93), far + deep * 0.04, 0.7, tree)}
          {wide ? at(w * 0.4, far + deep * 0.12, 0.62, tree) : null}
        </>
      ) : null}
      {place === "winter" ? (
        <>
          {at(w * (wide ? 0.66 : 0.64), far + deep * 0.14, 0.66, igloo)}
          {at(w * 0.94, far + deep * 0.1, 0.74, fir(true))}
          {at(w * (wide ? 0.42 : 0.45), far + deep * 0.12, 0.5, fir(true))}
        </>
      ) : null}
      {place === "garden" ? at(w * 0.95, far + deep * 0.1, 0.72, tree) : null}
      {place === "forest" ? (
        <>
          {at(w * 0.42, far + deep * 0.12, 0.5, fir(false))}
          {at(w * 0.52, far + deep * 0.12, 0.72, fir(false))}
          {at(w * 0.64, far + deep * 0.1, 0.56, fir(false))}
        </>
      ) : null}
      <path d={`M0 ${g - deep * 0.1} C${w * 0.24} ${g - deep * 0.3} ${w * 0.46} ${g + deep * 0.16} ${w * 0.68} ${g + deep * 0.05} S${w * 0.9} ${g - deep * 0.12} ${w} ${g} V${h + 6} H0 Z`} fill={b} />
      {place === "garden" ? at(w * (wide ? 0.5 : 0.52), g + deep * 0.1, 0.8, fence(wide ? 9 : 7)) : null}
      {place === "forest" ? <Boughs l={l} day={day} line={line} /> : null}
      <path d={`M0 ${g + deep * 0.36} C${w * 0.2} ${g + deep * 0.06} ${w * 0.4} ${g + deep * 0.34} ${w * 0.62} ${g + deep * 0.52} S${w * 0.88} ${g + deep * 0.4} ${w} ${g + deep * 0.5} V${h + 6} H0 Z`} fill={c} />
      {place === "garden" ? (
        <>
          {at(w * 0.62, g + deep * 0.8, 0.9, bloom("#ff8fab"))}
          {at(w * 0.76, g + deep * 0.74, 0.76, bloom("#ffd166"))}
          {at(w * 0.92, g + deep * 0.86, 0.96, bloom("#c4a5ff"))}
          {at(w * 0.04, g + deep * 0.7, 0.7, bloom("#ffd166"))}
        </>
      ) : null}
      {place === "forest" ? (
        <>
          {at(w * 0.05, g + deep * 0.66, 0.8, cap("#ff8b6b"))}
          {at(w * 0.88, g + deep * 0.88, 1, cap("#ff6b81"))}
        </>
      ) : null}
    </>
  );
});

/** 숲: 화면 오른쪽 끝에 선 큰 나무에서 줄마다 가지가 하나씩 뻗고, 그 위에 둥지들이 앉아 있다 */
function Boughs({ l, day, line }: { l: WakeLayout; day: boolean; line: string }) {
  const { w, h, u } = l;
  const bark = day ? "#a9743f" : "#4d4070";
  const dark = day ? "#8a5a2d" : "#3c3160";
  const leaf = day ? ["#7fd069", "#5fb856"] : ["#36637a", "#2b5168"];
  const rows = [...new Set(l.spots.map((s) => s.row))].map((r) => l.spots.filter((s) => s.row === r));
  const T = Math.max(12, 17 * u);
  const sprig = (x: number, y: number, k: number, flip: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${k * u * flip} ${k * u})`} stroke={line} strokeWidth={LINE / (k * u) / 1.1} strokeLinejoin="round">
      <path d="M0 0 C6 -16 22 -20 34 -14 C30 0 14 6 0 0 Z" fill={leaf[0]} />
      <path d="M0 0 C14 -4 26 4 30 16 C16 20 4 12 0 0 Z" fill={leaf[1]} />
    </g>
  );
  return (
    <g>
      {rows.map((row, i) => {
        const tip = Math.min(...row.map((s) => s.x - (s.w / 2 + 34) * u));
        const y = row.reduce((sum, s) => sum + s.y, 0) / row.length + 40 * u;
        const thick = Math.max(9, 12 * u);
        const mid = (tip + w) / 2;
        return (
          <g key={i}>
            <path
              d={`M${w + 10} ${y + 6 * u} C${mid + (w - tip) * 0.2} ${y + 16 * u} ${mid - (w - tip) * 0.1} ${y + 4 * u} ${tip} ${y - 5 * u} L${tip} ${y - 1 * u} C${mid - (w - tip) * 0.1} ${y + 4 * u + thick} ${mid + (w - tip) * 0.2} ${y + 20 * u + thick} ${w + 10} ${y + 22 * u + thick} Z`}
              fill={bark}
              stroke={line}
              strokeWidth={LINE}
              strokeLinejoin="round"
            />
            {sprig(tip + 8 * u, y - 1 * u, 0.86, -1, "a")}
            {sprig(tip + 26 * u, y + 8 * u, 0.6, -1, "b")}
            {row.map((s, k) => sprig(s.x + (s.w / 2 + 22) * u, y + 14 * u, 0.62, k % 2 ? -1 : 1, `s${k}`))}
          </g>
        );
      })}
      <path d={`M${w - T * 0.7} ${-UP} C${w - T * 1.1} ${h * 0.3} ${w - T * 0.6} ${h * 0.6} ${w - T * 1.5} ${h} H${w + 20} V${-UP} Z`} fill={bark} stroke={line} strokeWidth={LINE} />
      <path d={`M${w - T * 0.35} ${h * 0.12} v${26 * u} M${w - T * 0.5} ${h * 0.44} v${34 * u} M${w - T * 0.3} ${h * 0.72} v${22 * u}`} stroke={dark} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** 눈 무늬 한 칸의 높이 (이만큼 내려오면 처음으로 돌아가도 이어져 보인다) */
const SNOW_TILE = 260;

/** 하늘하늘 내리는 눈: 무늬를 그린 판을 통째로 내린다 */
function Snowfall({ w, h }: { w: number; h: number }) {
  const cols = Math.ceil(w / 180);
  const rows = Math.ceil((h + UP) / SNOW_TILE) + 1;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP }}>
      <svg className="wake-snow absolute left-0" width={w} height={rows * SNOW_TILE} style={{ top: -SNOW_TILE }} aria-hidden>
        <g fill="#fff">
          {Array.from({ length: cols * 7 }, (_, i) => {
            const x = ((i * 0.618) % 1) * w;
            const y = ((i * 0.381 + (i % 3) * 0.21) % 1) * SNOW_TILE;
            const r = 2.2 + (i % 4) * 0.9;
            return Array.from({ length: rows }, (_, k) => <circle key={`${i}-${k}`} cx={x} cy={y + k * SNOW_TILE} r={r} opacity={0.55 + (i % 3) * 0.16} />);
          })}
        </g>
      </svg>
    </div>
  );
}

function Fireflies({ w, h, on }: { w: number; h: number; on: boolean }) {
  return (
    <div className="wake-fade pointer-events-none absolute inset-0" style={{ opacity: on ? 1 : 0 }}>
      {[
        [0.12, 0.3],
        [0.5, 0.46],
        [0.88, 0.22],
        [0.3, 0.68],
        [0.82, 0.66],
      ].map(([x, y], i) => (
        <span key={i} className="wake-fly" style={{ left: x * w, top: y * h, animationDelay: `${-i * 1.7}s, ${-i * 0.7}s` }} />
      ))}
    </div>
  );
}

/* ---------- 병아리가 부르는 소리 ---------- */

/** 병아리 부리에서 퍼져 나가는 소리 (부를 때마다 key 를 바꿔 새로 그린다) */
export function CallWaves({ size, up }: { size: number; up: boolean }) {
  return (
    <svg
      viewBox="0 0 60 60"
      className="pointer-events-none absolute overflow-visible"
      style={{ width: size, height: size, left: "62%", top: up ? "-6%" : "2%" }}
      aria-hidden
    >
      <g transform="rotate(-38 0 60)" fill="none" stroke="#ffe98f" strokeWidth={5.4} strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} className="wake-wave" style={{ animationDelay: `${i * 0.11}s` }} d={`M${14 + i * 13} ${48 - i * 5} q7 12 0 24`} />
        ))}
      </g>
    </svg>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘: 달밤에 구름 위에서 새근새근 자는 숫자 2 */
export function WakeIcon({ mood = "idle" }: ArtProps) {
  const awake = mood === "happy" || mood === "cheer";
  const s = DIGITS[2];
  const [x, y, k, gap] = s.face;
  return (
    <Svg>
      <g transform="translate(2 3) scale(.34)">
        <path d="M62 8 C36 8 16 27 16 51 C16 76 37 94 61 93 C72 92 81 88 88 80 C66 82 48 68 48 47 C48 29 56 16 70 10 C67 8 64 8 62 8 Z" fill="#ffe98f" stroke={INK} strokeWidth={LINE * 2.4} strokeLinejoin="round" />
      </g>
      <Puffs dots={[[24, 82, 12], [42, 78, 14], [62, 78, 14], [80, 82, 12]]} fill="#dbe9fb" line={INK} w={LINE} />
      <g transform="translate(31 17) scale(.6)">
        <Ink lines={s.lines} color="#ffcb3d" />
        <Gloss lines={s.shine} color="#ffcb3d" />
        <g transform={`translate(${x} ${y}) scale(${k * 1.12})`}>
          {[-1, 1].map((side) => (
            <ellipse key={side} cx={side * (gap + 6.6)} cy={6.6} rx={4.1} ry={2.8} fill={BLUSH} opacity={0.8} />
          ))}
          <Eyes face={awake ? "glad" : "sleep"} gap={gap} blink={{}} />
          <Lips face={awake ? "glad" : "sleep"} bill={false} />
        </g>
      </g>
      <Puffs dots={[[18, 90, 9], [34, 90, 11], [52, 91, 11], [70, 90, 11], [85, 90, 9]]} fill="#ffffff" line={INK} w={LINE} />
      <g fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
        <path d="M74 26 H86 L75 38 H88" fill="none" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
        <path d="M74 26 H86 L75 38 H88" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <path d="M86 8 H94 L87 16 H95" fill="none" stroke={INK} strokeWidth={6.6} strokeLinecap="round" />
        <path d="M86 8 H94 L87 16 H95" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" />
      </g>
    </Svg>
  );
}
