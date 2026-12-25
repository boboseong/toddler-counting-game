import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  isSpeaking,
  playDing,
  playDisguise,
  playDoze,
  playGiggle,
  playHum,
  playJump,
  playLand,
  playPeek,
  playPop,
  playQuilt,
  playRustle,
  playTap,
  playTiptoe,
  playToy,
  playTwinkle,
  prefetchSpeech,
  speak,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { said as saidIn } from "../lib/voices";
import { HINT_WAIT_MS, NEST_FAMILIES, nestLevel, nestPlan, obj, pick, shuffle, type NestFamily, type NestLevel, type NestPlan } from "../lib/data";
import { CUBBIES, SleepyNest, nestLayout, type NestBody, type NestNeed, type NestWho } from "../lib/nest";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { NestScene, type NestParent, type NestWord } from "../art/nest";
import { FAKE_HUES } from "../art/nestFakes";
import { UP } from "../art/nestPlaces";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 살금살금 둥지 (하나 더와 하나 빼기는 서로를 되돌린다).
 * 낮잠 자는 엄마(아빠) 몰래 아기들이 선물을 구하러 나간다. 둥지의 머리 수가 늘 식구 수와 같아야 엄마가 깜빡 속는다.
 * - 아기가 하나 나가면 선반의 가짜(잠옷 모자를 쓴 호박 · 주전자 · 감자…)를 하나 넣고(하나 더),
 *   아기가 하나 돌아오면 가짜를 하나 뺀다(하나 빼기). 누르는 것은 늘 가짜다. 더하기 단추도 숫자 단추도 없다
 * - 맞추면 엄마가 실눈을 뜨고 머리를 하나씩 세어 본 다음, 가짜를 꼭 안고 다시 잔다
 * - 거꾸로 하면 정말 그렇게 된다: 하나 더 모자라거나 남아서 엄마가 "음~?" 하고 갸웃하다가 다시 존다. 틀렸다고 하지 않고,
 *   그때부터 누를 것이 빛난다. 아이는 거기서 이어서 한다
 * - 처음에는 빈 베개가 보이고(beds), 다음에는 다닥다닥 붙어 앉아서 빈자리가 없고, 마지막에는 이불을 덮은 사이에 바뀐다(veil)
 * - 누르기 전에 한마디(지금 몇), 누른 뒤에 한마디(하나 더! 셋!)만 한다. 말하는 동안에도 누를 수 있고 기다리게 하는 잠금은 없다
 * 같이 하는 판(어려워한 다음 판)은 누를 것이 처음부터 빛나고, 거꾸로는 눌러도 통통 튈 뿐이다.
 */

interface Round {
  id: number;
  lv: NestLevel;
  plan: RoundPlan;
  story: NestPlan;
  family: NestFamily;
  babies: NestWho[];
  fakes: NestWho[];
}

/** load 머리들이 올라온다 · play 나가고 들어온다 · end 선물이다 */
type Phase = "load" | "play" | "end";

/** 가만히 있으면 우리 식구가 몇인지 한 번 더 알려 주는 때 · 손가락이 나오는 때 (누를 것이 빛나는 HINT_WAIT_MS 앞뒤로) */
const AGAIN_MS = 8000;
const FINGER_MS = 23_000;
/** 엄마가 눈을 뜨고 세기 시작할 때까지 · 다 세고 흐뭇해하는 시간 · 갸웃하는 시간 · 다시 잠든 뒤 다음 아기까지 */
const OPEN_MS = 300;
const GLAD_MS = 850;
const HMM_MS = 1500;
const REST_MS = 380;
/** 선물을 준 때부터 별까지 · 다음 판까지 */
const STAR_MS = 900;
const NEXT_MS = 2900;
/** 다음 집으로 갈 때 하얗게 덮이는 시간 */
const FADE_MS = 240;
/** 아기를 톡톡 세는 사이. 이 안에 가짜를 누르면 빼지 않고 이어서 센다 */
const TALLY_MS = 1800;

