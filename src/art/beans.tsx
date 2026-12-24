import { AnimatePresence, motion } from "framer-motion";
import { memo, useLayoutEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { reducedMotion } from "../fx/bus";
import { BED, HALF, PACK, podWide, type Bean, type Beanstalk, type BeanLayout, type BeanPart, type BeanPod, type BeanStory } from "../lib/beans";
import type { BeanPlace } from "../lib/data";
import "./beans.css";
import { Clouds, FarGround, Ground, LOOKS, Overview, Peak, Sky, UP, rowBox, skyLift, unit } from "./beanPlaces";
import { Chick } from "./Chick";
import { Piece } from "./compareFriends";
import { Face, Shine } from "./Face";
import { Glyph } from "./Glyph";
import { Svg, Tube } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps, Look, Mood } from "./types";

/*
 * 쑥쑥 콩나무의 그림: 콩 친구들 · 긴 잎과 꽃봉오리 · 깍지 침대 · 줄기 · 병아리가 탄 잎 (배경과 전체 보기는 beanPlaces).
 * 자리와 출렁임은 lib/beans 가 한 순간씩 셈하고, 여기서는 그 값을 요소의 transform 에 바로 적는다
 * (React 로 다시 그리는 것은 표정 · 모자 · 숫자 · 빛처럼 가끔 바뀌는 것뿐이다).
 * 겹치는 차례(뒤에서 앞으로): 하늘 1 · 꼭대기 2 · 구름과 하늘 친구 3 · 먼 언덕 4 · 깍지가 달린 덩굴 9 · 줄기 10 · 병아리 잎의 줄기 12 · 땅 14 ·
 * 잎 뒤 20 · 활짝 핀 꽃 21 · 잎의 콩 22 · 잎 앞과 꽃봉오리 24 · 밤 28 · 깍지 뒤 30 · 침대의 콩 32 · 깍지 앞 34 ·
 * 병아리 45 · 병아리 머리 위의 콩 47 · 뛰는 콩 48 · 글씨 50 · 전체 보기 70 · 층마다의 줄 71 · 내려오는 콩 72~
 */

/* ---------- 콩 ---------- */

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

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

const BODY = "M48 7 C 69 4 85 18 87 38 C 88 50 85 57 87 67 C 89 86 73 96 52 96 C 28 97 12 85 13 64 C 13 54 18 48 17 38 C 16 20 30 9 48 7 Z";

/** 콩 하나: 자면 눈을 감고, 모자를 쓰면 새싹이 모자 속으로 들어간다 */
export const BeanArt = memo(function BeanArt({ kind, mood = "idle", cap = -1, look, arms = "down" }: { kind: number; mood?: Mood; cap?: number; look?: Look; arms?: "up" | "down" }) {
  const c = BEAN_KINDS[kind % BEAN_KINDS.length];
  const hat = cap >= 0 ? CAPS[cap % CAPS.length] : null;
  const up = arms === "up";
  return (
    <Svg>
      {hat ? null : (
        <g>
          <path d="M50 10 C 51 2 49 -2 50 -7" fill="none" stroke={INK} strokeWidth={LINE * 2.2} strokeLinecap="round" />
          <path d="M50 -6 C 42 -20 28 -18 25 -9 C 32 -2 43 0 50 -6 Z" fill="#8fd763" {...thin} />
          <path d="M50 -6 C 56 -22 71 -21 75 -12 C 69 -3 58 0 50 -6 Z" fill="#b2e886" {...thin} />
          <path d="M50 10 C 51 2 49 -2 50 -7" fill="none" stroke="#7ac74f" strokeWidth={LINE * 1.1} strokeLinecap="round" />
        </g>
      )}
      <Tube d={up ? "M19 60 Q4 52 6 36" : "M18 62 Q6 67 9 77"} color={c.body} w={5} />
      <Tube d={up ? "M83 60 Q97 52 95 36" : "M84 62 Q95 67 92 77"} color={c.body} w={5} />
      <ellipse cx="37" cy="95" rx="10" ry="5" fill={c.dark} {...thin} />
      <ellipse cx="64" cy="95" rx="10" ry="5" fill={c.dark} {...thin} />
      <path d={BODY} fill={c.body} {...stroke} />
      <path d="M30 88 C 46 95 74 92 81 72 C 82 88 66 93 52 93 C 42 93 35 91 30 88 Z" fill={c.dark} opacity={0.42} />
      <ellipse cx="52" cy="76" rx="19" ry="11" fill={c.light} opacity="0.75" />
      <Shine x={30} y={27} rx={5} ry={9} />
      <Face x={51} y={47} s={1.02} mood={mood} look={look} mouth={"beak" in c ? "beak" : "mouth"} />
      {hat ? <Nightcap main={hat.main} light={hat.light} /> : null}
    </Svg>
  );
});

function Nightcap({ main, light }: { main: string; light: string }) {
  return (
    <g>
      <path d="M19 27 C 19 4 40 -13 62 -12 C 84 -11 99 4 101 24 C 92 14 84 15 82 27 Z" fill={main} {...stroke} />
      <path d="M36 4 q4 -6 11 -9 M58 -3 q7 -1 12 2" fill="none" stroke={light} strokeWidth={4.6} strokeLinecap="round" />
      <circle cx="102" cy="28" r="8.5" fill="#fff" {...thin} />
      <rect x="13" y="19" width="75" height="15" rx="7.5" fill="#fff" {...thin} />
    </g>
  );
}

/* ---------- 장면 ---------- */

type Bind = (el: HTMLElement | null) => void;

