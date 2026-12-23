import { AnimatePresence, motion } from "framer-motion";
import { memo, useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { reducedMotion } from "../fx/bus";
import { NUM_COLORS, type HowManyTheme } from "../lib/data";
import { WEAR, type Folk, type Giving, type HowManyLayout } from "../lib/howmany";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import { Weather } from "./weather";
import type { ArtProps, Mood } from "./types";

/*
 * 몇 개 줄까?의 그림: 비 · 눈 · 하늘 배경과 친구들, 친구에게 가는 우산 · 모자 · 풍선.
 * 자리와 움직임은 lib/howmany 가 한 순간씩 셈하고, 여기서는 그 값을 transform 에 바로 적는다
 * (React 로 다시 그리는 것은 표정 · 번호표 · 빛나는 테두리처럼 가끔 바뀌는 것뿐이다).
 * 겹치는 차례(뒤에서 앞으로): 배경 0 · 텐트 안쪽 8 · 친구 줄마다 20+ (우산은 친구 뒤, 모자는 친구 앞) · 텐트 문 180 ·
 * 비와 눈 200 · 숫자 카드 220 · 날아가는 것 300 · 말풍선 350
 */

/** 놀러 온 친구들 (data 의 HOWMANY_FRIENDS 와 같은 차례) */
const SPECS: CritterSpec[] = [A.DOG, A.PANDA, A.PIG, A.BEAR, FR.PENGUIN, A.CAT, A.KOALA, A.FOX, A.HAMSTER];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- 우산 · 모자 · 풍선 ---------- */

/** 처음부터 있던 것의 색 (준 것은 번호와 그 숫자의 색) */
const OWN = "#eef2f7";

function Num({ n, x, y, size }: { n: number; x: number; y: number; size: number }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={n > 9 ? size * 0.86 : size}
      fill="#fff"
      stroke={INK}
      strokeWidth={size * 0.17}
      strokeLinejoin="round"
      paintOrder="stroke"
      style={{ fontFamily: "inherit" }}
    >
      {n}
    </text>
  );
}

