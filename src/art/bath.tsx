import { memo, useLayoutEffect, useMemo, useRef } from "react";
import { NUM_COLORS } from "../lib/data";
import { markY, type Bather, type BathLayout, type BathRoom } from "../lib/bath";
import { reducedMotion } from "../fx/bus";
import { Glyph } from "./Glyph";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";
import "./bath.css";

/*
 * 첨벙첨벙 목욕탕의 그림.
 * 자리와 움직임은 lib/bath 가 한 순간씩 셈하고, 여기서는 그 값을 친구 · 오리의 transform 과 물(canvas)에 바로 적는다.
 * 겹치는 차례(뒤에서 앞으로): 욕조 안벽 4 · 물 뒤편 6 · 눈금 줄 10 · 사다리 12 · 뒷줄 친구 20 · 뒷줄을 적시는 물 22 · 앞줄 친구 30 ·
 * 선반 32 · 오리 33 · 물 앞면 34 · 모자란 만큼 36 · 거품 38 · 거품 위로 나온 친구 39 · 기둥과 판자 40 · 판자 위 친구 41 · 벤치 44 · 벤치의 오리 46
 */

/* ---------- 친구들 ---------- */

/** 카피바라: 목욕탕의 단골. 뭉툭한 주둥이에 눈이 졸려 보인다 */
const CAPYBARA: CritterSpec = {
  fur: "#b98656",
  light: "#d8b083",
  ears: "small",
  earInner: "#7f573a",
  nose: "none",
  faceS: 0.8,
  faceY: 40,
  eyeGap: 17,
  mouthDy: 15,
  head: (
    <g>
      <path d="M22 42 C22 24 34 17 50 17 C66 17 78 24 78 42 C78 62 70 72 50 72 C30 72 22 62 22 42 Z" fill="#b98656" {...stroke} />
      <ellipse cx="35" cy="26" rx="5" ry="6" fill="rgba(255,255,255,.35)" transform="rotate(30 35 26)" />
    </g>
  ),
  marks: (
    <g>
      <path d="M33 54 C33 45 40 43 50 43 C60 43 67 45 67 54 C67 65 60 69 50 69 C40 69 33 65 33 54 Z" fill="#a06f44" />
      <ellipse cx="45" cy="49" rx="2.2" ry="2.8" fill={INK} opacity="0.8" />
      <ellipse cx="55" cy="49" rx="2.2" ry="2.8" fill={INK} opacity="0.8" />
    </g>
  ),
};

/** 목욕하러 오는 친구 (data 의 BATHER_NAMES 와 같은 차례). hat 은 머리에 얹은 것의 높이 */
const BATHERS: { spec: CritterSpec; hat?: number }[] = [
  { spec: CAPYBARA, hat: 5 },
  { spec: A.MONKEY },
  { spec: A.BEAR },
  { spec: A.RABBIT },
  { spec: A.PANDA },
  { spec: A.PIG },
  { spec: A.DOG },
  { spec: A.CAT },
  { spec: A.KOALA },
  { spec: FR.PENGUIN },
  { spec: FR.HIPPO },
  { spec: A.HAMSTER },
];

const TOWELS = ["#ffffff", "#ffd9e4", "#d7ecff", "#fff0b8", "#dcf5d6"];

/** 머리에 얹은 수건 (카피바라는 귤) */
const Hat = memo(function Hat({ who, color }: { who: number; color: string }) {
  const y = BATHERS[who].hat ?? 0;
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {who === 0 ? (
        <g transform={`translate(50 ${y + 3})`}>
          <circle r="10" fill="#ff9f2e" {...stroke} strokeWidth={LINE * 0.9} />
          <path d="M0 -9 C4 -16 11 -16 13 -12 C9 -8 4 -7 0 -9 Z" fill="#5fbf62" {...stroke} strokeWidth={LINE * 0.7} />
          <ellipse cx="-3.6" cy="-3.4" rx="2.6" ry="1.8" fill="#fff" opacity=".6" />
        </g>
      ) : (
        <g transform={`translate(50 ${y + 15}) rotate(-5)`} {...stroke} strokeWidth={LINE * 0.85}>
          <rect x="-15" y="-4" width="30" height="8.5" rx="4" fill={color} />
          <rect x="-13" y="-11" width="26" height="8.5" rx="4" fill={color} />
          <path d="M-6 -10.4 V-3.4 M-3 -10.4 V-3.4" stroke="#7fb2e5" strokeWidth={1.7} />
        </g>
      )}
    </svg>
  );
});

export interface BathFriend {
  id: string;
  /** BATHERS 의 번호 */
  who: number;
  towel: number;
}

