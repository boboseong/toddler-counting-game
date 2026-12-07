import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { said } from "../lib/voices";
import { playDing, playPop, playSad, playTap, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  BEAR_NAMES,
  BEAR_SIZES,
  BEAR_THINGS,
  BEAR_VOICES,
  HINT_WAIT_MS,
  bearsLevel,
  randomInt,
  randomShortPraise,
  shuffle,
  topic,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { BearArt, HAT_BRIM, THING_SIZE, ThingArt, hatBrimY, type BearThing, type BearWho, type WornHat } from "../art/bears";
import type { Mood } from "../art/types";
import { fx, reducedMotion } from "../fx/bus";

/*
 * 곰 세 마리.
 * 아빠 곰 · 엄마 곰 · 아기 곰이 나란히 서 있고, 아래 선반에 크기만 다른 물건 세 개(그릇 · 의자 · 모자)가 놓여 있다.
 * "아빠 곰 그릇은 어느 거야?" 하고 물으면 크기가 딱 맞는 것을 톡 눌러서 건네준다. 세 마리가 모두 받으면 끝.
 * - 딱 맞으면 그릇은 곰 앞에 놓이고, 의자에는 곰이 앉고, 모자는 머리에 쏙 들어간다
 * - 안 맞는 것을 주면 곰이 그대로 써 본다: 큰 모자는 눈까지 푹 내려오고, 작은 의자는 엉덩이 밑에 쏙 숨는다.
 *   곰이 제 목소리로 "너무 커요!" / "너무 작아요!" 하고, 물건은 선반으로 돌아간다 (무엇이 틀렸는지 눈으로 보인다)
 * - 높은 단계에서는 거꾸로 "이 그릇은 누구 거야?" 하고 물건을 보여 주고 주인 곰을 고른다
 * 숫자는 나오지 않는다 (크기를 견주어 차례를 짓고, 같은 차례끼리 짝을 맞추는 놀이).
 * 같이 하는 판(어려워한 다음 판)은 물을 때마다 딱 맞는 것이 처음부터 빛나고, 다른 것은 눌러도 아무 일 없다.
 * 단계 기록에는 넣지 않는다.
 */

/** 곰 번호 (큰 순서). 물건 번호도 같다: 0번 물건은 0번 곰(아빠 곰)의 것 */
const WHO: BearWho[] = ["papa", "mama", "baby"];
const ALL = [0, 1, 2];

interface Round {
  id: number;
  kind: BearThing;
  /** 물건 이름 ("그릇") */
  thing: string;
  /** 곰의 물건 고르기(thing) · 물건의 주인 곰 고르기(owner) */
  mode: "thing" | "owner";
  /** 왼쪽부터 선 곰 */
  seats: number[];
  /** 선반에 왼쪽부터 놓인 물건 */
  tray: number[];
  /** 묻는 차례: 곰 번호 (주인 곰 고르기에서는 물건 번호) */
  asks: number[];
  /** 곰(과 그 곰의 물건)의 크기 */
  sizes: [number, number, number];
  /** 묻는 곰 앞에 딱 맞는 크기를 흐리게 보여 준다 */
  ghost: boolean;
  plan: RoundPlan;
}

/** 물건이 있는 곳: 선반 · 날아가는 중 · 곰에게 (제 주인이 아니면 잠깐 써 보는 중) */
type Place = { at: "tray" } | { at: "air" } | { at: "bear"; bear: number };

type Phase = "play" | "busy" | "win";

/** 화면에서의 자리 (왼쪽 위 모서리와 한 변) */
interface Box {
  left: number;
  top: number;
  size: number;
}

interface Flight extends Box {
  key: number;
  thing: number;
  dx: number;
  dy: number;
}

/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 물음에 이만큼까지) */
const MAX_HINTS = 2;
/** 다 나눠 주고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 물건이 날아가는 시간 */
const FLY_S = 0.42;
/** 의자에서 앉는 자리의 높이 (그림 높이에 대한 비율, 바닥에서부터) */
const SEAT = 0.48;
/** 그릇은 곰 발보다 조금 앞(아래)에 놓인다 (그릇 크기에 대한 비율) */
const BOWL_DROP = 0.07;

