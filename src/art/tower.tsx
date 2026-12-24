import { AnimatePresence, motion } from "framer-motion";
import { memo, useLayoutEffect, useRef, type ReactNode } from "react";
import { reducedMotion } from "../fx/bus";
import { NUM_COLORS, type TowerPlace } from "../lib/data";
import { DOOR, FLOOR, STEP, beamAt, plateOf, type FriendTower, type TowerFriend, type TowerLayout, type TowerPad } from "../lib/tower";
import * as A from "./animals";
import { Critter, type CritterSpec } from "./Critter";
import { Face } from "./Face";
import { Glyph } from "./Glyph";
import { Piece } from "./compareFriends";
import * as FR from "./friends";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import { Crown, DRIFT, Far, Ground, LOOKS, Mid, Pile, Road, Sky } from "./towerPlaces";
import type { ArtProps, Mood } from "./types";

/*
 * 와르르 친구 탑의 그림: 목말 탄 친구들 · 빨간 수레 · 과일이 달린 문 · 발판 두 개 (배경과 더미는 towerPlaces).
 * 자리와 출렁임은 lib/tower 가 한 순간씩 셈하고, 여기서는 그 값을 요소의 transform 에 바로 적는다
 * (React 로 다시 그리는 것은 표정 · 숫자 · 빛 · 말풍선처럼 가끔 바뀌는 것뿐이다).
 * 겹치는 차례(뒤에서 앞으로): 하늘 1 · 산 2 · 나무 3 · 땅 4 · 길 5 · 문 안쪽과 더미 뒤 8 · 수레 뒤 12 · 탑 21~30 · 수레 앞 32 ·
 * 문 앞(천 · 숫자)과 더미 앞 34 · 수레의 숫자표 36 · 발판 40 · 발판의 친구 46 · 뛰는 친구 48 · 말 50
 */

/** 탑을 쌓는 친구들 (data 의 TOWER_FRIENDS 와 같은 차례) */
const SPECS: CritterSpec[] = [
  A.BEAR,
  A.PIG,
  FR.FROG,
  A.PANDA,
  A.CAT,
  FR.PENGUIN,
  A.KOALA,
  A.TIGER,
  A.FOX,
  A.MOUSE,
  A.DOG,
  A.LION,
  FR.HIPPO,
  A.HAMSTER,
];

export type TowerOp = "more" | "less";

/** 화면에 잠깐 뜨는 말: 맨 위 친구의 말풍선(left 왼쪽 옆 · right 오른쪽 옆 · over 머리 위) 또는 큰 글씨 */
export interface TowerWord {
  id: number;
  text: string;
  x: number;
  y: number;
  kind: "left" | "right" | "over" | "big";
}