const FriendArt = memo(function FriendArt({ who, mood, towel }: { who: number; mood: Mood; towel: number }) {
  return (
    <div className="relative h-full w-full" style={{ lineHeight: 1 }}>
      <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full">
        <Critter spec={BATHERS[who].spec} mood={mood} still />
      </div>
      <Hat who={who} color={TOWELS[towel % TOWELS.length]} />
    </div>
  );
});

/* ---------- 숫자 오리 ---------- */

/** sit: 벤치에 앉아 있다 · float: 둥둥 떠서 신났다 · dry: 물이 모자라 두리번 · deep: 물속에서 숨을 참는다 */
export type DuckMood = "sit" | "float" | "dry" | "deep";

const shade = (hex: string, k: number) => {
  const v = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  return `rgb(${f(v >> 16)},${f((v >> 8) & 255)},${f(v & 255)})`;
};

const DuckEyes = ({ mood }: { mood: DuckMood }) => {
  if (mood === "float")
    return <path d="M37 21 q4 -5 8 0 M55 21 q4 -5 8 0" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />;
  if (mood === "deep")
    return <path d="M37 16 l7 4 l-7 4 M63 16 l-7 4 l7 4" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />;
  const r = mood === "dry" ? 4.6 : 3.7;
  return (
    <g>
      {[41, 59].map((x) => (
        <g key={x}>
          <circle cx={x} cy={mood === "dry" ? 21 : 20} r={r} fill={INK} />
          <circle cx={x - 1.2} cy={mood === "dry" ? 22.6 : 18.6} r={r * 0.36} fill="#fff" />
        </g>
      ))}
    </g>
  );
};

/** 배에 숫자가 적힌 고무 오리 */
export const NumDuck = memo(function NumDuck({ n, mood = "sit" }: { n: number; mood?: DuckMood }) {
  const c = NUM_COLORS[(n - 1) % NUM_COLORS.length];
  const puff = mood === "deep" ? 3.4 : 0;
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden>
      {/* 날개 */}
      <path d="M18 54 C4 52 0 66 5 76 C10 82 18 82 22 78 Z" fill={shade(c, -0.12)} {...stroke} />
      <path d="M82 54 C96 52 100 66 95 76 C90 82 82 82 78 78 Z" fill={shade(c, -0.12)} {...stroke} />
      {/* 몸 */}
      <path d="M50 38 C77 38 89 52 89 70 C89 88 73 97 50 97 C27 97 11 88 11 70 C11 52 23 38 50 38 Z" fill={c} {...stroke} />
      {/* 배 */}
      <ellipse cx="50" cy="71" rx="28" ry="23.5" fill="#fffdf6" />
      <text
        x="50"
        y={n > 9 ? 85.5 : 87}
        textAnchor="middle"
        fontSize={n > 9 ? 41 : 47}
        letterSpacing={n > 9 ? -2.5 : 0}
        fontWeight="700"
        fill="#3a2a20"
        stroke="#3a2a20"
        strokeWidth="1.2"
      >
        {n}
      </text>
      {/* 머리 */}
      <path d="M46 5 C46 -1 53 -4 57 -1 C55 1 55 3 55 5 Z" fill={c} {...stroke} strokeWidth={LINE * 0.8} />
      <circle cx="50" cy="24" r="20.5" fill={c} {...stroke} />
      <ellipse cx="38" cy="12" rx="3.4" ry="5" fill="rgba(255,255,255,.55)" transform="rotate(38 38 12)" />
      <ellipse cx={36 - puff * 0.3} cy="29" rx={3.6 + puff} ry={2.6 + puff} fill={BLUSH} opacity=".75" />
      <ellipse cx={64 + puff * 0.3} cy="29" rx={3.6 + puff} ry={2.6 + puff} fill={BLUSH} opacity=".75" />
      <DuckEyes mood={mood} />
      {/* 부리 */}
      {mood === "float" ? (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <path d="M42 30 Q50 44 58 30 Z" fill="#e8662a" />
          <path d="M39 29 Q50 22.5 61 29 Q50 34.5 39 29 Z" fill="#ffa62b" />
        </g>
      ) : mood === "deep" ? (
        <ellipse cx="50" cy="30.5" rx="6" ry="4.4" fill="#ffa62b" {...stroke} strokeWidth={LINE * 0.8} />
      ) : mood === "dry" ? (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <ellipse cx="50" cy="32" rx="5.6" ry="5" fill="#e8662a" />
          <path d="M41 29.5 Q50 23.5 59 29.5 Q50 33 41 29.5 Z" fill="#ffa62b" />
        </g>
      ) : (
        <g {...stroke} strokeWidth={LINE * 0.8}>
          <path d="M39 29.5 Q50 23 61 29.5 Q50 38 39 29.5 Z" fill="#ffa62b" />
          <path d="M41 30 Q50 32.6 59 30" fill="none" strokeWidth={LINE * 0.6} />
        </g>
      )}
    </svg>
  );
});

