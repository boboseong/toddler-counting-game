import { motion } from "framer-motion";
import { memo, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { StickerFace } from "../components/buddy";
import { reducedMotion } from "../fx/bus";
import {
  CUSHION,
  DOG,
  Z,
  bodyOf,
  domeOf,
  neckOf,
  rockOf,
  seatOf,
  shellOf,
  spanOf,
  tallOf,
  weighed,
  type CompareBody,
  type CompareDash,
  type CompareFriend,
  type CompareLayout,
  type ComparePlace,
  type CompareStage,
} from "../lib/compare";
import * as A from "./animals";
import { ChickArt } from "./Chick";
import { Giraffe, LongDog, Turtle, type Bind } from "./compareFriends";
import {
  Apple,
  AppleTree,
  Ball,
  Burrow,
  Cliff,
  Cushion,
  Envelope,
  FarHills,
  Hamper,
  Kite,
  Log,
  Meadow,
  Pine,
  Plank,
  Reeds,
  Road,
  Stump,
  Water,
} from "./comparePlaces";
import { Critter, type CritterSpec } from "./Critter";
import * as FR from "./friends";
import type { Look, Mood } from "./types";

/*
 * 누가 도와줄까? 의 무대.
 * 자리와 모양은 lib/compare 가 한 순간씩 셈하고, 여기서는 그 값을 HTML 요소의 transform 에 바로 적는다.
 * React 로 다시 그리는 것은 표정 · 노란 빛 · 점선처럼 가끔 바뀌는 것뿐이고, SVG 속은 움직이지 않는다 (느린 폰에서도 매끄럽게).
 *
 * 다음 장면으로 갈 때는 앞 장면(prev)과 새 장면(stage)이 나란히 왼쪽으로 밀려 간다. 병아리와 단짝은 새 장면에 있다.
 * 겹치는 차례(뒤에서 앞으로): 나무 6 · 뒤쪽 물 8 · 언덕 9 · 널빤지와 풍선 12 · 해 보는 친구 14 · 바구니 앞쪽 16 · 앞쪽 물 18 ·
 * 길 20 · 병아리와 단짝 22 · 공과 연 24 · 풀밭 26 · 방석 30 · 기다리는 친구 34 · 뛰는 친구 40 · 점선 50
 */

/** 크기 · 무게를 견주는 곳에 나오는 친구들 (한 판에는 한 종류만 나온다). 짝으로 나오는 토끼는 뺀다 */
const SPECS: Record<"hole" | "launch" | "balloon", readonly CritterSpec[]> = {
  hole: [A.BEAR, A.CAT, A.PANDA, A.HAMSTER],
  launch: [A.PIG, FR.HIPPO, A.PANDA, A.BEAR],
  balloon: [A.KOALA, FR.PENGUIN, FR.FROG, A.PIG],
};
/** 곳마다 친구가 몇 가지인지 (강아지 · 기린 · 거북이는 털과 등딱지의 색) */
export const COMPARE_LOOKS: Record<ComparePlace, number> = {
  bridge: 4,
  apple: 3,
  raft: 3,
  hole: SPECS.hole.length,
  launch: SPECS.launch.length,
  balloon: SPECS.balloon.length,
};

interface SceneProps {
  stage: CompareStage;
  /** 옮겨 가는 동안만 남아 있는 앞 장면 */
  prev: CompareStage | null;
  /** stage.l (화면을 돌리면 바뀐다) */
  layout: CompareLayout;
  /** 표정: 친구의 id · chick · pal */
  moods: Record<string, Mood>;
  /** 노랗게 빛나는 친구 */
  glow: string | null;
  /** 이번 판에 이미 해 본 친구들 */
  out: readonly string[];
  dash: CompareDash | null;
  buddy: { index: number; shiny: boolean } | null;
  onFriend: (id: string) => void;
  onChick: () => void;
}

export function CompareScene(p: SceneProps) {
  const { stage, prev, layout: l } = p;
  const painters = useRef(new Set<() => void>());

  useLayoutEffect(() => {
    stage.still = reducedMotion();
    const paint = () => painters.current.forEach((draw) => draw());
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      prev?.advance(dt);
      stage.advance(dt);
      paint();
      raf = requestAnimationFrame(loop);
    };
    paint();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stage, prev]);

  return (
    <div className="absolute inset-0" style={{ touchAction: "manipulation" }}>
      <FarHills l={l} />
      {[prev, stage].map((s) =>
        s ? (
          <Panel
            key={s.friends[0].id}
            stage={s}
            layout={s.l}
            shift={s === stage ? () => stage.pan : () => stage.pan - stage.l.w}
            painters={painters.current}
            live={s === stage}
            moods={p.moods}
            glow={s === stage ? p.glow : null}
            out={p.out}
            dash={s === stage ? p.dash : null}
            buddy={p.buddy}
            onFriend={p.onFriend}
            onChick={p.onChick}
          />
        ) : null,
      )}
    </div>
  );
}