interface SceneProps {
  sim: FriendTower;
  layout: TowerLayout;
  /** 판이 바뀌면 새로 그린다 */
  roundId: number;
  place: TowerPlace;
  friends: TowerFriend[];
  gates: number[];
  /** 이 단계의 가장 높은 문 (문을 덮는 천은 늘 이만큼 길어서, 천을 보고 높이를 알 수 없다) */
  tallest: number;
  /** 지금 문과 탑의 수 */
  k: number;
  n: number;
  /** 수레의 숫자를 보여 준다 */
  badge: boolean;
  /** 문마다: 천에 덮여 있다 · 과일을 먹었다 */
  veiled: readonly boolean[];
  eaten: readonly boolean[];
  /** 지금 문에 견주어 모자라거나 넘치는 만큼을 점선으로 */
  gap: "short" | "tall" | null;
  moods: Record<string, Mood>;
  /** 과일에 손을 뻗고 있는 친구 */
  reaching: string | null;
  /** 톡 건드린 친구가 몇 층인지 */
  tags: Record<string, number>;
  /** 이 발판만 나온다 ("none" 이면 둘 다 숨는다) */
  only: TowerOp | "none" | null;
  glow: TowerOp | null;
  words: TowerWord[];
  onPad: (op: TowerOp) => void;
  onFriend: (id: string) => void;
  /** 지금 문을 톡 눌렀다 (덮은 천이나 대들보) */
  onDoor: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Bind = (el: HTMLElement | null) => void;

export function TowerScene(p: SceneProps) {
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
    const draw = () => {
      const now = sim.layout;
      if (!now) return;
      const { s, w, gap } = now;
      const cam = sim.cam * gap;
      put("far", `translate3d(${(-cam * DRIFT.far).toFixed(2)}px,0,0)`);
      put("mid", `translate3d(${(-cam * DRIFT.mid).toFixed(2)}px,0,0)`);
      put("road", `translate3d(${(-cam).toFixed(2)}px,0,0)`);
      const last = sim.gates.length;
      for (let j = 0; j <= last; j++) {
        const x = j === last ? sim.pileX : sim.gateX(j);
        const out = x < -1.6 * s || x > w + 1.6 * s;
        const turn = j === sim.k ? sim.sway * 0.05 : 0;
        for (const part of ["back", "front"]) {
          const el = els.current.get(`gate${j}:${part}`);
          if (!el) continue;
          const seen = out ? "hidden" : "visible";
          if (el.style.visibility !== seen) el.style.visibility = seen;
          if (!out) put(`gate${j}:${part}`, `translate3d(${x.toFixed(2)}px,0,0) rotate(${turn.toFixed(4)}rad)`);
        }
      }
      const wagon = `translate3d(${sim.wagonX.toFixed(2)}px,0,0)`;
      put("wagon:back", wagon);
      put("wagon:front", wagon);
      put("wagon:sign", wagon);
      const roll = `rotate(${sim.wheel.toFixed(3)}rad)`;
      put("wheel0", roll);
      put("wheel1", roll);
      put("bed", `translate3d(0,${(sim.spring * 0.16 * now.more.s).toFixed(2)}px,0)`);
      put("cushion", `scale(${(1 + sim.puff * 0.12).toFixed(3)},${(1 - sim.puff * 0.42).toFixed(3)})`);
      for (const b of sim.bodies) {
        const el = els.current.get(b.f.id);
        if (!el) continue;
        const q = clamp(b.q, -0.3, 0.34);
        const kx = b.k * b.show * (1 + q * 0.7) * (1 - 0.3 * b.flat);
        const ky = b.k * b.show * (1 - q) * (1 + 0.1 * b.flat);
        // 땅을 딛고 있으면 발밑을, 날아가는 중이면 몸 가운데를 축으로 돈다
        const mid = b.at === "air" ? 0.45 * s * b.k : 0;
        const y = b.y - b.lift * s * b.k - FEET * s;
        el.style.transform = `translate3d(${(b.x - s / 2).toFixed(2)}px,${(y - mid).toFixed(2)}px,0) rotate(${b.r.toFixed(4)}rad) translate3d(0,${mid.toFixed(2)}px,0) scale(${kx.toFixed(3)},${ky.toFixed(3)})`;
        const z = String(b.z);
        if (el.style.zIndex !== z) el.style.zIndex = z;
        // 발판에 있는 친구는 발판을 누르는 것으로 친다
        const taps = b.at === "tower" || b.at === "pile" ? "auto" : "none";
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

  const doors = p.gates.length;
  const s = l.s;
  /** 문을 덮는 천의 높이 (px) */
  const cloth = (beamAt(p.tallest) + DOOR.beam + 0.05) * s;

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <Layer z={1}>
        <Sky l={l} place={place} />
      </Layer>
      <Layer z={2}>
        <Far l={l} place={place} doors={doors} bind={bind("far")} />
      </Layer>
      <Layer z={3}>
        <Mid l={l} place={place} doors={doors} bind={bind("mid")} />
      </Layer>
      <Layer z={4}>
        <Ground l={l} place={place} />
      </Layer>
      <Layer z={5}>
        <Road l={l} place={place} doors={doors} bind={bind("road")} />
      </Layer>

      {/* 문 (판이 바뀌면 새로) */}
      {p.gates.map((m, j) => (
        <Stand key={`${p.roundId}-b${j}`} z={8} y={l.ground} bind={bind(`gate${j}:back`)}>
          <GateBack s={s} m={m} place={place} />
        </Stand>
      ))}
      {p.gates.map((m, j) => (
        <Stand key={`${p.roundId}-f${j}`} z={34} y={l.ground} bind={bind(`gate${j}:front`)} data={{ gate: j, m, veiled: !!p.veiled[j] }}>
          <GateFront s={s} m={m} place={place} />
          {j === p.k && p.gap ? <Gap s={s} m={m} n={p.n} kind={p.gap} color={LOOKS[place].word} /> : null}
          <Fruit s={s} m={m} emoji={LOOKS[place].fruit} eaten={!!p.eaten[j]} />
          <Cloth s={s} h={cloth} place={place} open={!p.veiled[j]} />
          <Sign s={s} m={m} big={!!p.veiled[j]} h={cloth} />
          {j === p.k ? <Tap s={s} m={m} h={p.veiled[j] ? cloth : 0} onPress={p.onDoor} /> : null}
        </Stand>
      ))}

      {/* 판의 끝: 친구들이 와르르 쏟아지는 더미 */}
      <Stand key={`${p.roundId}-pb`} z={8} y={l.ground} bind={bind(`gate${doors}:back`)}>
        <Pile place={place} s={s} half={l.pile.half} front={false} />
      </Stand>
      <Stand key={`${p.roundId}-pf`} z={34} y={l.ground} bind={bind(`gate${doors}:front`)}>
        <Pile place={place} s={s} half={l.pile.half} front />
      </Stand>

      <Stand z={12} y={l.ground} bind={bind("wagon:back")}>
        <WagonBack s={s} />
      </Stand>
      <Stand z={32} y={l.ground} bind={bind("wagon:front")}>
        <WagonFront s={s} bind={bind} />
      </Stand>
      {/* 숫자표는 문기둥에 가리지 않게 문보다 앞에 */}
      <Stand z={36} y={l.ground} bind={bind("wagon:sign")} data={{ wagon: p.n }}>
        <Plate s={s} n={p.n} shown={p.badge} />
      </Stand>

      <AnimatePresence>
        {p.only === null || p.only === "less" ? (
          <Pad key="less" op="less" pad={l.less} glow={p.glow === "less"} bind={bind("cushion")} onPress={() => p.onPad("less")} />
        ) : null}
        {p.only === null || p.only === "more" ? (
          <Pad key="more" op="more" pad={l.more} glow={p.glow === "more"} bind={bind("bed")} onPress={() => p.onPad("more")} />
        ) : null}
      </AnimatePresence>

      {p.friends.map((f) => (
        <div
          key={f.id}
          ref={bind(f.id)}
          data-friend={f.id}
          onPointerDown={() => p.onFriend(f.id)}
          className="absolute left-0 top-0 cursor-pointer"
          style={{ width: s, height: s, transformOrigin: `50% ${FEET * 100}%`, willChange: "transform", transform: "translate3d(-999px,-999px,0)" }}
        >
          <Friend who={f.who} mood={p.moods[f.id] ?? "idle"} up={p.reaching === f.id} />
          <AnimatePresence>{p.tags[f.id] ? <Tag key="tag" n={p.tags[f.id]} s={s} /> : null}</AnimatePresence>
        </div>
      ))}

      <AnimatePresence>
        {p.words.map((w) => (
          <Word key={w.id} w={w} l={l} color={LOOKS[place].word} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** 발바닥의 높이 (그림 칸의 위에서) */
const FEET = 0.985;

function Layer({ z, children }: { z: number; children: ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: z }}>
      {children}
    </div>
  );
}

/** 땅에 선 것 하나: 원점이 땅의 가운데다. 옆으로 옮기는 것은 셈이 한다 */
function Stand({
  z,
  y,
  bind,
  data,
  children,
}: {
  z: number;
  y: number;
  bind: Bind;
  data?: { gate?: number; m?: number; veiled?: boolean; wagon?: number };
  children: ReactNode;
}) {
  return (
    <div
      ref={bind}
      data-gate={data?.gate}
      data-m={data?.m}
      data-veiled={data?.veiled}
      data-wagon={data?.wagon}
      className="pointer-events-none absolute left-0 h-0 w-0"
      style={{ top: y, zIndex: z, transform: "translate3d(-9999px,0,0)", willChange: "transform" }}
    >
      {children}
    </div>
  );
}

/** 탑의 친구들은 문 쪽을 보고, 과일에 손을 뻗는 친구는 위를 본다 */
const Friend = memo(function Friend({ who, mood, up }: { who: number; mood: Mood; up: boolean }) {
  return <Critter spec={SPECS[who]} mood={mood} look={up ? UPWARD : ONWARD} still armsUp={up} />;
});
const ONWARD = { x: 0.7, y: 0 };
const UPWARD = { x: 0.2, y: -1 };

/** 톡 건드린 친구가 아래에서 몇 번째인지 */
function Tag({ n, s }: { n: number; s: number }) {
  const size = Math.max(26, s * 0.36);
  return (
    <motion.span
      className="pointer-events-none absolute flex items-center justify-center rounded-full border-[3px] border-white text-white shadow-md"
      style={{
        left: -size * 0.4,
        top: s * 0.26,
        width: size,
        height: size,
        fontSize: size * 0.62,
        lineHeight: 1,
        background: NUM_COLORS[n - 1],
        WebkitTextStroke: `${size * 0.06}px rgba(74,52,38,.55)`,
        paintOrder: "stroke fill",
      }}
      initial={{ scale: 0.2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.14 } }}
      transition={{ type: "spring", stiffness: 480, damping: 16 }}
    >
      {n}
    </motion.span>
  );
}

/* ---------- 문 ---------- */

/** i 번째 칸의 아래 · 위 (땅에서, 100 단위. 첫 칸은 땅까지, 맨 위 칸은 대들보까지) */
const cellAt = (i: number, m: number): [number, number] => [
  i === 0 ? 0 : (FLOOR + i * STEP) * 100,
  i === m - 1 ? beamAt(m) * 100 : (FLOOR + (i + 1) * STEP) * 100,
];

const POST = { in: DOOR.w * 50, w: DOOR.post * 100 } as const;

/** 문 안쪽: 친구 한 명이 들어가는 칸이 층층이 보인다 */
const GateBack = memo(function GateBack({ s, m, place }: { s: number; m: number; place: TowerPlace }) {
  const c = LOOKS[place].cell;
  const top = beamAt(m) * 100;
  return (
    <Piece u={s} box={[-70, -top - 6, 140, top + 8]}>
      {Array.from({ length: m }, (_, i) => {
        const [lo, hi] = cellAt(i, m);
        return <rect key={i} x={-POST.in - 4} y={-hi} width={POST.in * 2 + 8} height={hi - lo} fill={c[i % 2]} />;
      })}
      {Array.from({ length: m - 1 }, (_, i) => (
        <path
          key={i}
          d={`M${-POST.in + 5} ${-(FLOOR + (i + 1) * STEP) * 100} H${POST.in - 5}`}
          stroke={INK}
          strokeOpacity={0.24}
          strokeWidth={2.6}
          strokeDasharray="7 8"
          strokeLinecap="round"
        />
      ))}
    </Piece>
  );
});

/** 문의 기둥과 대들보. 기둥은 한 층에 한 토막이라 몇 층짜리 문인지 셀 수 있다 */
const GateFront = memo(function GateFront({ s, m, place }: { s: number; m: number; place: TowerPlace }) {
  const c = LOOKS[place];
  const under = beamAt(m) * 100;
  const beam = DOOR.beam * 100;
  return (
    <Piece u={s} box={[-120, -under - beam - 40, 240, under + beam + 48]}>
      {[-1, 1].map((side) => {
        const x = side < 0 ? -POST.in - POST.w : POST.in;
        return (
          <g key={side}>
            {Array.from({ length: m }, (_, i) => {
              const [lo, hi] = cellAt(i, m);
              return (
                <g key={i}>
                  <rect x={x} y={-hi - (i === m - 1 ? 8 : 0)} width={POST.w} height={hi - lo + (i === m - 1 ? 8 : 0)} rx={5} fill={c.block[i % 2]} {...stroke} />
                  <path d={`M${x + 6} ${-hi + 9} V${-hi + 24}`} stroke="#fff" strokeOpacity={0.75} strokeWidth={4.5} strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        );
      })}
      <g transform={`translate(0 ${-under - beam})`}>
        <Crown place={place} />
        <rect x={-97} y={0} width={194} height={beam} rx={14} fill={c.beam} {...stroke} />
        <path d={`M-82 ${beam * 0.26} H-44 M-32 ${beam * 0.26} H-26`} stroke="#fff" strokeOpacity={0.65} strokeWidth={6} strokeLinecap="round" />
      </g>
    </Piece>
  );
});

/** 문에 달린 과일: 꼭 맞는 탑의 맨 위 친구 입 앞에 온다 */
function Fruit({ s, m, emoji, eaten }: { s: number; m: number; emoji: string; eaten: boolean }) {
  const y = (FLOOR + (m - 0.36) * STEP) * s;
  const size = Math.max(18, s * 0.4);
  const rope = beamAt(m) * s - y;
  return (
    <>
      <span
        className="absolute rounded-full"
        style={{ left: -Math.max(1, s * 0.016), top: -beamAt(m) * s - 2, width: Math.max(2, s * 0.032), height: eaten ? rope * 0.55 : rope, background: INK, opacity: 0.75 }}
      />
      <AnimatePresence>
        {eaten ? null : (
          <motion.span
            key="fruit"
            className="absolute leading-none"
            style={{ left: -size * 0.575, top: -y - size * 0.575, fontSize: size, width: size * 1.15, height: size * 1.15 }}
            exit={{ scale: [1, 1.25, 0], transition: { duration: 0.24 } }}
          >
            <Glyph emoji={emoji} className="block" />
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
}

/** 모자라면: 한 명이 더 탈 자리를 친구 모양 점선으로. 넘치면: 문이 끝나는 높이를 탑에 점선으로 */
function Gap({ s, m, n, kind, color }: { s: number; m: number; n: number; kind: "short" | "tall"; color: string }) {
  if (kind === "tall") {
    const y = -(FLOOR + m * STEP + 0.1) * 100;
    return (
      <motion.div className="absolute left-0 top-0" initial={{ opacity: 0 }} animate={{ opacity: [1, 0.45, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
        <Piece u={s} box={[-210, y - 10, 120, 20]}>
          <path d={`M-196 ${y} H-98`} stroke="#fff" strokeWidth={11} strokeLinecap="round" />
          <path d={`M-196 ${y} H-98`} stroke={color} strokeWidth={5.5} strokeDasharray="13 11" strokeLinecap="round" />
        </Piece>
      </motion.div>
    );
  }
  return (
    <motion.div className="absolute left-0 top-0" initial={{ opacity: 0 }} animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
      {Array.from({ length: Math.max(0, m - n) }, (_, j) => {
        // 위에서부터 그린다 (아래 친구의 머리가 위 친구의 발을 가리는 탑과 같은 차례)
        const foot = -(FLOOR + (m - 1 - j) * STEP) * 100;
        return (
          <Piece key={j} u={s} box={[-50, foot - 100, 100, 104]}>
            <path
              d={`M-15.6 ${foot - 31.4} A28 28 0 1 1 15.6 ${foot - 31.4} A23 16 0 1 1 -15.6 ${foot - 31.4} Z`}
              fill="rgba(255,255,255,.72)"
              stroke={color}
              strokeWidth={4.2}
              strokeDasharray="8.5 7.5"
              strokeLinecap="round"
            />
          </Piece>
        );
      })}
    </motion.div>
  );
}

/** 문을 덮은 천: 무대의 막처럼 양옆으로 걷힌다. 길이가 늘 같아서 문의 높이는 숫자로만 안다 */
const Cloth = memo(function Cloth({ s, h, place, open }: { s: number; h: number; place: TowerPlace; open: boolean }) {
  const [main, shade] = LOOKS[place].cloth;
  const half = 1.0 * s;
  const tall = (h / s) * 100;
  const folds = [0, 1, 2, 3, 4];
  let hem = "";
  for (let i = 4; i >= 0; i--) hem += ` Q ${(i + 0.5) * 21} 9 ${i * 21} 0`;
  // 물방울 무늬 (천의 길이에 맞춰 줄 수가 달라진다)
  const rows = Math.max(2, Math.round((tall - 40) / 62));
  const dots = Array.from({ length: rows * 2 }, (_, i) => {
    const row = i >> 1;
    return [row % 2 ? 26 + (i % 2) * 48 : 50 + (i % 2) * 40 - 26, -tall + 48 + row * ((tall - 62) / Math.max(1, rows - 1)) * 0.96] as const;
  });
  return (
    <AnimatePresence>
      {open ? null : (
        <motion.div key="cloth" className="absolute" style={{ left: -half, top: -h, width: half * 2, height: h, zIndex: 38 }} exit={{ opacity: 1, transition: { duration: 0.5 } }}>
          {[-1, 1].map((side) => (
            <motion.div
              key={side}
              className="absolute top-0"
              style={{ left: side < 0 ? 0 : half, width: half, height: h, originX: side < 0 ? 0 : 1 }}
              exit={{ scaleX: [1, 0.12, 0.08], opacity: [1, 1, 0], transition: { duration: 0.5, times: [0, 0.75, 1], ease: "easeInOut" } }}
            >
              <svg viewBox={`0 ${-tall} 105 ${tall}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                <g transform={side < 0 ? undefined : "translate(105 0) scale(-1 1)"}>
                  <path d={`M0 ${-tall} H105 V0${hem} Z`} fill={main} {...stroke} />
                  {folds.map((i) => (
                    <path key={i} d={`M${i * 21 + 3} ${-tall + 12} H${i * 21 + 9} V-1 Q ${i * 21 + 5} 0 ${i * 21 + 3} -2 Z`} fill={shade} opacity={0.75} />
                  ))}
                  {dots.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={5.4} fill="#fff" opacity={0.42} />
                  ))}
                  <path
                    d={`M-1 ${-tall + 9} H106 V${-tall + 20} q -9 13 -18 0 q -9 13 -18 0 q -9 13 -18 0 q -9 13 -18 0 q -9 13 -18 0 q -8.5 13 -17 0 Z`}
                    fill="#fff"
                    opacity={0.9}
                    stroke={INK}
                    strokeWidth={2}
                  />
                  <rect x={-3} y={-tall - 4} width={111} height={17} rx={6} fill="#ffd84d" {...stroke} />
                </g>
              </svg>
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
});

/** 문이 몇 층인지 적힌 표: 천에 덮여 있으면 크게, 걷히면 대들보로 옮겨 붙는다 */
function Sign({ s, m, big, h }: { s: number; m: number; big: boolean; h: number }) {
  const large = clamp(s * 1.12, 62, 128);
  const small = clamp(s * 0.4, 27, 54);
  const y = big ? -h * 0.56 : -(beamAt(m) + DOOR.beam / 2) * s;
  return (
    <motion.span
      className="absolute flex items-center justify-center rounded-full bg-white"
      style={{
        left: -large / 2,
        top: -large / 2,
        width: large,
        height: large,
        zIndex: 39,
        border: `${large * 0.085}px solid ${NUM_COLORS[m - 1]}`,
        color: INK,
        fontSize: large * (m > 9 ? 0.5 : 0.62),
        lineHeight: 1,
        boxShadow: "0 3px 0 rgba(74,52,38,.28)",
      }}
      initial={false}
      animate={{ y, scale: big ? 1 : small / large }}
      transition={{ type: "spring", stiffness: 190, damping: 19 }}
    >
      {m}
    </motion.span>
  );
}

/** 문을 누르는 자리: 천에 덮여 있으면 천 전체, 걷혔으면 대들보 (문 안의 친구들을 누르는 데 걸리지 않게) */
function Tap({ s, m, h, onPress }: { s: number; m: number; h: number; onPress: () => void }) {
  const top = h || (beamAt(m) + DOOR.beam) * s + 12;
  return (
    <span
      data-door
      onPointerDown={onPress}
      className="pointer-events-auto absolute cursor-pointer"
      style={{ left: -s, top: -top, width: 2 * s, height: h || DOOR.beam * s + 16, zIndex: 41 }}
    />
  );
}

/* ---------- 수레 ---------- */

const RED = { front: "#ff6b61", back: "#d9483f", light: "#ff9a92" };

const WagonBack = memo(function WagonBack({ s }: { s: number }) {
  return (
    <Piece u={s} box={[-70, -46, 140, 50]}>
      <ellipse cx={0} cy={0} rx={66} ry={5} fill="rgba(74,52,38,.2)" />
      <path d="M-58 -36 H58 L55 -14 H-55 Z" fill={RED.back} {...stroke} />
    </Piece>
  );
});

const WagonFront = memo(function WagonFront({ s, bind }: { s: number; bind: (key: string) => Bind }) {
  const wheel = (x: number, key: string) => (
    <div ref={bind(key)} className="absolute h-0 w-0" style={{ left: (x * s) / 100, top: -0.115 * s, willChange: "transform" }}>
      <Piece u={s} box={[-14, -14, 28, 28]}>
        <circle r={11.5} fill="#5b4a6b" {...stroke} />
        <circle r={5} fill="#ffd84d" />
        <path d="M0 -9 V9 M-9 0 H9" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
      </Piece>
    </div>
  );
  return (
    <>
      <Piece u={s} box={[-74, -62, 148, 66]}>
        {/* 손잡이 (숫자표를 깃대에 단 수레에는 그 자리에 깃대가 선다) */}
        {plateOf(s).flag ? null : (
          <>
            <path d="M-60 -20 L-65 -52" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <path d="M-60 -20 L-65 -52" fill="none" stroke="#ffd84d" strokeWidth={4} strokeLinecap="round" />
          </>
        )}
        <path d="M-62 -30 H62 L58 -11 Q57 -7 52 -7 H-52 Q-57 -7 -58 -11 Z" fill={RED.front} {...stroke} />
        <path d="M-51 -24 H-30" stroke={RED.light} strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={53} cy={-19} r={4.6} fill="#fff3b0" {...stroke} strokeWidth={LINE * 0.7} />
      </Piece>
      {wheel(-38, "wheel0")}
      {wheel(38, "wheel1")}
    </>
  );
});

/** 수레의 숫자표: 탑에 지금 몇 명인지. 수가 바뀔 때마다 톡 튄다 (자리와 크기는 lib/tower 의 plateOf) */
function Plate({ s, n, shown }: { s: number; n: number; shown: boolean }) {
  const { flag, size, x, y } = plateOf(s);
  return (
    <>
      {flag ? (
        <svg className="absolute overflow-visible" width={1} height={1} aria-hidden>
          <path d={`M${-0.56 * s} ${-0.24 * s} L${x + size * 0.3} ${y + size * 0.3}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${-0.56 * s} ${-0.24 * s} L${x + size * 0.3} ${y + size * 0.3}`} stroke="#ffd84d" strokeWidth={3.6} strokeLinecap="round" />
        </svg>
      ) : null}
      <motion.span
        key={shown ? n : "hidden"}
        className="absolute flex items-center justify-center rounded-full bg-white"
        style={{
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          border: `${size * 0.1}px solid ${shown && n > 0 ? NUM_COLORS[n - 1] : "#b8b3c4"}`,
          color: shown ? INK : "#8b859c",
          fontSize: size * (n > 9 && shown ? 0.5 : 0.62),
          lineHeight: 1,
          boxShadow: "0 2px 0 rgba(74,52,38,.28)",
        }}
        initial={{ scale: 1.4 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 13 }}
      >
        {shown ? n : "?"}
      </motion.span>
    </>
  );
}

/* ---------- 발판 ---------- */

const PAD = {
  more: { label: "하나 더", bg: "linear-gradient(180deg,#d2fbe1 0%,#8de9b6 100%)", edge: "#4fbd85", ink: "#0b7a47", arrow: "#22b06b" },
  less: { label: "하나 빼기", bg: "linear-gradient(180deg,#ffe4ec 0%,#ffb0c9 100%)", edge: "#e27b9f", ink: "#b0265a", arrow: "#ee5a88" },
} as const;

/** 하나 더: 다음 친구가 뜀틀에 서 있다 · 하나 빼기: 맨 위 친구가 내려올 폭신한 방석 */
function Pad({ op, pad, glow, bind, onPress }: { op: TowerOp; pad: TowerPad; glow: boolean; bind: Bind; onPress: () => void }) {
  const c = PAD[op];
  const { w, h, s } = pad;
  // 화살표와 글씨는 친구가 서지 않는 왼쪽에 (테두리 4px 안쪽이 원점)
  const room = pad.fx - pad.x - s * 0.6 - 4;
  const mid = room / 2 + 2;
  const text = clamp(Math.min(h * 0.17, room / 4.4), 13, 30);
  const arrow = Math.min(h * 0.5, room * 0.86);
  return (
    <motion.button
      type="button"
      aria-label={c.label}
      data-pad={op}
      data-glow={glow || undefined}
      onPointerDown={onPress}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.7, opacity: 0, pointerEvents: "none", transition: { duration: 0.16 } }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 340, damping: 20 }}
      className="absolute rounded-[1.7rem] border-4 border-white"
      style={{ left: pad.x, top: pad.y, width: w, height: h, zIndex: 40, background: c.bg, boxShadow: `0 6px 0 0 ${c.edge}`, touchAction: "manipulation" }}
    >
      {glow ? (
        <motion.span
          className="pointer-events-none absolute -inset-2.5 rounded-[2.2rem] border-[7px] border-yellow-300"
          style={{ boxShadow: "0 0 18px 6px rgba(250,204,21,0.8)" }}
          animate={{ scale: [1, 1.045, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      ) : null}
      <span className="pointer-events-none absolute" style={{ left: mid - arrow / 2, top: (h - 8 - text * 1.5 - arrow) / 2, width: arrow, height: arrow }}>
        <svg viewBox="0 0 60 60" className="h-full w-full overflow-visible" aria-hidden>
          <path
            d="M30 3 L56 31 H42 V55 Q42 57 40 57 H20 Q18 57 18 55 V31 H4 Z"
            transform={op === "less" ? "rotate(180 30 30)" : undefined}
            fill={c.arrow}
            stroke="#fff"
            strokeWidth={6}
            strokeLinejoin="round"
            style={{ paintOrder: "stroke fill" }}
          />
        </svg>
      </span>
      <span
        className="pointer-events-none absolute whitespace-nowrap leading-none"
        style={{ left: mid, bottom: (h - 8 - text * 1.5 - arrow) / 2, transform: "translateX(-50%)", fontSize: text, color: c.ink }}
      >
        {c.label}
      </span>
      {/* 친구가 서는 자리 (발밑이 원점) */}
      <span className="pointer-events-none absolute h-0 w-0" style={{ left: pad.fx - pad.x - 4, top: pad.fy - pad.y - 4 }}>
        {op === "more" ? <Springboard s={s} bind={bind} /> : <Cushion s={s} bind={bind} />}
      </span>
    </motion.button>
  );
}

const Springboard = memo(function Springboard({ s, bind }: { s: number; bind: Bind }) {
  return (
    <>
      <Piece u={s} box={[-64, -20, 128, 46]}>
        <path d="M-44 4 V20 M44 4 V20 M-18 10 V23 M18 10 V23" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={0} cy={1} rx={57} ry={13.5} fill="#ffd84d" {...stroke} />
      </Piece>
      <div ref={bind} className="absolute left-0 top-0" style={{ willChange: "transform" }}>
        <Piece u={s} box={[-60, -14, 120, 30]}>
          <ellipse cx={0} cy={0} rx={47} ry={9} fill="#4d8df5" stroke={INK} strokeWidth={LINE * 0.7} />
          <path d="M-30 -2.5 Q0 -7 30 -2.5" fill="none" stroke="#a9cbff" strokeWidth={3.4} strokeLinecap="round" />
        </Piece>
      </div>
    </>
  );
});

const Cushion = memo(function Cushion({ s, bind }: { s: number; bind: Bind }) {
  return (
    <div ref={bind} className="absolute left-0" style={{ top: 0.32 * s, transformOrigin: "0 0", willChange: "transform" }}>
      <Piece u={s} box={[-64, -46, 128, 52]}>
        <path d="M-52 2 l-6 6 M52 2 l6 6 M-52 -32 l-6 -5 M52 -32 l6 -5" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M-52 2 l-6 6 M52 2 l6 6 M-52 -32 l-6 -5 M52 -32 l6 -5" stroke="#ffd84d" strokeWidth={4} strokeLinecap="round" />
        <path d="M-51 -32 Q0 -46 51 -32 Q63 -15 51 2 Q0 13 -51 2 Q-63 -15 -51 -32 Z" fill="#b9a1ff" {...stroke} />
        <path d="M-40 -28 Q0 -38 36 -29" fill="none" stroke="#e0d5ff" strokeWidth={6} strokeLinecap="round" />
      </Piece>
    </div>
  );
});

/* ---------- 말 ---------- */

/** 말풍선의 글자 크기 */
export const wordSize = (s: number) => clamp(s * 0.3, 20, 34);

function Word({ w, l, color }: { w: TowerWord; l: TowerLayout; color: string }) {
  const pop = {
    initial: { scale: 0.3, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.8, opacity: 0, transition: { duration: 0.16 } },
    transition: { type: "spring", stiffness: 430, damping: 16 } as const,
  };
  if (w.kind === "big") {
    return (
      <motion.span
        {...pop}
        className="pointer-events-none absolute whitespace-nowrap leading-none"
        style={{
          left: w.x,
          top: w.y,
          zIndex: 50,
          x: "-50%",
          y: "-50%",
          fontSize: clamp(l.s * 0.8, 40, 92),
          color,
          WebkitTextStroke: "9px #fff",
          paintOrder: "stroke fill",
        }}
      >
        {w.text}
      </motion.span>
    );
  }
  const size = wordSize(l.s);
  // 글자 수로 폭을 어림해서 화면 밖으로 나가지 않게 (꼬리는 말하는 친구를 가리킨다)
  const wide = w.text.length * size * 0.9 + size * 1.4;
  const side = w.kind === "left" ? -1 : w.kind === "right" ? 1 : 0;
  const x = clamp(w.x + side * (wide / 2 + size * 0.5), wide / 2 + 6, l.w - wide / 2 - 6);
  const y = Math.max(size * 0.95, side ? w.y : w.y - size * 1.35);
  return (
    <motion.span
      {...pop}
      className="pointer-events-none absolute whitespace-nowrap rounded-full bg-white leading-none shadow-lg"
      style={{ left: x, top: y, zIndex: 50, x: "-50%", y: "-50%", padding: `${size * 0.4}px ${size * 0.7}px`, fontSize: size, color, originX: 0.5 - side / 2, originY: side ? 0.5 : 1 }}
    >
      {w.text}
      {side ? (
        <span
          className={`absolute top-1/2 h-0 w-0 -translate-y-1/2 border-y-[9px] border-y-transparent ${side < 0 ? "left-full -ml-[2px] border-l-[14px] border-l-white" : "right-full -mr-[2px] border-r-[14px] border-r-white"}`}
        />
      ) : (
        <span
          className="absolute top-full -mt-[2px] h-0 w-0 border-x-[9px] border-t-[13px] border-x-transparent border-t-white"
          style={{ left: `calc(50% + ${clamp(w.x - x, -wide * 0.34, wide * 0.34)}px - 9px)` }}
        />
      )}
    </motion.span>
  );
}

/* ---------- 놀이 카드 그림 ---------- */

/** 홈 카드 · 빙글빙글 아이콘 "🐻🐷🐸": 빨간 수레에 목말을 탄 세 친구가 딸기를 올려다본다 */
export function TowerIcon({ mood = "happy" }: ArtProps) {
  const thin = { ...stroke, strokeWidth: LINE * 0.9 };
  const look = { x: 0.5, y: -0.6 };
  const line = (k: number) => ({ ...stroke, strokeWidth: LINE / k });
  const K = 0.46;
  return (
    <Svg>
      <ellipse cx="50" cy="95" rx="36" ry="4" fill="rgba(74,52,38,.18)" />
      {/* 개구리 */}
      <g transform={`translate(52 27) scale(${K})`}>
        <circle cx="-11.5" cy="-25" r="12.5" fill={FR.FROG.fur} {...line(K)} />
        <circle cx="11.5" cy="-25" r="12.5" fill={FR.FROG.fur} {...line(K)} />
        <circle r="28" fill={FR.FROG.fur} {...line(K)} />
        <circle cx="-11.5" cy="-24" r="8.5" fill="#fff" />
        <circle cx="11.5" cy="-24" r="8.5" fill="#fff" />
        <Face x={0} y={-24} s={0.95} mood={mood} look={look} mouthDy={23} cheeks={false} />
      </g>
      {/* 돼지 */}
      <g transform={`translate(48 48) scale(${K})`}>
        <path d="M-22 -18 V-34 L-8 -25 Z M22 -18 V-34 L8 -25 Z" fill={A.PIG.fur} {...line(K)} />
        <circle r="28" fill={A.PIG.fur} {...line(K)} />
        <ellipse cx="0" cy="9" rx="10" ry="7.5" fill="#ff9fb1" />
        <circle cx="-3.5" cy="9" r="1.9" fill={INK} />
        <circle cx="3.5" cy="9" r="1.9" fill={INK} />
        <Face x={0} y={0} s={0.95} mood={mood} look={look} mouthDy={7} />
      </g>
      {/* 곰 */}
      <g transform={`translate(51 69) scale(${K})`}>
        <circle cx="-22" cy="-24" r="10" fill={A.BEAR.fur} {...line(K)} />
        <circle cx="22" cy="-24" r="10" fill={A.BEAR.fur} {...line(K)} />
        <circle r="28" fill={A.BEAR.fur} {...line(K)} />
        <ellipse cx="0" cy="11" rx="12.5" ry="9" fill={A.BEAR.light} />
        <ellipse cx="0" cy="7" rx="4.2" ry="3.2" fill={INK} />
        <Face x={0} y={0} s={0.95} mood={mood} look={look} />
      </g>
      {/* 빨간 수레 */}
      <path d="M17 76 H85 L82 88 Q81.5 90 79 90 H23 Q20.5 90 20 88 Z" fill={RED.front} {...thin} />
      <path d="M26 80 H40" stroke={RED.light} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx="32" cy="90" r="6" fill="#5b4a6b" {...thin} />
      <circle cx="70" cy="90" r="6" fill="#5b4a6b" {...thin} />
      <circle cx="32" cy="90" r="2" fill="#ffd84d" />
      <circle cx="70" cy="90" r="2" fill="#ffd84d" />
      {/* 딸기 */}
      <g transform="translate(82 21)">
        <path d="M0 -21 V-11" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <path d="M0 -8 C 8 -13 15 -7 13 1 C 11 8 4 14 0 15 C -4 14 -11 8 -13 1 C -15 -7 -8 -13 0 -8 Z" fill="#ff4d5e" {...thin} />
        <path d="M-8 -9 Q0 -15 8 -9 Q3 -4 0 -6 Q-3 -4 -8 -9 Z" fill="#6cc35a" {...thin} strokeWidth={1.8} />
        <path d="M-5 0 v2 M4 -1 v2 M0 6 v2" stroke="#ffe08a" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </Svg>
  );
}