/* ---------- 물빛 ---------- */

export interface BathWater {
  /** 뒤편 물낯 · 깊은 물 · 앞면(비침) · 물마루 */
  face: string;
  deep: string;
  front: string;
  crest: string;
  bits: string[];
  /** 무슨 탕인지 알려 주는 그림 */
  sign: string;
}

/** 판마다 다른 물 */
export const BATH_WATERS: BathWater[] = [
  { sign: "🐳", face: "#bfeaff", deep: "#7fcdf8", front: "rgba(62,164,240,.46)", crest: "#ffffff", bits: ["#e4f6ff", "#8ad3fa", "#58b8f2"] },
  { sign: "🍓", face: "#ffdbe6", deep: "#ffa9c4", front: "rgba(247,105,150,.42)", crest: "#ffffff", bits: ["#fff0f5", "#ffb3cb", "#fb86aa"] },
  { sign: "🍊", face: "#ffe9c0", deep: "#ffc879", front: "rgba(250,150,45,.42)", crest: "#ffffff", bits: ["#fff6df", "#ffd08a", "#fbae4b"] },
  { sign: "🍀", face: "#d6f6d4", deep: "#9be0a4", front: "rgba(70,185,110,.42)", crest: "#ffffff", bits: ["#effcea", "#a5e5ae", "#6acb85"] },
  { sign: "🍇", face: "#e8dcff", deep: "#c3a8f7", front: "rgba(140,100,228,.42)", crest: "#ffffff", bits: ["#f5efff", "#cdb6fa", "#a585ee"] },
];

/* ---------- 장면 ---------- */

/** 위쪽 줄(별 항아리) 뒤까지 벽을 그린다 */
const UP = 140;

