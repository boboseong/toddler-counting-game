import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playDip,
  playFanfare,
  playFoam,
  playGiggle,
  playGurgle,
  playJump,
  playPeep,
  playPop,
  playQuack,
  playSplash,
  playWaterStep,
  playWhoosh,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { BATHER_NAMES, HINT_WAIT_MS, bathLevel, bathPlan, pick, shuffle, type BathLevel, type BathPlan } from "../lib/data";
import { saidBy } from "../lib/voices";
import { BathRoom, bathLayout, markY } from "../lib/bath";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import type { Mood } from "../art/types";
import { Chick } from "../art/Chick";
import { BATH_WATERS, BathScene, type BathFriend } from "../art/bath";
import type { DuckMood } from "../art/numDuck";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 첨벙첨벙 목욕탕 (하나 더, 하나 빼기).
 * 동물 친구 셋이 목욕을 하고 물은 3번 눈금까지 차 있다. 한 명이 판자로 달려오면 병아리가 "하나 더!" 하고,
 * 아이는 둥둥 뜰 것 같은 숫자 오리를 누른다. 오리는 제 숫자의 눈금 자리로 뛰어들고, 친구가 풍덩 들어오면
 * 물이 꼭 한 칸 올라와 4번 오리가 둥실 뜬다. 한 명이 사다리로 나가면 물이 한 칸 내려간다.
 *
 * 다른 오리를 눌러도 그 오리가 그대로 해 본다. 5번 오리는 물이 모자라 선반에 앉아 있고, 2번 오리는 물속에 잠긴다.
 * 몇 칸이 모자라는지(넘치는지)가 그대로 보이고, 맞는 오리가 빛나서 이어 간다. "틀렸다" 고 말하지 않는다.
 *
 * 말은 누르기 전에 한마디("하나 더!"), 누른 뒤에 한마디("넷!")뿐이다. 이어서 하면 "셋! 하나 더! 넷! 하나 빼기! 셋!" 이 된다.
 * 기다리게 하는 잠금은 없다. 물속 친구를 누르면 하나씩 세어 볼 수 있다.
 */

interface Step {
  op: 1 | -1;
  from: number;
  to: number;
  friend: BathFriend;
}

interface Round {
  id: number;
  plan: RoundPlan;
  lv: BathLevel;
  story: BathPlan;
  lo: number;
  hi: number;
  friends: BathFriend[];
  steps: Step[];
  water: number;
}

/** 판을 시작해서 첫 친구가 올 때까지 (처음 몇인지 듣는 만큼) */
const FIRST_MS = 1250;
/** 맞는 오리가 뜬 때부터 다음 친구가 올 때까지 */
const NEXT_MS = 1250;
/** 거품이 차오르는 시간 · 터지는 시간 */
const FOAM_MS = 620;
const CLEAR_MS = 480;
/** 가만히 있으면: 한 번 더 말하고 → (HINT_WAIT_MS) 빛나고 → 손가락으로 가리키고 → 마지막으로 한 번 더 */
const REPEAT_MS = 8000;
const POINT_MS = 9000;
const PARTY_MS = 3000;
const MIST_MS = 320;
/** 이만큼 안 세면 머리 위의 숫자를 지운다 */
const TAG_MS = 4200;

function makeRound(level: number, plan: RoundPlan, prev: Round | null, again: { from: number; op: 1 | -1 } | null): Round {
  const lv = bathLevel(level);
  const story = bathPlan(lv, prev?.story, again);
  const id = prev ? prev.id + 1 : 0;
  // 앞 판에 나온 친구들은 되도록 뒤로 미룬다
  const was = new Set(prev?.friends.map((f) => f.who));
  const everyone = shuffle(BATHER_NAMES.map((_, i) => i)).sort((a, b) => Number(was.has(a)) - Number(was.has(b)));
  const invite = () => {
    const who = everyone.shift() ?? 0;
    return { id: `${id}-${who}`, who, towel: Math.floor(Math.random() * 5) };
  };
  const friends = Array.from({ length: story.start }, invite);
  // 나갈 때는 맨 나중 자리의 친구가 나간다 (남은 친구들의 줄이 흐트러지지 않게)
  const tub = [...friends];
  const steps = story.ops.map((op): Step => {
    const from = tub.length;
    const friend = op > 0 ? invite() : tub.pop()!;
    if (op > 0) tub.push(friend);
    return { op, from, to: from + op, friend };
  });
  return {
    id,
    plan,
    lv,
    story,
    lo: Math.min(...story.seats),
    hi: Math.max(...story.seats),
    friends,
    steps,
    water: pick(BATH_WATERS.map((_, i) => i), prev?.water),
  };
}

