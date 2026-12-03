import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { playBrush, playDing, playPop, playSoft, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P, type Line } from "../lib/phrases";
import {
  HINT_WAIT_MS,
  NUM_COLORS,
  countStepMs,
  counterPhrase,
  dentistChoices,
  dentistLevel,
  mashLimitFor,
  randomIntExcept,
  randomShortPraise,
  randomSlowPhrase,
  shuffle,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { Dots, GameFrame, SlowBanner, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps } from "../types";
import { Chick } from "../art/Chick";
import {
  BRUSH_ASPECT,
  BRUSH_TIP,
  HippoMouthArt,
  MOUTH_H,
  MOUTH_W,
  ToothbrushArt,
  toothSpots,
  type HippoMood,
  type ToothState,
} from "../art/dentist";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 치과 놀이.
 * 하마가 입을 "아~" 벌리고 있고, 입 안에 썩은 이(밤색에 까만 구멍)가 몇 개 있다.
 * 썩은 이가 몇 개인지 세어서 숫자를 고르면, 칫솔이 그만큼 쓱싹쓱싹 닦는다.
 * - 딱 맞으면 썩은 이가 모두 하얗게 반짝이고 "다 닦았다! 반짝반짝!"
 * - 모자라면 고른 만큼만 "하나, 둘" 세며 닦고 "썩은 이가 한 개 남았다!" 하고, 남은 것을 다시 고른다
 * - 많으면 닦지 않고 남은 썩은 이를 같이 센 뒤 "썩은 이 세 개! 이제 같은 색 숫자를 눌러 봐!"
 */

interface Round {
  id: number;
  /** 입 안의 이 개수 */
  teeth: number;
  /** 썩은 이 자리. 세는 순서(위 줄 왼쪽부터, 아래 줄 왼쪽부터)로 놓고, 칫솔도 이 순서로 닦는다 */
  rotten: number[];
}

type Phase = "play" | "busy" | "done" | "slow";

/** 다 닦고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;

export default function DentistGame({ level, stars, tapGap, onHome, onWin, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const prevCount = useRef<number | undefined>(undefined);
  const levelRef = useRef(level);
  levelRef.current = level;

  const newRound = (id: number): Round => {
    const lv = dentistLevel(levelRef.current);
    const count = randomIntExcept(lv.min, lv.max, prevCount.current);
    prevCount.current = count;
    const rotten = shuffle(Array.from({ length: lv.teeth }, (_, i) => i))
      .slice(0, count)
      .sort((a, b) => a - b);
    return { id, teeth: lv.teeth, rotten };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [choices, setChoices] = useState<number[]>(() => dentistChoices(round.rotten.length, dentistLevel(level)));
  const [phase, setPhaseState] = useState<Phase>("play");
  /** 닦은 썩은 이 수 (rotten 의 앞에서부터) */
  const [cleaned, setCleanedState] = useState(0);
  const [hippo, setHippo] = useState<HippoMood>("idle");
  /** 같이 세는 중이거나 아이가 누른 이 (폴짝) */
  const [focus, setFocus] = useState(-1);
  const [poke, setPoke] = useState(-1);
  /** 숫자 표시: rotten[from + j] 에 j + 1 */
  const [badges, setBadges] = useState<{ from: number; n: number } | null>(null);
  /** 남은 썩은 이가 도리도리 (0 이면 가만히, 바뀔 때마다 한 번) */
  const [wiggle, setWiggle] = useState(0);
  /** 칫솔이 닦는 이 (key 가 바뀔 때마다 쓱싹) */
  const [brush, setBrush] = useState<{ tooth: number; key: number } | null>(null);
  const [wobble, setWobble] = useState<number | null>(null);
  /** 맞힌 숫자 (닦는 동안 그 버튼이 떠 있다) */
  const [picked, setPicked] = useState<number | null>(null);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");
  const [slowText, setSlowText] = useState("");
  // 병아리 표정: 안내·같이 세는 중에는 말하는 입, 정답이면 폴짝, 틀리면 갸우뚱
  const [chickMood, flashChick] = useMood(phase === "busy" || guard.locked ? "talk" : "idle");

  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const cleanedRef = useRef(0);
  const setCleaned = (n: number) => {
    cleanedRef.current = n;
    setCleanedState(n);
  };
  /** 이번 라운드에서 한 번이라도 틀렸거나 힌트를 받았는지 (처음 한 번만 실패로 알린다) */
  const missed = useRef(false);
  const miss = () => {
    if (missed.current) return;
    missed.current = true;
    onResult(false);
  };
  const idleTimer = useRef<number | null>(null);
  const pokeTimer = useRef<number | null>(null);
  const artRef = useRef<HTMLDivElement>(null);

  const left = () => roundRef.current.rotten.length - cleanedRef.current;

  /* ---------- 가만히 있을 때 같이 세기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const scheduleIdleHint = () => {
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      idleTimer.current = null;
      if (phaseRef.current !== "play") return;
      if (guard.lockedRef.current) {
        scheduleIdleHint();
        return;
      }
      // 한참 못 골라서 같이 세어 주면(답을 알려 주면) 어려워한 것
      miss();
      speak(P.countTogether);
      setPhase("busy");
      after(1100, () => countTogether(() => reopen([P.dentistAsk])));
    }, HINT_WAIT_MS + left() * 600); // 많을수록 세는 시간을 더 준다
  };

  useEffect(() => {
    // 첫 판은 "하마가 아~ 했어요! 썩은 이가 몇 개일까?", 다음 판부터는 "썩은 이가 몇 개일까?"
    // 말하는 동안에는 숫자 버튼이 없고, 말이 끝나면 아래에 나타난다
    const line = round.id === 0 ? P.dentistIntro : P.dentistAsk;
    const count = round.rotten.length;
    prefetchSpeech([
      line,
      P.dentistDone,
      P.dentistRotten(count),
      ...Array.from({ length: count - 1 }, (_, i) => P.dentistLeft(i + 1)),
    ]);
    guard.lock(400 + speakDuration(line));
    after(400, () => speak(line, { interrupt: false }));
    scheduleIdleHint();
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    },
    [],
  );

  /* ---------- 세기 · 닦기 ---------- */

  /** 이 끝의 화면 위치 (반짝이를 터뜨릴 곳) */
  const tipOnScreen = (tooth: number) => {
    const box = artRef.current?.getBoundingClientRect();
    if (!box) return null;
    const s = toothSpots(roundRef.current.teeth)[tooth];
    return { x: box.left + (s.x / MOUTH_W) * box.width, y: box.top + (((s.root + s.tip) / 2) / MOUTH_H) * box.height };
  };

  /** 남은 썩은 이를 하나씩 폴짝 짚으며 "하나, 둘, 셋" (닦지는 않는다) */
  const countTogether = (done: () => void) => {
    const r = roundRef.current;
    const from = cleanedRef.current;
    const rest = r.rotten.slice(from);
    const step = countStepMs(rest.length);
    setWiggle(0);
    setBadges({ from, n: 0 });
    rest.forEach((tooth, j) => {
      after(j * step, () => {
        setFocus(tooth);
        setBadges({ from, n: j + 1 });
        playPop(j + 1);
        speak(P.count(j + 1), { rate: 0.85, pitch: 1.2 });
      });
    });
    after(rest.length * step + 350, () => {
      setFocus(-1);
      done();
    });
  };

  /**
   * 칫솔이 남은 썩은 이를 k 개 닦는다 (세는 순서대로).
   * counting 이면 "하나, 둘" 세면서 숫자를 붙이고(덜 닦을 때), 아니면 빠르게 쓱싹쓱싹(다 맞혔을 때)
   */
  const brushTeeth = (k: number, counting: boolean, done: () => void) => {
    const r = roundRef.current;
    const from = cleanedRef.current;
    const step = counting ? countStepMs(k) : Math.max(300, Math.min(480, 2600 / k));
    if (counting) setBadges({ from, n: 0 });
    for (let j = 0; j < k; j++) {
      const tooth = r.rotten[from + j];
      after(j * step, () => {
        setBrush({ tooth, key: j + 1 });
        playBrush();
      });
      after(j * step + step * 0.55, () => {
        setCleaned(from + j + 1);
        playPop(j + 1);
        fx.haptic(8);
        const p = tipOnScreen(tooth);
        if (p) fx.burst(p.x, p.y, "sparkle", { count: 5 });
        if (counting) {
          setBadges({ from, n: j + 1 });
          speak(P.count(j + 1), { rate: 0.85, pitch: 1.2 });
        }
      });
    }
    after(k * step + 120, () => {
      setBrush(null);
      done();
    });
  };

  /** 다 닦았다: 하마가 활짝 웃고 "다 닦았다! 반짝반짝!", 칭찬 그림을 잠깐 보여 주고 다음 판 */
  const finish = () => {
    setHippo("happy");
    fx.burstAt(artRef.current, "sparkle", { count: 16 });
    speak(P.dentistDone, { interrupt: false });
    const ms = Math.max(900, speakDuration(P.dentistDone));
    after(ms, () => {
      fx.haptic([10, 40, 10]);
      setPraise(randomShortPraise());
      setBanner(true);
      onWin();
    });
    after(ms + WIN_SHOW_MS, nextRound);
  };

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    missed.current = false;
    setCleaned(0);
    setBadges(null);
    setFocus(-1);
    setWiggle(0);
    setBrush(null);
    setWobble(null);
    setPicked(null);
    setBanner(false);
    setHippo("idle");
    setPhase("play");
    const r = newRound(roundRef.current.id + 1);
    setRound(r);
    setChoices(dentistChoices(r.rotten.length, dentistLevel(levelRef.current)));
  };

  /**
   * 안내가 끝나면 숫자를 다시 보여 준다.
   * fresh: 남은 수가 바뀌었으니(덜 닦음) 보기를 새로 만들고 숫자 표시를 지운다. 아니면 같은 보기를 다시 섞는다
   */
  const reopen = (hint: Line, fresh = false) => {
    if (fresh) {
      setChoices(dentistChoices(left(), dentistLevel(levelRef.current)));
      setBadges(null);
    } else {
      setChoices((c) => shuffle(c));
    }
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
    speak(s, { interrupt: false });
    after(3000, () => {
      guard.resetRound();
      reopen([P.lookAndPress]);
    });
  };

  /* ---------- 고르기 ---------- */

  const handleChoice = (rid: number, n: number, el?: HTMLElement) => {
    if (rid !== roundRef.current.id) return;
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    if (!guard.accept()) return;
    clearIdle();
    const rest = left();
    setHippo("idle");
    setWiggle(0);

    if (n === rest) {
      if (guard.isMashing(mashLimitFor(roundRef.current.rotten.length))) {
        slowRound();
        return;
      }
      // 맞았다: 남은 썩은 이를 칫솔이 쓱싹쓱싹 다 닦는다
      setPhase("done");
      setPicked(n);
      setBadges(null);
      playDing();
      flashChick("cheer", 3200);
      fx.burstAt(el, "stars", { count: 12 });
      fx.haptic(15);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      if (!missed.current) onResult(true);
      after(300, () => brushTeeth(n, false, finish));
    } else if (n < rest) {
      // 모자라다: 고른 만큼만 "하나, 둘" 세며 닦고, 남은 썩은 이를 알려 준다
      miss();
      setPhase("busy");
      setBadges(null);
      fx.haptic(15);
      after(250, () =>
        brushTeeth(n, true, () => {
          setHippo("worried");
          setWiggle((w) => w + 1);
          playSoft();
          reopen([P.dentistLeft(rest - n)], true);
        }),
      );
    } else {
      // 많다: 닦지 않고 남은 썩은 이를 같이 센다
      miss();
      setPhase("busy");
      playSoft();
      flashChick("hmm", 1300);
      fx.haptic(30);
      setWobble(n);
      speak(P.wrongCountTogether);
      after(600, () => setWobble(null));
      after(1400, () => countTogether(() => reopen([P.dentistRotten(rest), P.sameColor])));
    }
  };

  /** 이를 누르면 폴짝 (세면서 짚어 보라고. 놀이와는 상관없음) */
  const onArt = (e: PointerEvent<HTMLDivElement>) => {
    if (phaseRef.current !== "play") return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * MOUTH_W;
    const y = ((e.clientY - box.top) / box.height) * MOUTH_H;
    const hit = toothSpots(roundRef.current.teeth).findIndex(
      (s) =>
        Math.abs(x - s.x) <= s.w / 2 + 3 &&
        y >= Math.min(s.root, s.tip) - 3 &&
        y <= Math.max(s.root, s.tip) + 3,
    );
    if (hit < 0) return;
    playTap();
    setPoke(hit);
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoke(-1), 350);
  };

  /* ---------- 그리기 ---------- */

  const count = round.rotten.length;
  const spots = toothSpots(round.teeth);
  const teeth: ToothState[] = spots.map((_, i) => {
    const k = round.rotten.indexOf(i);
    return k < 0 ? "ok" : k < cleaned ? "shiny" : "rotten";
  });
  const restNow = count - cleaned;
  // 숫자 버튼은 안내가 끝난 뒤(play), 그리고 정답 닦는 중(done)에만 보인다
  const showChoices = (phase === "play" && !guard.locked) || phase === "done";
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <GameFrame scene="clinic">
      <TopBar onHome={onHome} stars={stars} title="치과 놀이" emoji="🦷🪥" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between gap-2 overflow-y-auto px-4 pb-4 pt-1 no-scrollbar short:grid short:grid-cols-[auto_auto] short:grid-rows-[auto_auto] short:content-center short:justify-center short:gap-x-8 short:gap-y-3 short:overflow-hidden short:pb-2 short:pt-0">
        {/* 질문 */}
        <div className="flex items-center gap-3 short:col-start-2 short:row-start-1 short:justify-center">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble tail="left" className="text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg">
            썩은 이가 몇 개일까?
          </SpeechBubble>
        </div>

        {/* 하마 입 */}
        <motion.div
          key={round.id}
          ref={artRef}
          initial={{ scale: 0.7, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          onPointerDown={onArt}
          className="relative aspect-[6/5] w-[min(94vw,52vh,680px)] shrink-0 short:col-start-1 short:row-span-2 short:row-start-1 short:h-[min(72vh,46vw)] short:w-auto"
          style={{ touchAction: "manipulation" }}
        >
          <HippoMouthArt
            teeth={teeth}
            mood={hippo}
            focus={focus >= 0 ? focus : poke}
            wiggle={wiggle > 0 ? round.rotten.slice(cleaned) : []}
            wiggleKey={wiggle}
          />

          {/* 같이 셀 때 · 덜 닦을 때 붙는 숫자 (이 끝 쪽, 입 안으로) */}
          {badges
            ? round.rotten.slice(badges.from, badges.from + badges.n).map((tooth, j) => {
                const s = spots[tooth];
                const y = s.upper ? s.tip + 9 : s.tip - 9;
                return (
                  <motion.span
                    key={`${badges.from}-${j}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="pointer-events-none absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-base text-white shadow sm:h-9 sm:w-9 sm:text-xl short:h-6 short:w-6 short:text-sm"
                    style={{ left: pct(s.x, MOUTH_W), top: pct(y, MOUTH_H), background: NUM_COLORS[j % NUM_COLORS.length] }}
                  >
                    {j + 1}
                  </motion.span>
                );
              })
            : null}

          {/* 칫솔: 솔 끝을 이 끝에 대고 쓱싹쓱싹 (아랫니는 위아래를 뒤집는다) */}
          <AnimatePresence>
            {brush
              ? (() => {
                  const s = spots[brush.tooth];
                  const len = Math.abs(s.tip - s.root);
                  const at = s.upper ? s.tip - len * 0.2 : s.tip + len * 0.2;
                  return (
                    <motion.div
                      key="brush"
                      className="pointer-events-none absolute z-20"
                      style={{ width: "34%", aspectRatio: String(BRUSH_ASPECT) }}
                      initial={{ opacity: 0, scale: 0.6, left: pct(s.x, MOUTH_W), top: pct(at, MOUTH_H) }}
                      animate={{ opacity: 1, scale: 1, left: pct(s.x, MOUTH_W), top: pct(at, MOUTH_H) }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    >
                      <div
                        className="h-full w-full"
                        style={{
                          transform: s.upper
                            ? `translate(-${BRUSH_TIP.x * 100}%, -${BRUSH_TIP.y * 100}%)`
                            : `translate(-${BRUSH_TIP.x * 100}%, -${(1 - BRUSH_TIP.y) * 100}%) scaleY(-1)`,
                        }}
                      >
                        <motion.div
                          key={brush.key}
                          className="h-full w-full"
                          animate={{ x: [0, -7, 7, -7, 7, 0] }}
                          transition={{ duration: 0.36 }}
                        >
                          <ToothbrushArt />
                        </motion.div>
                      </div>
                    </motion.div>
                  );
                })()
              : null}
          </AnimatePresence>
          <span className="sr-only">썩은 이 {restNow}개</span>
        </motion.div>

        {/* 선택지 */}
        <div className="flex min-h-[clamp(96px,min(28vw,22vh),190px)] items-end justify-center gap-4 sm:gap-8 short:col-start-2 short:row-start-2 short:min-h-[92px] short:items-start">
          <AnimatePresence>
            {showChoices
              ? choices.map((n) => {
                  const color = NUM_COLORS[(n - 1) % NUM_COLORS.length];
                  const isCorrectDone = phase === "done" && n === picked;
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
                            : { scale: 1, opacity: 1, x: 0, y: 0 }
                      }
                      exit={{ scale: 0, opacity: 0, rotate: 20 }}
                      transition={{ type: "spring", stiffness: 350, damping: 18 }}
                      whileTap={{ scale: 0.9 }}
                      onPointerDown={(e) => handleChoice(round.id, n, e.currentTarget)}
                      aria-label={`${n}`}
                      className={`pressable flex h-[clamp(96px,min(28vw,22vh),190px)] w-[clamp(84px,min(24vw,19vh),160px)] flex-col items-center justify-center rounded-[2rem] border-4 border-white text-white shadow-[0_10px_0_0_rgba(0,0,0,0.15)] short:h-[92px] short:w-[88px] short:gap-1 short:rounded-2xl ${
                        n > 10 ? "gap-1" : "gap-2"
                      }`}
                      style={{ background: color }}
                    >
                      <span
                        className="text-[clamp(3rem,min(14vw,11vh),7rem)] leading-none short:text-5xl"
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
        {banner ? (
          <WinBanner emoji="🦷" n={count} label={`${counterPhrase(count, "개")} 쓱싹쓱싹`} praise={praise} />
        ) : phase === "slow" ? (
          <SlowBanner text={slowText} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