interface SceneProps {
  room: BathRoom;
  layout: BathLayout;
  water: BathWater;
  roundId: number;
  friends: BathFriend[];
  moods: Record<string, Mood>;
  /** 세어 준 차례 */
  tags: Record<string, number>;
  /** 벤치에 앉은 차례 · 오리마다의 표정 (없으면 sit) */
  seats: number[];
  ducks: Record<number, DuckMood>;
  /** 눈금에 숫자를 적는다 */
  marks: boolean;
  /** 두 줄로 뜬다 */
  crowd: boolean;
  /** 거품이 물속 친구들을 덮었다 (물에 들어간 오리는 거품 위로 보인다) */
  foam: boolean;
  glow: number | null;
  point: boolean;
  /** 맞는 눈금과 오리가 앉은 눈금 (그 사이가 모자라거나 넘친 만큼이다) */
  gap: { from: number; to: number } | null;
  leaving: boolean;
  onFriend: (id: string) => void;
  onDuck: (n: number) => void;
  onWater: (x: number) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 물 위로 물방울이 튀는 만큼 canvas 를 높인다 (친구 크기에 대한 비율) */
const SPRAY = 1.5;

export function BathScene(p: SceneProps) {
  const { room, layout: l, water } = p;
  const els = useRef(new Map<string, HTMLDivElement>());
  const canvas = useRef<HTMLCanvasElement>(null);
  const backWater = useRef<HTMLDivElement>(null);
  const midWater = useRef<HTMLDivElement>(null);
  const look = useRef({ water, foam: p.foam });
  look.current = { water, foam: p.foam };

  useLayoutEffect(() => {
    room.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    let frame = 0;
    const depthOf = (b: Bather) => {
      const l = room.layout;
      if (!l) return 30;
      if (b.at === "tub") return l.slots[b.slot].back ? 20 : 30;
      // 사다리를 잡은 친구가 판자 높이까지 올라와 있으면 판자 앞으로
      if (b.at === "ladder") return look.current.foam || b.y - l.s * 0.45 < l.deck.y + l.deck.thick ? 41 : 30;
      return 41;
    };
    const draw = () => {
      const l = room.layout;
      if (!l) return;
      const breath = room.still ? 0 : Math.sin(room.clock * 3.1) * 0.018;
      for (const b of room.bathers) {
        const el = els.current.get(b.id);
        if (!el) continue;
        const q = clamp(b.q, -0.28, 0.28) - (b.at === "board" ? breath : 0);
        el.style.transform = `translate3d(${(b.x - l.s / 2).toFixed(2)}px,${(b.y - l.s / 2).toFixed(2)}px,0) rotate(${b.r.toFixed(3)}rad) scale(${(b.k * (1 + q * 0.7)).toFixed(3)},${(b.k * (1 - q)).toFixed(3)})`;
        const z = String(depthOf(b));
        if (el.style.zIndex !== z) el.style.zIndex = z;
      }
      for (const d of room.ducks) {
        const el = els.current.get(`duck-${d.n}`);
        if (!el) continue;
        const q = clamp(d.q, -0.28, 0.28);
        el.style.transform = `translate3d(${(d.x - l.d / 2).toFixed(2)}px,${(d.y - l.d / 2).toFixed(2)}px,0) rotate(${d.r.toFixed(3)}rad) scale(${(d.k * (1 + q * 0.7)).toFixed(3)},${(d.k * (1 - q)).toFixed(3)})`;
        const z = d.at === "bench" || d.at === "hop" ? "46" : look.current.foam ? "39" : "33";
        if (el.style.zIndex !== z) el.style.zIndex = z;
      }
      const y = markY(l, room.level);
      if (backWater.current) backWater.current.style.transform = `translate3d(0,${(y - l.depth * (l.slots[0].back ? 1.9 : 1)).toFixed(1)}px,0)`;
      if (midWater.current) midWater.current.style.transform = `translate3d(0,${(y - l.slots[0].up).toFixed(1)}px,0)`;
      // 잔잔할 때는 물을 세 번에 한 번만 다시 그린다
      if (canvas.current && (frame++ % 3 === 0 || !room.calm())) paint(canvas.current, room, l, look.current.water);
    };
    const loop = (now: number) => {
      room.advance(Math.max(0, (now - last) / 1000));
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [room]);

  const bind = (id: string) => (el: HTMLDivElement | null) => {
    if (el) els.current.set(id, el);
    else els.current.delete(id);
  };
  const top = sprayTop(l);
  const tw = l.tub.r - l.tub.l;

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <Wall l={l} />
      <TubBack l={l} sign={water.sign} />
      <div
        className="absolute overflow-hidden"
        style={{ left: l.tub.l, width: tw, top: 0, height: l.h, zIndex: 6 }}
        data-water
        onPointerDown={(e) => p.onWater(e.clientX - e.currentTarget.getBoundingClientRect().left + l.tub.l)}
      >
        <div
          ref={backWater}
          className="absolute inset-x-0 top-0"
          style={{
            height: l.h,
            background: `linear-gradient(${water.face} 0 ${l.depth}px, ${water.deep} ${l.depth * 2.2}px)`,
            borderTop: `${Math.max(2, l.s * 0.04)}px solid rgba(255,255,255,.85)`,
          }}
        />
      </div>
      <Marks l={l} />
      {p.crowd ? (
        <div className="pointer-events-none absolute overflow-hidden" style={{ left: l.tub.l, width: tw, top: 0, height: l.h, zIndex: 22 }}>
          <div
            ref={midWater}
            className="absolute inset-x-0 top-0"
            style={{ height: l.h, background: water.front, borderTop: `${Math.max(2, l.s * 0.03)}px solid rgba(255,255,255,.7)` }}
          />
        </div>
      ) : null}
      <Ladder l={l} />
      <Shelves l={l} />

      {p.friends.map((f) => (
        <div
          key={f.id}
          ref={bind(f.id)}
          data-friend={f.id}
          data-who={f.who}
          onPointerDown={() => p.onFriend(f.id)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{ width: l.s, height: l.s, zIndex: 30, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          <FriendArt who={f.who} mood={p.moods[f.id] ?? "happy"} towel={f.towel} />
          {p.tags[f.id] ? (
            <span
              key={p.tags[f.id]}
              className="bath-tag pointer-events-none absolute left-1/2 grid place-items-center rounded-full border-white font-bold leading-none text-white"
              style={{
                top: -l.s * 0.2,
                width: l.s * 0.44,
                height: l.s * 0.44,
                fontSize: l.s * 0.3,
                borderWidth: Math.max(2, l.s * 0.035),
                background: NUM_COLORS[(p.tags[f.id] - 1) % NUM_COLORS.length],
                textShadow: "0 1px 2px rgba(60,35,20,.55)",
              }}
            >
              {p.tags[f.id]}
            </span>
          ) : null}
        </div>
      ))}

      {p.seats.map((n, i) => (
        <div
          key={`${p.roundId}-${n}`}
          ref={bind(`duck-${n}`)}
          role="button"
          aria-label={`${n}번 오리`}
          data-duck={n}
          data-seat={i}
          data-mood={p.ducks[n] ?? "sit"}
          data-glow={p.glow === n || undefined}
          onPointerDown={() => p.onDuck(n)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{ width: l.d, height: l.d, zIndex: 46, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          {p.glow === n ? <span className="bath-halo" /> : null}
          <div className={`absolute inset-0 ${p.glow === n ? "bath-call" : ""}`}>
            <NumDuck n={n} mood={p.ducks[n] ?? "sit"} />
          </div>
          {p.glow === n && p.point ? (
            <span className="bath-point pointer-events-none absolute left-1/2 leading-none" style={{ top: "62%", fontSize: l.d * 0.62 }}>
              <Glyph emoji="👆" />
            </span>
          ) : null}
        </div>
      ))}

      <canvas
        ref={canvas}
        className="pointer-events-none absolute"
        style={{ left: l.tub.l, top, width: tw, height: l.h - top, zIndex: 34 }}
      />
      {p.gap ? <Gap l={l} from={p.gap.from} to={p.gap.to} /> : null}
      <Foam l={l} on={p.foam} />
      <Frame l={l} marks={p.marks} />
      <Bench l={l} />
      <div
        className="bath-mist pointer-events-none absolute"
        data-on={p.leaving}
        style={{
          left: -20,
          right: -20,
          top: -UP,
          bottom: -20,
          zIndex: 48,
          background:
            "radial-gradient(60% 34% at 30% 40%, #fff 40%, rgba(255,255,255,0)), radial-gradient(60% 34% at 75% 46%, #fff 40%, rgba(255,255,255,0)), radial-gradient(80% 40% at 50% 78%, #fff 45%, rgba(255,255,255,0)), rgba(255,255,255,.82)",
        }}
      />
    </div>
  );
}

const sprayTop = (l: BathLayout) => Math.max(0, markY(l, l.hi) - l.s * SPRAY);

/* ---------- 목욕탕 ---------- */

/** 타일 벽과 바닥, 모락모락 김 */
const Wall = memo(function Wall({ l }: { l: BathLayout }) {
  const t = clamp(l.s * 0.62, 26, 80);
  const line = "rgba(255,255,255,.75)";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: -UP, zIndex: 0 }}>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(${line} 2px, transparent 2px) 0 0 / ${t}px ${t}px, linear-gradient(90deg, ${line} 2px, transparent 2px) 0 0 / ${t}px ${t}px, linear-gradient(#d3f0ee, #bfe6ec)`,
        }}
      />
      {l.wide ? <Mural l={l} /> : null}
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="bath-steam"
          style={{
            left: l.tub.l + (l.tub.r - l.tub.l) * (0.08 + i * 0.27),
            top: UP + l.tub.top - l.s * 0.2,
            width: l.s * 1.5,
            height: l.s * 1.2,
            animationDelay: `${-i * 1.9}s`,
          }}
        />
      ))}
    </div>
  );
});

