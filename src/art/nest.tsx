import { AnimatePresence, motion } from "framer-motion";
import { memo, useLayoutEffect, useRef, type ReactNode } from "react";
import { reducedMotion } from "../fx/bus";
import { NUM_COLORS, type NestFamily } from "../lib/data";
import { useLowSpec } from "../lib/lowSpec";
import { Z, bedAt, type NestLayout, type SleepyNest } from "../lib/nest";
import { runScene } from "../lib/sceneLoop";
import { ChickArt } from "./Chick";
import { Critter } from "./Critter";
import { Glyph } from "./Glyph";
import { CAP_COLORS, Fake, Nightcap } from "./nestFakes";
import { Backdrop, LOOKS, NestBack, NestFront, NestMound, Plant, Quilt, Shelf } from "./nestPlaces";
import { INK, stroke } from "./palette";
import type { Look, Mood } from "./types";
import "./nest.css";

/*
 * 살금살금 둥지의 그림: 낮잠 자는 어른 · 둥지 속의 아기들과 가짜들 · 베개 · 이불 · 숫자표 (경치와 둥지는 nestPlaces, 가짜는 nestFakes).
 * 자리와 폴짝은 lib/nest 가 한 순간씩 셈하고, 여기서는 그 값을 바깥 요소의 transform 에 바로 적는다. SVG 속은 가만히 둔다
 * (React 로 다시 그리는 것은 표정 · 모자 · 숫자 · 빛처럼 가끔 바뀌는 것뿐이다).
 * 겹치는 차례(뒤에서 앞으로): 하늘과 땅 2 · 어른 10 · 둥지 안쪽 11 · 뒤에 올라앉은 머리 12 · 베개 13 · 뒷줄 14 · 깔개 16 · 앞줄 18 ·
 * 이불 22 · 둥지 앞면 24 · 숫자표 26 · 마당의 꽃 30 · 마당의 아기 32 · 선반 36 · 선반의 가짜 40 · 뛰는 머리 46 · 말 50
 */

/** 어른: 쿨쿨 · 갸웃(머리 수가 안 맞는다) · 하나씩 세어 본다 · 흐뭇 · 깜짝 · 활짝 */
export type NestParent = "sleep" | "hmm" | "count" | "glad" | "wow" | "joy";

const PARENT_MOOD: Record<NestParent, Mood> = { sleep: "sleepy", hmm: "hmm", count: "idle", glad: "happy", wow: "surprised", joy: "cheer" };

/** 화면에 잠깐 뜨는 말: 어른의 말풍선(think) · 큰 글씨(big) */
export interface NestWord {
  id: number;
  text: string;
  kind: "think" | "big";
}

