import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playBloom,
  playBoing,
  playBonk,
  playDing,
  playGiggle,
  playGrow,
  playJump,
  playLand,
  playNightfall,
  playNote,
  playPop,
  playSlide,
  playSnore,
  playSparkle,
  playTap,
  playThud,
  playTuck,
  playTwinkle,
  playWake,
  prefetchSpeech,
  speak,
} from "../lib/audio";
import { BEAN_VOICE, P } from "../lib/phrases";
import { said } from "../lib/voices";
import { BEAN_PLACES, HINT_WAIT_MS, beanLevel, beanPlan, beanRefill, pick, type BeanLevel, type BeanPlace, type BeanPlan } from "../lib/data";
import { Beanstalk, beanLayout, type BeanPod, type BeanStory } from "../lib/beans";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { BeanScene } from "../art/beans";
import { BEAN_KINDS } from "../art/beanShapes";
import { UP } from "../art/beanPlaces";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 쑥쑥 콩나무 (가르기와 모으기).
 * 긴 잎에 콩들이 나란히 앉아 있고(전체), 잎 아래에 깍지 침대가 둘 달려 있다(부분).
 * - 가르기: 콩 사이의 꽃봉오리를 누르면 꽃이 팡 피면서 콩들이 둘로 갈라져 침대로 뛰어내린다. "둘이랑 셋!"
 * - 모으기: 자는 깍지를 누르면 콩들이 깨어 잎으로 돌아온다. 다 모이면 "다섯!" 하고 다 같이 쿵 뛰고, 콩나무가 쑥쑥쑥 자란다.
 *   모여야 자라고, 자라면 같은 콩들을 다른 데서 다시 가른다. 콩은 늘 같은 콩이라 어디서 갈라도 모으면 그대로다
 * - 고른 대로 정말 한다. 침대가 모자라면 남은 콩이 통 튕겨서 병아리 머리 위에 떨어지고("내 침대는?"), 다른 깍지에는 빈 침대가
 *   보인다. 틀렸다고 하지 않고, 남은 콩을 톡 누르면 빈 침대로 뛰어간다. 거기서 그대로 이어 간다
 * - 모으기 단계(join)에서는 깍지 셋 가운데 골라 깨워서 잎의 빈자리를 채운다. 첫 깍지는 아무것이나 되고, 그다음부터 남은 자리에
 *   맞는 것을 고른다. 넘치면 병아리 머리 위로, 모자라면 빈자리를 보여 주고 하나 더 고른다
 * - 누르기 전에 한마디, 누른 뒤에 한마디만 한다. 말하는 동안에도 누를 수 있고 기다리게 하는 잠금은 없다
 * - 판의 끝: 꼭대기에 닿으면 콩나무를 통째로 보여 준다. 콩들이 줄기를 타고 내려오며 층마다 어떻게 갈랐는지가 드러난다
 * 같이 하는 판(어려워한 다음 판)은 눌러야 할 것이 처음부터 빛나고, 다른 것은 눌러도 통통 튈 뿐이다.
 */

interface Round {
  id: number;
  lv: BeanLevel;
  plan: RoundPlan;
  story: BeanPlan;
  place: BeanPlace;
  kind: number;
}

/** 헷갈린 것: 전체와 그때 맞는 한쪽 */
interface Muddle {
  n: number;
  part: number;
}

/**
 * sprout 돋아난다 · split 가를 곳을 고른다 · fall 침대로 뛰는 중 · spare 남은 콩이 병아리 위에 · bed 쿨쿨 ·
 * pick 깨울 깍지를 고른다 · grow 모여서 자란다 · top 꼭대기 · over 전체 보기 · done 다 내려왔다
 */
type Phase = "sprout" | "split" | "fall" | "spare" | "bed" | "pick" | "grow" | "top" | "over" | "done";

