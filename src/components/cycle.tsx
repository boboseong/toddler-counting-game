import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { CYCLE_ORDER, GAME_META, type CycleReason, type GameId } from "../lib/data";
import { SpeechBubble } from "./ui";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { useAutoAdvance } from "../hooks/useAutoAdvance";
import { useLowSpec } from "../lib/lowSpec";

/* ---------- 전환 화면: "이번엔 거품 팡팡!" ----------
 * 말이 다 끝나면 가운데 놀이 그림이 시작 버튼이 되고, 눌러야 다음 놀이가 시작된다
 * (한참 안 누르면 저절로 시작). 빙글빙글과, 혼자 고른 놀이에서 다른 놀이로 한 판 다녀올 때 같이 쓴다
 */
export function CycleTransition({
  game,
  reason,
  ready,
  order = true,
  games = CYCLE_ORDER,
  onStart,
}: {
  game: GameId;
  reason: CycleReason;
  /** 말을 다 해서 시작 버튼을 누를 수 있다 */
  ready: boolean;
  /** 아래에 빙글빙글 순서를 보여 줄지 (한 판 다녀오기에서는 빙글빙글이 아니라서 숨긴다) */
  order?: boolean;
  /** 빙글빙글 순서 (부모님이 숨긴 놀이는 뺀 것) */
  games?: GameId[];
  onStart: () => void;
}) {
  const meta = GAME_META[game];
  const light = useLowSpec();
  const idx = games.indexOf(game);
  useAutoAdvance(ready, onStart);
  const lead = reason === "start" ? "먼저" : reason === "idle" ? "다른 놀이 해 볼까? 이번엔" : "이번엔";

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-white"
      style={{ background: meta.bg }}
    >
      {/* 빛줄기 */}
      <motion.div
        className={`pointer-events-none absolute opacity-20 ${light ? "inset-0" : "h-[150vmax] w-[150vmax]"}`}
        style={{
          background:
            "repeating-conic-gradient(from 0deg, #fff 0deg 10deg, transparent 10deg 20deg)",
        }}
        animate={light ? undefined : { rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />

      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        className="relative flex items-center gap-3 px-4"
      >
        <Chick mood="cheer" className="text-5xl sm:text-6xl short:text-4xl" />
        <SpeechBubble
          tail="left"
          className="break-keep text-center text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg"
        >
          {lead} {meta.title}
          {meta.title.endsWith("?") ? "" : "!"}
        </SpeechBubble>
      </motion.div>

      <motion.button
        onClick={() => ready && onStart()}
        disabled={!ready}
        aria-label={`${meta.title} 시작`}
        initial={{ scale: 0, rotate: -25, y: 80 }}
        animate={{ scale: ready ? [1, 1.08, 1] : 1, rotate: 0, y: 0 }}
        transition={
          ready
            ? { scale: { duration: 0.9, repeat: Infinity } }
            : { type: "spring", stiffness: 240, damping: 14, delay: 0.15 }
        }
        whileTap={ready ? { scale: 0.9 } : undefined}
        className={`relative mt-6 flex h-[clamp(7rem,26vh,11rem)] w-[clamp(7rem,26vh,11rem)] items-center justify-center rounded-[2.5rem] border-8 shadow-2xl transition-colors short:mt-2 ${
          ready ? "border-yellow-200 bg-white/50" : "border-white bg-white/30"
        }`}
      >
        {ready ? (
          <motion.span
            className="pointer-events-none absolute inset-0 rounded-[2rem] border-8 border-yellow-100"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.35 }}
            transition={{ duration: 1.1, repeat: Infinity }}
          />
        ) : null}
        <motion.span
          className="inline-block text-[clamp(4rem,15vh,6.5rem)] leading-none"
          animate={{ y: [0, -14, 0], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        >
          <Glyph emoji={meta.emoji} mood="happy" />
        </motion.span>
      </motion.button>

      {/* 말이 끝나면 시작 버튼 (그전에는 제목만) */}
      <div className="relative mt-3 flex h-[clamp(3rem,9vh,4.5rem)] items-center short:mt-1">
        {ready ? (
          <motion.button
            onClick={onStart}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [1, 1.06, 1], opacity: 1 }}
            transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
            whileTap={{ scale: 0.9 }}
            className="rounded-full border-4 border-white bg-white px-10 py-1.5 text-3xl text-pink-500 shadow-[0_6px_0_0_rgba(0,0,0,0.18)] sm:text-4xl short:py-0.5 short:text-2xl"
          >
            시작! <Glyph emoji="▶" className="text-[0.8em]" />
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-4xl sm:text-5xl short:text-3xl"
            style={{ textShadow: "0 3px 0 rgba(0,0,0,0.2)" }}
          >
            {meta.title}
          </motion.div>
        )}
      </div>

      {/* 순서 (좁은 폰에서는 화살표를 빼고 그림을 줄여서 한 줄에 다 들어가게. 그래도 넘치면 두 줄로) */}
      {order ? (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="relative mt-8 flex max-w-[calc(100vw-0.75rem)] flex-wrap items-center justify-center gap-x-1 gap-y-0.5 rounded-[1.75rem] border-4 border-white bg-white/85 px-2.5 py-2 min-[560px]:gap-x-2 min-[560px]:px-4 short:mt-3 short:py-1"
      >
        {games.map((g, i) => (
          <span key={g} className="flex items-center gap-1 min-[560px]:gap-2">
            {i > 0 ? <span className="hidden text-slate-300 min-[560px]:inline">›</span> : null}
            <Glyph
              emoji={GAME_META[g].emoji}
              className={`transition-all ${
                i === idx
                  ? "text-3xl min-[560px]:text-4xl short:text-3xl"
                  : "text-lg opacity-40 max-[379px]:text-base min-[560px]:text-2xl short:text-xl"
              }`}
            />
          </span>
        ))}
      </motion.div>
      ) : null}
    </div>
  );
}