interface SceneProps {
  sim: SleepyNest;
  layout: NestLayout;
  /** 판이 바뀌면 새로 그린다 */
  roundId: number;
  family: NestFamily;
  home: number;
  beds: boolean;
  parent: NestParent;
  /** 세고 있는 머리 쪽을 본다 (-1~1) */
  gaze: number;
  /** 콧방울이 터졌다 */
  popped: boolean;
  moods: Record<string, Mood>;
  tags: Record<string, number>;
  /** 이 머리들이 빛난다 (도와줄 때 누를 것) */
  glow: ReadonlySet<string>;
  /** 까딱까딱 자기를 봐 달라고 하는 머리들 */
  wag: ReadonlySet<string>;
  /** 빈 베개가 빛난다 */
  lit: boolean;
  /** 판의 끝: 선물을 머리 위로 번쩍 든다 */
  gifts: boolean;
  /** 톡 건드린 꽃 */
  sway: { spot: number; id: number } | null;
  /** 숫자표가 통통 튄 횟수 */
  knock: number;
  /** 도와줄 때: 숫자표의 점으로 지금 머리 수를 보여 준다 (모자라면 점선, 남으면 표 밖으로 삐죽) */
  heads: number | null;
  words: NestWord[];
  onHead: (id: string) => void;
  onCubby: (spot: number) => void;
  onPillow: () => void;
  onPlant: (spot: number) => void;
  onSign: () => void;
  onParent: () => void;
  onQuilt: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Bind = (el: HTMLElement | null) => void;

/** 발바닥의 높이 (그림 칸의 위에서) */
const FEET = 0.96;

export function NestScene(p: SceneProps) {
  const { sim, layout: l, family } = p;
  const light = useLowSpec();
  const els = useRef(new Map<string, HTMLElement>());
  const binds = useRef(new Map<string, Bind>());
  /** 이름을 붙여 요소를 받아 둔다 (같은 이름이면 늘 같은 함수라 다시 그리지 않는다) */
  const bind = (key: string): Bind => {
    let fn = binds.current.get(key);
    if (!fn) {
      fn = (el) => {
        if (el) els.current.set(key, el);
        else els.current.delete(key);
      };
      binds.current.set(key, fn);
    }
    return fn;
  };
  /** 가장 크게 보일 때의 크기로 그려 두고 줄여서 쓴다 (늘리면 흐려진다) */
  const base = Math.max(l.b, l.yard[0].s, l.cubby[0].s);
  const baseRef = useRef(base);
  baseRef.current = base;
  const front = useRef(p.glow);
  front.current = p.glow;
  const quiltH = quiltHeight(l, p.home);
  const quiltRef = useRef(quiltH);
  quiltRef.current = quiltH;

  useLayoutEffect(() => {
    sim.still = reducedMotion();
    const draw = (now: number) => {
      if (!sim.layout) return;
      const size = baseRef.current;
      for (const b of sim.bodies) {
        const el = els.current.get(b.f.id);
        if (!el) continue;
        const q = clamp(b.q, -0.3, 0.34);
        const k = (b.s / size) * Math.max(0, b.show);
        // 바닥을 딛고 있으면 발밑을, 뛰는 중이면 몸 가운데를 축으로 돈다
        const mid = b.z === Z.air ? 0.45 * b.s : 0;
        const y = b.y - b.lift * b.s - FEET * size;
        el.style.transform = `translate3d(${(b.x - size / 2).toFixed(2)}px,${(y - mid).toFixed(2)}px,0) rotate(${b.r.toFixed(4)}rad) translate3d(0,${mid.toFixed(2)}px,0) scale(${(k * (1 + q * 0.7)).toFixed(4)},${(k * (1 - q)).toFixed(4)})`;
        // 빛나는 머리는 옆자리보다 앞에 (빛이 가리지 않게)
        const z = String(b.z + (b.z < Z.yard && front.current.has(b.f.id) ? 1 : 0));
        if (el.style.zIndex !== z) el.style.zIndex = z;
        const seen = b.show > 0.01 && b.x > -9000 ? "visible" : "hidden";
        if (el.style.visibility !== seen) el.style.visibility = seen;
      }
      const quilt = els.current.get("quilt");
      if (quilt) {
        const on = sim.cover > 0.002 ? "visible" : "hidden";
        if (quilt.style.visibility !== on) quilt.style.visibility = on;
        if (sim.cover > 0.002) {
          const t = now / 1000;
          const w = sim.still ? 0 : sim.stir;
          quilt.style.transform = `translate3d(${(Math.sin(t * 27) * 3.4 * w).toFixed(2)}px,${((1 - sim.cover) * quiltRef.current).toFixed(2)}px,0) scale(${(1 + Math.sin(t * 19) * 0.012 * w).toFixed(4)},${(1 + Math.sin(t * 23 + 1) * 0.03 * w).toFixed(4)})`;
        }
      }
    };
    draw(performance.now());
    return runScene((dt, now) => {
      sim.advance(dt);
      draw(now);
    });
  }, [sim]);

  const vacant = sim.vacant;
  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <Layer z={2}>
        <Backdrop l={l} family={family} />
      </Layer>

      {/* 자고 있는 어른 */}
      <div
        data-parent={p.parent}
        onPointerDown={p.onParent}
        className="absolute cursor-pointer"
        style={{ left: l.parent.x - l.parent.s / 2, top: l.parent.y, width: l.parent.s, height: l.parent.s, zIndex: 10 }}
      >
        <Parent family={family} state={p.parent} gaze={p.gaze} popped={p.popped} s={l.parent.s} />
      </div>

      <At l={l} z={11}>
        <NestBack l={l} family={family} />
      </At>
      {p.beds
        ? Array.from({ length: p.home }, (_, i) => {
            const at = bedAt(l, p.home, i);
            return (
              <div
                key={i}
                data-bed={i}
                data-vacant={vacant.includes(i)}
                onPointerDown={p.onPillow}
                className="absolute"
                style={{ left: at.x - at.s / 2, top: at.y - FEET * at.s, width: at.s, height: at.s, zIndex: 13 }}
              >
                <Pillow color={CAP_COLORS[i % CAP_COLORS.length]} vacant={vacant.includes(i)} lit={p.lit && vacant.includes(i)} />
              </div>
            );
          })
        : null}
      {p.beds ? null : (
        <At l={l} z={16}>
          <NestMound l={l} family={family} />
        </At>
      )}

      {/* 이불: 둥지 앞 테두리에서 올라온다 */}
      <div className="pointer-events-none absolute overflow-hidden" style={{ left: l.cx - l.nest.w / 2 - 16, top: l.rim - quiltH, width: l.nest.w + 32, height: quiltH + l.nest.h * 0.3, zIndex: 22 }}>
        <div ref={bind("quilt")} data-quilt onPointerDown={p.onQuilt} className="pointer-events-auto absolute" style={{ left: 16 + l.nest.w * 0.01, top: l.b * 0.1, visibility: "hidden", willChange: "transform", transformOrigin: "50% 100%" }}>
          <Quilt l={l} family={family} />
        </div>
      </div>

      <At l={l} z={24}>
        <NestFront l={l} family={family} />
      </At>
      <Sign l={l} n={p.home} heads={p.heads} knock={p.knock} onPress={p.onSign} />

      {l.yard.map((seat, i) => (
        <div key={i} className="absolute left-0 top-0" style={{ zIndex: 30 }}>
          <Plant family={family} seat={seat} taken={sim.taken(i)} sway={p.sway?.spot === i ? p.sway.id : 0} />
          <span
            data-plant={i}
            onPointerDown={() => p.onPlant(i)}
            className="absolute cursor-pointer"
            style={{ left: seat.x - seat.s * 0.98, top: seat.y - seat.s * 0.86, width: seat.s * 0.72, height: seat.s * 0.9 }}
          />
        </div>
      ))}

      <Layer z={36}>
        <Shelf l={l} family={family} />
      </Layer>

      {sim.bodies.map((b) => {
        const id = b.f.id;
        const glows = p.glow.has(id);
        const cap = sim.capped(b) ? sim.capOf(b) : null;
        return (
          <div
            key={id}
            ref={bind(id)}
            data-head={id}
            data-at={b.at}
            className="pointer-events-none absolute left-0 top-0"
            style={{ width: base, height: base, transformOrigin: `50% ${FEET * 100}%`, willChange: "transform", visibility: "hidden" }}
          >
            {glows ? <span className="nest-glow" /> : null}
            <div className={`absolute inset-0 ${p.wag.has(id) || glows ? "nest-wag" : ""}`}>
              {b.f.kind === "baby" ? (
                <Baby family={family} mood={p.moods[id] ?? "idle"} look={LOOKING[b.f.who % LOOKING.length]} cap={cap === null ? null : CAP_COLORS[cap % CAP_COLORS.length]} gift={b.gift && (b.at === "yard" || p.gifts || !sim.seated(b))} raise={p.gifts} light={light} />
              ) : (
                <Toy kind={b.f.who} family={family} dressed={sim.seated(b)} cap={cap === null ? null : CAP_COLORS[cap % CAP_COLORS.length]} />
              )}
            </div>
            {/* 누르는 곳: 옆 머리와 겹치지 않게 얼굴만 */}
            {b.at === "cubby" ? null : (
              <span onPointerDown={() => p.onHead(id)} className="pointer-events-auto absolute cursor-pointer" style={{ left: "14%", right: "14%", top: "2%", bottom: "4%" }} />
            )}
            <AnimatePresence>{p.tags[id] ? <Tag key="tag" n={p.tags[id]} s={base} wide={base / l.b} /> : null}</AnimatePresence>
          </div>
        );
      })}

      {/* 선반의 칸: 칸 전체가 눌린다 */}
      {l.cubby.map((_, i) => {
        const cols = l.shelf.cols;
        const w = (l.shelf.w - 10) / cols;
        const h = (l.shelf.h - 10) / (l.cubby.length / cols);
        return (
          <span
            key={i}
            data-cubby={i}
            onPointerDown={() => p.onCubby(i)}
            className="absolute cursor-pointer"
            style={{ left: l.shelf.x + 5 + (i % cols) * w, top: l.shelf.y + 5 + Math.floor(i / cols) * h, width: w, height: h, zIndex: 41 }}
          />
        );
      })}

      <AnimatePresence>
        {p.words.map((w) => (
          <Word key={w.id} w={w} l={l} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** 이불의 높이: 뒷줄까지 앉으면 머리 두 층을 덮는다 */
function quiltHeight(l: NestLayout, home: number): number {
  return l.b * (home + 1 > 5 ? 1.62 : 1.14);
}

/** 아기마다 조금씩 다른 곳을 본다 */
const LOOKING: readonly Look[] = [
  { x: 0.6, y: 0.1 },
  { x: -0.6, y: 0.2 },
  { x: 0.2, y: -0.5 },
  { x: -0.5, y: -0.3 },
  { x: 0.5, y: -0.4 },
];

function Layer({ z, children }: { z: number; children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: z }}>
      {children}
    </div>
  );
}

/** 원점이 둥지 앞 테두리의 가운데인 그림 */
function At({ l, z, children }: { l: NestLayout; z: number; children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute h-0 w-0" style={{ left: l.cx, top: l.rim, zIndex: z }}>
      {children}
    </div>
  );
}

/* ---------- 어른 ---------- */

const Parent = memo(function Parent({ family, state, gaze, popped, s }: { family: NestFamily; state: NestParent; gaze: number; popped: boolean; s: number }) {
  const asleep = state === "sleep";
  const beak = family === "hen" || family === "penguin";
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ originX: 0.5, originY: 0.92 }}
      initial={false}
      animate={{ rotate: asleep ? -5 : state === "hmm" ? 9 : 0, y: asleep ? s * 0.03 : state === "wow" ? -s * 0.05 : 0, scale: state === "glad" ? 1.03 : 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 14 }}
    >
      <div className={`absolute inset-0 ${asleep ? "nest-breathe" : ""}`}>
        <Critter spec={LOOKS[family].parent} mood={PARENT_MOOD[state]} look={state === "count" ? { x: gaze, y: 0.85 } : { x: 0, y: 0.7 }} still />
        {asleep ? (
          <>
            {popped ? null : <span className="nest-snot" style={{ left: "53%", top: beak ? "50%" : "49%", width: s * 0.16, height: s * 0.16 }} />}
            {[0, 1, 2].map((i) => (
              <span key={i} className="nest-z" style={{ left: `${70 + i * 5}%`, top: `${17 - i * 7}%`, fontSize: s * (0.09 + i * 0.022), animationDelay: `${-3.2 + i * 0.85}s` }}>
                Z
              </span>
            ))}
          </>
        ) : null}
      </div>
    </motion.div>
  );
});