/** 물건 그림. 쥐는 곳은 그림의 아래 가운데. n 은 번호(0 이면 처음부터 있던 것) */
export const Gift = memo(function Gift({ theme, n }: { theme: HowManyTheme; n: number }) {
  const color = n > 0 ? NUM_COLORS[(n - 1) % NUM_COLORS.length] : OWN;
  if (theme === "rain") {
    return (
      <svg viewBox="0 0 116 120" className="glyph-svg" aria-hidden>
        <path d="M58 40 V112" stroke={INK} strokeWidth={7.4} strokeLinecap="round" />
        <path d="M58 40 V112" stroke="#f3e2c0" strokeWidth={3} strokeLinecap="round" />
        <path d="M58 104 V116" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d="M58 104 V116" stroke="#ffb13b" strokeWidth={6} strokeLinecap="round" />
        <g data-open>
          <path d="M58 6 V0" {...stroke} strokeWidth={4.5} />
          <path
            d="M2 50 C 4 20 30 5 58 5 C 86 5 112 20 114 50 Q 100 39 86 50 Q 72 39 58 50 Q 44 39 30 50 Q 16 39 2 50 Z"
            fill={color}
            {...stroke}
          />
          <path d="M58 6 C 40 14 31 30 30 48 M58 6 C 76 14 85 30 86 48" fill="none" stroke={INK} strokeWidth={1.8} opacity={0.3} />
          <path d="M16 34 C 20 24 28 17 38 13" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={5} strokeLinecap="round" />
          {n > 0 ? <Num n={n} x={58} y={41} size={30} /> : <Heart x={58} y={30} k={1.05} />}
        </g>
      </svg>
    );
  }
  if (theme === "snow") {
    return (
      <svg viewBox="0 0 72 60" className="glyph-svg" aria-hidden>
        <circle cx="36" cy="9" r="8.5" fill="#fff" {...stroke} strokeWidth={2.8} />
        <path d="M9 46 C 7 8 65 8 63 46 Z" fill={color} {...stroke} strokeWidth={2.8} />
        <path d="M17 36 C 18 26 22 21 27 19" fill="none" stroke="rgba(255,255,255,.65)" strokeWidth={4} strokeLinecap="round" />
        {n > 0 ? <Num n={n} x={36} y={41} size={24} /> : <Heart x={36} y={32} k={0.85} />}
        <rect x="4.5" y="43" width="63" height="14" rx="7" fill="#fff" {...stroke} strokeWidth={2.8} />
        <path d="M17 46.5 V53 M27 46.5 V53 M36 46.5 V53 M45 46.5 V53 M55 46.5 V53" stroke={INK} strokeWidth={1.6} opacity={0.22} strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 62 124" className="glyph-svg" aria-hidden>
      <path d="M31 68 C 24 82 38 96 31 123" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
      <path d="M26 71 L31 63 L36 71 Z" fill={color} {...stroke} strokeWidth={2.6} />
      <path d="M31 4 C 48 4 57 17 57 32 C 57 50 41 65 31 66 C 21 65 5 50 5 32 C 5 17 14 4 31 4 Z" fill={color} {...stroke} strokeWidth={2.8} />
      <path d="M14 30 C 14 20 19 14 25 12" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth={5} strokeLinecap="round" />
      {n > 0 ? <Num n={n} x={31} y={46} size={32} /> : <Heart x={31} y={36} k={1.1} />}
    </svg>
  );
});

function Heart({ x, y, k }: { x: number; y: number; k: number }) {
  return <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 9 C -14 0 -10 -10 -4 -9 Q -1 -8.5 0 -5 Q 1 -8.5 4 -9 C 10 -10 14 0 0 9 Z" fill="#fb7185" />;
}

/** 못 받은 친구 머리 위에 비어 있는 자리 (점선) */
function Gap({ theme }: { theme: HowManyTheme }) {
  const w = WEAR[theme];
  const line = { fill: "rgba(255,255,255,.35)", stroke: "#fff", strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <motion.span
      className="pointer-events-none absolute"
      style={{
        left: `${(0.5 + w.x - w.w / 2) * 100}%`,
        top: `${(1 + w.y - w.h) * 100}%`,
        width: `${w.w * 100}%`,
        height: `${w.h * 100}%`,
        originX: 0.5,
        originY: 1,
        rotate: w.r * 57.3,
        zIndex: theme === "snow" ? 2 : -1,
        filter: "drop-shadow(0 0 1.5px rgba(30,58,110,.75))",
      }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: [0.95, 0.4, 0.95], scale: 1 }}
      transition={{ opacity: { duration: 1.1, repeat: Infinity }, scale: { type: "spring", stiffness: 300, damping: 16 } }}
    >
      {theme === "rain" ? (
        <svg viewBox="0 0 116 120" className="glyph-svg" aria-hidden>
          <path d="M2 50 C 4 20 30 5 58 5 C 86 5 112 20 114 50 Q 100 39 86 50 Q 72 39 58 50 Q 44 39 30 50 Q 16 39 2 50 Z" {...line} strokeWidth={5} strokeDasharray="9 9" />
        </svg>
      ) : theme === "snow" ? (
        <svg viewBox="0 0 72 60" className="glyph-svg" aria-hidden>
          <path d="M5 57 V46 H9 C 7 8 65 8 63 46 H67 V57 Z" {...line} strokeWidth={4} strokeDasharray="7 7" />
        </svg>
      ) : (
        <svg viewBox="0 0 62 124" className="glyph-svg" aria-hidden>
          <path d="M31 4 C 48 4 57 17 57 32 C 57 50 41 65 31 66 C 21 65 5 50 5 32 C 5 17 14 4 31 4 Z M31 70 V120" {...line} strokeWidth={4} strokeDasharray="8 8" />
        </svg>
      )}
    </motion.span>
  );
}

/* ---------- 무대 ---------- */

export interface HowManySay {
  id: number;
  text: string;
  /** 말하는 친구 */
  who: number;
}

interface StageProps {
  sim: Giving;
  layout: HowManyLayout;
  theme: HowManyTheme;
  friends: Folk[];
  /** 준 것들 (id 와 번호) */
  gifts: { id: number; k: number }[];
  moods: Record<number, Mood>;
  /** 아이가 눌러 센 번호 (친구 번호 → 몇 번째) */
  counted: Record<number, number>;
  /** 누르면 되는 친구들 (노란 빛) */
  glow: readonly number[];
  /** 비어 있는 자리를 보여 줄 친구들 */
  gaps: readonly number[];
  tent: "none" | "shut" | "open" | "gone";
  says: HowManySay[];
  onFriend: (i: number) => void;
  onTent: () => void;
}

