import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import {
  isSpeaking,
  playBonk,
  playChomp,
  playDing,
  playFlail,
  playFloat,
  playHat,
  playJump,
  playLand,
  playNote,
  playPeep,
  playPop,
  playRoll,
  playSlide,
  playSlosh,
  playSplash,
  playSquish,
  playStrain,
  playStretch,
  playTap,
  playThud,
  playWhoosh,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { HINT_WAIT_MS, compareLevel, pick, shuffle, type CompareLevel } from "../lib/data";
import {
  CompareStage,
  compareFriends,
  compareLayout,
  type CompareCue,
  type CompareDash,
  type CompareFace,
  type CompareFriend,
  type ComparePlace,
} from "../lib/compare";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { useBuddy } from "../components/buddy";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { COMPARE_LOOKS, CompareScene } from "../art/compare";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";

/*
 * 누가 도와줄까? (길이 · 키 · 크기 · 무게 · 넓이 견주기. 숫자는 나오지 않는다).
 * 병아리가 단짝(고른 스티커 친구)과 길을 가다가 개울 · 사과나무 · 굴 · 높은 언덕 · 연이 걸린 나무 · 연못을 만난다.
 * 풀밭에는 한 가지만 다른 친구들이 기다리고, 누른 친구가 정말로 가서 해 본다:
 * - 긴 강아지는 앞발이 건너편에 닿아 다리가 되고, 짧은 강아지는 허우적거리다가 물에 코를 박는다.
 *   틀렸다고 하지 않고 되고 안 되는 까닭만 말한다 ("길어서 닿았다!" · "짧아서 안 닿아!")
 * - 안 된 친구는 모자라는 만큼을 점선으로 보여 주고 제자리로 돌아가 쉰다. 그 판에는 다시 눌리지 않고,
 *   처음으로 돌아가는 일 없이 남은 친구들 가운데서 이어서 고른다. 하나만 남으면 그 친구가 빛난다
 * - 기다리게 하는 잠금은 없다: 장면이 옮겨 가는 동안에도 누를 수 있고, 다른 친구가 해 보는 중에 누른 친구는
 *   "나도!" 하고 폴짝 뛰었다가 앞 친구가 안 되는 것이 보이자마자 간다 (막 두드려도 하나씩 끝까지 해 본다)
 * - 견주는 말을 해 주지 않는 단계에서는 하고 싶은 일만 말하고 "누가 도와줄까?" 한다. 무엇을 견줄지는 장면을 보고 안다
 * 같이 하는 판(어려워한 다음 판)은 도와줄 친구가 처음부터 빛나고, 다른 친구는 눌러도 제자리에서 폴짝 뛸 뿐이다.
 */

interface Round {
  id: number;
  lv: CompareLevel;
  plan: RoundPlan;
  place: ComparePlace;
  /** 앞 판과 다른 곳이다 (하고 싶은 일부터 말한다) */
  fresh: boolean;
  friends: CompareFriend[];
  /** 도와줄 수 있는 친구의 자리와, 같은 자리가 이어진 판의 수 */
  at: number;
  run: number;
}

/** 병아리의 말풍선. word 는 색을 넣을 견주는 말 */
interface Line {
  text: string;
  word?: string;
  tone: "ask" | "right" | "wrong";
}

const MAX_HINTS = 2;
/** 하고 싶은 일("개울을 건너고 싶어!")은 곳마다 이만큼만 먼저 말한다. 같은 말이 되풀이되지 않게 그다음부터는 바로 묻는다 */
const WISHES = 1;
/** 잘못 스쳐 누르고 이 안에 다른 친구를 누르면 바로 바꾼다 (한 번만). 틀린 것으로 치지 않는다 */
const SLIP_MS = 900;
/** 다음 차례로 눌러 둔 친구가 있으면, 앞 친구가 안 되는 까닭을 이만큼만 보여 주고 보낸다 */
const SHOWN_MS = 480;
/** 다음 장면으로 옮겨 가기 시작한 때부터 묻기까지 (다 옮겨 가기 조금 전) */
const ASK_MS = 750;
/** 도전 판을 해낸 다음의 "우와, 더 어려운 것도 해냈어!" 가 시작되기까지 (App 의 handleResult) */
const LEVEL_UP_MS = 1500;
/** 지나온 판을 이만큼 기억한다 (오래 안 간 곳부터 가려고) */
const REMEMBER = 12;
/**
 * 말풍선 꼬리의 끝이 길에서 이만큼 위에 온다 (u): 그 장면에서 가장 높이 오르는 것보다 조금 위.
 * 기린이 병아리를 들어 올리는 사과나무와 풍선이 떠오르는 열기구는 꼭대기까지 차서 맨 위에 띄운다
 */
const BUBBLE_UP: Record<ComparePlace, number> = { bridge: 2.3, raft: 2.9, hole: 3.35, launch: 4.15, balloon: 99, apple: 99 };

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 다음에 갈 곳: 처음 가는 곳이 먼저고, 그다음은 오래 안 간 곳들 가운데서 */
function nextPlace(lv: CompareLevel, past: readonly Round[]): ComparePlace {
  const last = past[past.length - 1]?.place;
  if (!last) return lv.places[0];
  if (lv.twice && lv.places.includes(last) && past[past.length - 2]?.place !== last) return last;
  const since = (p: ComparePlace) => past.length - past.map((r) => r.place).lastIndexOf(p);
  const pool = shuffle(lv.places.filter((p) => p !== last)).sort((p, q) => since(q) - since(p));
  const unseen = pool.filter((p) => since(p) > past.length);
  return pick(unseen.length > 0 ? unseen : pool.slice(0, Math.max(1, Math.ceil(pool.length / 2))));
}

/** 지나온 판(past)과 곳 · 자리 · 친구가 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, past: readonly Round[]): Round {
  const prev = past[past.length - 1];
  const id = prev ? prev.id + 1 : 0;
  const lv = compareLevel(level);
  const place = nextPlace(lv, past);
  const n = lv.sizes.length + 1;
  // 같은 자리가 세 번 이어지지 않게 (자리를 외워서 맞히지 않게)
  const at = pick(range(n).filter((i) => !(prev && prev.run >= 2 && prev.at === i)));
  // 강아지 · 기린 · 거북이는 저마다 색이 다르고, 크기나 무게를 견주는 곳에서는 모두 같은 동물이다
  const colors = shuffle(range(COMPARE_LOOKS[place]));
  const before = [...past].reverse().find((r) => r.place === place)?.friends[0].look;
  const alike = place === "hole" || place === "launch" || place === "balloon";
  const kind = colors.find((c) => c !== before) ?? 0;
  return {
    id,
    lv,
    plan,
    place,
    fresh: prev?.place !== place,
    friends: compareFriends({
      id: `${id}`,
      place,
      // 크기가 판마다 조금씩 다르다
      sizes: shuffle([...lv.sizes]).map((s) => s + (Math.random() - 0.5) * 0.05),
      trick: lv.trick,
      looks: alike ? [kind] : colors,
      at,
    }),
    at,
    run: prev && prev.at === at ? prev.run + 1 : 1,
  };
}

/** 움직임마다의 소리 (n: 몇 번째 · 세기) */
const SOUNDS: Record<CompareCue, (n: number) => void> = {
  leap: () => playJump(),
  land: (n) => playLand(n ? 0 : 4),
  stretch: () => playStretch(),
  reach: () => playThud(0.1),
  note: (n) => playNote(n),
  pedal: () => playFlail(),
  splash: (n) => playSplash(n),
  rise: () => playWhoosh(),
  pick: () => playPop(8),
  munch: () => playChomp(),
  slide: () => playSlide(),
  bonk: () => playBonk(),
  push: (n) => playStrain(n),
  roll: () => playRoll(),
  kick: () => playPop(12),
  thud: (n) => playThud(n),
  tap: () => playTap(),
  fly: () => playWhoosh(),
  creak: (n) => playStrain(n + 2),
  float: () => playFloat(1),
  swim: () => playSlosh(),
  wobble: () => playSquish(false),
  sit: (n) => playHat(n ? 1 : 4),
};

export default function CompareGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const buddy = useBuddy();
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const [round, setRound] = useState<Round>(() => makeRound(level, plan(), []));
  const roundRef = useRef(round);
  roundRef.current = round;
  const past = useRef<Round[]>([]);

  /** 지금 장면 · 옮겨 가는 동안만 남아 있는 앞 장면 */
  const [stage, setStage] = useState<CompareStage | null>(null);
  const stageRef = useRef<CompareStage | null>(null);
  const [prev, setPrev] = useState<CompareStage | null>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  const [won, setWonState] = useState(false);
  const wonRef = useRef(false);
  const setWon = (v: boolean) => {
    wonRef.current = v;
    setWonState(v);
  };
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [glow, setGlowState] = useState<string | null>(null);
  const glowRef = useRef<string | null>(null);
  const setGlow = (id: string | null) => {
    glowRef.current = id;
    setGlowState(id);
  };
  /** 지금 해 보러 간 친구 */
  const [trying, setTrying] = useState<string | null>(null);
  /** 해 봤는데 안 된 친구들 (쉬는 중) */
  const [out, setOut] = useState<string[]>([]);
  const [dash, setDash] = useState<CompareDash | null>(null);
  const [line, setLine] = useState<Line | null>(null);

  /** 안 되는 까닭이 보인 친구들 (돌아오면 쉰다). 그 전에 다른 친구를 부르면 다시 부를 수 있다 */
  const failed = useRef<string[]>([]);
  /** 친구를 불렀다 (묻는 말을 다시 하지 않는다) */
  const answered = useRef(false);
  /** 장면이 다 오기도 전에 불렀다 · 해 보는 중에 다른 친구를 누른 횟수: 맞아도 별만 주고 단계 기록에는 넣지 않는다 */
  const hasty = useRef(false);
  const switches = useRef(0);
  /** 지금 해 보는 친구: 부른 때 · 장면이 다 오기 전에 불렀는지 · 잘못 스친 것을 이미 한 번 바꿨는지 */
  const sent = useRef({ at: 0, early: false, slipped: false });
  /** 지금 친구가 마치는 대로 갈 친구 */
  const queued = useRef<string | null>(null);
  const hints = useRef(0);
  /** 빛나는 친구를 불러 달라고 다시 말한 횟수 */
  const nags = useRef(0);
  /** 별을 받았다 · 장면이 끝났다: 둘 다 되면 다음 판으로 */
  const paid = useRef(false);
  const finished = useRef(false);
  /** "우와, 더 어려운 것도 해냈어!" 가 끼어들 때 (그 뒤에 묻는다) */
  const cheerAt = useRef(0);
  /** 곳마다 하고 싶은 일을 말해 준 횟수 */
  const wished = useRef<Partial<Record<ComparePlace, number>>>({});
  const taps = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const lineTimer = useRef<number | null>(null);
  const queueTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const size = useRef(box);
  size.current = box;
  const ready = box.w > 60 && box.h > 60;

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current !== null) window.clearTimeout(t.current);
    t.current = null;
  };

  /** 무대의 (x, y) 에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x + (stageRef.current?.pan ?? 0), r.top + y, kind, opts);
  };

  const face = (who: string, mood: Mood) => setMoods((m) => (m[who] === mood ? m : { ...m, [who]: mood }));

  /** 병아리가 말하는 동안 부리를 움직인다 */
  const chatter = (ms: number) => {
    face("chick", "talk");
    after(ms, () => setMoods((m) => (m.chick === "talk" ? { ...m, chick: "idle" } : m)));
  };

  /* ---------- 묻기 ---------- */

  /** 누구를 부를지 묻는다. wish: 하고 싶은 일부터 · hint: 말해 주지 않는 단계에서도 무엇을 견줄지 알려 준다 */
  const ask = (wish: boolean, hint = false) => {
    const r = roundRef.current;
    const many = r.friends.length > 2;
    const named = r.lv.named || hint;
    const text = named ? P.compareAsk(r.place, many) : P.compareWho;
    const asking: Line = { text, word: named ? P.compareWord(r.place, many) : undefined, tone: "ask" };
    drop(lineTimer);
    if (wish) {
      wished.current[r.place] = (wished.current[r.place] ?? 0) + 1;
      const first = P.compareWish[r.place];
      speak([first, text], { pitch: 1.25 });
      setLine({ text: first, tone: "ask" });
      lineTimer.current = after(speakDuration(first), () => setLine(asking));
      chatter(speakDuration([first, text]));
    } else {
      speak(text, { pitch: 1.25 });
      setLine(asking);
      chatter(speakDuration(text));
    }
  };

  /** 앞의 말이 끝난 뒤에 묻는다. 그 전에 아이가 친구를 불렀으면 묻지 않는다 */
  const askWhenQuiet = (minMs: number, wish: boolean) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (answered.current || wonRef.current) return;
        if (isSpeaking() && performance.now() < deadline) tick(80);
        else ask(wish);
      });
    tick(minMs);
  };

  const askGlow = () => {
    drop(lineTimer);
    speak(P.compareGlow, { pitch: 1.25 });
    setLine({ text: P.compareGlow, word: "반짝이는", tone: "ask" });
    chatter(speakDuration(P.compareGlow));
  };

  const scheduleIdle = () => {
    drop(idleTimer);
    idleTimer.current = after(HINT_WAIT_MS, () => {
      const s = stageRef.current;
      const r = roundRef.current;
      if (!s || wonRef.current) return;
      if (s.busy) {
        scheduleIdle();
        return;
      }
      const { id } = r.friends[r.at];
      if (glowRef.current) {
        // 할 일을 두 번까지 다시 알려 준다 (대신 해 주지 않는다)
        if (nags.current >= MAX_HINTS) return;
        nags.current += 1;
        askGlow();
        s.hop(id, 1.15);
        scheduleIdle();
        return;
      }
      if (hints.current >= MAX_HINTS) return;
      hints.current += 1;
      report.idle();
      if (hints.current >= 2) {
        setGlow(id);
        askGlow();
        s.hop(id, 1.15);
      } else {
        // 첫 번째는 친구들이 "나?" 하고 차례로 폴짝 뛰고, 하고 싶은 일부터 다시 말한다
        ask(true, true);
        r.friends
          .filter((f) => !s.tried(f.id))
          .forEach((f, i) => after(150 + i * 300, () => s.hop(f.id, 1.1)));
      }
      scheduleIdle();
    });
  };

  /* ---------- 판 시작 ---------- */

  /** 이 판의 장면을 세운다. from 이 있으면 그 옆으로 이어서 걸어 들어온다 */
  const open = (r: Round, from: CompareStage | null) => {
    const { w, h } = size.current;
    const s = new CompareStage(r.place, r.friends, compareLayout(w, h, r.place, r.friends));
    from?.mute();
    s.enter(from);
    stageRef.current = s;
    setStage(s);
    setPrev(from);
    setGlow(r.plan.guided ? r.friends[r.at].id : null);
  };

  useLayoutEffect(() => {
    if (!ready) return;
    const s = stageRef.current;
    if (!s) {
      open(roundRef.current, null);
      return;
    }
    // 화면을 돌리거나 크기가 바뀌었다
    if (s.l.w === box.w && s.l.h === box.h) return;
    setPrev(null);
    setDash(null);
    queued.current = null;
    s.relayout(compareLayout(box.w, box.h, s.place, s.friends));
    redraw();
  }, [ready, box.w, box.h]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    const many = r.friends.length > 2;
    prefetchSpeech([
      ...(r.fresh ? [P.compareWish[r.place]] : []),
      r.lv.named ? P.compareAsk(r.place, many) : P.compareWho,
      P.compareRight[r.place],
      P.compareWrong[r.place],
      P.compareGlow,
    ]);
    // 도전 판은 북소리 뒤에, 도전 판을 해낸 다음 판은 축하하는 말 뒤에
    const late = Math.max(r.plan.challenge ? 700 : 0, cheerAt.current - performance.now() - ASK_MS);
    askWhenQuiet(ASK_MS + late, !r.lv.named || (r.fresh && (wished.current[r.place] ?? 0) < WISHES));
    scheduleIdle();
    return () => drop(idleTimer);
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    past.current = [...past.current, roundRef.current].slice(-REMEMBER);
    const r = makeRound(levelRef.current, planRef.current(), past.current);
    clearAll();
    [idleTimer, lineTimer, queueTimer].forEach(drop);
    guard.resetRound();
    failed.current = [];
    answered.current = false;
    hasty.current = false;
    switches.current = 0;
    sent.current = { at: 0, early: false, slipped: false };
    queued.current = null;
    hints.current = 0;
    nags.current = 0;
    paid.current = false;
    finished.current = false;
    setWon(false);
    setTrying(null);
    setDash(null);
    setLine(null);
    // 앞 장면은 옮겨 가는 동안 그 모습 그대로 있는다. 병아리와 단짝은 웃으며 걷는다
    setMoods((m) => ({ ...only(m, (who) => who.includes("-")), chick: "happy", pal: "happy" }));
    roundRef.current = r;
    setRound(r);
    open(r, stageRef.current);
  };

  /** 다 옮겨 왔다: 앞 장면을 치운다 */
  const arrived = () => {
    const mine = `${roundRef.current.id}-`;
    setPrev(null);
    setOut((list) => list.filter((id) => id.startsWith(mine)));
    setMoods((m) => ({
      ...only(m, (who) => !who.includes("-") || who.startsWith(mine)),
      chick: m.chick === "happy" ? "idle" : m.chick,
      pal: m.pal === "happy" ? "idle" : m.pal,
    }));
  };

  /* ---------- 해 보기 ---------- */

  /** 친구를 보낸다 */
  const send = (id: string) => {
    const s = stageRef.current;
    if (!s) return;
    drop(queueTimer);
    queued.current = null;
    sent.current.at = performance.now();
    sent.current.early = s.pan > 1;
    if (sent.current.early) hasty.current = true;
    setLine(null);
    setDash(null);
    setTrying(id);
    s.call(id);
  };

  /** 안 되는 까닭이 보인다: 짧아서 안 닿아! */
  const short = (id: string, d: CompareDash | null) => {
    failed.current.push(id);
    if (!sent.current.early) report.miss();
    sent.current.slipped = false;
    if (queued.current) {
      queueTimer.current = after(SHOWN_MS, () => {
        if (queued.current && !wonRef.current) send(queued.current);
      });
    }
    drop(lineTimer);
    setDash(d);
    const text = P.compareWrong[roundRef.current.place];
    setLine({ text, tone: "wrong" });
    speak(text, { pitch: 1.2 });
    fx.haptic(8);
  };

  const back = (id: string) => {
    const s = stageRef.current;
    const r = roundRef.current;
    setTrying((v) => (v === id ? null : v));
    // 해 보다 말고 돌아온 친구는 다시 부를 수 있다
    if (!s || !failed.current.includes(id)) return;
    setDash(null);
    s.retire(id);
    setOut((list) => (list.includes(id) ? list : [...list, id]));
    if (wonRef.current) return;
    const left = r.friends.filter((f) => !s.tried(f.id));
    if (left.length === 1) setGlow(left[0].id);
    // 돌아오는 사이에 다른 친구를 불렀으면 묻지 않는다
    if (s.busy) return;
    answered.current = false;
    askWhenQuiet(60, false);
    scheduleIdle();
  };

  /** 도와줬다! */
  const win = (id: string) => {
    const s = stageRef.current;
    const r = roundRef.current;
    if (!s || wonRef.current) return;
    setWon(true);
    queued.current = null;
    [idleTimer, lineTimer, queueTimer].forEach(drop);
    setGlow(null);
    setDash(null);
    playDing();
    fx.haptic([10, 40, 10]);
    const text = P.compareRight[r.place];
    setLine({ text, tone: "right" });
    speak(text, { pitch: 1.25 });
    // 기다리던 친구들도 같이 기뻐한다
    r.friends
      .filter((f) => f.id !== id && !s.tried(f.id))
      .forEach((f, i) => {
        face(f.id, "happy");
        after(320 + i * 160, () => s.hop(f.id, 1.1));
      });
    const clean = r.plan.guided || (!hasty.current && switches.current < 2 && !guard.isMashing());
    after(Math.max(1150, Math.min(1900, speakDuration(text) + 150)), () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다). 막 두드리다가 맞은 판은 별만 준다
      if (clean) report.win();
      if (r.plan.challenge && clean && !report.troubled()) cheerAt.current = performance.now() + LEVEL_UP_MS;
      onWin();
      paid.current = true;
      if (finished.current) after(0, nextRound);
    });
  };

  const done = () => {
    finished.current = true;
    if (paid.current) after(0, nextRound);
  };

  const cue = (kind: CompareCue, x: number, y: number, n: number) => {
    SOUNDS[kind](n);
    switch (kind) {
      case "reach":
      case "pick":
        burst(x, y, "stars", { count: 10 });
        break;
      case "kick":
        burst(x, y, "stars", { count: 6 });
        break;
      case "bonk":
        burst(x, y, "stars", { count: 5, color: "#ffd84d" });
        fx.haptic(20);
        break;
      case "splash":
        burst(x, y, "pop", { count: 5 + Math.round(9 * n), color: "#a5e3ff" });
        break;
      case "note":
        burst(x, y, "sparkle", { count: 3 });
        break;
      case "thud":
        // 널에 쿵 내려앉을 때만 크게 (방석에 앉을 때는 소리만)
        if (n < 0.9) break;
        burst(x, y, "pop", { count: 10, color: "#e9c79a" });
        fx.shake(0.7, boxRef.current);
        fx.haptic(26);
        break;
      default:
        break;
    }
  };

  // 장면은 판마다 새로 만들지만, 알려 주는 일은 늘 지금의 함수로 받는다
  if (stage) stage.on = { cue, face: (who, mood: CompareFace) => face(who, mood), won: win, short, back, arrived, done };

  /* ---------- 누르기 ---------- */

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    nags.current = 0;
    stageRef.current?.touch();
    if (!wonRef.current) scheduleIdle();
  };

  const onFriend = (id: string) => {
    const s = stageRef.current;
    const r = roundRef.current;
    const f = r.friends.find((v) => v.id === id);
    // 지나온 장면의 친구는 부르지 않는다
    if (!s || !f) return;
    touch();
    if (wonRef.current) {
      s.hop(id, 1.2);
      playLand(taps.current++ % 8);
      return;
    }
    // 이미 해 본 친구 · 지금 해 보는 친구 · 같이 하는 판의 다른 친구: 못 누른 것처럼 보이지 않게 폴짝 뛰기는 한다
    if (failed.current.includes(id) || s.busy === id || (r.plan.guided && !f.right) || !guard.accept()) {
      s.hop(id);
      playTap();
      return;
    }
    answered.current = true;
    drop(lineTimer);
    fx.haptic(12);
    // 앞 친구가 아직 해 보는 중이다. 방금 잘못 스친 것이면 바로 바꾸고, 아니면 다음 차례로
    if (s.busy && !failed.current.includes(s.busy)) {
      switches.current += 1;
      if (sent.current.slipped || performance.now() - sent.current.at > SLIP_MS) {
        if (queued.current && queued.current !== id) face(queued.current, "idle");
        queued.current = id;
        face(id, "happy");
        s.hop(id, 1.15);
        playTap();
        return;
      }
      sent.current.slipped = true;
    }
    send(id);
  };

  /** 병아리나 단짝을 눌렀다: 폴짝 뛰고 다시 부탁한다 */
  const onChick = () => {
    const s = stageRef.current;
    if (!s) return;
    touch();
    s.cheer(0.9);
    playPeep();
    if (!wonRef.current && !s.busy && s.pan <= 1 && !isSpeaking()) ask(!roundRef.current.lv.named);
  };

  /* ---------- 그리기 ---------- */

  const l = stage?.l;
  const phase = won ? "won" : trying ? "try" : prev ? "pan" : "play";

  return (
    <GameFrame scene="hide" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="누가 도와줄까?" emoji="🐶🌉" />

      {/* 병아리의 말풍선. 낮은 가로 화면에는 말풍선만의 줄을 두지 않고 무대의 하늘에 띄운다 */}
      <div className="pointer-events-none relative z-30 h-14 shrink-0 sm:h-[4.5rem] short:h-0">
        {line && l ? (
          <Bubble
            key={line.text}
            line={line}
            x={l.start[0].x}
            y={l.road - BUBBLE_UP[round.place] * l.u}
            // 가로 화면에서는 언덕에 선 친구들을 가리지 않게 길 위에서 시작하고, 꼭대기까지 차는 장면에서는 기린과 열기구 앞에서 끝난다
            from={l.wide ? l.x0 - 0.35 * l.u : 12}
            to={l.wide && BUBBLE_UP[round.place] > 9 ? l.a - 0.8 * l.u : l.w - 12}
          />
        ) : null}
      </div>

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-place={round.place}
        data-answer={round.friends[round.at].id}
        data-out={out.length}
        className="relative isolate min-h-0 w-full flex-1"
      >
        {stage ? (
          <CompareScene
            stage={stage}
            prev={prev}
            layout={stage.l}
            moods={moods}
            glow={glow === trying ? null : glow}
            out={out}
            dash={dash}
            buddy={buddy}
            onFriend={onFriend}
            onChick={onChick}
          />
        ) : null}
      </div>
    </GameFrame>
  );
}

