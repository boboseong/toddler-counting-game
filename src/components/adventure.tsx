import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { GAME_META, type GameId } from "../lib/data";
import { restNode, stopNode, treasureNode } from "../lib/adventure";
import { playDing } from "../lib/audio";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { TreasureChest } from "../art/adventure";
import { useAutoAdvance } from "../hooks/useAutoAdvance";
import { useLandscape } from "../hooks/useLandscape";
import type { StarMeter } from "../hooks/useProgress";
import { fx } from "../fx/bus";
import { Background, TopBar } from "./ui";

/** 모험 떠나기 카드 (홈) */
export const ADVENTURE_CARD = {
  emoji: "🗺️",
  title: "모험 떠나기",
  sub: "정류장을 지나 보물을 찾아요",
  bg: "linear-gradient(160deg,#a7f3d0,#34d399 45%,#0ea5e9)",
  shadow: "#0f766e",
};

/** 지도에 지금 보여 주는 장면: 병아리가 from 자리에서 to 자리로 걸어가고, 말이 끝나면 누를 수 있다 */
export interface AdventureView {
  id: number;
  from: number;
  to: number;
  /**
   * 무엇을 하러 가는지: 첫 정류장(start) · 하다 만 모험을 이어서(resume) · 다음 정류장(stop) ·
   * 쉼터(rest) · 보물 상자(treasure)
   */
  kind: "start" | "resume" | "stop" | "rest" | "treasure";
  /** 방금 끝낸 정류장 (별 도장이 꾹 찍힌다) */
  stamped: number | null;
  /** 말풍선에 보여 줄 말 (문장마다 한 덩이로: 줄이 바뀌어도 문장 가운데서 끊기지 않게) */
  lines: string[];
  /** 말이 끝나서 누를 수 있다 */
  ready: boolean;
  /** 보물 상자를 열었다 */
  opened: boolean;
}

interface Pt {
  x: number;
  y: number;
}

/** 병아리가 걷기 시작하기까지 · 걷는 시간(초) */
const WALK_DELAY_S = 0.55;
const WALK_S = 1.15;
/** 별 도장이 찍히는 때(초) */
const STAMP_S = 0.3;

/**
 * 길 위의 자리 (지도 칸의 %, 가운데 기준). 세로 화면은 아래에서 위로, 가로 화면은 왼쪽에서 오른쪽으로
 * 구불구불 간다: 정류장은 번갈아 양쪽으로 벌어지고, 쉼터와 보물 상자는 가운데 줄에 놓인다
 */
function mapPoints(n: number, landscape: boolean): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    const wave = Math.round(Math.sin((i * Math.PI) / 2)); // 0, 1, 0, -1, 0, 1 …
    return landscape ? { x: 7 + t * 86, y: 60 - wave * 24 } : { x: 50 + wave * 27, y: 92 - t * 73 };
  });
}