export function HowManyStage(p: StageProps) {
  const { sim, layout: l, theme } = p;
  const wear = WEAR[theme];
  const folk = useRef(new Map<number, HTMLDivElement>());
  const shades = useRef(new Map<number, HTMLSpanElement>());
  const piles = useRef(new Map<number, SVGSVGElement>());
  const gifts = useRef(new Map<number, HTMLDivElement>());
  const canvas = useRef<HTMLCanvasElement>(null);
  const weather = useRef<Weather | null>(null);
  if (!weather.current) weather.current = new Weather();

  useLayoutEffect(() => {
    sim.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    const sky = weather.current!;
    const draw = () => {
      const g = sim.layout;
      if (!g) return;
      const s = g.s;
      const w = WEAR[sim.theme];
      for (const b of sim.bodies) {
        const el = folk.current.get(b.i);
        if (!el) continue;
        const q = clamp(b.q, -0.3, 0.3);
        el.style.transform = `translate3d(${(b.x - s / 2).toFixed(2)}px,${(b.y - b.lift - b.air - s).toFixed(2)}px,0) rotate(${sim.turn(b).toFixed(4)}rad) scale(${(b.show * (1 + q * 0.7)).toFixed(3)},${(b.show * (1 - q)).toFixed(3)})`;
        // 그림자는 땅에 남고, 높이 뜰수록 작아진다 (하늘로 떠나면 사라진다)
        const shade = shades.current.get(b.i);
        const up = (b.lift + b.air) / s;
        if (shade) {
          shade.style.transform = `translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) scale(${(b.show * Math.max(0.35, 1 - up * 0.5)).toFixed(3)})`;
          shade.style.opacity = sim.party && sim.theme === "balloon" ? "0" : "1";
        }
        const pile = piles.current.get(b.i);
        if (pile) pile.style.transform = b.pile < 0.06 ? "scale(0)" : `scale(${(0.6 + b.pile * 0.4).toFixed(3)},${(0.35 + b.pile * 0.65).toFixed(3)})`;
      }
      // 카드로 돌아가 사라진 것은 감춘다
      gifts.current.forEach((el, id) => {
        if (!sim.things.some((t) => t.id === id)) el.style.visibility = "hidden";
      });
      for (const t of sim.things) {
        const el = gifts.current.get(t.id);
        if (!el) continue;
        const q = clamp(t.q, -0.35, 0.35);
        const on = t.state === "on";
        const up = on && t.owner ? 20 + t.owner.row * 20 + (sim.theme === "snow" ? 8 : 2) : t.state === "ground" ? 170 : 300;
        const z = String(up + (on && t.owner ? (sim.theme === "snow" ? t.slot : 0) : 0));
        if (el.style.zIndex !== z) el.style.zIndex = z;
        el.style.visibility = t.state === "wait" ? "hidden" : "visible";
        el.style.transform = `translate3d(${(t.x - (w.w * s) / 2).toFixed(2)}px,${(t.y - w.h * s).toFixed(2)}px,0) rotate(${t.r.toFixed(4)}rad) scale(${(t.k1 * (1 + q * 0.6)).toFixed(3)},${(t.k1 * (1 - q)).toFixed(3)})`;
        if (sim.theme === "rain") {
          // 펴지는 동안에만 다시 그린다 (다 펴진 우산은 통째로 옮기기만 한다)
          const o = clamp(0.3 + t.open * 0.7, 0.2, 1.2).toFixed(2);
          if (el.dataset.o !== o) {
            el.dataset.o = o;
            el.querySelector("[data-open]")?.setAttribute("transform", `translate(58 0) scale(${o} ${(1.12 - +o * 0.12).toFixed(3)}) translate(-58 0)`);
          }
        }
      }
    };
    const loop = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      sim.advance(dt);
      draw();
      if (canvas.current) sky.frame(canvas.current, sim, dt);
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sim]);

  const at = (who: number) => l.spots[who] ?? l.spots[0];

  // 하나씩 도착할 때마다 모든 친구를 다시 그리지 않게, 친구 그림에는 바뀌지 않는 함수만 넘긴다
  const pressRef = useRef(p.onFriend);
  pressRef.current = p.onFriend;
  const press = useCallback((i: number) => pressRef.current(i), []);
  const bind = useCallback((i: number, el: HTMLDivElement | null, pile: SVGSVGElement | null) => {
    if (el) folk.current.set(i, el);
    else folk.current.delete(i);
    if (pile) piles.current.set(i, pile);
    else piles.current.delete(i);
  }, []);

  return (
    <>
      {p.tent !== "none" ? <TentBack l={l} gone={p.tent === "gone"} /> : null}
      {p.friends.map((f, i) => (
        <span
          key={`shade-${f.id}`}
          ref={(el) => {
            if (el) shades.current.set(i, el);
            else shades.current.delete(i);
          }}
          className="pointer-events-none absolute left-0 top-0 transition-opacity duration-300"
          style={{ zIndex: 10, transform: "translate3d(-999px,-999px,0)" }}
        >
          <span
            className="absolute rounded-[50%] bg-slate-900/15"
            style={{ left: -l.s * 0.33, top: -l.s * 0.06, width: l.s * 0.66, height: l.s * 0.11 }}
          />
        </span>
      ))}
      {p.friends.map((f, i) => (
        <FolkView
          key={f.id}
          i={i}
          who={f.who}
          has={f.has}
          s={l.s}
          row={l.spots[i]?.row ?? 0}
          theme={theme}
          mood={p.moods[i] ?? "idle"}
          n={p.counted[i] ?? 0}
          glow={p.glow.includes(i)}
          gap={p.gaps.includes(i)}
          bind={bind}
          onPress={press}
        />
      ))}
      {p.gifts.map((t) => (
        <div
          key={t.id}
          ref={(el) => {
            if (el) gifts.current.set(t.id, el);
            else gifts.current.delete(t.id);
          }}
          data-gift={t.k}
          className="pointer-events-none absolute left-0 top-0"
          style={{ width: wear.w * l.s, height: wear.h * l.s, transformOrigin: "50% 100%", willChange: "transform", visibility: "hidden" }}
        >
          <Gift theme={theme} n={t.k} />
        </div>
      ))}
      {p.tent !== "none" ? <TentFront l={l} state={p.tent} onPress={p.onTent} /> : null}
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 200 }} aria-hidden />
      <AnimatePresence>
        {p.says.map((w) => (
          <Say key={w.id} text={w.text} x={at(w.who).x} y={at(w.who).y + l.s * 0.1} l={l} />
        ))}
      </AnimatePresence>
    </>
  );
}