interface SceneProps {
  sim: Beanstalk;
  story: BeanStory;
  layout: BeanLayout;
  place: BeanPlace;
  /** 콩의 종류 */
  kind: number;
  /** 콩 · 깍지 · 잎이 바뀔 때마다 커진다 (다시 그린다) */
  rev: number;
  /** 콩마다 잠깐 짓는 표정 · 모두 신났다 · 병아리의 표정 */
  moods: Record<string, Mood>;
  cheer: boolean;
  chick: Mood;
  /** 꽃봉오리를 누를 수 있다 · 빛나는 이음매 · 누르고 있는 이음매 */
  buds: boolean;
  glowJoint: number | null;
  press: number | null;
  /** 눌러야 할 깍지가 빛난다 */
  glowPods: readonly number[];
  /** 깍지마다의 숫자표 · 잎의 숫자표 */
  plates: Record<number, number>;
  whole: number | null;
  /** 빈 침대나 빈자리가 깜빡인다 */
  gap: boolean;
  /** 콩나무 전체 보기 · 콩이 지나가서 드러난 층 */
  over: boolean;
  lit: readonly number[];
  word: { id: number; text: string } | null;
  onLeafDown: (x: number) => void;
  onLeafMove: (x: number) => void;
  onLeafUp: () => void;
  onPod: (id: number) => void;
  onBean: (id: string) => void;
  onChick: () => void;
  onFriend: (floor: number) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 발바닥의 높이 (그림 칸의 위에서) */
const FEET = 0.5 + HALF;

export function BeanScene(p: SceneProps) {
  const { sim, layout: l, place } = p;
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

  useLayoutEffect(() => {
    sim.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    const put = (key: string, transform: string) => {
      const el = els.current.get(key);
      if (el && el.style.transform !== transform) el.style.transform = transform;
    };
    const fade = (key: string, value: number) => {
      const el = els.current.get(key);
      if (!el) return;
      const o = value < 0.01 ? "0" : value.toFixed(3);
      if (el.style.opacity !== o) el.style.opacity = o;
      const seen = o === "0" ? "hidden" : "visible";
      if (el.style.visibility !== seen) el.style.visibility = seen;
    };
    /** 층과 함께 오르내리는 배경 한 겹. 화면 밖이면 숨긴다 */
    const slide = (key: string, dy: number, span: number) => {
      const el = els.current.get(key);
      if (!el) return;
      const seen = Math.abs(dy) < span ? "visible" : "hidden";
      if (el.style.visibility !== seen) el.style.visibility = seen;
      if (seen === "visible") put(key, `translate3d(0,${dy.toFixed(1)}px,0)`);
    };
    const draw = () => {
      const now = sim.layout;
      if (!now) return;
      const { d, h, stalk, leaf, view } = now;
      const floors = Math.max(1, sim.story.turns.length);
      const { climb } = sim;
      put("sky", `translate3d(0,${((climb / floors - 1) * skyLift(now)).toFixed(1)}px,0)`);
      slide("far", climb * h * 0.72, h * 0.9);
      slide("ground", climb * h, h * 0.98);
      for (let k = 0; k <= floors; k++) slide(`air${k}`, (climb - k) * h * 0.86, h + UP);
      slide("peak", (climb - floors) * h * 0.9, h + UP);
      put("stalk", `translate3d(0,${sim.low.toFixed(1)}px,0)`);
      put("vine", `translate3d(0,${(((climb * h) % (h / 2)) - h / 2).toFixed(1)}px,0)`);
      for (const f of sim.leaves) {
        const y = leaf.y + sim.drop(f) + sim.low + f.dip * 0.09 * d;
        const at = `translate3d(${stalk.x.toFixed(1)}px,${y.toFixed(2)}px,0) rotate(${(f.r * 0.1).toFixed(4)}rad) scale(${f.show.toFixed(3)})`;
        for (const part of ["back", "bloom", "front"]) put(`leaf${f.id}:${part}`, at);
      }
      for (const q of sim.pods) {
        const y = q.y + sim.drop(q) + q.dip * 0.08 * d;
        const at = `translate3d(${q.x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(q.r * 0.1).toFixed(4)}rad) scale(${q.show.toFixed(3)})`;
        put(`pod${q.id}:back`, at);
        put(`pod${q.id}:front`, at);
        put(`pod${q.id}:vine`, `translate3d(${q.x.toFixed(2)}px,${(q.y + sim.drop(q)).toFixed(2)}px,0) scale(${q.show.toFixed(3)})`);
      }
      fade("night", sim.night * 0.62);
      put("chick", `scale(${(1 + sim.duck * 0.5).toFixed(3)},${(1 - sim.duck).toFixed(3)})`);
      // 전체 보기: 꼭대기를 가운데로 물러난다
      fade("view", Math.min(1, sim.zoom * 1.6));
      if (sim.zoom > 0) {
        const k = 1 + (1 - sim.zoom) * (1 / view.k - 1) * 0.5;
        put("view", `translate3d(0,${((1 - sim.zoom) * (leaf.y - view.top) * 0.8).toFixed(1)}px,0) scale(${k.toFixed(3)})`);
      }
      for (const b of sim.beans) {
        const el = els.current.get(b.id);
        if (!el) continue;
        const q = clamp(b.q, -0.3, 0.34);
        const kx = b.k * b.show * (1 + q * 0.7);
        const ky = b.k * b.show * (1 - q);
        // 딛고 있으면 발밑을, 날거나 줄기를 타는 중이면 몸 가운데를 축으로 돈다
        const mid = b.at === "air" || b.at === "vine" ? HALF * d * b.k : 0;
        const y = b.y + HALF * d * b.k - FEET * d - mid;
        el.style.transform = `translate3d(${(b.x - d / 2).toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${b.r.toFixed(4)}rad) translate3d(0,${mid.toFixed(2)}px,0) scale(${kx.toFixed(3)},${ky.toFixed(3)})`;
        const z = String(b.z);
        if (el.style.zIndex !== z) el.style.zIndex = z;
        const taps = b.at === "chick" || b.at === "ground" ? "auto" : "none";
        if (el.style.pointerEvents !== taps) el.style.pointerEvents = taps;
      }
    };
    const loop = (t: number) => {
      sim.advance(Math.max(0, (t - last) / 1000));
      last = t;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sim]);

  const { d } = l;
  const { n, ask, signs, turns } = p.story;
  const floors = Math.max(1, turns.length);
  const box = useRef<HTMLDivElement>(null);
  const at = (e: PointerEvent) => e.clientX - (box.current?.getBoundingClientRect().left ?? 0);
  const finger = useRef<number | null>(null);
  const g = unit(l);
  const moodOf = (b: Bean): Mood => {
    if (b.asleep) return "sleepy";
    const now = p.moods[b.id];
    if (now) return now;
    if (p.cheer) return "cheer";
    // 튕겨서 날아가는 동안은 깜짝, 병아리 위에서는 갸우뚱
    if (b.at === "air") return b.to === "chick" ? "surprised" : "happy";
    return b.at === "bed" ? "happy" : b.at === "chick" ? "hmm" : "idle";
  };

  return (
    <div ref={box} data-rev={p.rev} className="absolute inset-0" style={{ touchAction: "none" }}>
      <div ref={bind("sky")} className="pointer-events-none absolute inset-x-0" style={{ top: -UP, zIndex: 1, height: l.h + UP + skyLift(l), willChange: "transform" }}>
        <Sky l={l} place={place} />
      </div>
      <Layer z={2} bind={bind("peak")}>
        <Peak l={l} place={place} />
      </Layer>
      {Array.from({ length: floors + 1 }, (_, k) => (
        <Layer key={k} z={3} bind={bind(`air${k}`)}>
          <Clouds l={l} place={place} floor={k} />
          {k > 0 && k < floors ? (
            <Friend l={l} size={g * 0.92} side={k % 2 ? 1 : -1} emoji={LOOKS[place].friends[(k - 1) % 2]} onPress={() => p.onFriend(k)} />
          ) : null}
        </Layer>
      ))}
      <Layer z={4} bind={bind("far")}>
        <FarGround l={l} place={place} />
      </Layer>
      <Layer z={14} bind={bind("ground")}>
        <Ground l={l} place={place} />
      </Layer>

      {/* 줄기: 잎의 아래쪽만 보인다. 자라면 무늬가 아래로 흐른다 */}
      <div
        ref={bind("stalk")}
        className="pointer-events-none absolute overflow-hidden"
        style={{ left: l.stalk.x - 90, width: 180, top: l.leaf.y, height: l.h + 40, zIndex: 10, willChange: "transform" }}
      >
        <div ref={bind("vine")} className="absolute inset-x-0 top-0" style={{ willChange: "transform" }}>
          <Stalk w={l.stalk.w} h={l.h} />
        </div>
      </div>
      <Perch l={l} />

      {sim.leaves.map((f) => (
        <Leaf
          key={f.id}
          l={l}
          n={n}
          bind={bind}
          id={f.id}
          seats={ask === "join" && f.ride}
          press={f.ride ? p.press : null}
          buds={p.buds && f.ride}
          glow={f.ride ? p.glowJoint : null}
          bloom={f.ride && sim.bloom ? sim.bloom.at : null}
          whole={f.ride ? p.whole : null}
          gap={p.gap}
        />
      ))}

      {/* 잎과 그 위의 콩: 어디를 눌러도 가장 가까운 꽃봉오리를 누른 것으로 친다 */}
      <div
        data-leaf
        className="absolute cursor-pointer"
        style={{ left: Math.max(0, l.leaf.x - 10), width: Math.min(l.w, l.leaf.w + 20), top: l.leaf.y - 1.3 * d, height: 2.05 * d, zIndex: 26, touchAction: "none" }}
        onPointerDown={(e) => {
          if (finger.current !== null) return;
          finger.current = e.pointerId;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // 이미 뗀 손가락: 잡지 않아도 놀이는 된다
          }
          p.onLeafDown(at(e));
        }}
        onPointerMove={(e) => e.pointerId === finger.current && p.onLeafMove(at(e))}
        onPointerUp={(e) => {
          if (e.pointerId !== finger.current) return;
          finger.current = null;
          p.onLeafUp();
        }}
        onPointerCancel={(e) => {
          if (e.pointerId !== finger.current) return;
          finger.current = null;
          p.onLeafUp();
        }}
      />

      {/* 밤: 콩들이 깍지에서 자는 동안 */}
      <div ref={bind("night")} className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: -UP, zIndex: 28, opacity: 0, visibility: "hidden", background: "linear-gradient(180deg,#141a52 0%,#262a72 55%,#3a3a86 100%)", willChange: "opacity" }}>
        <NightSky w={l.w} h={l.h + UP} g={g} />
      </div>