function only(m: Record<string, Mood>, keep: (who: string) => boolean): Record<string, Mood> {
  return Object.fromEntries(Object.entries(m).filter(([who]) => keep(who)));
}

/**
 * 병아리의 말풍선. 꼬리가 병아리(x)를 가리키고, 몸은 from 과 to 사이에서 벗어나지 않는다.
 * y: 꼬리의 끝이 오는 높이 (무대의 위 끝에서 px. 화면 위로 넘치면 맨 위에 띄운다)
 */
function Bubble({ line, x, y, from, to }: { line: Line; x: number; y: number; from: number; to: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (ref.current) setWidth(ref.current.offsetWidth);
  }, [from, to]);
  // 다 안 들어가면 왼쪽으로 나온다 (오른쪽의 기린과 열기구를 가리지 않게)
  const left = Math.max(12, Math.min(Math.max(from, x - width * 0.42), to - width));
  const tail = Math.max(34, Math.min(x - left, width - 34));
  return (
    <motion.div
      ref={ref}
      initial={{ scale: 0.7 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 480, damping: 24 }}
      className="absolute"
      style={{ left, top: `max(3px, calc(100% + ${y}px - 4.1rem))`, transformOrigin: `${tail}px 100%` }}
    >
      <SpeechBubble
        tail="bottom"
        tailAt={tail}
        className="px-4! py-1.5! whitespace-nowrap text-xl min-[400px]:text-2xl sm:text-3xl short:px-3.5! short:text-lg min-[720px]:short:text-xl min-[760px]:short:text-2xl"
      >
        <Words line={line} />
      </SpeechBubble>
    </motion.div>
  );
}

/** 말풍선의 글: 견주는 말만 색을 넣는다 */
function Words({ line }: { line: Line }) {
  if (line.tone === "right") return <span className="text-emerald-600">{line.text}</span>;
  if (line.tone === "wrong") return <span className="text-orange-600">{line.text}</span>;
  if (!line.word || !line.text.startsWith(line.word)) return <>{line.text}</>;
  return (
    <>
      <span className="text-sky-600">{line.word}</span>
      {line.text.slice(line.word.length)}
    </>
  );
}
