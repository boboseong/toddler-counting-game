import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { FrontDoor, NumberLetter, ReceivedLetter, Satchel, StairHouse, stairLayout } from "../art/stairs";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import { centerOf, fx } from "../fx/bus";
import { useMood } from "../fx/useMood";
import { useBox } from "../hooks/useBox";
import { useRoundReport } from "../hooks/useRoundReport";
import { useTimers } from "../hooks/useTimers";
import { playDing, playJump, playSoft, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import {
  ANIMALS,
  GUEST_CHANCE,
  HINT_WAIT_MS,
  NUM_COLORS,
  PORORO_GUESTS,
  guestsFrom,
  pick,
  residentOf,
  stairChoices,
  stairLevel,
  stairPath,
  type Resident,
  type StairDir,
} from "../lib/data";
import { P } from "../lib/phrases";
import { rollPororo } from "../lib/pororoRoll";
import { saidBy } from "../lib/voices";
import type { GameProps, RoundPlan } from "../types";
import "./stairs.css";

/** 한 층에 한 통. 계단을 따라 바로 다음 집의 편지를 고르면 문이 열리고 이웃이 나온다. */
interface Round {
  id: number;
  dir: StairDir;
  introduce: boolean;
  path: number[];
  letters: number[][];
  color: boolean;
  courier: Resident;
  plan: RoundPlan;
}

function makeRound({ level, friends, plan }: GameProps, prev?: Round): Round {
  const lv = stairLevel(level);
  const dir = lv.dir === "both" ? pick<StairDir>(["up", "down"]) : lv.dir;
  const path = stairPath(lv, dir, prev?.dir === dir ? prev.path[0] : undefined);
  // 우체부가 자신에게 편지를 주지 않도록 한다. 이웃은 엘리베이터와 같은 집에 산다.
  const residents = path.slice(1).map((floor) => residentOf(floor).name);
  const available = (a: Resident) => a.name !== prev?.courier.name && !residents.includes(a.name);
  const guests = guestsFrom(friends).filter(available);
  const courier = rollPororo()
    ? pick(PORORO_GUESTS.filter(available))
    : guests.length && Math.random() < GUEST_CHANCE
      ? pick(guests)
      : pick(ANIMALS.filter(available));
  return {
    id: prev ? prev.id + 1 : 0,
    dir,
    introduce: prev?.dir !== dir,
    path,
    letters: path.slice(1).map((floor, i) => stairChoices(path[i], floor, lv)),
    color: lv.color,
    courier,
    plan: plan(),
  };
}

const NUDGE_MS = 7000;
const HOP_MS = 880;
const OPEN_MS = 390;

interface Flight {
  x: number;
  y: number;
  scale: number;
}

type Phase = "ask" | "hop" | "open" | "done";

/** onPointerDown 으로 바로 받고, 키보드·보조 기술이 보낸 클릭도 한 번만 받는다. */
function tap(fn: (button: HTMLButtonElement) => void) {
  return {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.isPrimary && e.button === 0) fn(e.currentTarget);
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (e.detail === 0) fn(e.currentTarget);
    },
  };
}