/* ---------- 한 장면 ---------- */

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 요소들을 이름으로 모아 두고, transform 이 바뀐 것만 적는다 */
class Parts {
  private els = new Map<string, HTMLElement>();
  private last = new Map<string, string>();
  private refs = new Map<string, (el: HTMLElement | null) => void>();

  bind = (name: string) => {
    let ref = this.refs.get(name);
    if (!ref) {
      ref = (el) => {
        if (el) this.els.set(name, el);
        else this.els.delete(name);
        this.last.delete(name);
      };
      this.refs.set(name, ref);
    }
    return ref;
  };

  get(name: string) {
    return this.els.get(name);
  }

  /** (x, y) 에 두고 r 만큼 돌리고 가로 · 세로로 늘인다 */
  put(name: string, x: number, y: number, r = 0, sx = 1, sy = 1) {
    this.write(
      name,
      `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(4)}rad) scale(${sx.toFixed(3)},${sy.toFixed(3)})`,
    );
  }

  /** 제자리에서 돌린다 (다리 · 목 · 머리) */
  turn(name: string, r: number) {
    this.write(name, `rotate(${r.toFixed(3)}rad)`);
  }

  private write(name: string, value: string) {
    const el = this.els.get(name);
    if (!el || this.last.get(name) === value) return;
    this.last.set(name, value);
    el.style.transform = value;
  }
}

interface PanelProps extends Omit<SceneProps, "prev"> {
  /** 옆으로 밀려 있는 만큼 (px) */
  shift: () => number;
  painters: Set<() => void>;
  /** 지금 장면 (병아리와 단짝이 여기 있다) */
  live: boolean;
}

