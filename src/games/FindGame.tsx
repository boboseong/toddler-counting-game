import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playBubble,
  playDing,
  playJump,
  playNote,
  playPop,
  playSlide,
  playSplash,
  playSpout,
  playTap,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import {
  FIND_SET,
  HINT_WAIT_MS,
  SLIDE_FRIENDS,
  findLevel,
  findNums,
  pick,
  pickTarget,
  shuffle,
  type NumberWord,
} from "../lib/data";
import { SlidePark, rideSeconds, slideLayout, type Rider } from "../lib/slides";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { SLIDE_COLORS, SLIDE_THEMES, SlideScene, type SlideFriend, type SlideTheme, type SlideWord } from "../art/slides";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 숫자 미끄럼틀 (놀이 id 는 예전의 숫자 찾기 그대로 find). 숫자의 소리와 모양을 잇는 놀이다.
 * 숫자 모양의 미끄럼틀이 있고, 병아리가 숫자를 부른다: "셋!" 또는 "삼!". 그 숫자를 누르면 구름에서 기다리던 친구가
 * 숫자를 쓰는 차례대로 미끄러져 내려와 물에 풍덩 빠진다.
 * - 말은 한 판에 두 번뿐이다: 부를 때 한 번 "셋!", 누른 숫자가 제 이름을 한 번 "셋!". 나머지는 소리와 움직임으로 보여 준다.
 *   들어야 할 숫자가 다른 말에 묻히지 않게 친구의 말이나 칭찬을 끼워 넣지 않는다
 * - 한 미끄럼틀에서는 한 가지 말로만 부른다 (Yard.how). "넷" 과 "사" 는 미끄럼틀이 바뀔 때 갈린다
 * - 누른 숫자는 맞든 다르든 제 이름을 말한다. 어느 것을 눌러도 소리와 모양이 이어진다
 * - 다른 숫자를 누르면 그 숫자를 타고 내려가 작게 풍덩 하고, 물기둥이 친구를 도로 구름 위로 올려 준다. 틀렸다고 하지 않는다.
 *   누르자마자 맞는 숫자가 커졌다 작아졌다 하며 빛나고, 친구가 내려가는 동안에도 바로 누를 수 있다.
 *   눌러 본 숫자는 그 판이 끝날 때까지 흐려진다
 * - 맞히면 친구가 그 숫자가 적힌 튜브를 타고 물에 뜬다
 * - 미끄럼틀은 친구 셋(FIND_SET)이 탈 때까지 그대로 있다가 새 숫자 · 새 물(물 · 거품 · 볼풀)로 바뀐다
 * - 기다리게 하는 잠금은 없다. 축하하는 동안 숫자를 누르면 고무 오리가 타고 내려가고, 물을 누르면 물이 튄다
 * 어려워지는 것은 숫자의 크기뿐이다 (data 의 FIND_LEVELS).
 */

/** 친구 셋이 타는 동안 그대로 있는 미끄럼틀 */
interface Yard {
  id: number;
  level: number;
  nums: number[];
  /** 숫자를 부르는 말: 하나둘셋 또는 일이삼 가운데 한 가지로만 */
  how: NumberWord;
  colors: number[];
  theme: SlideTheme;
}

interface Round {
  id: number;
  plan: RoundPlan;
  yard: Yard;
  /** 이 미끄럼틀의 몇 번째 친구인지 (0부터) */
  nth: number;
  target: number;
  /** 바로 앞 판과 같은 숫자다 */
  again: boolean;
  who: number;
  /** 새로 오른 단계의 첫 판: 새 숫자를 고무 오리가 먼저 타 보인다 */
  demo: boolean;
}

/** 이만큼 가만히 있으면 숫자를 한 번 더 부른다 (도움이 아니다) */
const REPEAT_MS = 8000;
const MAX_HINTS = 2;
/** 풍덩 하고 튜브를 타고 떠오르는 것을 보고 별을 받기까지 */
const DONE_MS = 1200;
/** 별을 받은 뒤 다음 친구가 오기까지 · 셋째 친구 뒤에는 오리들이 다 같이 내려오는 것을 볼 만큼 */
const NEXT_MS = 550;
const PARTY_MS = 2100;
/** 도전 판 뒤에는 앱이 "우와, 더 어려운 것도 해냈어!" 하고 나서 다음 숫자를 부르게 조금 더 기다린다 (App 의 1300ms 보다 길게) */
const LEVEL_UP_MS = 1450;
/** 미끄럼틀이 바뀔 때 치우는 시간 */
const CLEAR_MS = 430;