/** 자리들을 부드럽게 잇는 길 (Catmull-Rom 을 3차 곡선으로) */
function smoothPath(pts: Pt[]): string {
  if (pts.length === 0) return "";
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x} ${p2.y}`;
  }
  return d;
}

/** 정류장 · 쉼터 · 보물 상자의 크기 (CSS 길이) */
const STOP_SIZE = "clamp(3.4rem, min(17vw, 11.5vh), 5.75rem)";
const REST_SIZE = "clamp(2rem, min(9.5vw, 6.5vh), 3.1rem)";
const REST_ON_SIZE = "clamp(2.9rem, min(14vw, 9.5vh), 4.6rem)";
const CHEST_SIZE = "clamp(4.2rem, min(22vw, 15vh), 7.5rem)";

/** 누를 수 있게 된 자리 둘레에서 퍼지는 노란 고리 */
function PulseRing({ round = true }: { round?: boolean }) {
  return (
    <motion.span
      className={`pointer-events-none absolute -inset-1.5 border-[6px] border-yellow-300 ${round ? "rounded-full" : "rounded-[1.75rem]"}`}
      initial={{ opacity: 0.95, scale: 1 }}
      animate={{ opacity: 0, scale: 1.45 }}
      transition={{ duration: 1.1, repeat: Infinity }}
    />
  );
}

/* ---------- 모험 지도 ----------
 * 정류장을 끝낼 때마다 돌아오는 화면. 끝낸 정류장에 별 도장이 찍히고, 병아리가 다음 자리로 깡충깡충 걸어간다.
 * 말이 끝나면 도착한 자리(와 아래의 시작 버튼)를 눌러 다음 놀이를 시작한다 (한참 안 누르면 저절로 시작).
 * 마지막에는 보물 상자를 눌러 열고, 별이 항아리로 날아간 뒤 [확인] 을 누르면 홈으로 돌아간다
 */
export function AdventureMap({
  games,
  done,
  rest,
  view,
  stars,
  onGo,
  onOpen,
  onFinish,
  onHome,
}: {
  /** 정류장마다의 놀이 */
  games: GameId[];
  /** 끝낸 정류장 수 (별 도장) */
  done: number;
  /** 지금 가는 쉼터에서 할 놀이 (쉼터로 가는 장면일 때) */
  rest: GameId | null;
  view: AdventureView;
  stars: StarMeter;
  /** 도착한 자리의 놀이를 시작한다 */
  onGo: () => void;
  /** 보물 상자를 연다 */
  onOpen: () => void;
  /** 보물 상자를 연 뒤 [확인] */
  onFinish: () => void;
  onHome: () => void;
}) {
  const landscape = useLandscape();
  const stops = games.length;
  const pts = useMemo(() => mapPoints(stops * 2 + 1, landscape), [stops, landscape]);
  const road = useMemo(() => smoothPath(pts), [pts]);
  // 걸어온 길 (지금 걸어가는 칸까지)
  const walked = useMemo(() => smoothPath(pts.slice(0, view.to + 1)), [pts, view.to]);
  const from = pts[Math.min(view.from, pts.length - 1)];
  const to = pts[Math.min(view.to, pts.length - 1)];
  const treasure = view.kind === "treasure";
  const canGo = view.ready && !treasure;
  const canOpen = view.ready && treasure && !view.opened;
  const canFinish = view.ready && view.opened;

  // 병아리가 도착했는지 (도착하면 그 자리가 통통 뛴다)
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    setArrived(false);
    const t = window.setTimeout(() => setArrived(true), (WALK_DELAY_S + WALK_S) * 1000);
    return () => window.clearTimeout(t);
  }, [view.id]);

  // 별 도장: 꾹 찍히는 소리와 반짝
  const stampRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (view.stamped === null) return;
    const t = window.setTimeout(() => {
      playDing();
      fx.burstAt(stampRef.current, "stars", { count: 10 });
      fx.haptic([10, 30, 10]);
    }, STAMP_S * 1000 + 150);
    return () => window.clearTimeout(t);
  }, [view.id, view.stamped]);

  // 한참 안 누르면 저절로 넘어간다 (시작 · 상자 열기 · 확인)
  useAutoAdvance(canGo, onGo);
  useAutoAdvance(canOpen, onOpen);
  useAutoAdvance(canFinish, onFinish);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background scene="meadow" />
      <TopBar onHome={onHome} stars={stars} title={ADVENTURE_CARD.title} emoji={ADVENTURE_CARD.emoji} />

      {/* 병아리가 하는 말 */}
      <div className="relative z-10 flex justify-center px-4 pt-2 short:pt-0">
        <motion.div
          key={view.lines.join(" ")}
          initial={{ opacity: 0, y: -10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="flex flex-wrap justify-center gap-x-2 break-keep rounded-3xl border-4 border-white bg-white/95 px-5 py-2 text-center text-2xl text-slate-700 shadow-lg sm:text-3xl short:px-4 short:py-1 short:text-lg"
        >
          {view.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </motion.div>
      </div>

      {/* 지도 */}
      <div className="relative z-10 mx-auto min-h-0 w-full max-w-5xl flex-1">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={road} stroke="#d9b877" strokeWidth={30} vectorEffect="non-scaling-stroke" />
          <path d={road} stroke="#fdebc0" strokeWidth={23} vectorEffect="non-scaling-stroke" />
          <path d={road} stroke="#fff" strokeWidth={4} strokeDasharray="1 13" vectorEffect="non-scaling-stroke" />
          <path d={walked} stroke="#fb923c" strokeWidth={5} strokeDasharray="1 13" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* 출발: 우리 집 */}
        <span
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-white/90 shadow"
          style={{ left: `${pts[0].x}%`, top: `${pts[0].y}%`, width: REST_SIZE, height: REST_SIZE }}
        >
          <Glyph emoji="🏠" className="text-[clamp(1.1rem,min(5.5vw,3.8vh),1.9rem)]" />
        </span>

        {/* 쉼터 (정류장 사이) */}
        {games.slice(0, -1).map((_, i) => {
          const pt = pts[restNode(i)];
          const on = view.kind === "rest" && view.to === restNode(i);
          const size = on ? REST_ON_SIZE : REST_SIZE;
          return (
            <motion.button
              key={`rest-${i}`}
              onClick={on && canGo ? onGo : undefined}
              disabled={!(on && canGo)}
              aria-label={on && rest ? `쉼터: ${GAME_META[rest].title} 시작` : "쉼터"}
              animate={on && arrived ? { scale: [1, 1.1, 1] } : { scale: 1 }}
              transition={on && arrived ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 shadow transition-[width,height] ${
                on ? "z-10 border-yellow-200 bg-white" : "border-white bg-white/85"
              }`}
              style={{ left: `${pt.x}%`, top: `${pt.y}%`, width: size, height: size }}
            >
              {on && canGo ? <PulseRing /> : null}
              {on && rest ? (
                <Glyph emoji={GAME_META[rest].emoji} mood="happy" className="text-[clamp(1.7rem,min(8.5vw,5.8vh),2.9rem)]" />
              ) : (
                <Glyph emoji="⛺" className="text-[clamp(1.1rem,min(5.5vw,3.8vh),1.9rem)]" />
              )}
            </motion.button>
          );
        })}

        {/* 정류장 */}
        {games.map((g, i) => {
          const pt = pts[stopNode(i)];
          const meta = GAME_META[g];
          const stamped = i < done;
          const on = view.to === stopNode(i) && !treasure;
          const ahead = !stamped && !on;
          return (
            <motion.button
              key={`stop-${i}`}
              onClick={on && canGo ? onGo : undefined}
              disabled={!(on && canGo)}
              aria-label={on ? `${meta.title} 시작` : `정류장 ${i + 1}: ${meta.title}`}
              animate={on && arrived ? { scale: [1, 1.09, 1] } : { scale: 1 }}
              transition={on && arrived ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 shadow-lg ${
                on ? "z-10 border-yellow-200" : "border-white"
              }`}
              style={{
                left: `${pt.x}%`,
                top: `${pt.y}%`,
                width: STOP_SIZE,
                height: STOP_SIZE,
                background: meta.bg,
                filter: ahead ? "saturate(0.45)" : undefined,
                opacity: ahead ? 0.72 : 1,
              }}
            >
              {on && canGo ? <PulseRing /> : null}
              <Glyph
                emoji={meta.emoji}
                mood={on ? "happy" : undefined}
                className="text-[clamp(2rem,min(10.5vw,7vh),3.6rem)] drop-shadow"
              />
              {stamped ? (
                <motion.span
                  ref={view.stamped === i ? stampRef : undefined}
                  key={view.stamped === i ? `stamp-${view.id}` : "stamp"}
                  className="absolute -right-2 -top-2 text-[clamp(1.5rem,min(7.5vw,5vh),2.5rem)] leading-none drop-shadow"
                  initial={view.stamped === i ? { scale: 3.2, rotate: -50, opacity: 0 } : false}
                  animate={{ scale: 1, rotate: 12, opacity: 1 }}
                  transition={{ delay: STAMP_S, type: "spring", stiffness: 420, damping: 15 }}
                >
                  <Glyph emoji="⭐" mood="cheer" />
                </motion.span>
              ) : null}
            </motion.button>
          );
        })}

        {/* 보물 상자 */}
        <motion.button
          id="adventure-chest"
          onClick={canOpen ? onOpen : undefined}
          disabled={!canOpen}
          aria-label={view.opened ? "열린 보물 상자" : "보물 상자"}
          animate={
            view.opened
              ? { scale: [1, 1.12, 1], rotate: 0 }
              : treasure && arrived
                ? { scale: [1, 1.08, 1], rotate: [0, -5, 5, 0] }
                : { scale: 1, rotate: 0 }
          }
          transition={view.opened || (treasure && arrived) ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
          className={`glyph absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center ${treasure ? "z-10" : ""}`}
          style={{
            left: `${pts[treasureNode(stops)].x}%`,
            top: `${pts[treasureNode(stops)].y}%`,
            width: CHEST_SIZE,
            height: CHEST_SIZE,
            fontSize: CHEST_SIZE,
            filter: treasure ? undefined : "saturate(0.6)",
            opacity: treasure ? 1 : 0.85,
          }}
        >
          {canOpen ? <PulseRing round={false} /> : null}
          <TreasureChest open={view.opened} />
        </motion.button>

        {/* 병아리 */}
        <motion.div
          key={view.id}
          className="pointer-events-none absolute z-20"
          initial={{ left: `${from.x}%`, top: `${from.y}%` }}
          animate={{ left: `${to.x}%`, top: `${to.y}%` }}
          transition={{ duration: WALK_S, delay: WALK_DELAY_S, ease: "easeInOut" }}
        >
          <div
            className="-translate-x-1/2 -translate-y-full"
            style={{ marginTop: `calc(${treasure && arrived ? CHEST_SIZE : STOP_SIZE} * -0.36)` }}
          >
            <motion.div
              animate={arrived ? { y: [0, -7, 0] } : { y: [0, -18, 0, -18, 0, -18, 0] }}
              transition={
                arrived
                  ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: WALK_S, delay: WALK_DELAY_S, ease: "easeInOut" }
              }
            >
              <Chick
                mood={view.opened ? "cheer" : view.ready ? "happy" : "talk"}
                className="text-[clamp(2.3rem,min(11vw,7.5vh),3.8rem)] drop-shadow-lg"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* 말이 끝나면 시작 버튼 · 눌러 봐요 · 확인 */}
      <div className="relative z-10 flex h-[clamp(3.6rem,10vh,5rem)] shrink-0 items-center justify-center pb-2 short:h-[3.25rem] short:pb-1.5">
        <AnimatePresence mode="wait">
          {canGo ? (
            <motion.button
              key="go"
              onClick={onGo}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.06, 1], opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
              whileTap={{ scale: 0.9 }}
              className="rounded-full border-4 border-white bg-white px-10 py-1.5 text-3xl text-pink-500 shadow-[0_6px_0_0_rgba(0,0,0,0.18)] sm:text-4xl short:py-0 short:text-2xl short:shadow-[0_4px_0_0_rgba(0,0,0,0.18)] short:sm:text-2xl"
            >
              시작! <Glyph emoji="▶" className="text-[0.8em]" />
            </motion.button>
          ) : canOpen ? (
            <motion.div
              key="open"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/85 px-5 py-1 text-2xl text-slate-600 shadow short:text-xl"
            >
              <motion.span className="inline-block" animate={{ y: [0, -8, 0] }} transition={{ duration: 0.8, repeat: Infinity }}>
                <Glyph emoji="👆" />
              </motion.span>
              보물 상자를 눌러 봐요
            </motion.div>
          ) : canFinish ? (
            <motion.button
              key="finish"
              onClick={onFinish}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.06, 1], opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
              whileTap={{ scale: 0.9 }}
              className="rounded-full border-4 border-white bg-emerald-400 px-10 py-1.5 text-3xl text-white shadow-[0_6px_0_0_#059669] short:py-0 short:text-2xl short:shadow-[0_4px_0_0_#059669]"
            >
              확인 <Glyph emoji="✔" />
            </motion.button>
          ) : (
            <motion.span key="wait" exit={{ opacity: 0 }} className="text-lg text-slate-400">
              잘 들어 봐!
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- 놀이 중 위쪽 모험 띠 (길게 누르면 다음으로) ----------
 * 정류장 놀이들과 보물 상자를 차례로 보여 준다. 지금 정류장은 크게, 그 아래에 이 정류장의 판 수만큼 칸이 있고
 * 끝낸 판만큼 칸이 찬다. 끝낸 정류장에는 별이 붙는다. 정류장 사이의 작은 점은 쉼터
 */
const SKIP_HOLD_MS = 900;

export function AdventureBar({
  games,
  stop,
  resting,
  steps,
  step,
  onSkip,
}: {
  games: GameId[];
  /** 지금 정류장 (쉬는 판이면 방금 끝낸 정류장) */
  stop: number;
  /** 쉼터에서 쉬는 판을 하는 중 */
  resting: boolean;
  /** 지금 정류장의 판 수 · 끝낸 판 수 */
  steps: number;
  step: number;
  onSkip: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      timer.current = null;
      onSkip();
    }, SKIP_HOLD_MS);
  };
  const end = () => {
    setHolding(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    // 폰에서는 홈 버튼 바로 옆에 (별 항아리를 덮지 않게), 넓은 화면에서는 가운데에.
    // 큰 화면(lg)에서만 정류장 놀이 그림을 다 보여 주고, 그보다 좁으면 끝낸 곳은 별 · 남은 곳은 점으로 줄인다
    <div className="pointer-events-none fixed inset-x-0 top-[1.15rem] z-20 flex justify-start pl-[4.45rem] sm:top-4 sm:justify-center sm:pl-0">
      <motion.button
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="모험 길 (길게 누르면 다음으로)"
        className="pointer-events-auto relative flex items-center gap-1 overflow-hidden rounded-full border-2 border-white bg-white/85 px-1.5 py-1 shadow sm:gap-1.5 sm:px-3"
      >
        {holding ? (
          <motion.span
            className="absolute inset-0 bg-emerald-300/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: SKIP_HOLD_MS / 1000, ease: "linear" }}
            style={{ transformOrigin: "left" }}
          />
        ) : null}
        {games.map((g, i) => {
          const active = !resting && i === stop;
          const cleared = i < stop || (resting && i === stop);
          const restHere = resting && i === stop + 1;
          return (
            <span key={g} className="relative flex items-center gap-1 sm:gap-1.5">
              {i > 0 ? (
                <span
                  className={`rounded-full ${
                    restHere ? "h-2.5 w-2.5 bg-amber-400" : "hidden h-1.5 w-1.5 bg-slate-300 lg:block"
                  }`}
                />
              ) : null}
              {active ? (
                <span className="relative flex flex-col items-center">
                  <Glyph emoji={GAME_META[g].emoji} className="text-2xl sm:text-3xl" />
                  <span className="mt-0.5 flex gap-0.5">
                    {Array.from({ length: steps }).map((_, k) => (
                      <span
                        key={k}
                        className={`h-1.5 w-1.5 rounded-full ${
                          k < step ? "bg-amber-400" : k === step ? "bg-amber-200 ring-1 ring-amber-400" : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </span>
                </span>
              ) : (
                <>
                  {/* 좁은 화면: 끝낸 정류장은 별, 남은 정류장은 점 */}
                  <span className="flex items-center lg:hidden">
                    {cleared ? (
                      <Glyph emoji="⭐" className="text-sm sm:text-base" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-slate-300 sm:mx-0.5" />
                    )}
                  </span>
                  <span className="relative hidden items-center lg:flex">
                    <Glyph emoji={GAME_META[g].emoji} className={`text-sm sm:text-lg ${cleared ? "" : "opacity-40"}`} />
                    {cleared ? (
                      <Glyph emoji="⭐" className="absolute -right-1.5 -top-1 text-[0.6rem] sm:text-xs" />
                    ) : null}
                  </span>
                </>
              )}
            </span>
          );
        })}
        <span className="hidden h-1.5 w-1.5 rounded-full bg-slate-300 lg:block" />
        <Glyph emoji="🧰" className="text-sm opacity-70 sm:text-lg" />
      </motion.button>
    </div>
  );
}
