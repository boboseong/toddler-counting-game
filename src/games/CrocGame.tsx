import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { saidBy } from "../lib/voices";
import { playChomp, playDing, playSad, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  CROC_SNACKS,
  HINT_WAIT_MS,
  counterPhrase,
  crocLevel,
  crocPairs,
  pick,
  randomShortPraise,
  shuffle,
  type CountItem,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { CROC_MOUTH, CrocArt, type CrocMood } from "../art/croc";
import { centerOf, fx } from "../fx/bus";

/*
 * 배고픈 악어.
 * 접시 두 개에 간식이 놓여 있고, 배고픈 악어가 입을 쩍 벌리고 기다린다.
 * 더 많은 쪽 접시를 톡 누르면 악어가 그쪽으로 다가가 하나씩 냠냠 다 먹고 "냠냠! 맛있다!" 한다.
 * 적은 쪽을 누르면 악어가 시무룩해지며 "에이, 배고파~" 하고, 다시 고를 수 있다.
 * 숫자는 보여 주지 않는다 (세지 않고 눈으로 어림해서 많고 적음을 견주는 놀이).
 * 같이 하는 판(어려워한 다음 판)에서는 처음부터 많은 쪽 접시가 빛나고, 적은 쪽은 눌러도 반응하지 않는다.
 */

/** 접시 안에서 간식 하나의 자리 (접시 안쪽 네모에 대한 %) */
interface Spot {
  x: number;
  y: number;
}

interface Round {
  id: number;
  item: CountItem;
  /** 접시마다 놓인 개수 */
  counts: [number, number];
  /** 더 많은 접시 (0: 왼쪽, 1: 오른쪽) */
  big: 0 | 1;
  /** 간식 하나의 크기 (접시 안쪽 폭에 대한 %) */
  size: number;
  spots: [Spot[], Spot[]];
  plan: RoundPlan;
}

type Phase = "play" | "eat";

/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_HINTS = 2;
/** 다 먹고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 악어가 접시 쪽으로 다가가는 정도 (악어 → 접시 거리에 대한 비율) */
const REACH = 0.42;
/** 다가가는 데 걸리는 시간 */
const MOVE_MS = 450;

/** 줄 맞춰 놓을 때 한 줄의 칸 수: 많은 쪽이 거의 네모로 담기게 (1~4개 → 2칸, 5~9개 → 3칸, 10개 → 4칸) */
function colsFor(n: number): number {
  return Math.max(2, Math.ceil(Math.sqrt(n)));
}

/** 줄 맞춰 놓기: 칸 cols 인 네모에 앞에서부터 채우고, 위아래와 마지막 줄은 가운데로 */
function neatSpots(n: number, cols: number): Spot[] {
  const rows = Math.ceil(n / cols);
  const cell = 100 / cols;
  const top = ((cols - rows) / 2) * cell;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols);
    const inRow = r === rows - 1 ? n - r * cols : cols;
    const left = ((cols - inRow) / 2) * cell;
    return { x: left + ((i % cols) + 0.5) * cell, y: top + (r + 0.5) * cell };
  });
}

/** 흩어 놓기: 칸들 중 아무 데나 골라서, 칸 안에서 조금씩 비껴 놓는다 (겹치지 않게) */
function scatterSpots(n: number, k: number): Spot[] {
  const cell = 100 / k;
  const cells = shuffle(Array.from({ length: k * k }, (_, i) => i)).slice(0, n);
  return cells.map((c) => ({
    x: ((c % k) + 0.5 + (Math.random() - 0.5) * 0.3) * cell,
    y: (Math.floor(c / k) + 0.5 + (Math.random() - 0.5) * 0.3) * cell,
  }));
}

