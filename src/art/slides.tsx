import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { reducedMotion } from "../fx/bus";
import { TRACK, numeralShape, type Pt, type SlideLayout, type SlidePark, type SlideSpot } from "../lib/slides";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import { Face } from "./Face";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";

/*
 * 숫자 미끄럼틀의 그림.
 * 자리와 움직임은 lib/slides 가 한 순간씩 셈하고, 여기서는 그 값을 친구의 transform 과 물(canvas)에 바로 적는다.
 * 물 · 거품 · 공은 canvas 하나에 그린다. 막 빠진 친구는 그 뒤에 있어서 물에 잠겨 보이고, 튜브를 타면 앞으로 나온다.
 * 겹치는 차례(뒤에서 앞으로): 물 뒤편 6 · 미끄럼틀 12 · 구름 16 · 물기둥 24 · 오리 28 · 친구 30 · 물 앞면 34 · 튜브를 탄 친구 36 · 글씨 50
 */

/** 미끄럼틀을 타는 친구들 (data 의 SLIDE_FRIENDS 와 같은 차례) */
const SPECS: CritterSpec[] = [A.RABBIT, A.BEAR, A.DOG, FR.PENGUIN, FR.FROG, A.PANDA, A.PIG, A.KOALA, A.CAT, A.MONKEY];

/**
 * 미끄럼틀 색 (테두리 · 바닥 · 옆면). 숫자마다 정해진 색을 쓰지 않는다:
 * 색을 보고 맞히면 숫자의 모양을 보지 않아도 되기 때문이다. 판마다 섞는다
 */
export const SLIDE_COLORS = [
  { rail: "#ff6b6b", floor: "#ffb0ac", side: "#c94a4f" },
  { rail: "#ff9f43", floor: "#ffd09c", side: "#cc7527" },
  { rail: "#3fc475", floor: "#a3e6bd", side: "#2b9355" },
  { rail: "#4aa3ff", floor: "#a9d4ff", side: "#2f78c6" },
  { rail: "#a07bf5", floor: "#d2c0fb", side: "#7653c9" },
  { rail: "#ff7eb6", floor: "#ffc0db", side: "#cf5089" },
] as const;

const ASLEEP = { rail: "#b9c3cf", floor: "#dde3ea", side: "#98a4b2" };

export type SlideTheme = "water" | "foam" | "balls";
export const SLIDE_THEMES: readonly SlideTheme[] = ["water", "foam", "balls"];

interface ThemeArt {
  back: string;
  rim: string;
  /** 앞면 물빛 · 물마루 */
  front: string;
  crest: string;
  bits: string[];
  /** 미끄러진 자리에 나는 물길 */
  trail: string;
}

const THEME: Record<SlideTheme, ThemeArt> = {
  water: {
    back: "#a5e0ff",
    rim: "#5cb8ee",
    front: "rgba(66,170,242,.52)",
    crest: "rgba(255,255,255,.85)",
    bits: ["#d9f2ff", "#7cc9f7", "#4fb0ef"],
    trail: "#e3f6ff",
  },
  foam: {
    back: "#e9dfff",
    rim: "#c3adf6",
    front: "rgba(180,155,246,.55)",
    crest: "rgba(255,255,255,.95)",
    bits: ["#ffffff", "#f4ecff", "#ffe1f1"],
    trail: "#ffffff",
  },
  balls: {
    back: "#ffd9a8",
    rim: "#f2a85a",
    front: "#ffbf7a",
    crest: "rgba(255,255,255,0)",
    bits: ["#ff7b7b", "#ffcf4d", "#57cf8b", "#5aaeff", "#b18cf7"],
    trail: "#fff2c2",
  },
};

export interface SlideFriend {
  id: string;
  /** SLIDE_FRIENDS 의 번호 */
  who: number;
  /** 타고 내려온 숫자 (튜브에 적힌다) */
  badge: number | null;
}

/** 누른 숫자 위에 잠깐 떠오르는 이름 */
export interface SlideWord {
  id: number;
  text: string;
  x: number;
  y: number;
}

