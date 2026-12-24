import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playBeam,
  playChomp,
  playCushion,
  playDing,
  playGiggle,
  playJump,
  playLand,
  playPop,
  playReveal,
  playSpring,
  playStretch,
  playTap,
  playTumble,
  prefetchSpeech,
  speak,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { saidBy } from "../lib/voices";
import {
  HINT_WAIT_MS,
  TOWER_FRIENDS,
  TOWER_PLACES,
  pick,
  shuffle,
  towerCrew,
  towerLevel,
  towerPlan,
  type TowerLevel,
  type TowerPlace,
  type TowerPlan,
} from "../lib/data";
import { FLOOR, FriendTower, STEP, plateOf, towerLayout, type TowerBody, type TowerFriend } from "../lib/tower";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { TowerScene, wordSize, type TowerOp, type TowerWord } from "../art/tower";
import { LOOKS, UP } from "../art/towerPlaces";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 와르르 친구 탑 (하나 더 · 하나 빼기 가운데 무엇을 할지 아이가 고른다).
 * 목말을 탄 친구들이 수레를 타고 과일이 달린 문 셋을 지나간다. 문은 탑보다 꼭 한 층 높거나 한 층 낮다.
 * - 모자라면 맨 위 친구가 과일에 손이 안 닿고(안 닿아!), 넘치면 얼굴이 대들보에 콩 부딪힌다(너무 높아!).
 *   오른쪽 발판(하나 더)을 누르면 한 명이 뛰어올라 타고, 왼쪽 발판(하나 빼기)을 누르면 한 명이 방석으로 뛰어내린다.
 *   꼭 맞으면 과일을 냠 먹고 지나간다. 탑은 그 수 그대로 다음 문으로 간다
 * - 고른 대로 정말 한다. 거꾸로 고르면 과일에서 더 멀어지거나 더 세게 콩 한다. 틀렸다고 하지 않고 모자라는 만큼 · 넘치는 만큼을
 *   점선으로 보여 주고, 그때부터 맞는 발판이 빛난다. 아이는 거기서 이어서 한다
 * - 처음에는 문까지 가 보고 고르고(tries), 다음에는 문 앞에 서서 눈으로 견주고, 그다음에는 천에 덮인 문의 숫자만 보고 고른다(veil)
 * - 누르기 전에 한마디, 누른 뒤에 한마디만 한다. 말하는 동안에도 누를 수 있고 기다리게 하는 잠금은 없다
 * - 판의 끝에는 더미 앞에서 탑을 톡 치면 와르르 쏟아진다
 * 같이 하는 판(어려워한 다음 판)은 맞는 발판이 처음부터 빛나고, 다른 발판은 눌러도 통통 튈 뿐이다.
 */

interface Round {
  id: number;
  lv: TowerLevel;
  plan: RoundPlan;
  story: TowerPlan;
  place: TowerPlace;
  friends: TowerFriend[];
}

/** 헷갈린 문: 그때 탑의 수와 해야 했던 일 */
interface Muddle {
  from: number;
  op: 1 | -1;
}

/** load 친구들이 수레에 탄다 · play 문을 지난다 · pile 더미 앞 · fall 와르르 */
type Phase = "load" | "play" | "pile" | "fall";

/** 가만히 있으면 한 번 더 보여 주는 때 · 손가락이 나오는 때 (맞는 발판이 빛나는 HINT_WAIT_MS 앞뒤로) */
const AGAIN_MS = 8000;
const FINGER_MS = 23_000;
/** 더미 앞에서 저절로 무너지기까지 */
const FALL_MS = 2800;
/** 다 쏟아진 때부터 별까지 · 다음 판까지 */
const STAR_MS = 350;
const NEXT_MS = 2100;
/** 다음 곳으로 갈 때 하얗게 덮이는 시간 */
const FADE_MS = 240;
/** 두 발판을 이보다 빨리 번갈아 누르면 고르지 않고 막 두드리는 것으로 본다 */
const DRUM_MS = 400;

/** 꼭 맞은 탑이 어떻게 되었는지: "셋에 하나 더하면 넷!" (소리 없이 글로만) */
const sumOf = (n: number, op: TowerOp) =>
  n < 2 && op === "more" ? "딱 맞다!" : op === "more" ? `${P.count(n - 1)}에 하나 더하면 ${P.count(n)}!` : `${P.count(n + 1)}에서 하나 빼면 ${P.count(n)}!`;

