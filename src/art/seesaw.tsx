import { AnimatePresence, motion } from "framer-motion";
import { memo, useLayoutEffect, useRef, useState } from "react";
import { reducedMotion } from "../fx/bus";
import type { Seesaw, SeesawFriend, SeesawLayout } from "../lib/seesaw";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";

/*
 * 기우뚱 시소의 그림.
 * 자리와 기울기는 lib/seesaw 가 한 순간씩 셈하고, 여기서는 그 값을 친구와 널빤지의 transform 에 바로 적는다
 * (React 로 다시 그리는 것은 표정 · 빛나는 돗자리 · 말풍선처럼 가끔 바뀌는 것뿐이다).
 * 겹치는 차례(뒤에서 앞으로): 받침 친구 9 · 의자 뒤판 12 · 앉은 친구 14 · 받침대 19 · 의자 앞판과 널빤지 20 ·
 * 돗자리 30 · 기다리는 친구 34 · 뛰는 친구 40 · 말풍선 50
 */

/** 시소를 타는 친구들 (data 의 SEESAW_FRIENDS 와 같은 차례) */
const SPECS: CritterSpec[] = [A.DOG, A.PANDA, A.PIG, A.BEAR, FR.PENGUIN, FR.FROG, A.CAT, A.KOALA];

/** 왼쪽 자리 · 오른쪽 자리의 색 (앞판 · 뒤판 · 글씨) */
const SEAT = {
  L: { front: "#ff9aa5", back: "#e9707f", text: "#be123c" },
  R: { front: "#8fd0ff", back: "#5fb1ea", text: "#0369a1" },
} as const;

/** 화면에 잠깐 뜨는 말: 무거운 쪽의 말풍선(side) 또는 가운데의 큰 글씨 */
export interface SeesawWord {
  id: number;
  text: string;
  x: number;
  y: number;
  side?: "L" | "R";
}

