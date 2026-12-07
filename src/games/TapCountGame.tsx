import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { playPop, playSoft, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  ITEMS,
  NUM_COLORS,
  PORORO_COUNT,
  counterPhrase,
  mashLimitFor,
  pick,
  pororoFaces,
  randomIntExcept,
  randomPraise,
  randomSlowPhrase,
  tapRange,
  type CountItem,
} from "../lib/data";
import { rollPororo } from "../lib/pororoRoll";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { BigNumeral, GameFrame, ListenChip, SlowBanner, TopBar, WinBanner } from "../components/ui";
import type { GameProps } from "../types";
import { Glyph, reactionOf } from "../art/Glyph";
import { REACTIONS } from "../art/reactions";
import { fx } from "../fx/bus";

interface Round {
  id: number;
  item: CountItem;
  count: number;
  /** 뽀로로 친구들을 셀 때 한 명씩의 그림 (없으면 모두 item 그림) */
  faces?: string[];
}

type Phase = "play" | "done" | "slow";

/** 이미 센 것을 이만큼 반복해서 누르면 "아직 어려워한다"고 본다 (난이도 신호) */
const REPEATS_FOR_MISS = 3;

/** 셀 것이 많아질수록 작게, 5개씩 줄을 맞춰서 보여 준다 (Tailwind 가 읽도록 클래스는 통째로 적는다) */
function sizesFor(count: number) {
  if (count > 10) {
    return {
      wrap: "grid grid-cols-5 gap-2 sm:gap-3",
      item: "h-[clamp(50px,min(15vw,11vh),100px)] w-[clamp(50px,min(15vw,11vh),100px)] rounded-2xl border-2",
      emoji: "text-[clamp(1.6rem,min(7.5vw,5.5vh),3.4rem)]",
      badge: "-right-1.5 -top-1.5 h-7 w-7 border-2 text-base sm:h-8 sm:w-8 sm:text-lg",
      dot: "h-7 w-7 border-2 text-sm sm:h-8 sm:w-8 sm:text-base",
      delay: 0.07,
    };
  }
  if (count > 5) {
    return {
      wrap: "grid grid-cols-5 gap-2 sm:gap-4",
      item: "h-[clamp(58px,min(16vw,13vh),120px)] w-[clamp(58px,min(16vw,13vh),120px)] rounded-3xl border-4",
      emoji: "text-[clamp(1.9rem,min(8.5vw,6.5vh),4.2rem)]",
      badge: "-right-2 -top-2 h-9 w-9 border-4 text-xl sm:h-10 sm:w-10 sm:text-2xl",
      dot: "h-8 w-8 border-4 text-base sm:h-10 sm:w-10 sm:text-xl",
      delay: 0.14,
    };
  }
  return {
    wrap: "flex flex-wrap gap-4 sm:gap-6",
    item: "h-[clamp(72px,min(22vw,18vh),160px)] w-[clamp(72px,min(22vw,18vh),160px)] rounded-[2rem] border-4",
    emoji: "text-[clamp(2.4rem,min(12vw,9vh),6rem)]",
    badge: "-right-3 -top-3 h-12 w-12 border-4 text-3xl sm:h-14 sm:w-14 sm:text-4xl",
    dot: "h-10 w-10 border-4 text-xl sm:h-12 sm:w-12 sm:text-2xl",
    delay: 0.25,
  };
}