/** 앞 판(prev)과 줄거리 · 곳이 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null, muddle: Muddle | null): Round {
  const id = prev ? prev.id + 1 : 0;
  const lv = towerLevel(level);
  const crew = shuffle(TOWER_FRIENDS.map((_, i) => i)).slice(0, towerCrew(lv));
  return {
    id,
    lv,
    plan,
    story: towerPlan(lv, prev?.story, muddle),
    place: pick(TOWER_PLACES, prev?.place),
    friends: crew.map((who, i) => ({ id: `${id}-${i}`, who })),
  };
}

export default function TowerGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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
  const { lv, story, place } = round;

  const [phase, setPhaseState] = useState<Phase>("load");
  const phaseRef = useRef<Phase>("load");
  const setPhase = (v: Phase) => {
    phaseRef.current = v;
    setPhaseState(v);
  };
  /** 탑의 수 (수레의 숫자) · 지금 문 */
  const [n, setN] = useState(0);
  const [k, setK] = useState(0);
  const [veiled, setVeiled] = useState<boolean[]>(() => story.gates.map(() => lv.veil));
  const [eaten, setEaten] = useState<boolean[]>(() => story.gates.map(() => false));
  /** 아이가 고를 차례다 */
  const [asking, setAsking] = useState(false);
  const [gap, setGap] = useState<"short" | "tall" | null>(null);
  const [glow, setGlow] = useState<TowerOp | null>(null);
  const [finger, setFinger] = useState<TowerOp | "tower" | null>(null);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [reaching, setReaching] = useState<string | null>(null);
  const [tags, setTags] = useState<Record<string, number>>({});
  const [words, setWords] = useState<TowerWord[]>([]);
  /** 병아리의 말풍선에 잠깐 뜨는 말 */
  const [said, setSaid] = useState<string | null>(null);
  const [fade, setFade] = useState(false);

  const simRef = useRef<FriendTower | null>(null);
  if (!simRef.current) simRef.current = new FriendTower();
  const sim = simRef.current;

  const [chickMood, flashChick] = useMood(phase === "fall" ? "cheer" : "idle");

  /** 이 문에서 벌써 골랐다 · 맞는 발판을 빛나게 도와주는 중 */
  const chosen = useRef(false);
  const helping = useRef(false);
  /** 이번 판에서 소리 내어 말한 것 (안 닿아 · 너무 높아는 한 판에 한 번씩) */
  const told = useRef({ short: false, tall: false });
  const moves = useRef(0);
  /** 마지막에 누른 발판과 그때 */
  const lastPad = useRef<{ op: TowerOp; at: number } | null>(null);
  const idled = useRef(false);
  const touched = useRef(false);
  /** 가만히 있어서 저절로 한 번 더 보여 주는 중 (빛과 손가락이 나올 때까지의 시간을 처음부터 다시 재지 않는다) */
  const again = useRef(false);
  const muddle = useRef<Muddle | null>(null);
  /** 마지막에 한 일 (꼭 맞았을 때 병아리가 "셋에 하나 더하면 넷!" 하고 보여 준다) */
  const lastOp = useRef<TowerOp>("more");
  const wordId = useRef(0);
  const saidTimer = useRef<number | null>(null);
  const idleTimers = useRef<number[]>([]);
  const fallTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(() => (ready ? towerLayout(box.w, box.h, lv.max + 1, lv.max) : null), [ready, box.w, box.h, lv.max]);
  useLayoutEffect(() => {
    sim.resize(layout);
    // 말풍선은 뜬 자리에 머무는 것이라, 화면을 돌리면 지운다
    setWords((list) => (list.length ? [] : list));
  }, [sim, layout]);

  /* ---------- 자잘한 도구 ---------- */

  /** 지금 문에 맞추려면 해야 할 일 */
  const need = (): TowerOp | null => (phaseRef.current !== "play" || sim.n === sim.goal ? null : sim.n < sim.goal ? "more" : "less");

  const nameOf = (b: TowerBody) => TOWER_FRIENDS[b.f.who];
  const tower = () => sim.tower.map((b) => b.f.id);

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

  const write = (w: Omit<TowerWord, "id">, ms: number) => {
    const id = ++wordId.current;
    setWords((list) => [...list.filter((v) => v.kind !== w.kind && (v.kind === "big" || w.kind === "big")), { ...w, id }]);
    after(ms, () => setWords((list) => list.filter((v) => v.id !== id)));
  };

  /** 병아리의 말풍선에 잠깐 */
  const show = (text: string, ms: number) => {
    if (saidTimer.current) window.clearTimeout(saidTimer.current);
    setSaid(text);
    saidTimer.current = after(ms, () => setSaid(null));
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

  /* ---------- 도와주기 ---------- */

  /** 맞는 발판을 빛나게 한다 (도와주는 중이고 아이가 고를 차례일 때만) */
  const light = () => setGlow(helping.current ? need() : null);

  const dropIdle = () => {
    idleTimers.current.forEach((t) => window.clearTimeout(t));
    idleTimers.current = [];
  };

  /** 한참 가만히 있으면: 한 번 더 보여 주고 → 맞는 발판이 빛나고 → 손가락이 나온다 */
  const watch = () => {
    dropIdle();
    if (!need()) return;
    const at = (ms: number, fn: () => void) => idleTimers.current.push(after(ms, () => need() && fn()));
    if (!helping.current)
      at(AGAIN_MS, () => {
        if (sim.stuck) {
          told.current = { short: false, tall: false };
          again.current = true;
          sim.again();
        } else speak(P.towerAsk, { pitch: 1.25 });
      });
    at(HINT_WAIT_MS, () => {
      if (!idled.current) {
        idled.current = true;
        report.idle();
      }
      helping.current = true;
      light();
      speak(P.towerGlow, { pitch: 1.25 });
    });
    at(FINGER_MS, () => setFinger(need()));
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    touched.current = true;
    again.current = false;
    setFinger(null);
    watch();
  };

  /** 이 문에서 아이가 고를 차례가 되었다 (오는 동안 벌써 골랐으면 아니다) */
  const ask = () => {
    setAsking(!!need());
    light();
    if (again.current) again.current = false;
    else watch();
    // 놀이에 들어와 첫 판에 발판이 하나뿐이면, 누르는 것이라고 손가락으로 알려 준다
    const r = roundRef.current;
    if (r.id === 0 && r.lv.solo && moves.current === 0) after(1300, () => moves.current === 0 && setFinger(need()));
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    if (!ready) return;
    sim.setRound(round.friends, { ...story, tries: lv.tries, veil: lv.veil });
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    helping.current = r.plan.guided;
    const crew = r.friends.map((f) => TOWER_FRIENDS[f.who]);
    prefetchSpeech([
      P.towerIntro,
      P.towerMore,
      P.towerLess,
      P.towerGlow,
      P.towerFall,
      ...Array.from({ length: r.lv.max + 1 }, (_, i) => P.count(i + 1)),
      ...crew.flatMap((name) => saidBy(name, [P.towerShort, P.towerTall])),
    ]);
    // 첫 판에만 무엇을 하는지 말한다. 도전 판은 북소리 뒤에
    if (r.id === 0)
      whenQuiet(
        300 + (r.plan.challenge ? 700 : 0),
        () => roundRef.current.id === 0 && !touched.current,
        () => speak(P.towerIntro, { pitch: 1.25 }),
      );
    return dropIdle;
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    setFade(true);
    sim.clear();
    after(FADE_MS, () => {
      clearAll();
      dropIdle();
      guard.resetRound();
      chosen.current = false;
      told.current = { short: false, tall: false };
      moves.current = 0;
      lastPad.current = null;
      idled.current = false;
      touched.current = false;
      again.current = false;
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current, muddle.current);
      muddle.current = null;
      setPhase("load");
      setN(0);
      setK(0);
      setVeiled(r.story.gates.map(() => r.lv.veil));
      setEaten(r.story.gates.map(() => false));
      setAsking(false);
      setGap(null);
      setGlow(null);
      setFinger(null);
      setMoods({});
      setReaching(null);
      setTags({});
      setWords([]);
      setSaid(null);
      setFade(false);
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 누르기 ---------- */

  /** 지금은 쓰지 않는 발판: 발판과 그 위의 친구가 통통 (못 누른 것처럼 보이지 않게) */
  const bounce = (op: TowerOp) => {
    sim.bounce(op);
    playTap();
  };

  const onPad = (op: TowerOp) => {
    touch();
    if (phaseRef.current === "pile") {
      tumble();
      return;
    }
    const r = roundRef.current;
    const now = performance.now();
    if (lastPad.current && lastPad.current.op !== op && now - lastPad.current.at < DRUM_MS) guard.noteIgnored();
    lastPad.current = { op, at: now };
    const right = need();
    const from = sim.n;
    const to = from + (op === "more" ? 1 : -1);
    const able = op === "more" ? sim.nextUp : from > 0;
    // 다음 문이 보이기 전과 이미 꼭 맞은 뒤에는 통통 튈 뿐이다.
    // 맞는 발판이 빛나는 동안에는 다른 발판도 그렇다 (거꾸로는 한 문에서 한 번만 해 본다. 막 두드려도 끝에는 문을 지나게)
    if (!right || !able || !sim.seen || (helping.current && op !== right) || !guard.accept()) {
      bounce(op);
      return;
    }
    moves.current += 1;
    fx.haptic(14);
    // 문마다 처음 고른 것으로 아는지 본다
    if (!chosen.current) {
      chosen.current = true;
      if (op !== right) {
        report.miss();
        muddle.current = { from, op: right === "more" ? 1 : -1 };
      }
    }
    if (op !== right) helping.current = true;
    lastOp.current = op;
    setGlow(null);
    setGap(null);
    setReaching(null);
    setWords((list) => list.filter((w) => w.kind === "big"));
    // 천에 덮인 문은 누르기 전에 숫자를 들었으니 무엇을 했는지만 말한다 (같은 수를 두 번 말하지 않게)
    const did = op === "more" ? P.towerMore : P.towerLess;
    speak(r.lv.veil || to < 1 ? did : [did, P.count(to)], { pitch: 1.25 });
    show(did, 1500);
    if (op === "more") {
      const b = sim.more();
      playSpring();
      if (b) face([b.f.id], "happy", 1100);
    } else {
      const b = sim.less();
      playJump();
      setN(to);
      if (b) face([b.f.id], "happy", 1100);
    }
  };

  /** 탑의 친구를 톡: 휘청이며 아래에서 몇 번째인지 말한다 (누른 만큼 세어 볼 수 있다) */
  const onFriend = (id: string) => {
    if (phaseRef.current === "pile") {
      tumble();
      return;
    }
    const b = sim.body(id);
    if (!b) return;
    touch();
    sim.poke(id);
    fx.haptic(8);
    if (b.at !== "tower") {
      playGiggle(sim.bodies.indexOf(b));
      face([id], "cheer", 700);
      return;
    }
    const nth = b.floor + 1;
    playLand(b.floor);
    face([id], "happy", 700);
    setTags({ [id]: nth });
    after(1100, () => setTags((t) => (t[id] ? {} : t)));
    if (phaseRef.current === "play") speak(P.count(nth), { pitch: 1.25 });
  };

  /** 문을 톡: 문이 흔들리며 몇 층짜리인지 말한다 (숫자를 아직 못 읽어도 다시 들을 수 있게) */
  const onDoor = () => {
    if (phaseRef.current !== "play" || !sim.seen) return;
    touch();
    sim.knock();
    playTap();
    speak(P.count(sim.goal), { pitch: 1.25 });
  };

  /** 와르르! */
  const tumble = () => {
    if (phaseRef.current !== "pile") return;
    if (fallTimer.current) window.clearTimeout(fallTimer.current);
    setPhase("fall");
    setFinger(null);
    face(tower(), "surprised");
    playTumble(sim.n);
    speak(P.towerFall, { pitch: 1.25 });
    fx.haptic([12, 30, 12, 30, 18]);
    const l = sim.layout;
    if (l) write({ text: P.towerFall, x: l.w / 2, y: Math.max(l.s * 0.8, l.ground - (sim.n * STEP + 0.9) * l.s), kind: "big" }, 1700);
    sim.fall();
  };

  /* ---------- 셈이 알려 주는 일 ---------- */

  /** 맨 위 친구가 과일에 손을 뻗는다: "안 닿아!" */
  const onShort = () => {
    setGap("short");
    ask();
    const b = sim.top;
    if (!b) return;
    const l = sim.layout;
    playStretch();
    setReaching(b.f.id);
    after(2300, () => setReaching((id) => (id === b.f.id ? null : id)));
    face([b.f.id], "hmm", 2300);
    if (l) {
      // 말풍선은 왼쪽에. 깃대에 단 숫자표를 가리게 되면 오른쪽에
      const y = b.y - 0.5 * l.s;
      const plate = plateOf(l.s);
      const hides = plate.flag && y + wordSize(l.s) * 0.5 > l.ground + plate.y - plate.size / 2;
      write({ text: P.towerShort, x: b.x + (hides ? 0.3 : -0.3) * l.s, y, kind: hides ? "right" : "left" }, 1900);
    }
    if (!told.current.short && !helping.current) {
      told.current.short = true;
      speak(saidBy(nameOf(b), P.towerShort), { pitch: 1.35 });
    }
  };

  /** 콩! 맨 위 친구의 얼굴이 대들보에 부딪혔다: "너무 높아!" */
  const onBonk = (power: number) => {
    const b = sim.top;
    const l = sim.layout;
    if (!b || !l) return;
    playBeam(power);
    fx.haptic(Math.round(16 + power * 20));
    burst(b.x + 0.3 * l.s, b.y - 0.52 * l.s, "stars", { count: 4 + Math.round(power * 4) });
    if (power > 0.6) fx.shake(0.5, boxRef.current);
    flashChick("surprised", 900);
    face(tower().slice(sim.goal), "surprised", 900);
    ask();
    after(420, () => {
      if (sim.n <= sim.goal || phaseRef.current !== "play") return;
      setGap("tall");
      const top = sim.top;
      if (!top) return;
      // 머리 위에 자리가 없으면(두 층이나 넘친 탑) 대들보 위의 빈 하늘에
      const over = top.y - 0.86 * l.s;
      const roomy = over - wordSize(l.s) * 2.3 > (l.wide ? 0 : l.chick.y + l.chick.s);
      write(
        roomy ? { text: P.towerTall, x: top.x, y: over, kind: "over" } : { text: P.towerTall, x: top.x + 0.32 * l.s, y: top.y - 0.5 * l.s, kind: "right" },
        1900,
      );
      if (!told.current.tall && !helping.current) {
        told.current.tall = true;
        speak(saidBy(nameOf(top), P.towerTall), { pitch: 1.35 });
      }
    });
  };

  /** 꼭 맞다: 맨 위 친구가 과일을 냠 */
  const onMunch = () => {
    const l = sim.layout;
    dropIdle();
    setAsking(false);
    setGap(null);
    setGlow(null);
    setFinger(null);
    setReaching(null);
    setEaten((e) => e.map((v, i) => v || i === sim.k));
    playChomp();
    playDing();
    fx.haptic([10, 40, 10]);
    flashChick("cheer", 1300);
    show(sumOf(sim.n, lastOp.current), 2600);
    const top = sim.top;
    face(tower(), "happy", 1300);
    if (top) {
      face([top.f.id], "eating", 700);
      after(700, () => face([top.f.id], "cheer", 900));
    }
    if (!l) return;
    const m = sim.goal;
    burst(l.gx, l.ground - (FLOOR + (m - 0.36) * STEP) * l.s, "sparkle", { count: 9, color: LOOKS[roundRef.current.place].bits[0] });
    // 탑이 문 안에 들어가 있으니 문의 왼쪽이 비어 있다
    write({ text: "딱!", x: l.gx - 1.62 * l.s, y: l.ground - (FLOOR + (m - 0.4) * STEP) * l.s, kind: "big" }, 900);
  };

  const onThrough = (i: number) => {
    setK(i + 1);
    chosen.current = false;
    helping.current = roundRef.current.plan.guided;
    touched.current = false;
  };

  /** 문 앞에 섰다 (가 보지 않고 고르는 단계): 천에 덮인 문은 몇 층짜리인지 한마디만 한다 */
  const onArrive = () => {
    const r = roundRef.current;
    const at = sim.k;
    ask();
    if (r.lv.veil && need())
      whenQuiet(
        120,
        () => sim.k === at && !touched.current,
        () => speak(P.count(sim.goal), { pitch: 1.25 }),
      );
  };

  const onFallen = () => {
    const l = sim.layout;
    const r = roundRef.current;
    face(sim.bodies.map((b) => b.f.id), "cheer");
    if (l) burst(sim.pileX, l.ground - l.s * 0.7, "confetti", { count: 26 });
    const mashed = guard.isMashing();
    after(STAR_MS, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(NEXT_MS, nextRound);
  };

  // 셈은 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  sim.on = {
    load: (count) => {
      setN(count);
      playLand(count - 1);
    },
    ready: () => {
      setPhase("play");
      // 첫 판에는 "문에 딱 맞춰 줘!" 를 다 듣고 나서 떠난다. 그 전에 아이가 발판을 눌렀으면 그 친구가 타자마자 떠난다 (land)
      whenQuiet(
        lv.tries ? 0 : 250,
        () => sim.k === 0 && moves.current === 0,
        () => (roundRef.current.lv.tries ? sim.go() : onArrive()),
      );
    },
    land: (b, count) => {
      setN(count);
      playLand(count - 1);
      fx.haptic(10);
      face(sim.tower.filter((o) => o !== b).map((o) => o.f.id), "happy", 500);
      sim.go();
    },
    soft: () => {
      playCushion();
      sim.go();
    },
    arrive: onArrive,
    unveil: (i) => {
      setVeiled((v) => v.map((x, j) => (j === i ? false : x)));
      setAsking(false);
      playReveal();
    },
    short: onShort,
    bonk: onBonk,
    munch: onMunch,
    through: onThrough,
    pile: () => {
      setPhase("pile");
      after(700, () => phaseRef.current === "pile" && setFinger("tower"));
      fallTimer.current = after(FALL_MS, tumble);
    },
    leave: (left) => setN(left),
    drop: (b, i) => {
      const l = sim.layout;
      playPop(i + 1);
      face([b.f.id], "happy");
      if (l) burst(b.x, l.ground - l.s * 0.3, "pop", { count: 5, color: LOOKS[roundRef.current.place].bits[i % 5] });
    },
    fallen: onFallen,
  };

  /* ---------- 그리기 ---------- */

  const right = need();
  // 발판이 하나뿐인 단계: 문에 꼭 맞아 과일을 먹을 때까지 나와 있다
  const only = !lv.solo ? null : asking ? (right ?? lastOp.current) : "none";
  sim.pads = { more: only === null || only === "more", less: only === null || only === "less" };
  sim.invite = glow;
  /** 숫자를 숨긴 단계도 꼭 맞은 다음에는 보여 준다 */
  const badge = lv.badge || phase === "pile" || phase === "fall" || (phase === "play" && !!eaten[k]);
  const s = layout?.s ?? 0;
  const pointAt =
    !layout || !finger
      ? null
      : finger === "tower"
        ? { x: layout.tx, y: layout.ground - Math.min(1.1, FLOOR + n * STEP * 0.5) * s }
        : { x: layout[finger].x + layout[finger].w * 0.45, y: layout[finger].y + layout[finger].h * 0.5 };
  const line =
    said ??
    (phase === "pile"
      ? "톡! 하면 와르르"
      : phase === "load" && round.id === 0
        ? "문에 딱 맞춰 줘!"
        : phase === "play" && asking
          ? lv.solo
            ? right === "less"
              ? "한 명 내려 줘!"
              : "한 명 더 태워 줘!"
            : layout && layout.wide && layout.w < 700
              ? "하나 더? 빼기?"
              : "하나 더? 하나 빼기?"
          : null);

  return (
    <GameFrame scene="tower" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="와르르 친구 탑" emoji="🐻🐷🐸" />

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-place={place}
        data-turn={k}
        data-n={n}
        data-goal={story.gates[k] ?? 0}
        data-need={right ?? undefined}
        data-asking={asking}
        data-guided={round.plan.guided}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {layout ? (
          <TowerScene
            sim={sim}
            layout={layout}
            roundId={round.id}
            place={place}
            friends={round.friends}
            gates={story.gates}
            tallest={lv.max}
            k={k}
            n={n}
            badge={badge}
            veiled={veiled}
            eaten={eaten}
            gap={gap}
            moods={moods}
            reaching={reaching}
            tags={tags}
            only={only}
            glow={glow}
            words={words}
            onPad={onPad}
            onFriend={onFriend}
            onDoor={onDoor}
          />
        ) : null}

        {/* 병아리 */}
        {layout ? (
          <div
            className="pointer-events-none absolute flex items-center gap-3"
            style={{ left: layout.chick.x, top: layout.chick.y, height: layout.chick.s, zIndex: 45 }}
          >
            <span className="leading-none" style={{ fontSize: layout.chick.s * 0.84 }}>
              <Chick mood={chickMood} />
            </span>
            <AnimatePresence mode="wait" initial={false}>
              {line ? (
                <motion.div
                  key={line}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  style={{ originX: 0 }}
                >
                  <SpeechBubble tail="left" className="whitespace-nowrap px-4 py-1.5 text-xl sm:text-2xl short:py-1 short:text-lg">
                    {line}
                  </SpeechBubble>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        ) : null}

        <AnimatePresence>
          {pointAt ? (
            <motion.span
              key={`${finger}`}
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
          style={{ top: -UP, zIndex: 60 }}
          initial={false}
          animate={{ opacity: fade ? 1 : 0 }}
          transition={{ duration: fade ? FADE_MS / 1000 : 0.4 }}
        />
      </div>
    </GameFrame>
  );
}