const NOBODY: ReadonlySet<string> = new Set();

/** 앞 판(prev)과 식구 수 · 집이 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const id = prev ? prev.id + 1 : 0;
  const lv = nestLevel(level);
  const story = nestPlan(lv, prev?.story);
  // 한눈에 다른 것끼리 넷 (수박과 선인장처럼 색이 비슷한 것은 한 판에 같이 나오지 않는다)
  const hues = new Set<string>();
  const kinds = shuffle(FAKE_HUES.map((_, i) => i))
    .filter((i) => !hues.has(FAKE_HUES[i]) && hues.add(FAKE_HUES[i]))
    .slice(0, CUBBIES);
  return {
    id,
    lv,
    plan,
    story,
    family: pick(NEST_FAMILIES, prev?.family),
    babies: Array.from({ length: story.home }, (_, i) => ({ id: `${id}-b${i}`, kind: "baby", who: i })),
    fakes: kinds.map((who, i) => ({ id: `${id}-f${i}`, kind: "fake", who })),
  };
}

/** 맞춘 다음에 병아리가 보여 주는 말 (소리 없이 글로만): "둘에 하나 더하면 셋!" */
const sumOf = (n: number, op: NestNeed) =>
  op === "more" ? (n > 1 ? `${P.count(n - 1)}에 하나 더하면 ${P.count(n)}!` : "딱 맞다!") : `${P.count(n + 1)}에서 하나 빼면 ${P.count(n)}!`;