interface FolkProps {
  i: number;
  who: number;
  has: boolean;
  s: number;
  row: number;
  theme: HowManyTheme;
  mood: Mood;
  /** 짚어 센 번호 (0 이면 아직) */
  n: number;
  glow: boolean;
  gap: boolean;
  bind: (i: number, el: HTMLDivElement | null, pile: SVGSVGElement | null) => void;
  onPress: (i: number) => void;
}

/** 친구 한 명: 노란 빛 · 비어 있는 자리 · 머리에 쌓인 눈 · 짚어 센 번호표 */
const FolkView = memo(function FolkView({ i, who, has, s, row, theme, mood, n, glow, gap, bind, onPress }: FolkProps) {
  const el = useRef<HTMLDivElement>(null);
  const pile = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    bind(i, el.current, pile.current);
    return () => bind(i, null, null);
  }, [bind, i, theme]);
  return (
    <div
      ref={el}
      data-friend={i}
      data-has={has}
      onPointerDown={() => onPress(i)}
      className="absolute left-0 top-0 cursor-pointer"
      style={{
        width: s,
        height: s,
        zIndex: 24 + row * 20,
        transformOrigin: "50% 100%",
        // 첫 자리가 셈해지기 전에는 화면 밖에
        transform: "translate3d(-999px,-999px,0)",
        willChange: "transform",
        touchAction: "manipulation",
      }}
    >
      {glow ? <Halo /> : null}
      {gap ? <Gap theme={theme} /> : null}
      <Critter spec={SPECS[who]} mood={mood} calm />
      {theme === "snow" ? (
        <svg
          ref={pile}
          viewBox="0 0 60 30"
          className="pointer-events-none absolute left-[20%] top-[1%] w-[60%] overflow-visible"
          style={{ transformOrigin: "50% 92%", transform: "scale(0)" }}
          aria-hidden
        >
          <path
            d="M4 26 C 0 18 8 14 12 15 C 14 5 26 1 32 5 C 40 0 50 6 49 14 C 56 14 60 21 56 26 C 50 31 44 25 38 28 C 32 31 27 26 21 28 C 14 31 9 28 4 26 Z"
            fill="#fff"
            stroke="#9db4d8"
            strokeWidth={2.4}
          />
        </svg>
      ) : null}
      {n ? (
        <motion.span
          key={n}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 480, damping: 16 }}
          className="pointer-events-none absolute flex items-center justify-center rounded-full border-white leading-none text-white shadow"
          style={{
            right: "-4%",
            top: "-6%",
            width: clamp(s * 0.42, 24, 54),
            height: clamp(s * 0.42, 24, 54),
            fontSize: clamp(s * 0.28, 15, 36),
            borderWidth: clamp(s * 0.035, 2, 5),
            background: NUM_COLORS[(n - 1) % NUM_COLORS.length],
            zIndex: 4,
          }}
        >
          {n}
        </motion.span>
      ) : null}
    </div>
  );
});