export default function StairGame(props: GameProps) {
  const { onHome, onWin, onResult, stars, tapGap } = props;
  const latest = useRef(props);
  latest.current = props;
  const [round, setRound] = useState(() => makeRound(props));
  const { dir, path, courier, plan } = round;
  // at 은 출발지. 문이 열리는 동안에는 지금 푼 문제와 답을 한 쌍으로 유지한다.
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>("ask");
  const [hint, setHint] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const [nudge, setNudge] = useState(0);
  const [wave, setWave] = useState<number | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [boxRef, box] = useBox<HTMLDivElement>();
  const [chickMood, flashChick] = useMood("idle");
  const { after, clearAll } = useTimers();
  const report = useRoundReport(onResult);
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const input = useRef<"free" | "assisted" | "busy">("busy");
  const lastReplay = useRef(0);
  const carrier = useRef<HTMLButtonElement>(null);
  const recipient = useRef<HTMLButtonElement>(null);
  const matchingLetter = useRef<HTMLButtonElement>(null);
  const current = path[at];
  const target = path[at + 1];
  const asking = phase === "ask";
  const helped = plan.guided || hint;
  const landed = phase === "open" || phase === "done";
  const delivered = at + Number(landed);
  const nextHome = residentOf(target);
  const question = P.stairAsk(current, dir);
  const answer = P.elevatorCount(target);
  const guide = [answer, P.stairGlow];

  const say = (line: string | string[], interrupt = true) => {
    flashChick("talk", speakDuration(line));
    speak(line, { interrupt });
  };

  // 도움은 이번 한 층까지. 보기나 이미 배달한 집에는 손대지 않는다.
  const assist = (picked?: number) => {
    if (input.current === "busy") return;
    clearAll();
    if (input.current === "free") {
      if (picked === undefined) report.idle();
      else {
        report.wrong(picked, target);
        report.miss();
        setWrong(picked);
        playSoft();
      }
      input.current = "assisted";
      setHint(true);
    }
    setWave(null);
    say(guide);
  };

  const pointToMail = (interrupt = true) => {
    setNudge((v) => v + 1);
    say(P.stairChoose, interrupt);
  };

  useEffect(() => {
    if (!present) return;
    if (at === 0) {
      report.start(plan.guided);
      prefetchSpeech([
        P.stairIntro(dir), P.stairChoose, P.stairGlow,
        ...path.slice(0, -1).map((f) => P.stairAsk(f, dir)),
        ...path.slice(1).map(P.elevatorCount),
        ...saidBy(residentOf(path[path.length - 1]).name, P.stairThanks),
      ]);
    }
    input.current = plan.guided ? "assisted" : "free";
    lastReplay.current = 0;
    const lines = at === 0 && round.introduce ? [P.stairIntro(dir), question] : [question];
    if (plan.guided) lines.push(...guide);
    after(at === 0 ? 300 : 0, () => say(lines, false));
    // 안내 중에도 편지를 고를 수 있다. 조작을 알려 주는 것만으로는 도움을 기록하지 않는다.
    if (!plan.guided) after(NUDGE_MS, () => pointToMail(false));
    after(HINT_WAIT_MS, () => assist());
    return clearAll;
  }, [round.id, at, present]); // eslint-disable-line react-hooks/exhaustive-deps

  const replay = (button: HTMLButtonElement, i?: number) => {
    if (!present || input.current === "busy" || performance.now() - lastReplay.current < tapGap) return;
    lastReplay.current = performance.now();
    clearAll();
    setWave(null);
    if (i !== undefined && i <= at) {
      const floor = path[i];
      playTap();
      fx.burstAt(button, i === 0 ? "sparkle" : "hearts", { count: 4 });
      setWave(i);
      after(850, () => setWave(null));
      say(i === 0 ? P.elevatorArrive(floor) : P.elevatorVisit(floor, residentOf(floor).name));
    } else if (helped) say(guide);
    else if (i !== undefined) {
      if (i === at + 1 && nudge) {
        assist();
        return;
      }
      pointToMail();
    } else say(question);
    after(HINT_WAIT_MS, () => assist());
  };

  const finish = () => {
    const thanks = saidBy(nextHome.name, P.stairThanks);
    setPhase("done");
    speak(thanks, { interrupt: false });
    report.win();
    onWin();
    // 스티커를 열거나 다른 놀이에 갈 때에는 useTimers 가 다음 판을 보류한다.
    after(Math.max(2300, speakDuration(thanks) + 650), () => {
      setRound(makeRound(latest.current, round));
      setAt(0);
      setPhase("ask");
    });
  };

  const choose = (n: number, button: HTMLButtonElement) => {
    if (!present || input.current === "busy") return;
    if (n !== target) {
      if (input.current === "free") assist(n);
      return;
    }
    // 첫 오답 직후의 정답은 즉시 받는다. 한 번 배달을 시작하면 문이 열릴 때까지 연타는 무시한다.
    input.current = "busy";
    clearAll();
    setWave(null);
    setWrong(null);
    setHint(false);
    setNudge(0);
    const from = centerOf(button);
    const hand = centerOf(carrier.current);
    if (!reduced && from && hand && carrier.current) {
      setFlight({
        x: from.x - hand.x,
        y: from.y - hand.y,
        scale: button.getBoundingClientRect().width / (carrier.current.getBoundingClientRect().width * .7),
      });
    }
    setPhase("hop");
    playJump();
    fx.haptic(10);
    say(answer);
    after(HOP_MS, () => {
      setFlight(null);
      setPhase("open");
      playDing();
      fx.burstAt(recipient.current, "hearts", { count: 5 });
    });
    after(HOP_MS + OPEN_MS, () => {
      if (at + 2 === path.length) finish();
      else {
        setAt(at + 1);
        setPhase("ask");
      }
    });
  };

  const board = box.w && box.h ? stairLayout(box.w, box.h, path.length, dir) : null;
  const done = phase === "done";
  const showAnswer = !asking || helped;
  const up = dir === "up";

  return (
    <GameFrame scene="stairs" challenge={plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="깡충깡충 계단" emoji="🪜" />
      <div className="stair-game relative z-10 min-h-0 flex-1" data-phase={phase}>
        <div className="stair-prompt flex items-center justify-center">
          {done ? (
            <Glyph emoji={nextHome.emoji} className="stair-guide" mood="cheer" />
          ) : (
            <Chick mood={chickMood} className="stair-guide" />
          )}
          <SpeechBubble className="stair-bubble">
            <span className="flex items-center whitespace-nowrap" aria-live="polite" aria-atomic="true">
              {done ? "편지 고마워!" : (
                <>
                  <b>{current}</b>층 {up ? "다음은" : "아래는"}
                  <svg className="mx-[.3em] w-[.94em]" viewBox="0 0 24 28" aria-hidden>
                    <path transform={up ? undefined : "rotate(180 12 14)"}
                      d="M12 2 2 14 H7 V26 H17 V14 H22Z" fill="#ff8644" stroke="#b54b19" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                  <b className={showAnswer ? "stair-answer" : "stair-blank"}>{showAnswer ? target : "?"}</b>
                </>
              )}
            </span>
          </SpeechBubble>
        </div>

        <div ref={boxRef} className="stair-scene flex min-h-0 min-w-0 items-center justify-center">
          {board && (
            <motion.div
              className="relative shrink-0 drop-shadow-[0_8px_0_rgba(101,68,32,.13)]"
              key={round.id}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .22 }}
              style={{ width: board.width * board.scale, height: board.height * board.scale }}
            >
              <StairHouse layout={board} active={asking ? at : -1} round={round.id} />
              {path.map((floor, i) => {
                const { y, door, left } = board.floors[i];
                const s = board.scale;
                const dw = Math.min(board.width * .187, board.rise * .95);
                const dh = Math.min(board.rise * .91, dw * 1.44);
                const open = i > 0 && i <= delivered;
                const next = i === at + 1;
                const visited = i <= delivered;
                const showNumber = visited || (next && showAnswer);
                const friend = residentOf(floor);
                const color = NUM_COLORS[floor - 1];
                const lit = next && asking && helped;
                const label = i === 0 ? `출발한 ${floor}층`
                  : open ? `${floor}층 ${friend.name}네, 편지 도착`
                  : lit ? `${floor}층 문패로 편지 보내기`
                  : next ? `바로 ${up ? "위층" : "아래층"} 편지 고르는 법 듣기`
                  : "닫힌 문, 편지 고르는 법 듣기";
                return (
                  <button
                    key={floor}
                    ref={next ? recipient : undefined}
                    className="absolute rounded-t-full"
                    style={{ left: (door - dw / 2) * s, top: (y - dh) * s, width: dw * s, height: dh * s }}
                    disabled={!asking}
                    aria-label={label}
                    {...tap((button) => {
                      // 불이 들어온 숫자를 문에서 짚어도 같은 편지를 직접 보내는 것으로 받는다.
                      if (lit && matchingLetter.current) choose(target, matchingLetter.current);
                      else replay(button, i);
                    })}
                  >
                    <FrontDoor open={open} current={next || i === 0} left={left} />
                    {open && (
                      <motion.span
                        className="absolute left-1/2 top-[2%] -translate-x-1/2 leading-none"
                        style={{ fontSize: Math.min(dw * .9, dh * .66) * s / 1.15 }}
                        initial={{ scale: .18, opacity: 0, y: 12 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17, delay: .09 }}
                      >
                        <Glyph mood={done || wave === i ? "cheer" : "happy"} emoji={friend.emoji} />
                        <ReceivedLetter />
                      </motion.span>
                    )}
                    {(visited || next) && (
                      <motion.span
                        className={`stair-plaque${lit ? " stair-lit" : ""}`}
                        style={{
                          backgroundColor: showNumber || (next && round.color) ? color : "#fff9e5",
                          fontSize: Math.min(dw * .53, dh * .49) * s,
                        }}
                        animate={{ scale: next && asking && !reduced ? [1, 1.085, 1] : 1 }}
                        transition={next && asking ? { duration: 1.36, repeat: Infinity } : { duration: .12 }}
                      >
                        {showNumber ? floor : "?"}
                      </motion.span>
                    )}
                  </button>
                );
              })}
              <Courier
                carrier={carrier}
                flight={flight}
                target={target}
                board={board}
                at={at}
                phase={phase}
                courier={courier}
                floor={path[delivered]}
                wondering={wrong !== null}
                repeat={replay}
              />
            </motion.div>
          )}
        </div>

        <div className="stair-mail flex min-w-0 items-center justify-center">
          {done ? (
            <div className="stair-route flex items-center justify-center" aria-label="우체부가 지나온 층">
              {path.map((n, i) => (
                <motion.span
                  key={n}
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: i * .12, type: "spring", stiffness: 440, damping: 16 }}
                  style={{ background: NUM_COLORS[n - 1] }}
                >{n}</motion.span>
              ))}
            </div>
          ) : round.letters[at].map((n, k) => {
            const correct = n === target;
            const lit = correct && asking && helped;
            const muted = !correct && helped;
            return (
              <motion.button
                key={`${round.id}-${at}-${n}`}
                ref={correct ? matchingLetter : undefined}
                className={`stair-letter${lit ? " stair-lit" : ""}`}
                aria-label={`${n}층 편지`}
                disabled={!asking || muted}
                {...tap((button) => choose(n, button))}
                initial={{ opacity: 0, y: 10 }}
                animate={{ y: 0, opacity: !asking ? 0 : muted ? .42 : 1 }}
                transition={{ duration: !asking && correct ? 0 : .16 }}
              >
                <motion.span
                  key={nudge}
                  className="block h-full w-full"
                  initial={{ y: 0 }}
                  animate={wrong === n
                    ? { rotate: [0, -9, 7, -4, 0] }
                    : lit && !reduced
                      ? { y: [0, -7, 0] }
                      : nudge && asking ? { y: [0, -9, 0] } : { y: 0 }}
                  transition={lit
                    ? { duration: 1.1, repeat: Infinity }
                    : { duration: .38, delay: wrong === null ? k * .12 : 0 }}
                >
                  <NumberLetter n={n} />
                </motion.span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}

/** 계단 중간에 한 번 발을 디디고 계단참까지 두 번 깡충. */
function Courier({ carrier, flight, target, board, at, phase, courier, floor, wondering, repeat }: {
  carrier: React.RefObject<HTMLButtonElement | null>;
  flight: Flight | null;
  target: number;
  board: ReturnType<typeof stairLayout>;
  at: number;
  phase: Phase;
  courier: Resident;
  floor: number;
  wondering: boolean;
  repeat: (button: HTMLButtonElement) => void;
}) {
  const s = board.scale;
  const size = board.size * s;
  const from = board.floors[at];
  const to = board.floors[at + 1];
  const hop = phase === "hop";
  const here = phase === "ask" ? from : to;
  const dx = (to.x - from.x) * s;
  const dy = (to.y - from.y) * s;
  const high = size * .46;
  return (
    <motion.button
      ref={carrier}
      className="absolute drop-shadow-sm"
      style={{
        left: here.x * s - size / 2,
        top: here.y * s - size,
        width: size, height: size, fontSize: size / 1.15, lineHeight: 0,
      }}
      aria-label={`${courier.name} 우체부, 지금 ${floor}층. 다시 듣기`}
      disabled={phase !== "ask"}
      {...tap(repeat)}
      initial={false}
      animate={hop ? {
        x: [-dx, -dx, -dx * .75, -dx / 2, -dx * .25, 0, 0],
        y: [-dy, -dy, -dy * .75 - high, -dy / 2, -dy * .25 - high, 0, 0],
        rotate: [0, 0, -7, 0, 7, 0, 0],
      } : { x: 0, y: 0, rotate: 0 }}
      transition={hop ? { duration: HOP_MS / 1000, times: [0, .22, .36, .5, .64, .78, 1], ease: "easeInOut" } : { duration: 0 }}
    >
      <Glyph emoji={courier.emoji} mood={wondering ? "hmm" : phase === "done" ? "cheer" : hop ? "happy" : "idle"} />
      <Satchel left={!here.left} />
      {flight && (
        <motion.span
          className="pointer-events-none absolute left-[15%] top-1/2 w-[70%] -translate-y-1/2"
          initial={{ ...flight }}
          animate={{
            x: [flight.x, 0, 0, (to.door - to.x) * s],
            y: [flight.y, size * .25, size * .25, 0],
            scale: [flight.scale, 1, 1, .75],
          }}
          transition={{ duration: HOP_MS / 1000, times: [0, .22, .78, 1], ease: "easeInOut" }}
        >
          <NumberLetter n={target} />
        </motion.span>
      )}
    </motion.button>
  );
}
