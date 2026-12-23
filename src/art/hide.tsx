import { AnimatePresence, motion } from "framer-motion";
import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { reducedMotion } from "../fx/bus";
import { NUM_COLORS, type HideCover, type HideTheme, type PororoName } from "../lib/data";
import { COVER_K, type HideAndSeek, type HideFriend, type HideLayout, type HideThing } from "../lib/hide";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import { PointUp } from "./icons";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { BLUSH, INK, LINE, stroke } from "./palette";
import { PORORO_ART } from "./pororo";
import type { ArtProps, Mood } from "./types";

/*
 * 몇 마리일까? (숨바꼭질)의 그림.
 * 자리와 움직임은 lib/hide 가 한 순간씩 셈하고, 여기서는 그 값을 친구 · 덤불 · 버섯의 transform 에 바로 적는다
 * (React 로 다시 그리는 것은 표정 · 빛나는 버섯 · 말풍선처럼 가끔 바뀌는 것뿐이다).
 * 한 화면에 얼굴이 스물까지 나와서, 친구 그림 속은 되도록 가만히 두고(Critter 의 still) 숨 쉬기와 통통거리기도
 * 바깥에서 transform 으로 한다. SVG 속이 움직이면 매 순간 다시 칠해야 해서 느린 전화기에서 뚝뚝 끊긴다.
 * 겹치는 차례(뒤에서 앞으로): 집 6 · 바구니 안쪽 9 · 줄마다 친구 10 + 4×줄, 덤불 12 + 4×줄 · 바구니로 뛰는 친구 18 ·
 * 뒤 버섯 26 · 그 위 친구 27 · 앞 버섯 30 · 그 위 친구 31 · 뛰는 친구 40 · 가리키는 손 45 · 말풍선 50
 * 숨는 곳은 폭 150 · 높이 60 쯤의 칸에 그린다 (땅이 0, 위가 음수. 덤불 윗선은 -50 쯤이고 COVER_K 배로 놓인다)
 */

/** 숨는 친구들 (data 의 HIDE_FRIENDS 와 같은 차례) */
const SPECS: CritterSpec[] = [
  A.RABBIT,
  A.DOG,
  A.CAT,
  A.BEAR,
  A.PANDA,
  A.MONKEY,
  A.MOUSE,
  A.KOALA,
  A.PIG,
  A.FOX,
  A.TIGER,
  A.LION,
  A.ELEPHANT,
  A.HAMSTER,
  FR.FROG,
  FR.GIRAFFE,
  FR.DEER,
  FR.SHEEP,
];

/** 화면에 잠깐 뜨는 말풍선 */
export interface HideWord {
  id: number;
  text: string;
  x: number;
  y: number;
}

/** 버섯의 모습: 그냥 · 빛난다 · 잠들었다 (이번 판에는 눌리지 않는다) · 맞힌 답 */
export type CapState = "on" | "glow" | "off" | "won";