export default function TapCountGame({ countMax, stars, tapGap, onHome, onWin, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const prev = useRef<{ item?: CountItem; count?: number }>({});
  const maxRef = useRef(countMax);
  maxRef.current = countMax;

  const newRound = (id: number): Round => {
    // 가끔 뽀로로 친구들을 센다 ("뽀로로 친구 몇 명?", 한 명씩 다른 친구)
    const pororo = rollPororo();
    const item = pororo ? PORORO_COUNT : pick(ITEMS, prev.current.item);
    const { min, max } = tapRange(maxRef.current);
    const count = randomIntExcept(min, max, prev.current.count);
    prev.current = { item, count };
    return { id, item, count, faces: pororo ? pororoFaces(count) : undefined };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [tapped, setTapped] = useState<number[]>([]);
  const [phase, setPhaseState] = useState<Phase>("play");
  const [praise, setPraise] = useState("");
  const [slowText, setSlowText] = useState("");

  // 동시 터치·퇴장 중인 버튼에도 안전하도록 핸들러는 ref 로 판단한다
  const roundIdRef = useRef(round.id);
  roundIdRef.current = round.id;
  const tappedRef = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("play");
  const repeats = useRef(0);
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  // 라운드 시작: 수를 먼저 말해 주고 같이 센다 ("사과 세 개! 같이 세어 보자!"). 안내가 끝날 때까지 잠금.
  // 개수를 먼저 듣고 바로 세면 마지막에 센 수가 "모두 몇 개" 라는 것을 더 잘 알게 된다 (Mix 외 2012)
  useEffect(() => {
    const intro = [P.itemCount(round.item, round.count), P.countScene];
    prefetchSpeech(intro);
    guard.lock(400 + speakDuration(intro));
    after(400, () => speak(intro, { interrupt: false }));
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetRound = () => {
    tappedRef.current = [];
    repeats.current = 0;
    guard.resetRound();
    setTapped([]);
    setPhase("play");
  };

  /** 막 눌러서 끝낸 라운드: 별 없이 같은 라운드를 다시 */
  const slowRound = () => {
    setPhase("slow");
    const s = randomSlowPhrase();
    setSlowText(s);
    playSoft();
    speak(s, { interrupt: false }); // 마지막 숫자를 끊지 않고 이어서
    after(3000, () => {
      resetRound();
      const again = P.tapAgain;
      guard.lock(speakDuration(again));
      speak(again);
    });
  };

  const win = () => {
    setPhase("done");
    const p = randomPraise();
    setPraise(p);
    const ok = repeats.current < REPEATS_FOR_MISS;
    after(700, () => {
      speak([P.itemCount(round.item, round.count), p], { interrupt: false });
      onWin();
      onResult(ok);
    });
    after(3800, () => {
      clearAll();
      resetRound();
      setRound((r) => newRound(r.id + 1));
    });
  };

  const handleTap = (rid: number, i: number, e: PointerEvent<HTMLButtonElement>) => {
    if (rid !== roundIdRef.current) return; // 사라지는 중인 이전 라운드 버튼
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    if (tappedRef.current.includes(i)) {
      repeats.current += 1;
      guard.noteIgnored();
      playTap();
      return;
    }
    if (!guard.accept()) return; // 잠금 중이거나 너무 빠름

    const next = [...tappedRef.current, i];
    tappedRef.current = next;
    setTapped(next);
    const n = next.length;
    playPop(n);
    // 셀수록 반짝이가 조금씩 많아진다
    fx.burstAt(e.currentTarget, "pop", { count: 5 + n, color: NUM_COLORS[(n - 1) % NUM_COLORS.length] });
    fx.haptic(12);
    speak(P.count(n), { rate: 0.85, pitch: 1.2 });

    if (n === round.count) {
      if (guard.isMashing(mashLimitFor(round.count))) slowRound();
      else win();
    }
  };

  const { item, count } = round;
  const current = tapped.length;
  const locked = guard.locked;
  const sz = sizesFor(count);

  return (
    <GameFrame scene="orchard">
      <TopBar onHome={onHome} stars={stars} title="톡톡 세기" emoji="👆" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between overflow-y-auto px-4 pb-4 pt-2 no-scrollbar short:pb-2 short:pt-0">
        {/* 상단: 현재 숫자 */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3 rounded-full bg-white/80 px-5 py-2 text-xl text-slate-600 shadow sm:text-2xl short:py-1 short:text-base">
            <Glyph emoji={item.emoji} className="text-2xl" />
            <span>{item.name} 톡톡 세어 봐요</span>
          </div>
          <div className="mt-2 flex h-[clamp(4.5rem,16vh,9rem)] items-center justify-center">
            <AnimatePresence mode="popLayout">
              {locked && phase === "play" ? (
                <motion.div key="listen" exit={{ opacity: 0, scale: 0.7 }}>
                  <ListenChip />
                </motion.div>
              ) : current > 0 ? (
                <motion.div
                  key={current}
                  initial={{ scale: 0.3, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.6, opacity: 0, y: -20 }}
                  transition={{ type: "spring", stiffness: 400, damping: 16 }}
                >
                  <BigNumeral n={current} className="text-[clamp(4rem,14vh,8rem)]" />
                </motion.div>
              ) : (
                <motion.div
                  key="q"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-[clamp(3.5rem,12vh,6rem)] text-slate-300"
                >
                  ?
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 가운데: 아이템 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={round.id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7, pointerEvents: "none" }}
            transition={{ duration: 0.3 }}
            className={`max-w-3xl items-center justify-center ${sz.wrap}`}
          >
            {Array.from({ length: count }).map((_, i) => {
              const idx = tapped.indexOf(i);
              const counted = idx >= 0;
              const color = counted ? NUM_COLORS[idx % NUM_COLORS.length] : undefined;
              return (
                <motion.button
                  key={i}
                  onPointerDown={(e) => handleTap(round.id, i, e)}
                  whileTap={{ scale: 0.85 }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    counted
                      ? { scale: [1, 1.12, 1], opacity: 1 }
                      : { scale: 1, opacity: locked ? 0.6 : 1 }
                  }
                  transition={
                    counted
                      ? { duration: 0.6 }
                      : { type: "spring", stiffness: 300, damping: 18, delay: i * sz.delay }
                  }
                  className={`relative flex items-center justify-center border-white bg-white shadow-[0_8px_0_0_rgba(0,0,0,0.1)] ${sz.item} ${
                    counted || locked ? "" : "bob"
                  }`}
                  style={{
                    ...(counted ? { background: `${color}33`, borderColor: color } : {}),
                    animationDelay: `${i * 0.2}s`,
                  }}
                  aria-label={`${item.name} ${i + 1}`}
                >
                  <motion.span
                    className="inline-block leading-none"
                    animate={counted ? REACTIONS[reactionOf(item.emoji)] : {}}
                    transition={{ duration: 0.6 }}
                  >
                    <Glyph emoji={round.faces?.[i] ?? item.emoji} mood={counted ? "happy" : "idle"} className={sz.emoji} />
                  </motion.span>
                  {counted ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 15 }}
                      className={`absolute flex items-center justify-center rounded-full border-white text-white shadow-lg ${sz.badge}`}
                      style={{ background: color }}
                    >
                      {idx + 1}
                    </motion.span>
                  ) : null}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* 하단: 진행 칸 (10개 넘으면 줄을 바꾼다) */}
        <div className="flex max-w-3xl flex-wrap items-center justify-center gap-2 sm:gap-3">
          {Array.from({ length: count }).map((_, i) => (
            <motion.div
              key={i}
              animate={i < current ? { scale: [1, 1.4, 1] } : {}}
              className={`flex items-center justify-center rounded-full border-white shadow ${sz.dot}`}
              style={{
                background: i < current ? NUM_COLORS[i % NUM_COLORS.length] : "rgba(255,255,255,0.6)",
              }}
            >
              {i < current ? (
                <span className="text-white">{i + 1}</span>
              ) : null}
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {phase === "done" ? (
          <WinBanner
            emoji={item.emoji}
            n={count}
            label={`${item.name} ${counterPhrase(count, item.counter)}`}
            praise={praise}
          />
        ) : phase === "slow" ? (
          <SlowBanner text={slowText} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
