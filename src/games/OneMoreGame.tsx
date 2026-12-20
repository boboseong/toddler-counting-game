import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playDing, playPop, playSoft, playWhoosh, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import {
  NUM_COLORS,
  ONEMORE_ITEMS,
  countStepMs,
  counterPhrase,
  HINT_WAIT_MS,
  mashLimitFor,
  oneMoreChoices,
  oneMoreLevel,
  randomInt,
  randomPraise,
  randomSlowPhrase,
  shuffle,
  type CountItem,
  type OneMoreMove,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { Dots, GameFrame, SlowBanner, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { BoxFace, CoverBox } from "../art/onemore";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

type Op = "add" | "take";

interface Round {
  id: number;
  item: CountItem;
  move: OneMoreMove;
  /** 처음 수 */
  start: number;
  op: Op;
  /** 바뀐 다음의 수 (답) */
  answer: number;
  choices: number[];
  /** 처음 수를 보여 준 뒤 상자로 덮는 판 (같이 하는 판은 덮지 않는다) */
  cover: boolean;
  /** 처음에 같이 세고 시작하는 판 */
  countIn: boolean;
  plan: RoundPlan;
}

/**
 * show: 처음 수를 보여 주는 중 · change: 하나가 오거나 떠나는 중 · play: 숫자를 고르는 중 ·
 * busy: 같이 세는 중 · done: 맞혔다 · slow: 막 눌렀다
 */
type Phase = "show" | "change" | "play" | "busy" | "done" | "slow";

/** 상자 속으로 들어가거나 상자에서 나오는 물건 (상자로 덮은 판) */
interface Actor {
  key: number;
  dir: "in" | "out";
}

/** 셀 것이 많아질수록 작게, 5개씩 줄을 맞춰서 보여 준다 (몇 개일까와 같은 크기) */
function sizesFor(count: number) {
  if (count > 5) {
    return {
      wrap: "grid grid-cols-5 gap-x-3 gap-y-3 sm:gap-x-6 sm:gap-y-5",
      emoji: "text-[clamp(2rem,min(9vw,7vh),4.5rem)]",
      badge: "-right-2 -top-3 h-8 w-8 border-4 text-lg sm:h-10 sm:w-10 sm:text-xl",
    };
  }
  return {
    wrap: "flex flex-wrap gap-3 sm:gap-5",
    emoji: "text-[clamp(2.4rem,min(11vw,9vh),5.5rem)]",
    badge: "-right-2 -top-3 h-9 w-9 border-4 text-xl sm:h-11 sm:w-11 sm:text-2xl",
  };
}

/** 하나가 올 때 어디서 오는지 (나갈 때와 반대로): 날아서 위에서 · 달려서 · 깡충 뛰어서 · 굴러서 오른쪽에서 */
function enterFrom(move: OneMoreMove): TargetAndTransition {
  switch (move) {
    case "fly":
      return { y: -340, x: 40, opacity: 0, scale: 1, rotate: 0 };
    case "drive":
      return { x: 420, y: 0, opacity: 0, scale: 1, rotate: 0 };
    case "hop":
      return { x: 300, y: -90, opacity: 0, scale: 1, rotate: 0 };
    case "roll":
      return { x: 360, y: 0, opacity: 0, scale: 1, rotate: 360 };
  }
}

/** 하나가 떠날 때 */
function leaveTo(move: OneMoreMove): TargetAndTransition {
  switch (move) {
    case "fly":
      return { y: [0, -30, -420], x: [0, 10, 60], opacity: [1, 1, 0], transition: { duration: 1.2, ease: "easeIn" } };
    case "drive":
      return { x: [0, -12, 460], opacity: [1, 1, 0], transition: { duration: 1.0, ease: "easeIn" } };
    case "hop":
      return {
        x: [0, 70, 140, 220, 320],
        y: [0, -60, 0, -60, -10],
        opacity: [1, 1, 1, 1, 0],
        transition: { duration: 1.1, ease: "linear" },
      };
    case "roll":
      return { x: [0, 420], rotate: [0, 400], opacity: [1, 0], transition: { duration: 1.0, ease: "easeIn" } };
  }
}

/** 상자로 덮은 판: 상자 위에서 들어가거나 나오는 모습 */
function actorMotion(dir: "in" | "out", move: OneMoreMove): TargetAndTransition {
  if (dir === "in") {
    return { y: [-280, -60, 10], opacity: [0, 1, 1], scale: [1, 1, 0.35], transition: { duration: 0.95, times: [0, 0.65, 1] } };
  }
  return move === "fly"
    ? { y: [20, -80, -420], x: [0, 0, 60], opacity: [0, 1, 0], scale: [0.4, 1, 1], transition: { duration: 1.4, times: [0, 0.35, 1] } }
    : { y: [20, -80, -30], x: [0, 0, 420], opacity: [0, 1, 0], scale: [0.4, 1, 1], transition: { duration: 1.4, times: [0, 0.35, 1] } };
}

/**
 * 하나 더, 하나 빼기.
 * 물건 몇 개를 보여 주고 "사과 세 개!" (낮은 단계는 같이 세고 시작), 하나가 오면 "하나 더!", 하나가 떠나면 "하나 빼기!"
 * 하고 "이제 몇 개일까?" 묻는다. 왼쪽 팻말에는 처음 수가 적혀 있다가 바뀌는 순간 "?" 가 된다.
 * 높은 단계는 처음 수를 보여 준 뒤 상자로 덮어서, 세지 않고 "셋에서 하나 더" 를 떠올리게 한다.
 * 틀리면 그 숫자는 흐려지고 다시 눌리지 않으며, 상자를 열고 같이 센 다음 "사과 네 개! 이제 같은 색 숫자를 눌러 봐!".
 * 같이 하는 판(어려워한 다음 판): 상자 없이, 처음과 바뀐 뒤 모두 같이 세고, 정답만 빛나고 다른 숫자는 눌러도 반응하지 않는다.
 */
export default function OneMoreGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const prev = useRef<{ item?: CountItem; start?: number; ops: Op[] }>({ ops: [] });
  const idleTimer = useRef<number | null>(null);
  const levelRef = useRef(level);
  levelRef.current = level;
  const thingId = useRef(0);

  const newRound = (id: number): Round => {
    const lv = oneMoreLevel(levelRef.current);
    const p = planRef.current();
    let pickIt = ONEMORE_ITEMS[randomInt(0, ONEMORE_ITEMS.length - 1)];
    while (ONEMORE_ITEMS.length > 1 && pickIt.item === prev.current.item) {
      pickIt = ONEMORE_ITEMS[randomInt(0, ONEMORE_ITEMS.length - 1)];
    }
    // 하나 더 · 하나 빼기는 반반. 같은 것이 세 번 이어지지는 않는다
    const last2 = prev.current.ops.slice(-2);
    let op: Op = lv.ops === "add" ? "add" : Math.random() < 0.5 ? "add" : "take";
    if (lv.ops === "both" && last2.length === 2 && last2[0] === last2[1] && last2[0] === op) op = op === "add" ? "take" : "add";
    let start = randomInt(lv.min, lv.max);
    if (start === prev.current.start && lv.max > lv.min) start = start === lv.max ? lv.min : start + 1;
    if (op === "take" && start < 2) start = 2;
    prev.current = { item: pickIt.item, start, ops: [...prev.current.ops, op].slice(-4) };
    return {
      id,
      item: pickIt.item,
      move: pickIt.move,
      start,
      op,
      answer: op === "add" ? start + 1 : start - 1,
      choices: oneMoreChoices(start, op, lv),
      cover: lv.cover && !p.guided,
      countIn: lv.countIn || p.guided,
      plan: p,
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("show");
  /** 칸에 놓인 물건들 (하나씩 이름표) */
  const [things, setThings] = useState<number[]>([]);
  /** 하나 더로 들어온 물건 (오른쪽 · 위에서 들어온다) */
  const addedRef = useRef<number | null>(null);
  /** 팻말의 수 (null 이면 "?") */
  const [sign, setSign] = useState<number | null>(null);
  const [covered, setCovered] = useState(false);
  const coveredRef = useRef(false);
  const [boxBump, setBoxBump] = useState(0);
  const [actor, setActor] = useState<Actor | null>(null);
  const [bubble, setBubble] = useState("");
  const [hintIndex, setHintIndex] = useState(-1);
  const [countedUpTo, setCountedUpTo] = useState(0);
  const [wobble, setWobble] = useState<number | null>(null);
  /** 이번 판에 틀리게 누른 숫자 (흐려지고 다시 눌리지 않는다) */
  const [tried, setTried] = useState<number[]>([]);
  const triedRef = useRef<number[]>([]);
  const [praise, setPraise] = useState("");
  const [slowText, setSlowText] = useState("");
  const [chickMood, flashChick] = useMood(
    phase === "busy" || phase === "show" || phase === "change" || guard.locked ? "talk" : "idle",
  );

  const roundIdRef = useRef(round.id);
  roundIdRef.current = round.id;
  const phaseRef = useRef<Phase>("show");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const setCover = (v: boolean) => {
    coveredRef.current = v;
    setCovered(v);
  };
  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  /** 말하고, 끝날 즈음에 next (말 길이는 미리 잰 값) */
  const say = (line: string | Line, next?: () => void, pad = 250) => {
    speak(line, { interrupt: false });
    if (next) after(speakDuration(line) + pad, next);
  };

  /** 물건을 앞에서부터 하나씩 짚으며 센다 (번호가 붙는다) */
  const animateCount = (n: number, done: () => void) => {
    const step = countStepMs(n);
    setCountedUpTo(0);
    for (let i = 0; i < n; i++) {
      after(i * step, () => {
        setHintIndex(i);
        setCountedUpTo(i + 1);
        playPop(i + 1);
        speak(P.count(i + 1), { rate: 0.85, pitch: 1.2 });
      });
    }
    after(n * step + 350, () => {
      setHintIndex(-1);
      done();
    });
  };

  /** 숫자 버튼을 (다시) 보여 주고, 안내가 끝나면 누를 수 있다 */
  const reopen = (line: Line, shuffleChoices = false) => {
    if (shuffleChoices) setRound((r) => ({ ...r, choices: shuffle(r.choices) }));
    setPhase("play");
    setBubble(P.oneMoreAsk(round.item.counter));
    guard.lock(speakDuration(line));
    speak(line, { interrupt: false });
    scheduleIdleHint();
  };

  /** 상자를 열어 보여 준다 (덮여 있었으면 열리는 동안 기다린 뒤 next) */
  const uncover = (next: () => void) => {
    if (!coveredRef.current) {
      next();
      return;
    }
    setCover(false);
    playWhoosh();
    after(700, next);
  };

  const scheduleIdleHint = () => {
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      if (phaseRef.current !== "play") return;
      if (round.plan.guided) {
        // 같이 하는 판: 할 일을 다시 알려 준다 (단계에는 알리지 않는다)
        speak(P.sameColor);
        scheduleIdleHint();
        return;
      }
      // 한참 못 골라서 같이 세어 주면(답을 알려 주면) 어려워한 것 (App 이 한 번은 봐준다)
      report.idle();
      setPhase("busy");
      setBubble(P.countTogether);
      speak(P.countTogether);
      after(1100, () => uncover(() => animateCount(round.answer, () => reopen([P.itemCount(round.item, round.answer), P.sameColor], true))));
    }, HINT_WAIT_MS + round.answer * 500);
  };

  // 판 시작: 처음 수를 보여 주고 → (상자로 덮고) → 하나 더 / 하나 빼기 → "이제 몇 개일까?"
  useEffect(() => {
    const r = round;
    report.start(r.plan.guided, r.answer);
    const first = Array.from({ length: r.start }, () => ++thingId.current);
    addedRef.current = null;
    setThings(first);
    setSign(r.start);
    setCover(false);
    setActor(null);
    setPhase("show");
    const total = P.itemCount(r.item, r.start);
    setBubble(total);
    guard.lock(60_000); // 묻기 전에는 숫자 버튼이 없다 (reopen 이 다시 잠그고 풀어 준다)
    prefetchSpeech([
      total,
      r.op === "add" ? P.oneMoreAdd : P.oneMoreTake,
      P.oneMoreAsk(r.item.counter),
      P.right,
      P.oneMoreSum(r.start, r.op),
      ...(r.cover ? [P.oneMoreHide] : []),
    ]);

    const ask = () => {
      if (r.plan.guided) {
        // 같이 하는 판: 바뀐 뒤에도 같이 세고, 같은 색 숫자가 빛난다
        setPhase("busy");
        setBubble(P.countScene);
        say(P.countScene, () =>
          animateCount(r.answer, () => reopen([P.itemCount(r.item, r.answer), P.sameColor])),
        );
        return;
      }
      reopen([P.oneMoreAsk(r.item.counter)]);
    };

    const change = () => {
      setCountedUpTo(0);
      setPhase("change");
      setSign(null);
      const line = r.op === "add" ? P.oneMoreAdd : P.oneMoreTake;
      setBubble(line);
      speak(line, { interrupt: false });
      if (r.op === "add") {
        const id = ++thingId.current;
        if (coveredRef.current) {
          setActor({ key: id, dir: "in" });
          after(900, () => {
            setThings((t) => [...t, id]);
            setBoxBump((b) => b + 1);
            playPop(2);
          });
        } else {
          addedRef.current = id;
          setThings((t) => [...t, id]);
          after(650, () => playPop(2));
        }
      } else {
        playWhoosh();
        if (coveredRef.current) {
          setActor({ key: thingId.current + 1000, dir: "out" });
          setBoxBump((b) => b + 1);
        }
        setThings((t) => t.slice(0, -1));
      }
      after(1500, () => {
        setActor(null);
        ask();
      });
    };

    const hide = () => {
      if (!r.cover) {
        change();
        return;
      }
      setCover(true);
      setBubble(P.oneMoreHide);
      playWhoosh();
      say(P.oneMoreHide, change, 400);
    };

    if (r.countIn) {
      after(700, () => {
        setPhase("show");
        animateCount(r.start, () => say(total, hide, 400));
      });
    } else {
      after(700, () => say(total, hide, 500));
    }
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    triedRef.current = [];
    setTried([]);
    setHintIndex(-1);
    setCountedUpTo(0);
    setWobble(null);
    setRound((r) => newRound(r.id + 1));
  };

  const slowRound = () => {
    clearIdle();
    setPhase("slow");
    const s = randomSlowPhrase();
    setSlowText(s);
    playSoft();
    speak(s, { interrupt: false });
    after(3000, () => {
      guard.resetRound();
      reopen([P.lookAndPress], true);
    });
  };

  const handleChoice = (rid: number, n: number, el?: HTMLElement) => {
    if (rid !== roundIdRef.current) return;
    if (triedRef.current.includes(n)) return;
    // 같이 하는 판: 빛나는 숫자만 받는다
    if (round.plan.guided && n !== round.answer) return;
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    if (!guard.accept()) return;
    clearIdle();

    if (n === round.answer) {
      if (!round.plan.guided && guard.isMashing(mashLimitFor(round.answer))) {
        slowRound();
        return;
      }
      setPhase("done");
      setSign(round.answer);
      setCover(false);
      const p = randomPraise();
      setPraise(p);
      playDing();
      flashChick("cheer", 3200);
      fx.burstAt(el, "stars", { count: 14 });
      fx.haptic([10, 40, 10]);
      report.win();
      speak(P.right, { rate: 0.95, pitch: 1.25 });
      after(700, () => {
        speak([P.oneMoreSum(round.start, round.op), p], { interrupt: false });
        onWin();
      });
      after(4300, nextRound);
      return;
    }

    setPhase("busy");
    playSoft();
    flashChick("hmm", 1300);
    fx.haptic(30);
    setWobble(n);
    triedRef.current = [...triedRef.current, n];
    setTried(triedRef.current);
    report.wrong(n, round.answer);
    report.miss();
    setBubble(P.countTogether);
    speak(P.wrongCountTogether);
    after(600, () => setWobble(null));
    after(1400, () =>
      uncover(() =>
        animateCount(round.answer, () => reopen([P.itemCount(round.item, round.answer), P.sameColor], true)),
      ),
    );
  };

  const { item, choices, answer, move } = round;
  const guided = round.plan.guided;
  const sz = sizesFor(Math.max(round.start, answer));
  const showChoices = (phase === "play" && !guard.locked) || phase === "done";

  return (
    <GameFrame scene="orchard" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="하나 더, 하나 빼기" emoji="➕" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between overflow-y-auto px-4 pb-4 pt-2 no-scrollbar short:pb-2 short:pt-0">
        {/* 말 */}
        <div className="flex items-center gap-3">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble tail="left" className="text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg">
            {bubble || "\u00a0"}
          </SpeechBubble>
        </div>

        {/* 팻말 + 물건 칸 */}
        <div className="flex items-center justify-center gap-3 sm:gap-6 short:gap-3">
          <Sign n={sign} />
          <div className="relative">
            <motion.div
              key={round.id}
              initial={{ opacity: 0, y: 30, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`min-h-[clamp(100px,min(26vw,20vh),200px)] min-w-[clamp(180px,min(48vw,52vh),420px)] max-w-3xl items-center justify-center rounded-[2.5rem] border-4 border-white bg-white/80 px-6 py-4 shadow-xl short:min-h-0 short:rounded-3xl short:px-4 short:py-2 ${sz.wrap}`}
            >
              <AnimatePresence>
                {things.map((id, i) => {
                  const active = hintIndex === i;
                  const order = countedUpTo > 0 && i < countedUpTo ? i + 1 : 0;
                  const added = addedRef.current === id;
                  return (
                    <motion.div
                      key={id}
                      layout
                      initial={added ? enterFrom(move) : { scale: 0, opacity: 0 }}
                      animate={
                        active
                          ? { scale: [1, 1.3, 1.12], y: [0, -12, -6], x: 0, opacity: 1, rotate: 0 }
                          : order
                            ? { scale: 1.05, y: -4, x: 0, opacity: 1, rotate: 0 }
                            : { scale: 1, y: 0, x: 0, opacity: 1, rotate: 0 }
                      }
                      exit={covered ? { opacity: 0, transition: { duration: 0 } } : leaveTo(move)}
                      transition={
                        added
                          ? { type: "spring", stiffness: 140, damping: 14 }
                          : { duration: 0.4, delay: active || order ? 0 : Math.min(i, 9) * 0.12 }
                      }
                      className="relative isolate flex items-center justify-center"
                    >
                      <Glyph
                        emoji={item.emoji}
                        mood={active ? "surprised" : phase === "done" ? "happy" : "idle"}
                        className={`drop-shadow ${sz.emoji}`}
                      />
                      {order ? (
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
              </AnimatePresence>
            </motion.div>

            {/* 덮는 상자 */}
            <AnimatePresence>
              {covered ? (
                <motion.div
                  key="box"
                  className="pointer-events-none absolute -inset-3 z-20"
                  initial={{ y: -260, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -220, opacity: 0, transition: { duration: 0.45 } }}
                  transition={{ type: "spring", stiffness: 220, damping: 18 }}
                >
                  <motion.div
                    key={boxBump}
                    className="relative h-full w-full origin-bottom"
                    animate={boxBump ? { scaleY: [1, 0.9, 1.04, 1], scaleX: [1, 1.04, 0.98, 1] } : {}}
                    transition={{ duration: 0.45 }}
                  >
                    <CoverBox />
                    <div className="absolute left-1/2 top-[58%] h-[clamp(40px,24%,72px)] w-[clamp(40px,24%,72px)] -translate-x-1/2 -translate-y-1/2">
                      <BoxFace mood={phase === "change" ? "surprised" : "happy"} />
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* 상자로 들어가거나 상자에서 나오는 물건 */}
            {actor ? (
              <motion.div
                key={actor.key}
                className="pointer-events-none absolute left-1/2 top-0 z-30 -ml-[0.5em] leading-none"
                initial={{ opacity: 0 }}
                animate={actorMotion(actor.dir, move)}
              >
                <Glyph emoji={item.emoji} mood="happy" className={`drop-shadow ${sz.emoji}`} />
              </motion.div>
            ) : null}
          </div>
        </div>

        {/* 숫자 버튼 */}
        <div className="flex min-h-[clamp(96px,min(28vw,24vh),190px)] items-end justify-center gap-4 sm:gap-8 short:min-h-[92px]">
          <AnimatePresence>
            {showChoices
              ? choices.map((n) => {
                  const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
                  const isCorrectDone = phase === "done" && n === answer;
                  const glow = guided && n === answer && phase === "play";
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
                      className={`${off ? "pointer-events-none grayscale" : "pressable"} relative flex h-[clamp(96px,min(28vw,24vh),190px)] w-[clamp(84px,min(24vw,20vh),160px)] flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white text-white shadow-[0_10px_0_0_rgba(0,0,0,0.15)] short:h-[92px] short:w-[88px] short:gap-1 short:rounded-2xl`}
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
                        className="text-[clamp(3rem,min(14vw,12vh),7rem)] leading-none short:text-5xl"
                        style={{ textShadow: "0 4px 0 rgba(0,0,0,0.15)" }}
                      >
                        {n}
                      </span>
                      <Dots n={n} color="#fff" size={n > 5 ? 9 : 12} />
                    </motion.button>
                  );
                })
              : null}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {phase === "done" ? (
          <WinBanner
            emoji={item.emoji}
            n={answer}
            label={`${item.name} ${counterPhrase(answer, item.counter)}`}
            praise={praise}
          />
        ) : phase === "slow" ? (
          <SlowBanner text={slowText} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}

/** 처음 수를 적은 팻말. 바뀌는 순간 "?" 가 되고, 맞히면 답이 적힌다 */
function Sign({ n }: { n: number | null }) {
  const color = n ? NUM_COLORS[(n - 1) % NUM_COLORS.length] : "#94a3b8";
  return (
    <div className="flex flex-col items-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={n ?? "q"}
          initial={{ rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: -90, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="flex h-[clamp(84px,min(22vw,18vh),150px)] w-[clamp(68px,min(18vw,15vh),120px)] flex-col items-center justify-center gap-1 rounded-3xl border-4 border-white bg-white/90 shadow-lg short:h-[76px] short:w-[64px] short:rounded-2xl"
        >
          <span
            className="text-[clamp(2.6rem,min(12vw,10vh),5.5rem)] font-bold leading-none short:text-4xl"
            style={{ color, textShadow: "0 3px 0 rgba(0,0,0,0.12)" }}
          >
            {n ?? "?"}
          </span>
          {n ? <Dots n={n} size={n > 5 ? 6 : 8} /> : null}
        </motion.div>
      </AnimatePresence>
      <div className="h-4 w-2 rounded-b bg-amber-700 short:h-2" />
    </div>
  );
}