      {sim.pods.map((q) => (
        <Pod
          key={q.id}
          l={l}
          pod={q}
          bind={bind}
          spot={sim.spot(q)}
          signs={signs}
          asleep={sim.beans.some((b) => b.pod === q.id && b.at === "bed" && b.asleep)}
          taken={sim.beans.filter((b) => b.pod === q.id && (b.at === "bed" || (b.at === "air" && b.to === "bed"))).map((b) => b.bed)}
          plate={p.plates[q.id] ?? null}
          glow={p.glowPods.includes(q.id)}
          gap={p.gap && ask !== "join"}
          onPress={() => p.onPod(q.id)}
        />
      ))}

      {sim.beans.map((b) => (
        <div
          key={b.id}
          ref={bind(b.id)}
          data-bean={b.id}
          data-at={b.at}
          onPointerDown={() => p.onBean(b.id)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{ width: d, height: d, transformOrigin: `50% ${FEET * 100}%`, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          <BeanArt
            kind={p.kind}
            mood={moodOf(b)}
            cap={b.cap}
            arms={b.at === "air" || b.at === "chick" || (p.cheer && b.at !== "bed") ? "up" : "down"}
          />
        </div>
      ))}

      {/* 병아리 */}
      <button
        aria-label="병아리"
        data-chick
        onPointerDown={p.onChick}
        className="absolute block border-0 bg-transparent p-0"
        style={{ left: l.chick.x - l.chick.s / 2, top: l.chick.y - l.chick.s * 0.97, width: l.chick.s, height: l.chick.s, zIndex: p.over ? 78 : 45, "--zzz": "#fff" } as CSSProperties}
      >
        <span ref={bind("chick")} className="block h-full w-full" style={{ transformOrigin: "50% 96%" }}>
          <span className="block leading-none" style={{ fontSize: l.chick.s / 1.15 }}>
            <Chick mood={p.chick} />
          </span>
        </span>
      </button>

      <div ref={bind("view")} className="pointer-events-none absolute inset-0" style={{ zIndex: 70, opacity: 0, visibility: "hidden", transformOrigin: `50% ${l.view.top}px`, willChange: "transform,opacity" }}>
        {p.over ? (
          <>
            <Overview l={l} place={place} />
            {sim.rows.map((parts, i) => (
              <Row key={i} l={l} i={i} parts={parts} lit={p.lit.includes(i)} />
            ))}
          </>
        ) : null}
      </div>

      <AnimatePresence>
        {p.word ? (
          <motion.span
            key={p.word.id}
            className="pointer-events-none absolute whitespace-nowrap leading-none"
            style={{
              left: l.w / 2,
              top: l.leaf.y + (l.wide ? 1.35 : 1.7) * d,
              zIndex: 50,
              x: "-50%",
              y: "-50%",
              fontSize: clamp(Math.min(l.w * 0.13, l.h * 0.16), 34, 88),
              color: LOOKS[place].word,
              WebkitTextStroke: "9px #fff",
              paintOrder: "stroke fill",
            }}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.16 } }}
            transition={{ type: "spring", stiffness: 430, damping: 16 }}
          >
            {p.word.text}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Layer({ z, bind, children }: { z: number; bind?: Bind; children: ReactNode }) {
  return (
    <div ref={bind} className="pointer-events-none absolute inset-0" style={{ zIndex: z, willChange: bind ? "transform" : undefined }}>
      {children}
    </div>
  );
}

/** 하늘에서 만나는 친구. 누르면 한 바퀴 돈다 */
function Friend({ l, size, side, emoji, onPress }: { l: BeanLayout; size: number; side: number; emoji: string; onPress: () => void }) {
  const spin = useRef<HTMLSpanElement>(null);
  const x = side > 0 ? l.w * (l.wide ? 0.93 : 0.82) : l.w * (l.wide ? 0.3 : 0.62);
  const y = l.h * (l.wide ? (side > 0 ? 0.2 : 0.86) : 0.7);
  return (
    <button
      aria-label="하늘 친구"
      className="pointer-events-auto absolute block border-0 bg-transparent p-0"
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      onPointerDown={() => {
        onPress();
        spin.current?.animate([{ transform: "rotate(0) scale(1)" }, { transform: "rotate(200deg) scale(1.25)" }, { transform: "rotate(360deg) scale(1)" }], { duration: 620, easing: "ease-out" });
      }}
    >
      <span ref={spin} className="block">
        <span className="bean-float block leading-none" style={{ fontSize: size / 1.15 }}>
          <Glyph emoji={emoji} mood="happy" className="block" />
        </span>
      </span>
    </button>
  );
}

const NightSky = memo(function NightSky({ w, h, g }: { w: number; h: number; g: number }) {
  const at = (i: number, k: number) => ((i * k * 37) % 100) / 100;
  return (
    <svg className="absolute left-0 top-0 overflow-visible" width={w} height={h} aria-hidden>
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} cx={at(i + 1, 1.7) * w} cy={at(i + 1, 2.9) * h * 0.95} r={1.6 + at(i, 1.3) * 2.6} fill="#fff6cf" />
      ))}
      <g transform={`translate(${w * 0.86} ${UP + g * 0.5}) scale(${g / 100})`}>
        <path d="M12 -38 A 39 39 0 1 0 36 22 A 31 31 0 0 1 12 -38 Z" fill="#ffe9a8" />
      </g>
    </svg>
  );
});