/** 곰 b 가 물건 t 의 모자를 썼을 때의 크기와 높이 (곰 그림을 100 으로 본 값) */
function wornHat(r: Round, t: number, b: number): WornHat {
  const size = (THING_SIZE.hat * r.sizes[t] * 100) / r.sizes[b];
  return { size, brimY: hatBrimY(size) };
}

/** 곰 b 가 물건 t 의 의자에 앉으면 올라가는 높이 (아빠 곰 그림 한 변에 대한 비율) */
function seatLift(r: Round, t: number, b: number): number {
  return Math.max(0, SEAT * THING_SIZE.chair * r.sizes[t] - 0.1 * r.sizes[b]);
}

export default function BearsGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  /** 첫 판의 물건 (그 뒤로는 그릇 → 의자 → 모자 차례로 돈다) */
  const firstKind = useRef(randomInt(0, BEAR_THINGS.length - 1));
  /** 크기 차례대로 묻는 단계(ends)에서 첫 판을 아기 곰부터 할지 (그 뒤로는 판마다 큰 곰부터 · 아기 곰부터 번갈아) */
  const firstSmall = useRef(randomInt(0, 1));

  const newRound = (id: number): Round => {
    const lv = bearsLevel(levelRef.current);
    const t = BEAR_THINGS[(firstKind.current + id) % BEAR_THINGS.length];
    const mode = lv.ask === "both" ? (id % 2 === 0 ? "thing" : "owner") : lv.ask;
    let seats = ALL;
    if (lv.mixed) while (seats.join() === ALL.join()) seats = shuffle(ALL);
    // 곰이 선 차례와 선반의 차례가 같으면 크기를 보지 않고 자리만 보고 맞힐 수 있으니 다르게 놓는다
    let tray = shuffle(ALL);
    while (tray.join() === seats.join()) tray = shuffle(ALL);
    // 묻는 차례: 큰 곰부터 · (판마다 번갈아) 큰 곰부터 또는 아기 곰부터 · 아무 차례로. 주인 곰을 고르는 판은 늘 아무 차례로
    let asks = shuffle(ALL);
    if (mode === "thing" && lv.order !== "any") {
      const smallFirst = lv.order === "ends" && (firstSmall.current + id) % 2 === 1;
      asks = smallFirst ? [...ALL].reverse() : ALL;
    }
    return {
      id,
      kind: t.kind,
      thing: t.name,
      mode,
      seats,
      tray,
      asks,
      sizes: BEAR_SIZES[lv.close ? "close" : "far"],
      ghost: lv.ghost && mode === "thing",
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  /** 지금 몇 번째 물음인지 (0~2) */
  const [step, setStepState] = useState(0);
  const [places, setPlacesState] = useState<Place[]>(() => ALL.map(() => ({ at: "tray" })));
  const [moods, setMoods] = useState<Mood[]>(["idle", "idle", "idle"]);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [phase, setPhaseState] = useState<Phase>("play");
  /** 안 맞는 것을 받은 곰이 하는 말 (위쪽 말풍선에 보여 준다) */
  const [words, setWords] = useState<{ bear: number; big: boolean } | null>(null);
  /** 두 번 틀렸거나 한참 가만히 있어서 딱 맞는 것이 빛난다 */
  const [glow, setGlow] = useState(false);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const stepRef = useRef(0);
  const setStep = (s: number) => {
    stepRef.current = s;
    setStepState(s);
  };
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const placesRef = useRef(places);
  const setPlace = (thing: number, place: Place) => {
    const next = placesRef.current.map((p, i) => (i === thing ? place : p));
    placesRef.current = next;
    setPlacesState(next);
  };
  const setMood = (bear: number, mood: Mood) => setMoods((m) => m.map((v, i) => (i === bear ? mood : v)));

  /** 지금 물음에서 틀린 횟수 · 받은 힌트 수 */
  const tries = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const bearRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const trayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flightKey = useRef(0);
  const flightDone = useRef<(() => void) | null>(null);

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
    // 첫 번째는 다시 말해 주고, 두 번째는 딱 맞는 것이 빛난다
    if (hints.current >= 2) setGlow(true);
    const line = roundRef.current.mode === "thing" ? P.bearsHowTo : P.bearsHowToOwner;
    guard.lock(speakDuration(line));
    speak(line, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 묻기 ---------- */

  const askLine = (r: Round, s: number) =>
    r.mode === "thing" ? P.bearsAsk(BEAR_NAMES[r.asks[s]], r.thing) : P.bearsWhose(r.thing);

  /** s 번째 물음. 판의 첫 물음은 끝까지 듣고, 다음 물음부터는 말하는 동안에도 바로 고를 수 있다 */
  const ask = (s: number) => {
    const r = roundRef.current;
    tries.current = 0;
    hints.current = 0;
    setGlow(false);
    const first = s === 0;
    // 놀이에 들어와 첫 판에만 "곰 세 마리가 왔어요!" 를 앞에 붙인다
    const lines = first && r.id === 0 ? [P.bearsIntro, askLine(r, s)] : [askLine(r, s)];
    const wait = first ? 400 : 0;
    const ms = wait + speakDuration(lines);
    if (first) guard.lock(ms);
    after(wait, () => speak(lines, { interrupt: false, pitch: 1.25 }));
    scheduleIdle(ms);
  };

  useEffect(() => {
    const r = roundRef.current;
    report.start(r.plan.guided);
    prefetchSpeech([
      ...ALL.map((s) => askLine(r, s)),
      r.mode === "thing" ? P.bearsHowTo : P.bearsHowToOwner,
      ...BEAR_VOICES.flatMap((v) => [said(v, P.bearsTooBig), said(v, P.bearsTooSmall)]),
      P.bearsDone,
    ]);
    ask(0);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    guard.resetRound();
    flightDone.current = null;
    setFlight(null);
    placesRef.current = ALL.map(() => ({ at: "tray" }));
    setPlacesState(placesRef.current);
    setMoods(["idle", "idle", "idle"]);
    setWords(null);
    setGlow(false);
    setBanner(false);
    setStep(0);
    setPhase("play");
    setRound(newRound(roundRef.current.id + 1));
  };

  /* ---------- 물건 옮기기 ---------- */

  /** 물건 t 가 곰 b 에게 갔을 때의 자리 */
  const boxOnBear = (t: number, b: number): Box | null => {
    const r = roundRef.current;
    const box = bearRefs.current[b]?.getBoundingClientRect();
    if (!box) return null;
    const size = (THING_SIZE[r.kind] * r.sizes[t] * box.width) / r.sizes[b];
    const left = box.left + box.width / 2 - size / 2;
    if (r.kind === "hat") {
      const hat = wornHat(r, t, b);
      return { size, left, top: box.top + (box.height * (hat.brimY - HAT_BRIM * hat.size)) / 100 };
    }
    return { size, left, top: box.bottom - size + (r.kind === "bowl" ? size * BOWL_DROP : 0) };
  };

  const boxAt = (t: number, place: Place): Box | null => {
    if (place.at === "bear") return boxOnBear(t, place.bear);
    const el = trayRefs.current[t]?.getBoundingClientRect();
    return el ? { left: el.left, top: el.top, size: el.width } : null;
  };

  /** 물건 t 를 지금 자리에서 to 로 날려 보내고, 닿으면 done */
  const fly = (t: number, to: Place, done: () => void) => {
    const from = boxAt(t, placesRef.current[t]);
    const dest = boxAt(t, to);
    const stage = stageRef.current?.getBoundingClientRect();
    const land = () => {
      setPlace(t, to);
      done();
    };
    if (!from || !dest || !stage) {
      land();
      return;
    }
    setPlace(t, { at: "air" });
    flightDone.current = land;
    flightKey.current += 1;
    setFlight({
      key: flightKey.current,
      thing: t,
      left: from.left - stage.left,
      top: from.top - stage.top,
      size: from.size,
      dx: dest.left - from.left,
      dy: dest.top - from.top,
    });
  };

  const landed = (key: number) => {
    if (key !== flightKey.current) return;
    const done = flightDone.current;
    flightDone.current = null;
    setFlight(null);
    done?.();
  };

  /* ---------- 건네주기 ---------- */

  /** 딱 맞는 것을 받았다 */
  const fits = (b: number) => {
    playDing();
    fx.haptic(15);
    setMood(b, "happy");
    fx.burstAt(bearRefs.current[b], "stars", { count: 7 });
    const next = stepRef.current + 1;
    if (next >= ALL.length) {
      win();
      return;
    }
    after(450, () => {
      setStep(next);
      setPhase("play");
      ask(next);
    });
    after(900, () => setMood(b, "idle"));
  };

  /** 세 마리가 모두 받았다: 다 같이 만세 하고 "모두 딱 맞아요!" */
  const win = () => {
    setPhase("win");
    clearIdle();
    after(350, () => {
      setMoods(["cheer", "cheer", "cheer"]);
      ALL.forEach((b) => fx.burstAt(bearRefs.current[b], "hearts", { count: 5 }));
      speak(P.bearsDone, { pitch: 1.25 });
    });
    const doneAt = 350 + Math.max(900, speakDuration(P.bearsDone));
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

  /** 안 맞는 것을 받았다: 곰이 그대로 써 보고 "너무 커요!" / "너무 작아요!" 한 뒤 선반으로 돌려보낸다 */
  const misfit = (t: number, b: number) => {
    // 번호가 작을수록 큰 곰의 것
    const big = t < b;
    playSad();
    fx.haptic(30);
    setMood(b, big ? "surprised" : "hmm");
    setWords({ bear: b, big });
    const line = said(BEAR_VOICES[b], big ? P.bearsTooBig : P.bearsTooSmall);
    const ms = 200 + Math.max(1000, speakDuration(line));
    after(200, () => speak(line));
    after(ms, () => {
      setWords(null);
      setMood(b, "idle");
      fly(t, { at: "tray" }, () => {
        // 두 번째부터는 딱 맞는 것이 빛난다
        if (tries.current >= 2) setGlow(true);
        setPhase("play");
        scheduleIdle();
      });
    });
  };

  const give = (t: number, b: number) => {
    setPhase("busy");
    clearIdle();
    setGlow(false);
    playPop();
    fx.haptic(10);
    if (t === b) {
      fly(t, { at: "bear", bear: b }, () => fits(b));
      return;
    }
    report.miss();
    tries.current += 1;
    fly(t, { at: "bear", bear: b }, () => misfit(t, b));
  };

  /** 선반의 물건을 눌렀다 (곰의 물건 고르기) */
  const onThing = (t: number) => {
    const r = roundRef.current;
    if (phaseRef.current !== "play" || r.mode !== "thing") return;
    if (placesRef.current[t].at !== "tray") return;
    // 같이 하는 판: 빛나는(딱 맞는) 물건만 받는다
    if (r.plan.guided && t !== r.asks[stepRef.current]) return;
    if (!guard.accept()) return;
    give(t, r.asks[stepRef.current]);
  };

  /** 곰을 눌렀다 (주인 곰 고르기). 물건을 고르는 판에서는 폴짝 뛰기만 한다 */
  const onBear = (b: number) => {
    const r = roundRef.current;
    if (phaseRef.current !== "play") return;
    if (r.mode !== "owner") {
      if (guard.lockedRef.current || moods[b] !== "idle") return;
      playTap();
      setMood(b, "surprised");
      after(450, () => setMood(b, "idle"));
      return;
    }
    // 이미 제 것을 받은 곰
    const mine = placesRef.current[b];
    if (mine.at === "bear" && mine.bear === b) return;
    // 같이 하는 판: 빛나는(주인) 곰만 받는다
    if (r.plan.guided && b !== r.asks[stepRef.current]) return;
    if (!guard.accept()) return;
    give(r.asks[stepRef.current], b);
  };

  /* ---------- 그리기 ---------- */

  const { kind, sizes } = round;
  const cur = round.asks[step];
  const playing = phase === "play";
  /** 지금 묻는 곰 (곰의 물건 고르기) · 지금 묻는 물건 (주인 곰 고르기) */
  const askedBear = round.mode === "thing" && phase !== "win" ? cur : -1;
  const askedThing = round.mode === "owner" && phase !== "win" ? cur : -1;
  const K = THING_SIZE[kind];
  /** 물건 t 의 한 변 (CSS) */
  const thingSize = (t: number) => `calc(var(--u) * ${(K * sizes[t]).toFixed(4)})`;

  const chip = words ? (
    <span className="text-rose-500">
      {BEAR_NAMES[words.bear]}: {words.big ? P.bearsTooBig : P.bearsTooSmall}
    </span>
  ) : phase === "win" ? (
    <span className="text-emerald-600">{P.bearsDone}</span>
  ) : round.mode === "thing" ? (
    <span>
      <span className="text-amber-600">{BEAR_NAMES[cur]}</span> {topic(round.thing)} 어느 거야?
    </span>
  ) : (
    <span>이 {topic(round.thing)} 누구 거야?</span>
  );

  const hintText =
    phase === "win" ? (
      <span>
        딱 맞아요! <Glyph emoji="🎉" />
      </span>
    ) : locked ? (
      <ListenChip />
    ) : round.mode === "thing" ? (
      "크기가 딱 맞는 걸 눌러요"
    ) : (
      "크기가 딱 맞는 곰을 눌러요"
    );

  return (
    <GameFrame scene="town" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="곰 세 마리" emoji="🐻🥣" />

      <div
        ref={stageRef}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-around gap-2 px-4 pb-4 pt-1 [--u:min(calc((100vw_-_5.2rem)/1.95),calc((100dvh_-_17rem)/2.15),19rem)] short:pb-2 short:pt-0 short:[--u:min(calc((100vw_-_6rem)/4.5),calc((100dvh_-_10.5rem)/1.45))]"
      >
        {/* 무엇을 묻는지 · 곰이 하는 말 */}
        <motion.div
          key={`${round.id}-${step}-${words ? "said" : phase === "win" ? "win" : "ask"}`}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex shrink-0 items-center gap-2 break-keep rounded-3xl border-4 border-white bg-white/95 px-4 py-1.5 text-center text-2xl text-slate-600 shadow-lg sm:text-3xl short:rounded-2xl short:border-2 short:px-3 short:py-0.5 short:text-lg"
        >
          {chip}
        </motion.div>

        <div className="flex w-full flex-col items-center gap-3 short:flex-row short:justify-center short:gap-8">
          {/* 곰 세 마리 (양탄자 위에 한 줄로) */}
          <div
            className="relative flex shrink-0 items-end justify-center"
            style={{ height: "calc(var(--u) * 1.32)" }}
          >
            <span
              className="pointer-events-none absolute rounded-[50%] bg-rose-200/80 shadow-[inset_0_0_0_4px_rgba(255,255,255,0.7)]"
              style={{ left: "-4%", right: "-4%", bottom: "calc(var(--u) * -0.1)", height: "calc(var(--u) * 0.3)" }}
            />
            {round.seats.map((b) => {
              /** 이 곰이 지금 가진 물건 (없으면 -1). 제 것이 아니면 잠깐 써 보는 중 */
              const has = places.findIndex((p) => p.at === "bear" && p.bear === b);
              const asked = b === askedBear && playing;
              // 주인 곰을 고르는 판에서 힌트가 켜지면 주인 곰이 빛난다
              const lit = asked || ((glow || round.plan.guided) && playing && round.mode === "owner" && b === cur);
              const ghost = round.ghost && asked && has < 0;
              const hat: WornHat | null =
                kind !== "hat" ? null : has >= 0 ? wornHat(round, has, b) : ghost ? { ...wornHat(round, b, b), ghost: true } : null;
              const lift = kind === "chair" && has >= 0 ? seatLift(round, has, b) : 0;
              const front: CSSProperties = { left: "50%", transform: "translateX(-50%)" };
              return (
                <button
                  key={`${round.id}-${b}`}
                  onPointerDown={() => onBear(b)}
                  aria-label={BEAR_NAMES[b]}
                  className="relative block shrink-0"
                  style={{
                    width: `calc(var(--u) * ${sizes[b]})`,
                    // 곰 그림은 네모의 가운데 2/3 만 차지해서, 네모를 조금씩 겹쳐 가까이 세운다
                    marginInline: "calc(var(--u) * -0.06)",
                    zIndex: has >= 0 && has !== b ? 20 : 10,
                    touchAction: "manipulation",
                  }}
                >
                  <span
                    ref={(el) => {
                      bearRefs.current[b] = el;
                    }}
                    className="relative block aspect-square w-full"
                  >
                    {/* 지금 묻는 곰 발밑의 노란 빛 */}
                    {lit ? (
                      <motion.span
                        className="pointer-events-none absolute rounded-[50%] bg-amber-300"
                        style={{ left: "-6%", right: "-6%", bottom: "-7%", height: "26%" }}
                        animate={{ opacity: [0.55, 1, 0.55], scale: [1, 1.06, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    ) : null}
                    {/* 의자는 곰 뒤에 */}
                    {kind === "chair" && has >= 0 ? (
                      <span className="absolute bottom-0 block aspect-square" style={{ ...front, width: thingSize(has) }}>
                        <ThingArt kind="chair" />
                      </span>
                    ) : null}
                    {/* 곰 (의자에 앉으면 올라간다) */}
                    <span
                      className="block h-full w-full"
                      style={{
                        transform: `translateY(calc(var(--u) * ${(-lift).toFixed(4)}))`,
                        transition: "transform 0.28s cubic-bezier(0.3, 1.6, 0.5, 1)",
                      }}
                    >
                      <span className={`block h-full w-full ${asked && moods[b] === "idle" && !locked ? "bob" : ""}`}>
                        <BearArt who={WHO[b]} mood={moods[b]} hat={hat} />
                      </span>
                    </span>
                    {/* 그릇은 곰 앞에 */}
                    {kind === "bowl" && has >= 0 ? (
                      <span
                        className="absolute block aspect-square"
                        style={{ ...front, width: thingSize(has), bottom: `calc(var(--u) * ${(-BOWL_DROP * K * sizes[has]).toFixed(4)})` }}
                      >
                        <ThingArt kind="bowl" />
                      </span>
                    ) : null}
                    {/* 딱 맞는 크기 미리 보기 (그릇 · 의자. 모자는 곰 그림 안에 그린다) */}
                    {ghost && kind !== "hat" ? (
                      <motion.span
                        className="pointer-events-none absolute block aspect-square"
                        style={{
                          ...front,
                          width: thingSize(b),
                          bottom: kind === "bowl" ? `calc(var(--u) * ${(-BOWL_DROP * K * sizes[b]).toFixed(4)})` : 0,
                          filter: "grayscale(1) brightness(1.5)",
                        }}
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      >
                        <ThingArt kind={kind} />
                      </motion.span>
                    ) : null}
                    {/* 지금 묻는 곰 머리 위의 화살표 */}
                    {asked ? (
                      <motion.span
                        className="pointer-events-none absolute left-1/2 block text-amber-500"
                        style={{ bottom: kind === "hat" ? "118%" : "100%", fontSize: "calc(var(--u) * 0.17)", lineHeight: 1, marginLeft: "-0.5em" }}
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                      >
                        ▼
                      </motion.span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 선반: 크기만 다른 물건 세 개 (바닥을 맞춰 놓아서 크기를 견주기 쉽다) */}
          <div
            className="flex shrink-0 items-end justify-center rounded-3xl border-4 border-white bg-amber-50/90 px-2 pb-2 pt-1 shadow-[0_6px_0_0_rgba(0,0,0,0.1)] short:rounded-2xl"
            style={{ gap: "calc(var(--u) * 0.04)" }}
          >
            {round.tray.map((t) => {
              const here = places[t].at === "tray";
              const asked = t === askedThing && playing && here;
              const lit = (glow || round.plan.guided) && playing && here && round.mode === "thing" && t === cur;
              // 주인 곰을 고르는 판에서는 지금 묻는 물건만 또렷하다
              const dim = round.mode === "owner" && here && t !== askedThing;
              return (
                <button
                  key={`${round.id}-${t}`}
                  onPointerDown={() => onThing(t)}
                  aria-label={`${["큰", "중간", "작은"][t]} ${round.thing}`}
                  className={`relative flex items-end justify-center rounded-2xl ${lit || asked ? "bg-amber-200/90 ring-4 ring-amber-400" : ""}`}
                  style={{
                    // 칸의 폭은 물건 크기에 맞추고 (좁은 폰에서도 세 칸이 들어가게), 높이는 가장 큰 물건에 맞춘다
                    width: `calc(var(--u) * ${(K * sizes[t] + 0.1).toFixed(4)})`,
                    height: `calc(var(--u) * ${K})`,
                    touchAction: "manipulation",
                  }}
                >
                  <motion.span
                    ref={(el) => {
                      trayRefs.current[t] = el;
                    }}
                    className={`block aspect-square ${asked && !locked ? "bob" : ""}`}
                    style={{ width: thingSize(t), visibility: here ? "visible" : "hidden", opacity: dim ? 0.4 : 1 }}
                    animate={lit ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                    transition={lit ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
                  >
                    <ThingArt kind={kind} />
                  </motion.span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:h-7 short:text-base">
          {hintText}
        </div>

        {/* 날아가는 물건 (크기는 그대로. '동작 줄이기' 설정에서도 곧게 옮겨 간다: 움직임이 곧 놀이의 뜻) */}
        {flight ? (
          <MotionConfig reducedMotion="never">
            <motion.span
              key={flight.key}
              className="pointer-events-none absolute z-40 block"
              style={{ left: flight.left, top: flight.top, width: flight.size, height: flight.size }}
              initial={{ x: 0, y: 0 }}
              animate={
                reducedMotion()
                  ? { x: flight.dx, y: flight.dy }
                  : { x: [0, flight.dx * 0.5, flight.dx], y: [0, Math.min(0, flight.dy) * 0.5 - 40, flight.dy] }
              }
              transition={{ duration: FLY_S, ease: "easeInOut" }}
              onAnimationComplete={() => landed(flight.key)}
            >
              <ThingArt kind={kind} />
            </motion.span>
          </MotionConfig>
        ) : null}
      </div>

      <AnimatePresence>
        {banner ? <WinBanner emoji="🐻" n={ALL.length} label="곰 세 마리 딱 맞아요" praise={praise} /> : null}
      </AnimatePresence>
    </GameFrame>
  );
}