export default function NestGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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
  const { lv, story, family } = round;

  const [phase, setPhaseState] = useState<Phase>("load");
  const phaseRef = useRef<Phase>("load");
  const setPhase = (v: Phase) => {
    phaseRef.current = v;
    setPhaseState(v);
  };
  const [parent, setParentState] = useState<NestParent>("sleep");
  const parentRef = useRef<NestParent>("sleep");
  const setParent = (v: NestParent) => {
    parentRef.current = v;
    setParentState(v);
  };
  const [gaze, setGaze] = useState(0);
  const [bubblePopped, setBubblePopped] = useState(false);
  /** 지금 몇 번째 일인지 · 아이가 맞출 차례다 */
  const [turn, setTurn] = useState(0);
  const turnRef = useRef(0);
  const [asking, setAsking] = useState(false);
  const [helping, setHelpingState] = useState(false);
  const helpRef = useRef(false);
  const setHelping = (v: boolean) => {
    helpRef.current = v;
    setHelpingState(v);
  };
  const [finger, setFinger] = useState(false);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [tags, setTags] = useState<Record<string, number>>({});
  const [wag, setWag] = useState<ReadonlySet<string>>(NOBODY);
  const [knock, setKnock] = useState(0);
  const [sway, setSway] = useState<{ spot: number; id: number } | null>(null);
  const [words, setWords] = useState<NestWord[]>([]);
  /** 병아리의 말풍선에 잠깐 뜨는 말 */
  const [said, setSaid] = useState<string | null>(null);
  const [fade, setFade] = useState(false);
  /** 셈(sim)이 바뀌었으니 다시 그린다 */
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  const simRef = useRef<SleepyNest | null>(null);
  if (!simRef.current) simRef.current = new SleepyNest();
  const sim = simRef.current;

  const [chickMood, flashChick] = useMood(phase === "end" ? "cheer" : "idle");

  /** 이번 일에서 벌써 골랐다 · 이번 판에서 무언가 눌렀다 · 넣고 뺀 횟수 */
  const chosen = useRef(false);
  const touched = useRef(false);
  const moves = useRef(0);
  const lastOp = useRef<NestNeed>("more");
  /** 둥지의 머리를 톡톡 세고 있던 때 */
  const tallied = useRef(-TALLY_MS);
  const idled = useRef(false);
  /** 엄마가 깨어날 때를 기다리는 중 · 깨어 있는 동안의 일들 (아이가 이어서 누르면 거둔다) */
  const waking = useRef(false);
  const awake = useRef<number[]>([]);
  const idleTimers = useRef<number[]>([]);
  const saidTimer = useRef<number | null>(null);
  const wagTimer = useRef<number | null>(null);
  const ids = useRef(0);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(() => (ready ? nestLayout(box.w, box.h, story.home, lv.beds) : null), [ready, box.w, box.h, story.home, lv.beds]);
  useLayoutEffect(() => {
    sim.resize(layout);
    redraw();
  }, [sim, layout]);

  /* ---------- 자잘한 도구 ---------- */

  /** 표정을 잠깐 바꾼다 */
  const face = (list: string[], mood: Mood, ms: number) => {
    setMoods((m) => ({ ...m, ...Object.fromEntries(list.map((id) => [id, mood])) }));
    after(ms, () => setMoods((m) => Object.fromEntries(Object.entries(m).filter(([id, v]) => v !== mood || !list.includes(id)))));
  };

  /** 무대의 (x, y) 에서 조각이 터진다 */
  const burst = (x: number, y: number, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) fx.burst(r.left + x, r.top + y, kind, opts);
  };

  const write = (text: string, kind: NestWord["kind"], ms: number) => {
    const id = ++ids.current;
    setWords([{ id, text, kind }]);
    after(ms, () => setWords((list) => list.filter((v) => v.id !== id)));
  };

  /** 병아리의 말풍선에 잠깐 */
  const show = (text: string, ms: number) => {
    if (saidTimer.current) window.clearTimeout(saidTimer.current);
    setSaid(text);
    saidTimer.current = after(ms, () => setSaid(null));
  };

  /** 이 머리들이 까딱까딱 자기를 봐 달라고 한다 */
  const wave = (list: NestBody[], ms = 900) => {
    if (wagTimer.current) window.clearTimeout(wagTimer.current);
    setWag(new Set(list.map((b) => b.f.id)));
    wagTimer.current = after(ms, () => setWag(NOBODY));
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

  const toys = (at: NestBody["at"]) => sim.bodies.filter((b) => b.f.kind === "fake" && b.at === at);
  /** 지금 아이가 할 일 */
  const need = (): NestNeed | null => (phaseRef.current === "play" && !sim.covered ? sim.need : null);

  /* ---------- 도와주기 ---------- */

  const dropIdle = () => {
    idleTimers.current.forEach((t) => window.clearTimeout(t));
    idleTimers.current = [];
  };

  /** 우리 식구는 몇! (숫자표가 통통) */
  const tellHome = () => {
    setKnock((k) => k + 1);
    speak(P.count(roundRef.current.story.home), { pitch: 1.25 });
  };

  /** 한참 가만히 있으면: 우리 식구가 몇인지 한 번 더 → 누를 것이 빛나고 → 손가락이 나온다 */
  const watch = () => {
    dropIdle();
    if (!need()) return;
    const at = (ms: number, fn: () => void) => idleTimers.current.push(after(ms, () => need() && fn()));
    if (!helpRef.current) at(AGAIN_MS, tellHome);
    at(HINT_WAIT_MS, () => {
      if (!idled.current) {
        idled.current = true;
        report.idle();
      }
      setHelping(true);
      speak(P.nestGlow, { pitch: 1.25 });
    });
    at(FINGER_MS, () => setFinger(true));
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    touched.current = true;
    setFinger(false);
    watch();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    if (!ready) return;
    sim.setRound(round.babies, round.fakes, { home: story.home, out: story.out, beds: lv.beds, veil: lv.veil });
    redraw();
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided);
    setHelping(r.plan.guided);
    prefetchSpeech([
      P.nestIntro[r.lv.ops],
      P.nestMore,
      P.nestLess,
      P.nestGlow,
      saidIn("small", P.nestGift),
      ...Array.from({ length: 4 }, (_, i) => r.story.home - 1 + i).filter((n) => n > 0).map((n) => P.count(n)),
    ]);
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
      touched.current = false;
      moves.current = 0;
      idled.current = false;
      waking.current = false;
      awake.current = [];
      turnRef.current = 0;
      const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
      setPhase("load");
      setParent("sleep");
      setGaze(0);
      setBubblePopped(false);
      setTurn(0);
      setAsking(false);
      setFinger(false);
      setMoods({});
      setTags({});
      setWag(NOBODY);
      setKnock(0);
      setSway(null);
      setWords([]);
      setSaid(null);
      setFade(false);
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 나가고 들어온다 ---------- */

  const startTurn = () => {
    const r = roundRef.current;
    const op = r.story.turns[turnRef.current];
    if (op === undefined) {
      sim.finish();
      redraw();
      return;
    }
    chosen.current = false;
    touched.current = false;
    setHelping(r.plan.guided);
    if (r.lv.veil) sim.hide(op);
    else if (op > 0) sim.leave();
    else sim.comeBack();
    redraw();
  };

  /** 아이가 맞출 차례가 되었다 (그 전에 벌써 맞췄으면 아니다) */
  const ask = () => {
    redraw();
    if (!need()) return;
    setAsking(true);
    watch();
    if (touched.current) return;
    const r = roundRef.current;
    const first = r.id === 0 && turnRef.current === 0;
    // 놀이에 들어와 처음에는 무엇을 하는지, 그다음부터는 지금 몇인지 한마디만 한다.
    // 이불을 걷은 다음에는 몇이 되었는지 아이가 세어 볼 차례라, 우리 식구가 몇인지만 말한다
    if (first && r.lv.ops === "mix") {
      setKnock((k) => k + 1);
      speak([P.nestIntro.mix, P.count(r.story.home)], { pitch: 1.25 });
    } else if (first) speak(P.nestIntro[r.lv.ops], { pitch: 1.25 });
    else if (r.lv.veil) tellHome();
    else speak(P.count(sim.n), { pitch: 1.25 });
    // 하나만 하면 되는 단계의 첫 판에는 누르는 것이라고 손가락으로 알려 준다
    if (first && r.lv.ops !== "mix") after(1300, () => moves.current === 0 && need() && setFinger(true));
  };

  /* ---------- 엄마가 깬다 ---------- */

  const dropWake = () => {
    awake.current.forEach((t) => window.clearTimeout(t));
    awake.current = [];
  };
  const later = (ms: number, fn: () => void) => awake.current.push(after(ms, fn));

  const sleep = () => {
    sim.frozen = false;
    setParent("sleep");
    setTags({});
    setGaze(0);
  };

  /** 움직이던 머리들이 다 앉으면 엄마가 실눈을 뜬다 */
  const settle = () => {
    if (waking.current) return;
    waking.current = true;
    const tick = () =>
      after(60, () => {
        if (phaseRef.current !== "play") return;
        if (sim.busy) {
          tick();
          return;
        }
        waking.current = false;
        if (!sim.need) count();
        else if (lastOp.current !== sim.need) wonder();
      });
    tick();
  };

  /** 하나, 둘, 셋… 딱 맞네. 가짜를 꼭 안고 다시 잔다 */
  const count = () => {
    dropWake();
    dropIdle();
    setAsking(false);
    setFinger(false);
    setTags({});
    sim.frozen = true;
    setParent("count");
    setGaze(-1);
    playTwinkle();
    const heads = sim.order();
    const n = heads.length;
    const step = Math.max(95, Math.min(190, 1050 / n));
    heads.forEach((b, i) =>
      later(OPEN_MS + i * step, () => {
        setTags((t) => ({ ...t, [b.f.id]: i + 1 }));
        setGaze(n > 1 ? (i / (n - 1)) * 2 - 1 : 0);
        b.qv += 3;
        playLand(i);
      }),
    );
    later(OPEN_MS + n * step + 120, () => {
      setParent("glad");
      playHum(false);
      fx.haptic([10, 40, 10]);
      flashChick("cheer", 1000);
      show(sumOf(n, lastOp.current), 2000);
      const l = sim.layout;
      const doll = toys("nest").at(-1);
      if (l) {
        const at = doll ? sim.seat(doll) : { x: l.cx, y: l.rim };
        burst(at.x, at.y - l.b * 0.9, "hearts", { count: 5 });
      }
    });
    later(OPEN_MS + n * step + 120 + GLAD_MS, () => {
      sleep();
      turnRef.current += 1;
      setTurn(turnRef.current);
      later(REST_MS, startTurn);
    });
  };

  /** 음~? 갸웃거리다가 다시 존다. 이제 누를 것이 빛난다 */
  const wonder = () => {
    dropWake();
    sim.frozen = true;
    setTags({});
    setParent("hmm");
    playHum(true);
    write("음~?", "think", HMM_MS - 100);
    flashChick("surprised", 900);
    later(HMM_MS, () => {
      sleep();
      playDoze();
      watch();
    });
  };

  /* ---------- 누르기 ---------- */

  /** 지금은 넣거나 뺄 때가 아닌 가짜: 통통 튄다 (못 누른 것처럼 보이지 않게) */
  const bounce = (b: NestBody) => {
    sim.poke(b);
    playToy(b.f.who);
  };

  /** 가짜를 넣거나(선반에서) 뺀다(둥지에서) */
  const act = (b: NestBody, op: NestNeed) => {
    touch();
    fx.haptic(12);
    const r = roundRef.current;
    const right = need();
    const calm = guard.accept();
    const awakeNow = parentRef.current === "count" || parentRef.current === "glad";
    // 거꾸로는 한 번만 해 본다 (막 눌러도 끝에는 딱 맞게). 하나만 하면 되는 단계와 같이 하는 판에서는 통통 튈 뿐이다
    if (!right || !calm || awakeNow || b.route.length || (op !== right && (helpRef.current || r.lv.ops !== "mix"))) {
      bounce(b);
      return;
    }
    if (parentRef.current === "hmm") {
      dropWake();
      sleep();
    }
    moves.current += 1;
    lastOp.current = op;
    const to = sim.n + (op === "more" ? 1 : -1);
    if (!chosen.current) {
      chosen.current = true;
      if (op !== right) report.miss();
    }
    if (op !== right) setHelping(true);
    const did = op === "more" ? P.nestMore : P.nestLess;
    speak(to < 1 ? did : [did, P.count(to)], { pitch: 1.25 });
    show(did, 1500);
    setTags({});
    playJump();
    if (op === "more") sim.put(b);
    else sim.pull(b);
    redraw();
  };

  /** 둥지나 마당의 머리를 톡 */
  const onHead = (id: string) => {
    const b = sim.body(id);
    if (!b) return;
    const now = performance.now();
    if (b.f.kind === "fake") {
      if (b.at !== "nest") return;
      // 아기를 톡톡 세던 중이면 가짜도 이어서 센다 (세다가 빠져나가면 몇인지 알 수 없다)
      if (need() !== "more" || now - tallied.current > TALLY_MS) {
        act(b, "less");
        return;
      }
    }
    touch();
    fx.haptic(8);
    sim.poke(b);
    if (b.at !== "nest" || phaseRef.current !== "play") {
      playGiggle(b.f.who);
      face([id], "cheer", 700);
      return;
    }
    // 몇 번째인지 말해 준다 (누른 만큼 세어 볼 수 있다)
    tallied.current = now;
    const nth = sim.order().indexOf(b) + 1;
    playLand(nth - 1);
    if (parentRef.current !== "sleep") return;
    face([id], "happy", 700);
    setTags((t) => ({ ...t, [id]: nth }));
    after(1300, () =>
      setTags((t) => {
        const { [id]: _, ...rest } = t;
        return parentRef.current === "sleep" ? rest : t;
      }),
    );
    speak(P.count(nth), { pitch: 1.25 });
    if (need() === "less") wave(toys("nest"));
  };

  /** 선반의 칸을 톡: 가짜가 있으면 넣는다. 비었으면 둥지에 가 있는 그 가짜가 까딱까딱 */
  const onCubby = (spot: number) => {
    const b = sim.bodies.find((o) => o.f.kind === "fake" && o.spot === spot);
    if (!b) return;
    if (b.at === "cubby") {
      act(b, "more");
      return;
    }
    touch();
    playTap();
    sim.poke(b);
    wave([b]);
  };

  /** 빈 베개를 톡: 선반의 가짜들이 저요, 저요 */
  const onPillow = () => {
    touch();
    playTap();
    const list = toys("cubby");
    list.forEach((b) => sim.poke(b));
    wave(list);
  };

  const onPlant = (spot: number) => {
    touch();
    playRustle();
    setSway({ spot, id: ++ids.current });
  };

  const onSign = () => {
    touch();
    playTap();
    tellHome();
  };

  /** 자고 있는 엄마를 톡: 콧방울이 톡 터지고 음냐음냐. 아기들은 화들짝 */
  const onParent = () => {
    touch();
    fx.haptic(8);
    if (parentRef.current !== "sleep") {
      playGiggle(6);
      return;
    }
    if (!bubblePopped) {
      const l = sim.layout;
      if (l) burst(l.parent.x + l.parent.s * 0.1, l.parent.y + l.parent.s * 0.56, "pop", { count: 5, color: "#9ed9fb" });
      playPop(3);
      setBubblePopped(true);
      after(1500, () => setBubblePopped(false));
    }
    after(160, playDoze);
    face(sim.crew.filter((b) => b.f.kind === "baby").map((b) => b.f.id), "surprised", 650);
  };

  const onQuilt = () => {
    playGiggle(Math.floor(Math.random() * 6));
    fx.haptic(8);
  };

  /* ---------- 판의 끝: 짠! 선물이야! ---------- */

  const onHomeAll = () => {
    const r = roundRef.current;
    const l = sim.layout;
    setPhase("end");
    dropIdle();
    setFinger(false);
    setParent("wow");
    sim.jumpAll(3.4);
    playDing();
    write("짠!", "big", 1500);
    speak(saidIn("small", P.nestGift), { pitch: 1.35 });
    fx.haptic([12, 40, 12, 40, 18]);
    if (l) burst(l.cx, l.rim - l.b * 0.9, "confetti", { count: 26 });
    after(620, () => {
      setParent("joy");
      if (l) burst(l.parent.x, l.parent.y + l.parent.s * 0.4, "hearts", { count: 8 });
      sim.jumpAll(3);
    });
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
    pop: (n) => playLand(n - 1),
    ready: () => {
      setPhase("play");
      // 우리 식구는 셋! 하고 나서 첫 아기가 나간다. 도전 판은 북소리 뒤에
      whenQuiet(
        round.plan.challenge ? 500 : 0,
        () => true,
        () => {
          if (!touched.current) tellHome();
          after(touched.current ? 200 : 950, startTurn);
        },
      );
    },
    peek: (b) => {
      playPeek();
      face([b.f.id], "surprised", 500);
    },
    out: () => {
      redraw();
      playJump();
    },
    toe: playTiptoe,
    down: () => {
      playTap();
      ask();
    },
    gift: (b) => {
      playPop(5);
      face([b.f.id], "happy", 1200);
      redraw();
    },
    back: (b) => {
      playPop(4);
      face([b.f.id], "happy", 900);
      if (phaseRef.current === "play" && turnRef.current < roundRef.current.story.turns.length) ask();
      else redraw();
    },
    land: (b) => {
      playToy(b.f.who);
      after(70, playDisguise);
      fx.haptic(10);
      burst(b.x, b.y - b.s * 0.7, "sparkle", { count: 6 });
      redraw();
      settle();
    },
    shelved: (b) => {
      playToy(b.f.who);
      redraw();
      if (turnRef.current < roundRef.current.story.turns.length) settle();
    },
    tuck: () => {
      playPop(2);
      redraw();
    },
    cover: () => playQuilt(true),
    hush: () => {
      redraw();
      playGiggle(4);
      after(330, () => playGiggle(2));
    },
    bared: () => {
      playQuilt(false);
      ask();
    },
    home: onHomeAll,
  };

  /* ---------- 그리기 ---------- */

  const right = need();
  const eyesOpen = parent !== "sleep";
  /** 엄마가 눈을 뜨면 둥지의 아기는 자는 척하고, 밖의 아기는 얼음이 된다 */
  const poses: Record<string, Mood> = {};
  for (const b of sim.bodies) {
    if (b.f.kind !== "baby") continue;
    poses[b.f.id] = phase === "end" ? "cheer" : eyesOpen ? (b.at === "nest" ? "sleepy" : "surprised") : (moods[b.f.id] ?? "idle");
  }
  const shining = helping && asking && right ? toys(right === "more" ? "cubby" : "nest").filter((b) => !b.route.length) : [];
  const glow = shining.length ? new Set(shining.map((b) => b.f.id)) : NOBODY;
  const target = finger && right ? toys(right === "more" ? "cubby" : "nest").find((b) => !b.route.length) : undefined;
  const pointAt = target && layout ? { x: target.x + target.s * 0.06, y: target.y - target.s * (right === "more" ? 0.72 : 0.52) } : null;
  const line =
    said ??
    (phase === "end"
      ? P.nestGift
      : phase === "load"
        ? round.id === 0
          ? "쉿! 낮잠 시간이야"
          : null
        : asking && right
          ? lv.ops === "more"
            ? "빈자리에 하나 넣어 줘!"
            : lv.ops === "less"
              ? "가짜를 하나 빼 줘!"
              : `${obj(P.count(story.home))} 맞춰 줘!`
          : null);

  return (
    <GameFrame scene="nest" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="살금살금 둥지" emoji="🪺🎃" />

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-family={family}
        data-turn={turn}
        data-turns={story.turns.length}
        data-n={sim.n}
        data-home={story.home}
        data-need={right ?? undefined}
        data-asking={asking}
        data-parent-state={parent}
        data-guided={round.plan.guided}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {layout ? (
          <NestScene
            sim={sim}
            layout={layout}
            roundId={round.id}
            family={family}
            home={story.home}
            beds={lv.beds}
            parent={parent}
            gaze={gaze}
            popped={bubblePopped}
            moods={poses}
            tags={tags}
            glow={glow}
            wag={wag}
            lit={helping && asking && right === "more"}
            gifts={phase === "end"}
            sway={sway}
            knock={knock}
            heads={helping && asking && right ? sim.n : null}
            words={words}
            onHead={onHead}
            onCubby={onCubby}
            onPillow={onPillow}
            onPlant={onPlant}
            onSign={onSign}
            onParent={onParent}
            onQuilt={onQuilt}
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
              key={target?.f.id}
              className="pointer-events-none absolute text-5xl drop-shadow-lg sm:text-6xl short:text-4xl"
              style={{ left: pointAt.x, top: pointAt.y, x: "-42%", zIndex: 52 }}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: [16, 0, 16] }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ y: { duration: 0.85, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
            >
              <Glyph emoji="👆" />
            </motion.span>
          ) : null}
        </AnimatePresence>

        {/* 다음 집으로: 잠깐 하얗게 */}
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
