import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playDing, playPop, playSoft, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import {
  ITEMS,
  NUM_COLORS,
  PORORO_COUNT,
  countStepMs,
  counterPhrase,
  HINT_WAIT_MS,
  howManyChoices,
  howManyLevel,
  mashLimitFor,
  pick,
  pororoFaces,
  randomIntExcept,
  randomPraise,
  randomSlowPhrase,
  shuffle,
  type CountItem,
} from "../lib/data";
import { rollPororo } from "../lib/pororoRoll";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { Dots, GameFrame, SlowBanner, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph, reactionOf } from "../art/Glyph";
import { REACTIONS } from "../art/reactions";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

interface Round {
  id: number;
  item: CountItem;
  count: number;
  choices: number[];
  /** 뽀로로 친구들을 셀 때 한 명씩의 그림 (없으면 모두 item 그림) */
  faces?: string[];
  plan: RoundPlan;
}

type Phase = "play" | "busy" | "done" | "slow";

/** 셀 것이 많아질수록 작게, 5개씩 줄을 맞춰서 보여 준다 (Tailwind 가 읽도록 클래스는 통째로 적는다) */
function sizesFor(count: number) {
  if (count > 10) {
    return {
      wrap: "grid grid-cols-5 gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-4",
      emoji: "text-[clamp(1.6rem,min(7.5vw,5.5vh),3.4rem)]",
      badge: "-right-2 -top-2 h-6 w-6 border-2 text-sm sm:h-8 sm:w-8 sm:text-lg",
      delay: 0.07,
    };
  }
  if (count > 5) {
    return {
      wrap: "grid grid-cols-5 gap-x-3 gap-y-3 sm:gap-x-6 sm:gap-y-5",
      emoji: "text-[clamp(2rem,min(9vw,7vh),4.5rem)]",
      badge: "-right-2 -top-3 h-8 w-8 border-4 text-lg sm:h-10 sm:w-10 sm:text-xl",
      delay: 0.12,
    };
  }
  return {
    wrap: "flex flex-wrap gap-3 sm:gap-5",
    emoji: "text-[clamp(2.4rem,min(11vw,9vh),5.5rem)]",
    badge: "-right-2 -top-3 h-9 w-9 border-4 text-xl sm:h-11 sm:w-11 sm:text-2xl",
    delay: 0.2,
  };
}

/**
 * 몇 개일까?
 * 같이 하는 판(어려워한 다음 판): 병아리가 먼저 "사과 세 개! 같이 세어 보자!" 하고, 아이가 반짝이는 것을 하나씩 눌러 센다
 * (누른 순서대로 번호가 붙는다). 다 세면 "사과 세 개! 이제 같은 색 숫자를 눌러 봐!" 하고 숫자가 나오는데, 정답만 빛나고
 * 다른 숫자는 눌러도 반응하지 않는다. 틀리는 장면 없이 끝나고, 단계 기록에는 넣지 않는다.
 * 틀리게 누른 숫자는 흐려지고 그 판이 끝날 때까지 다시 눌리지 않는다 (같은 숫자를 또 누르며 헤매지 않게).
 */
