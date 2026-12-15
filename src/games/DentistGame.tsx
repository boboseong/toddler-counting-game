import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  playBrush,
  playDing,
  playPop,
  playSoft,
  playTap,
  playTreat,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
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
import { useRoundReport } from "../hooks/useRoundReport";
import { Dots, GameFrame, SlowBanner, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import {
  BRUSH_ASPECT,
  BRUSH_TIP,
  HippoMouthArt,
  MOUTH_H,
  MOUTH_W,
  TREAT_ASPECT,
  TREAT_TIP,
  ToothbrushArt,
  TreatToolArt,
  cavityPoint,
  toothSpots,
  type HippoMood,
  type ToothState,
} from "../art/dentist";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 치과 놀이.
 * 하마가 입을 "아~" 벌리고 있고, 입 안에 썩은 이(밤색에 까만 구멍)가 몇 개 있다.
 * 썩은 이가 몇 개인지 세어서 숫자를 고르면, 그만큼 고쳐 준다.
 * 판마다 번갈아: 첫 판은 의사 선생님(이마 거울 쓴 병아리)이 치료 도구 빛으로 치료하고,
 * 다음 판은 칫솔로 쓱싹쓱싹 닦는다. 세는 방법과 틀렸을 때 흐름은 같다.
 * - 딱 맞으면 썩은 이가 모두 하얗게 반짝이고 "다 치료했다! 반짝반짝!" / "다 닦았다! 반짝반짝!"
 * - 모자라면 고른 만큼만 "하나, 둘" 세며 고치고 "썩은 이가 한 개 남았다!" 하고, 남은 것을 다시 고른다
 * - 많으면 고치지 않고 남은 썩은 이를 같이 센 뒤 "썩은 이 세 개! 이제 같은 색 숫자를 눌러 봐!"
 * 같이 하는 판(어려워한 다음 판): 병아리가 먼저 "썩은 이 세 개! 같이 세어 보자!" 하고, 아이가 반짝이는 썩은 이를
 * 하나씩 눌러 센다(누른 순서대로 번호). 다 세면 "썩은 이 세 개! 이제 같은 색 숫자를 눌러 봐!" 하고 숫자가 나오는데,
 * 정답만 빛나고 다른 숫자는 눌러도 반응하지 않는다. 단계 기록에는 넣지 않는다.
 */

/** treat: 의사 선생님이 치료 도구로 치료, brush: 칫솔로 양치 */
type Mode = "treat" | "brush";
const modeFor = (id: number): Mode => (id % 2 === 0 ? "treat" : "brush");
/** 다 고쳤을 때 하는 말 */
const doneLine = (mode: Mode) => (mode === "treat" ? P.dentistTreated : P.dentistDone);

interface Round {
  id: number;
  /** 입 안의 이 개수 */
  teeth: number;
  /** 썩은 이 자리. 세는 순서(위 줄 왼쪽부터, 아래 줄 왼쪽부터)로 놓고, 고칠 때도 이 순서로 고친다 */
  rotten: number[];
  mode: Mode;
  plan: RoundPlan;
}

type Phase = "play" | "busy" | "done" | "slow";

/** 다 닦고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;

export default function DentistGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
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
    return { id, teeth: lv.teeth, rotten, mode: modeFor(id), plan: planRef.current() };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [choices, setChoices] = useState<number[]>(() => dentistChoices(round.rotten.length, dentistLevel(level)));
  const [phase, setPhaseState] = useState<Phase>("play");
  /** 고친(치료했거나 닦은) 썩은 이 수 (rotten 의 앞에서부터) */
  const [cleaned, setCleanedState] = useState(0);
  const [hippo, setHippo] = useState<HippoMood>("idle");
  /** 같이 세는 중이거나 아이가 누른 이 (폴짝) */
  const [focus, setFocus] = useState(-1);
  const [poke, setPoke] = useState(-1);
  /** 숫자 표시: rotten[from + j] 에 j + 1 */
  const [badges, setBadges] = useState<{ from: number; n: number } | null>(null);
  /** 남은 썩은 이가 도리도리 (0 이면 가만히, 바뀔 때마다 한 번) */
  const [wiggle, setWiggle] = useState(0);
  /** 치료 도구·칫솔이 고치는 이 (key 가 바뀔 때마다 한 번 더) */
  const [tool, setTool] = useState<{ tooth: number; key: number } | null>(null);
  const [wobble, setWobble] = useState<number | null>(null);
  /** 맞힌 숫자 (고치는 동안 그 버튼이 떠 있다) */
  const [picked, setPicked] = useState<number | null>(null);
  const [banner, setBanner] = useState(false);
  /** 같이 하는 판에서 아이가 눌러 센 썩은 이 (누른 순서) */
  const [tapped, setTapped] = useState<number[]>([]);
  const tappedRef = useRef<number[]>([]);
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
      const r = roundRef.current;
      if (r.plan.guided) {
        // 같이 하는 판: 대신 세어 주지 않고 할 일을 다시 알려 준다 (단계에는 알리지 않는다)
        if (tappedRef.current.length < r.rotten.length) {
          setWiggle((w) => w + 1);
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
      after(1100, () => countTogether(() => reopen([P.dentistAsk])));
    }, HINT_WAIT_MS + left() * 600); // 많을수록 세는 시간을 더 준다
  };

  useEffect(() => {
    report.start(round.plan.guided, round.rotten.length);
    // 첫 판은 "하마가 아~ 했어요! …", 다음 판부터는 치료 판·양치 판마다 다르게 묻는다
    // 말하는 동안에는 숫자 버튼이 없고, 말이 끝나면 아래에 나타난다
    // 같이 하는 판은 수를 먼저 말해 주고 같이 센다: "썩은 이 세 개! 같이 세어 보자!"
    const count = round.rotten.length;
    const line = round.plan.guided
      ? [P.dentistRotten(count), P.countScene]
      : round.id === 0
        ? P.dentistIntro
        : round.mode === "treat"
          ? P.dentistAskTreat
          : P.dentistAskBrush;
    prefetchSpeech([
      ...(round.plan.guided ? [P.countScene, P.sameColor] : [line as string]),
      doneLine(round.mode),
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

  /* ---------- 세기 · 고치기 ---------- */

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
   * 남은 썩은 이를 k 개 고친다 (세는 순서대로). 치료 판은 치료 도구 빛으로, 양치 판은 칫솔로.
   * counting 이면 "하나, 둘" 세면서 숫자를 붙이고(덜 고칠 때), 아니면 빠르게(다 맞혔을 때)
   */
  const fixTeeth = (k: number, counting: boolean, done: () => void) => {
    const r = roundRef.current;
    const from = cleanedRef.current;
    const step = counting ? countStepMs(k) : Math.max(300, Math.min(480, 2600 / k));
    if (counting) setBadges({ from, n: 0 });
    for (let j = 0; j < k; j++) {
      const tooth = r.rotten[from + j];
      after(j * step, () => {
        setTool({ tooth, key: j + 1 });
        if (r.mode === "treat") playTreat();
        else playBrush();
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
      setTool(null);
      done();
    });
  };

  /** 다 고쳤다: 하마가 활짝 웃고 "다 치료했다!" / "다 닦았다!", 칭찬 그림을 잠깐 보여 주고 다음 판 */
  const finish = () => {
    setHippo("happy");
    fx.burstAt(artRef.current, "sparkle", { count: 16 });
    const line = doneLine(roundRef.current.mode);
    speak(line, { interrupt: false });
    const ms = Math.max(900, speakDuration(line));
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
    tappedRef.current = [];
    setTapped([]);
    setCleaned(0);
    setBadges(null);
    setFocus(-1);
    setWiggle(0);
    setTool(null);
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
   * fresh: 남은 수가 바뀌었으니(덜 고침) 보기를 새로 만들고 숫자 표시를 지운다. 아니면 같은 보기를 다시 섞는다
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
    const r0 = roundRef.current;
    // 같이 하는 판: 다 센 다음 빛나는 숫자만 받는다 (다른 숫자는 눌러도 아무 일 없다)
    if (r0.plan.guided && (n !== r0.rotten.length || tappedRef.current.length < r0.rotten.length)) return;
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
      if (!r0.plan.guided && guard.isMashing(mashLimitFor(r0.rotten.length))) {
        slowRound();
        return;
      }
      // 맞았다: 남은 썩은 이를 다 고친다
      setPhase("done");
      setPicked(n);
      setBadges(null);
      playDing();
      flashChick("cheer", 3200);
      fx.burstAt(el, "stars", { count: 12 });
      fx.haptic(15);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      after(300, () => fixTeeth(n, false, finish));
    } else if (n < rest) {
      // 모자라다: 고른 만큼만 "하나, 둘" 세며 고치고, 남은 썩은 이를 알려 준다
      report.wrong(n, rest);
      report.miss();
      setPhase("busy");
      setBadges(null);
      fx.haptic(15);
      after(250, () =>
        fixTeeth(n, true, () => {
          setHippo("worried");
          setWiggle((w) => w + 1);
          playSoft();
          reopen([P.dentistLeft(rest - n)], true);
        }),
      );
    } else {
      // 많다: 고치지 않고 남은 썩은 이를 같이 센다
      report.wrong(n, rest);
      report.miss();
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

  /** 같이 하는 판: 아이가 썩은 이를 하나 눌러 센다 (누른 순서대로 번호와 그 숫자의 색이 붙는다) */
  const countTooth = (tooth: number) => {
    const r = roundRef.current;
    const next = [...tappedRef.current, tooth];
    tappedRef.current = next;
    setTapped(next);
    const n = next.length;
    playPop(n);
    fx.haptic(12);
    const p = tipOnScreen(tooth);
    if (p) fx.burst(p.x, p.y, "pop", { count: 5 + n, color: NUM_COLORS[(n - 1) % NUM_COLORS.length] });
    speak(P.count(n), { rate: 0.85, pitch: 1.2 });
    setPoke(tooth);
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoke(-1), 350);
    if (n < r.rotten.length) {
      scheduleIdleHint();
      return;
    }
    // 다 셌다: "썩은 이 세 개! 이제 같은 색 숫자를 눌러 봐!" 하고 숫자를 보여 준다 (정답이 빛난다)
    clearIdle();
    setPhase("busy");
    after(500, () => reopen([P.dentistRotten(r.rotten.length), P.sameColor]));
  };

  /** 이를 누르면 폴짝 (세면서 짚어 보라고. 같이 하는 판에서는 썩은 이를 누르면 센다) */
  const onArt = (e: PointerEvent<HTMLDivElement>) => {
    if (phaseRef.current !== "play") return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * MOUTH_W;
    const y = ((e.clientY - box.top) / box.height) * MOUTH_H;
    const r = roundRef.current;
    const spots = toothSpots(r.teeth);
    const near = (s: (typeof spots)[number], pad: number) =>
      Math.abs(x - s.x) <= s.w / 2 + pad && y >= Math.min(s.root, s.tip) - pad && y <= Math.max(s.root, s.tip) + pad;
    const hit = spots.findIndex((s) => near(s, 3));
    if (r.plan.guided && tappedRef.current.length < r.rotten.length) {
      // 아직 안 센 썩은 이: 바로 눌렀거나, 이 사이·잇몸을 눌렀을 때 가까이 있으면 센다 (튼튼한 이를 누르면 폴짝만)
      const waiting = (t: number) => r.rotten.includes(t) && !tappedRef.current.includes(t);
      let target = hit >= 0 && waiting(hit) ? hit : -1;
      if (hit < 0) {
        let best = Infinity;
        spots.forEach((s, t) => {
          if (!waiting(t) || !near(s, 9)) return;
          const d = Math.abs(x - s.x) + Math.abs(y - (s.root + s.tip) / 2);
          if (d < best) {
            best = d;
            target = t;
          }
        });
      }
      if (target >= 0) {
        if (guard.accept()) countTooth(target);
        return;
      }
    }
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
  const guided = round.plan.guided;
  // 같이 하는 판에서 아직 세는 중 (숫자 버튼은 다 센 다음에 나온다)
  const counting = guided && tapped.length < count;
  // 숫자 버튼은 안내가 끝난 뒤(play), 그리고 정답 닦는 중(done)에만 보인다
  const showChoices = ((phase === "play" && !guard.locked) || phase === "done") && !counting;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  // 숫자를 붙일 이: 같이 하는 판은 아이가 누른 순서, 아니면 같이 셀 때·덜 고칠 때 앞에서부터
  const numbered = guided
    ? phase === "done"
      ? []
      : tapped
    : badges
      ? round.rotten.slice(badges.from, badges.from + badges.n)
      : [];
  // 같이 하는 판에서 아직 안 센 썩은 이 (반짝이는 테두리, 가만히 있으면 도리도리)
  const waiting = counting ? round.rotten.filter((t) => !tapped.includes(t)) : [];

  return (
    <GameFrame scene="clinic" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="치과 놀이" emoji="🦷🪥" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between gap-2 overflow-y-auto px-4 pb-4 pt-1 no-scrollbar short:grid short:grid-cols-[auto_auto] short:grid-rows-[auto_auto] short:content-center short:justify-center short:gap-x-8 short:gap-y-3 short:overflow-hidden short:pb-2 short:pt-0">
        {/* 질문 */}
        <div className="flex items-center gap-3 short:col-start-2 short:row-start-1 short:justify-center">
          <Chick
            mood={chickMood}
            wear={round.mode === "treat" ? "headMirror" : undefined}
            className="text-5xl sm:text-6xl short:text-3xl"
          />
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
            wiggle={wiggle > 0 ? (guided ? waiting : round.rotten.slice(cleaned)) : []}
            wiggleKey={wiggle}
          />

          {/* 같이 하는 판: 아직 안 센 썩은 이에 반짝이는 테두리 */}
          {!guard.locked && phase === "play"
            ? waiting.map((tooth) => {
                const s = spots[tooth];
                const h = Math.abs(s.tip - s.root);
                return (
                  <motion.span
                    key={`ring-${tooth}`}
                    className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-[40%] border-[3px] border-yellow-300 sm:border-4"
                    style={{
                      left: pct(s.x, MOUTH_W),
                      top: pct((s.root + s.tip) / 2, MOUTH_H),
                      width: pct(s.w + 9, MOUTH_W),
                      height: pct(h + 9, MOUTH_H),
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [1, 0.45, 1], scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                );
              })
            : null}

          {/* 같이 셀 때 · 덜 고칠 때 붙는 숫자 (이 끝 쪽, 입 안으로) */}
          {numbered.length
            ? numbered.map((tooth, j) => {
                const s = spots[tooth];
                const y = s.upper ? s.tip + 9 : s.tip - 9;
                return (
                  <motion.span
                    key={`${guided ? "t" : badges?.from}-${j}`}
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

          {/*
           * 치료 도구: 빛 나오는 끝을 썩은 구멍에 대고 부르르 (치료 판)
           * 칫솔: 솔 끝을 이 끝에 대고 쓱싹쓱싹 (양치 판)
           * 아랫니는 위아래를 뒤집는다
           */}
          <AnimatePresence>
            {tool
              ? (() => {
                  const s = spots[tool.tooth];
                  const treat = round.mode === "treat";
                  const len = Math.abs(s.tip - s.root);
                  const at = treat
                    ? cavityPoint(s)
                    : { x: s.x, y: s.upper ? s.tip - len * 0.2 : s.tip + len * 0.2 };
                  const tip = treat ? TREAT_TIP : BRUSH_TIP;
                  return (
                    <motion.div
                      key={round.mode}
                      className="pointer-events-none absolute z-20"
                      style={{ width: treat ? "40%" : "34%", aspectRatio: String(treat ? TREAT_ASPECT : BRUSH_ASPECT) }}
                      initial={{ opacity: 0, scale: 0.6, left: pct(at.x, MOUTH_W), top: pct(at.y, MOUTH_H) }}
                      animate={{ opacity: 1, scale: 1, left: pct(at.x, MOUTH_W), top: pct(at.y, MOUTH_H) }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    >
                      <div
                        className="h-full w-full"
                        style={{
                          transform: s.upper
                            ? `translate(-${tip.x * 100}%, -${tip.y * 100}%)`
                            : `translate(-${tip.x * 100}%, -${(1 - tip.y) * 100}%) scaleY(-1)`,
                        }}
                      >
                        <motion.div
                          key={tool.key}
                          className="h-full w-full"
                          animate={treat ? { x: [0, -1.5, 1.5, -1.5, 1.5, -1, 1, 0] } : { x: [0, -7, 7, -7, 7, 0] }}
                          transition={{ duration: treat ? 0.4 : 0.36 }}
                        >
                          {treat ? <TreatToolArt /> : <ToothbrushArt />}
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
                  // 같이 하는 판: 다 센 수와 같은 색의 정답이 빛난다
                  const glow = guided && n === count && phase === "play";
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
                      className={`pressable relative flex h-[clamp(96px,min(28vw,22vh),190px)] w-[clamp(84px,min(24vw,19vh),160px)] flex-col items-center justify-center rounded-[2rem] border-4 border-white text-white shadow-[0_10px_0_0_rgba(0,0,0,0.15)] short:h-[92px] short:w-[88px] short:gap-1 short:rounded-2xl ${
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
          <WinBanner
            emoji="🦷"
            n={count}
            label={`${counterPhrase(count, "개")} ${round.mode === "treat" ? "치료 끝" : "쓱싹쓱싹"}`}
            praise={praise}
          />
        ) : phase === "slow" ? (
          <SlowBanner text={slowText} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