const wordOf = (n: number, how: NumberWord) => (how === "sino" ? P.numeral(n) : P.count(n));

function makeYard(level: number, target: number, prev: Yard | null): Yard {
  // 일이삼과 하나둘셋은 미끄럼틀이 바뀔 때마다 번갈아
  const how: NumberWord = prev ? (prev.how === "sino" ? "native" : "sino") : Math.random() < 0.5 ? "sino" : "native";
  const all = SLIDE_COLORS.map((_, i) => i);
  const i = prev ? SLIDE_THEMES.indexOf(prev.theme) + 1 : 0;
  return {
    id: prev ? prev.id + 1 : 0,
    level,
    nums: findNums(target, findLevel(level), how),
    how,
    colors: shuffle(all),
    theme: SLIDE_THEMES[i % SLIDE_THEMES.length],
  };
}

function makeRound(level: number, plan: RoundPlan, prev: Round | null, used: number[]): Round {
  const lv = findLevel(level);
  const demo = plan.challenge && lv.fresh.length > 0;
  const base = {
    id: prev ? prev.id + 1 : 0,
    plan,
    who: pick(SLIDE_FRIENDS.map((_, i) => i).filter((i) => !used.includes(i))),
    demo,
  };
  const room = prev !== null && prev.nth < FIND_SET - 1 && !demo;
  if (prev && room && plan.guided) {
    // 어려워한 바로 다음 판: 방금 헷갈린 숫자를 같은 자리에서 한 번 더 (단계는 내려갔어도 미끄럼틀은 그대로)
    return { ...base, yard: prev.yard, nth: prev.nth + 1, target: prev.target, again: true };
  }
  if (prev && room && prev.yard.level === level) {
    // 방금 부른 숫자는 피한다. 미끄럼틀이 둘뿐일 때만 가끔 한 번 더 불러서, 번갈아 누르기만 해도 맞는 일이 없게 한다
    const { nums } = prev.yard;
    const again = nums.length === 2 && !prev.again && Math.random() < 0.5;
    return { ...base, yard: prev.yard, nth: prev.nth + 1, target: again ? prev.target : pick(nums, prev.target), again };
  }
  const target = demo ? pick(lv.fresh) : pickTarget(lv.min, lv.max, lv.fresh, prev?.target);
  return { ...base, yard: makeYard(level, target, prev?.yard ?? null), nth: 0, target, again: false };
}