interface SceneProps {
  sim: Seesaw;
  layout: SeesawLayout;
  /** 판이 바뀌면 새로 그린다 */
  roundId: number;
  friends: SeesawFriend[];
  /** 무리마다의 친구 수 (한 명씩 태우는 판은 없다) */
  groups: number[] | null;
  moods: Record<string, Mood>;
  /** 오른쪽에 탔거나 타러 가는 친구들 */
  riding: readonly string[];
  /** 빛나는 친구 · 빛나는 무리 */
  glowFriend: string | null;
  glowGroup: number | null;
  /** 고른 무리 (돗자리가 비어 보이게) */
  picked: number | null;
  /** 받침대: 없음 · 받치고 있음 · 빠짐 */
  posts: "none" | "up" | "down";
  cheer: boolean;
  words: SeesawWord[];
  onFriend: (id: string) => void;
  onGroup: (group: number) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function SeesawScene(p: SceneProps) {
  const { sim, layout: l } = p;
  const els = useRef(new Map<string, HTMLDivElement>());
  const beams = useRef<(SVGSVGElement | null)[]>([null, null]);
  /** 무거운 쪽 (받침 친구가 쳐다본다): -1 왼쪽 · 0 평평 · 1 오른쪽 */
  const [lean, setLean] = useState(0);

  useLayoutEffect(() => {
    sim.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    let shown = 0;
    const draw = () => {
      const s = sim.layout?.s ?? 1;
      for (const b of sim.bodies) {
        const el = els.current.get(b.f.id);
        if (!el) continue;
        const q = clamp(b.q, -0.3, 0.3);
        const kx = b.k * b.show * (1 + q * 0.7);
        const ky = b.k * b.show * (1 - q);
        el.style.transform = `translate3d(${(b.x - s / 2).toFixed(2)}px,${(b.y - b.lift - s).toFixed(2)}px,0) rotate(${b.r.toFixed(4)}rad) scale(${kx.toFixed(3)},${ky.toFixed(3)})`;
        const z = String(sim.depth(b));
        if (el.style.zIndex !== z) el.style.zIndex = z;
      }
      const turn = `rotate(${sim.tilt.toFixed(4)}rad)`;
      beams.current.forEach((el) => el && (el.style.transform = turn));
      const side = Math.abs(sim.tilt) < 0.05 ? 0 : Math.sign(sim.tilt);
      if (side !== shown) {
        shown = side;
        setLean(side);
      }
    };
    const loop = (now: number) => {
      sim.advance(Math.max(0, (now - last) / 1000));
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sim]);

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <Lawn l={l} />

      {p.groups && l.mat
        ? p.groups.map((n, i) => (
            <Mat
              key={`${p.roundId}-${i}`}
              l={l}
              i={i}
              n={n}
              glow={p.glowGroup === i}
              empty={p.picked === i}
              onPress={() => p.onGroup(i)}
            />
          ))
        : l.homes.map((h, i) => (
            <span
              key={i}
              className="pointer-events-none absolute rounded-[50%] bg-green-900/20"
              style={{ left: h.x - l.wait * 0.42, top: h.y - l.wait * 0.1, width: l.wait * 0.84, height: l.wait * 0.2 }}
            />
          ))}

      <Pivot l={l} lean={p.cheer ? 0 : lean} cheer={p.cheer} />
      <Beam l={l} part="back" bind={(el) => (beams.current[0] = el)} />
      {p.friends.map((f) => {
        const on = f.side === "L" || p.riding.includes(f.id);
        return (
          <div
            key={f.id}
            ref={(el) => {
              if (el) els.current.set(f.id, el);
              else els.current.delete(f.id);
            }}
            data-friend={f.id}
            data-on={on}
            onPointerDown={() => p.onFriend(f.id)}
            className="absolute left-0 top-0 cursor-pointer"
            style={{
              width: l.s,
              height: l.s,
              transformOrigin: "50% 100%",
              willChange: "transform",
              transform: "translate3d(-999px,-999px,0)",
              // 돗자리에 모여 있는 동안은 돗자리를 누르는 것으로 친다
              pointerEvents: p.groups && !on ? "none" : "auto",
            }}
          >
            {p.glowFriend === f.id ? <Halo /> : null}
            <Friend who={f.who} mood={p.moods[f.id] ?? "idle"} dir={f.side === "L" ? 1 : on ? -1 : 0} />
          </div>
        );
      })}
      {p.posts !== "none" ? <Posts l={l} up={p.posts === "up"} /> : null}
      <Beam l={l} part="front" bind={(el) => (beams.current[1] = el)} />

      <AnimatePresence>
        {p.words.map((w) => (
          <Word key={w.id} w={w} l={l} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** 친구: 왼쪽 친구는 오른쪽을, 오른쪽에 탄 친구는 왼쪽을, 기다리는 친구는 시소를 올려다본다 */
const Friend = memo(function Friend({ who, mood, dir }: { who: number; mood: Mood; dir: -1 | 0 | 1 }) {
  return <Critter spec={SPECS[who]} mood={mood} look={dir === 0 ? UP : dir > 0 ? RIGHT : LEFT} />;
});
const UP = { x: 0, y: -0.6 };
const LEFT = { x: -0.7, y: 0 };
const RIGHT = { x: 0.7, y: 0 };

/** 누르면 되는 친구 둘레의 노란 빛 */
function Halo() {
  return (
    <motion.span
      className="pointer-events-none absolute -inset-[6%] rounded-full border-[5px] border-yellow-300 bg-yellow-200/50"
      style={{ boxShadow: "0 0 16px 5px rgba(250,204,21,0.75)" }}
      animate={{ scale: [1, 1.08, 1], opacity: [1, 0.65, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}

/* ---------- 땅 · 돗자리 ---------- */

function Lawn({ l }: { l: SeesawLayout }) {
  const { w, h, s } = l;
  const y = l.ground - s * 0.5;
  const tuft = (x: number, ty: number, k: number) => (
    <path
      key={`${x}-${ty}`}
      d="M-9 0 Q-8 -9 -13 -15 M0 0 Q0 -11 0 -19 M9 0 Q8 -9 13 -15"
      transform={`translate(${x} ${ty}) scale(${(k * s) / 64})`}
      fill="none"
      stroke="#7cc766"
      strokeWidth={4}
      strokeLinecap="round"
    />
  );
  return (
    <svg className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} aria-hidden>
      <path
        d={`M0 ${y - 16} C ${w * 0.25} ${y - 40} ${w * 0.45} ${y - 4} ${w * 0.62} ${y - 16} S ${w * 0.9} ${y - 36} ${w} ${y - 20} V${h} H0 Z`}
        fill="#c9f2b0"
      />
      <path d={`M0 ${y + 10} C ${w * 0.3} ${y - 8} ${w * 0.7} ${y - 8} ${w} ${y + 10} V${h} H0 Z`} fill="#a5e08c" />
      <ellipse cx={l.cx} cy={l.ground + s * 0.04} rx={l.len + s * 1.15} ry={s * 0.2} fill="#86cf72" />
      {tuft(w * 0.045, y + s * 0.34, 0.8)}
      {tuft(w * 0.955, y + s * 0.42, 0.9)}
      {tuft(l.cx - l.len * 0.62, l.ground + s * 0.42, 0.7)}
      {tuft(l.cx + l.len * 0.74, l.ground + s * 0.5, 0.65)}
    </svg>
  );
}

/** 한 무리가 모여 있는 돗자리. 돗자리째 누른다 */
function Mat({ l, i, n, glow, empty, onPress }: { l: SeesawLayout; i: number; n: number; glow: boolean; empty: boolean; onPress: () => void }) {
  const h = l.homes[i];
  if (!h || !l.mat) return null;
  return (
    <motion.button
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 20, delay: i * 0.05 }}
      whileTap={{ scale: 0.95 }}
      onPointerDown={onPress}
      aria-label={`친구 ${n}명 태우기`}
      data-group={i}
      data-n={n}
      className={`absolute rounded-[1.6rem] border-4 border-white transition-colors ${empty ? "bg-white/40" : "bg-[#fff7d6]"}`}
      style={{
        left: h.x - l.mat.w / 2,
        top: h.y - l.mat.h + l.wait * 0.1,
        width: l.mat.w,
        height: l.mat.h,
        zIndex: 30,
        boxShadow: "0 6px 0 0 rgba(21,94,45,.18)",
        touchAction: "manipulation",
      }}
    >
      {glow ? (
        <motion.span
          className="pointer-events-none absolute -inset-2.5 rounded-[2.1rem] border-[6px] border-yellow-300"
          style={{ boxShadow: "0 0 16px 5px rgba(250,204,21,0.75)" }}
          animate={{ scale: [1, 1.05, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      ) : null}
    </motion.button>
  );
}

/* ---------- 시소 ---------- */

/** 시소를 받치고 있는 친구: 무거운 쪽을 쳐다본다 */
function Pivot({ l, lean, cheer }: { l: SeesawLayout; lean: number; cheer: boolean }) {
  const h = l.ground - l.cy;
  const w = l.s * 1.75;
  return (
    <svg
      className="pointer-events-none absolute overflow-visible"
      style={{ left: l.cx - w / 2, top: l.cy - l.s * 0.02, zIndex: 9 }}
      width={w}
      height={h}
      aria-hidden
    >
      <path
        d={`M${w * 0.02} ${h} C ${w * 0.04} ${h * 0.3} ${w * 0.26} 0 ${w * 0.5} 0 S ${w * 0.96} ${h * 0.3} ${w * 0.98} ${h} Z`}
        fill="#bfa7f2"
        stroke={INK}
        strokeWidth={l.s * 0.034}
        strokeLinejoin="round"
      />
      <path d={`M${w * 0.1} ${h * 0.97} C ${w * 0.3} ${h * 0.8} ${w * 0.7} ${h * 0.8} ${w * 0.9} ${h * 0.97} Z`} fill="#a98ce8" />
      <g transform={`translate(${w / 2} ${h * 0.5}) scale(${l.s / 100})`}>
        <Face x={0} y={0} s={1} mood={cheer ? "cheer" : "idle"} look={{ x: lean * 1.3, y: lean ? 0.9 : -0.4 }} />
        <Shine x={-44} y={-6} rx={5} ry={9} rot={30} />
      </g>
    </svg>
  );
}

/** 널빤지와 양쪽 의자. 친구들은 의자의 뒤판과 앞판 사이에 앉는다 */
const Beam = memo(BeamArt, (a, b) => a.l === b.l && a.part === b.part);

function BeamArt({ l, part, bind }: { l: SeesawLayout; part: "back" | "front"; bind: (el: SVGSVGElement | null) => void }) {
  const { s, len } = l;
  const line = { stroke: INK, strokeWidth: s * 0.034, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const seat = (x: number, c: { front: string; back: string }) =>
    part === "back" ? (
      <path
        d={`M${x - 0.99 * s} ${-0.4 * s} H${x + 0.99 * s} L${x + 0.92 * s} 0 H${x - 0.92 * s} Z`}
        fill={c.back}
        {...line}
      />
    ) : (
      <g transform={`translate(${x} 0)`}>
        <path
          d={`M${-1.04 * s} ${-0.33 * s} H${1.04 * s} L${0.94 * s} ${-0.02 * s} Q${0.92 * s} ${0.08 * s} ${0.82 * s} ${0.08 * s} H${-0.82 * s} Q${-0.92 * s} ${0.08 * s} ${-0.94 * s} ${-0.02 * s} Z`}
          fill={c.front}
          {...line}
        />
        <path d={`M${-0.84 * s} ${-0.23 * s} H${-0.3 * s}`} stroke="rgba(255,255,255,.6)" strokeWidth={s * 0.06} strokeLinecap="round" />
      </g>
    );
  return (
    <svg
      ref={bind}
      className="pointer-events-none absolute overflow-visible"
      width={2}
      height={2}
      style={{ left: l.cx, top: l.cy, zIndex: part === "back" ? 12 : 20, transformOrigin: "0 0", willChange: "transform" }}
      aria-hidden
    >
      {part === "front" ? (
        <>
          <rect x={-len - s * 0.5} y={-0.02 * s} width={(len + s * 0.5) * 2} height={0.17 * s} rx={0.085 * s} fill="#f2b36b" {...line} />
          <path
            d={`M${-len * 0.42} ${0.045 * s} H${-len * 0.12} M${len * 0.16} ${0.075 * s} H${len * 0.4}`}
            stroke="#d99346"
            strokeWidth={s * 0.028}
            strokeLinecap="round"
          />
        </>
      ) : null}
      {seat(-len, SEAT.L)}
      {seat(len, SEAT.R)}
      {part === "front" ? <circle cx={0} cy={0.065 * s} r={0.15 * s} fill="#ffd84d" {...line} /> : null}
    </svg>
  );
}

/** 시소를 붙잡고 있는 받침대 둘. 고르고 나면 쏙 빠진다 */
function Posts({ l, up }: { l: SeesawLayout; up: boolean }) {
  const h = l.ground - l.cy - l.s * 0.06;
  return (
    <>
      {[-1, 1].map((side) => (
        <motion.span
          key={side}
          className="pointer-events-none absolute"
          initial={false}
          animate={up ? { y: 0, scaleY: 1, opacity: 1 } : { y: h * 0.7, scaleY: 0.1, opacity: 0 }}
          transition={up ? { type: "spring", stiffness: 320, damping: 18 } : { duration: 0.16 }}
          style={{
            left: l.cx + side * l.len - l.s * 0.32,
            top: l.cy + l.s * 0.09,
            width: l.s * 0.64,
            height: h,
            zIndex: 19,
            originY: 1,
            borderRadius: l.s * 0.1,
            border: `${l.s * 0.034}px solid ${INK}`,
            background: "repeating-linear-gradient(180deg,#ffe08a 0 25%,#ffc94d 25% 50%)",
          }}
        />
      ))}
    </>
  );
}

/* ---------- 말 ---------- */

/** 무거운 쪽 친구들의 말풍선 · 가운데의 큰 "똑같다!" */
function Word({ w, l }: { w: SeesawWord; l: SeesawLayout }) {
  const pop = {
    initial: { scale: 0.3, opacity: 0, y: 14 },
    animate: { scale: 1, opacity: 1, y: 0 },
    exit: { scale: 0.8, opacity: 0, y: -10, transition: { duration: 0.16 } },
    transition: { type: "spring", stiffness: 420, damping: 17 } as const,
  };
  if (!w.side) {
    return (
      <motion.span
        {...pop}
        className="pointer-events-none absolute whitespace-nowrap leading-none text-orange-600"
        style={{
          left: w.x,
          top: Math.max(0, w.y),
          zIndex: 50,
          x: "-50%",
          fontSize: clamp(l.s * 0.78, 36, 76),
          WebkitTextStroke: "8px #fff",
          paintOrder: "stroke fill",
        }}
      >
        {w.text}
      </motion.span>
    );
  }
  const size = clamp(l.s * 0.36, 19, 34);
  // 글자 수로 폭을 어림해서 화면 밖으로 나가지 않게 (꼬리는 말하는 친구를 가리킨다)
  const half = (w.text.length * size * 0.94 + size * 1.5) / 2;
  const x = clamp(w.x, half + 6, l.w - half - 6);
  return (
    <motion.span
      {...pop}
      className="pointer-events-none absolute whitespace-nowrap rounded-full border-[3px] border-white bg-white leading-none shadow-lg"
      style={{
        left: x,
        top: Math.max(2, w.y - size * 2.2),
        zIndex: 50,
        x: "-50%",
        padding: `${size * 0.36}px ${size * 0.66}px`,
        fontSize: size,
        color: SEAT[w.side].text,
        originY: 1,
      }}
    >
      {w.text}
      <span
        className="absolute top-full h-0 w-0 border-x-[9px] border-t-[12px] border-x-transparent border-t-white"
        style={{ left: `calc(50% + ${clamp(w.x - x, -half * 0.7, half * 0.7)}px - 9px)` }}
      />
    </motion.span>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🛝🐻": 곰이 앉은 쪽이 내려가고 작은 친구 쪽이 올라간 시소 */
export function SeesawIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  const head = (x: number, y: number, s: number, spec: CritterSpec, look: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-21" cy="-21" r="10" fill={spec.earColor ?? spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="21" cy="-21" r="10" fill={spec.earColor ?? spec.fur} {...stroke} strokeWidth={LINE / s} />
      <circle cx="0" cy="0" r="28" fill={spec.fur} {...stroke} strokeWidth={LINE / s} />
      {spec === A.PANDA ? (
        <g fill="#2f2a2a">
          <ellipse cx="-12" cy="1" rx="8" ry="10" transform="rotate(25 -12 1)" />
          <ellipse cx="12" cy="1" rx="8" ry="10" transform="rotate(-25 12 1)" />
          <circle cx="-11.4" cy="0" r="5.6" fill="#fff" />
          <circle cx="11.4" cy="0" r="5.6" fill="#fff" />
        </g>
      ) : (
        <ellipse cx="0" cy="11" rx="12.5" ry="9" fill={spec.light} />
      )}
      <ellipse cx="0" cy="7" rx="4.2" ry="3.2" fill={INK} />
      <Face x={0} y={0} s={0.95} mood={mood} look={{ x: look, y: 0 }} />
    </g>
  );
  return (
    <Svg>
      <ellipse cx="50" cy="93" rx="44" ry="5" fill="rgba(74,52,38,.16)" />
      <path d="M32 92 C 33 68 41 56 50 56 C 59 56 67 68 68 92 Z" fill="#bfa7f2" {...thin} />
      <circle cx="44.5" cy="76" r="2.4" fill={INK} />
      <circle cx="55.5" cy="76" r="2.4" fill={INK} />
      <path d="M46.5 81 Q50 84.5 53.5 81" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <g transform="rotate(-13 50 57)">
        <path d="M2 45 H42 L40 57 H4 Z" fill={SEAT.L.back} {...thin} />
        <path d="M58 45 H98 L96 57 H60 Z" fill={SEAT.R.back} {...thin} />
      </g>
      {/* 무거운 쪽에 둘, 가벼운 쪽에 하나 */}
      {head(13.5, 52, 0.4, A.BEAR, 0.6)}
      {head(32, 48, 0.4, A.BEAR, 0.6)}
      {head(74, 28, 0.46, A.PANDA, -0.6)}
      <g transform="rotate(-13 50 57)">
        <rect x="4" y="55" width="92" height="7" rx="3.5" fill="#f2b36b" {...thin} />
        <path d="M1 48 H43 L40.5 58 Q40 60 38 60 H6 Q4 60 3.5 58 Z" fill={SEAT.L.front} {...thin} />
        <path d="M57 48 H99 L96.5 58 Q96 60 94 60 H62 Q60 60 59.5 58 Z" fill={SEAT.R.front} {...thin} />
        <circle cx="50" cy="58.5" r="5" fill="#ffd84d" {...thin} />
      </g>
    </Svg>
  );
}