/** 누르면 되는 친구 둘레의 빛 (풀밭 · 눈밭 어디서나 보이게 흰 테를 두른다) */
function Halo() {
  return (
    <motion.span
      className="pointer-events-none absolute -inset-[5%] rounded-full border-[5px] border-yellow-300 bg-yellow-200/60"
      style={{ boxShadow: "0 0 0 3px #fff, 0 0 18px 7px rgba(250,204,21,0.8)", zIndex: -1 }}
      animate={{ scale: [1, 1.08, 1], opacity: [1, 0.65, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}

/** 친구의 말풍선: 발밑에 떠서 친구도, 비어 있는 자리도 가리지 않는다 */
function Say({ text, x, y, l }: { text: string; x: number; y: number; l: HowManyLayout }) {
  const size = clamp(l.s * 0.28, 19, 34);
  const half = (text.length * size * 0.9 + size * 1.6) / 2;
  // 발밑에 자리가 없으면(가로 화면) 숫자 카드를 가리지 않게 친구 오른쪽 옆에
  const low = y + 9 + size * 1.7 > l.cards[0].y;
  const side = low && x + l.s * 0.62 + half * 2 < l.w - 6;
  const cx = side ? x + l.s * 0.62 + half : clamp(x, half + 6, l.w - half - 6);
  const cy = side ? y - l.s * 0.62 : low ? l.cards[0].y - size * 1.7 - 4 : y + 9;
  return (
    <motion.span
      initial={{ scale: 0.3, opacity: 0, y: -10, x: "-50%" }}
      animate={{ scale: 1, opacity: 1, y: 0, x: "-50%" }}
      exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 420, damping: 17 }}
      className="pointer-events-none absolute whitespace-nowrap rounded-full bg-white leading-none text-rose-600 shadow-lg"
      style={{ left: cx, top: cy, zIndex: 350, padding: `${size * 0.34}px ${size * 0.66}px`, fontSize: size, originY: 0 }}
    >
      {text}
      {side ? (
        <span className="absolute right-full top-1/2 -mr-px h-0 w-0 -translate-y-1/2 border-y-[9px] border-r-[11px] border-y-transparent border-r-white" />
      ) : (
        <span
          className="absolute bottom-full h-0 w-0 border-x-[9px] border-b-[11px] border-x-transparent border-b-white"
          style={{ left: `calc(50% + ${clamp(x - cx, -half * 0.7, half * 0.7)}px - 9px)`, marginBottom: -1 }}
        />
      )}
    </motion.span>
  );
}

/* ---------- 텐트 ---------- */

const TENT_OUT = { y: -900, rotate: -14, opacity: 0, transition: { duration: 0.55, ease: "easeIn" } } as const;

/** 텐트 안쪽 (친구들 뒤) */
function TentBack({ l, gone }: { l: HowManyLayout; gone: boolean }) {
  const t = l.tent;
  return (
    <motion.div
      className="pointer-events-none absolute"
      style={{ left: t.x, top: t.y, width: t.w, height: t.h, zIndex: 8 }}
      initial={{ y: -500, opacity: 0 }}
      animate={gone ? TENT_OUT : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 210, damping: 19 }}
    >
      <div className="h-full w-full rounded-t-[2.2rem] rounded-b-lg" style={{ background: "linear-gradient(#a8703f,#c98f58)", border: `4px solid ${INK}` }} />
    </motion.div>
  );
}

/** 텐트 문 두 짝과 지붕. 누르면 문이 열려서 친구들이 보인다 */
function TentFront({ l, state, onPress }: { l: HowManyLayout; state: "shut" | "open" | "gone"; onPress: () => void }) {
  const t = l.tent;
  const roof = Math.min(t.h * 0.3, l.s * 0.62);
  const flap = (side: -1 | 1) => (
    <motion.div
      className="absolute bottom-0"
      style={{
        [side < 0 ? "left" : "right"]: 0,
        top: 0,
        width: "50.5%",
        originX: side < 0 ? 0 : 1,
        originY: 0,
        border: `4px solid ${INK}`,
        borderRadius: side < 0 ? "2.2rem 0 0 0.5rem" : "0 2.2rem 0.5rem 0",
        background: `repeating-linear-gradient(90deg,#ffb45e 0 ${l.s * 0.32}px,#fff1d6 ${l.s * 0.32}px ${l.s * 0.64}px)`,
      }}
      animate={state === "shut" ? { scaleX: 1, skewY: 0 } : { scaleX: 0.13, skewY: side * -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    />
  );
  return (
    <motion.button
      aria-label="텐트 열어 보기"
      data-tent={state}
      onPointerDown={onPress}
      className="absolute"
      style={{ left: t.x, top: t.y, width: t.w, height: t.h, zIndex: 180, touchAction: "manipulation", pointerEvents: state === "shut" ? "auto" : "none" }}
      initial={{ y: -500, opacity: 0 }}
      animate={state === "gone" ? TENT_OUT : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 210, damping: 19 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ originY: 1 }}
        animate={state === "shut" ? { rotate: [0, 0.9, -0.9, 0.6, 0], scaleY: [1, 1.012, 0.99, 1.006, 1] } : { rotate: 0, scaleY: 1 }}
        transition={state === "shut" ? { duration: 0.6, repeat: Infinity, repeatDelay: 1.3 } : { duration: 0.2 }}
      >
        {flap(-1)}
        {flap(1)}
        <svg className="absolute left-0 overflow-visible" style={{ top: -roof * 0.62, width: "100%", height: roof }} viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden>
          <path
            d="M-5 34 L18 12 Q22 6 30 6 H170 Q178 6 182 12 L205 34 Q196 42 184 34 Q172 42 158 34 Q144 42 130 34 Q115 42 100 34 Q85 42 70 34 Q56 42 42 34 Q28 42 16 34 Q6 42 -5 34 Z"
            fill="#ff7f6b"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>
    </motion.button>
  );
}

/* ---------- 숫자 카드 안의 그림 ---------- */

/** 숫자 아래에 그 수만큼 놓는 작은 물건들 (폭 w · 높이 h 안에). 다섯이 넘으면 점으로, 열이 넘으면 열 개씩 줄을 맞춘다 */
export function MiniGifts({ theme, n, w, h }: { theme: HowManyTheme; n: number; w: number; h: number }) {
  if (n <= 5) {
    const g = WEAR[theme];
    const ratio = g.w / g.h;
    const size = Math.min(h, w / (n * ratio + (n - 1) * 0.1));
    return (
      <span className="flex items-center justify-center" style={{ gap: size * 0.1, height: h }}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className="block" style={{ height: size, width: size * ratio }}>
            <Gift theme={theme} n={0} />
          </span>
        ))}
      </span>
    );
  }
  const cols = n > 10 ? 10 : 5;
  const size = Math.min((w / cols) * 0.8, (h / Math.ceil(n / cols)) * 0.8);
  return (
    <span className="grid content-center" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: size * 0.25, height: h }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="block rounded-full bg-white" style={{ width: size, height: size }} />
      ))}
    </span>
  );
}