interface SceneProps {
  park: SlidePark;
  layout: SlideLayout;
  /** 미끄럼틀이 바뀌면 새로 그린다 */
  yard: number;
  nums: number[];
  colors: number[];
  theme: SlideTheme;
  /** 빛나는 미끄럼틀 */
  glow: number | null;
  /** 이번에 눌러 본 다른 숫자 (흐려진다) */
  asleep: number[];
  /** 미끄럼틀 하나를 흔들거나(shake) 통통 튀긴다(cheer) */
  kick: { id: number; slide: number; kind: "shake" | "cheer" } | null;
  leaving: boolean;
  friends: SlideFriend[];
  ducks: string[];
  moods: Record<string, Mood>;
  words: SlideWord[];
  onSlide: (i: number) => void;
  onFriend: (id: string) => void;
  onWater: (x: number) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 물 위로 물방울이 튀는 만큼 canvas 를 높인다 (친구 크기에 대한 비율) */
const SPRAY = 2.6;

export function SlideScene(p: SceneProps) {
  const { park, layout: l } = p;
  const els = useRef(new Map<string, HTMLDivElement>());
  const trails = useRef<(SVGPathElement | null)[][]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const jet = useRef<HTMLDivElement>(null);
  const theme = useRef(p.theme);
  theme.current = p.theme;
  // 숫자 그림은 좀처럼 다시 그리지 않으므로, 누르는 일은 늘 지금의 함수로 넘긴다
  const onSlide = useRef(p.onSlide);
  onSlide.current = p.onSlide;
  const press = useCallback((i: number) => onSlide.current(i), []);

  useLayoutEffect(() => {
    park.lull = p.theme === "balls" ? 0 : 1;
  }, [park, p.theme]);

  useLayoutEffect(() => {
    park.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    let frame = 0;
    const shown = new Map<SVGPathElement, number>();
    const draw = () => {
      const l = park.layout;
      if (!l) return;
      const breath = park.still ? 0 : Math.sin(park.clock * 3.1) * 0.018;
      for (const r of park.riders) {
        const el = els.current.get(r.id);
        if (!el) continue;
        const size = r.kind === "duck" ? l.s * 0.62 : l.s;
        const q = clamp(r.q, -0.28, 0.28) - (r.at === "wait" ? breath : 0);
        el.style.transform = `translate3d(${(r.x - size / 2).toFixed(2)}px,${(r.y - size / 2).toFixed(2)}px,0) rotate(${r.r.toFixed(3)}rad) scale(${(r.k * (1 + q * 0.7)).toFixed(3)},${(r.k * (1 - q)).toFixed(3)})`;
      }
      park.trail.forEach((t, i) => {
        const lanes = l.slides[i]?.shape.lanes;
        if (!lanes) return;
        const total = lanes.reduce((sum, x) => sum + x.len, 0);
        let gone = t.n * total;
        lanes.forEach((la, k) => {
          const el = trails.current[i]?.[k];
          if (!el) return;
          const on = clamp(gone, 0, la.len);
          gone -= la.len;
          const mark = on + t.on * 100;
          if (shown.get(el) === mark) return;
          shown.set(el, mark);
          el.style.strokeDashoffset = ((la.len - on) * 100).toFixed(1);
          el.style.opacity = on > 0 ? t.on.toFixed(2) : "0";
        });
      });
      const j = jet.current;
      if (j) {
        if (park.jet) {
          j.style.opacity = "1";
          j.style.transform = `translate3d(${(park.jet.x - l.s * 0.3).toFixed(1)}px,${(l.water - park.jet.h).toFixed(1)}px,0)`;
        } else if (j.style.opacity !== "0") j.style.opacity = "0";
      }
      // 잔잔할 때는 물을 세 번에 한 번만 다시 그린다
      if (canvas.current && (frame++ % 3 === 0 || !park.calm())) paint(canvas.current, park, l, theme.current);
    };
    const loop = (now: number) => {
      park.advance(Math.max(0, (now - last) / 1000));
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [park]);

  const t = THEME[p.theme];
  const top = l.water - l.s * SPRAY;
  const bind = (id: string) => (el: HTMLDivElement | null) => {
    if (el) els.current.set(id, el);
    else els.current.delete(id);
  };

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      {/* 물 뒤편 */}
      <div
        className="absolute inset-x-0 bottom-0"
        data-water
        onPointerDown={(e) => p.onWater(e.clientX - e.currentTarget.getBoundingClientRect().left)}
        style={{
          top: l.water - l.s * 0.1,
          zIndex: 6,
          background: t.back,
          borderTop: `${Math.max(3, l.s * 0.07)}px solid ${t.rim}`,
          borderRadius: "50% 50% 0 0 / 10px 10px 0 0",
        }}
      />

      {l.slides.map((sp, i) => (
        <NumeralSlide
          key={`${p.yard}-${i}`}
          i={i}
          n={p.nums[i]}
          sp={sp}
          u={l.u}
          color={p.colors[i]}
          trail={t.trail}
          glow={p.glow === i}
          asleep={p.asleep.includes(i)}
          kick={p.kick?.slide === i ? p.kick : null}
          leaving={p.leaving}
          bind={(k, el) => ((trails.current[i] ??= [])[k] = el)}
          onPress={press}
        />
      ))}

      <Perch l={l} />

      {/* 도로 올려 보내는 물기둥: 물 아래쪽은 가려진다 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: l.water, zIndex: 24 }}>
        <div
          ref={jet}
          className="absolute left-0 top-0"
          style={{
            width: l.s * 0.6,
            height: l.h,
            opacity: 0,
            borderRadius: l.s * 0.3,
            background: `linear-gradient(90deg,${t.bits[1]},${t.bits[0]} 45%,${t.bits[1]})`,
          }}
        />
      </div>

      {p.ducks.map((id) => (
        <div
          key={id}
          ref={bind(id)}
          className="pointer-events-none absolute left-0 top-0"
          style={{ width: l.s * 0.62, height: l.s * 0.62, zIndex: 28, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          <RubberDuck />
        </div>
      ))}
      {p.friends.map((f) => (
        <div
          key={f.id}
          ref={bind(f.id)}
          data-friend={f.id}
          onPointerDown={() => p.onFriend(f.id)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{ width: l.s, height: l.s, zIndex: f.badge === null ? 30 : 36, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          <Friend who={f.who} mood={p.moods[f.id] ?? "idle"} badge={f.badge} color={p.colors[p.nums.indexOf(f.badge ?? -1)] ?? 0} />
        </div>
      ))}

      <canvas
        ref={canvas}
        className="pointer-events-none absolute left-0"
        style={{ top, width: l.w, height: l.h - top, zIndex: 34 }}
      />

      <AnimatePresence>
        {p.words.map((w) => (
          <Word key={w.id} w={w} l={l} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 숫자 미끄럼틀 ---------- */

const path = (ps: Pt[]) => `M${ps.map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join("L")}`;

/** 숫자 모양의 선을 굵기 w 로 */
function Strokes({ n, w, color, dy = 0 }: { n: number; w: number; color: string; dy?: number }) {
  return (
    <path
      d={numeralShape(n).lines.map(path).join("")}
      transform={dy ? `translate(0 ${dy})` : undefined}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

const T = TRACK * 100;
/** 외곽선 두께 (숫자 높이 100 에 대해) */
const EDGE = 2.4;

/** 숫자 그림 하나 (미끄럼틀 · 놀이 카드 그림이 같이 쓴다) */
export function NumeralArt({ n, c }: { n: number; c: { rail: string; floor: string; side: string } }) {
  return (
    <>
      <Strokes n={n} w={T + EDGE * 2} color={INK} dy={6} />
      <Strokes n={n} w={T} color={c.side} dy={6} />
      <Strokes n={n} w={T + EDGE * 2} color={INK} />
      <Strokes n={n} w={T} color={c.rail} />
      <Strokes n={n} w={T * 0.58} color={c.floor} />
    </>
  );
}

interface NumeralProps {
  i: number;
  n: number;
  sp: SlideSpot;
  u: number;
  color: number;
  trail: string;
  glow: boolean;
  asleep: boolean;
  kick: { id: number; kind: "shake" | "cheer" } | null;
  leaving: boolean;
  bind: (lane: number, el: SVGPathElement | null) => void;
  onPress: (i: number) => void;
}

const NumeralSlide = memo(NumeralSlideArt, (a, b) =>
  (["i", "n", "sp", "u", "color", "trail", "glow", "asleep", "leaving"] as const).every((k) => a[k] === b[k]) && a.kick?.id === b.kick?.id,
);

function NumeralSlideArt({ i, n, sp, u, color, trail, glow, asleep, kick, leaving, bind, onPress }: NumeralProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!kick) return;
    box.current?.animate?.(
      kick.kind === "shake"
        ? [{ transform: "none" }, { transform: "translateX(-5px) rotate(-3deg)" }, { transform: "translateX(5px) rotate(3deg)" }, { transform: "none" }]
        : [
            { transform: "none" },
            { transform: "translateY(-9%) scale(1.09)" },
            { transform: "translateY(0) scale(1.03,.95)" },
            { transform: "translateY(-5%) scale(1.05)" },
            { transform: "none" },
          ],
      { duration: kick.kind === "shake" ? 260 : 720, easing: "ease-out" },
    );
  }, [kick?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // 그림 칸: 가운데 선 둘레로 굵기의 절반 + 외곽선 + 옆면
  const pad = T / 2 + EDGE + 1;
  const vw = sp.shape.w * 100 + pad * 2;
  const vh = 100 + pad * 2 + 6;
  const k = u / 100;
  const c = asleep ? ASLEEP : (SLIDE_COLORS[color] ?? SLIDE_COLORS[0]);
  const art = {
    position: "absolute" as const,
    left: sp.x - sp.cell.x - pad * k,
    top: sp.y - sp.cell.y - pad * k,
    width: vw * k,
    height: vh * k,
    overflow: "visible" as const,
  };
  const vb = `${-pad} ${-pad} ${vw} ${vh}`;
  return (
    <motion.button
      type="button"
      initial={{ scale: 0.2, opacity: 0, y: -30 }}
      animate={leaving ? { scale: 0.2, opacity: 0, y: 0 } : { scale: 1, opacity: 1, y: 0 }}
      transition={leaving ? { duration: 0.2, delay: i * 0.04 } : { type: "spring", stiffness: 330, damping: 17, delay: 0.05 + i * 0.09 }}
      onPointerDown={() => onPress(i)}
      aria-label={`${n}번 미끄럼틀`}
      data-slide={i}
      data-n={n}
      data-asleep={asleep}
      data-glow={glow}
      className="absolute"
      style={{ left: sp.cell.x, top: sp.cell.y, width: sp.cell.w, height: sp.cell.h, zIndex: 12, touchAction: "manipulation" }}
    >
      <div ref={box} className="absolute inset-0">
        <div className={`absolute inset-0 ${glow ? "slide-call" : ""}`}>
          {glow ? (
            <svg className="slide-halo" viewBox={vb} style={art} aria-hidden>
              <Strokes n={n} w={T + 25} color="#fff3a6" dy={2} />
              <Strokes n={n} w={T + 14} color="#ffd52e" dy={2} />
            </svg>
          ) : null}
          <svg viewBox={vb} style={{ ...art, opacity: asleep ? 0.62 : 1 }} aria-hidden>
            <NumeralArt n={n} c={c} />
            {sp.shape.lanes.map((la, j) => (
              <path
                key={j}
                ref={(el) => bind(j, el)}
                d={path(la.pts)}
                fill="none"
                stroke={trail}
                strokeWidth={T * 0.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeDasharray: `${(la.len * 100).toFixed(1)} 9999`, strokeDashoffset: la.len * 100, opacity: 0 }}
              />
            ))}
          </svg>
        </div>
      </div>
    </motion.button>
  );
}

/* ---------- 구름 · 친구 · 오리 ---------- */

/** 친구가 차례를 기다리는 구름 */
const Perch = memo(function Perch({ l }: { l: SlideLayout }) {
  const w = l.s * 1.72;
  return (
    <svg
      className="pointer-events-none absolute overflow-visible"
      style={{ left: l.perch.x - w / 2, top: l.perch.y - w * 0.16, zIndex: 16 }}
      width={w}
      height={w * 0.42}
      viewBox="0 0 172 72"
      aria-hidden
    >
      <path
        d="M30 66 C6 66 2 38 24 34 C28 14 56 10 68 22 C82 6 114 8 120 26 C146 14 172 32 164 50 C162 62 150 66 138 66 Z"
        fill="#fff"
        stroke="#b9d9ee"
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      <path d="M36 58 C 60 64 116 64 140 57" fill="none" stroke="#dcedf8" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
});

const UP = { x: -0.3, y: 0.5 };

const Friend = memo(function Friend({ who, mood, badge, color }: { who: number; mood: Mood; badge: number | null; color: number }) {
  const c = SLIDE_COLORS[color] ?? SLIDE_COLORS[0];
  return (
    <>
      {badge !== null ? <Ring c={c} part="back" n={badge} /> : null}
      {/* 몸이 뛰는 것은 lib/slides 가 한다: 그림 속은 표정과 팔만 바꾼다 */}
      <MotionConfig reducedMotion="always">
        <Critter spec={SPECS[who] ?? SPECS[0]} mood={mood} look={badge === null ? UP : undefined} />
      </MotionConfig>
      {badge !== null ? <Ring c={c} part="front" n={badge} /> : null}
    </>
  );
});

/** 타고 내려온 숫자가 적힌 튜브 */
function Ring({ c, part, n }: { c: { rail: string; side: string }; part: "back" | "front"; n: number }) {
  return (
    <motion.svg
      className="pointer-events-none absolute inset-0 overflow-visible"
      viewBox="0 0 100 100"
      initial={{ scale: 0.3, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 15 }}
      aria-hidden
    >
      {part === "back" ? (
        <>
          <path d="M5 78 C5 65 95 65 95 78" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
          <path d="M5 78 C5 65 95 65 95 78" fill="none" stroke={c.side} strokeWidth={14} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M5 78 C5 97 95 97 95 78" fill="none" stroke={INK} strokeWidth={21} strokeLinecap="round" />
          <path d="M5 78 C5 97 95 97 95 78" fill="none" stroke={c.rail} strokeWidth={15} strokeLinecap="round" />
          <path d="M5 78 C5 97 95 97 95 78" fill="none" stroke="#fff" strokeWidth={15} strokeDasharray="13 19" opacity={0.55} />
          <circle cx="50" cy="87" r="18" fill="#fff" stroke={INK} strokeWidth={3} />
          <text x="50" y="88.5" textAnchor="middle" dominantBaseline="central" fontSize={n > 9 ? 25 : 31} fill={INK} style={{ fontFamily: "var(--font-kid)" }}>
            {n}
          </text>
        </>
      )}
    </motion.svg>
  );
}

const RubberDuck = memo(function RubberDuck() {
  return (
    <Svg>
      <path d="M14 62 C10 50 22 50 30 56 C44 60 60 58 74 50 C90 44 96 60 90 72 C84 90 66 94 48 94 C28 94 16 82 14 62 Z" fill="#ffd84d" {...stroke} />
      <path d="M40 70 C50 62 66 62 72 70 C66 80 48 80 40 70 Z" fill="#f5b92e" {...stroke} strokeWidth={LINE * 0.8} />
      <circle cx="44" cy="36" r="23" fill="#ffd84d" {...stroke} />
      <path d="M22 40 C10 36 6 46 12 50 C20 54 28 52 30 46 Z" fill="#ff9f1c" {...stroke} strokeWidth={LINE * 0.8} />
      <Face x={46} y={33} s={0.7} mood="happy" mouth="none" />
    </Svg>
  );
});

/* ---------- 물 ---------- */

/** 물 앞면과 물방울 (거품 목욕은 거품, 볼풀은 공) */
function paint(el: HTMLCanvasElement, park: SlidePark, l: SlideLayout, kind: SlideTheme) {
  const t = THEME[kind];
  const top = l.water - l.s * SPRAY;
  const w = l.w;
  const h = l.h - top;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (el.width !== pw || el.height !== ph) {
    el.width = pw;
    el.height = ph;
  }
  const c = el.getContext("2d");
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
  c.clearRect(0, top, w, h);
  const step = Math.max(6, w / 60);
  if (kind === "balls") {
    const r = clamp(l.s * 0.17, 9, 24);
    const cols = Math.ceil(w / (r * 1.86)) + 1;
    c.fillStyle = t.front;
    c.fillRect(0, l.water + r * 2.4, w, l.h - l.water);
    const rows = Math.ceil((l.h - l.water) / (r * 1.5)) + 1;
    c.lineWidth = Math.max(1.4, r * 0.14);
    c.strokeStyle = "rgba(74,52,38,.55)";
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * r * 1.86;
        const lift = (park.surface(x) - l.water) * Math.max(0, 1 - j * 0.3);
        const y = l.water + r * (0.75 + j * 1.5) + lift;
        ball(c, x, y, r, t.bits[(i * 7 + j * 3) % t.bits.length]);
      }
    }
  } else {
    const line = () => {
      c.beginPath();
      c.moveTo(0, park.surface(0));
      for (let x = step; x < w + step; x += step) c.lineTo(Math.min(x, w), park.surface(Math.min(x, w)));
    };
    line();
    c.lineTo(w, l.h);
    c.lineTo(0, l.h);
    c.closePath();
    c.fillStyle = t.front;
    c.fill();
    if (kind === "water") {
      line();
      c.strokeStyle = t.crest;
      c.lineWidth = Math.max(2.5, l.s * 0.05);
      c.lineJoin = "round";
      c.stroke();
      // 물속 빛줄기 몇 개
      c.strokeStyle = "rgba(255,255,255,.3)";
      c.lineCap = "round";
      c.lineWidth = Math.max(2, l.s * 0.045);
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2) + (i % 2 ? w * 0.05 : 0);
        const y = l.water + (l.h - l.water) * (0.42 + (i % 3) * 0.17);
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + l.s * 0.18, y - l.s * 0.07, x + l.s * 0.36, y);
        c.stroke();
      }
    } else {
      const r = clamp(l.s * 0.16, 8, 22);
      const cols = Math.ceil(w / (r * 1.25)) + 1;
      for (let i = 0; i < cols; i++) {
        const x = i * r * 1.25;
        const k = 0.72 + ((i * 37) % 10) / 18;
        const y = park.surface(x) + r * 0.1;
        c.beginPath();
        c.arc(x, y, r * k, 0, 7);
        c.fillStyle = t.bits[i % 3];
        c.fill();
      }
    }
  }
  for (const d of park.drops) {
    const color = t.bits[Math.floor(d.tone * t.bits.length)];
    if (kind === "balls") {
      ball(c, d.x, d.y, d.size * 1.7, color);
      continue;
    }
    c.beginPath();
    c.arc(d.x, d.y, d.size * (kind === "foam" ? 1.35 : 1), 0, 7);
    c.fillStyle = color;
    c.fill();
  }
}

function ball(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = color;
  c.fill();
  c.stroke();
}

/* ---------- 글씨 ---------- */

/** 누른 숫자의 이름 */
function Word({ w, l }: { w: SlideWord; l: SlideLayout }) {
  const size = clamp(l.s * 0.5, 26, 60);
  const half = (w.text.length * size) / 2;
  return (
    <motion.span
      initial={{ scale: 0.3, opacity: 0, y: 16 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.8, opacity: 0, y: -14, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 16 }}
      className="pointer-events-none absolute whitespace-nowrap leading-none text-sky-900"
      style={{
        left: clamp(w.x, half + 6, l.w - half - 6),
        top: Math.max(2, w.y),
        x: "-50%",
        zIndex: 50,
        fontSize: size,
        WebkitTextStroke: `${size * 0.17}px #fff`,
        paintOrder: "stroke fill",
      }}
    >
      {w.text}
    </motion.span>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🛝": 숫자 2 미끄럼틀을 타고 내려오는 병아리와 물 */
export function SlideIcon({ mood = "cheer" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  return (
    <Svg>
      <g transform="translate(20 13) scale(.72)">
        <NumeralArt n={2} c={SLIDE_COLORS[0]} />
      </g>
      <g transform="translate(61 41) rotate(28) scale(.38)">
        <path d="M0 -36 C 26 -36 36 -10 36 10 C 36 30 20 42 0 42 C -20 42 -36 30 -36 10 C -36 -10 -26 -36 0 -36 Z" fill="#ffd84d" {...stroke} strokeWidth={7} />
        <Face x={0} y={-4} s={1.15} mood={mood} mouth="beak" />
      </g>
      <path d="M4 88 Q12 80 20 87 T36 87 T52 87 T68 87 T84 87 T97 86 V92 Q97 98 90 98 H11 Q4 98 4 92 Z" fill="#5fbaf3" {...thin} />
      <path d="M14 93 H30 M58 93 H76" stroke="rgba(255,255,255,.7)" strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}