/* ---------- 머리들 ---------- */

/** 모자가 놓이는 자리 */
const CAP_AT: Record<NestFamily, readonly [x: number, y: number, k: number]> = {
  hen: [50, 27, 0.94],
  bear: [50, 25, 0.8],
  cat: [50, 25, 0.8],
  penguin: [50, 27, 0.88],
  rabbit: [50, 26, 0.8],
};

const Baby = memo(function Baby({ family, mood, look, cap, gift, raise, light }: { family: NestFamily; mood: Mood; look: Look; cap: string | null; gift: boolean; raise: boolean; light: boolean }) {
  const { baby, gift: emoji } = LOOKS[family];
  const [x, y, k] = CAP_AT[family];
  return (
    <>
      <span className="absolute inset-0">{baby ? <Critter spec={baby} mood={mood} look={look} still /> : <ChickArt mood={light && mood === "happy" ? "idle" : mood} look={look} still />}</span>
      {cap ? (
        <svg viewBox="0 0 100 100" className="absolute inset-0 overflow-visible" aria-hidden focusable="false">
          <g className="nest-dress">
            <Nightcap color={cap} x={x} y={y} k={k} />
          </g>
        </svg>
      ) : null}
      <AnimatePresence>
        {gift ? (
          <motion.span
            key="gift"
            className="absolute leading-none"
            style={{ left: raise ? "50%" : "-10%", top: raise ? "-46%" : "42%", x: raise ? "-50%" : 0, fontSize: raise ? "3.4em" : "3em", originY: 1 }}
            initial={{ scale: 0.3 }}
            animate={{ scale: 1, rotate: raise ? [0, -9, 9, 0] : -10 }}
            exit={{ scale: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 420, damping: 15 }}
          >
            <Glyph emoji={emoji} mood="happy" />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </>
  );
});

const Toy = memo(Fake);

/** 몇 번째인지 */
function Tag({ n, s, wide }: { n: number; s: number; wide: number }) {
  const size = Math.max(26 * wide, s * 0.36);
  return (
    <motion.span
      className="pointer-events-none absolute flex items-center justify-center rounded-full border-white text-white shadow-md"
      style={{
        left: s / 2 - size / 2,
        top: -size * 0.3,
        width: size,
        height: size,
        borderWidth: size * 0.08,
        fontSize: size * 0.62,
        lineHeight: 1,
        background: NUM_COLORS[(n - 1) % NUM_COLORS.length],
        WebkitTextStroke: `${size * 0.06}px rgba(74,52,38,.55)`,
        paintOrder: "stroke fill",
      }}
      initial={{ scale: 0.2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.14 } }}
      transition={{ type: "spring", stiffness: 520, damping: 17 }}
    >
      {n}
    </motion.span>
  );
}

/* ---------- 베개 ---------- */

/** 베개. 비어 있으면 잠옷 모자만 덩그러니 놓여 있고, 누울 자리가 점선으로 보인다 */
const Pillow = memo(function Pillow({ color, vacant, lit }: { color: string; vacant: boolean; lit: boolean }) {
  return (
    <>
      {lit ? <span className="nest-glow" /> : null}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden focusable="false">
        <path d="M22 24 C34 20 66 20 78 24 C86 26 88 34 86 42 C85 54 85 66 86 78 C86 86 80 88 74 87 C60 85 40 85 26 87 C20 88 14 86 14 78 C15 66 15 54 14 42 C12 34 14 26 22 24 Z" fill="#fffdf6" {...stroke} />
        <path d="M24 30 C36 27 64 27 76 30" fill="none" stroke="#e6dcc8" strokeWidth={3} strokeLinecap="round" />
        {vacant ? (
          <g>
            <circle className="nest-empty" cx={50} cy={57} r={23} fill="rgba(255,226,120,.42)" stroke={INK} strokeWidth={3} strokeDasharray="7 7" strokeLinecap="round" />
            <Nightcap color={color} x={50} y={36} k={0.84} />
          </g>
        ) : null}
      </svg>
    </>
  );
});

/* ---------- 숫자표 ---------- */

/** 우리 식구는 몇. 숫자를 아직 못 읽어도 점을 세면 된다. 도와줄 때(heads)는 점 하나가 머리 하나라, 모자라거나 남는 만큼이 보인다 */
const Sign = memo(function Sign({ l, n, heads, knock, onPress }: { l: NestLayout; n: number; heads: number | null; knock: number; onPress: () => void }) {
  const h = clamp(l.nest.h * 1.02, 44, 98);
  const cols = Math.min(5, n);
  const rows = Math.ceil(n / 5);
  const dot = h * (rows > 1 ? 0.18 : 0.22);
  const gap = dot * 0.36;
  const w = h * 0.86 + cols * (dot + gap) + h * 0.2;
  const color = NUM_COLORS[n - 1];
  const line = Math.max(1.5, dot * 0.13);
  return (
    <motion.div
      key={knock}
      data-sign={n}
      onPointerDown={onPress}
      className="absolute flex cursor-pointer items-center justify-center"
      style={{ left: l.cx - w / 2, top: l.rim + l.nest.h * 0.2, width: w, height: h, zIndex: 26, originY: l.wide ? 1 : 0, background: "#fff3d6", border: `${Math.max(3, h * 0.05)}px solid ${INK}`, borderRadius: h * 0.24, boxShadow: "0 4px 0 rgba(74,52,38,.22)" }}
      initial={knock ? { rotate: 0, scale: 1 } : false}
      animate={knock ? { rotate: [0, -7, 6, -3, 0], scale: [1, 1.18, 1.06, 1] } : {}}
      transition={{ duration: 0.55 }}
    >
      <span className="leading-none text-white" style={{ fontSize: h * 0.74, color, WebkitTextStroke: `${h * 0.045}px ${INK}`, paintOrder: "stroke fill", marginRight: h * 0.12 }}>
        {n}
      </span>
      <span className="grid" style={{ gridTemplateColumns: `repeat(${cols}, ${dot}px)`, gap }}>
        {Array.from({ length: n }, (_, i) => {
          const empty = heads !== null && i >= heads;
          return <span key={i} className={`rounded-full ${empty ? "nest-empty" : ""}`} style={{ width: dot, height: dot, background: empty ? "#fff" : color, border: `${line}px ${empty ? "dashed" : "solid"} ${INK}` }} />;
        })}
      </span>
      {heads !== null && heads > n ? (
        <span className="nest-wag absolute top-1/2 flex" style={{ left: "100%", gap, marginLeft: h * 0.08, marginTop: -h * 0.15 }}>
          {Array.from({ length: heads - n }, (_, i) => (
            <span key={i} className="rounded-full" style={{ width: h * 0.3, height: h * 0.3, background: color, border: `${line}px solid ${INK}` }} />
          ))}
        </span>
      ) : null}
    </motion.div>
  );
});

/* ---------- 말 ---------- */

function Word({ w, l }: { w: NestWord; l: NestLayout }) {
  const pop = {
    initial: { scale: 0.3, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.8, opacity: 0, transition: { duration: 0.16 } },
    transition: { type: "spring", stiffness: 430, damping: 16 } as const,
  };
  const ps = l.parent.s;
  if (w.kind === "big")
    return (
      <motion.span
        {...pop}
        className="pointer-events-none absolute whitespace-nowrap leading-none"
        style={{ left: l.wide ? l.parent.x - ps * 0.6 : l.cx, top: l.wide ? l.parent.y + ps * 0.36 : l.yard[0].y - l.yard[0].s * 0.5, zIndex: 50, x: "-50%", y: "-50%", fontSize: clamp(l.b * 0.56, 32, 78), color: "#ff6f91", WebkitTextStroke: "9px #fff", paintOrder: "stroke fill" }}
      >
        {w.text}
      </motion.span>
    );
  const size = clamp(ps * 0.12, 20, 38);
  const x = Math.min(l.parent.x + ps * 0.3, l.w - size * 4.1);
  return (
    <motion.span
      {...pop}
      className="pointer-events-none absolute whitespace-nowrap rounded-full bg-white leading-none text-slate-700 shadow-lg"
      style={{ left: x, top: Math.max(4, l.parent.y + ps * 0.08), zIndex: 50, padding: `${size * 0.4}px ${size * 0.66}px`, fontSize: size, originX: 0, originY: 1 }}
    >
      {w.text}
      <span className="absolute left-0 top-full h-0 w-0 border-l-[4px] border-r-[14px] border-t-[14px] border-l-transparent border-r-transparent border-t-white" style={{ marginLeft: size * 0.5, marginTop: -3, transform: "rotate(20deg)" }} />
    </motion.span>
  );
}