/* ---------- 배경 ---------- */

const SKY: Record<HowManyTheme, string> = {
  rain: "linear-gradient(#7898bb 0%,#a9c5da 45%,#cfe5e6 100%)",
  snow: "linear-gradient(#8ea9d8 0%,#c3d4f1 50%,#eef4ff 100%)",
  balloon: "linear-gradient(#58bdf7 0%,#a6e0ff 50%,#fff4d6 100%)",
};
const FAIR = "linear-gradient(#6cc8fb 0%,#bfeaff 50%,#fff6d8 100%)";
const LAND: Record<HowManyTheme, [string, string, string]> = {
  rain: ["#93cf8f", "#74bb75", "#5fa966"],
  snow: ["#e3ecfc", "#f4f8ff", "#d6e2f6"],
  balloon: ["#c3efa8", "#9edc86", "#86cd72"],
};

function Puff({ x, y, k, color, edge }: { x: number; y: number; k: number; color: string; edge: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path
        d="M-46 14 C -62 14 -62 -8 -44 -8 C -42 -28 -14 -32 -6 -18 C 4 -34 34 -28 34 -8 C 54 -10 58 14 40 14 Z"
        fill={color}
        stroke={edge}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** 판마다의 날씨. win 이면 비가 갠 하늘에 무지개 · 눈밭에 눈사람 · 땅이 멀어지는 하늘 */
export const HowManyScenery = memo(function HowManyScenery({ theme, l, win }: { theme: HowManyTheme; l: HowManyLayout; win: boolean }) {
  const { w, h } = l;
  const g = l.ground;
  const [far, mid, near] = LAND[theme];
  const u = Math.min(w, h) / 400;
  const cloud = theme === "rain" ? ["#dbe6f0", "#93a9c1"] : theme === "snow" ? ["#f4f7ff", "#b4c5e6"] : ["#ffffff", "#bfe3f7"];
  const layer = "pointer-events-none absolute inset-0 overflow-visible";
  const fly = win && theme === "balloon";
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ background: SKY[theme] }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
    >
      <motion.div className="absolute inset-0" style={{ background: FAIR }} initial={{ opacity: 0 }} animate={{ opacity: win && theme === "rain" ? 1 : 0 }} transition={{ duration: 0.7, delay: 0.75 }} />
      {theme === "rain" && win ? (
        <svg className={layer} width={w} height={h} aria-hidden>
          <motion.g initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1, rotate: 30 }} transition={{ delay: 0.8, type: "spring", stiffness: 120, damping: 14 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={-5 * u} y={-62 * u} width={10 * u} height={18 * u} rx={5 * u} fill="#ffc93c" transform={`translate(${w * 0.84} ${h * 0.16}) rotate(${i * 36})`} />
            ))}
            <circle cx={w * 0.84} cy={h * 0.16} r={38 * u} fill="#ffd84d" stroke="#f2a91e" strokeWidth={3} />
          </motion.g>
          {["#ff7b7b", "#ffb052", "#ffe066", "#7ddb84", "#6fb8ff", "#b58cf5"].map((c, i) => {
            const r = Math.min(w * 0.62, g + 20 - h * 0.05) - i * 13 * u;
            const cy = Math.min(g + 30, r + h * 0.09);
            return (
              <motion.path
                key={c}
                d={`M${w / 2 - r} ${Math.max(cy, g + 20)} V${cy} A${r} ${r} 0 0 1 ${w / 2 + r} ${cy} V${Math.max(cy, g + 20)}`}
                fill="none"
                stroke={c}
                strokeWidth={13.5 * u}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 0.8, delay: 0.85 + i * 0.05, ease: "easeOut" }}
              />
            );
          })}
        </svg>
      ) : null}
      {/* 구름: 비가 그치면 옆으로 비키고, 하늘을 날 때는 아래로 지나간다 */}
      {[
        [0.1, 0.1, 1.15],
        [0.44, 0.045, 1.35],
        [0.8, 0.12, 1.2],
        [0.27, 0.2, 0.8],
        [0.66, 0.235, 0.72],
      ].map(([x, y, k], i) => (
        <motion.svg
          key={i}
          className={layer}
          width={w}
          height={h}
          aria-hidden
          initial={{ x: (i % 2 ? 1 : -1) * 60, y: 0 }}
          animate={
            fly
              ? { y: [0, h * (1 + k * 0.4)], x: 0 }
              : win && theme === "rain"
                ? { x: (x < 0.5 ? -1 : 1) * w * 0.55, y: 0 }
                : { x: [0, (i % 2 ? -1 : 1) * 14, 0], y: 0 }
          }
          transition={fly ? { duration: 2.6 / k, ease: "easeIn" } : win && theme === "rain" ? { duration: 1.1, delay: 0.6 } : { duration: 9 + i * 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Puff x={w * x} y={h * y} k={k * u * 1.15} color={cloud[0]} edge={cloud[1]} />
        </motion.svg>
      ))}
      {fly
        ? [0.2, 0.72, 0.42, 0.9, 0.08].map((x, i) => (
            <motion.svg key={`fly${i}`} className={layer} width={w} height={h} aria-hidden initial={{ y: -h * 0.2 }} animate={{ y: h * 1.2 }} transition={{ duration: 1.7, delay: 0.7 + i * 0.36, ease: "linear" }}>
              <Puff x={w * x} y={0} k={u * (1 + (i % 3) * 0.3)} color="#fff" edge="#bfe3f7" />
            </motion.svg>
          ))
        : null}
      <motion.svg
        className={layer}
        width={w}
        height={h}
        aria-hidden
        initial={false}
        animate={{ y: fly ? h - g + 60 : 0 }}
        transition={fly ? { duration: 1.9, delay: 0.35, ease: [0.5, 0, 0.6, 1] } : { duration: 0 }}
      >
        {theme === "snow" ? (
          <>
            <Pine x={w * 0.08} y={g + 8} k={u * 1.1} />
            <Pine x={w * 0.2} y={g - 2} k={u * 0.8} />
            <Pine x={w * 0.9} y={g + 6} k={u * 1.2} />
          </>
        ) : null}
        <path d={`M0 ${g - 14} C ${w * 0.22} ${g - 44} ${w * 0.42} ${g - 2} ${w * 0.62} ${g - 16} S ${w * 0.9} ${g - 40} ${w} ${g - 18} V${h} H0 Z`} fill={far} />
        <path d={`M0 ${g + 22} C ${w * 0.3} ${g + 2} ${w * 0.7} ${g + 2} ${w} ${g + 22} V${h} H0 Z`} fill={mid} />
        <path d={`M0 ${l.cards[0].y - 8} C ${w * 0.3} ${l.cards[0].y - 26} ${w * 0.7} ${l.cards[0].y - 26} ${w} ${l.cards[0].y - 8} V${h} H0 Z`} fill={near} />
        {theme === "rain" ? (
          <g fill="#a9dcee" stroke="#7fbfd6" strokeWidth={2.5}>
            <ellipse cx={w * 0.15} cy={l.cards[0].y - l.s * 0.02 - 14} rx={34 * u} ry={8 * u} />
            <ellipse cx={w * 0.86} cy={g + 46 * u} rx={26 * u} ry={6.5 * u} />
          </g>
        ) : null}
      </motion.svg>
      {/* 눈사람: 다른 카드가 사라진 자리에 뿅 */}
      {theme === "snow"
        ? [1, -1].map((side) => {
            const c = l.cards[0];
            const k = c.h * (side > 0 ? 1.22 : 0.92);
            return (
              <motion.div
                key={side}
                className="absolute"
                style={{ left: w / 2 + side * (c.w * 0.66 + k * 0.5) - k * 0.41, top: c.y + c.h * 0.96 - k, width: k * 0.82, height: k, originY: 1 }}
                initial={{ scale: 0, opacity: 0 }}
                animate={win ? { scale: [0, 1.18, 1], opacity: 1, rotate: [0, -8 * side, 8 * side, 0] } : { scale: 0, opacity: 0 }}
                transition={win ? { delay: side > 0 ? 0.6 : 0.85, duration: 0.65 } : { duration: 0.1 }}
              >
                <Snowman scarf={side > 0 ? "#60a5fa" : "#fbbf24"} />
              </motion.div>
            );
          })
        : null}
    </motion.div>
  );
});

