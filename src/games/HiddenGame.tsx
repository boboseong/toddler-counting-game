import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { playDing, playPop, playSoft, playSparkle, prefetchSpeech, speak, speakDuration } from "../lib/audio";
import { P } from "../lib/phrases";
import {
  HINT_WAIT_MS,
  copula,
  hiddenLevel,
  hiddenOthers,
  mashLimitFor,
  MAX_LEVELS,
  numeralName,
  obj,
  pickTarget,
  randomInt,
  randomPraise,
  shuffle,
  type HiddenLook,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { BigNumeral, GameFrame, ListenChip, SpeechBubble, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { HOSTS, HostArt, hostById, numBox, type HostZone } from "../art/hidden";
import { useMood } from "../fx/useMood";
import { fx } from "../fx/bus";

/*
 * 숨은 숫자 찾기: 그림 속 물건 자리에 서 있는 숫자를 모두 찾는다.
 * - "숫자 1을 모두 찾아보자! 세 개 숨어 있어!" 찾을 때마다 별이 채워지고 "하나, 둘, 셋" 세어 준다.
 * - 다른 숫자를 눌러도 틀린 것이 아니다: "이건 숫자 이야." 하고 알려 주기만 한다 (판의 결과에 넣지 않는다).
 * - 어려워한 것은 시간으로만 잰다: 한참 못 찾으면 숨은 숫자 하나가 반짝반짝 빛난다 (틀렸다는 말은 없다).
 *   한 판에 한 번 반짝이면 힌트를 받은 판, 두 번 반짝이면 어려워한 판이다.
 * - 판마다 물건이 놓이는 자리와 숫자가 숨는 물건이 바뀐다.
 */

/* ---------- 그림판의 자리 ---------- */

/** 한 판에 놓는 물건 수: 하늘 3 · 서 있는 것 3 · 풀밭 6 */
const ZONE_SLOTS: Record<HostZone, number> = { sky: 3, stand: 3, ground: 6 };

interface Layout {
  /** 물건 하나의 크기 (px, 정사각형) */
  s: number;
  /** 땅이 시작하는 높이 (0~1) */
  horizon: number;
  /** 구역마다 자리의 가운데 (0~1). mix: 가로로 긴 화면에서 하늘과 서 있는 것이 한 줄을 나눠 쓸 때의 칸 차례 */
  at: (zone: HostZone, slot: number, mix: number[]) => { x: number; y: number };
}

/**
 * 그림판 크기에 맞는 자리 배치. 물건이 가장 크게 들어가는 쪽을 고른다.
 * - 세로로 긴 화면: 세 칸 × 네 줄 (하늘 · 서 있는 것 · 풀밭 두 줄)
 * - 가로로 긴 화면: 여섯 칸 × 세 줄 (하늘 · 서 있는 것 · 풀밭), 높이가 모자라면 여섯 칸 × 두 줄 (하늘과 서 있는 것이 한 줄)
 */
function layoutFor(w: number, h: number): Layout {
  const cap = (s: number) => Math.max(40, Math.min(s, 230));
  const tall = cap(Math.min(w / 3.06, h / 4.12));
  const three = cap(Math.min(w / 6.1, h / 3.12));
  const two = cap(Math.min(w / 6.1, h / 2.08));
  if (tall >= three * 0.98 && tall >= two * 0.9) {
    const s = tall;
    return {
      s,
      horizon: 0.375 + (0.36 * s) / h,
      at: (zone, slot) =>
        zone === "sky"
          ? { x: (slot + 0.5) / 3, y: 0.125 }
          : zone === "stand"
            ? { x: (slot + 0.5) / 3, y: 0.375 }
            : { x: ((slot % 3) + 0.5) / 3, y: slot < 3 ? 0.625 : 0.875 },
    };
  }
  if (three >= two * 0.98) {
    const s = three;
    return {
      s,
      horizon: 0.5 + (0.36 * s) / h,
      at: (zone, slot) =>
        zone === "sky"
          ? { x: (2 * slot + 0.6) / 6, y: 1 / 6 }
          : zone === "stand"
            ? { x: (2 * slot + 1.4) / 6, y: 0.5 }
            : { x: (slot + 0.5) / 6, y: 5 / 6 },
    };
  }
  const s = two;
  return {
    s,
    horizon: 0.27 + (0.36 * s) / h,
    at: (zone, slot, mix) =>
      zone === "sky"
        ? { x: (mix[slot] + 0.5) / 6, y: 0.235 }
        : zone === "stand"
          ? { x: (mix[3 + slot] + 0.5) / 6, y: 0.27 }
          : { x: (slot + 0.5) / 6, y: 0.75 },
  };
}

/* ---------- 라운드 ---------- */

interface Item {
  host: string;
  zone: HostZone;
  /** 그 구역에서 몇 번째 자리인지 */
  slot: number;
  /** 자리 안에서 조금씩 흔들어 놓은 정도 (물건 크기에 대한 비율) */
  jx: number;
  jy: number;
  /** 이 물건 자리에 서 있는 숫자 (없으면 그냥 물건) */
  n: number | null;
}

interface Round {
  id: number;
  target: number;
  /** 찾을 숫자가 몇 개 숨어 있는지 */
  count: number;
  items: Item[];
  /** 가로로 긴 화면에서 하늘 · 서 있는 것이 나눠 쓰는 여섯 칸의 차례 */
  mix: number[];
  look: HiddenLook;
  cover: boolean;
  /** 같이 하는 판이면 처음부터 숨은 숫자가 모두 반짝이고, 다른 것은 눌러도 반응하지 않는다 */
  plan: RoundPlan;
}

type Phase = "play" | "done";

function makeItems(target: number, count: number, others: number[]): Item[] {
  const items: Item[] = [];
  (Object.keys(ZONE_SLOTS) as HostZone[]).forEach((zone) => {
    const pool = shuffle(HOSTS.filter((h) => h.zone === zone)).slice(0, ZONE_SLOTS[zone]);
    pool.forEach((h, slot) => {
      const still = zone === "stand";
      items.push({
        host: h.id,
        zone,
        slot,
        jx: (Math.random() - 0.5) * (still ? 0.08 : 0.14),
        jy: still ? 0 : (Math.random() - 0.5) * (zone === "sky" ? 0.16 : 0.12),
        n: null,
      });
    });
  });
  // 숫자가 숨을 물건을 고른다 (찾을 숫자 count 개 + 다른 숫자들)
  const numbers = [...Array.from({ length: count }, () => target), ...others];
  const order = shuffle(items.map((_, i) => i));
  numbers.forEach((n, i) => {
    items[order[i]].n = n;
  });
  return items;
}

/** 말풍선의 별: 찾을 숫자만큼 놓이고, 찾을 때마다 하나씩 채워진다 */
function Tally({ total, found }: { total: number; found: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${total}개 가운데 ${found}개 찾음`}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.span
          key={i}
          className="inline-block text-[1.25em] leading-none"
          animate={i < found ? { scale: [1, 1.5, 1], opacity: 1 } : { scale: 0.85, opacity: 0.3 }}
          transition={{ duration: 0.45 }}
          style={{ filter: i < found ? "none" : "grayscale(1)" }}
        >
          <Glyph emoji="⭐" />
        </motion.span>
      ))}
    </span>
  );
}

/** 반짝반짝: 숫자 둘레에서 별빛이 깜빡인다 */
function Sparkles({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const spark = (x: number, y: number, s: number) =>
    `M${x} ${y - s} Q ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`;
  const pts: [number, number, number][] = [
    [-0.95, -0.75, 9],
    [0.95, -0.55, 11],
    [-0.8, 0.7, 8],
    [0.85, 0.8, 9],
    [0.05, -1.15, 7],
  ];
  return (
    <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {pts.map(([dx, dy, s], i) => (
        <path
          key={i}
          d={spark(cx + dx * r, cy + dy * r, s)}
          fill="#fff7b0"
          stroke="#f5b400"
          strokeWidth={1.6}
          strokeLinejoin="round"
          className="hint-spark"
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${i * 0.33}s` }}
        />
      ))}
    </svg>
  );
}

