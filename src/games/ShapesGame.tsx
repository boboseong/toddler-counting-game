import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { playDing, playSnug, playSoft, playSparkle, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import { said } from "../lib/voices";
import {
  HINT_WAIT_MS,
  SHAPE_NAMES,
  counterPhrase,
  mashLimitFor,
  pick,
  randomInt,
  randomPraise,
  shapeLevel,
  shuffle,
  type ShapeKind,
  type ShapeLook,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, ListenChip, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import {
  Hole,
  SHAPE_THINGS,
  ShapeFriend,
  ThingArt,
  type PieceForm,
  type PieceKind,
  type QuadForm,
  type TriForm,
} from "../art/shapes";
import { INK } from "../art/palette";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 모양 찾기: "동그라미를 찾아줘!" 하면 놀이판에 흩어진 조각 가운데 그 모양을 모두 눌러 찾는다.
 * - 찾은 조각은 아래 모양 상자의 같은 모양 구멍으로 날아가 "쏙!" 들어간다.
 * - 다른 모양 친구를 누르면 그 친구가 "나는 세모야!" 하고 알려 준다 (물건이면 병아리가 "이건 세모 모양이야.").
 *   다른 모양을 누른 판은 어려워한 판이다. 두 번 헤매거나 한참 가만히 있으면 찾을 조각 하나가 반짝이고
 *   병아리가 그 모양이 어떻게 생겼는지 말해 준다 ("세모는 뾰족한 곳이 세 개!").
 * - 단계: 반듯한 모양 → 돌아가고 길쭉한 모양 → 시계 · 피자 · 선물 상자 같은 물건 속 모양 (SHAPE_LEVELS).
 */

const COLORS = ["#f87171", "#fb923c", "#facc15", "#4ade80", "#38bdf8", "#a78bfa", "#f472b6", "#2dd4bf"];
const TRI_FORMS: TriForm[] = ["even", "right", "tall", "flat"];
const QUAD_FORMS: QuadForm[] = ["even", "long", "high"];

interface Piece {
  kind: PieceKind;
  /** 물건이면 그 물건 (SHAPE_THINGS 의 id) */
  thing?: string;
  color: string;
  form: PieceForm;
  /** 조각 크기 배율 (돌아간 모양 단계에서 크기가 제각각) */
  scale: number;
  /** 놀이판 격자에서 몇 번째 칸인지 */
  rank: number;
  jx: number;
  jy: number;
  bob: number;
}

interface Round {
  id: number;
  target: ShapeKind;
  count: number;
  /** 모양 상자에 뚫린 구멍 (이 단계에 나오는 모양) */
  holes: ShapeKind[];
  look: ShapeLook;
  pieces: Piece[];
  plan: RoundPlan;
}

type Phase = "play" | "done";

function makePieces(target: ShapeKind, count: number, kinds: ShapeKind[], total: number, look: ShapeLook, odd: boolean): Piece[] {
  const others = kinds.filter((k) => k !== target);
  const oddN = odd ? randomInt(1, 2) : 0;
  const restN = total - count - oddN;
  // 다른 모양은 골고루 (두 모양이면 번갈아)
  const rest: PieceKind[] = [];
  const order = shuffle(others);
  for (let i = 0; i < restN; i++) rest.push(order[i % order.length]);
  const oddKinds: PieceKind[] = shuffle(["star", "heart"] as PieceKind[]).slice(0, oddN);
  const kindsAll: PieceKind[] = [...Array.from({ length: count }, () => target as PieceKind), ...rest, ...oddKinds];

  const thingPools = new Map<PieceKind, string[]>();
  const nextThing = (k: PieceKind) => {
    let pool = thingPools.get(k);
    if (!pool || pool.length === 0) {
      pool = shuffle(SHAPE_THINGS.filter((t) => t.kind === k).map((t) => t.id));
      thingPools.set(k, pool);
    }
    return pool.pop()!;
  };
  const colors = shuffle(COLORS);
  const ranks = shuffle(kindsAll.map((_, i) => i));
  return kindsAll.map((kind, i) => {
    const turned = look === "turn";
    let form: PieceForm = {};
    if (turned && kind === "triangle") {
      const tri = pick(TRI_FORMS);
      form = { tri, deg: pick([0, 90, 180, 270]) + randomInt(-15, 15) };
    } else if (turned && kind === "square") {
      form = { quad: pick(QUAD_FORMS), deg: randomInt(-18, 18) };
    }
    return {
      kind,
      thing: look === "things" ? nextThing(kind) : undefined,
      color: colors[i % colors.length],
      form,
      scale: turned ? 0.72 + Math.random() * 0.28 : 1,
      rank: ranks[i],
      jx: (Math.random() - 0.5) * 0.24,
      jy: (Math.random() - 0.5) * 0.24,
      bob: Math.random() * 1.4,
    };
  });
}

interface Layout {
  /** 조각 하나의 크기 (px) */
  s: number;
  cols: number;
  rows: number;
  /** 조각이 놓이는 곳의 높이 · 모양 상자의 높이 */
  playH: number;
  boxH: number;
}

/** 놀이판 크기에 맞게: 아래에 모양 상자, 위에 조각이 가장 크게 들어가는 격자 */
function layoutFor(w: number, h: number, n: number): Layout {
  const boxH = Math.round(Math.max(58, Math.min(h * 0.22, 118)));
  const playH = Math.max(60, h - boxH - 8);
  let best = { s: 0, cols: 1, rows: n };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min(w / cols, playH / rows) * 0.8;
    if (s > best.s) best = { s, cols, rows };
  }
  return { ...best, s: Math.min(best.s, 180), playH, boxH };
}

/** 조각의 가운데 (px). 마지막 줄은 가운데로 모은다 */
function piecePos(p: Piece, n: number, L: Layout, w: number) {
  const r = Math.floor(p.rank / L.cols);
  const c = p.rank % L.cols;
  const inRow = r === L.rows - 1 ? n - r * L.cols : L.cols;
  const offset = (L.cols - inRow) / 2;
  const cw = w / L.cols;
  const ch = L.playH / L.rows;
  return { x: (c + offset + 0.5 + p.jx) * cw, y: (r + 0.5 + p.jy) * ch };
}

/** 말풍선에 그리는 찾을 모양 (흰 바탕에 테두리만) */
function Mark({ kind }: { kind: ShapeKind }) {
  const st = { fill: "#fff", stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" className="inline-block h-[1.5em] w-[1.5em] shrink-0 overflow-visible" aria-hidden>
      {kind === "circle" ? (
        <circle cx="50" cy="50" r="42" {...st} />
      ) : kind === "triangle" ? (
        <polygon points="50,8 94,88 6,88" {...st} />
      ) : (
        <rect x="9" y="9" width="82" height="82" rx="4" {...st} />
      )}
    </svg>
  );
}

/** 말풍선의 별: 찾을 개수만큼 놓이고, 찾을 때마다 하나씩 채워진다 */
function Tally({ total, found }: { total: number; found: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${total}개 가운데 ${found}개 찾음`}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.span
          key={i}
          className="inline-block text-[1.2em] leading-none"
          animate={i < found ? { scale: [1, 1.5, 1], opacity: 1 } : { scale: 0.85, opacity: 0.3 }}
          transition={{ duration: 0.45 }}
          style={{ filter: i < found ? "none" : "grayscale(1)" }}
        >
          <Glyph emoji="⭐" />
        </motion.span>
      ))}
    </span>
  );
}

export default function ShapesGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  const prevTarget = useRef<ShapeKind | undefined>(undefined);
  const idleTimer = useRef<number | null>(null);
  const noteTimer = useRef<number | null>(null);
  const wrongs = useRef(0);
  const hints = useRef(0);

  const newRound = (id: number): Round => {
    const lv = shapeLevel(levelRef.current);
    const target = pick(lv.kinds, prevTarget.current);
    prevTarget.current = target;
    const count = randomInt(lv.find[0], lv.find[1]);
    return {
      id,
      target,
      count,
      holes: (["circle", "triangle", "square"] as ShapeKind[]).filter((k) => lv.kinds.includes(k)),
      look: lv.look,
      pieces: makePieces(target, count, lv.kinds, lv.pieces, lv.look, !!lv.odd),
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("play");
  const [found, setFound] = useState<number[]>([]);
  const [hintAt, setHintAt] = useState<number | null>(null);
  /** 방금 누른 다른 조각: 그 조각이 "나는 세모야!" (물건이면 병아리 말풍선에 "이건 세모 모양이야.") */
  const [note, setNote] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  /** 방금 조각이 들어간 구멍 */
  const [lit, setLit] = useState<ShapeKind | null>(null);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");
  const [chickMood, flashChick] = useMood(guard.locked ? "talk" : "idle");
  const [boxRef, box] = useBox<HTMLDivElement>();

  const roundIdRef = useRef(round.id);
  roundIdRef.current = round.id;
  const phaseRef = useRef<Phase>("play");
  const foundRef = useRef<number[]>([]);
  const hintRef = useRef<number | null>(null);
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const setHint = (i: number | null) => {
    hintRef.current = i;
    setHintAt(i);
  };

  const things = round.look === "things";
  const ask = P.shapeAsk(round.target, round.count, things);
  const tip = P.shapeTip(round.target);
  const intro = round.plan.guided ? [ask, tip] : [ask];
  const win = P.shapeWin(round.target, round.count > 1);

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  /** 아직 못 찾은 조각 하나가 반짝이고, 병아리가 그 모양이 어떻게 생겼는지 말해 준다 */
  const showHint = (idle: boolean) => {
    if (phaseRef.current !== "play") return;
    const left = round.pieces.flatMap((p, i) => (p.kind === round.target && !foundRef.current.includes(i) ? [i] : []));
    if (left.length === 0) return;
    if (idle) {
      hints.current += 1;
      if (hints.current === 1) report.idle();
      else report.miss();
    }
    setHint(left[randomInt(0, left.length - 1)]);
    flashChick("surprised", 900);
    playSparkle();
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current) {
      idleTimer.current = window.setTimeout(giveIdleHint, 1200);
      return;
    }
    showHint(true);
    const say = [tip, P.hereMaybe];
    guard.lock(speakDuration(say));
    speak(say);
  };

  const scheduleHint = () => {
    clearIdle();
    if (round.plan.guided) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + round.pieces.length * 500);
  };

  useEffect(() => {
    report.start(round.plan.guided);
    prefetchSpeech([...intro, win, P.hereMaybe]);
    guard.lock(400 + speakDuration(intro));
    after(400, () => speak(intro, { interrupt: false }));
    scheduleHint();
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
    },
    [],
  );

  const nextRound = () => {
    clearAll();
    clearIdle();
    wrongs.current = 0;
    hints.current = 0;
    guard.resetRound();
    foundRef.current = [];
    setFound([]);
    setHint(null);
    setNote(null);
    setShake(null);
    setLit(null);
    setBanner(false);
    setPhase("play");
    setRound((r) => newRound(r.id + 1));
  };

  const wiggle = (i: number) => {
    setShake(i);
    after(500, () => setShake((s) => (s === i ? null : s)));
  };

  const handleTap = (rid: number, i: number, el?: HTMLElement) => {
    if (rid !== roundIdRef.current) return;
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    if (foundRef.current.includes(i)) return;
    const p = round.pieces[i];
    // 같이 하는 판: 반짝이는 조각만 받는다
    if (round.plan.guided && p.kind !== round.target) return;
    if (!guard.accept()) return;

    if (p.kind === round.target) {
      const now = [...foundRef.current, i];
      foundRef.current = now;
      setFound(now);
      setNote(null);
      fx.burstAt(el, "stars", { count: 12 });
      fx.haptic([10, 40, 10]);
      playDing();
      // 구멍에 쏙 들어가는 소리 (날아가는 시간 뒤에)
      after(820, () => {
        playSnug();
        setLit(round.target);
        after(520, () => setLit(null));
      });
      if (now.length < round.count) {
        flashChick("happy", 900);
        speak(P.count(now.length));
        if (hintRef.current === null || hintRef.current === i) {
          setHint(null);
          scheduleHint();
        }
        return;
      }
      clearIdle();
      setHint(null);
      setPhase("done");
      flashChick("cheer", 3600);
      const pr = randomPraise();
      setPraise(pr);
      if (!guard.isMashing(mashLimitFor(round.pieces.length))) report.win();
      if (round.count > 1) speak(P.count(now.length));
      after(1000, () => {
        speak([win, pr], { interrupt: false, pitch: 1.25 });
        setBanner(true);
        onWin();
      });
      after(4800, nextRound);
      return;
    }

    // 다른 모양: 그 조각이 자기 모양을 알려 준다. 두 번 헤매면 찾을 조각이 반짝인다
    wrongs.current += 1;
    playSoft();
    flashChick("hmm", 1200);
    fx.haptic(20);
    wiggle(i);
    setNote(i);
    report.miss();
    const self = p.thing ? P.shapeThis(p.kind) : said("small", P.shapeMine(p.kind));
    const say = wrongs.current >= 2 ? [self, tip] : [self, ask];
    if (wrongs.current >= 2 && hintRef.current === null) showHint(false);
    if (noteTimer.current) window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), Math.max(2200, speakDuration(say[0]) + 700));
    guard.lock(speakDuration(say));
    speak(say);
    scheduleHint();
  };

  const { target, count, pieces, holes } = round;
  const L = layoutFor(box.w || 360, box.h || 480, pieces.length);
  const holeSize = Math.min(L.boxH * 0.72, (box.w / (holes.length + 1)) * 0.8);
  const holeAt = (k: ShapeKind) => ({
    x: (box.w * (holes.indexOf(k) + 1)) / (holes.length + 1),
    y: box.h - 4 - (L.boxH - 8) / 2,
  });
  const introTalk = guard.locked && phase === "play" && note === null && found.length === 0;
  const noteThing = note !== null && pieces[note].thing ? pieces[note] : null;

  let bubble: ReactNode;
  if (noteThing) {
    bubble = <span>{P.shapeThis(noteThing.kind)}</span>;
  } else {
    bubble = (
      <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-2">
          <Mark kind={target} />
          <span>{ask}</span>
        </span>
        {count > 1 ? <Tally total={count} found={found.length} /> : null}
      </span>
    );
  }

  return (
    <GameFrame scene="playroom" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="모양 찾기" emoji="🔷" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-3 pb-3 pt-2 short:pb-2 short:pt-0">
        <div className="flex items-center justify-center gap-3">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble
            tail="left"
            className="break-keep text-center text-xl sm:text-2xl short:px-4 short:py-1 short:text-base"
          >
            {bubble}
          </SpeechBubble>
        </div>

        {/* 놀이판: 위에는 조각, 아래에는 모양 상자 */}
        <div
          ref={boxRef}
          className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-3xl border-4 border-white bg-amber-50/80 shadow-lg short:mt-1.5"
        >
          {/* 모양 상자 */}
          {box.w > 0 ? (
            <div
              className="absolute inset-x-3 bottom-1 rounded-2xl border-4 border-[#8a5a33] bg-gradient-to-b from-[#e7b47c] to-[#c98b4f] shadow-[0_5px_0_#7a4b26]"
              style={{ height: L.boxH - 8 }}
              aria-hidden
            >
              {holes.map((k) => {
                const at = holeAt(k);
                return (
                  <motion.div
                    key={k}
                    className="absolute"
                    animate={lit === k ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{
                      width: holeSize,
                      height: holeSize,
                      left: at.x - 16 - holeSize / 2,
                      top: (L.boxH - 16) / 2 - holeSize / 2,
                    }}
                  >
                    <Hole kind={k} lit={lit === k} />
                  </motion.div>
                );
              })}
            </div>
          ) : null}

          <MotionConfig reducedMotion="never">
            <AnimatePresence mode="wait">
              <motion.div
                key={round.id}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
              >
                {box.w > 0
                  ? pieces.map((p, i) => {
                      const pos = piecePos(p, pieces.length, L, box.w);
                      const s = L.s * p.scale;
                      const isTarget = p.kind === target;
                      const isFound = found.includes(i);
                      const glow = isTarget && !isFound && phase === "play" && (hintAt === i || round.plan.guided);
                      const hole = holeAt(target);
                      const animate = isFound
                        ? {
                            x: [0, 0, hole.x - pos.x],
                            y: [0, -s * 0.15, hole.y - pos.y],
                            scale: [1, 1.2, (holeSize / s) * 0.8],
                            rotate: 0,
                            opacity: [1, 1, 1, 0],
                          }
                        : shake === i
                          ? { rotate: [0, -12, 12, -8, 8, 0], scale: 1, opacity: 1, x: 0, y: 0 }
                          : glow
                            ? { scale: [1, 1.14, 1], rotate: 0, opacity: 1, x: 0, y: 0 }
                            : { scale: 1, rotate: 0, opacity: 1, x: 0, y: 0 };
                      const transition = isFound
                        ? { duration: 0.85, times: [0, 0.3, 1], opacity: { duration: 0.95, times: [0, 0.3, 0.85, 1] } }
                        : shake === i
                          ? { duration: 0.5 }
                          : glow
                            ? { default: { duration: 0.3 }, scale: { duration: 1, repeat: Infinity } }
                            : { type: "spring" as const, stiffness: 260, damping: 18, delay: 0.05 * i };
                      const mood = isFound ? "cheer" : shake === i ? "surprised" : glow ? "happy" : "idle";
                      return (
                        <motion.button
                          key={i}
                          initial={{ scale: 0.3, opacity: 0 }}
                          animate={animate}
                          transition={transition}
                          onPointerDown={(e) => handleTap(round.id, i, e.currentTarget)}
                          aria-label={p.thing ? (SHAPE_THINGS.find((t) => t.id === p.thing)?.name ?? "") : SHAPE_NAMES[p.kind]}
                          className="absolute"
                          style={{
                            width: s,
                            height: s,
                            left: pos.x - s / 2,
                            top: pos.y - s / 2,
                            zIndex: isFound ? 8 : glow || note === i ? 6 : 2,
                          }}
                        >
                          <div
                            className={`h-full w-full ${isFound || glow ? "" : "bob"}`}
                            style={{
                              animationDelay: `${p.bob}s`,
                              filter: glow ? "drop-shadow(0 0 10px #fde047) drop-shadow(0 0 4px #f59e0b)" : undefined,
                            }}
                          >
                            {p.thing ? (
                              <ThingArt id={p.thing} />
                            ) : (
                              <ShapeFriend kind={p.kind} color={p.color} form={p.form} mood={mood} />
                            )}
                          </div>
                          {/* 다른 모양 친구가 "나는 세모야!" */}
                          <AnimatePresence>
                            {note === i && !p.thing ? (
                              <motion.div
                                key="say"
                                initial={{ opacity: 0, y: 6, scale: 0.7 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.7 }}
                                className="pointer-events-none absolute bottom-[92%] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-2xl border-2 border-slate-200 bg-white px-3 py-1 text-lg text-slate-700 shadow-md short:text-sm"
                              >
                                {P.shapeMine(p.kind)}
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </motion.button>
                      );
                    })
                  : null}
              </motion.div>
            </AnimatePresence>
          </MotionConfig>

          <AnimatePresence>
            {introTalk ? (
              <motion.div
                key="listen"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="pointer-events-none absolute inset-x-0 z-10 flex justify-center"
                style={{ bottom: L.boxH + 4 }}
              >
                <ListenChip />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner
            emoji={`shape-${target}`}
            n={count}
            label={`${SHAPE_NAMES[target]} ${counterPhrase(count, "개")} 찾았다`}
            praise={praise}
          />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