export default function CrocGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const prev = useRef<{ pair?: string; item?: CountItem; sides: number[] }>({ sides: [] });
  const levelRef = useRef(level);
  levelRef.current = level;
  const planRef = useRef(plan);
  planRef.current = plan;

  const newRound = (id: number): Round => {
    const lv = crocLevel(levelRef.current);
    const last = prev.current;
    const pairs = crocPairs(lv);
    const fresh = pairs.filter((p) => p.join() !== last.pair);
    const [small, large] = pick(fresh.length > 0 ? fresh : pairs);
    // 많은 쪽이 같은 자리에 세 번 이어서 오지 않게
    const two = last.sides.slice(-2);
    const big: 0 | 1 = two.length === 2 && two[0] === two[1] ? (two[0] === 0 ? 1 : 0) : Math.random() < 0.5 ? 0 : 1;
    const counts: [number, number] = big === 0 ? [large, small] : [small, large];
    const cols = colsFor(large);
    const k = cols;
    const spotsOf = (n: number) => (lv.scatter ? scatterSpots(n, k) : neatSpots(n, cols));
    const item = pick(CROC_SNACKS, last.item);
    prev.current = { pair: `${small},${large}`, item, sides: [...last.sides.slice(-2), big] };
    return {
      id,
      item,
      counts,
      big,
      size: (100 / k) * 0.92,
      spots: [spotsOf(counts[0]), spotsOf(counts[1])],
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("play");
  const [mood, setMood] = useState<CrocMood>("hungry");
  /** 입을 벌린 정도 (0: 꼭 다묾 ~ 1: 쩍) */
  const [open, setOpen] = useState(1);
  /** 악어가 보는 쪽 (1: 오른쪽, -1: 왼쪽). 기다리는 동안 두 접시를 번갈아 본다 */
  const [facing, setFacing] = useState<1 | -1>(1);
  /** 악어가 접시 쪽으로 다가간 만큼 (px) */
  const [shift, setShift] = useState({ x: 0, y: 0 });
  /** 많은 쪽에서 먹은 개수 (앞에서부터 사라진다) */
  const [eaten, setEaten] = useState(0);
  /** 적은 쪽을 눌렀을 때 그 접시가 도리도리 */
  const [wrong, setWrong] = useState<{ p: number; key: number } | null>(null);
  /** 두 번 틀렸거나 한참 가만히 있어서 많은 쪽 접시가 빛난다 */
  const [glow, setGlow] = useState(false);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const tries = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const crocRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { item } = round;
  const locked = guard.locked;

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current) {
      scheduleIdle();
      return;
    }
    hints.current += 1;
    report.idle();
    // 첫 번째는 다시 말해 주고, 두 번째는 많은 쪽 접시가 빛난다
    if (hints.current >= 2) setGlow(true);
    guard.lock(speakDuration(P.crocHowTo));
    speak(P.crocHowTo, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 라운드 ---------- */

  useEffect(() => {
    report.start(round.plan.guided);
    // 첫 판은 "배고픈 악어가 왔어요! 더 많은 쪽을 줘!", 다음 판부터는 "어느 쪽이 더 많아?"
    const line = round.id === 0 ? P.crocIntro : P.crocAsk;
    prefetchSpeech([line, P.crocHowTo, ...saidBy("악어", [P.crocHungry, ...P.crocYum])]);
    const ms = 400 + speakDuration(line);
    guard.lock(ms);
    after(400, () => speak(line, { interrupt: false, pitch: 1.25 }));
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    tries.current = 0;
    hints.current = 0;
    guard.resetRound();
    setMood("hungry");
    setOpen(1);
    setFacing(1);
    setShift({ x: 0, y: 0 });
    setEaten(0);
    setWrong(null);
    setGlow(false);
    setBanner(false);
    setPhase("play");
    setRound(newRound(roundRef.current.id + 1));
  };

  // 기다리는 동안 "어느 쪽 먹을까?" 하고 두 접시를 번갈아 본다 (어느 쪽이 많은지는 알려 주지 않는다)
  useEffect(() => {
    if (phase !== "play" || mood !== "hungry") return;
    const id = window.setInterval(() => setFacing((f) => (f > 0 ? -1 : 1)), 2600);
    return () => window.clearInterval(id);
  }, [phase, mood, round.id]);

  /* ---------- 고르기 ---------- */

  /** 접시가 악어의 어느 쪽에 있는지 (가로 화면에서는 두 접시가 다 오른쪽에 있다) */
  const faceTo = (p: number): 1 | -1 => {
    const croc = centerOf(crocRef.current);
    const plate = centerOf(plateRefs.current[p]);
    if (!croc || !plate || Math.abs(plate.x - croc.x) < 8) return p === 0 ? -1 : 1;
    return plate.x < croc.x ? -1 : 1;
  };

  /** 많은 쪽을 골랐다: 악어가 다가가서 하나씩 냠냠 다 먹는다 */
  const eat = (p: number) => {
    setPhase("eat");
    clearIdle();
    setGlow(false);
    setWrong(null);
    setMood("hungry");
    setOpen(1);
    playDing();
    fx.haptic(15);
    const r = roundRef.current;
    const n = r.counts[p];
    // 접시 쪽으로 다가간다
    const croc = crocRef.current?.getBoundingClientRect();
    const plate = plateRefs.current[p]?.getBoundingClientRect();
    if (croc && plate) {
      setShift({
        x: (plate.left + plate.width / 2 - (croc.left + croc.width / 2)) * REACH,
        y: (plate.top + plate.height / 2 - (croc.top + croc.height / 2)) * REACH,
      });
    }
    // 하나씩 입으로 날아가고, 들어올 때마다 앙! 다문다
    const step = Math.max(200, Math.min(380, 2000 / n));
    const face = faceTo(p);
    for (let i = 0; i < n; i++) {
      after(MOVE_MS + i * step, () => {
        const el = document.querySelector(`[data-croc-snack="${r.id}-${p}-${i}"]`);
        const from = centerOf(el);
        const box = crocRef.current?.getBoundingClientRect();
        setEaten(i + 1);
        setOpen(1);
        if (!from || !box) return;
        fx.fly({
          from,
          // 입 안 (왼쪽을 보면 좌우가 바뀐다)
          to: {
            x: box.left + box.width * (face > 0 ? CROC_MOUTH.x : 1 - CROC_MOUTH.x),
            y: box.top + box.height * CROC_MOUTH.y,
          },
          emoji: r.item.emoji,
          size: (el?.getBoundingClientRect().width ?? 40) * 1.1,
          arc: 50,
          duration: 0.3,
          essential: true,
          onArrive: () => {
            setMood("chomp");
            setOpen(0);
            playChomp();
            fx.haptic(8);
          },
        });
      });
    }
    // 다 먹으면 입을 다물고 활짝 웃으며 "냠냠! 맛있다!"
    const fullAt = MOVE_MS + (n - 1) * step + 420;
    const yum = saidBy("악어", pick(P.crocYum));
    after(fullAt, () => {
      setOpen(0);
      setMood("happy");
      setShift({ x: 0, y: 0 });
      fx.burstAt(crocRef.current, "hearts", { count: 8 });
      speak(yum, { pitch: 0.9 });
    });
    const doneAt = fullAt + Math.max(900, speakDuration(yum));
    after(doneAt, () => {
      fx.haptic([10, 40, 10]);
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  /** 적은 쪽을 골랐다: 악어가 시무룩 "에이, 배고파~" 하고 다시 입을 벌린다 */
  const tooFew = (p: number) => {
    report.miss();
    tries.current += 1;
    fx.haptic(30);
    playSad();
    setWrong((w) => ({ p, key: (w?.key ?? 0) + 1 }));
    setMood("sad");
    setOpen(0.12);
    const line = saidBy("악어", P.crocHungry);
    const ms = 350 + speakDuration(line);
    guard.lock(ms);
    after(350, () => speak(line, { pitch: 0.9 }));
    after(ms, () => {
      if (phaseRef.current !== "play") return;
      setMood("hungry");
      setOpen(1);
      // 두 번째부터는 많은 쪽 접시가 빛난다
      if (tries.current >= 2) setGlow(true);
    });
    scheduleIdle(ms);
  };

  const onPlate = (p: number) => {
    if (phaseRef.current !== "play") return;
    // 같이 하는 판: 빛나는 접시만 받는다 (적은 쪽은 눌러도 아무 일 없다)
    if (roundRef.current.plan.guided && p !== roundRef.current.big) return;
    if (!guard.accept()) return;
    // 고른 접시 쪽을 본다
    setFacing(faceTo(p));
    if (p === roundRef.current.big) eat(p);
    else tooFew(p);
  };

  /** 악어를 누르면 앙! 하고 한 번 다문다 (놀이와는 상관없음) */
  const onCroc = () => {
    if (phaseRef.current !== "play" || guard.lockedRef.current) return;
    playChomp();
    fx.haptic(8);
    setOpen(0);
    after(220, () => {
      if (phaseRef.current === "play") setOpen(1);
    });
  };

  /* ---------- 그리기 ---------- */

  const hintText =
    phase === "eat" ? (
      <span>
        냠냠! <Glyph emoji="😋" />
      </span>
    ) : locked ? (
      <ListenChip />
    ) : (
      "더 많은 쪽을 눌러요"
    );

  const big = round.counts[round.big];

  return (
    <GameFrame scene="pond" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="배고픈 악어" emoji="🐊🍪" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-around gap-2 px-4 pb-4 pt-1 short:pb-2 short:pt-0">
        {/* 무엇을 하는지 */}
        <motion.div
          key={round.id}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex shrink-0 items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
        >
          <span>어느 쪽이 더 많아?</span>
        </motion.div>

        <div className="flex w-full flex-col items-center gap-3 short:flex-row short:justify-center short:gap-8">
          {/* 악어 */}
          <motion.div
            ref={crocRef}
            onPointerDown={onCroc}
            animate={{ x: shift.x, y: shift.y }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative z-20 aspect-[10/7] w-[min(80vw,40vh,420px)] shrink-0 cursor-pointer short:w-[min(40vw,72vh)]"
            style={{ touchAction: "manipulation" }}
          >
            <motion.div
              key={wrong?.key ?? 0}
              initial={false}
              animate={wrong && mood === "sad" ? { rotate: [0, -4, 4, -3, 0] } : {}}
              transition={{ duration: 0.5 }}
              className={`h-full w-full ${phase === "play" && mood === "hungry" && !locked ? "bob" : ""}`}
            >
              {/* 보는 쪽으로 몸을 돌린다 */}
              <motion.div
                initial={false}
                animate={{ scaleX: facing }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="h-full w-full"
              >
                <CrocArt open={open} mood={mood} />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* 접시 두 개 */}
          <div className="flex items-center justify-center gap-[min(4vw,2.5rem)]">
            {round.counts.map((n, p) => {
              const shaking = wrong?.p === p;
              const lit = (glow || round.plan.guided) && p === round.big && phase === "play";
              return (
                <motion.button
                  key={`${round.id}-${p}`}
                  ref={(el) => {
                    plateRefs.current[p] = el;
                  }}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={
                    shaking
                      ? { scale: 1, opacity: 1, x: [0, -10, 10, -7, 7, 0] }
                      : lit
                        ? { scale: [1, 1.06, 1], opacity: 1, x: 0 }
                        : { scale: 1, opacity: 1, x: 0 }
                  }
                  transition={
                    lit ? { duration: 1, repeat: Infinity } : shaking ? { duration: 0.45 } : { type: "spring", stiffness: 300, damping: 20 }
                  }
                  onPointerDown={() => onPlate(p)}
                  onAnimationComplete={() => {
                    if (shaking) setWrong((w) => (w && w.p === p ? { ...w, p: -1 } : w));
                  }}
                  aria-label={`${item.name} 접시`}
                  className={`pressable relative aspect-square w-[min(44vw,32vh,280px)] rounded-full border-[6px] bg-white shadow-[0_8px_0_0_rgba(0,0,0,0.12),inset_0_-6px_0_0_rgba(0,0,0,0.05)] transition-colors short:w-[min(24vw,46vh)] short:border-4 ${
                    lit ? "border-amber-400 ring-8 ring-amber-200/80" : "border-sky-200"
                  }`}
                  style={{ touchAction: "manipulation" }}
                >
                  {/* 접시 안쪽 테 */}
                  <span className="pointer-events-none absolute inset-[9%] rounded-full border-4 border-sky-100" />
                  {/* 간식 (접시 안의 네모 칸에 놓는다) */}
                  <span
                    className="pointer-events-none absolute inset-[12%]"
                    style={{ containerType: "inline-size" } as CSSProperties}
                  >
                    {round.spots[p].map((s, i) =>
                      p === round.big && phase === "eat" && i < eaten ? null : (
                        <span
                          key={`${round.id}-${p}-${i}`}
                          data-croc-snack={`${round.id}-${p}-${i}`}
                          className="absolute flex items-center justify-center"
                          style={{
                            left: `${s.x - round.size / 2}%`,
                            top: `${s.y - round.size / 2}%`,
                            width: `${round.size}%`,
                            height: `${round.size}%`,
                          }}
                        >
                          <Glyph emoji={item.emoji} style={{ fontSize: `${(round.size * 0.9) / 1.15}cqw` }} />
                        </span>
                      ),
                    )}
                  </span>
                  <span className="sr-only">{n}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:h-7 short:text-base">
          {hintText}
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner emoji={item.emoji} n={big} label={`${counterPhrase(big, item.counter)} 냠냠`} praise={praise} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