/** 그림판 바탕: 하늘 · 해 · 언덕 · 풀밭 */
function Backdrop({ horizon, s }: { horizon: number; s: number }) {
  const top = `${(horizon * 100).toFixed(1)}%`;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-200 to-sky-100" />
      <div
        className="absolute rounded-full bg-yellow-300 shadow-[0_0_0_10px_rgba(253,224,71,0.35)]"
        style={{ width: s * 0.5, height: s * 0.5, right: -s * 0.12, top: -s * 0.12 }}
      />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute left-0 w-full"
        style={{ top: `calc(${top} - ${Math.round(s * 0.3)}px)`, height: Math.round(s * 0.34) }}
      >
        <path d="M0 100 V60 Q 18 10 40 50 T 78 40 Q 92 20 100 50 V100 Z" fill="#a7e8b0" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-[#8fdc8a] to-[#63c96a]" style={{ top }} />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute left-0 w-full"
        style={{ top: `calc(${top} - ${Math.round(s * 0.09)}px)`, height: Math.round(s * 0.1) }}
      >
        <path d="M0 100 V70 Q 25 0 50 60 T 100 40 V100 Z" fill="#8fdc8a" />
      </svg>
    </div>
  );
}

export default function HiddenGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;
  const prevTarget = useRef<number | undefined>(undefined);
  const idleTimer = useRef<number | null>(null);
  const noteTimer = useRef<number | null>(null);
  /** 이번 판에서 반짝이는 힌트를 받은 횟수 */
  const hints = useRef(0);

  const newRound = (id: number): Round => {
    const lv = hiddenLevel(levelRef.current);
    const target = pickTarget(lv.min, lv.max, lv.fresh, prevTarget.current);
    prevTarget.current = target;
    const count = randomInt(lv.hide[0], lv.hide[1]);
    const others = hiddenOthers(target, lv, levelRef.current >= MAX_LEVELS.hidden);
    return {
      id,
      target,
      count,
      items: makeItems(target, count, others),
      mix: shuffle([0, 1, 2, 3, 4, 5]),
      look: lv.look,
      cover: lv.cover,
      plan: planRef.current(),
    };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  const [phase, setPhaseState] = useState<Phase>("play");
  /** 찾은 물건 (items 의 번호) */
  const [found, setFound] = useState<number[]>([]);
  /** 반짝이는 물건 */
  const [hintAt, setHintAt] = useState<number | null>(null);
  /** 방금 누른 다른 숫자: 말풍선에 "이건 숫자 이야." */
  const [note, setNote] = useState<number | null>(null);
  /** 방금 눌러서 흔들리는 물건 */
  const [shake, setShake] = useState<number | null>(null);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");
  const [chickMood, flashChick] = useMood(guard.locked ? "talk" : "idle");
  const [boxRef, box] = useBox<HTMLDivElement>();

  const roundIdRef = useRef(round.id);
  roundIdRef.current = round.id;
  const phaseRef = useRef<Phase>("play");
  const foundRef = useRef<number[]>([]);
  const hintRef = useRef<number | null>(null);
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const setHint = (i: number | null) => {
    hintRef.current = i;
    setHintAt(i);
  };

  const ask = P.hiddenAsk(round.target);
  const intro = [ask, P.hiddenCount(round.count)];
  const win = P.hiddenWin(round.target);

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  /** 한참 못 찾으면 아직 못 찾은 숫자 하나가 반짝반짝 빛난다 (틀렸다는 말 없이) */
  const giveHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    // 말하는 중이면 (안내 · "이건 숫자 이야.") 끝난 다음에
    if (guard.lockedRef.current) {
      idleTimer.current = window.setTimeout(giveHint, 1200);
      return;
    }
    const left = round.items.flatMap((it, i) => (it.n === round.target && !foundRef.current.includes(i) ? [i] : []));
    if (left.length === 0) return;
    hints.current += 1;
    // 시간으로만 잰다: 한 번 반짝이면 힌트를 받은 판, 한 판에 두 번 반짝이면 어려워한 판
    if (hints.current === 1) report.idle();
    else report.miss();
    setHint(left[randomInt(0, left.length - 1)]);
    flashChick("surprised", 900);
    playSparkle();
    speak(P.hereMaybe);
  };

  const scheduleHint = () => {
    clearIdle();
    if (round.plan.guided) return;
    const numerals = round.items.filter((it) => it.n !== null).length;
    idleTimer.current = window.setTimeout(giveHint, HINT_WAIT_MS + numerals * 500);
  };

  useEffect(() => {
    report.start(round.plan.guided, round.target);
    prefetchSpeech([...intro, win]);
    guard.lock(400 + speakDuration(intro));
    after(400, () => speak(intro, { interrupt: false }));
    scheduleHint();
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
    },
    [],
  );

  const nextRound = () => {
    clearAll();
    clearIdle();
    hints.current = 0;
    guard.resetRound();
    foundRef.current = [];
    setFound([]);
    setHint(null);
    setNote(null);
    setShake(null);
    setBanner(false);
    setPhase("play");
    setRound((r) => newRound(r.id + 1));
  };

  const wiggle = (i: number) => {
    setShake(i);
    after(450, () => setShake((s) => (s === i ? null : s)));
  };

  const handleTap = (rid: number, i: number, el?: HTMLElement) => {
    if (rid !== roundIdRef.current) return;
    if (phaseRef.current !== "play") {
      guard.noteIgnored();
      return;
    }
    const it = round.items[i];
    if (foundRef.current.includes(i)) return;
    // 같이 하는 판: 반짝이는 숫자만 받는다 (다른 것은 눌러도 아무 일 없다)
    if (round.plan.guided && it.n !== round.target) return;
    if (!guard.accept()) return;

    if (it.n === round.target) {
      const now = [...foundRef.current, i];
      foundRef.current = now;
      setFound(now);
      setNote(null);
      fx.burstAt(el, "stars", { count: 12 });
      fx.haptic([10, 40, 10]);
      playDing();
      if (now.length < round.count) {
        // "하나!", "둘!" 세어 준다. 반짝이던 숫자를 찾았으면 다음 숫자를 기다린다
        flashChick("happy", 900);
        speak(P.count(now.length));
        if (hintRef.current === null || hintRef.current === i) {
          setHint(null);
          scheduleHint();
        }
        return;
      }
      // 다 찾았다
      clearIdle();
      setHint(null);
      setPhase("done");
      flashChick("cheer", 3600);
      const p = randomPraise();
      setPraise(p);
      // 막 눌러서 찾은 판은 한 번에 맞힌 판으로 치지 않는다 (틀렸다는 반응은 없다)
      if (!guard.isMashing(mashLimitFor(round.items.length))) report.win();
      speak(P.count(now.length));
      after(700, () => {
        speak([win, p], { interrupt: false, pitch: 1.25 });
        setBanner(true);
        onWin();
      });
      after(4400, nextRound);
      return;
    }

    if (it.n !== null) {
      // 다른 숫자: 틀린 것이 아니다. "이건 숫자 이야." 하고 알려 주기만 한다
      playSoft();
      fx.haptic(12);
      wiggle(i);
      setNote(it.n);
      if (noteTimer.current) window.clearTimeout(noteTimer.current);
      const say = P.findWrong(it.n);
      noteTimer.current = window.setTimeout(() => setNote(null), Math.max(2200, speakDuration(say) + 600));
      guard.lock(speakDuration(say));
      speak(say);
      return;
    }

    // 숫자가 없는 물건: 살짝 흔들리기만 한다
    playPop(i % 5);
    wiggle(i);
  };

  const { target, count, items } = round;
  const layout = layoutFor(box.w || 360, box.h || 480);
  const particle = obj(numeralName(target)).slice(numeralName(target).length); // 을/를
  const noteEnd = note !== null ? copula(numeralName(note)).slice(numeralName(note).length) : "";
  const introTalk = guard.locked && phase === "play" && note === null && found.length === 0;

  let bubble: ReactNode;
  if (note !== null) {
    bubble = (
      <span className="flex items-center">
        <span className="mr-2">이건 숫자</span>
        <BigNumeral n={note} className="text-[1.6em]" />
        <span>{noteEnd}.</span>
      </span>
    );
  } else {
    bubble = (
      <span className="flex flex-wrap items-center justify-center gap-x-3">
        <span className="flex items-center">
          <span className="mr-2">숫자</span>
          <BigNumeral n={target} className="text-[1.6em]" />
          <span>{particle} 모두 찾아보자!</span>
        </span>
        <Tally total={count} found={found.length} />
      </span>
    );
  }

  return (
    <GameFrame scene="meadow" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="숨은 숫자 찾기" emoji="🔎" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-3 pb-3 pt-2 short:pb-2 short:pt-0">
        {/* 무엇을 찾는지 */}
        <div className="flex items-center justify-center gap-3">
          <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
          <SpeechBubble
            tail="left"
            className="break-keep text-center text-xl sm:text-2xl short:px-4 short:py-1 short:text-base"
          >
            {bubble}
          </SpeechBubble>
        </div>

        {/* 그림판 */}
        <div
          ref={boxRef}
          className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-3xl border-4 border-white shadow-lg short:mt-1.5"
        >
          <Backdrop horizon={layout.horizon} s={layout.s} />
          {/* 찾았을 때 커지는 것 · 반짝이는 힌트의 두근거림은 무슨 일이 일어났는지 알려 주는 움직임이라 "동작 줄이기" 설정에서도 보여 준다 */}
          <MotionConfig reducedMotion="never">
          <AnimatePresence mode="wait">
            <motion.div
              key={round.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
            >
              {box.w > 0
                ? items.map((it, i) => {
                    const host = hostById(it.host);
                    const pos = layout.at(it.zone, it.slot, round.mix);
                    const s = layout.s;
                    const isTarget = it.n === target;
                    const isFound = found.includes(i);
                    const glow = isTarget && !isFound && phase === "play" && (hintAt === i || round.plan.guided);
                    const nb = it.n !== null ? numBox(host, it.n) : null;
                    const animate = isFound
                      ? { scale: [1, 1.28, 1.1], rotate: [0, -8, 8, 0], opacity: 1 }
                      : shake === i
                        ? { rotate: [0, -9, 9, -6, 6, 0], scale: 1, opacity: 1 }
                        : glow
                          ? { scale: [1, 1.12, 1], rotate: 0, opacity: 1 }
                          : { scale: 1, rotate: 0, opacity: 1 };
                    const transition = isFound
                      ? { duration: 0.6 }
                      : shake === i
                        ? { duration: 0.45 }
                        : glow
                          ? { default: { duration: 0.3 }, scale: { duration: 1, repeat: Infinity } }
                          : { type: "spring" as const, stiffness: 260, damping: 18, delay: 0.03 * i };
                    return (
                      <motion.button
                        key={it.host}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={animate}
                        transition={transition}
                        onPointerDown={(e) => handleTap(round.id, i, e.currentTarget)}
                        aria-label={it.n !== null ? `숫자 ${it.n}` : host.name}
                        className="absolute"
                        style={{
                          width: s,
                          height: s,
                          // 그림판 밖으로 나가지 않게
                          left: Math.max(2, Math.min(box.w - s - 2, pos.x * box.w - s / 2 + it.jx * s)),
                          top: Math.max(2, Math.min(box.h - s - 2, pos.y * box.h - s / 2 + it.jy * s)),
                          zIndex: isFound || glow ? 6 : it.zone === "ground" ? 3 : it.zone === "stand" ? 2 : 1,
                        }}
                      >
                        <HostArt
                          host={host}
                          n={it.n}
                          pop={round.look === "pop"}
                          cover={round.cover}
                          found={isFound}
                          glow={glow}
                        />
                        {glow && nb ? (
                          <Sparkles cx={nb.cx} cy={(nb.top + nb.base) / 2} r={Math.max(nb.w, nb.base - nb.top) * 0.62} />
                        ) : null}
                      </motion.button>
                    );
                  })
                : null}
            </motion.div>
          </AnimatePresence>
          </MotionConfig>

          {/* 안내를 듣는 동안 */}
          <AnimatePresence>
            {introTalk ? (
              <motion.div
                key="listen"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center"
              >
                <ListenChip />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {banner ? (
          <WinBanner emoji="🔎" n={target} label={`숫자 ${target} 다 찾았다`} praise={praise} stars={count} />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