/* ---------- 줄기 ---------- */

/** 줄기의 무늬. 반 층(h/2)마다 되풀이되어서, 얼마나 자라도 이어진다 */
const Stalk = memo(function Stalk({ w, h }: { w: number; h: number }) {
  const P = h / 2;
  const H = P * 3 + 40;
  const x = (y: number) => 90 + Math.sin((y / P) * Math.PI * 2) * w * 0.18;
  let d = "";
  for (let y = 0; y <= H; y += 12) d += `${y ? "L" : "M"}${x(y).toFixed(1)} ${y} `;
  const k = w / 30;
  const round = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className="block overflow-visible" width={180} height={H} aria-hidden>
      {Array.from({ length: 6 }, (_, i) => {
        const y = (i + 0.62) * (P / 2);
        const side = i % 2 ? 1 : -1;
        return (
          <g key={i} transform={`translate(${x(y) + side * w * 0.3} ${y}) scale(${side * k} ${k})`}>
            {i % 4 < 2 ? (
              <>
                <path d="M0 0 C 10 -26 36 -34 58 -20 C 50 6 22 14 0 0 Z" fill="#8fd763" {...stroke} strokeWidth={3} />
                <path d="M6 -3 Q26 -14 44 -16" fill="none" stroke="#5fae45" strokeWidth={2.6} {...round} />
              </>
            ) : (
              <path d="M0 0 C 18 -4 30 6 27 17 C 24 26 11 23 14 14 C 16 9 22 11 21 15" fill="none" stroke="#5fae45" strokeWidth={4.4} {...round} />
            )}
          </g>
        );
      })}
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 5} {...round} />
      <path d={d} fill="none" stroke="#7ac74f" strokeWidth={w} {...round} />
      <path d={d} fill="none" stroke="#5fae45" strokeWidth={w * 0.26} transform={`translate(${w * 0.3} 0)`} {...round} />
      <path d={d} fill="none" stroke="#b8ea8c" strokeWidth={w * 0.2} transform={`translate(${-w * 0.24} 0)`} {...round} />
    </svg>
  );
});

/** 병아리가 탄 잎: 줄기에서 뻗어 나온다 */
const Perch = memo(function Perch({ l }: { l: BeanLayout }) {
  const { chick: c, stalk, h, w } = l;
  const y = c.y - c.s * 0.02;
  const half = c.s * 0.57;
  const from = Math.min(h - 6, y - c.s * 0.16);
  const line = Math.max(2, c.s * 0.028);
  const arm = `M${stalk.x} ${from} C ${stalk.x - (stalk.x - c.x) * 0.4} ${from + c.s * 0.02} ${c.x + half * 1.5} ${y + c.s * 0.04} ${c.x + half * 0.8} ${y}`;
  const thick = Math.max(7, stalk.w * 0.42);
  return (
    <>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{ zIndex: 12 }} width={w} height={h} aria-hidden>
        <path d={arm} fill="none" stroke={INK} strokeWidth={thick + line * 1.6} strokeLinecap="round" />
        <path d={arm} fill="none" stroke="#7ac74f" strokeWidth={thick} strokeLinecap="round" />
      </svg>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{ zIndex: 44 }} width={w} height={h} aria-hidden>
        <path
          d={`M${c.x - half} ${y} C ${c.x - half * 0.6} ${y - c.s * 0.13} ${c.x + half * 0.6} ${y - c.s * 0.13} ${c.x + half} ${y} C ${c.x + half * 0.6} ${y + c.s * 0.11} ${c.x - half * 0.6} ${y + c.s * 0.11} ${c.x - half} ${y} Z`}
          fill="#8fd763"
          stroke={INK}
          strokeWidth={line}
          strokeLinejoin="round"
        />
        <path d={`M${c.x - half * 0.72} ${y + c.s * 0.01} Q${c.x} ${y - c.s * 0.05} ${c.x + half * 0.72} ${y + c.s * 0.01}`} fill="none" stroke="#5fae45" strokeWidth={line * 0.9} strokeLinecap="round" />
      </svg>
    </>
  );
});

/* ---------- 긴 잎 ---------- */

/** 꽃봉오리의 크기 (px) */
const budSize = (d: number) => clamp(d * 0.62, 24, 58);