/** 가만히 있으면 한 번 더 말해 주는 때 · 손가락이 나오는 때 (맞는 것이 빛나는 HINT_WAIT_MS 앞뒤로) */
const AGAIN_MS = 8000;
const FINGER_MS = 23_000;
/** 꾹 누르고만 있어도 이만큼 지나면 갈라진다 */
const HOLD_MS = 1200;
/** 침대에서 이만큼 자면 손가락이 깨워 보라고 하고, 더 지나면 저절로 깬다 */
const NUDGE_MS = 3600;
const MORNING_MS = 7200;
/** 병아리 위의 콩이 저절로 빈 침대로 가기까지 · 그다음 콩까지 */
const HOME_MS = 4200;
const HOME_NEXT_MS = 620;
/** 한 차례에 이보다 많이 누르면 아무 데나 두드린 것으로 본다 (별은 주고 단계에는 넣지 않는다). 콩이 뛰는 동안 신나서 눌러 보는 것은 괜찮다 */
const MASH_TAPS = 14;
/**
 * 다 내려온 때부터 별까지 · 다음 판까지. 별을 받고 2초(CYCLE_RULES.afterWinMs) 뒤에 다른 놀이나 모험 지도로 넘어갈 수 있어서,
 * 그보다 조금 먼저여야 넘어가는 사이에 새 판이 시작되지 않는다 (멈춰 둔 동안 때가 되어 버려진다)
 */
const STAR_MS = 450;
const NEXT_MS = 2400;
/** 도전 판 뒤에는 "우와, 더 어려운 것도 해냈어!" 가 떠 있는 동안(App 의 1300~3600ms) 다 자란 콩나무를 조금 더 본다 */
const PROUD_MS = 900;
/** 다음 곳으로 갈 때 하얗게 덮이는 시간 */
const FADE_MS = 240;