interface SceneProps {
  sim: HideAndSeek;
  layout: HideLayout;
  roundId: number;
  theme: HideTheme;
  /** 숨는 자리마다 무엇이 있는지 (null 이면 아무것도 없다) */
  covers: (HideCover | null)[];
  friends: HideFriend[];
  /** 집의 층마다 사는 친구 (HIDE_FRIENDS 의 번호) */
  tenants: number[];
  tenantMood: Mood;
  moods: Record<string, Mood>;
  /** 눌러 본 친구의 머리에 꽂힌 꽃 (누른 차례) */
  flowers: Record<string, number>;
  /** 눈을 가리고 있는 친구 */
  blind: readonly string[];
  /** 눌러서 불러내면 되는 친구들 (같이 하는 판) */
  callable: readonly string[];
  /** 첫 버섯의 숫자 */
  first: number;
  capStates: CapState[];
  /** 친구가 내려앉은 횟수 (버섯의 숫자가 톡 튄다) */
  landed: Record<number, number>;
  /** 갓에 그 수만큼 점을 찍는다 */
  spots: boolean;
  /** 불렀는데 아무도 오지 않은 버섯들 */
  empties: number[];
  words: HideWord[];
  onFriend: (id: string) => void;
  onCover: (spot: number) => void;
  onCap: (i: number) => void;
  onHouse: (row: number) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 색을 어둡게 (k < 0) · 밝게 (k > 0) */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const to = k < 0 ? 0 : 255;
  const mix = (v: number) => Math.round(v + (to - v) * Math.abs(k));
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/** 숨는 곳 · 바구니(친구 크기 100) 그림의 칸. 땅이 0 이고, 바구니는 땅보다 낮은 데까지 불룩하다 */
const BOX = { x: -84, y: -84, w: 168, h: 100 };
const DEN = { x: -168, y: -84, w: 336, h: 132 };
/** 버섯 그림의 칸 (갓의 폭 100) */
const CAP = { x: -58, y: -112, w: 116, h: 124 };

export function HideScene(p: SceneProps) {
  const { sim, layout: l } = p;
  const els = useRef(new Map<string, HTMLDivElement>());
  const coverEls = useRef<(HTMLElement | null)[]>([]);
  const capEls = useRef<(HTMLElement | null)[]>([]);
  const denBack = useRef<HTMLDivElement>(null);
  const houseEl = useRef<HTMLDivElement>(null);
  const moods = useRef(p.moods);
  moods.current = p.moods;

  useLayoutEffect(() => {
    sim.still = reducedMotion();
    let raf = 0;
    let last = performance.now();
    /** 기뻐서 통통거리는 만큼 (친구마다 0~1, 표정이 바뀌면 스르르) */
    const joy = new Map<string, number>();
    const put = (el: HTMLElement | null | undefined, v: HideThing | undefined, lean = 0.6) => {
      if (!el || !v) return;
      const q = clamp(v.q, -0.35, 0.35);
      const k = Math.max(0, v.show);
      el.style.transform = `rotate(${(v.r * lean).toFixed(4)}rad) scale(${(k * (1 + q * 0.5)).toFixed(3)},${(k * (1 - q)).toFixed(3)})`;
      el.style.visibility = k < 0.02 ? "hidden" : "visible";
    };
    const draw = (now: number, dt: number) => {
      const s = sim.layout?.s ?? 1;
      sim.bodies.forEach((b, i) => {
        const el = els.current.get(b.f.id);
        if (!el) return;
        const glad = moods.current[b.f.id] === "happy" && b.at !== "air" ? 1 : 0;
        const merry = (joy.get(b.f.id) ?? 0) + (glad - (joy.get(b.f.id) ?? 0)) * Math.min(1, dt * 9);
        joy.set(b.f.id, merry);
        const hop = sim.still ? 0 : merry * Math.abs(Math.sin(now / 222)) * s * b.k * 0.06;
        const breath = sim.still ? 0 : Math.sin(now / 414 + i * 1.7) * 0.012;
        const q = clamp(b.q, -0.3, 0.3);
        const kx = b.k * (1 + q * 0.7);
        const ky = b.k * (1 - q + breath);
        // 공중제비는 몸 가운데를 중심으로 돈다
        const mid = b.flip || b.spin ? s * b.k * 0.5 : 0;
        const x = b.x - mid * Math.sin(b.r);
        const y = b.y - b.lift - hop - mid * (1 - Math.cos(b.r));
        el.style.transform = `translate3d(${(x - s / 2).toFixed(2)}px,${(y - s).toFixed(2)}px,0) rotate(${b.r.toFixed(4)}rad) scale(${kx.toFixed(3)},${ky.toFixed(3)})`;
        const z = String(sim.depth(b));
        if (el.style.zIndex !== z) el.style.zIndex = z;
        const cut = sim.buried(b);
        const clip = cut > 0.004 ? `inset(-40% -40% ${(cut * 100).toFixed(1)}% -40%)` : "none";
        if (el.style.clipPath !== clip) el.style.clipPath = clip;
        el.style.visibility = cut > 0.94 || b.at === "off" ? "hidden" : "visible";
      });
      coverEls.current.forEach((el, i) => put(el, sim.covers[i]));
      put(denBack.current, sim.covers[0]);
      capEls.current.forEach((el, i) => put(el, sim.caps[i], 1));
      put(houseEl.current, sim.house, 0.3);
    };
    const loop = (now: number) => {
      const dt = Math.max(0, (now - last) / 1000);
      sim.advance(dt);
      last = now;
      draw(now, dt);
      raf = requestAnimationFrame(loop);
    };
    draw(last, 0);
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sim]);

  const u = l.s / 100;
  const won = p.capStates.includes("won");
  const pointed = l.caps[p.capStates.indexOf("glow")];
  /** 땅의 (x, y) 에 그림 칸 b 를 k 배로 놓는다 (바구니만 밑바닥, 나머지는 땅을 짚고 흔들린다) */
  const box = (x: number, y: number, b: typeof BOX, k: number, z: number) => ({
    left: x + b.x * k,
    top: y + b.y * k,
    width: b.w * k,
    height: b.h * k,
    zIndex: z,
    transformOrigin: b === DEN ? "50% 94%" : `50% ${(-b.y / b.h) * 100}%`,
    willChange: "transform",
    visibility: "hidden" as const,
  });

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <Land l={l} theme={p.theme} />

      {l.house ? (
        <div
          ref={houseEl}
          key={`house-${p.roundId}`}
          className="absolute"
          style={{
            left: l.house.x - l.house.cell * 2.9,
            top: l.house.y - l.house.cell * (l.house.rows + 1.2),
            width: l.house.cell * 5.8,
            height: l.house.cell * (l.house.rows + 1.2),
            zIndex: 6,
            transformOrigin: "50% 100%",
            visibility: "hidden",
          }}
        >
          <House rows={l.house.rows} cell={l.house.cell} tenants={p.tenants} mood={p.tenantMood} onPress={p.onHouse} />
        </div>
      ) : null}

      {l.den ? (
        <div ref={denBack} key={`den-${p.roundId}`} className="pointer-events-none absolute" style={box(l.den.x, l.den.y, DEN, u, 9)}>
          <Art box={DEN}>
            <DenBack />
          </Art>
        </div>
      ) : null}

      {p.friends.map((f) => (
        <div
          key={f.id}
          ref={(el) => {
            if (el) els.current.set(f.id, el);
            else els.current.delete(f.id);
          }}
          data-friend={f.id}
          onPointerDown={() => p.onFriend(f.id)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{
            width: l.s,
            height: l.s,
            transformOrigin: "50% 100%",
            willChange: "transform",
            transform: "translate3d(-999px,-999px,0)",
          }}
        >
          {p.callable.includes(f.id) ? <Halo /> : null}
          <span className="relative block h-full w-full">
            <Friend who={f.who} pororo={f.pororo} mood={p.moods[f.id] ?? "idle"} blind={p.blind.includes(f.id)} dancing={won} />
          </span>
          {p.flowers[f.id] ? <HeadFlower n={p.flowers[f.id]} /> : null}
        </div>
      ))}

      {l.den ? (
        <div
          ref={(el) => {
            coverEls.current[0] = el;
          }}
          key={`front-${p.roundId}`}
          data-cover={0}
          onPointerDown={() => p.onCover(0)}
          className="absolute cursor-pointer"
          style={box(l.den.x, l.den.y, DEN, u, 16)}
        >
          <Art box={DEN}>
            <DenFront />
          </Art>
        </div>
      ) : (
        l.spots.map((spot, i) => {
          const kind = p.covers[i];
          return (
            <div
              key={`${p.roundId}-${i}`}
              ref={(el) => {
                coverEls.current[i] = el;
              }}
              data-cover={i}
              onPointerDown={() => p.onCover(i)}
              className={`absolute ${kind ? "cursor-pointer" : "pointer-events-none"}`}
              style={box(spot.x, spot.y, BOX, u * COVER_K, 12 + spot.tier * 4)}
            >
              {kind ? <Cover kind={kind} /> : null}
            </div>
          );
        })
      )}

      {l.caps.map((c, i) => {
        const n = p.first + i;
        const state = p.capStates[i] ?? "on";
        const k = l.cap / 100;
        return (
          <button
            key={i}
            ref={(el) => {
              capEls.current[i] = el;
            }}
            data-cap={n}
            data-state={state}
            aria-label={`${n}`}
            aria-disabled={state === "off" || undefined}
            onPointerDown={() => p.onCap(i)}
            className="absolute block"
            style={{ ...box(c.x, c.foot, CAP, k, c.back ? 26 : 30), touchAction: "manipulation" }}
          >
            <Cap n={n} state={state} hits={p.landed[i] ?? 0} spots={p.spots} />
          </button>
        );
      })}

      <AnimatePresence>
        {pointed ? <Hand key="hand" x={pointed.x} y={pointed.foot - l.cap * 0.54} size={l.cap * 0.62} /> : null}
        {p.empties.map((cap, i) => (l.caps[cap] ? <Nobody key={`nobody-${cap}`} l={l} cap={cap} delay={i * 0.16} /> : null))}
        {p.words.map((w) => (
          <Bubble key={w.id} w={w} l={l} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** 숨는 곳 · 바구니 · 버섯이 같이 쓰는 그림 칸 */
function Art({ box, children }: { box: typeof BOX; children: ReactNode }) {
  return (
    <svg
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      className="pointer-events-none block h-full w-full overflow-visible"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/* ---------- 친구 ---------- */

const Friend = memo(function Friend({
  who,
  pororo,
  mood,
  blind,
  dancing,
}: {
  who: number;
  pororo?: PororoName;
  mood: Mood;
  blind: boolean;
  dancing: boolean;
}) {
  if (pororo) {
    const Art = PORORO_ART[pororo].C;
    return <Art mood={mood} />;
  }
  const spec = SPECS[who % SPECS.length];
  // 숨어서 "나도 있어!" 하고 팔을 흔들 때만 그림 속이 움직인다 (춤은 lib/hide 가 추게 한다)
  return blind ? <BlindFriend spec={spec} /> : <Critter spec={spec} mood={mood} still={mood !== "cheer" || dancing} />;
});

/** 눈만 가리면 안 보이는 줄 아는 친구 */
function BlindFriend({ spec }: { spec: CritterSpec }) {
  const y = spec.faceY ?? 44;
  const c = spec.limbs ?? spec.fur;
  const paw = (side: number) => (
    <g key={side}>
      <path d={`M${50 + side * 22} 77 C ${50 + side * 34} 68 ${50 + side * 28} ${y + 14} ${50 + side * 15} ${y + 3}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d={`M${50 + side * 22} 77 C ${50 + side * 34} 68 ${50 + side * 28} ${y + 14} ${50 + side * 15} ${y + 3}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={50 + side * 12} cy={y} rx={10} ry={9} fill={c} {...stroke} />
    </g>
  );
  return (
    <span className="relative block h-full w-full">
      <Critter spec={{ ...spec, arms: false }} mood="idle" still />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        {[-1, 1].map(paw)}
      </svg>
    </span>
  );
}

const PETALS = ["#ff8fab", "#ffd23f", "#8fd3ff", "#c4a5ff", "#ff9f6b"];

function Blossom({ x, y, r, c, heart = "#ffe08a" }: { x: number; y: number; r: number; c: string; heart?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((d) => (
        <circle key={d} cx={0} cy={-r * 0.62} r={r * 0.52} fill={c} stroke={INK} strokeWidth={LINE * 0.7} transform={`rotate(${d})`} />
      ))}
      <circle r={r * 0.4} fill={heart} stroke={INK} strokeWidth={LINE * 0.6} />
    </g>
  );
}

/** 눌러 본 친구의 머리에 꽂히는 꽃: 어느 친구를 세었는지 보인다 */
function HeadFlower({ n }: { n: number }) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      initial={{ scale: 0, rotate: -80 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 14 }}
      style={{ originX: "70%", originY: "20%" }}
      aria-hidden
    >
      <Blossom x={70} y={21} r={11.5} c={PETALS[(n - 1) % PETALS.length]} />
    </motion.svg>
  );
}

/** 누르면 되는 친구 둘레의 노란 빛 */
function Halo() {
  return (
    <motion.span
      className="pointer-events-none absolute -inset-[4%] rounded-full border-[5px] border-yellow-300 bg-yellow-200/50"
      style={{ boxShadow: "0 0 16px 5px rgba(250,204,21,0.75)" }}
      animate={{ scale: [1, 1.08, 1], opacity: [1, 0.65, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}

/* ---------- 숨는 곳 ---------- */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

function Bush({ fill, dark, shine, children }: { fill: string; dark: string; shine: string; children?: ReactNode }) {
  return (
    <>
      <path
        d="M-66 7 C-82 -4 -78 -32 -56 -33 C-54 -53 -28 -59 -15 -47 C-6 -60 21 -59 30 -46 C46 -57 68 -43 62 -27 C80 -22 80 1 65 7 Z"
        fill={fill}
        {...stroke}
      />
      <path
        d="M-66 5.5 C-77 -3 -71 -19 -56 -17 C-48 -30 -28 -28 -20 -17 C-8 -29 15 -28 24 -17 C36 -28 56 -24 58 -11 C71 -9 74 1 65 5.5 Z"
        fill={dark}
      />
      <path
        d="M-48 -30 q7 -10 17 -6 M-6 -46 q8 -7 18 -3 M36 -42 q8 -4 14 3"
        fill="none"
        stroke={shine}
        strokeWidth={4.4}
        strokeLinecap="round"
      />
      {children}
    </>
  );
}

function Leafy() {
  return (
    <>
      <path
        d="M-65 7 C-76 -8 -64 -30 -46 -27 C-38 -44 -18 -43 -9 -32 C0 -45 21 -43 27 -30 C42 -40 63 -29 62 -14 C75 -8 74 3 65 7 Z"
        fill="#5cb350"
        {...stroke}
      />
      <path d="M-52 2 C-54 -10 -48 -18 -42 -20 M-22 2 C-26 -12 -22 -20 -16 -26 M14 2 C10 -10 12 -20 18 -26 M46 2 C42 -8 44 -14 48 -20" fill="none" stroke="#46963c" strokeWidth={3.4} strokeLinecap="round" />
    </>
  );
}

function Pumpkin({ x, y, rx, ry, c }: { x: number; y: number; rx: number; ry: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-2 ${-ry + 3} C -3 ${-ry - 5} 2 ${-ry - 9} 7 ${-ry - 8} L6 ${-ry + 3} Z`} fill="#6da544" {...thin} />
      <ellipse rx={rx} ry={ry} fill={c} {...stroke} />
      <path
        d={`M${-rx * 0.42} ${-ry * 0.86} Q ${-rx * 0.8} 0 ${-rx * 0.42} ${ry * 0.86} M${rx * 0.42} ${-ry * 0.86} Q ${rx * 0.8} 0 ${rx * 0.42} ${ry * 0.86} M0 ${-ry * 0.94} V ${ry * 0.94}`}
        fill="none"
        stroke={shade(c, -0.2)}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Shine x={-rx * 0.58} y={-ry * 0.42} rx={3.6} ry={6} rot={30} />
    </g>
  );
}

const COVERS: Record<HideCover, () => ReactNode> = {
  bush: () => (
    <Bush fill="#86d06a" dark="#69ba50" shine="#c3efac">
      {[
        [-38, -14],
        [2, -20],
        [40, -10],
        [-12, -6],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={4.6} fill="#ff6b6b" stroke={INK} strokeWidth={LINE * 0.6} />
      ))}
    </Bush>
  ),
  flowers: () => (
    <>
      <Leafy />
      <Blossom x={-44} y={-30} r={14} c="#ff9ab8" />
      <Blossom x={-8} y={-36} r={15} c="#fff" heart="#ffc83d" />
      <Blossom x={30} y={-33} r={14} c="#c4a5ff" />
      <Blossom x={58} y={-13} r={11} c="#ffb36b" />
      <Blossom x={-64} y={-6} r={10} c="#ffd23f" heart="#fff3c4" />
    </>
  ),
  stump: () => (
    <>
      <path d="M-58 8 C-52 2 -50 -8 -48 -42 H48 C50 -8 52 2 58 8 C36 4 28 12 14 8 C2 12 -20 4 -30 8 C-40 12 -50 6 -58 8 Z" fill="#b98350" {...stroke} />
      <ellipse cx={0} cy={-43} rx={48} ry={8.5} fill="#f0cf9c" {...stroke} />
      <path d="M-30 -43 a30 4.8 0 0 1 60 0 M-14 -42.6 a14 2.4 0 0 1 28 0" fill="none" stroke="#cf9f63" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-30 -24 q-3 12 0 22 M-6 -28 q3 14 0 24 M22 -24 q-3 10 1 20" fill="none" stroke="#97663a" strokeWidth={3.2} strokeLinecap="round" />
      <path d="M36 -28 C 46 -36 58 -30 56 -22 C 50 -16 40 -18 36 -28 Z" fill="#86d06a" {...thin} />
    </>
  ),
  pumpkins: () => (
    <>
      <Pumpkin x={-43} y={-16} rx={27} ry={22} c="#f7a04b" />
      <Pumpkin x={44} y={-15} rx={26} ry={21} c="#f9b25f" />
      <Pumpkin x={0} y={-20} rx={33} ry={27} c="#f58b32" />
    </>
  ),
  hay: () => (
    <>
      <path d="M-44 -48 l-6 -9 M-20 -49 l3 -10 M10 -49 l-4 -9 M34 -48 l7 -9" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
      <path d="M-44 -48 l-6 -9 M-20 -49 l3 -10 M10 -49 l-4 -9 M34 -48 l7 -9" stroke="#f3cd66" strokeWidth={3} strokeLinecap="round" />
      <rect x={-64} y={-49} width={128} height={56} rx={15} fill="#f8d878" {...stroke} />
      <path
        d="M-50 -34 h18 M-20 -38 h16 M26 -36 h20 M-54 -18 h14 M-16 -20 h22 M30 -18 h22 M-46 -3 h20 M-6 -4 h16 M28 -3 h18"
        stroke="#dcae45"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <path d="M-30 -48 V6 M18 -48 V6" stroke="#c0603f" strokeWidth={5} />
    </>
  ),
  maple: () => (
    <Bush fill="#f59a56" dark="#e27f3c" shine="#ffd0a3">
      <path d="M-40 -10 l5 -6 l5 6 l-5 5 Z M4 -18 l5 -6 l5 6 l-5 5 Z M38 -8 l5 -6 l5 6 l-5 5 Z" fill="#ffd35c" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
    </Bush>
  ),
  snow: () => (
    <>
      <path
        d="M-72 7 C-74 -18 -56 -33 -40 -35 C-32 -52 -8 -58 6 -49 C24 -57 44 -46 48 -32 C64 -28 76 -12 72 7 Z"
        fill="#fbfdff"
        {...stroke}
      />
      <path d="M-71 5.5 C-70 -8 -58 -14 -46 -8 C-34 -20 -14 -18 -6 -8 C6 -18 28 -18 36 -6 C50 -14 68 -10 71 5.5 Z" fill="#d6e7f8" />
      <path d="M-26 -36 q8 -9 18 -6 M20 -42 q8 -2 11 5" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M-50 -14 l0 -8 M-54 -18 h8 M46 -16 l0 -8 M42 -20 h8" stroke="#a9c9ea" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  pine: () => (
    <>
      <path d="M-66 7 L-44 -22 L-54 -22 L-24 -50 L-8 -34 L6 -52 L22 -35 L32 -48 L56 -20 L46 -20 L66 7 Z" fill="#4fa37c" {...stroke} />
      <path d="M-24 -50 L-39 -36 C-33 -30 -30 -40 -25 -34 C-20 -28 -16 -38 -8 -34 Z M6 -52 L-7 -36 C0 -30 2 -40 8 -34 C13 -29 16 -38 22 -35 Z M32 -48 L23 -36 C29 -32 31 -38 36 -34 C40 -30 42 -36 45 -33 Z" fill="#fff" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-40 -4 l6 -8 M-10 -6 l6 -9 M22 -4 l6 -9" stroke="#2f7d5a" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  gift: () => (
    <>
      <rect x={-54} y={-38} width={108} height={45} rx={5} fill="#ff8fa3" {...stroke} />
      {[
        [-38, -22],
        [-24, -5],
        [38, -22],
        [24, -5],
        [-42, -4],
        [42, -4],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={3.6} fill="#ffd9e0" />
      ))}
      <rect x={-9} y={-38} width={18} height={45} fill="#ffe08a" stroke={INK} strokeWidth={LINE * 0.7} />
      <rect x={-60} y={-50} width={120} height={16} rx={5} fill="#ff6f8a" {...stroke} />
      <rect x={-10} y={-50} width={20} height={16} fill="#ffe08a" stroke={INK} strokeWidth={LINE * 0.7} />
      <path d="M0 -26 C-10 -38 -26 -32 -20 -22 C-16 -16 -6 -20 0 -26 C10 -38 26 -32 20 -22 C16 -16 6 -20 0 -26 Z" fill="#ffd23f" {...thin} />
    </>
  ),
  umbrella: () => (
    <>
      <path d="M0 -50 C-46 -50 -72 -28 -74 4 Q-50 -8 -25 7 C-24 -18 -14 -40 0 -50 Z" fill="#ff8b8b" {...stroke} />
      <path d="M0 -50 C46 -50 72 -28 74 4 Q50 -8 25 7 C24 -18 14 -40 0 -50 Z" fill="#6ec6ea" {...stroke} />
      <path d="M0 -50 C-14 -40 -24 -18 -25 7 Q0 -7 25 7 C24 -18 14 -40 0 -50 Z" fill="#ffe08a" {...stroke} />
      <circle cx={0} cy={-52} r={4.4} fill="#fff" {...thin} />
      <Shine x={-46} y={-24} rx={4} ry={9} rot={42} />
    </>
  ),
  castle: () => (
    <>
      <path
        d="M-68 7 L-62 -42 H-52 V-34 H-44 V-42 H-34 L-32 -24 H-26 V-50 H-14 V-41 H-6 V-50 H6 V-41 H14 V-50 H26 V-24 H32 L34 -42 H44 V-34 H52 V-42 H62 L68 7 Z"
        fill="#f6d79e"
        {...stroke}
      />
      <path d="M-11 6 V-10 a11 11 0 0 1 22 0 V6 Z" fill="#c9975a" {...thin} />
      <path d="M-52 -18 h6 M-42 -6 h7 M40 -20 h7 M46 -6 h6 M-20 -30 h6 M14 -28 h6" stroke="#dcb06b" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M-48 2 a7 7 0 0 1 14 0 Z" fill="#ff9ab8" {...thin} />
    </>
  ),
  rock: () => (
    <>
      <path d="M-68 7 C-76 -16 -56 -42 -30 -45 C-12 -55 24 -53 38 -41 C62 -36 76 -12 68 7 Z" fill="#c2c9d4" {...stroke} />
      <path d="M-67 5.5 C-70 -6 -56 -14 -42 -8 C-24 -18 4 -12 14 -6 C32 -14 60 -10 67 5.5 Z" fill="#a4adbb" />
      <path d="M-24 -45 C-10 -54 24 -52 36 -42 C40 -32 28 -30 22 -36 C16 -26 4 -28 0 -38 C-8 -28 -22 -32 -24 -45 Z" fill="#8fd18a" {...thin} />
    </>
  ),
  ball: () => (
    <>
      <circle cx={0} cy={-23} r={29} fill="#fff" {...stroke} />
      <path d="M0 -52 C-22 -42 -26 -12 -12 3.4 C-24 -1 -29 -12 -29 -23 C-29 -39 -16 -52 0 -52 Z" fill="#ff8b8b" {...thin} />
      <path d="M0 -52 C22 -42 26 -12 12 3.4 C24 -1 29 -12 29 -23 C29 -39 16 -52 0 -52 Z" fill="#6ec6ea" {...thin} />
      <circle cx={0} cy={-49} r={4.6} fill="#ffe08a" {...thin} />
    </>
  ),
  gourd: () => <Pumpkin x={0} y={-12} rx={23} ry={18} c="#f7a04b" />,
  snowman: () => (
    <>
      <circle cx={0} cy={-11} r={18} fill="#fbfdff" {...stroke} />
      <circle cx={0} cy={-37} r={13} fill="#fbfdff" {...stroke} />
      <path d="M-11 -27 C-4 -22 5 -22 12 -27 L13 -21 C5 -16 -5 -16 -12 -21 Z" fill="#ff8b8b" {...thin} />
      <circle cx={-4.6} cy={-39} r={1.9} fill={INK} />
      <circle cx={4.6} cy={-39} r={1.9} fill={INK} />
      <path d="M0 -36.6 L10 -34 L0 -32.6 Z" fill="#ff9f45" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
    </>
  ),
  daisy: () => (
    <>
      <path d="M0 6 C2 -8 -2 -18 0 -30" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M0 6 C2 -8 -2 -18 0 -30" fill="none" stroke="#5cb350" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M1 -2 C8 -14 20 -14 24 -10 C18 0 8 2 1 -2 Z M0 2 C-8 -8 -18 -8 -22 -4 C-16 5 -8 6 0 2 Z" fill="#6fc75f" {...thin} />
      <Blossom x={0} y={-34} r={16} c="#fff" heart="#ffc83d" />
    </>
  ),
};

const Cover = memo(function Cover({ kind }: { kind: HideCover }) {
  return (
    <Art box={BOX}>
      <ellipse cx={0} cy={6} rx={72} ry={7} fill="rgba(60,60,40,.14)" />
      {COVERS[kind]()}
    </Art>
  );
});

/* ---------- 바구니 ---------- */

function DenBack() {
  return (
    <>
      <ellipse cx={0} cy={40} rx={138} ry={9} fill="rgba(60,60,40,.16)" />
      <ellipse cx={0} cy={-47} rx={151} ry={14} fill="#8d5d33" {...stroke} />
    </>
  );
}

function DenFront() {
  return (
    <>
      <path d="M-150 -46 C-152 -14 -140 26 -124 38 C-60 47 60 47 124 38 C140 26 152 -14 150 -46 C90 -33 -90 -33 -150 -46 Z" fill="#e0a867" {...stroke} />
      <g fill="none" stroke="#bf8242" strokeWidth={3.8} strokeLinecap="round">
        {[-22, -4, 14, 30].map((y, r) =>
          Array.from({ length: 10 }, (_, i) => {
            const x = -126 + i * 28 + (r % 2 ? 14 : 0);
            if (Math.abs(x) > 130 - r * 6) return null;
            const sag = (1 - (x / 150) ** 2) * 7;
            return <path key={`${r}${i}`} d={`M${x - 11} ${y + sag} q11 9 22 0`} />;
          }),
        )}
      </g>
      <path d="M-154 -48 C-152 -58 -148 -58 -144 -52 C-84 -39 84 -39 144 -52 C148 -58 152 -58 154 -48 C152 -37 146 -35 140 -35 C80 -23 -80 -23 -140 -35 C-146 -35 -152 -37 -154 -48 Z" fill="#f3c98c" {...stroke} />
      <path d="M0 -6 C-16 -26 -40 -18 -32 -2 C-26 10 -8 4 0 -6 C16 -26 40 -18 32 -2 C26 10 8 4 0 -6 Z" transform="translate(0 -14)" fill="#ff8fab" {...stroke} />
      <circle cx={0} cy={-20} r={5.4} fill="#ffc2d1" {...thin} />
    </>
  );
}

/* ---------- 버섯 집 ---------- */

/** 지붕이 버섯 갓인 집. 한 층에 창문이 다섯 칸이고, 창문마다 친구가 내다본다 */
function House({
  rows,
  cell,
  tenants,
  mood,
  onPress,
}: {
  rows: number;
  cell: number;
  tenants: number[];
  mood: Mood;
  onPress: (row: number) => void;
}) {
  const h = rows * 100 + 18;
  // 가만히 있는 동안 창문 친구가 하나씩 까딱한다
  const [nod, setNod] = useState(-1);
  useEffect(() => {
    if (mood !== "idle") return;
    const t = window.setInterval(() => setNod(Math.floor(Math.random() * rows * 5)), 1100);
    return () => window.clearInterval(t);
  }, [mood, rows]);
  return (
    <>
      <svg
        viewBox={`-290 ${-h - 102} 580 ${h + 102}`}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        <path d={`M-262 ${-h + 4} V-14 Q-262 0 -248 0 H248 Q262 0 262 -14 V${-h + 4} Z`} fill="#fff3dc" {...stroke} strokeWidth={5} />
        {Array.from({ length: rows - 1 }, (_, i) => (
          <path key={i} d={`M-254 ${-(i + 1) * 100 - 6} H254`} stroke="#ecd3a6" strokeWidth={5} strokeLinecap="round" />
        ))}
        <path
          d={`M-286 ${-h + 8} C-290 ${-h - 66} -150 ${-h - 98} 0 ${-h - 98} C150 ${-h - 98} 290 ${-h - 66} 286 ${-h + 8} C282 ${-h + 24} 150 ${-h + 20} 0 ${-h + 20} C-150 ${-h + 20} -282 ${-h + 24} -286 ${-h + 8} Z`}
          fill="#ff7b7b"
          {...stroke}
          strokeWidth={5}
        />
        <g fill="#fff" opacity={0.92}>
          <ellipse cx={-186} cy={-h - 26} rx={25} ry={17} />
          <ellipse cx={-70} cy={-h - 62} rx={27} ry={17} />
          <ellipse cx={64} cy={-h - 34} rx={30} ry={20} />
          <ellipse cx={190} cy={-h - 34} rx={24} ry={16} />
        </g>
      </svg>
      {Array.from({ length: rows }, (_, r) => (
        <button
          key={r}
          onPointerDown={() => onPress(r)}
          aria-label="집에 있는 친구들"
          data-row={r}
          className="absolute flex items-center justify-between"
          style={{ left: cell * 0.42, right: cell * 0.42, bottom: cell * (0.1 + r), height: cell * 0.86, touchAction: "manipulation" }}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className="relative block overflow-hidden rounded-full bg-sky-200"
              style={{ width: cell * 0.84, height: cell * 0.84, border: `${Math.max(2, cell * 0.05)}px solid ${INK}` }}
            >
              <Tenant who={tenants[r] ?? 0} mood={mood} nod={nod === r * 5 + i} turn={i + r} />
            </span>
          ))}
        </button>
      ))}
    </>
  );
}

/** 창문 친구: 그림은 가만히 있고, 하나씩 까딱하거나 다 같이 차례로 폴짝하는 것은 바깥을 CSS 로 움직인다 (index.css) */
const Tenant = memo(function Tenant({ who, mood, nod, turn }: { who: number; mood: Mood; nod: boolean; turn: number }) {
  const glad = mood !== "idle";
  return (
    <span
      className={`calm pointer-events-none absolute block ${glad ? "hop-along" : nod ? "nod" : ""}`}
      style={{ left: "-18%", top: "-8%", width: "136%", height: "136%", animationDelay: glad ? `${turn * 0.07}s` : undefined }}
    >
      <Critter spec={SPECS[who % SPECS.length]} mood={mood} still />
    </span>
  );
});

/* ---------- 숫자 버섯 ---------- */

/** 숫자가 적힌 버섯: 누르면 그만큼 친구들이 나와서 하나씩 올라선다 */
const Cap = memo(function Cap({ n, state, hits, spots }: { n: number; state: CapState; hits: number; spots: boolean }) {
  const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
  const deep = shade(color, -0.28);
  const off = state === "off";
  const won = state === "won";
  const two = n > 9;
  return (
    <motion.span
      className="relative block h-full w-full"
      initial={false}
      animate={{ scale: off ? 0.84 : state === "glow" ? [1, 1.09, 1] : 1, opacity: off ? 0.55 : 1 }}
      transition={state === "glow" ? { duration: 0.95, repeat: Infinity } : { type: "spring", stiffness: 320, damping: 18 }}
      style={{ originY: 0.9, filter: off ? "grayscale(1)" : undefined }}
    >
      {state === "glow" ? (
        <motion.span
          className="pointer-events-none absolute left-[3%] right-[3%] top-[6%] h-[62%] rounded-[50%] border-[6px] border-yellow-300 bg-yellow-200"
          style={{ boxShadow: "0 0 18px 7px rgba(250,204,21,0.8)" }}
          animate={{ scale: [1.02, 1.16, 1.02], opacity: [1, 0.6, 1] }}
          transition={{ duration: 0.95, repeat: Infinity }}
        />
      ) : null}
      <svg
        viewBox={`${CAP.x} ${CAP.y} ${CAP.w} ${CAP.h}`}
        className="pointer-events-none relative block h-full w-full overflow-visible"
        aria-hidden
      >
        <ellipse cx={0} cy={0} rx={34} ry={5.5} fill="rgba(60,60,40,.18)" />
        <path d="M-19 -44 C-18 -28 -25 -14 -24 -4 C-16 4 16 4 24 -4 C25 -14 18 -28 19 -44 Z" fill="#fff3dc" {...stroke} />
        <path
          d="M-50 -50 C-52 -82 -27 -98 0 -98 C27 -98 52 -82 50 -50 C49 -38 28 -34 0 -34 C-28 -34 -49 -38 -50 -50 Z"
          fill={color}
          {...stroke}
        />
        <path d="M-48 -47 C-44 -38 -26 -35.6 0 -35.6 C26 -35.6 44 -38 48 -47 C34 -41 -34 -41 -48 -47 Z" fill={deep} opacity={0.55} />
        <Shine x={-33} y={-76} rx={4.5} ry={8} rot={42} />
        {spots
          ? Array.from({ length: n }, (_, i) => (
              <circle key={i} cx={(i - (n - 1) / 2) * 12.4} cy={-46.5} r={4.3} fill="#fff" stroke={deep} strokeWidth={1.6} />
            ))
          : null}
        {/* 줄기의 얼굴: 잠들면 눈을 감는다 */}
        {off ? (
          <g fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round">
            <path d="M-12 -20 q3.4 3 6.8 0 M5.2 -20 q3.4 3 6.8 0" />
            <path d="M-2.4 -12.5 h4.8" />
          </g>
        ) : (
          <g>
            <circle cx={-8.4} cy={-21} r={2.7} fill={INK} />
            <circle cx={8.4} cy={-21} r={2.7} fill={INK} />
            <path d={won || hits ? "M-5 -15.5 Q0 -6 5 -15.5 Z" : "M-4 -15 Q0 -10.6 4 -15"} fill={won || hits ? "#8a2f3a" : "none"} stroke={INK} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={-14} cy={-15.5} rx={3.2} ry={2} fill={BLUSH} opacity={0.6} />
            <ellipse cx={14} cy={-15.5} rx={3.2} ry={2} fill={BLUSH} opacity={0.6} />
          </g>
        )}
      </svg>
      {/* 숫자는 따로 얹어서 튄다 (SVG 속 글자를 키우면 매 순간 글자를 다시 앉히느라 느리다) */}
      <motion.svg
        key={`${hits}-${won}`}
        viewBox={`${CAP.x} ${CAP.y} ${CAP.w} ${CAP.h}`}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        initial={hits || won ? { scale: 0.7 } : false}
        animate={{ scale: won ? 1.22 : 1 }}
        transition={{ type: "spring", stiffness: 480, damping: 11 }}
        style={{ originX: 0.5, originY: 0.36 }}
        aria-hidden
      >
        <text
          x={0}
          y={spots ? -57 : -51}
          textAnchor="middle"
          fontSize={two ? 40 : spots ? 44 : 48}
          fill="#fff"
          stroke={deep}
          strokeWidth={8}
          strokeLinejoin="round"
          style={{ paintOrder: "stroke" }}
        >
          {n}
        </text>
      </motion.svg>
    </motion.span>
  );
});

/** 불렀는데 아무도 오지 않은 버섯: 친구 모양의 빈자리만 갸우뚱하다가 뿅 사라진다 */
function Nobody({ l, cap, delay }: { l: HideLayout; cap: number; delay: number }) {
  const c = l.caps[cap];
  const s = l.s * l.onCap;
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute overflow-visible"
      style={{ left: c.x - s / 2, top: c.top + l.cap * 0.1 - s, width: s, height: s, zIndex: 41, originY: 1 }}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, rotate: [0, -5, 5, -3, 3, 0] }}
      exit={{ scale: 1.25, opacity: 0, y: -s * 0.2, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 300, damping: 16, delay, rotate: { duration: 1.1, delay: delay + 0.2 } }}
      aria-hidden
    >
      {/* 동그란 귀 두 개 · 머리 · 몸의 둘레 */}
      <path
        d="M35.6 68 A28 28 0 0 1 24.9 31.6 A11 11 0 1 1 38.7 18.4 A28 28 0 0 1 61.3 18.4 A11 11 0 1 1 75.1 31.6 A28 28 0 0 1 64.4 68 C76 74 76 92 65 95 H35 C24 92 24 74 35.6 68 Z"
        fill="rgba(255,255,255,.6)"
        stroke="#8a7a6c"
        strokeWidth={3.6}
        strokeDasharray="7.5 7"
        strokeLinecap="round"
      />
      <text x={50} y={57} textAnchor="middle" fontSize={36} fill="#8a7a6c">
        ?
      </text>
    </motion.svg>
  );
}

/** 빛나는 버섯을 가리키는 손 */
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

/* ---------- 말풍선 ---------- */

function Bubble({ w, l }: { w: HideWord; l: HideLayout }) {
  const size = clamp(l.s * 0.24, 19, 34);
  // 글자 수로 폭을 어림해서 화면 밖으로 나가지 않게 (꼬리는 말하는 친구를 가리킨다)
  const half = (w.text.length * size * 0.94 + size * 1.5) / 2;
  const x = clamp(w.x, half + 6, l.w - half - 6);
  // 맨 윗줄 친구는 머리 위에 자리가 없으니 턱 밑(가리고 선 덤불 앞)에 띄운다. 얼굴은 가리지 않게
  const above = w.y - size * 2.1 > 0;
  return (
    <motion.span
      initial={{ scale: 0.3, opacity: 0, y: above ? 14 : -14 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.8, opacity: 0, y: above ? -10 : 10, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 420, damping: 17 }}
      className="pointer-events-none absolute whitespace-nowrap rounded-full bg-white leading-none text-rose-600 shadow-lg"
      style={{
        left: x,
        top: above ? w.y - size * 2.1 : w.y + l.s * 0.86,
        zIndex: 50,
        x: "-50%",
        padding: `${size * 0.42}px ${size * 0.72}px`,
        fontSize: size,
        originY: above ? 1 : 0,
      }}
    >
      {w.text}
      <span
        className={`absolute h-0 w-0 border-x-[9px] border-x-transparent ${above ? "top-full border-t-[12px] border-t-white" : "bottom-full border-b-[12px] border-b-white"}`}
        style={{ left: `calc(50% + ${clamp(w.x - x, -half * 0.7, half * 0.7)}px - 9px)` }}
      />
    </motion.span>
  );
}

/* ---------- 땅 ---------- */

interface LandSpec {
  far: string;
  back: string;
  front: string;
  near: string;
  /** 풀 · 발자국 같은 작은 무늬 */
  mark: string;
  tree: ReactNode;
}

const roundTree = (leaf: string, dark: string) => (
  <>
    <path d="M-5 0 L-4 -26 H4 L5 0 Z" fill="#b98350" {...thin} />
    <path d="M-26 -24 C-36 -40 -24 -56 -12 -54 C-8 -70 14 -70 16 -54 C30 -54 36 -36 24 -24 C14 -16 -16 -16 -26 -24 Z" fill={leaf} {...thin} />
    <path d="M-22 -26 C-12 -20 14 -20 22 -26 C24 -30 24 -32 24 -34 C10 -26 -12 -26 -26 -33 C-26 -30 -24 -28 -22 -26 Z" fill={dark} />
  </>
);

const LANDS: Record<HideTheme, LandSpec> = {
  meadow: {
    far: "#cfeeb6",
    back: "#bde8a1",
    front: "#aae08d",
    near: "#95d57a",
    mark: "#78c25f",
    tree: roundTree("#9ddc83", "#7fca66"),
  },
  farm: {
    far: "#fbe9b4",
    back: "#f8dd97",
    front: "#f3cf7f",
    near: "#e9bd66",
    mark: "#d39f45",
    tree: roundTree("#f9b36b", "#ec9849"),
  },
  winter: {
    far: "#eaf3fc",
    back: "#f8fbff",
    front: "#edf5fd",
    near: "#dceaf8",
    mark: "#b6d0ea",
    tree: (
      <>
        <path d="M-5 0 V-14 H5 V0 Z" fill="#b98350" {...thin} />
        <path d="M0 -72 L-18 -46 H-10 L-26 -26 H-16 L-30 -10 H30 L16 -26 H26 L10 -46 H18 Z" fill="#7dbf9f" {...thin} />
        <path d="M0 -72 L-10 -57 C-5 -52 -3 -60 1 -55 C4 -51 7 -57 10 -57 Z" fill="#fff" />
      </>
    ),
  },
  beach: {
    far: "#8fdcee",
    back: "#fdeec2",
    front: "#fae3ab",
    near: "#f3d391",
    mark: "#ddb566",
    tree: (
      <>
        <path d="M-4 0 C-2 -20 2 -36 8 -50 L14 -47 C9 -34 6 -18 6 0 Z" fill="#c99360" {...thin} />
        <path d="M10 -50 C-4 -64 -22 -58 -28 -46 C-18 -52 -6 -50 10 -48 C4 -40 0 -32 2 -24 C8 -34 12 -40 14 -48 C26 -48 36 -42 40 -32 C42 -48 30 -58 14 -52 C18 -62 26 -66 34 -66 C26 -74 12 -68 10 -50 Z" fill="#7ccf7a" {...thin} />
      </>
    ),
  },
};

/** 겹겹이 있는 땅. 판이 바뀌면 색이 스르르 바뀐다 */
const Land = memo(function Land({ l, theme }: { l: HideLayout; theme: HideTheme }) {
  const { w, h, s } = l;
  const c = LANDS[theme];
  const { far, back, front, near } = l.lines;
  const fade = { transition: "fill .5s" };
  const sway = clamp(s * 0.12, 6, 20);
  const line = (y: number, flip = 1) =>
    `M0 ${y + sway * 0.4 * flip} C ${w * 0.22} ${y - sway * flip} ${w * 0.42} ${y + sway * 0.5 * flip} ${w * 0.6} ${y - sway * 0.1 * flip} S ${w * 0.88} ${y - sway * flip} ${w} ${y + sway * 0.2 * flip} V${h + 4} H0 Z`;
  const tuft = (x: number, y: number, k: number) => (
    <path
      key={`${x.toFixed(1)}-${y.toFixed(1)}`}
      d={theme === "meadow" || theme === "farm" ? "M-8 0 Q-7 -8 -12 -13 M0 0 Q0 -10 0 -17 M8 0 Q7 -8 12 -13" : "M-14 0 q7 -7 14 0 M4 5 q6 -6 12 0"}
      transform={`translate(${x} ${y}) scale(${(k * s) / 100})`}
      fill="none"
      stroke={c.mark}
      strokeWidth={4.4}
      strokeLinecap="round"
    />
  );
  const tree = (x: number, y: number, k: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${(k * s) / 100})`}>
      {c.tree}
    </g>
  );
  const depth = (near + h) / 2;
  return (
    <svg className="pointer-events-none absolute inset-0 overflow-visible" width={w} height={h} aria-hidden>
      <path d={line(far, -1)} fill={c.far} style={fade} />
      {theme === "beach" ? (
        <path
          d={`M${w * 0.12} ${far + s * 0.14} q12 -7 24 0 q12 7 24 0 M${w * 0.62} ${far + s * 0.2} q12 -7 24 0 q12 7 24 0`}
          fill="none"
          stroke="#fff"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.8}
        />
      ) : null}
      {tree(w * 0.1, back + s * 0.05, 0.86)}
      {tree(w * 0.91, back + s * 0.02, 1)}
      {w > h ? tree(w * 0.36, back - s * 0.02, 0.7) : null}
      <path d={line(back)} fill={c.back} style={fade} />
      <path d={line(front, -1)} fill={c.front} style={fade} />
      <path d={line(near)} fill={c.near} style={fade} />
      {tuft(w * 0.06, front + s * 0.42, 0.8)}
      {tuft(w * 0.95, front + s * 0.3, 0.7)}
      {tuft(w * 0.04, depth + s * 0.1, 0.9)}
      {tuft(w * 0.97, depth, 0.9)}
    </svg>
  );
});

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🌳🐰": 덤불 뒤에서 내다보는 토끼와 숫자 버섯 */
export function HideIcon({ mood = "idle" }: ArtProps) {
  const thick = { ...stroke, strokeWidth: LINE * 1.05 };
  return (
    <Svg>
      <ellipse cx="50" cy="93" rx="45" ry="5" fill="rgba(74,52,38,.16)" />
      <g transform="translate(6 6) scale(0.84)">
        {[-1, 1].map((side) => (
          <g key={side} transform={side > 0 ? "translate(100 0) scale(-1 1)" : undefined}>
            <g transform="rotate(-10 38 22)">
              <ellipse cx="38" cy="8" rx="8.6" ry="20" fill="#f7f1ea" {...thick} />
              <ellipse cx="38" cy="10" rx="4.2" ry="13" fill="#ffb3c1" />
            </g>
          </g>
        ))}
        <circle cx="50" cy="48" r="29" fill="#f7f1ea" {...thick} />
        <Face x={50} y={46} s={1.12} mood={mood} look={{ x: 0.5, y: 0.6 }} mouth="none" />
      </g>
      <path
        d="M9 92 C-3 86 -1 66 14 64 C16 52 32 49 40 57 C47 49 63 51 67 60 C80 54 95 64 92 77 C99 82 97 91 90 92 Z"
        fill="#86d06a"
        {...thick}
      />
      <path d="M9 90.5 C1 85 4 76 14 77 C20 69 32 70 37 77 C46 70 58 71 62 78 C72 72 86 75 88 84 C94 86 94 90 90 90.5 Z" fill="#69ba50" />
      <g transform="translate(71 97) scale(0.5)">
        <path d="M-19 -44 C-18 -28 -25 -14 -24 -4 C-16 4 16 4 24 -4 C25 -14 18 -28 19 -44 Z" fill="#fff3dc" {...stroke} strokeWidth={6} />
        <path d="M-52 -50 C-54 -84 -28 -100 0 -100 C28 -100 54 -84 52 -50 C50 -38 28 -34 0 -34 C-28 -34 -50 -38 -52 -50 Z" fill={NUM_COLORS[0]} {...stroke} strokeWidth={6} />
        <text x="0" y="-49" textAnchor="middle" fontSize="50" fill="#fff" stroke={shade(NUM_COLORS[0], -0.28)} strokeWidth={8} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
          3
        </text>
      </g>
    </Svg>
  );
}