function Leaf({
  l,
  n,
  id,
  bind,
  seats,
  press,
  buds,
  glow,
  bloom,
  whole,
  gap,
}: {
  l: BeanLayout;
  n: number;
  id: number;
  bind: (key: string) => Bind;
  seats: boolean;
  press: number | null;
  buds: boolean;
  glow: number | null;
  bloom: number | null;
  whole: number | null;
  gap: boolean;
}) {
  const { d, stalk } = l;
  const U = (l.leaf.w / 2 / d) * 100;
  const at = (i: number) => ((l.seats[i] - stalk.x) / d) * 100;
  const joints = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const mid = (j: number) => (l.seats[j - 1] + l.seats[j]) / 2 - stalk.x;
  const size = budSize(d);
  return (
    <>
      <Hang z={20} bind={bind(`leaf${id}:back`)}>
        <LeafBack d={d} U={U} split={n > 5 ? (at(4) + at(5)) / 2 : null} />
        {/* 누르고 있는 동안: 왼쪽은 산홋빛, 오른쪽은 하늘빛 (갈라질 두 편) */}
        {press !== null ? (
          <Piece u={d} box={[-U, -30, U * 2, 60]}>
            <rect x={at(0) - 46} y={-15} width={at(press - 1) - at(0) + 92} height={20} rx={10} fill={CAPS[0].main} opacity={0.8} />
            <rect x={at(press) - 46} y={-15} width={at(n - 1) - at(press) + 92} height={20} rx={10} fill={CAPS[1].main} opacity={0.8} />
          </Piece>
        ) : null}
        {seats
          ? l.seats.map((x, i) => (
              <span key={i} className={`absolute ${gap ? "bean-gap" : ""}`} style={{ left: x - stalk.x, top: 0 }}>
                <Piece u={d} box={[-50, -96, 100, 100]}>
                  <path d={BODY} transform="translate(-50 -96)" fill="rgba(255,255,255,.62)" stroke="#4f8d36" strokeWidth={4.4} strokeDasharray="9 8" strokeLinecap="round" />
                </Piece>
              </span>
            ))
          : null}
      </Hang>

      <AnimatePresence>
        {bloom !== null ? (
          <Hang key="bloom" z={21} bind={bind(`leaf${id}:bloom`)}>
            <motion.span
              className="absolute left-0 top-0 block h-0 w-0"
              style={{ x: mid(bloom), originX: 0, originY: 0 }}
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.32, 0.92, 1] }}
              exit={{ scale: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, times: [0, 0.4, 0.7, 1] }}
            >
              <Bloom d={d} />
            </motion.span>
          </Hang>
        ) : null}
      </AnimatePresence>

      <Hang z={24} bind={bind(`leaf${id}:front`)}>
        <LeafFront d={d} U={U} />
        {joints.map((j) =>
          bloom === j ? null : (
            <span
              key={j}
              data-bud={j}
              className={`absolute block ${buds && press === null ? "bean-bud" : ""}`}
              style={{ left: mid(j) - size / 2, top: 0.12 * d - size * 0.62, width: size, height: size, animationDelay: `${(j % 5) * 0.16}s` }}
            >
              {glow === j ? <span className="bean-glow absolute rounded-full" style={{ inset: -size * 0.7 }} /> : null}
              <motion.span
                className="block h-full w-full"
                style={{ originY: 0.9 }}
                animate={{ scale: press === j ? 1.55 : seats ? 0 : buds ? (glow === j ? 1.25 : 1) : 0.62 }}
                transition={{ type: "spring", stiffness: 520, damping: 17 }}
              >
                <Bud />
              </motion.span>
            </span>
          ),
        )}
        <AnimatePresence>{whole !== null ? <Plate key={whole} n={whole} x={0} y={0.5 * d} size={clamp(d * 0.62, 30, 66)} color="#3f7d28" /> : null}</AnimatePresence>
      </Hang>
    </>
  );
}

/** 셈이 transform 을 적어 주는 자리 하나 (원점이 그 자리의 가운데) */
function Hang({ z, bind, children }: { z: number; bind: Bind; children: ReactNode }) {
  return (
    <div
      ref={bind}
      className="pointer-events-none absolute left-0 top-0 h-0 w-0"
      style={{ zIndex: z, transform: "translate3d(-9999px,0,0)", willChange: "transform" }}
    >
      {children}
    </div>
  );
}

const LeafBack = memo(function LeafBack({ d, U, split }: { d: number; U: number; split: number | null }) {
  const top = `M${-U} -12 C ${-U + 44} -30 ${-U * 0.45} -24 0 -24 S ${U - 44} -30 ${U} -12 C ${U - 30} 14 ${U * 0.5} 26 0 26 S ${-U + 30} 14 ${-U} -12 Z`;
  return (
    <Piece u={d} box={[-U - 6, -36, U * 2 + 12, 70]}>
      <path d={top} fill="#aee67c" {...stroke} />
      {/* 다섯까지는 밝은 자리 (여섯부터는 다섯과 나머지로 보인다) */}
      {split !== null ? (
        <>
          <path d={`M${-U + 30} -14 C ${-U + 70} -21 ${split - 40} -20 ${split - 3} -20 V4 H${-U + 40} Z`} fill="#d9f7b5" />
          <path d={`M${split} -21 V8`} stroke="#6fb84c" strokeWidth={4} strokeLinecap="round" />
        </>
      ) : null}
    </Piece>
  );
});

const LeafFront = memo(function LeafFront({ d, U }: { d: number; U: number }) {
  const ribs = Math.max(3, Math.round(U / 46));
  return (
    <Piece u={d} box={[-U - 6, -18, U * 2 + 12, 62]}>
      <path d={`M${-U} -12 C ${-U + 40} -1 ${-U * 0.5} -2 0 -2 S ${U - 40} -1 ${U} -12 C ${U - 22} 20 ${U * 0.5} 38 0 38 S ${-U + 22} 20 ${-U} -12 Z`} fill="#7fcf52" {...stroke} />
      <path d={`M${-U + 40} 3 Q0 9 ${U - 40} 3`} fill="none" stroke="#b8ea8c" strokeWidth={4.4} strokeLinecap="round" />
      {Array.from({ length: ribs * 2 - 1 }, (_, i) => {
        const x = (i - ribs + 1) * ((U * 0.78) / ribs);
        const drop = 26 * (1 - Math.pow(Math.abs(x) / U, 2));
        return <path key={i} d={`M${x} 8 q${x < 0 ? -5 : 5} ${drop * 0.5} ${x < 0 ? -9 : 9} ${drop * 0.8}`} fill="none" stroke="#5fae45" strokeWidth={3} strokeLinecap="round" />;
      })}
    </Piece>
  );
});

