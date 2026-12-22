import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playDing,
  playDrumRoll,
  playErase,
  playJump,
  playNote,
  playPop,
  playTap,
  playThud,
  playWhoosh,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { saidBy } from "../lib/voices";
import {
  HINT_WAIT_MS,
  SEESAW_FRIENDS,
  SEESAW_MOST,
  pick,
  randomIntExcept,
  seesawGroups,
  seesawLevel,
  type SeesawLevel,
} from "../lib/data";
import { Seesaw, seesawLayout, type SeesawBody, type SeesawFriend, type SeesawSide } from "../lib/seesaw";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { SeesawScene, type SeesawWord } from "../art/seesaw";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 기우뚱 시소 (같다 · 더 많다. 숫자는 화면에도 말에도 나오지 않는다).
 * 왼쪽에 친구들이 앉아 있고 시소는 그쪽으로 기울어 있다. 오른쪽에 똑같이 태우면 시소가 평평해져서
 * 다 같이 오르락내리락한다.
 * - 많이 태우면 오른쪽이 쿵 내려가고 왼쪽 친구들이 슝 떠오른다. 적게 태우면 올라올 듯하다가 도로 쿵 내려간다.
 *   틀렸다고 하지 않고, 무거운 쪽 친구들이 "우리가 더 많아!" 한다
 * - 한 명씩 태우는 단계(one)는 친구를 누르면 한 명이 타고, 탄 친구를 누르면 내려온다.
 *   너무 많이 태운 채로 가만히 있으면 마지막에 탄 친구가 빛나며 "나 내릴래!" 하고, 그래도 가만히 있으면 폴짝 내린다
 * - 무리를 고르는 단계(group)는 돗자리째 누르면 한꺼번에 탄다. 똑같지 않으면 조금 뒤에 저절로 돌아가고,
 *   기다리지 않고 다른 무리를 바로 눌러도 된다. 거듭 다르게 고르면 똑같은 무리가 빛난다
 * - 받침이 있는 단계(posts)는 고를 때까지 시소가 평평하다. 고르면 두구두구 둥! 하고 받침이 빠진다
 * - 말하는 동안에도 누를 수 있다. 기다리게 하는 잠금은 없다. 오르락내리락하는 동안 누르면 다 같이 폴짝 뛴다
 * 같이 하는 판(어려워한 다음 판)은 태울 친구가 처음부터 빛나고, 다른 무리는 눌러도 제자리에서 폴짝 뛸 뿐이다.
 */

interface Round {
  id: number;
  lv: SeesawLevel;
  plan: RoundPlan;
  /** 왼쪽에 앉은 친구 수 */
  left: number;
  /** 왼쪽 · 오른쪽 친구 (SEESAW_FRIENDS 의 번호) */
  who: Record<SeesawSide, number>;
  /** 무리마다의 친구 수 (한 명씩 태우는 판은 기다리는 친구 수 하나) */
  groups: number[];
  friends: SeesawFriend[];
}

/** 다르게 고른 무리가 시소에 머무는 시간 (쿵 · 슝 · "우리가 더 많아!" 를 볼 만큼만) */
const WRONG_SHOW_MS = 1650;
/** 받침이 빠지기까지: 북소리의 "둥!" 에 맞춘다 (playDrumRoll) */
const DRUM_MS = 500;
/** 너무 많이 태운 채로 이만큼 있으면 마지막에 탄 친구가 내리고 싶어 한다 · 그래도 가만히 있으면 저절로 내린다 */
const OVER_MS = 2800;
const OVER_LEAVE_MS = 6000;
/** 똑같아진 때부터 다음 판까지 (오르락내리락 세 번) */
const RIDE_MS = 2700;
/** 다음 판으로 갈 때 친구들이 사라지는 시간 */
const CLEAR_MS = 230;
const MAX_HINTS = 2;