/** 앞 판(prev)과 곳 · 콩의 종류 · 줄거리가 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null, muddle: Muddle | null): Round {
  const lv = beanLevel(level);
  return {
    id: prev ? prev.id + 1 : 0,
    lv,
    plan,
    story: beanPlan(lv, prev?.story, muddle),
    place: pick(BEAN_PLACES, prev?.place),
    kind: pick(
      BEAN_KINDS.map((_, i) => i),
      prev?.kind,
    ),
  };
}

export default function BeanGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const [round, setRound] = useState<Round>(() => makeRound(level, plan(), null, null));
  const roundRef = useRef(round);
  roundRef.current = round;
  const { lv, place } = round;
  const { n, ask, turns } = round.story;
  const story = useMemo<BeanStory>(() => ({ ...round.story, signs: round.lv.signs }), [round]);

  const [phase, setPhaseState] = useState<Phase>("sprout");
  const phaseRef = useRef<Phase>("sprout");
  const setPhase = (v: Phase) => {
    phaseRef.current = v;
    setPhaseState(v);
  };
  const [turn, setTurn] = useState(0);
  /** 콩 · 깍지 · 잎이 바뀌면 다시 그린다 */
  const [rev, setRev] = useState(0);
  const [press, setPress] = useState<number | null>(null);
  const [plates, setPlates] = useState<Record<number, number>>({});
  /** 잎에 달린 숫자표 (전체) */
  const [whole, setWhole] = useState(false);
  const [gap, setGap] = useState(false);
  /** 눌러야 할 것이 빛난다 */
  const [glow, setGlow] = useState(false);
  const [finger, setFinger] = useState(false);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [lit, setLit] = useState<number[]>([]);
  const [word, setWord] = useState<{ id: number; text: string } | null>(null);
  /** 말풍선에 잠깐 뜨는 말 (bean: 병아리 머리 위의 콩이 하는 말) */
  const [line, setLine] = useState<{ text: string; bean?: boolean } | null>(null);
  const [fade, setFade] = useState(false);

  const simRef = useRef<Beanstalk | null>(null);
  if (!simRef.current) simRef.current = new Beanstalk();
  const sim = simRef.current;

  const [asleep, setAsleep] = useState(false);
  const [chickMood, flashChick] = useMood(phase === "over" || phase === "done" ? "cheer" : asleep ? "sleepy" : "idle");

  /** 이번 차례에 벌써 골랐다 · 맞는 것을 빛나게 도와주는 중 */
  const chosen = useRef(false);
  const helping = useRef(false);
  /** 이번 차례에 깨운 깍지마다의 콩 수 (모으기) */
  const picks = useRef<number[]>([]);
  const waking = useRef(0);
  /** 이번 차례에 "둘이랑 셋" 을 말했다 · 이번 판에 "내 침대는?" 을 말했다 */
  const named = useRef(false);
  const cried = useRef(false);
  const taps = useRef(0);
  const idled = useRef(false);
  /** 이번에 놀면서 무엇을 하는지 말해 준 것 (하는 일이 바뀌는 단계에 처음 오면 그때 한 번 말한다) */
  const told = useRef(new Set<string>());
  const [fresh, setFresh] = useState(true);
  const muddle = useRef<Muddle | null>(null);
  const pressed = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);
  const homeTimer = useRef<number | null>(null);
  const lineTimer = useRef<number | null>(null);
  const idleTimers = useRef<number[]>([]);
  const wordId = useRef(0);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(
    () => (ready ? beanLayout(box.w, box.h, { n, ask, signs: lv.signs, floors: turns.length }) : null),
    [ready, box.w, box.h, n, ask, lv.signs, turns.length],
  );
  useLayoutEffect(() => {
    sim.resize(layout);
    // 화면을 돌리면 모두 자리를 옮기므로, 새 자리로 한 번 더 그린다 (깍지의 덩굴 · 손가락)
    setRev((v) => v + 1);
  }, [sim, layout]);

  /* ---------- 자잘한 도구 ---------- */

  /** 표정을 잠깐 바꾼다 */
  const face = (ids: string[], mood: Mood, ms: number) => {
    setMoods((m) => ({ ...m, ...Object.fromEntries(ids.map((id) => [id, mood])) }));
    after(ms, () => setMoods((m) => Object.fromEntries(Object.entries(m).filter(([id, v]) => !(ids.includes(id) && v === mood)))));
  };

  /** 무대의 (x, y) 에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };

  /** 말풍선에 잠깐 */
  const show = (text: string, ms: number, bean = false) => {
    if (lineTimer.current) window.clearTimeout(lineTimer.current);
    setLine({ text, bean });
    lineTimer.current = after(ms, () => setLine(null));
  };

  /** 앞의 말(칭찬 등)이 끝난 뒤에 한다. 그 전에 still 이 거짓이 되면(아이가 누르기 시작했으면) 하지 않는다 */
  const whenQuiet = (minMs: number, still: () => boolean, fn: () => void) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (!still()) return;
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else fn();
      });
    tick(minMs);
  };

  const say = (text: string | string[]) => speak(text, { pitch: 1.25 });

  /** 이 단계에서 할 일 */
  const intro = (r: Round) => (r.story.ask === "join" ? P.beanJoin : r.story.ask === "free" ? P.beanFree : r.lv.signs ? P.beanSigns : P.beanBeds);

  /* ---------- 맞는 것과 도와주기 ---------- */

  const size = (p: BeanPod) => sim.inPod(p.id).length;
  /** 지금 가를 수 있는 가장 알맞은 곳 (왼쪽에 몇 명) */
  const joint = (): number => (ask === "free" ? Math.max(1, Math.floor(n / 2)) : (turns[sim.turn]?.[0] ?? 1));
  /** 지금 깨우면 꼭 맞는 깍지. 첫 깍지는 짝이 되는 깍지가 옆에 있는 것 */
  const fits = (): BeanPod[] => {
    const all = sim.here.filter((p) => size(p) > 0);
    const { room } = sim;
    if (room < n) return all.filter((p) => size(p) === room);
    return all.filter((p) => all.some((q) => q !== p && size(p) + size(q) === n));
  };
  /** 아이가 고를 차례인지 */
  const asking = () => phaseRef.current === "split" || phaseRef.current === "pick";

  const dropIdle = () => {
    idleTimers.current.forEach((t) => window.clearTimeout(t));
    idleTimers.current = [];
  };

  /** 한참 가만히 있으면: 한 번 더 말해 주고 → 눌러야 할 것이 빛나고 → 손가락이 나온다 */
  const watch = () => {
    dropIdle();
    if (!asking()) return;
    const at = (ms: number, fn: () => void) => idleTimers.current.push(after(ms, () => asking() && pressed.current === null && fn()));
    if (!helping.current)
      at(AGAIN_MS, () => {
        const parts = turns[sim.turn];
        if (ask === "split" && parts) {
          // 두 깍지가 차례로 흔들리며 몇인지 말해 준다
          sim.here.forEach((p, i) => after(i * 620, () => sim.rock(p.id)));
          say([P.beanAnd(parts[0]), P.count(parts[1])]);
        } else if (ask === "join" && sim.room < n) {
          say(P.busRoom(sim.room));
        } else say(intro(roundRef.current));
      });
    at(HINT_WAIT_MS, () => {
      if (!idled.current) {
        idled.current = true;
        report.idle();
      }
      helping.current = true;
      setGlow(true);
      say(P.beanGlow);
    });
    at(FINGER_MS, () => setFinger(true));
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    taps.current += 1;
    setFinger(false);
    if (asking()) watch();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    if (!ready) return;
    sim.refill = (need, others) => beanRefill(story.n, need, others);
    sim.setRound(story);
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    prefetchSpeech([
      intro(r),
      P.beanGlow,
      P.beanTop,
      ...Array.from({ length: r.story.n }, (_, i) => P.count(i + 1)),
      ...Array.from({ length: r.story.n - 1 }, (_, i) => P.beanAnd(i + 1)),
      said(BEAN_VOICE, r.story.ask === "join" ? P.beanNoSeat : P.beanNoBed),
    ]);
    // 하는 일을 처음 만난 판에만 무엇을 하는지 말한다. 도전 판은 북소리 뒤에
    const isNew = !told.current.has(intro(r));
    setFresh(isNew);
    if (isNew) {
      told.current.add(intro(r));
      whenQuiet(
        300 + (r.plan.challenge ? 700 : 0),
        () => roundRef.current.id === r.id && taps.current === 0,
        () => say(intro(r)),
      );
    }
    return dropIdle;
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    setFade(true);
    sim.clear();
    after(FADE_MS, () => {
      clearAll();
      dropIdle();
      guard.resetRound();
      cried.current = false;
      taps.current = 0;
      idled.current = false;
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current, muddle.current);
      muddle.current = null;
      setPhase("sprout");
      setTurn(0);
      setPress(null);
      setPlates({});
      setWhole(false);
      setGap(false);
      setGlow(false);
      setFinger(false);
      setMoods({});
      setLit([]);
      setWord(null);
      setLine(null);
      setAsleep(false);
      setFade(false);
      roundRef.current = r;
      setRound(r);
    });
  };

  /** 이번 차례에 처음 고른 것으로 아는지 본다 */
  const judge = (right: boolean, part: number) => {
    if (chosen.current) return;
    chosen.current = true;
    if (right) return;
    report.miss();
    muddle.current = { n, part };
  };

  /* ---------- 가르기: 잎을 누른다 ---------- */

  /** 지금은 할 일이 없는 곳: 그래도 출렁이고 들썩인다 */
  const wiggle = (x?: number) => {
    sim.jiggle(x);
    playTap();
  };

  const onLeafDown = (x: number) => {
    touch();
    if (phaseRef.current === "spare") {
      sendHome();
      return;
    }
    if (phaseRef.current !== "split" || sim.mode !== "leaf") {
      wiggle(x);
      return;
    }
    const j = sim.jointAt(x);
    pressed.current = j;
    sim.press = j;
    setPress(j);
    playNote(j);
    fx.haptic(8);
    holdTimer.current = after(HOLD_MS, commit);
  };

  /** 누른 채로 옆으로 밀면 가를 곳이 따라온다 (손가락이 조금 떨리는 것으로는 바뀌지 않게) */
  const onLeafMove = (x: number) => {
    const j = pressed.current;
    const l = sim.layout;
    if (j === null || !l || n < 3) return;
    const pitch = l.seats[1] - l.seats[0];
    if (Math.abs(x - sim.jointX(j)) < pitch * 0.66) return;
    const next = sim.jointAt(x);
    if (next === j) return;
    pressed.current = next;
    sim.press = next;
    setPress(next);
    playNote(next);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = after(HOLD_MS, commit);
  };

  const onLeafUp = () => commit();

  /** 손을 떼면 거기서 가른다 */
  function commit() {
    const j = pressed.current;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    pressed.current = null;
    sim.press = null;
    setPress(null);
    if (j === null || phaseRef.current !== "split" || sim.mode !== "leaf") return;
    const want = joint();
    const right = ask === "free" || j === want;
    // 맞는 꽃봉오리가 빛나는 동안에는 다른 데서 갈라지지 않는다 (통통 튈 뿐)
    if (!guard.accept() || (helping.current && !right)) {
      wiggle(sim.jointX(j));
      return;
    }
    judge(right, want);
    dropIdle();
    setPhase("fall");
    setGlow(false);
    setFinger(false);
    setPlates({});
    setLine(null);
    named.current = false;
    sim.split(j);
    playBloom();
    fx.haptic([10, 30, 14]);
    const l = sim.layout;
    if (l) burst(sim.jointX(j), l.leaf.y - 0.8 * l.d, "pop", { count: 9, color: "#ff9fc2" });
  }

  /** "둘이랑 셋!" */
  const nameParts = () => {
    if (named.current) return;
    const [a, b] = sim.here;
    if (!a || !b) return;
    named.current = true;
    say([P.beanAnd(a.beds), P.count(b.beds)]);
    show(`${P.beanAnd(a.beds)} ${P.count(b.beds)}!`, 2300);
  };

  /* ---------- 남은 콩 ---------- */

  /** 병아리 위의 콩 한 명을 빈 침대로 */
  function sendHome() {
    const b = sim.settle();
    if (!b) return;
    playJump();
    fx.haptic(10);
    flashChick("happy", 700);
    waitHome(HOME_MS);
  }

  /** 한참 기다려도 누르지 않으면 저절로 한 명씩 */
  function waitHome(ms: number) {
    if (homeTimer.current) window.clearTimeout(homeTimer.current);
    homeTimer.current = after(ms, () => {
      if (phaseRef.current !== "spare" || !sim.spares.length) return;
      sendHome();
      waitHome(HOME_NEXT_MS);
    });
  }

  /* ---------- 깍지를 누른다 ---------- */

  const wakePod = (p: BeanPod): boolean => {
    const crew = sim.inPod(p.id).map((b) => b.id);
    const woke = sim.wake(p.id);
    if (!woke) return false;
    playWake();
    fx.haptic(14);
    setFinger(false);
    setPlates(({ [p.id]: _, ...rest }) => rest);
    face(crew, "happy", 900);
    return true;
  };

  const onPod = (id: number) => {
    const p = sim.pod(id);
    if (!p) return;
    touch();
    const now = phaseRef.current;
    if (now === "spare") {
      sendHome();
      return;
    }
    // 깨우는 것은 맞고 틀리는 일이 아니라서, 아무리 빨리 눌러도 바로 깬다
    if (now === "bed" && size(p)) {
      setAsleep(false);
      wakePod(p);
      return;
    }
    if (now === "pick" && size(p) && sim.room > 0) {
      const k = size(p);
      const first = sim.room === n;
      const right = first || k === sim.room;
      const good = fits();
      if (!guard.accept() || (helping.current && good.length && !good.includes(p))) {
        sim.rock(id);
        playTap();
        return;
      }
      // 첫 깍지는 아무것이나 된다. 그다음 깍지부터 남은 자리에 맞는지 본다 (맞는 깍지가 아직 돋는 중이면 보지 않는다)
      if (!first && good.length) {
        judge(right, sim.room);
        if (!right) helping.current = true;
      }
      dropIdle();
      setGlow(false);
      setGap(false);
      picks.current = [...picks.current, Math.min(k, sim.room)];
      waking.current = Math.min(k, sim.room);
      wakePod(p);
      return;
    }
    // 아직 콩이 없는 깍지: 흔들리며 침대가 몇 개인지 말한다
    sim.rock(id);
    playTap();
    if (now === "split" && ask === "split") say(P.count(p.beds));
  };

  const onBean = (id: string) => {
    touch();
    if (phaseRef.current === "spare") {
      sendHome();
      return;
    }
    sim.poke(id);
    playGiggle(sim.beans.findIndex((b) => b.id === id));
  };

  const onChick = () => {
    if (phaseRef.current === "spare") {
      touch();
      sendHome();
      return;
    }
    sim.bob();
    playGiggle(3);
    flashChick("happy", 700);
  };

  const onFriend = () => {
    playTwinkle();
    fx.haptic(8);
  };

  /* ---------- 셈이 알려 주는 일 ---------- */

  const onReady = (t: number) => {
    const r = roundRef.current;
    setTurn(t);
    setPhase(r.story.ask === "join" ? "pick" : "split");
    chosen.current = false;
    helping.current = r.plan.guided;
    picks.current = [];
    named.current = false;
    setGlow(r.plan.guided);
    setGap(false);
    setWhole(r.story.ask === "join" || r.lv.signs);
    setPlates(r.lv.signs ? Object.fromEntries(sim.here.map((p) => [p.id, r.story.ask === "join" ? size(p) : p.beds])) : {});
    watch();
    // 누르는 것이 바뀌는 때(꽃봉오리 · 깍지)에는 무엇을 누르는지 손가락으로 알려 준다
    const touchy = r.story.ask === "join" ? "pod" : "bud";
    if (t === 0 && !told.current.has(touchy) && r.story.ask !== "split") after(1700, () => taps.current === 0 && asking() && setFinger(true));
    told.current.add(touchy);
  };

  /** 이 깍지로 온 콩이 다 누웠다 */
  const onSide = (p: BeanPod) => {
    if (phaseRef.current !== "fall" || size(p) !== p.beds) return;
    setPlates((v) => ({ ...v, [p.id]: p.beds }));
    // 침대에 꼭 맞게 갈랐으면 왼쪽이 다 누울 때 말하기 시작한다 (오른쪽이 눕는 동안 이어진다)
    if (p.side < 0 && !sim.beans.some((b) => b.at === "chick" || b.to === "bonk")) nameParts();
  };

  const onSpare = () => {
    setPhase("spare");
    setGap(ask !== "join");
    flashChick("surprised", 1500);
    const cry = ask === "join" ? P.beanNoSeat : P.beanNoBed;
    show(cry, 3600, true);
    if (!cried.current) {
      cried.current = true;
      speak(said(BEAN_VOICE, cry), { pitch: 1.5 });
    }
    face(
      sim.spares.map((b) => b.id),
      "surprised",
      1400,
    );
    waitHome(HOME_MS);
  };

  /** 모두 침대에 누웠다 */
  const onBedded = () => {
    const t = sim.turn;
    setGap(false);
    setPhase("bed");
    setPlates(Object.fromEntries(sim.here.map((p) => [p.id, p.beds])));
    nameParts();
    playDing();
    const still = () => phaseRef.current === "bed" && sim.turn === t;
    after(NUDGE_MS, () => {
      if (!still()) return;
      sim.here.forEach((p) => size(p) && sim.rock(p.id));
      setFinger(true);
    });
    // 아이가 깨우지 않으면 저절로 아침이 된다
    const rise = () => {
      if (!still()) return;
      const p = sim.here.find((q) => size(q));
      if (!p) return;
      setAsleep(false);
      wakePod(p);
      after(1300, rise);
    };
    after(MORNING_MS, rise);
  };

  const onTucked = () => {
    setAsleep(true);
    playTuck();
    playNightfall();
    const t = sim.turn;
    after(900, () => phaseRef.current === "bed" && sim.turn === t && sim.here.some((p) => size(p)) && playSnore());
  };

  /** 깨운 콩이 다 앉았는데 자리가 남았다 (모으기): 첫 깍지면 "셋이랑", 그다음이면 "아직 한 자리가 남았네!" */
  const onRoom = (count: number) => {
    if (ask !== "join") return;
    if (picks.current.length === 1) {
      say(P.beanAnd(picks.current[0]));
      show(`${P.beanAnd(picks.current[0])}…`, 2600);
    } else {
      say(P.busRoom(count));
      show(`${P.count(count)} 더!`, 2600);
      setGap(true);
    }
    // 새로 돋는 깍지가 나온 뒤에 빛난다
    after(420, () => {
      if (phaseRef.current !== "pick") return;
      if (lv.signs) setPlates(Object.fromEntries(sim.here.filter((p) => size(p)).map((p) => [p.id, size(p)])));
      setGlow(helping.current);
    });
    watch();
  };

  /** 다 모였다: "다섯!" */
  const onFull = () => {
    dropIdle();
    setPhase("grow");
    setGap(false);
    setGlow(false);
    setFinger(false);
    setAsleep(false);
    setWhole(true);
    playDing();
    fx.haptic([10, 40, 10]);
    flashChick("cheer", 1500);
    say(ask === "join" ? [P.count(waking.current), P.count(n)] : P.count(n));
    show(`${P.count(n)}!`, 1900);
    const l = sim.layout;
    if (l) burst(l.stalk.x, l.leaf.y - 0.6 * l.d, "sparkle", { count: 12 });
  };

  const onDone = () => {
    const l = sim.layout;
    const r = roundRef.current;
    setPhase("done");
    if (l) burst(l.view.x, l.view.ground - 0.8 * l.view.k * l.d, "confetti", { count: 26 });
    const mashed = guard.isMashing() || taps.current > MASH_TAPS * r.story.turns.length;
    after(STAR_MS, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(NEXT_MS + (r.plan.challenge ? PROUD_MS : 0), nextRound);
  };

  // 셈은 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  sim.on = {
    change: () => setRev((v) => v + 1),
    ready: onReady,
    bed: (b, k) => {
      // 모두 누우면 도레미가 콩의 수만큼 이어진다
      playLand(k);
      fx.haptic(8);
      if (phaseRef.current === "spare") face([b.id], "happy", 800);
    },
    side: onSide,
    bonk: () => {
      playBonk();
      fx.haptic(18);
    },
    perch: (_b, i) => {
      playBoing(i);
      fx.haptic(14);
      flashChick("surprised", 900);
    },
    spare: onSpare,
    bedded: onBedded,
    tucked: onTucked,
    sit: (_b, k) => {
      playLand(k - 1);
      fx.haptic(8);
    },
    room: onRoom,
    full: onFull,
    stomp: () => {
      // 낮은 쿵은 폰 스피커에서 거의 안 들려서 발 구르는 소리를 같이 낸다
      playThud(0.8);
      playLand(1);
      fx.haptic([16, 30, 16]);
      setPlates({});
    },
    surge: (i) => {
      playGrow(i);
      if (i === 0) setWhole(false);
    },
    top: () => {
      const l = sim.layout;
      setPhase("top");
      playSparkle();
      say(P.beanTop);
      wordId.current += 1;
      setWord({ id: wordId.current, text: P.beanTop });
      flashChick("cheer", 1600);
      if (l) burst(l.stalk.x, l.leaf.y - 0.8 * l.d, "stars", { count: 14 });
    },
    view: () => {
      setPhase("over");
      setWord(null);
      setLine(null);
      after(620, () => playSlide(1.1));
    },
    pass: (row) => {
      setLit((v) => [...v, row]);
      playNote(sim.rows.length - 1 - row);
    },
    ground: (k) => {
      playPop(k + 1);
      fx.haptic(8);
    },
    done: onDone,
  };

  /* ---------- 그리기 ---------- */

  const glowPods = glow && phase === "pick" ? fits().map((p) => p.id) : [];
  const d = layout?.d ?? 0;
  /** 손가락이 가리키는 곳 */
  const pointAt = (() => {
    if (!layout || !finger) return null;
    if (phase === "split") return { x: sim.jointX(joint()), y: layout.leaf.y + 0.2 * d };
    if (phase === "pick" || phase === "bed") {
      const p = phase === "pick" ? fits()[0] : sim.here.find((q) => size(q));
      return p ? { x: p.x, y: p.y - 0.1 * d } : null;
    }
    return null;
  })();
  const idle =
    phase === "bed" && asleep
      ? "톡! 깨워 줘"
      : fresh && turn === 0 && (phase === "sprout" || phase === "split" || phase === "pick")
        ? ask === "join"
          ? "잎을 꽉 채워 줘!"
          : ask === "free"
            ? "콩을 나눠 재워 줘!"
            : lv.signs
              ? "숫자만큼 나눠 줘!"
              : "딱 맞게 나눠 줘!"
        : null;
  const talk = line ?? (idle ? { text: idle, bean: false } : null);
  const chick = layout?.chick;
  // 콩이 하는 말은 병아리 머리 위의 콩 옆에. 가로 화면에서는 거기에 깍지가 있어서 아래에 둔다 (병아리 옆에 선 콩이 있으면 그 옆에)
  const talkY = !layout || !chick ? 0 : talk?.bean && !layout.wide ? chick.y - chick.s * 0.86 - 0.4 * d : chick.y - chick.s * 0.5;
  const talkX = !layout ? 0 : layout.bubble.x + (layout.wide ? Math.max(0, sim.spares.length - 2) * d : 0);

  return (
    <GameFrame scene="beans" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="쑥쑥 콩나무" emoji="🌱🫛" />

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-place={place}
        data-turn={turn}
        data-turns={turns.length}
        data-n={n}
        data-ask={ask}
        data-want={ask === "split" ? turns[turn]?.[0] : undefined}
        data-room={ask === "join" ? sim.room : undefined}
        data-guided={round.plan.guided}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {layout && chick ? (
          <>
            <BeanScene
              sim={sim}
              story={story}
              layout={layout}
              place={place}
              kind={round.kind}
              rev={rev}
              moods={moods}
              cheer={phase === "grow" || phase === "top" || phase === "over" || phase === "done"}
              chick={chickMood}
              buds={phase === "split"}
              glowJoint={glow && phase === "split" ? joint() : null}
              press={press}
              glowPods={glowPods}
              plates={plates}
              whole={whole ? n : null}
              gap={gap}
              over={phase === "over" || phase === "done"}
              lit={lit}
              word={word}
              onLeafDown={onLeafDown}
              onLeafMove={onLeafMove}
              onLeafUp={onLeafUp}
              onPod={onPod}
              onBean={onBean}
              onChick={onChick}
              onFriend={onFriend}
            />

            <div className="pointer-events-none absolute flex items-center" style={{ left: talkX, top: talkY, height: 0, zIndex: 54 }}>
              <AnimatePresence mode="wait" initial={false}>
                {talk ? (
                  <motion.div
                    key={talk.text}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.1 } }}
                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                    style={{ originX: 0 }}
                  >
                    <SpeechBubble tail="left" className="whitespace-nowrap px-4 py-1.5 text-xl sm:text-2xl short:py-1 short:text-lg">
                      {talk.text}
                    </SpeechBubble>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </>
        ) : null}

        <AnimatePresence>
          {pointAt ? (
            <motion.span
              key={`${phase}${turn}`}
              className="pointer-events-none absolute text-5xl drop-shadow-lg sm:text-6xl short:text-4xl"
              style={{ left: pointAt.x, top: pointAt.y, x: "-42%", zIndex: 52 }}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: [20, 2, 20] }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
            >
              <Glyph emoji="👆" />
            </motion.span>
          ) : null}
        </AnimatePresence>

        {/* 다음 곳으로: 잠깐 하얗게 */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-0 bg-white"
          style={{ top: -UP, zIndex: 90 }}
          initial={false}
          animate={{ opacity: fade ? 1 : 0 }}
          transition={{ duration: fade ? FADE_MS / 1000 : 0.4 }}
        />
      </div>
    </GameFrame>
  );
}