const Bud = memo(function Bud() {
  return (
    <svg viewBox="-50 -62 100 100" className="block h-full w-full overflow-visible" aria-hidden>
      <path d="M0 -50 C 24 -32 32 -6 22 16 H-22 C -32 -6 -24 -32 0 -50 Z" fill="#ff8fb8" {...stroke} strokeWidth={5.4} />
      <path d="M0 -44 C 9 -24 9 -2 3 14 H-3 C -9 -2 -9 -24 0 -44 Z" fill="#ffc4da" />
      <path d="M-27 24 C -38 2 -24 -10 -16 4 Q0 -16 16 4 C 24 -10 38 2 27 24 Q0 38 -27 24 Z" fill="#6fbf45" {...stroke} strokeWidth={5.4} />
    </svg>
  );
});

/** 활짝 핀 꽃: 콩들 사이에서 팡 피어 둘로 가른다 */
const Bloom = memo(function Bloom({ d }: { d: number }) {
  return (
    <Piece u={d} box={[-60, -140, 120, 150]}>
      <path d="M0 6 C 3 -20 -3 -44 0 -70" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M0 6 C 3 -20 -3 -44 0 -70" fill="none" stroke="#7ac74f" strokeWidth={7} strokeLinecap="round" />
      <g transform="translate(0 -84)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={0} cy={-24} rx={15.5} ry={18} fill="#ff9fc2" {...stroke} transform={`rotate(${a})`} />
        ))}
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={0} cy={-20} rx={12} ry={12} fill="#ff9fc2" transform={`rotate(${a})`} />
        ))}
        <circle r={20} fill="#ffd84d" {...stroke} />
        <Face x={0} y={-3} s={0.62} mood="happy" cheeks={false} />
      </g>
    </Piece>
  );
});

/** 숫자표 (잎의 한가운데 · 깍지의 배) */
function Plate({ n, x, y, size, color }: { n: number; x: number; y: number; size: number; color: string }) {
  const w = n > 9 ? size * 1.22 : size;
  return (
    <motion.span
      data-plate={n}
      className="absolute flex items-center justify-center rounded-[34%] bg-[#fffaf0] leading-none"
      style={{ left: x - w / 2, top: y - size / 2, width: w, height: size, fontSize: size * 0.78, color, border: `${Math.max(2, size * 0.065)}px solid ${INK}`, WebkitTextStroke: `${size * 0.02}px ${color}` }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0, transition: { duration: 0.12 } }}
      transition={{ type: "spring", stiffness: 520, damping: 15 }}
    >
      <span style={{ transform: "translateY(4%)" }}>{n}</span>
    </motion.span>
  );
}

/* ---------- 깍지 침대 ---------- */

interface PodProps {
  l: BeanLayout;
  pod: BeanPod;
  bind: (key: string) => Bind;
  /** 흔들리기 전의 자리 (덩굴이 줄기까지 이어지게) */
  spot: { x: number; y: number };
  signs: boolean;
  asleep: boolean;
  /** 콩이 누운(누우러 오는) 침대 */
  taken: number[];
  plate: number | null;
  glow: boolean;
  gap: boolean;
  onPress: () => void;
}

function Pod({ l, pod: q, bind, spot, signs, asleep, taken, plate, glow, gap, onPress }: PodProps) {
  const { d } = l;
  const wide = podWide(q.beds, q.look);
  const half = wide * 50;
  const c = CAPS[q.color % CAPS.length];
  const shut = q.look === "shut";
  const step = q.look === "pack" ? PACK * 100 : BED * 100;
  const beds = shut ? [] : Array.from({ length: q.beds }, (_, i) => (i - (q.beds - 1) / 2) * step);
  const out = q.side || 1;
  return (
    <>
      <Hang z={9} bind={bind(`pod${q.id}:vine`)}>
        <PodVine d={d} dx={l.stalk.x - spot.x} dy={l.leaf.y + 0.5 * d - spot.y} />
      </Hang>
      <Hang z={30} bind={bind(`pod${q.id}:back`)}>
        {glow ? <span className="bean-glow absolute rounded-full" style={{ left: -(wide / 2 + 0.55) * d, width: (wide + 1.1) * d, top: -1.6 * d, height: 2.6 * d }} /> : null}
        <Pop key={q.look + (q.loose ? "loose" : "")}>
          {shut ? q.burst ? <Lid d={d} half={half} /> : null : <PodBack d={d} half={half} beds={beds} pack={q.look === "pack"} />}
        </Pop>
        {gap
          ? beds.map((x, i) =>
              taken.includes(i) ? null : (
                <span key={i} data-empty className="bean-gap absolute" style={{ left: (x / 100) * d, top: 0 }}>
                  <Piece u={d} box={[-50, -96, 100, 100]}>
                    <path d={BODY} transform="translate(-50 -96)" fill="rgba(255,255,255,.55)" stroke={c.dark} strokeWidth={5} strokeDasharray="9 8" strokeLinecap="round" />
                  </Piece>
                </span>
              ),
            )
          : null}
      </Hang>
      <Hang z={34} bind={bind(`pod${q.id}:front`)}>
        <Pop key={q.look + (q.loose ? "loose" : "")}>
          <PodFront d={d} half={half} color={q.color} tuck={q.tuck && !shut} shut={shut && !q.burst} out={out} />
        </Pop>
        {asleep ? <Snooze x={half * 0.0062 * d} y={-1.12 * d} size={clamp(d * 0.36, 15, 34)} /> : null}
        <AnimatePresence>
          {plate !== null ? (
            <Plate key={plate} n={plate} x={0} y={shut && !q.burst ? -0.3 * d : 0.15 * d} size={shut && !q.burst ? clamp(d * 0.92, 34, 96) : clamp(d * 0.52, 25, 58)} color={c.dark} />
          ) : null}
        </AnimatePresence>
        <button
          aria-label={signs || plate !== null ? `${q.beds}` : "깍지 침대"}
          data-pod={q.id}
          data-side={q.side}
          data-beds={q.beds}
          onPointerDown={onPress}
          className="pointer-events-auto absolute block cursor-pointer border-0 bg-transparent p-0"
          style={{ left: (-wide / 2) * d, width: wide * d, top: -1.12 * d, height: 1.66 * d }}
        />
      </Hang>
    </>
  );
}

/** 모양이 바뀔 때 톡 부풀어 오른다 */
function Pop({ children }: { children: ReactNode }) {
  return (
    <motion.span className="absolute left-0 top-0 block h-0 w-0" initial={{ scale: 0.72 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 13 }}>
      {children}
    </motion.span>
  );
}