const callOf = (s: Step) => (s.op > 0 ? P.bathMore : P.bathLess);

export default function BathGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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

  const roomRef = useRef<BathRoom | null>(null);
  if (!roomRef.current) roomRef.current = new BathRoom();
  const room = roomRef.current;

  const [friends, setFriends] = useState(round.friends);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [tags, setTags] = useState<Record<string, number>>({});
  const [ducks, setDucks] = useState<Record<number, DuckMood>>({ [round.story.start]: "float" });
  const [foam, setFoam] = useState(false);
  const [glow, setGlow] = useState<number | null>(null);
  const [point, setPoint] = useState(false);
  const [gap, setGap] = useState<{ from: number; to: number } | null>(null);
  /** 병아리의 말풍선. ask 는 누르기 전의 말, 아니면 몇이 되었는지 */
  const [say, setSay] = useState<{ key: number; text: string; more?: string } | null>(null);
  const [phase, setPhase] = useState<"start" | "ask" | "move" | "fix" | "win">("start");
  const [turn, setTurn] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [chickMood, flashChick] = useMood(phase === "win" ? "cheer" : "idle");

  /** 판이 도는 동안의 값 (그림을 다시 그리지 않는다) */
  const fresh = () => ({
    turn: 0,
    phase: "start" as "start" | "ask" | "move" | "fix" | "win",
    /** 고른 오리 */
    choice: 0,
    foam: false,
    nags: 0,
    calledAt: 0,
    /** 부르는 말이 끝나는 때 */
    callEnd: 0,
    tags: 0,
    again: null as { from: number; op: 1 | -1 } | null,
  });
  const live = useRef(fresh());
  const now = live.current;
  const says = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const tagTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const crowd = round.hi > 5;
  const layout = useMemo(() => (ready ? bathLayout(box.w, box.h, round.lo, round.hi, crowd) : null), [ready, box.w, box.h, round.lo, round.hi, crowd]);

  useLayoutEffect(() => {
    room.fill(round.friends.map((f) => f.id), round.story.seats, round.story.start);
  }, [room, round]);
  useLayoutEffect(() => {
    if (layout) room.place(layout);
  }, [room, layout, round]);

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  const go = (p: typeof now.phase) => {
    now.phase = p;
    setPhase(p);
  };
  const step = () => roundRef.current.steps[now.turn];
  const mood = (id: string, m: Mood) => setMoods((v) => ({ ...v, [id]: m }));
  const duckMood = (n: number, m: DuckMood) => setDucks((v) => ({ ...v, [n]: m }));
  const bubble = (text: string, more?: string) => setSay({ key: ++says.current, text, more });
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };
  const clearTags = () => {
    drop(tagTimer);
    now.tags = 0;
    setTags({});
  };
  const cover = (on: boolean) => {
    if (now.foam === on) return;
    now.foam = on;
    setFoam(on);
    playFoam(on);
    if (on) clearTags();
  };
  /** 하던 말이 끝나면 (길어도 extra 까지만 기다린다) */
  const whenQuiet = (ms: number, act: () => void, extra = 2500) => {
    const until = performance.now() + ms + extra;
    const tick = (wait: number) =>
      after(wait, () => {
        if (isSpeaking() && performance.now() < until) tick(70);
        else act();
      });
    tick(ms);
  };

  /* ---------- 부르기 ---------- */

  /** 병아리의 한마디: 하나 더! · 하나 빼기! */
  const call = (more?: string) => {
    now.calledAt = performance.now();
    const text = callOf(step());
    bubble(text, more);
    flashChick("talk", 900);
    speak(text, { pitch: 1.25 });
    now.callEnd = performance.now() + speakDuration(text);
  };

  const waitIdle = () => {
    drop(idleTimer);
    const k = now.nags;
    if (k > 3) return;
    idleTimer.current = after([REPEAT_MS, HINT_WAIT_MS - REPEAT_MS, POINT_MS, POINT_MS][k], () => {
      if (now.phase === "fix") {
        // 빛나는 오리만 누르면 되는 때: 말없이 가리킨다
        now.nags += 1;
        setPoint(true);
        room.pokeDuck(step().to);
        waitIdle();
        return;
      }
      if (now.phase !== "ask") return;
      now.nags += 1;
      if (k >= 1) {
        report.idle(step().to);
        setGlow(step().to);
      }
      if (k >= (roundRef.current.plan.guided ? 0 : 2)) setPoint(true);
      call();
      waitIdle();
    });
  };

  /** 다음 친구가 들어오려 한다 · 나가려 한다. 나타나자마자 오리를 고를 수 있다 */
  const ask = () => {
    const r = roundRef.current;
    const s = step();
    if (!s) return;
    now.nags = 0;
    setTurn(now.turn);
    clearTags();
    if (s.op > 0) {
      setFriends((v) => [...v, s.friend]);
      mood(s.friend.id, "happy");
      room.arrive(s.friend.id);
      playJump();
    } else {
      room.toLadder(s.friend.id);
      mood(s.friend.id, "cheer");
      playDip(0.3);
    }
    go("ask");
    // 놀이에 들어와 첫 판의 처음에만 무엇을 고르는지 묻는다
    const first = r.id === 0 && now.turn === 0;
    call(first ? P.bathIntro : undefined);
    if (first) {
      whenQuiet(500, () => {
        if (now.phase !== "ask" || now.turn > 0) return;
        flashChick("talk", 1500);
        speak(P.bathIntro, { pitch: 1.25 });
      });
    }
    // 처음 해 보는 아이의 첫 오리는 바로 빛나서 알려 준다
    if (r.plan.guided || (levelRef.current === 1 && first)) setGlow(s.to);
    // 벤치의 오리들이 "나 불러!" 하고 차례로 들썩인다
    r.story.seats.forEach((n, i) =>
      after(520 + i * 80, () => {
        if (now.phase === "ask" && room.duck(n)?.at === "bench") room.pokeDuck(n, 0.62);
      }),
    );
    waitIdle();
  };

  /** 거품이 덮는 단계에서는 거품이 다 찬 다음에 */
  const askSoon = (ms: number) => {
    const { lv } = roundRef.current;
    if (!lv.foam) {
      whenQuiet(ms, ask);
      return;
    }
    whenQuiet(ms, () => {
      if (lv.foam === "all") {
        // 지금 수의 오리도 벤치로 돌아온다: 몇이었는지 기억해 둔다
        const n = room.count;
        room.dropDuck(n);
        duckMood(n, "sit");
      }
      cover(true);
      after(FOAM_MS, ask);
    });
  };

  /* ---------- 판 시작 ---------- */

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided, r.steps[0].to);
    prefetchSpeech([
      P.count(r.story.start),
      ...r.steps.map((s) => P.count(s.to)),
      P.bathMore,
      P.bathLess,
      ...(r.id === 0 ? [P.bathIntro] : []),
      ...saidBy(BATHER_NAMES[lastIn(r).who], P.bathAhh),
    ]);
    // 도전 판은 북소리 뒤에
    const late = r.plan.challenge ? 700 : 0;
    after((r.id === 0 ? 420 : 260) + late, () => {
      if (now.phase !== "start") return;
      bubble(P.count(r.story.start));
      flashChick("talk", 700);
      speak(P.count(r.story.start), { pitch: 1.25 });
      room.pokeDuck(r.story.start, 0.8);
      r.friends.forEach((f, i) => after(i * 60, () => room.poke(f.id, 0.5)));
    });
    askSoon(FIRST_MS + late);
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    const next = makeRound(levelRef.current, planRef.current(), roundRef.current, now.again);
    setLeaving(true);
    playWhoosh();
    after(MIST_MS, () => {
      clearAll();
      guard.resetRound();
      idleTimer.current = null;
      tagTimer.current = null;
      live.current = fresh();
      setFriends(next.friends);
      setMoods({});
      setTags({});
      setDucks({ [next.story.start]: "float" });
      setFoam(false);
      setGlow(null);
      setPoint(false);
      setGap(null);
      setSay(null);
      setPhase("start");
      setTurn(0);
      setLeaving(false);
      roundRef.current = next;
      setRound(next);
    });
  };

  /* ---------- 오리 고르기 ---------- */

  /** 오리가 제 눈금으로 뛰어들고, 물에 떠 있던 오리는 벤치로 돌아간다 */
  const choose = (n: number) => {
    const s = step();
    drop(idleTimer);
    clearTags();
    now.choice = n;
    go("move");
    setGlow(null);
    setPoint(false);
    setSay(null);
    if (n !== s.to) {
      report.wrong(n, s.to);
      report.miss(s.to);
      now.again = { from: s.from, op: s.op };
    }
    room.pickDuck(n);
    if (n !== s.from) {
      room.dropDuck(s.from);
      duckMood(s.from, "sit");
    }
    playPop(n);
    fx.haptic(12);
  };

  /** 오리가 선반에 닿았다: 이제 친구가 들어가거나 나온다. 물에 뜰 자리인지는 그다음에 알게 된다 */
  const onShelf = (n: number) => {
    const s = step();
    if (!s) return;
    if (now.phase === "move" && n === now.choice) {
      duckMood(n, n > s.from ? "dry" : n < s.from ? "deep" : "sit");
      if (n < s.from) playGurgle();
      after(140, () => {
        if (s.op > 0) room.dive(s.friend.id);
        else {
          room.climb(s.friend.id);
          mood(s.friend.id, "happy");
        }
      });
    } else if (now.phase === "fix" && n === s.to) {
      settle(n);
    }
  };

  /** 친구가 물에 들어왔다 · 물에서 나왔다: 물이 꼭 한 칸 움직인다 */
  const moved = (id: string, inside: boolean) => {
    const s = step();
    if (!s || s.friend.id !== id) return;
    if (inside) {
      playSplash(1);
      fx.haptic([18, 30, 12]);
      mood(id, "cheer");
      after(900, () => now.phase !== "win" && mood(id, "happy"));
    } else playDip(0.7);
    const covered = now.foam;
    if (covered) after(160, () => cover(false));
    after(covered ? CLEAR_MS : 90, () => playWaterStep(s.from, s.to));
    after(covered ? CLEAR_MS + 280 : 330, () => {
      bubble(P.count(s.to));
      flashChick("talk", 700);
      // 오리를 빨리 골라 "하나 빼기!" 가 아직 남았으면 끝까지 듣고 센다 (끊으면 "하나, 셋" 으로 들린다)
      speak(P.count(s.to), { pitch: 1.3, interrupt: performance.now() > now.callEnd });
    });
    after(covered ? CLEAR_MS + 420 : 560, () => {
      if (now.choice === s.to) settle(s.to);
      else miss();
    });
  };

  /** 물이 모자라거나 넘쳤다: 그만큼을 보여 주고, 맞는 오리가 빛난다 */
  const miss = () => {
    const s = step();
    const n = now.choice;
    duckMood(n, n > s.to ? "dry" : "deep");
    room.pokeDuck(n, 0.5);
    if (n < s.to) playGurgle();
    else playQuack(1);
    setGap({ from: s.to, to: n });
    flashChick("surprised", 900);
    go("fix");
    now.nags = 1;
    after(520, () => {
      if (now.phase !== "fix") return;
      setGlow(s.to);
      if (roundRef.current.plan.guided) setPoint(true);
    });
    waitIdle();
  };

  /** 맞는 오리가 둥실 떴다 */
  const settle = (n: number) => {
    drop(idleTimer);
    const l = room.layout;
    room.release(n);
    duckMood(n, "float");
    playQuack(n);
    flashChick("happy", 1200);
    if (l) burst(l.peg, markY(l, n) - l.t * 0.4, "stars", { count: 7, color: "#ffe27a" });
    setGlow(null);
    setPoint(false);
    setGap(null);
    go("move");
    now.turn += 1;
    if (step()) askSoon(NEXT_MS);
    else whenQuiet(900, finish);
  };

  /* ---------- 판 마치기 ---------- */

  const finish = () => {
    const r = roundRef.current;
    go("win");
    const mashed = guard.isMashing();
    clearTags();
    setSay(null);
    room.splashParty();
    r.story.seats.forEach((n) => duckMood(n, "float"));
    const swim = room.bathers.filter((b) => b.at === "tub");
    swim.forEach((b) => mood(b.id, "cheer"));
    playFanfare();
    flashChick("cheer", PARTY_MS);
    const l = room.layout;
    if (l) burst((l.tub.l + l.tub.r) / 2, l.tub.top + l.s * 0.4, "confetti", { count: 16 });
    // 물속 친구 하나가 기분 좋게 한마디
    const who = lastIn(r).who;
    const line = saidBy(BATHER_NAMES[who], P.bathAhh);
    after(500, () => speak(line, { pitch: 1.1, interrupt: false }));
    const doneAt = 500 + Math.min(2200, speakDuration(line) + 200);
    after(doneAt, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다). 막 두드리다가 맞은 판은 별만 준다
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(Math.max(PARTY_MS, doneAt + 900), nextRound);
  };

  /* ---------- 누르기 ---------- */

  const onDuck = (n: number) => {
    const d = room.duck(n);
    const s = step();
    if (!d) return;
    // 물에 들어간 오리는 꽥
    if (d.at !== "bench" || now.phase === "win") {
      room.pokeDuck(n);
      playQuack(n);
      fx.haptic(8);
      return;
    }
    if (now.phase === "fix" && s && n === s.to) {
      go("move");
      drop(idleTimer);
      setGlow(null);
      setPoint(false);
      setGap(null);
      room.pickDuck(n);
      const wrong = now.choice;
      room.dropDuck(wrong);
      duckMood(wrong, "sit");
      now.choice = n;
      now.phase = "fix";
      playPop(n);
      fx.haptic(12);
      return;
    }
    // 지금은 뛰어들지 않는 오리: 아직 부르지 않았을 때 · 같이 하는 판에서 빛나지 않는 오리. 못 누른 것처럼 보이지 않게 들썩인다
    const toy = now.phase !== "ask" || (roundRef.current.plan.guided && n !== s?.to);
    if (toy || !guard.accept()) {
      room.pokeDuck(n, 0.8);
      playQuack(n);
      fx.haptic(6);
      if (now.phase === "ask") waitIdle();
      return;
    }
    choose(n);
  };

  /** 친구를 누르면 하나씩 세어 준다 (판자에 선 친구까지 세면 답이 된다) */
  const onFriend = (id: string) => {
    const b = room.bather(id);
    if (!b) return;
    if (now.foam && b.at === "tub") {
      onWater(b.x);
      return;
    }
    room.poke(id);
    fx.haptic(8);
    const countable = (b.at === "tub" || b.at === "board") && now.phase !== "win";
    if (!countable || tags[id]) {
      playGiggle(b.slot);
      return;
    }
    now.tags += 1;
    const n = now.tags;
    setTags((v) => ({ ...v, [id]: n }));
    playPop(n);
    speak(P.count(n), { pitch: 1.35 });
    drop(tagTimer);
    tagTimer.current = after(TAG_MS, clearTags);
    if (now.phase === "ask") waitIdle();
  };

  const onWater = (x: number) => {
    if (now.foam) {
      playFoam(false);
      const l = room.layout;
      if (l) burst(x, (l.tub.top + l.h) / 2, "pop", { count: 6, color: "#ffffff" });
      return;
    }
    room.splash(x, 0.34);
    playDip(0.3);
  };

  /** 병아리를 누르면 한 번 더 말해 준다 */
  const onChick = () => {
    if (now.phase === "ask" && performance.now() - now.calledAt > 700) {
      call();
      waitIdle();
    } else if (now.phase !== "ask") {
      playPeep();
      flashChick("happy", 700);
    }
  };

  room.on = {
    leap: () => playJump(),
    land: (b) => moved(b.id, true),
    out: (b) => moved(b.id, false),
    shelf: (d) => onShelf(d.n),
    beat: () => playDip(0.24),
  };

  // 걸어 나간 친구는 화면에서 뺀다 (다음 판에 다시 올 수 있다)
  useEffect(() => {
    if (phase !== "ask") return;
    setFriends((v) => {
      const left = v.filter((f) => room.bather(f.id));
      return left.length === v.length ? v : left;
    });
  }, [phase, turn, room]);

  /* ---------- 그리기 ---------- */

  const l = layout;
  const s = round.steps[Math.min(turn, round.steps.length - 1)];
  // 두 줄이면(첫 판) 말풍선이 위의 별 항아리에 가리지 않게 조금 작게
  const size = l ? Math.min(l.bubble.h * (say?.more ? 0.46 : 0.6), (l.bubble.w - 28) / 4.5, 64) : 20;

  return (
    <GameFrame scene="bath" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="첨벙첨벙 목욕탕" emoji="🛁" shortTitle={false} />
      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-turn={turn}
        data-from={s.from}
        data-op={s.op}
        data-answer={phase === "ask" || phase === "fix" ? s.to : ""}
        data-ops={round.story.ops.join(",")}
        data-start={round.story.start}
        data-guided={round.plan.guided || undefined}
        data-foam={foam}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {l ? (
          <>
            <BathScene
              room={room}
              layout={l}
              water={BATH_WATERS[round.water]}
              roundId={round.id}
              friends={friends}
              moods={moods}
              tags={tags}
              seats={round.story.seats}
              ducks={ducks}
              marks={round.lv.marks}
              crowd={crowd}
              foam={foam}
              glow={glow}
              point={point}
              gap={gap}
              leaving={leaving}
              onFriend={onFriend}
              onDuck={onDuck}
              onWater={onWater}
            />
            <button
              aria-label="병아리"
              data-chick
              onPointerDown={onChick}
              className="absolute z-[42] block leading-none"
              style={{ left: l.chick.x - l.chick.s / 2, top: l.chick.y - l.chick.s, width: l.chick.s, height: l.chick.s, fontSize: l.chick.s, touchAction: "manipulation" }}
            >
              <Chick mood={chickMood} />
            </button>
            {say ? (
              <div
                className="pointer-events-none absolute z-[43] flex items-center"
                style={{ left: l.bubble.x, top: l.bubble.y, width: l.bubble.w, height: l.bubble.h }}
              >
                <SpeechBubble key={say.key} tail="left" className="whitespace-nowrap px-3! py-1.5! text-center">
                  <span className="block leading-tight" style={{ fontSize: size }}>
                    {say.text}
                  </span>
                  {say.more ? (
                    <span className="block leading-tight text-slate-500" style={{ fontSize: Math.min(size * 0.5, (l.bubble.w - 28) / 9.4) }}>
                      {say.more}
                    </span>
                  ) : null}
                </SpeechBubble>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </GameFrame>
  );
}

/** 판이 끝날 때 물속에 있는 친구 (마지막 한마디를 할 친구) */
function lastIn(r: Round): BathFriend {
  const tub = [...r.friends];
  r.steps.forEach((s) => (s.op > 0 ? tub.push(s.friend) : tub.pop()));
  return tub[tub.length - 1];
}