/** 앞 판(prev)과 친구 · 수가 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const id = prev ? prev.id + 1 : 0;
  const lv = seesawLevel(level);
  // 놀이에 들어와 첫 판은 둘부터 (하나면 시소가 어떻게 움직이는지 보이기 전에 끝난다)
  const left = randomIntExcept(prev ? lv.min : Math.max(2, lv.min), lv.max, prev?.left);
  const all = SEESAW_FRIENDS.map((_, i) => i);
  const L = pick(all.filter((i) => i !== prev?.who.L && i !== prev?.who.R));
  const R = lv.mixed ? pick(all.filter((i) => i !== L)) : L;
  const groups = lv.pick === "one" ? [left + lv.groups] : seesawGroups(left, lv);
  const friends: SeesawFriend[] = Array.from({ length: left }, (_, i) => ({
    id: `${id}-L${i}`,
    who: L,
    side: "L",
    group: -1,
    index: i,
    of: left,
  }));
  groups.forEach((n, g) => {
    for (let i = 0; i < n; i++) friends.push({ id: `${id}-R${g}-${i}`, who: R, side: "R", group: g, index: i, of: n });
  });
  return { id, lv, plan, left, who: { L, R }, groups, friends };
}

export default function SeesawGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const [round, setRound] = useState<Round>(() => makeRound(level, plan(), null));
  const roundRef = useRef(round);
  roundRef.current = round;
  const one = round.lv.pick === "one";
  const answer = round.groups.indexOf(round.left);

  /** 똑같아져서 함께 오르락내리락하는 중 */
  const [won, setWonState] = useState(false);
  const wonRef = useRef(false);
  const setWon = (v: boolean) => {
    wonRef.current = v;
    setWonState(v);
  };
  /** 고른 무리 */
  const [picked, setPickedState] = useState<number | null>(null);
  const pickedRef = useRef<number | null>(null);
  const setPicked = (v: number | null) => {
    pickedRef.current = v;
    setPickedState(v);
  };
  /** 오른쪽에 탔거나 타러 가는 친구들 */
  const [riding, setRiding] = useState<string[]>([]);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [glowFriend, setGlowFriend] = useState<string | null>(null);
  const [glowGroup, setGlowGroup] = useState<number | null>(null);
  const [posts, setPosts] = useState<"none" | "up" | "down">(round.lv.posts ? "up" : "none");
  const [words, setWords] = useState<SeesawWord[]>([]);
  /** 시소가 한쪽으로 쿵 내려간 참 (병아리의 말풍선) */
  const [tipped, setTipped] = useState(false);
  const [finger, setFinger] = useState(false);

  const simRef = useRef<Seesaw | null>(null);
  if (!simRef.current) simRef.current = new Seesaw();
  const sim = simRef.current;

  const [chickMood, flashChick] = useMood(won ? "cheer" : "idle");

  /** 이번 판에 다르게 고른 횟수 · 가만히 있어서 받은 도움 */
  const tries = useRef(0);
  const hints = useRef(0);
  /** 이번 판에 태우고 내리고 바꾼 횟수 (막 두드리다 맞은 판인지 본다) */
  const moves = useRef(0);
  /** 고른 무리가 다 앉아서 판정했다 · 다르게 고른 것으로 셌다 · "우리가 더 많아!" 를 말했다 */
  const judged = useRef(false);
  const counted = useRef(false);
  const boasted = useRef(false);
  /** 태울 친구를 빛나게 도와주는 중 */
  const helping = useRef(false);
  const touched = useRef(false);
  const wordId = useRef(0);
  const taps = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const overTimer = useRef<number | null>(null);
  /** 지금 고른 무리에게 이어질 일 (다른 무리를 누르면 취소한다) */
  const soonTimers = useRef<number[]>([]);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const homes = one ? round.groups[0] : round.groups.length;
  const layout = useMemo(() => (ready ? seesawLayout(box.w, box.h, homes, one) : null), [ready, box.w, box.h, homes, one]);
  useLayoutEffect(() => {
    sim.layout = layout;
  }, [sim, layout]);

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  const soon = (ms: number, fn: () => void) => {
    soonTimers.current.push(after(ms, fn));
  };
  const dropSoon = () => {
    soonTimers.current.forEach((t) => window.clearTimeout(t));
    soonTimers.current = [];
  };

  const idsOf = (bs: SeesawBody[]) => bs.map((b) => b.f.id);
  const groupIds = (g: number) => roundRef.current.friends.filter((f) => f.side === "R" && f.group === g).map((f) => f.id);

  /** 표정을 바꾼다 (ms 가 있으면 잠깐만) */
  const face = (ids: string[], mood: Mood, ms?: number) => {
    setMoods((m) => ({ ...m, ...Object.fromEntries(ids.map((id) => [id, mood])) }));
    if (ms)
      after(ms, () =>
        setMoods((m) => ({ ...m, ...Object.fromEntries(ids.filter((id) => m[id] === mood).map((id) => [id, "idle" as Mood])) })),
      );
  };

  /** 무대의 (x, y) 에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };

  const write = (w: Omit<SeesawWord, "id">, ms: number) => {
    const id = ++wordId.current;
    setWords([{ ...w, id }]);
    after(ms, () => setWords((list) => list.filter((v) => v.id !== id)));
  };

  /** 앞의 말(칭찬 등)이 끝난 뒤에. 그 전에 아이가 누르기 시작했으면 하지 않는다 */
  const askWhenQuiet = (minMs: number, text: string) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (touched.current || wonRef.current) return;
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else speak(text, { pitch: 1.25 });
      });
    tick(minMs);
  };

  /* ---------- 도와주기 ---------- */

  /** 태울 친구(똑같은 무리)를 빛나게 한다. 다 태웠으면 끈다 */
  const light = () => {
    const r = roundRef.current;
    if (!helping.current || wonRef.current) return;
    if (r.lv.pick === "group") {
      setGlowGroup(pickedRef.current === null ? r.groups.indexOf(r.left) : null);
      return;
    }
    const next = sim.riders().length < r.left ? sim.waiting().sort((a, b) => a.f.index - b.f.index)[0] : undefined;
    setGlowFriend(next?.f.id ?? null);
  };

  const scheduleIdle = () => {
    drop(idleTimer);
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = after(HINT_WAIT_MS, () => {
      const r = roundRef.current;
      if (wonRef.current) return;
      // 너무 많이 태운 판은 마지막에 탄 친구가 따로 알려 준다
      if (pickedRef.current !== null || sim.riders().length > r.left) {
        scheduleIdle();
        return;
      }
      hints.current += 1;
      report.idle();
      // 첫 번째는 다시 부탁하고, 두 번째는 태울 친구가 빛난다
      if (hints.current >= 2) helping.current = true;
      light();
      sim.hop(idsOf(sim.waiting()), 4);
      speak(helping.current ? P.seesawGlow : P.seesawAsk, { pitch: 1.25 });
      scheduleIdle();
    });
  };

  /** 탄 친구 하나가 기다리는 자리로 내려간다 */
  const getOff = (id: string) => {
    sim.leave([id]);
    playErase();
    setRiding((ids) => ids.filter((x) => x !== id));
  };

  /** 너무 많이 탔으면: 마지막에 탄 친구가 빛나며 "나 내릴래!" · 한참 뒤에는 저절로 내린다 */
  const watchOver = (ms: number) => {
    drop(overTimer);
    const r = roundRef.current;
    if (r.lv.pick !== "one" || sim.riders().length <= r.left) {
      boasted.current = false;
      setTipped(false);
      if (!helping.current) setGlowFriend(null);
      return;
    }
    overTimer.current = after(ms, () => {
      const last = sim.riders().pop();
      if (!last || wonRef.current || sim.riders().length <= r.left) return;
      // 넘치게 태웠다가 스스로 내려 주면 잘한 것이다. 이렇게 알려 주어야 했을 때만 어려워한 것으로 친다
      report.miss();
      setGlowFriend(last.f.id);
      sim.hop([last.f.id], 4.6);
      speak(saidBy(SEESAW_FRIENDS[r.who.R], P.seesawOff), { pitch: 1.35 });
      overTimer.current = after(OVER_LEAVE_MS, () => {
        if (wonRef.current || sim.riders().length <= r.left) return;
        getOff(last.f.id);
        watchOver(OVER_MS);
      });
    });
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    touched.current = true;
    setFinger(false);
    sim.touch();
    scheduleIdle();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    sim.setRound(round.friends, { one, loose: round.lv.loose, held: round.lv.posts });
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    prefetchSpeech([
      P.seesawAsk,
      P.seesawGlow,
      ...P.seesawSame,
      ...saidBy(SEESAW_FRIENDS[r.who.L], P.seesawMore),
      ...saidBy(SEESAW_FRIENDS[r.who.R], [P.seesawMore, P.seesawOff]),
    ]);
    helping.current = r.plan.guided;
    light();
    // 도전 판은 북소리 뒤에
    askWhenQuiet((r.id === 0 ? 350 : 600) + (r.plan.challenge ? 700 : 0), r.plan.guided ? P.seesawGlow : r.id === 0 ? P.seesawIntro : P.seesawAsk);
    if (r.id === 0 && r.lv.pick === "one" && !r.plan.guided) after(1500, () => setFinger(!touched.current));
    scheduleIdle();
    return () => {
      drop(idleTimer);
      drop(overTimer);
    };
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    sim.clear();
    after(CLEAR_MS, () => {
      clearAll();
      drop(idleTimer);
      drop(overTimer);
      soonTimers.current = [];
      guard.resetRound();
      tries.current = 0;
      hints.current = 0;
      moves.current = 0;
      taps.current = 0;
      judged.current = false;
      counted.current = false;
      boasted.current = false;
      helping.current = false;
      touched.current = false;
      setWon(false);
      setPicked(null);
      setRiding([]);
      setMoods({});
      setGlowFriend(null);
      setGlowGroup(null);
      setWords([]);
      setTipped(false);
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
      setPosts(r.lv.posts ? "up" : "none");
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 누르기 ---------- */

  /** 태우지 않는 친구를 눌렀을 때: 제자리에서 폴짝 (못 누른 것처럼 보이지 않게) */
  const hello = (ids: string[]) => {
    sim.hop(ids, 4);
    playTap();
    face(ids, "happy", 600);
  };

  /** 오르락내리락하는 동안 누르면 다 같이 폴짝 */
  const cheerTap = () => {
    sim.hop(idsOf([...sim.seated("L"), ...sim.seated("R")]), 4.6);
    playNote(taps.current++);
  };

  const onFriend = (id: string) => {
    const r = roundRef.current;
    const b = sim.body(id);
    if (!b) return;
    if (r.lv.pick === "group" && b.f.side === "R") {
      onGroup(b.f.group);
      return;
    }
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    if (b.f.side === "L") {
      hello([id]);
      return;
    }
    // 보고 멈춰야 하는 단계가 아니면(같이 하는 판도) 똑같아질 때까지만 타고, 탄 친구는 내리지 않는다
    const free = r.lv.watch && !r.plan.guided;
    const aboard = b.at === "seat" || (b.at === "air" && b.to === "seat");
    if (aboard ? !free : sim.riders().length >= (free ? SEESAW_MOST : r.left)) {
      hello([id]);
      return;
    }
    if (!guard.accept()) {
      hello([id]);
      return;
    }
    moves.current += 1;
    fx.haptic(12);
    if (aboard) {
      getOff(id);
    } else {
      sim.board([id]);
      playJump();
      setRiding((ids) => [...ids, id]);
      face([id], "happy", 700);
    }
    watchOver(OVER_MS);
    light();
  };

  /** 다르게 고른 것을 센다 (한 번 고른 것에 한 번만) */
  const countMiss = () => {
    if (counted.current) return;
    counted.current = true;
    tries.current += 1;
    report.miss();
  };

  /** 시소에 탄 무리를 돗자리로 돌려보낸다 */
  const recall = () => {
    const g = pickedRef.current;
    if (g === null) return;
    const ids = groupIds(g);
    sim.leave(ids);
    face(ids, "idle");
    playErase();
    setPicked(null);
    setRiding([]);
    setTipped(false);
  };

  const onGroup = (g: number) => {
    const r = roundRef.current;
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    const now = pickedRef.current;
    const decided = now !== null && judged.current && r.groups[now] === r.left;
    if (now === g || decided || (r.plan.guided && r.groups[g] !== r.left) || !guard.accept()) {
      hello(groupIds(g));
      return;
    }
    // 받침이 빠지기 전에 다른 무리로 바꿔도, 다 앉은 다음이면 고른 것이다 (막 바꾸다 맞는 것을 한 번에 맞힌 것으로 치지 않게)
    if (now !== null && judged.current) countMiss();
    dropSoon();
    recall();
    if (r.lv.posts) {
      sim.held = true;
      setPosts("up");
    }
    moves.current += 1;
    judged.current = false;
    counted.current = false;
    boasted.current = false;
    setPicked(g);
    setGlowGroup(null);
    const ids = groupIds(g);
    sim.board(ids);
    setRiding(ids);
    face(ids, "happy", 900);
    playJump();
    fx.haptic(12);
  };

  /* ---------- 시소가 알려 주는 일 ---------- */

  /** 고른 무리가 다 앉았다: 똑같으면 저절로 평평해지고(onLevel), 다르면 보여 준 다음에 돌려보낸다 */
  const onReady = () => {
    const r = roundRef.current;
    const g = pickedRef.current;
    if (wonRef.current || g === null || judged.current) return;
    judged.current = true;
    const diff = r.groups[g] - r.left;
    const wait = r.lv.posts ? DRUM_MS : 0;
    if (r.lv.posts) {
      playDrumRoll();
      soon(DRUM_MS, () => {
        sim.held = false;
        setPosts("down");
        playPop(4);
        fx.haptic(16);
      });
    } else if (diff < 0) {
      sim.nudge();
    }
    if (diff === 0) return;
    soon(wait, countMiss);
    soon(wait + WRONG_SHOW_MS, () => {
      recall();
      if (r.lv.posts)
        soon(420, () => {
          sim.held = true;
          setPosts("up");
        });
      // 무리가 둘뿐이면 한 번, 셋이면 두 번 다르게 고른 다음부터 똑같은 무리가 빛난다 (말은 빛나기 시작할 때만)
      if (!helping.current && tries.current >= (r.groups.length > 2 ? 2 : 1)) {
        helping.current = true;
        speak(P.seesawGlow, { pitch: 1.25 });
      }
      light();
    });
  };

  /** 한쪽이 바닥에 쿵: 가벼운 쪽은 슝 떠오르고, 무거운 쪽 친구들이 "우리가 더 많아!" */
  const onBump = (heavy: SeesawSide, power: number) => {
    const r = roundRef.current;
    const l = sim.layout;
    if (!l || wonRef.current) return;
    const at = sim.seatAt(heavy, 0, 0);
    if (power > 0.1) {
      playThud(power);
      fx.haptic(Math.round(10 + power * 20));
      burst(at.x, at.y + l.s * 0.3, "pop", { count: 4 + Math.round(power * 5), color: "#d9c79a" });
    }
    const lightSide = sim.seated(heavy === "L" ? "R" : "L");
    if (lightSide.length > 0 && power > 0.1) {
      playWhoosh();
      face(idsOf(lightSide), "surprised", 620);
      if (power > 0.3) fx.shake(power * 0.8, boxRef.current);
    }
    // 왼쪽만 타고 있을 때와, 한 명씩 태우는 중에 아직 모자랄 때는 말하지 않는다
    const tell = r.lv.pick === "one" ? heavy === "R" : judged.current && pickedRef.current !== null;
    if (!tell || boasted.current) return;
    boasted.current = true;
    setTipped(true);
    flashChick("surprised", 900);
    if (r.lv.pick === "one") watchOver(OVER_MS);
    face(idsOf(sim.seated(heavy)), "happy", 1300);
    speak(saidBy(SEESAW_FRIENDS[r.who[heavy]], P.seesawMore), { pitch: 1.35 });
    const top = sim.crown(heavy);
    if (top) write({ text: P.seesawMore, x: top.x, y: top.y, side: heavy }, 1500);
  };

  /** 똑같다! 함께 오르락내리락 */
  const onLevel = () => {
    const r = roundRef.current;
    const l = sim.layout;
    if (!l || wonRef.current) return;
    setWon(true);
    drop(idleTimer);
    drop(overTimer);
    dropSoon();
    setFinger(false);
    setTipped(false);
    setGlowFriend(null);
    setGlowGroup(null);
    sim.ride();
    face(idsOf([...sim.seated("L"), ...sim.seated("R")]), "cheer");
    face(idsOf(sim.waiting()), "happy");
    playDing();
    fx.haptic([10, 40, 10]);
    burst(l.cx, l.cy - l.s * 1.3, "stars", { count: 9 });
    write({ text: "똑같다!", x: l.cx, y: l.cy - l.s * 3 }, 2000);
    const line = P.seesawSame[r.id % P.seesawSame.length];
    speak(line, { pitch: 1.25 });
    const doneAt = Math.min(1500, speakDuration(line) + 60);
    // 막 두드리다가 맞은 판은 별은 주되 단계 기록에는 넣지 않는다 (한 명씩: 태울 수보다 네 번 넘게 더 태우고 내렸을 때,
    // 무리: 앉기도 전에 두 번 넘게 바꿨을 때)
    const mashed = guard.isMashing() || moves.current - tries.current > (r.lv.pick === "one" ? r.left + 4 : 2);
    after(doneAt, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(Math.max(RIDE_MS, doneAt + 1200), nextRound);
  };

  // 시소는 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  sim.on = {
    seat: (b, seated) => {
      if (!wonRef.current) playPop(seated);
      if (b.f.side === "R") fx.haptic(8);
    },
    ready: onReady,
    bump: onBump,
    level: onLevel,
    beat: (n) => playNote(n % 2 ? 0 : 1),
  };

  /* ---------- 그리기 ---------- */

  const pointAt = finger && one ? layout?.homes[0] : undefined;

  return (
    <GameFrame scene="park" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="기우뚱 시소" emoji="🛝🐻" />

      {/* 병아리가 부탁한다 (가로 화면은 기다리는 친구들 위에) */}
      <div className="pointer-events-none relative z-10 flex shrink-0 items-center justify-center gap-3 px-3 pt-1 short:absolute short:right-3 short:top-[4.9rem] short:gap-2 short:p-0">
        <Chick mood={chickMood} className="text-5xl sm:text-6xl short:text-3xl" />
        <SpeechBubble
          tail="left"
          className="break-keep text-center text-2xl sm:text-3xl short:px-4 short:py-1.5 short:text-lg"
        >
          {won ? <span className="text-emerald-600">똑같다!</span> : tipped ? "기우뚱!" : P.seesawAsk}
        </SpeechBubble>
      </div>

      <div
        ref={boxRef}
        data-phase={won ? "win" : "play"}
        data-round={round.id}
        data-left={round.left}
        data-on={riding.length}
        data-answer={answer}
        onPointerDown={(e) => {
          // 오르락내리락하는 동안은 빈 곳을 눌러도 폴짝
          if (won && e.target === e.currentTarget.firstElementChild) cheerTap();
        }}
        className="relative isolate min-h-0 w-full flex-1"
      >
        {layout ? (
          <SeesawScene
            sim={sim}
            layout={layout}
            roundId={round.id}
            friends={round.friends}
            groups={one ? null : round.groups}
            moods={moods}
            riding={riding}
            glowFriend={glowFriend}
            glowGroup={glowGroup}
            picked={picked}
            posts={posts}
            cheer={won}
            words={words}
            onFriend={onFriend}
            onGroup={onGroup}
          />
        ) : null}
        <AnimatePresence>
          {pointAt && layout ? (
            <motion.span
              key="finger"
              className="pointer-events-none absolute text-5xl drop-shadow-lg sm:text-6xl short:text-4xl"
              style={{ left: pointAt.x, top: pointAt.y - layout.wait * 0.45, x: "-42%", zIndex: 45 }}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: [20, 2, 20] }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
            >
              <Glyph emoji="👆" />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </GameFrame>
  );
}