const PodVine = memo(function PodVine({ d, dx, dy }: { d: number; dx: number; dy: number }) {
  const k = 100 / d;
  const x = dx * k;
  const y = dy * k;
  const path = `M0 -50 C ${x * 0.06} ${-50 + (y + 50) * 0.7} ${x * 0.4} ${y} ${x} ${y}`;
  return (
    <Piece u={d} box={[0, 0, 10, 10]}>
      <path d={path} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d={path} fill="none" stroke="#7ac74f" strokeWidth={8.4} strokeLinecap="round" />
    </Piece>
  );
});

/** 깍지의 뒷부분과 베개: 베개의 수가 침대의 수다 */
const PodBack = memo(function PodBack({ d, half, beds, pack }: { d: number; half: number; beds: number[]; pack: boolean }) {
  return (
    <Piece u={d} box={[-half - 6, -96, half * 2 + 12, 110]}>
      <path
        d={`M${-half} -46 C ${-half + 10} -74 ${-half + 30} -82 ${-half + 56} -82 H ${half - 56} C ${half - 30} -82 ${half - 10} -74 ${half} -46 C ${half - 16} -4 ${half - 40} 8 ${half - 60} 8 H ${-half + 60} C ${-half + 40} 8 ${-half + 16} -4 ${-half} -46 Z`}
        fill="#5aa640"
        {...stroke}
      />
      <path d={`M${-half + 22} -62 C ${-half + 34} -72 ${-half + 44} -74 ${-half + 60} -74 H ${half - 60} C ${half - 44} -74 ${half - 34} -72 ${half - 22} -62`} fill="none" stroke="#86cc62" strokeWidth={5} strokeLinecap="round" />
      {beds.map((x, i) => (
        <g key={i}>
          <rect x={x - (pack ? 34 : 43)} y={-90} width={pack ? 68 : 86} height={54} rx={22} fill="#fffdf4" {...thin} />
          <path d={`M${x - (pack ? 22 : 30)} -80 q${pack ? 8 : 10} -4 ${pack ? 16 : 20} -4`} fill="none" stroke="#e6ddc6" strokeWidth={3.6} strokeLinecap="round" />
        </g>
      ))}
    </Piece>
  );
});

/** 깍지의 앞부분: 이불(잠들면 덮는다)과 통통한 껍질. 닫혀 있으면 뚜껑까지 */
const PodFront = memo(function PodFront({ d, half, color, tuck, shut, out }: { d: number; half: number; color: number; tuck: boolean; shut: boolean; out: number }) {
  const c = CAPS[color % CAPS.length];
  const inner = half - 26;
  const hull = `M${-half} -46 C ${-half + 6} 4 ${-half + 26} 42 ${-half + 62} 42 H ${half - 62} C ${half - 26} 42 ${half - 6} 4 ${half} -46 C ${half - 12} -30 ${half - 32} -24 ${half - 58} -24 H ${-half + 58} C ${-half + 32} -24 ${-half + 12} -30 ${-half} -46 Z`;
  const spots = Math.max(1, Math.round(half / 60));
  return (
    <Piece u={d} box={[-half - 24, -104, half * 2 + 48, 156]}>
      {/* 이불 */}
      {shut ? null : (
        <motion.g initial={false} animate={{ y: tuck ? 0 : 27 }} transition={{ type: "spring", stiffness: 260, damping: 17 }}>
          <path d={`M${-inner} -14 V-40 Q${-inner} -50 ${-inner + 12} -50 H${inner - 12} Q${inner} -50 ${inner} -40 V-14 Z`} fill={c.main} {...thin} />
          <path d={`M${-inner} -34 V-40 Q${-inner} -50 ${-inner + 12} -50 H${inner - 12} Q${inner} -50 ${inner} -40 V-34 Q${inner - 14} -29 ${inner - 28} -34 T${inner - 56} -34 H${-inner + 56} T${-inner + 28} -34 T${-inner} -34 Z`} fill={c.light} {...thin} />
        </motion.g>
      )}
      <path d={hull} fill="#8fd763" {...stroke} />
      <path d={`M${-half + 30} -6 C ${-half + 40} 18 ${-half + 52} 24 ${-half + 74} 26`} fill="none" stroke="#c4f09b" strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: spots * 2 + 1 }, (_, i) => {
        const x = (i - spots) * ((half * 1.2) / (spots * 2 + 1));
        return <path key={i} d={`M${x - 9} 30 Q${x} 35 ${x + 9} 30`} fill="none" stroke="#5fae45" strokeWidth={3} strokeLinecap="round" />;
      })}
      {shut ? <path d={LID(half)} fill="#9fe072" {...stroke} /> : null}
      {shut ? <path d={`M${-half * 0.62} -78 C ${-half * 0.4} -92 ${-half * 0.2} -95 0 -95`} fill="none" stroke="#d2f6ae" strokeWidth={6} strokeLinecap="round" /> : null}
      {/* 이불 색의 리본: 닫혀 있어도 어느 깍지인지 보인다 */}
      {shut ? <path d={`M${-half + 16} -36 Q0 -14 ${half - 16} -36`} fill="none" stroke={c.main} strokeWidth={9} strokeLinecap="round" /> : null}
      {/* 꼭지와 꼬부랑 끝 */}
      <g transform={`scale(${out} 1)`}>
        <path d={TIP(half)} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={TIP(half)} fill="none" stroke="#6fbf45" strokeWidth={4} strokeLinecap="round" />
      </g>
    </Piece>
  );
});

/** 꼬부랑 끝: 위로 말려 올라가서 깍지의 폭을 넘지 않는다 (세로 화면에서 깍지가 화면 끝까지 온다) */
const TIP = (half: number) => `M${half - 3} -47 C ${half + 3} -57 ${half + 1} -71 ${half - 8} -70 C ${half - 15} -69 ${half - 14} -60 ${half - 8} -61`;

const LID = (half: number) =>
  `M${-half} -46 C ${-half + 22} -92 ${-half * 0.45} -102 0 -102 S ${half - 22} -92 ${half} -46 C ${half - 12} -30 ${half - 32} -24 ${half - 58} -24 H ${-half + 58} C ${-half + 32} -24 ${-half + 12} -30 ${-half} -46 Z`;

/** 벌어진 깍지의 뚜껑과 속 (콩들이 깨어 나갔다) */
const Lid = memo(function Lid({ d, half }: { d: number; half: number }) {
  return (
    <Piece u={d} box={[-half - 6, -150, half * 2 + 12, 170]}>
      <g transform={`translate(0 -34) rotate(-7)`}>
        <path d={LID(half)} fill="#74bf52" {...stroke} />
      </g>
      <ellipse cx={0} cy={-34} rx={half - 12} ry={20} fill="#4a8f33" {...thin} />
    </Piece>
  );
});