/** 가로 화면의 빈 벽에 그린 산 그림 (목욕탕 벽화) */
function Mural({ l }: { l: BathLayout }) {
  const side = l.tub.l - l.post;
  const top = Math.max(0, l.chick.y - l.chick.s * 1.42);
  const h = Math.min(l.bench.y - l.d * 1.12, l.chick.y + l.chick.s * 0.16) - top;
  const w = Math.min(side * 0.92, h * 2.6);
  return (
    <svg
      viewBox="0 0 260 100"
      preserveAspectRatio="xMidYMax slice"
      className="absolute opacity-80"
      style={{ left: (side - w) / 2, top: UP + top, width: w, height: h, borderRadius: l.s * 0.24, border: `${Math.max(3, l.s * 0.07)}px solid #fff`, background: "#c9ebfb" }}
      aria-hidden
    >
      <circle cx="206" cy="26" r="11" fill="#ffd98a" />
      <path d="M-10 100 L58 34 Q66 27 74 34 L142 100 Z" fill="#8fc3de" />
      <path d="M46 46 L58 34 Q66 27 74 34 L86 46 L78 52 L70 45 L62 53 L54 46 Z" fill="#fff" />
      <path d="M96 100 L160 54 Q168 48 176 54 L250 100 Z" fill="#a7d3e6" />
      <path d="M-10 84 Q40 72 90 84 T190 84 T280 82 V110 H-10 Z" fill="#9fdcb6" />
      <path d="M-10 93 Q50 86 110 93 T230 92 T290 92 V110 H-10 Z" fill="#8bcdee" />
      <g fill="#fff" opacity=".85">
        <ellipse cx="118" cy="24" rx="17" ry="6" />
        <ellipse cx="130" cy="20" rx="11" ry="6" />
        <ellipse cx="236" cy="44" rx="13" ry="4.5" />
      </g>
    </svg>
  );
}

/** 욕조의 안쪽 벽과 무슨 탕인지 알려 주는 그림 */
const TubBack = memo(function TubBack({ l, sign }: { l: BathLayout; sign: string }) {
  const w = l.tub.r - l.tub.l;
  const size = clamp(l.s * 0.62, 26, 90);
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: l.tub.l,
        top: l.tub.top,
        width: w,
        height: l.h - l.tub.top,
        zIndex: 4,
        background: "linear-gradient(90deg, #e9c79a 0, #f7e2bf 12%, #fbeccf 50%, #f7e2bf 88%, #e9c79a 100%)",
        boxShadow: "inset 0 10px 14px -8px rgba(120,72,30,.45)",
      }}
    >
      <span
        className="absolute grid place-items-center rounded-full bg-white/90"
        style={{ width: size, height: size, fontSize: size * 0.66, lineHeight: 1, left: w * 0.5 - size / 2, top: Math.max(4, l.s * 0.14), border: `${Math.max(2, l.s * 0.035)}px solid #c98a4e` }}
      >
        <Glyph emoji={sign} />
      </span>
    </div>
  );
});