function Pine({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x="-6" y="-14" width="12" height="20" fill="#a9805a" />
      <path d="M0 -96 L26 -56 H16 L36 -14 H-36 L-16 -56 H-26 Z" fill="#7fb8a6" stroke="#5f9a8b" strokeWidth={3} strokeLinejoin="round" />
      <path d="M0 -96 L15 -73 Q7 -66 0 -73 Q-7 -66 -15 -73 Z M-16 -56 H16 L22 -43 Q12 -36 4 -43 Q-6 -36 -22 -43 Z" fill="#fff" />
    </g>
  );
}

function Snowman({ scarf }: { scarf: string }) {
  return (
    <svg viewBox="0 0 96 116" className="glyph-svg" aria-hidden>
      <path d="M20 66 L4 52 M76 66 L92 50" stroke="#8a5a34" strokeWidth={5} strokeLinecap="round" />
      <circle cx="48" cy="82" r="30" fill="#fff" stroke="#8ea6cf" strokeWidth={3} />
      <circle cx="48" cy="40" r="23" fill="#fff" stroke="#8ea6cf" strokeWidth={3} />
      <path d="M30 24 Q48 4 66 24 Z" fill="#ff7f6b" {...stroke} strokeWidth={2.6} />
      <circle cx="48" cy="11" r="5" fill="#fff" {...stroke} strokeWidth={2.4} />
      <circle cx="40" cy="37" r="3.2" fill={INK} />
      <circle cx="56" cy="37" r="3.2" fill={INK} />
      <path d="M48 42 L64 46 L48 48 Z" fill="#ff9d3c" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M39 51 Q48 58 57 51" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M28 60 Q48 70 68 60 L66 67 Q48 77 30 67 Z" fill={scarf} {...stroke} strokeWidth={2.4} />
      <circle cx="48" cy="82" r="3" fill={INK} />
      <circle cx="48" cy="94" r="3" fill={INK} />
    </svg>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

function Part({ children, x, y, k }: { children: ReactNode; x: number; y: number; k: number }) {
  return <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
}

/** 홈 카드 · 빙글빙글 아이콘 "🔢☂️": 숫자 3 이 적힌 우산을 쓴 곰과 빗방울 */
export function HowManyIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.95 };
  return (
    <Svg>
      <g fill="#7cc4f5" stroke="#3f8fc9" strokeWidth={1.6}>
        <path d="M10 8 q5 7 0 10 q-5 -3 0 -10 Z M90 16 q5 7 0 10 q-5 -3 0 -10 Z M6 56 q5 7 0 10 q-5 -3 0 -10 Z M94 62 q5 7 0 10 q-5 -3 0 -10 Z" />
      </g>
      <path d="M66 40 V88" stroke={INK} strokeWidth={6.6} strokeLinecap="round" />
      <path d="M66 40 V88" stroke="#f3e2c0" strokeWidth={2.4} strokeLinecap="round" />
      <Part x={14} y={40} k={0.6}>
        <Critter spec={A.BEAR} mood={mood} />
      </Part>
      <path d="M50 8 V2" {...thin} strokeWidth={4.4} />
      <path d="M3 46 C 5 20 26 6 50 6 C 74 6 95 20 97 46 Q 85 36 73.5 46 Q 62 36 50 46 Q 38 36 26.5 46 Q 15 36 3 46 Z" fill="#4ade80" {...thin} />
      <path d="M15 31 C 19 22 26 16 34 13" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth={4.4} strokeLinecap="round" />
      <Num n={3} x={50} y={38} size={30} />
    </Svg>
  );
}