function Panel(p: PanelProps) {
  const { stage, layout: l, live } = p;
  const { place, friends } = stage;
  const { u, a, b, road, rise, homes } = l;
  const parts = useMemo(() => new Parts(), []);
  const root = useRef<HTMLDivElement>(null);
  const shift = useRef(p.shift);
  shift.current = p.shift;
  const wet = place === "bridge" || place === "raft";

  useLayoutEffect(() => {
    const draw = () => {
      const el = root.current;
      if (!el) return;
      const off = shift.current();
      const move = Math.abs(off) < 0.5 ? "none" : `translate3d(${off.toFixed(1)}px,0,0)`;
      if (el.style.transform !== move) el.style.transform = move;
      paint(stage, parts);
    };
    p.painters.add(draw);
    return () => {
      p.painters.delete(draw);
    };
  }, [stage, parts, p.painters]);

  return (
    <div ref={root} className="absolute inset-0" data-panel={live ? "now" : "old"}>
      {/* ----- 뒤쪽 ----- */}
      {place === "apple" ? (
        <Prop bind={parts.bind("tree")} z={6}>
          <AppleTree u={u} dx={((a - b) / u) * 100} rise={(rise / u) * 100} />
        </Prop>
      ) : null}
      {place === "balloon" ? (
        <Prop bind={parts.bind("tree")} z={6}>
          <Pine u={u} />
        </Prop>
      ) : null}
      {place === "raft" ? (
        <Prop x={b + 0.62 * u} y={road} z={6}>
          <Reeds u={u} />
        </Prop>
      ) : null}
      {place === "hole" ? (
        <Prop bind={parts.bind("tree")} z={9}>
          <Burrow u={u} high={(rise / u) * 100} deep={((b - a) / u) * 100 + 46} wide={Math.min(((b - a) / u) * 100 + 130, ((l.w - a) / u) * 100 + 40)} />
        </Prop>
      ) : null}
      {place === "launch" ? <Cliff l={l} /> : null}
      {wet ? <Water l={l} place={place} /> : null}

      {/* ----- 소품 ----- */}
      {place === "apple"
        ? stage.apples.map((_, i) => (
            <Prop key={i} bind={parts.bind(`apple${i}`)} z={22}>
              <Apple u={u} />
            </Prop>
          ))
        : null}
      {place === "launch" ? (
        <>
          <Prop bind={parts.bind("plank")} z={12}>
            <Plank u={u} />
          </Prop>
          <Prop x={a} y={road} z={13}>
            <Log u={u} />
          </Prop>
        </>
      ) : null}
      {place === "balloon" ? (
        <>
          <Prop bind={parts.bind("envelope")} z={11}>
            <Envelope u={u} mood={p.moods.balloon ?? "idle"} />
          </Prop>
          <Prop bind={parts.bind("hamper0")} z={12}>
            <Hamper u={u} front={false} />
          </Prop>
          <Prop bind={parts.bind("hamper1")} z={16}>
            <Hamper u={u} front />
          </Prop>
        </>
      ) : null}

      {wet ? <Water l={l} place={place} front /> : null}
      <Road l={l} place={place} />
      <Meadow l={l} place={place} />

      {/* ----- 기다리는 자리 ----- */}
      {friends.map((f, i) => {
        const high = rockOf(place, f);
        const wide = wideOf(l, place, f);
        return (
          <div key={f.id} className="pointer-events-none absolute h-0 w-0" style={{ left: homes[i].x, top: homes[i].y, zIndex: 30 }}>
            <span
              className="absolute rounded-[50%] bg-green-900/15"
              style={{ left: -wide * 0.52, top: -0.09 * u, width: wide * 1.04, height: 0.2 * u }}
            />
            {weighed(place) ? (
              <Prop bind={parts.bind(`cushion${i}`)}>
                <Cushion u={u} wide={(wide / u) * 100 + 26} look={i} />
              </Prop>
            ) : null}
            {high > 0 ? <Stump u={u} high={high * 100} wide={place === "apple" ? 132 : (wide / u) * 100} /> : null}
          </div>
        );
      })}

      {/* ----- 친구들 ----- */}
      {friends.map((f) => {
        const { box, round } = touchBox(l, place, f);
        const off = p.out.includes(f.id);
        return (
          <div
            key={f.id}
            ref={parts.bind(f.id)}
            className="absolute left-0 top-0 h-0 w-0"
            style={{ transform: AWAY, willChange: "transform" }}
          >
            {p.glow === f.id ? <Halo box={box} round={round} /> : null}
            <div className="absolute h-0 w-0" style={off ? OFF : undefined}>
              <Friend l={l} place={place} f={f} mood={off ? "sleepy" : (p.moods[f.id] ?? "idle")} parts={parts} />
            </div>
            <div
              data-friend={f.id}
              data-right={f.right || undefined}
              data-out={off || undefined}
              onPointerDown={() => p.onFriend(f.id)}
              className="absolute cursor-pointer"
              style={{ left: box[0], top: box[1], width: box[2], height: box[3] }}
            />
          </div>
        );
      })}

      {/* ----- 길을 가는 병아리와 단짝 ----- */}
      {live ? (
        <>
          <Prop bind={parts.bind("ball")} z={24}>
            <Ball u={u} />
          </Prop>
          <Prop bind={parts.bind("kite")} z={24}>
            <Kite u={u} mood={p.moods.kite ?? "idle"} />
          </Prop>
          <Prop bind={parts.bind("pal")} z={22}>
            <Pal u={u} buddy={p.buddy} mood={p.moods.pal ?? "idle"} onPress={p.onChick} />
          </Prop>
          <Prop bind={parts.bind("chick")} z={23}>
            <div className="absolute" style={{ left: -u / 2, top: -0.965 * u, width: u, height: u }} data-chick onPointerDown={p.onChick}>
              <ChickArt mood={p.moods.chick ?? "idle"} look={aim(place)} still />
            </div>
          </Prop>
        </>
      ) : null}

      {p.dash ? <Dash key={`${p.dash.x0}-${p.dash.y0}`} d={p.dash} u={u} /> : null}
    </div>
  );
}