/** 눈금마다 욕조를 가로지르는 점선 */
const Marks = memo(function Marks({ l }: { l: BathLayout }) {
  const list = Array.from({ length: l.hi - l.lo + 1 }, (_, i) => l.lo + i);
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={l.w} height={l.h} style={{ zIndex: 10 }} aria-hidden>
      {list.map((n) => (
        <path
          key={n}
          d={`M${l.tub.l + 3} ${markY(l, n)} H${l.tub.r - 3}`}
          stroke="rgba(110,72,40,.42)"
          strokeWidth={Math.max(2, l.s * 0.035)}
          strokeDasharray={`${l.s * 0.11} ${l.s * 0.12}`}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
});

/** 오리가 앉는 선반 */
const Shelves = memo(function Shelves({ l }: { l: BathLayout }) {
  const h = Math.max(4, l.t * 0.12);
  return (
    <>
      {Array.from({ length: l.hi - l.lo + 1 }, (_, i) => (
        <span
          key={i}
          className="pointer-events-none absolute rounded-r-full"
          style={{
            left: l.tub.l - 1,
            top: markY(l, l.lo + i) + l.t * 0.09,
            width: l.t * 0.98,
            height: h,
            zIndex: 32,
            background: "linear-gradient(#d99a5b, #b87440)",
            borderStyle: "solid",
            borderColor: INK,
            borderWidth: `${Math.max(1.4, l.s * 0.028)}px ${Math.max(1.4, l.s * 0.028)}px ${Math.max(1.4, l.s * 0.028)}px 0`,
          }}
        />
      ))}
    </>
  );
});

/** 물속까지 내려온 사다리 */
const Ladder = memo(function Ladder({ l }: { l: BathLayout }) {
  const half = l.s * 0.27;
  const top = l.deck.y - l.s * 0.3;
  const bottom = Math.min(l.h, l.base + l.s * 0.85);
  const bar = Math.max(4, l.s * 0.08);
  const line = Math.max(1.6, l.s * 0.03);
  const first = l.tub.top + l.s * 0.42;
  const rungs = Math.max(1, Math.round((bottom - first) / (l.s * 0.62)));
  const step = (bottom - bar * 1.4 - first) / rungs;
  const rail = (x: number) => `M${x} ${bottom} V${top + bar} q0 ${-bar} ${bar * 0.9} ${-bar}`;
  return (
    <svg className="pointer-events-none absolute left-0 top-0" width={l.w} height={l.h} style={{ zIndex: 12 }} aria-hidden>
      <g fill="none" strokeLinecap="round">
        {[INK, "#e8eef3"].map((c, k) => (
          <g key={c} stroke={c} strokeWidth={k ? bar : bar + line * 2}>
            {Array.from({ length: rungs + 1 }, (_, i) => (
              <path key={i} d={`M${l.ladder - half} ${first + step * i} H${l.ladder + half}`} />
            ))}
            <path d={rail(l.ladder - half)} />
            <path d={rail(l.ladder + half)} />
          </g>
        ))}
      </g>
    </svg>
  );
});

const WOOD = "linear-gradient(90deg, #c98a4e, #e3ab6c 45%, #c98a4e)";

/** 욕조의 양쪽 기둥(왼쪽은 눈금 자)과 뛰어내리는 판자 */
const Frame = memo(function Frame({ l, marks }: { l: BathLayout; marks: boolean }) {
  const line = Math.max(2, l.s * 0.04);
  const cap = l.s * 0.14;
  const dot = Math.min(l.post * 0.92, l.gap * 0.82);
  const list = Array.from({ length: l.hi - l.lo + 1 }, (_, i) => l.lo + i);
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      {/* 왼쪽 기둥 */}
      <div
        className="absolute"
        style={{ left: l.tub.l - l.post, width: l.post, top: l.tub.top - cap, bottom: -20, background: WOOD, border: `${line}px solid ${INK}`, borderRadius: `${cap}px ${cap * 0.6}px 0 0` }}
      />
      {/* 오른쪽 기둥 */}
      <div
        className="absolute"
        style={{ left: l.tub.r, width: l.wall, top: l.deck.y, bottom: -20, background: WOOD, borderStyle: "solid", borderColor: INK, borderWidth: `0 ${line}px ${line}px` }}
      />
      {list.map((n) =>
        marks ? (
          <span
            key={n}
            data-mark={n}
            className="absolute grid place-items-center rounded-full bg-white font-bold leading-none"
            style={{
              left: l.tub.l - l.post / 2,
              top: markY(l, n),
              width: dot,
              height: dot,
              transform: "translate(-50%,-50%)",
              fontSize: dot * (n > 9 ? 0.58 : 0.72),
              color: "#3a2a20",
              border: `${Math.max(2.5, dot * 0.11)}px solid ${NUM_COLORS[(n - 1) % NUM_COLORS.length]}`,
            }}
          >
            {n}
          </span>
        ) : (
          <span
            key={n}
            className="absolute rounded-full"
            style={{ right: l.w - l.tub.l + line, top: markY(l, n) - line * 0.75, width: l.post * 0.55, height: line * 1.5, background: INK }}
          />
        ),
      )}
      {/* 판자 */}
      <div
        className="absolute"
        style={{
          left: l.deck.x,
          right: -8,
          top: l.deck.y,
          height: l.deck.thick,
          background: "linear-gradient(#f3c78d, #d69a5c)",
          border: `${line}px solid ${INK}`,
          borderRadius: l.deck.thick * 0.5,
        }}
      />
    </div>
  );
});

/** 오리들이 앉는 벤치 */
const Bench = memo(function Bench({ l }: { l: BathLayout }) {
  const line = Math.max(2, l.d * 0.045);
  const b = l.bench;
  const board = b.thick * 0.42;
  return (
    <div className="pointer-events-none absolute inset-x-0" style={{ top: b.y - l.d * 0.1, bottom: -20, zIndex: 44 }}>
      {/* 앞쪽 바닥 */}
      {l.wide ? null : <div className="absolute inset-x-0 bottom-0" style={{ top: board * 0.4, background: "linear-gradient(#a9d9df, #8ccad3)" }} />}
      <div
        className="absolute"
        style={{ left: b.x + b.w * 0.08, width: l.d * 0.28, top: board * 0.6, bottom: 0, background: "#b87440", border: `${line}px solid ${INK}` }}
      />
      <div
        className="absolute"
        style={{ right: l.w - b.x - b.w + b.w * 0.08, width: l.d * 0.28, top: board * 0.6, bottom: 0, background: "#b87440", border: `${line}px solid ${INK}` }}
      />
      <div
        className="absolute"
        style={{
          left: b.x,
          width: b.w,
          top: 0,
          height: board + l.d * 0.1,
          background: "linear-gradient(#f3c78d 0 38%, #d99c5e 40%)",
          border: `${line}px solid ${INK}`,
          borderRadius: board * 0.5,
        }}
      />
      {/* 오리가 앉던 자리 */}
      {l.seats.map((x, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{ left: x - l.d * 0.3, top: line + 1, width: l.d * 0.6, height: l.d * 0.09, background: "rgba(120,70,30,.35)" }}
        />
      ))}
    </div>
  );
});

/** 물과 오리 사이가 몇 칸이나 되는지 */
const Gap = memo(function Gap({ l, from, to }: { l: BathLayout; from: number; to: number }) {
  const a = markY(l, Math.max(from, to));
  const b = markY(l, Math.min(from, to));
  const w = Math.max(4, l.s * 0.09);
  const x = l.peg + l.t * 0.62;
  return (
    <svg className="bath-gap pointer-events-none absolute left-0 top-0" width={l.w} height={l.h} style={{ zIndex: 36 }} aria-hidden>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {["#fff", "#ff6b4a"].map((c, k) => (
          <g key={c} stroke={c} strokeWidth={k ? w : w * 2}>
            <path d={`M${x} ${a + w} V${b - w}`} strokeDasharray={k ? `${w * 0.1} ${w * 1.9}` : undefined} />
            <path d={`M${x - w * 1.6} ${a} H${x + w * 1.6} M${x - w * 1.6} ${b} H${x + w * 1.6}`} />
          </g>
        ))}
      </g>
    </svg>
  );
});

/** 욕조를 가득 덮는 거품 */
const Foam = memo(function Foam({ l, on }: { l: BathLayout; on: boolean }) {
  const blobs = useMemo(() => {
    const w = l.tub.r - l.tub.l;
    const cols = 5;
    const cell = w / cols;
    const top = l.tub.top + l.s * 0.1;
    const rows = Math.ceil((l.h - top) / (cell * 0.8)) + 1;
    const out: { x: number; y: number; r: number; row: number; order: number }[] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const k = ((i * 7 + j * 11) % 5) / 5;
        out.push({
          x: (i + (j % 2 ? 0 : 0.5)) * cell - cell * 0.02 + (k - 0.5) * cell * 0.12,
          y: top + j * cell * 0.8 + cell * (0.3 + (j === 0 ? k * 0.24 : 0)),
          r: cell * (0.7 + k * 0.12),
          row: j,
          order: k,
        });
      }
    }
    return { out, rows };
  }, [l]);
  return (
    <div
      className="bath-foam pointer-events-none absolute"
      data-on={on}
      style={{ left: l.tub.l, width: l.tub.r - l.tub.l, top: 0, height: l.h, zIndex: 38, clipPath: `inset(${Math.max(0, l.deck.y - l.s * 0.2)}px 0 0 0)` }}
    >
      {blobs.out.map((b, i) => (
        <span
          key={i}
          className="bath-blob"
          style={{
            left: b.x - b.r,
            top: b.y - b.r,
            width: b.r * 2,
            height: b.r * 2,
            transitionDelay: `${Math.round((on ? blobs.rows - b.row : b.row) * 38 + b.order * 70)}ms`,
          }}
        />
      ))}
    </div>
  );
});