function Snooze({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <span className="absolute block" style={{ left: x, top: y, fontSize: size, lineHeight: 1 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="bean-zzz absolute" style={{ animationDelay: `${i * 0.7}s`, left: i * size * 0.42, top: -i * size * 0.5, fontSize: size * (0.7 + i * 0.2) }}>
          z
        </span>
      ))}
    </span>
  );
}

/* ---------- 전체 보기의 한 층 ---------- */

/**
 * 콩이 지나가면 드러난다: 무리마다 색이 다른 콩 줄과 숫자.
 * 두 무리면 숫자를 양쪽 끝에 크게, 셋이 넘으면(모으기에서 작은 깍지부터 깨웠을 때) 저마다의 콩 위에 적는다
 */
function Row({ l, i, parts, lit }: { l: BeanLayout; i: number; parts: BeanPart[]; lit: boolean }) {
  const { small, step, wide } = rowBox(l, parts);
  const dots = parts.flatMap((q, k) => Array.from({ length: q.n }, () => ({ cap: q.cap, k })));
  const size = clamp(small * 0.95, 20, 54);
  const over = parts.length > 2;
  // 콩 위에 적을 때는 바로 위층의 잎에 닿지 않는 크기로
  const font = over ? Math.min(size * 0.84, (l.view.gap - small) * 1.05) : size * 1.12;
  const numeral = (q: BeanPart, k: number) => {
    const from = parts.slice(0, k).reduce((sum, o) => sum + o.n, 0);
    return (
      <span
        key={k}
        className="absolute leading-none"
        style={{
          left: over ? (from + q.n / 2) * step - wide / 2 : (k ? 1 : -1) * (wide / 2 + size * 0.62),
          top: over ? -small * 0.5 - font * 0.45 : 0,
          transform: "translate(-50%,-46%)",
          fontSize: font,
          color: CAPS[Math.max(0, q.cap)].dark,
          WebkitTextStroke: `${font * 0.19}px #fff`,
          paintOrder: "stroke fill",
        }}
      >
        {q.n}
      </span>
    );
  };
  return (
    <div data-row={i} data-lit={lit} className="absolute" style={{ left: l.view.x, top: l.view.rows[i], zIndex: 71 }}>
      <motion.div className="absolute left-0 top-0" initial={false} animate={{ scale: lit ? [1, 1.2, 1] : 1 }} transition={{ duration: 0.34 }}>
        <svg className="absolute overflow-visible" style={{ left: -wide / 2 - small * 0.5, top: -small * 0.62 }} width={wide + small} height={small * 1.3} aria-hidden>
          <path
            d={`M0 ${small * 0.84} Q${(wide + small) / 2} ${small * 0.62} ${wide + small} ${small * 0.84} Q${(wide + small) / 2} ${small * 1.36} 0 ${small * 0.84} Z`}
            fill="#8fd763"
            stroke={INK}
            strokeWidth={Math.max(1.6, small * 0.045)}
            strokeLinejoin="round"
          />
          {dots.map((q, j) => (
            <circle
              key={j}
              cx={small * 0.5 + (j + 0.5) * step}
              cy={small * 0.52}
              r={small * 0.4}
              fill={lit ? CAPS[Math.max(0, q.cap)].main : "rgba(255,255,255,.85)"}
              stroke={INK}
              strokeWidth={Math.max(1.6, small * 0.05)}
            />
          ))}
        </svg>
        {lit && parts.length > 1 ? parts.map(numeral) : null}
      </motion.div>
    </div>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🌱🫛": 잎 위의 콩 셋이 아래 두 깍지(하나와 둘)로 갈라진다 */
export function BeanIcon({ mood = "happy" }: ArtProps) {
  const line = (k: number) => ({ ...stroke, strokeWidth: LINE / k });
  const bean = (x: number, y: number, k: number, cap: number, m: Mood) => {
    const c = BEAN_KINDS[0];
    const hat = cap >= 0 ? CAPS[cap] : null;
    return (
      <g transform={`translate(${x - 50 * k} ${y - 96 * k}) scale(${k})`}>
        {hat ? null : <path d="M50 8 C 50 -2 40 -16 28 -12 C 32 -2 42 2 50 0 C 58 2 68 -4 72 -14 C 60 -18 50 -8 50 8 Z" fill="#8fd763" {...line(k)} strokeWidth={LINE * 1.6} />}
        <path d={BODY} fill={c.body} {...line(k)} strokeWidth={LINE * 1.7} />
        <Face x={51} y={48} s={1.12} mood={m} />
        {hat ? <path d="M14 30 C 16 2 42 -14 64 -12 C 88 -8 104 10 104 28 C 94 18 88 22 87 32 Z" fill={hat.main} {...line(k)} strokeWidth={LINE * 1.7} /> : null}
      </g>
    );
  };
  const pod = (x: number, half: number, color: number) => (
    <g transform={`translate(${x} 82)`}>
      <path d={`M${-half} -13 C ${-half + 3} 4 ${-half + 9} 12 ${-half + 15} 12 H ${half - 15} C ${half - 9} 12 ${half - 3} 4 ${half} -13 C ${half - 5} -7 ${half - 12} -6 ${half - 18} -6 H ${-half + 18} C ${-half + 12} -6 ${-half + 5} -7 ${-half} -13 Z`} fill="#8fd763" {...stroke} strokeWidth={2.8} />
      <rect x={-half + 9} y={-11} width={half * 2 - 18} height={8} rx={4} fill={CAPS[color].main} {...stroke} strokeWidth={2.4} />
    </g>
  );
  return (
    <Svg>
      <path d="M50 40 C 50 56 27 48 24 66 M50 40 C 50 56 70 48 72 66" fill="none" stroke={INK} strokeWidth={7.4} strokeLinecap="round" />
      <path d="M50 40 C 50 56 27 48 24 66 M50 40 C 50 56 70 48 72 66" fill="none" stroke="#7ac74f" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M3 32 Q50 24 97 32 Q82 48 50 48 Q18 48 3 32 Z" fill="#8fd763" {...stroke} strokeWidth={2.8} />
      {bean(24, 38, 0.27, -1, mood)}
      {bean(50, 39, 0.27, -1, mood)}
      {bean(76, 38, 0.27, -1, mood)}
      {bean(23, 84, 0.25, 0, "sleepy")}
      {bean(61, 84, 0.25, 1, "sleepy")}
      {bean(83, 84, 0.25, 1, "sleepy")}
      {pod(23, 20, 0)}
      {pod(72, 26, 1)}
    </Svg>
  );
}