export default function HowManyGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const prev = useRef<{ item?: CountItem; count?: number }>({});
  const idleTimer = useRef<number | null>(null);
  const levelRef = useRef(level);
  levelRef.current = level;

  const newRound = (id: number): Round => {
    const lv = howManyLevel(levelRef.current);
    // 가끔 뽀로로 친구들을 센다 ("뽀로로 친구 몇 명일까?", 한 명씩 다른 친구)
    const pororo = rollPororo();
    const item = pororo ? PORORO_COUNT : pick(ITEMS, prev.current.item);
    const count = randomIntExcept(lv.min, lv.max, prev.current.count);
    prev.current = { item, count };
    return {
      id,
      item,
      count,
      choices: howManyChoices(count, lv),
      faces: pororo ? pororoFaces(count) : undefined,
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("play");
  const [hintIndex, setHintIndex] = useState(-1);
  const [wobble, setWobble] = useState<number | null>(null);
  /** 이번 판에 틀리게 누른 숫자 (흐려지고 다시 눌리지 않는다) */
  const [tried, setTried] = useState<number[]>([]);
  const triedRef = useRef<number[]>([]);
  const [praise, setPraise] = useState("");
  const [slowText, setSlowText] = useState("");
  const [countedUpTo, setCountedUpTo] = useState(0);
  /** 같이 하는 판에서 아이가 눌러 센 것 (누른 순서) */
  const [tapped, setTapped] = useState<number[]>([]);
  const tappedRef = useRef<number[]>([]);
  /** 같이 하는 판에서 한참 가만히 있으면 아직 안 센 것들이 꿈틀한다 */
  const [nudge, setNudge] = useState(0);
  // 병아리 표정: 안내·같이 세는 중에는 말하는 입, 정답이면 폴짝, 틀리면 갸우뚱
  const [chickMood, flashChick] = useMood(phase === "busy" || guard.locked ? "talk" : "idle");

  const roundIdRef = useRef(round.id);
  roundIdRef.current = round.id;
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const scheduleIdleHint = () => {
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      if (phaseRef.current !== "play") return;
      if (round.plan.guided) {
        // 같이 하는 판: 대신 세어 주지 않고 할 일을 다시 알려 준다 (단계에는 알리지 않는다)
        if (tappedRef.current.length < round.count) {
          setNudge((v) => v + 1);
          speak(P.countScene);
        } else {
          speak(P.sameColor);
        }
        scheduleIdleHint();
        return;
      }
      // 한참 못 골라서 같이 세어 주면(답을 알려 주면) 어려워한 것 (App 이 한 번은 봐준다)
      report.idle();
      speak(P.countTogether);
      setPhase("busy");
      after(1100, () => animateCount(() => reopen([P.howManyAgain(round.item.counter)])));
    }, HINT_WAIT_MS + round.count * 600); // 많을수록 세는 시간을 더 준다
  };

  useEffect(() => {
    report.start(round.plan.guided, round.count);
    // "풍선 몇 개일까?" 를 말하는 동안에는 숫자 버튼이 없고, 말이 끝나면 아래에 나타난다
    // 같이 하는 판은 수를 먼저 말해 주고 같이 센다: "풍선 세 개! 같이 세어 보자!"
    const total = P.itemCount(round.item, round.count);
    const intro = round.plan.guided ? [total, P.countScene] : P.howManyIntro(round.item);
    prefetchSpeech(round.plan.guided ? [total, P.countScene, P.sameColor, P.right] : [intro as string, P.right, total]);
    guard.lock(400 + speakDuration(intro));
    after(400, () => speak(intro, { interrupt: false }));
    scheduleIdleHint();
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 아이템을 하나씩 짚으며 세는 애니메이션 */
  const animateCount = (done: () => void) => {
    const { count } = round;
    const step = countStepMs(count);
    setCountedUpTo(0);
    for (let i = 0; i < count; i++) {
      after(i * step, () => {
        setHintIndex(i);
        setCountedUpTo(i + 1);
        playPop(i + 1);
        speak(P.count(i + 1), { rate: 0.85, pitch: 1.2 });
      });
    }
    after(count * step + 350, () => {
      setHintIndex(-1);
      done();
    });
  };

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    tappedRef.current = [];
    setTapped([]);
    triedRef.current = [];
    setTried([]);
    setHintIndex(-1);
    setCountedUpTo(0);
    setWobble(null);
    setPhase("play");
    setRound((r) => newRound(r.id + 1));
  };

  /** 보기를 다시 섞고, 안내가 끝나면 다시 보여 준다 */
  const reopen = (hint: Line) => {
    setRound((r) => ({ ...r, choices: shuffle(r.choices) }));
    guard.lock(speakDuration(hint));
    speak(hint, { interrupt: false });
    setPhase("play");
    scheduleIdleHint();
  };

  const slowRound = () => {
    clearIdle();
    setPhase("slow");
    const s = randomSlowPhrase();
    setSlowText(s);
    playSoft();
    speak(s, { interrupt: false }); // 마지막 숫자를 끊지 않고 이어서
    after(3000, () => {
      guard.resetRound();
      setCountedUpTo(0);
      reopen([P.lookAndPress]);
    });
  };

  /** 같이 하는 판: 아이가 하나씩 눌러 센다 (누른 순서대로 번호와 그 숫자의 색이 붙는다) */
  const tapItem = (rid: number, i: number, el: HTMLElement) => {
    if (rid !== roundIdRef.current || !round.plan.guided) return;
    if (phaseRef.current !== "play") return;
    const done = tappedRef.current;
    if (done.includes(i) || done.length >= round.count) return;
    if (!guard.accept()) return;
    const next = [...done, i];
    tappedRef.current = next;
    setTapped(next);
    const n = next.length;
    playPop(n);
    fx.burstAt(el, "pop", { count: 5 + n, color: NUM_COLORS[(n - 1) % NUM_COLORS.length] });
    fx.haptic(12);
    speak(P.count(n), { rate: 0.85, pitch: 1.2 });
    if (n < round.count) {
      scheduleIdleHint();
      return;
    }
    // 다 셌다: "풍선 세 개! 이제 같은 색 숫자를 눌러 봐!" 하고 숫자를 보여 준다 (정답이 빛난다)
    clearIdle();
    setPhase("busy");
    after(500, () => reopen([P.itemCount(round.item, round.count), P.sameColor]));
  };

  const handleChoice = (rid: number, n: number, el?: HTMLElement) => {
    if (rid !== roundIdRef.current) return;
    // 한 번 틀리게 누른 숫자는 다시 눌리지 않는다 (소리도 없이 그냥 넘어간다)
    if (triedRef.current.includes(n)) return;
    // 같이 하는 판: 다 센 다음 빛나는 숫자만 받는다 (다른 숫자는 눌러도 아무 일 없다)
    if (round.plan.guided && (n !== round.count || tappedRef.current.length < round.count)) return;
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    if (!guard.accept()) return;
    clearIdle();

    if (n === round.count) {
      if (!round.plan.guided && guard.isMashing(mashLimitFor(round.count))) {
        slowRound();
        return;
      }
      // 정답: 같이 세는 과정 없이 바로 축하 팝업
      setPhase("done");
      const p = randomPraise();
      setPraise(p);
      playDing();
      flashChick("cheer", 3200);
      fx.burstAt(el, "stars", { count: 14 });
      fx.haptic([10, 40, 10]);
      report.win();
      speak(P.right, { rate: 0.95, pitch: 1.25 });
      after(700, () => {
        speak([P.itemCount(round.item, round.count), p], { interrupt: false });
        onWin();
      });
      after(3800, nextRound);
    } else {
      setPhase("busy");
      playSoft();
      flashChick("hmm", 1300);
      fx.haptic(30);
      setWobble(n);
      triedRef.current = [...triedRef.current, n];
      setTried(triedRef.current);
      report.wrong(n);
      // 다른 놀이처럼 한 판에 여러 번 틀려도 단계에는 한 번만 어려워한 것으로 친다
      report.miss();
      speak(P.wrongCountTogether);
      after(600, () => setWobble(null));
      after(1400, () =>
        animateCount(() => {
          reopen([P.itemCount(round.item, round.count), P.sameColor]);
        }),
      );
    }
  };

  const { item, count, choices } = round;
  const guided = round.plan.guided;
  const sz = sizesFor(count);
  const showCountBadges = countedUpTo > 0;
  // 같이 하는 판에서 아직 세는 중 (숫자 버튼은 다 센 다음에 나온다)
  const counting = guided && tapped.length < count;
  // 숫자 버튼은 안내가 끝난 뒤(play), 그리고 정답 축하 중(done)에만 보인다
  const showChoices = ((phase === "play" && !guard.locked) || phase === "done") && !counting;

  return (
    <GameFrame scene="picnic" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="몇 개일까?" emoji="🔢" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between overflow-y-auto px-4 pb-4 pt-2 no-scrollbar short:pb-2 short:pt-0">
        {/* 질문 */}
        <div className="flex items-center gap-3">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble tail="left" className="text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg">
            {item.name} 몇 {item.counter}일까?
          </SpeechBubble>
        </div>

        {/* 아이템 패널 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={round.id}
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            className={`min-h-[clamp(100px,min(26vw,20vh),200px)] max-w-3xl items-center justify-center rounded-[2.5rem] border-4 border-white bg-white/80 px-6 py-4 shadow-xl short:min-h-0 short:rounded-3xl short:px-4 short:py-2 ${sz.wrap}`}
          >
            {Array.from({ length: count }).map((_, i) => {
              const active = hintIndex === i;
              // 붙는 번호: 같이 하는 판은 아이가 누른 순서, 아니면 같이 셀 때 앞에서부터
              const order = guided ? tapped.indexOf(i) + 1 : showCountBadges && i < countedUpTo ? i + 1 : 0;
              const counted = order > 0;
              // 같이 하는 판에서 아직 안 센 것: 반짝이고, 누르면 센다
              const waiting = counting && !counted && phase === "play" && !guard.locked;
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    active
                      ? { scale: [1, 1.3, 1.12], y: [0, -12, -6], opacity: 1 }
                      : counted
                        ? { scale: 1.05, y: -4, opacity: 1, rotate: 0 }
                        : waiting
                          ? { scale: 1, y: 0, opacity: 1, rotate: nudge % 2 ? [0, -12, 12, -6, 0] : [0, 12, -12, 6, 0] }
                          : { scale: 1, y: 0, opacity: 1 }
                  }
                  transition={{ duration: waiting ? 0.7 : 0.4, delay: active || counted ? 0 : i * sz.delay }}
                  onPointerDown={guided ? (e) => tapItem(round.id, i, e.currentTarget) : undefined}
                  className={`relative isolate flex items-center justify-center ${guided ? "cursor-pointer" : ""}`}
                >
                  {waiting ? (
                    <motion.span
                      className="absolute -inset-2 rounded-full bg-yellow-200"
                      style={{ zIndex: -1 }}
                      animate={{ scale: [0.9, 1.08, 0.9], opacity: [0.9, 0.45, 0.9] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  ) : null}
                  <motion.span
                    className="inline-block leading-none"
                    animate={active ? REACTIONS[reactionOf(item.emoji)] : {}}
                    transition={{ duration: 0.5 }}
                  >
                    <Glyph
                      emoji={round.faces?.[i] ?? item.emoji}
                      mood={active ? "surprised" : counted || phase === "done" ? "happy" : "idle"}
                      className={`drop-shadow ${sz.emoji}`}
                    />
                  </motion.span>
                  {counted ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`absolute flex items-center justify-center rounded-full border-white text-white shadow ${sz.badge}`}
                      style={{ background: NUM_COLORS[(order - 1) % NUM_COLORS.length] }}
                    >
                      {order}
                    </motion.span>
                  ) : null}
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* 선택지 */}
        <div className="flex min-h-[clamp(96px,min(28vw,24vh),190px)] items-end justify-center gap-4 sm:gap-8 short:min-h-[92px]">
          <AnimatePresence>
            {showChoices ? choices.map((n) => {
              const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
              const isCorrectDone = phase === "done" && n === count;
              // 같이 하는 판: 다 센 수와 같은 색의 정답이 빛난다
              const glow = guided && n === count && phase === "play";
              // 틀리게 누른 숫자: 흔들린 다음 흐려지고, 다시 눌리지 않는다
              const off = tried.includes(n) && wobble !== n;
              return (
                <motion.button
                  key={n}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={
                    wobble === n
                      ? { x: [0, -14, 14, -10, 10, 0], scale: 1, opacity: 1 }
                      : isCorrectDone
                        ? { scale: [1, 1.25, 1.15], opacity: 1, y: -10 }
                        : off
                          ? { scale: 0.85, opacity: 0.35, x: 0, y: 0 }
                          : { scale: 1, opacity: 1, x: 0, y: 0 }
                  }
                  exit={{ scale: 0, opacity: 0, rotate: 20 }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  whileTap={off ? undefined : { scale: 0.9 }}
                  onPointerDown={(e) => handleChoice(round.id, n, e.currentTarget)}
                  aria-label={`${n}`}
                  aria-disabled={off || undefined}
                  className={`${off ? "pointer-events-none grayscale" : "pressable"} relative flex h-[clamp(96px,min(28vw,24vh),190px)] w-[clamp(84px,min(24vw,20vh),160px)] flex-col items-center justify-center rounded-[2rem] border-4 border-white text-white shadow-[0_10px_0_0_rgba(0,0,0,0.15)] short:h-[92px] short:w-[88px] short:gap-1 short:rounded-2xl ${
                    n > 10 ? "gap-1" : "gap-2"
                  }`}
                  style={{ background: color }}
                >
                  {glow ? (
                    <motion.span
                      className="pointer-events-none absolute -inset-3 rounded-[2.6rem] border-[6px] border-yellow-300 short:rounded-3xl"
                      animate={{ scale: [1, 1.08, 1], opacity: [1, 0.55, 1] }}
                      transition={{ duration: 1.1, repeat: Infinity }}
                    />
                  ) : null}
                  <span
                    className={`leading-none ${
                      n > 10
                        ? "text-[clamp(2.5rem,min(11vw,9vh),5.5rem)] short:text-4xl"
                        : "text-[clamp(3rem,min(14vw,12vh),7rem)] short:text-5xl"
                    }`}
                    style={{ textShadow: "0 4px 0 rgba(0,0,0,0.15)" }}
                  >
                    {n}
                  </span>
                  <Dots n={n} color="#fff" size={n > 10 ? 7 : n > 5 ? 9 : 12} />
                </motion.button>
              );
            }) : null}
          </AnimatePresence>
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