/* ---------- 물 ---------- */

/** 물 앞면 · 물방울 · 잠긴 오리의 거품 */
function paint(el: HTMLCanvasElement, room: BathRoom, l: BathLayout, t: BathWater) {
  const top = sprayTop(l);
  const w = l.tub.r - l.tub.l;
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
  c.setTransform(dpr, 0, 0, dpr, -l.tub.l * dpr, -top * dpr);
  c.clearRect(l.tub.l, top, w, h);
  const step = Math.max(6, w / 48);
  const line = () => {
    c.beginPath();
    c.moveTo(l.tub.l, room.surface(l.tub.l));
    for (let x = l.tub.l + step; x < l.tub.r + step; x += step) {
      const at = Math.min(x, l.tub.r);
      c.lineTo(at, room.surface(at));
    }
  };
  line();
  c.lineTo(l.tub.r, l.h);
  c.lineTo(l.tub.l, l.h);
  c.closePath();
  c.fillStyle = t.front;
  c.fill();
  line();
  c.strokeStyle = t.crest;
  c.lineWidth = Math.max(2.5, l.s * 0.055);
  c.lineJoin = "round";
  c.stroke();
  // 물속 빛줄기
  c.strokeStyle = "rgba(255,255,255,.38)";
  c.lineCap = "round";
  c.lineWidth = Math.max(2, l.s * 0.04);
  const y = markY(l, room.level);
  for (let i = 0; i < 5; i++) {
    const x = l.tub.l + w * (0.3 + i * 0.15);
    const at = y + l.s * (0.85 + ((i * 3) % 4) * 0.42);
    if (at > l.h - 6) continue;
    c.beginPath();
    c.moveTo(x, at);
    c.quadraticCurveTo(x + l.s * 0.16, at - l.s * 0.07, x + l.s * 0.32, at);
    c.stroke();
  }
  c.lineWidth = Math.max(1.4, l.s * 0.024);
  c.strokeStyle = "rgba(255,255,255,.95)";
  for (const f of room.fizz) {
    c.beginPath();
    c.arc(f.x, f.y, f.size, 0, 7);
    c.fillStyle = "rgba(255,255,255,.4)";
    c.fill();
    c.stroke();
  }
  for (const d of room.drops) {
    c.beginPath();
    c.arc(d.x, d.y, d.size, 0, 7);
    c.fillStyle = t.bits[Math.floor(d.tone * t.bits.length)];
    c.fill();
  }
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🛁": 욕조에 뜬 고무 오리와 수건을 얹은 친구 */
export function BathIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  return (
    <Svg>
      <g transform="translate(40 4) scale(.56)">
        <Critter spec={A.BEAR} mood={mood} still />
      </g>
      <svg x="40" y="4" width="56" height="56" viewBox="0 0 100 100" overflow="visible">
        <Hat who={2} color="#ffffff" />
      </svg>
      <svg x="6" y="21" width="42" height="42" viewBox="0 0 100 100" overflow="visible">
        <NumDuck n={7} mood="float" />
      </svg>
      <path d="M6 56 Q14 50 22 56 T38 56 T54 56 T70 56 T86 56 T94 56 V62 H6 Z" fill="#6fc6f7" {...thin} />
      <path d="M3 61 H97 C98 61 98 68 96 68 H93 C93 86 84 95 70 95 H30 C16 95 7 86 7 68 H4 C2 68 2 61 3 61 Z" fill="#fff" {...thin} />
      <path d="M17 74 C18 82 23 87 31 87" fill="none" stroke="#cfe3f2" strokeWidth={4} strokeLinecap="round" />
      <path d="M26 95 L23 99 M74 95 L77 99" {...thin} strokeWidth={LINE * 1.5} />
    </Svg>
  );
}