/** 이미 해 본 친구: 회색으로 물러나 있다 */
const OFF = { filter: "grayscale(0.75)", opacity: 0.6 } as const;

/** 처음 자리를 받기 전에는 화면 밖에 */
const AWAY = "translate3d(-999px,-999px,0)";

/** 원점(0, 0)을 축으로 움직이는 소품 */
function Prop({
  bind,
  x,
  y,
  z,
  children,
}: {
  bind?: (el: HTMLElement | null) => void;
  x?: number;
  y?: number;
  z?: number;
  children: ReactNode;
}) {
  return (
    <div
      ref={bind}
      className="absolute left-0 top-0 h-0 w-0"
      style={{ zIndex: z, ...(x === undefined ? { willChange: "transform" } : { transform: `translate(${x}px,${y}px)` }) }}
    >
      {children}
    </div>
  );
}

/** 병아리가 쳐다보는 데: 건너편 · 사과 · 굴 · 언덕 · 연 */
const aim = (place: ComparePlace): Look => AIM[place];
const AIM: Record<ComparePlace, Look> = {
  bridge: { x: 1, y: 0.4 },
  apple: { x: 0.8, y: -1.4 },
  hole: { x: 1, y: 0.4 },
  launch: { x: 0.9, y: -1.2 },
  balloon: { x: 1, y: -1 },
  raft: { x: 1, y: 0.4 },
};

/** 같이 다니는 스티커 친구 (고른 친구가 없으면 토끼) */
const Pal = memo(function Pal({
  u,
  buddy,
  mood,
  onPress,
}: {
  u: number;
  buddy: SceneProps["buddy"];
  mood: Mood;
  onPress: () => void;
}) {
  return (
    <div className="absolute" style={{ left: -u / 2, top: -0.985 * u, width: u, height: u }} onPointerDown={onPress}>
      {buddy ? (
        <span className="block leading-none" style={{ fontSize: u / 1.15 }}>
          <StickerFace index={buddy.index} shiny={buddy.shiny} mood={mood} />
        </span>
      ) : (
        <Critter spec={A.RABBIT} mood={mood} look={{ x: 0.8, y: 0 }} still />
      )}
    </div>
  );
});

/* ---------- 부를 수 있는 친구 ---------- */

/** 땅에 닿는 폭 (px): 그림자 · 방석 · 그루터기 */
function wideOf(l: CompareLayout, place: ComparePlace, f: CompareFriend): number {
  if (place === "bridge") return spanOf(l, f) + DOG.over * 2.4 * l.u;
  if (place === "apple") return 1.3 * l.u;
  if (place === "raft") return shellOf(f) * l.u;
  return Math.max(0.8, bodyOf(place, f) * 0.78) * l.u;
}

/** 누르는 자리이자 빛나는 자리 (발밑에서 잰 왼쪽 · 위 · 폭 · 높이 px) */
function touchBox(l: CompareLayout, place: ComparePlace, f: CompareFriend): { box: [number, number, number, number]; round: number } {
  const { u } = l;
  if (place === "bridge") {
    const half = spanOf(l, f) / 2;
    return { box: [-half - 0.5 * u, -1.3 * u, half * 2 + 1.36 * u, 1.38 * u], round: 0.42 * u };
  }
  if (place === "apple") return { box: [-0.92 * u, -(tallOf(f) + 0.2) * u, 1.76 * u, (tallOf(f) + 0.26) * u], round: 0.5 * u };
  if (place === "raft") {
    const wide = shellOf(f) * u;
    const high = Math.max(0.86, domeOf(f) + 0.12);
    return { box: [-wide / 2 - 0.3 * u, -high * u, wide + 0.92 * u, (high + 0.12) * u], round: 0.42 * u };
  }
  const s = Math.max(0.9, bodyOf(place, f)) * u;
  const under = (weighed(place) ? seatOf(f) : 0) * u;
  return { box: [-s * 0.52, -s * 1.02, s * 1.04, s * 1.05 + under], round: s * 0.46 };
}