export default function FindGame({ level, stars, tapGap, voiceOn, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const levelRef = useRef(level);
  levelRef.current = level;

  const [round, setRound] = useState<Round>(() => makeRound(level, plan(), null, []));
  const roundRef = useRef(round);
  roundRef.current = round;
  const { nums } = round.yard;
  const answer = nums.indexOf(round.target);
  const idOf = (r: Round) => `f${r.id}`;

  /** play 고르는 중 · ride 맞는 숫자를 타고 내려가는 중 · win 풍덩 */
  const [phase, setPhaseState] = useState<"play" | "ride" | "win">("play");
  const phaseRef = useRef(phase);
  const setPhase = (v: "play" | "ride" | "win") => {
    phaseRef.current = v;
    setPhaseState(v);
  };
  const [friends, setFriends] = useState<SlideFriend[]>([{ id: idOf(round), who: round.who, badge: null }]);
  const [ducks, setDucks] = useState<string[]>([]);
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [glow, setGlow] = useState(false);
  const [asleep, setAsleep] = useState<number[]>([]);
  const [kick, setKick] = useState<{ id: number; slide: number; kind: "shake" | "cheer" } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [words, setWords] = useState<SlideWord[]>([]);
  /** 숫자를 부를 때마다 말풍선이 통통 튄다 */
  const [pulse, setPulse] = useState(0);

  const parkRef = useRef<SlidePark | null>(null);
  if (!parkRef.current) parkRef.current = new SlidePark();
  const park = parkRef.current;

  const [chickMood, flashChick] = useMood(phase === "win" ? "cheer" : "idle");

  /** 이번 판에 눌러 본 다른 미끄럼틀 */
  const tapped = useRef<number[]>([]);
  const hints = useRef(0);
  /** 이번 판에 숫자를 불렀거나 아이가 벌써 탔다 */
  const asked = useRef(false);
  /** 다른 숫자를 타고 내려간 친구가 구름으로 돌아오면 다시 부른다 */
  const returning = useRef(false);
  const count = useRef(0);
  const taps = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const repeatTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(() => (ready ? slideLayout(box.w, box.h, nums) : null), [ready, box.w, box.h, nums]);
  useLayoutEffect(() => {
    park.layout = layout;
  }, [park, layout]);

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  const fresh = () => ++count.current;

  const face = (id: string, mood: Mood, ms?: number) => {
    setMoods((m) => ({ ...m, [id]: mood }));
    if (ms) after(ms, () => setMoods((m) => (m[id] === mood ? { ...m, [id]: "idle" } : m)));
  };

  const nudge = (slide: number, kind: "shake" | "cheer") => setKick({ id: fresh(), slide, kind });

  /** 누른 숫자 위에 이름을 잠깐 띄운다 */
  const write = (text: string, x: number, y: number, ms: number) => {
    const id = fresh();
    setWords((list) => [...list, { id, text, x, y }]);
    after(ms, () => setWords((list) => list.filter((w) => w.id !== id)));
  };

  /** 숫자를 부른다. before 는 앞에 붙이는 말 */
  const call = (before: string[] = []) => {
    const r = roundRef.current;
    asked.current = true;
    speak([...before, wordOf(r.target, r.yard.how)], { pitch: 1.2 });
    if (before.length) after(speakDuration(before), () => setPulse((v) => v + 1));
    else setPulse((v) => v + 1);
  };

  /** 앞의 말(칭찬 등)이 끝난 뒤에. 그 전에 숫자를 불렀거나 아이가 탔으면 하지 않는다 */
  const whenQuiet = (minMs: number, fn: () => void) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (asked.current || phaseRef.current !== "play") return;
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else fn();
      });
    tick(minMs);
  };

  /* ---------- 다시 부르기 · 도와주기 ---------- */

  const scheduleRepeat = () => {
    drop(repeatTimer);
    repeatTimer.current = after(REPEAT_MS, () => {
      if (phaseRef.current !== "play" || isSpeaking()) return;
      call();
      park.bounce(idOf(roundRef.current), 3);
    });
  };

  const scheduleIdle = () => {
    drop(idleTimer);
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = after(HINT_WAIT_MS, () => {
      if (phaseRef.current !== "play") return;
      hints.current += 1;
      report.idle();
      setGlow(true);
      call([P.slideGlow]);
      scheduleRepeat();
      scheduleIdle();
    });
  };

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    if (phaseRef.current !== "play") return;
    scheduleIdle();
    scheduleRepeat();
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    park.setSlides(nums.length);
  }, [round.yard.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 고무 오리가 slide 번째 숫자를 타고 내려간다 */
  const sendDuck = (slide: number) => {
    const id = `d${fresh()}`;
    setDucks((list) => [...list, id]);
    park.duck(id, slide);
    after(6000, () => setDucks((list) => list.filter((d) => d !== id)));
  };

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided, r.target);
    prefetchSpeech([
      ...r.yard.nums.map((n) => wordOf(n, r.yard.how)),
      P.slideGlow,
    ]);
    park.arrive(idOf(r));
    playJump();
    if (r.plan.guided) setGlow(true);
    if (r.demo) {
      // 도전 판은 북소리 뒤에 고무 오리가 새 숫자를 먼저 타 보인다. 소개하는 말이 곧 부르는 말이다: "새 숫자다! 십이!"
      whenQuiet(900, () => {
        const i = r.yard.nums.indexOf(r.target);
        sendDuck(i);
        call([P.slideNew]);
        after(speakDuration(P.slideNew), () => nudge(i, "cheer"));
      });
    } else {
      // 놀이에 들어와 첫 판에만 무엇을 하는지 말하고, 그다음부터는 숫자만 부른다
      whenQuiet((r.id === 0 ? 450 : 380) + (r.plan.challenge ? 700 : 0), () => call(r.id === 0 ? [P.slideIntro] : []));
    }
    scheduleIdle();
    scheduleRepeat();
    return () => {
      drop(idleTimer);
      drop(repeatTimer);
    };
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    const prev = roundRef.current;
    const r = makeRound(levelRef.current, planRef.current(), prev, friends.map((f) => f.who).concat(prev.who));
    const moving = r.yard.id !== prev.yard.id;
    const begin = () => {
      clearAll();
      drop(idleTimer);
      drop(repeatTimer);
      guard.resetRound();
      tapped.current = [];
      hints.current = 0;
      asked.current = false;
      returning.current = false;
      taps.current = 0;
      setPhase("play");
      setGlow(false);
      setAsleep([]);
      setKick(null);
      setWords([]);
      setLeaving(false);
      setDucks([]);
      setMoods({});
      if (moving) park.riders = [];
      else park.riders = park.riders.filter((x) => x.kind === "friend");
      const me: SlideFriend = { id: idOf(r), who: r.who, badge: null };
      setFriends((list) => (moving ? [me] : [...list, me]));
      roundRef.current = r;
      setRound(r);
    };
    if (!moving) {
      begin();
      return;
    }
    setLeaving(true);
    park.leave();
    after(CLEAR_MS, begin);
  };

  /* ---------- 누르기 ---------- */

  const onSlide = (i: number) => {
    const r = roundRef.current;
    const n = r.yard.nums[i];
    const l = park.layout;
    if (!l || leaving) return;
    touch();
    if (phaseRef.current !== "play") {
      // 축하하는 동안은 장난감: 고무 오리가 타고 내려간다. 방금 맞힌 숫자와 섞이지 않게 이름은 말하지 않는다
      if (phaseRef.current === "win" && park.riders.filter((x) => x.kind === "duck").length < 5) {
        sendDuck(i);
        playNote(taps.current++);
      }
      return;
    }
    const right = n === r.target;
    if ((r.plan.guided && !right) || tapped.current.includes(i) || !guard.accept()) {
      nudge(i, "shake");
      playTap();
      return;
    }
    const id = idOf(r);
    // 누른 숫자는 맞든 다르든 부르던 말로 제 이름을 한 번 말한다. 맞혔을 때 숫자의 이름을 듣는 것은 이때뿐이다
    const name = wordOf(n, r.yard.how);
    asked.current = true;
    speak(name, { pitch: 1.2 });
    const sp = l.slides[i];
    write(`${name}!`, sp.cell.x + sp.cell.w / 2, sp.y - l.u * 0.3, 1100);
    playJump();
    fx.haptic(12);
    park.ride(id, i, !right);
    face(id, "cheer");
    returning.current = !right;
    if (right) {
      setPhase("ride");
      drop(idleTimer);
      drop(repeatTimer);
      setGlow(false);
      setAsleep(tapped.current);
      return;
    }
    tapped.current = [...tapped.current, i];
    report.miss();
    report.wrong(n);
    setGlow(true);
  };

  /** 기다리는 친구나 병아리를 누르면 숫자를 다시 부르고, 물에 뜬 친구를 누르면 폴짝 뛴다 */
  const onFriend = (id: string) => {
    touch();
    park.bounce(id, 4.4);
    face(id, "happy", 700);
    if (id === idOf(roundRef.current) && phaseRef.current === "play") {
      playPop(2);
      if (!returning.current) call();
    } else playBubble(3);
  };
  const onGuide = () => {
    touch();
    if (phaseRef.current === "play") call();
    else flashChick("happy", 500);
  };

  const onWater = (x: number) => {
    touch();
    park.splash(x, 0.4);
    playSplash(0.25);
  };

  /* ---------- 미끄럼틀이 알려 주는 일 ---------- */

  const win = (rider: Rider) => {
    const r = roundRef.current;
    const l = park.layout;
    if (!l) return;
    const last = r.nth === FIND_SET - 1;
    const ans = r.yard.nums.indexOf(r.target);
    setPhase("win");
    setAsleep([]);
    // 물에 쑥 들어갔다가 튜브를 타고 떠오른다
    after(300, () => {
      setFriends((list) => list.map((f) => (f.id === rider.id ? { ...f, badge: r.target } : f)));
      playPop(4);
    });
    face(rider.id, "cheer", 1700);
    nudge(ans, "cheer");
    playDing();
    fx.haptic([10, 40, 10]);
    const box = boxRef.current?.getBoundingClientRect();
    if (box) fx.burst(box.left + rider.x, box.top + l.water - l.s * 0.6, "stars", { count: 9 });
    // 물에 떠 있던 친구들도 폴짝
    park.riders.forEach((x, i) => {
      if (x.kind === "friend" && x.id !== rider.id) after(160 + i * 110, () => park.bounce(x.id, 4));
    });
    // 여기서는 아무 말도 하지 않는다: 풍덩 소리와 튜브의 숫자로 충분하다
    setPulse((v) => v + 1);
    const mashed = guard.isMashing();
    after(DONE_MS, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다).
      // 막 두드리다가 맞은 판은 별은 주되 단계 기록에는 넣지 않는다
      if (r.plan.guided || !mashed) report.win();
      onWin();
      if (!last) return;
      // 셋이 다 탔다: 고무 오리들이 숫자마다 줄줄이 내려온다
      r.yard.nums.forEach((_, i) =>
        [0, 1].forEach((k) =>
          after(120 + i * 170 + k * 620, () => {
            sendDuck(i);
            nudge(i, "cheer");
            playNote(i + k * 2);
          }),
        ),
      );
      park.riders.forEach((x, i) => {
        if (x.kind === "friend") {
          face(x.id, "cheer");
          [0, 1, 2].forEach((k) => after(200 + i * 120 + k * 560, () => park.bounce(x.id, 5)));
        }
      });
    });
    after(DONE_MS + (last ? PARTY_MS : r.plan.challenge ? LEVEL_UP_MS : NEXT_MS), nextRound);
  };

  // 셈은 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  park.on = {
    start: (x) => {
      const n = roundRef.current.yard.nums[x.slide];
      if (n) playSlide(rideSeconds(n, x.back));
    },
    hop: () => playPop(3),
    splash: (x, power) => {
      playSplash(x.kind === "duck" ? 0.15 : power);
      if (x.kind !== "friend") return;
      fx.haptic(Math.round(8 + power * 18));
      if (x.back) {
        setAsleep([...tapped.current]);
        face(x.id, "surprised");
        after(200, playSpout);
      } else if (phaseRef.current === "ride" && x.id === idOf(roundRef.current)) {
        const free = [0, 1, 2].filter((b) => !park.riders.some((o) => o.id !== x.id && o.berth === b));
        x.berth = free.sort((a, b) => Math.abs((park.layout?.berths[a] ?? 0) - x.x) - Math.abs((park.layout?.berths[b] ?? 0) - x.x))[0] ?? 1;
        win(x);
      }
    },
    back: (x) => {
      if (x.id !== idOf(roundRef.current)) return;
      face(x.id, "idle");
      if (!returning.current) return;
      returning.current = false;
      playPop(2);
      call();
    },
  };

  /* ---------- 그리기 ---------- */

  // 음성 안내를 끄면 소리 대신 찾을 숫자를 보여 준다
  const text = voiceOn ? `${wordOf(round.target, round.yard.how)}!` : `${round.target}`;
  const l = layout;
  // 병아리와 말풍선: "열여덟!" 도 들어가게 글자 크기를 맞춘다
  const chick = l ? Math.min(l.guide.h * 0.62, l.guide.w * 0.28) : 0;
  const type = l ? Math.min(l.guide.h * 0.46, (l.guide.w - chick * 1.28 - 12) / (text.length + 0.7), 76) : 0;

  return (
    <GameFrame scene="slides" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="숫자 미끄럼틀" emoji="🛝" />

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-target={round.target}
        data-answer={answer}
        data-how={round.yard.how}
        data-nth={round.nth}
        data-yard={round.yard.id}
        className="relative z-[5] min-h-0 flex-1"
      >
        {l ? (
          <>
            <SlideScene
              park={park}
              layout={l}
              yard={round.yard.id}
              nums={nums}
              colors={round.yard.colors}
              theme={round.yard.theme}
              glow={glow && phase === "play" ? answer : null}
              asleep={asleep}
              kick={kick}
              leaving={leaving}
              friends={friends}
              ducks={ducks}
              moods={moods}
              words={words}
              onSlide={onSlide}
              onFriend={onFriend}
              onWater={onWater}
            />
            <div
              onPointerDown={onGuide}
              data-guide
              className="absolute z-20 flex cursor-pointer items-center justify-center"
              style={{ left: l.guide.x, top: l.guide.y, width: l.guide.w, height: l.guide.h, gap: chick * 0.28 }}
            >
              <span style={{ fontSize: chick / 1.15 }}>
                <Chick mood={chickMood} />
              </span>
              <motion.div
                key={pulse}
                style={{ fontSize: type }}
                initial={{ scale: pulse ? 1.18 : 1 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 11 }}
              >
                <SpeechBubble
                  tail="left"
                  className={`whitespace-nowrap !px-[0.38em] !py-[0.2em] leading-tight ${phase === "win" ? "!text-orange-600" : "!text-sky-900"}`}
                >
                  {text}
                </SpeechBubble>
              </motion.div>
            </div>
          </>
        ) : null}
      </div>
    </GameFrame>
  );
}