/* ---------- 놀이 중 위쪽 순서 띠 (길게 누르면 다음 놀이) ---------- */
const SKIP_HOLD_MS = 900;

/**
 * 띠에 보여 줄 놀이: 지금 놀이(0)의 앞뒤 몇 개. 가까운 것부터 고른다 (숨긴 놀이가 많아 몇 개 안 되면 겹치지 않는 만큼만).
 * 놀이가 스무 개를 넘으면 다 보여 줄 때 홈 버튼과 별 칸을 덮으므로, 온 순서는 전환 화면(CycleTransition)에서만 보여 준다
 */
const BAR_NEAR = [0, 1, -1, 2, -2, 3, -3, 4] as const;

function barGames(current: GameId, games: GameId[]): { game: GameId; d: number }[] {
  const at = Math.max(0, games.indexOf(current));
  const out: { game: GameId; d: number }[] = [];
  for (const d of BAR_NEAR) {
    const game = d === 0 ? current : games[(at + d + games.length * 4) % games.length];
    if (!out.some((o) => o.game === game)) out.push({ game, d });
  }
  return out.sort((a, b) => a.d - b.d);
}

export function CycleBar({
  current,
  wins,
  needed,
  games = CYCLE_ORDER,
  onSkip,
}: {
  current: GameId;
  wins: number;
  needed: number;
  /** 빙글빙글 순서 (부모님이 숨긴 놀이는 뺀 것) */
  games?: GameId[];
  onSkip: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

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
    // 폰에서는 홈 버튼 바로 옆에 (모험 떠나기의 띠처럼 별 항아리를 덮지 않게), 넓은 화면에서는 가운데에
    <div className="pointer-events-none fixed inset-x-0 top-[1.15rem] z-20 flex justify-start pl-[4.45rem] sm:top-4 sm:justify-center sm:pl-0">
      <motion.button
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="빙글빙글 순서 (길게 누르면 다음 놀이)"
        className="pointer-events-auto relative flex items-end gap-0.5 overflow-hidden rounded-full border-2 border-white bg-white/85 px-2 py-1 shadow sm:gap-1.5 sm:px-3"
      >
        {holding ? (
          <motion.span
            className="absolute inset-0 bg-pink-300/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: SKIP_HOLD_MS / 1000, ease: "linear" }}
            style={{ transformOrigin: "left" }}
          />
        ) : null}
        {barGames(current, games).map(({ game: g, d }) => {
          const active = d === 0;
          return (
            <span
              key={g}
              className={`relative flex-col items-center ${
                d >= -1 && d <= 2 ? "flex" : d >= -2 && d <= 3 ? "hidden sm:flex" : "hidden lg:flex"
              }`}
            >
              <Glyph
                emoji={GAME_META[g].emoji}
                className={`transition-all ${active ? "text-2xl sm:text-3xl" : "text-sm opacity-40 sm:text-lg"}`}
              />
              {active ? (
                <span className="mt-0.5 flex gap-0.5">
                  {Array.from({ length: needed }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-1.5 rounded-full ${i < wins ? "bg-amber-400" : "bg-slate-200"}`}
                    />
                  ))}
                </span>
              ) : null}
            </span>
          );
        })}
      </motion.button>
    </div>
  );
}