/** 누르면 되는 친구 둘레의 노란 빛 */
function Halo({ box: [x, y, w, h], round }: { box: [number, number, number, number]; round: number }) {
  return (
    <motion.span
      className="pointer-events-none absolute border-[5px] border-yellow-300 bg-yellow-200/55"
      style={{ left: x - 5, top: y - 5, width: w + 10, height: h + 10, borderRadius: round, boxShadow: "0 0 16px 5px rgba(250,204,21,0.8)" }}
      animate={{ scale: [1, 1.05, 1], opacity: [1, 0.65, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}

const Friend = memo(FriendArt, (p, q) => p.l === q.l && p.f === q.f && p.mood === q.mood);

function FriendArt({ l, place, f, mood, parts }: { l: CompareLayout; place: ComparePlace; f: CompareFriend; mood: Mood; parts: Parts }) {
  const { u } = l;
  const bind = useMemo<Bind>(() => (part) => parts.bind(`${f.id}.${part}`), [parts, f.id]);
  // 세로 화면은 위의 길을, 가로 화면은 오른쪽의 길을 쳐다본다
  const gaze = l.wide ? RIGHT : UP;
  if (place === "bridge") return <LongDog u={u} span={(spanOf(l, f) / u) * 100} look={f.look} mood={mood} gaze={gaze} bind={bind} />;
  if (place === "apple") return <Giraffe u={u} neck={neckOf(f) * 100} look={f.look} mood={mood} gaze={gaze} bind={bind} />;
  if (place === "raft") return <Turtle u={u} wide={shellOf(f) * 100} dome={domeOf(f) * 100} look={f.look} mood={mood} gaze={gaze} bind={bind} />;
  const s = bodyOf(place, f) * u;
  const pool = SPECS[place];
  return (
    <div className="pointer-events-none absolute" style={{ left: -s / 2, top: -0.985 * s, width: s, height: s }}>
      <Critter spec={pool[f.look % pool.length]} mood={mood} look={gaze} still />
    </div>
  );
}
const UP: Look = { x: 0.2, y: -1 };
const RIGHT: Look = { x: 1, y: 0 };

/* ---------- 모자라는(넘치는) 만큼 ---------- */

/** 점선: 여기까지밖에 안 닿았다 · 이만큼 더 크다 */
function Dash({ d, u }: { d: CompareDash; u: number }) {
  const line = { x1: d.x0, y1: d.y0, x2: d.x1, y2: d.y1, strokeLinecap: "round" as const };
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{ zIndex: 50 }} width={2} height={2} data-dash aria-hidden>
      <line {...line} stroke="#fff" strokeWidth={0.15 * u} />
      <line {...line} stroke="#ff6a13" strokeWidth={0.08 * u} strokeDasharray={`${0.02 * u} ${0.15 * u}`} />
    </svg>
  );
}

/* ---------- 한 순간을 그린다 ---------- */

/** 이만큼(rad) 고개를 까딱 · 꼬리를 살랑 */
const NOD = 0.035;

function paint(s: CompareStage, parts: Parts) {
  const { l, place, t } = s;
  const { u } = l;
  const calm = s.still ? 0 : 1;

  /** 발밑을 축으로: 자리 · 기울기 · 눌림 */
  const stand = (name: string, b: CompareBody, dx = 0, dy = 0, dr = 0) => {
    const q = clamp(b.q, -0.3, 0.3);
    parts.put(name, b.x + dx, b.y - b.lift + dy, b.r + dr, (1 + q * 0.7) * b.show, (1 - q) * b.show);
  };

  s.friends.forEach((f, i) => {
    const b = s.bodies[i];
    const el = parts.get(f.id);
    if (!el) return;
    const z = String(b.z);
    if (el.style.zIndex !== z) el.style.zIndex = z;
    const home = b.z === Z.home;
    const step = Math.sin(b.step);
    const name = (part: string) => `${f.id}.${part}`;
    // 숨쉬기 · 고개 까딱은 기다리는 동안만 (이미 해 본 친구는 가만히 있는다)
    const wag = s.tried(f.id) ? 0 : calm;
    const wave = Math.sin(t * 2.2 + i * 1.7) * wag;
    switch (place) {
      case "bridge": {
        stand(f.id, b);
        const legs = step * 0.5 * b.gait;
        const reach = -1.25 * b.bend;
        parts.turn(name("backNear"), -legs);
        parts.turn(name("backFar"), legs);
        parts.turn(name("frontNear"), reach + legs * (1 - b.bend));
        parts.turn(name("frontFar"), reach * 0.86 - legs * (1 - b.bend));
        parts.turn(name("tail"), Math.sin(t * (home ? 5 : 13) + i) * (home ? 0.14 : 0.32) * wag);
        parts.turn(name("head"), home ? wave * NOD * 1.6 : clamp(-b.r * 0.4, -0.3, 0.3));
        break;
      }
      case "apple": {
        const sway = home ? wave * 0.018 : 0;
        stand(f.id, b, 0, 0, b.gait * step * 0.02);
        parts.turn(name("neck"), -b.bend + sway);
        parts.turn(name("head"), b.bend * 0.92 - sway + (home ? wave * NOD : 0));
        break;
      }
      case "raft": {
        stand(f.id, b, 0, 0, home ? 0 : wave * 0.012);
        const swim = step * 0.55 * b.gait;
        parts.turn(name("backNear"), 0.25 + swim);
        parts.turn(name("backFar"), 0.25 - swim);
        parts.turn(name("frontNear"), -0.25 - swim);
        parts.turn(name("frontFar"), -0.25 + swim);
        parts.turn(name("head"), wave * NOD);
        break;
      }
      default: {
        // 굴에서는 종종걸음으로 뒤뚱거린다
        stand(f.id, b, 0, -Math.abs(step) * 0.06 * u * b.gait, step * 0.07 * b.gait + (home ? wave * 0.012 : 0));
      }
    }
  });

  if (weighed(place)) {
    s.seats.forEach((seat, i) => {
      const k = seat.h / CUSHION;
      parts.put(`cushion${i}`, 0, 0, 0, 1 + (1 - k) * 0.24, clamp(k, 0.15, 1.3));
    });
  }

  /* ----- 소품 ----- */
  const { tree } = s;
  if (place === "hole") parts.put("tree", l.a, l.road, tree.q * 0.4);
  else if (place === "apple" || place === "balloon") parts.put("tree", l.b, l.road, tree.q * 0.16);
  if (place === "apple") s.apples.forEach((p, i) => parts.put(`apple${i}`, p.x, p.y, p.r, 0.8 * p.show, 0.8 * p.show));
  if (place === "launch") parts.put("plank", l.a, l.road - 0.44 * u, s.plank.r);
  if (place === "balloon") {
    const { x, y, r, q, bend } = s.balloon;
    const k = clamp(q, -0.3, 0.3);
    const float = Math.sin(t * 1.9) * 0.018 * calm;
    parts.put("envelope", x, y - 0.1 * u * bend, r + float, 1 - 0.05 * bend, 1 + 0.045 * bend);
    parts.put("hamper0", x, y, r, 1 + k * 0.5, 1 - k);
    parts.put("hamper1", x, y, r, 1 + k * 0.5, 1 - k);
  }

  /* ----- 병아리와 단짝 ----- */
  for (const [name, b] of [
    ["chick", s.chick],
    ["pal", s.pal],
  ] as const) {
    const step = Math.sin(b.step);
    stand(name, b, 0, -Math.abs(step) * 0.11 * u * b.gait, step * 0.08 * b.gait);
    const el = parts.get(name);
    if (!el) continue;
    const clip = b.sunk > 0 ? `inset(${-2 * u}px ${-2 * u}px ${b.sunk.toFixed(1)}px ${-2 * u}px)` : "";
    if (el.style.clipPath !== clip) el.style.clipPath = clip;
  }
  stand("ball", s.ball, 0, -0.24 * u);
  const { kite } = s;
  parts.put("kite", kite.x, kite.y, kite.r + Math.sin(t * 3.1) * 0.05 * calm, kite.show, kite.show);
}
