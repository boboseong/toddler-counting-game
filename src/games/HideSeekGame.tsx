import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  clipMs,
  isSpeaking,
  playDing,
  playGiggle,
  playJump,
  playLand,
  playNobody,
  playPop,
  playRustle,
  playSnug,
  playTap,
  playTwinkle,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { saidBy } from "../lib/voices";
import {
  HIDE_BIG,
  HIDE_EARS,
  HIDE_FLOOR,
  HIDE_FRIENDS,
  HIDE_THEMES,
  HINT_WAIT_MS,
  PORORO_GUESTS,
  hideLevel,
  mashLimitFor,
  pick,
  randomInt,
  randomIntExcept,
  shuffle,
  type HideCover,
  type HideLevel,
  type HideName,
  type HideTheme,
} from "../lib/data";
import { HOP_S, HideAndSeek, POP_S, hideLayout, type HideDance, type HideFriend } from "../lib/hide";
import { rollPororo } from "../lib/pororoRoll";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { HideScene, type CapState, type HideWord } from "../art/hide";
import type { Mood } from "../art/types";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 몇 마리일까? (숨바꼭질).
 * 병아리가 눈을 가린 사이에 친구들이 뛰어와 숨고, 빼꼼 내다본다. 몇 마리인지 보고 숫자 버섯을 누르면
 * 그 수만큼 친구들이 하나씩 폴짝 뛰어나와 1번 버섯부터 차례로 올라선다 ("하나, 둘, 셋!").
 * 누른 수가 그대로 일어나므로 맞았는지는 눈으로 보인다:
 * - 딱 맞으면 마지막 친구가 누른 버섯에 올라서고 다 같이 춤춘다
 * - 적게 부르면 아직 숨은 친구들이 벌떡 일어나 "나도 있어!" 한다. 이어서 더 큰 수를 누르면 된다
 * - 많이 부르면 끝의 버섯이 비어서 "어? 아무도 없네!" 하고, 빈 버섯들은 잠들어 그 판에는 눌리지 않는다
 * - 두 번 다르게 부르거나 한참 가만히 있으면 "못 찾겠다, 꾀꼬리!" 하고 모두 나와서 같이 세고, 맞는 버섯이 빛난다
 * 기다리게 하는 잠금은 없다: 숨는 동안에도, 나오는 동안에도 누를 수 있다.
 * 숨은 친구를 누르면 히히 웃으며 고개를 내밀고 머리에 꽃이 꽂힌다 (눌러 가며 세는 아이는 어디까지 셌는지 보인다).
 * 같이 하는 판(어려워한 다음 판)은 빛나는 친구를 하나씩 눌러 불러내며 세고, 다 나오면 맞는 버섯이 빛난다.
 */

interface Round {
  id: number;
  lv: HideLevel;
  plan: RoundPlan;
  theme: HideTheme;
  friends: HideFriend[];
  /** 자리마다 놓인 물건 (null 이면 아무것도 없다) */
  covers: (HideCover | null)[];
  /** 집의 층마다 사는 친구 */
  tenants: number[];
  /** 집에 사는 친구 수 (집이 없으면 0). 버섯은 그다음 수부터 선다 */
  base: number;
  /** 밖에 숨은 친구 수 · 모두 합한 수 */
  count: number;
  total: number;
  /** 가려 주는 것 없이 서서 눈만 가린 친구 */
  bare: string | null;
  ask: string;
  dance: HideDance;
  seed: number;
}

/** 다음 친구가 나오기까지: 셈말이 막 끝날 때 (말이 잘리거나 발보다 늦어지지 않게) */
const STEP_MIN_MS = 540;
const STEP_MAX_MS = 1250;
/** 음성 파일은 적어 둔 길이보다 이만큼 늦게 끝난다 */
const CLIP_TAIL_MS = 40;
/** 적게 · 많이 부른 것을 보여 주고 나서 다시 묻거나 도와주기까지 */
const FEW_SHOW_MS = 1500;
const NOBODY_SHOW_MS = 1500;
/** 맞힌 때부터 다음 판까지 (춤 한 번) */
const DANCE_MS = 2700;
/** 다음 판으로 갈 때 친구들이 달아나는 시간 */
const CLEAR_MS = 400;
const MAX_HINTS = 2;
/** 다 숨은 뒤(까꿍 하는 단계는 일어선 뒤) 모두 눈에 들어오기까지 */
const SEE_MS = 500;

const friendNo = (name: HideName) => HIDE_FRIENDS.indexOf(name);

/** 앞 판(prev)과 곳 · 친구 · 수가 겹치지 않게 다음 판을 만든다 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null): Round {
  const id = prev ? prev.id + 1 : 0;
  // 같이 하는 판은 부를 친구가 보여야 하므로 모두 눈까지 내다본다
  const lv: HideLevel = plan.guided ? { ...hideLevel(level), pose: "peek", pop: false } : hideLevel(level);
  // 놀이에 들어와 첫 판은 둘부터 (하나면 차례로 뛰어나오는 재미가 보이지 않는다)
  const count = randomIntExcept(prev ? lv.min : Math.max(2, lv.min), lv.max, prev?.count);
  const theme = pick((Object.keys(HIDE_THEMES) as HideTheme[]).filter((t) => t !== prev?.theme));
  const { covers: kinds, tiny } = HIDE_THEMES[theme];
  const tenants = lv.floors.length ? shuffle(HIDE_FRIENDS.map((_, i) => i)).slice(0, pick(lv.floors)) : [];
  const base = tenants.length * HIDE_FLOOR;

  // 숨는 자리: 집이 있으면 한 줄에 다섯, 없으면 여섯. 바구니는 들어간 차례가 자리다
  const seats = lv.den ? count : base ? 5 : 6;
  const all = Array.from({ length: seats }, (_, i) => i);
  const spots = lv.den ? all : shuffle(all).slice(0, count).sort((a, b) => a - b);

  // 가끔 뽀로로 친구들이 숨는다 ("뽀로로 친구 몇 명일까?"). 귀만 보이는 단계와 집이 있는 단계에는 나오지 않는다
  const pororo = lv.pose !== "ears" && !base && count > 1 && rollPororo();
  const guests = shuffle(PORORO_GUESTS.map((g) => g.name));
  const pool = (lv.pose === "ears" ? HIDE_EARS.map(friendNo) : HIDE_FRIENDS.map((_, i) => i)).filter((i) => !tenants.includes(i));
  const fresh = pool.filter((i) => !prev?.friends.some((f) => !f.pororo && f.who === i));
  const order = shuffle(fresh.length >= count ? fresh : pool);
  const friends: HideFriend[] = spots.map((spot, i) => ({
    id: `${id}-${i}`,
    who: order[lv.same ? 0 : i % order.length],
    pororo: pororo ? guests[i % guests.length] : undefined,
    spot,
  }));

  // 숨는 물건: 처음 단계들은 한 가지로, 빈 덤불도 한두 개만. 뒤에서는 자리마다 다르게
  const one = pick(kinds);
  const mixed = shuffle([...kinds, ...kinds]);
  const spare = lv.same ? shuffle(all.filter((i) => !spots.includes(i))).slice(0, level) : all;
  const covers: (HideCover | null)[] = all.map((i) => (!spots.includes(i) && !spare.includes(i) ? null : lv.same ? one : mixed[i]));

  // 이따금 한 친구가 엉터리로 숨는다: 아무것도 없는 데서 눈만 가리거나, 커다란 몸으로 꽃 한 송이 뒤에 선다
  let bare: string | null = null;
  if (id > 0 && lv.pose === "peek" && !lv.den && Math.random() < 0.4) {
    const f = pick(friends);
    f.open = true;
    const big = !pororo && HIDE_BIG.includes(HIDE_FRIENDS[f.who]);
    covers[f.spot] = big || pororo ? tiny : null;
    if (covers[f.spot] === null) bare = f.id;
  }

  return {
    id,
    lv,
    plan,
    theme,
    friends,
    covers,
    tenants,
    base,
    count,
    total: base + count,
    bare,
    ask: pororo ? P.hideAskPororo : base ? P.hideAll : P.hideAsk,
    dance: pick((["wave", "jump", "flip"] as HideDance[]).filter((d) => d !== prev?.dance)),
    seed: randomInt(1, 9999),
  };
}

const stepMs = (n: number) => {
  const ms = clipMs(P.count(n)) ?? 850;
  return Math.max(STEP_MIN_MS, Math.min(STEP_MAX_MS, ms + CLIP_TAIL_MS));
};

export default function HideSeekGame({ level, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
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

  /** 병아리가 눈을 가리고 있다 (친구들이 숨는 동안) */
  const [blindChick, setBlindChick] = useState(true);
  const [won, setWonState] = useState(false);
  const wonRef = useRef(false);
  const setWon = (v: boolean) => {
    wonRef.current = v;
    setWonState(v);
  };
  /** 친구들이 나오는 중 */
  const [calling, setCalling] = useState(false);
  /** 잠든 버섯 (0부터) · 빛나는 버섯 */
  const [asleep, setAsleep] = useState<number[]>([]);
  const asleepRef = useRef<number[]>([]);
  const [glow, setGlow] = useState<number | null>(null);
  const glowRef = useRef<number | null>(null);
  const light = (i: number | null) => {
    glowRef.current = i;
    setGlow(i);
  };
  const [empties, setEmpties] = useState<number[]>([]);
  const [landed, setLanded] = useState<Record<number, number>>({});
  const [moods, setMoods] = useState<Record<string, Mood>>({});
  const [tenantMood, setTenantMood] = useState<Mood>("idle");
  const [flowers, setFlowers] = useState<Record<string, number>>({});
  /** 눈을 가리고 있다가 들킨 친구 */
  const [caught, setCaught] = useState(false);
  /** 불러낸 친구들 (같이 하는 판에서 아직 부를 친구가 누구인지 본다) */
  const [sent, setSent] = useState<string[]>([]);
  const [words, setWords] = useState<HideWord[]>([]);
  /** 병아리의 말풍선 (없으면 묻는 말) */
  const [line, setLine] = useState<string | null>(null);

  const simRef = useRef<HideAndSeek | null>(null);
  if (!simRef.current) simRef.current = new HideAndSeek();
  const sim = simRef.current;

  const [chickMood, flashChick] = useMood(won ? "cheer" : "idle");

  /** 부른 수 (밖의 친구만. 아직 아무도 부르지 않았으면 null) · 지금까지 나온 친구 수 */
  const goal = useRef<number | null>(null);
  const out = useRef(0);
  /** 맞는 숫자를 눌렀다: 다 나오면 끝난다 */
  const sure = useRef(false);
  /** 집에 사는 친구들을 이미 셌다 */
  const counted = useRef(false);
  /** 셈말을 하는 중이다 (첫 셈말만 하던 말을 끊고, 그다음부터는 앞의 말이 끝나면 이어서 한다) */
  const chanting = useRef(false);
  /** 다르게 부른 숫자들 · 가만히 있어서 받은 도움 */
  const tried = useRef<number[]>([]);
  const hints = useRef(0);
  /** 도와준 뒤(또는 같이 하는 판에서) 할 일을 다시 알려 준 횟수 */
  const nags = useRef(0);
  /** 모두 불러내서 같이 세는 중이거나 다 셌다 */
  const helping = useRef(false);
  /** 같이 하는 판에서 눌러서 부른 차례 */
  const queue = useRef<string[]>([]);
  /** 숫자 버섯이나 부를 친구를 눌렀다 (묻는 말을 다시 하지 않는다) */
  const answered = useRef(false);
  /** 숨은 친구들을 다 볼 수 있었다 */
  const seen = useRef(false);
  /** 보기도 전에 숫자부터 눌렀다: 틀린 것으로 세지 않지만, 맞아도 별만 주고 단계 기록에는 넣지 않는다 */
  const hasty = useRef(false);
  const wordId = useRef(0);
  const taps = useRef(0);
  /** 들춰 본 빈 자리 */
  const shooed = useRef<number[]>([]);
  const idleTimer = useRef<number | null>(null);
  const stepTimer = useRef<number | null>(null);
  /** 지금 부른 것에 이어질 일 (다른 숫자를 누르면 취소한다) */
  const soonTimers = useRef<number[]>([]);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const { lv } = round;
  const layout = useMemo(
    () => (ready ? hideLayout(box.w, box.h, { caps: lv.caps, den: lv.den ? round.count : 0, rows: round.tenants.length, seed: round.seed }) : null),
    [ready, box.w, box.h, lv, round.count, round.tenants.length, round.seed],
  );
  useLayoutEffect(() => {
    sim.layout = layout;
    // 화면을 돌리면 말풍선은 엉뚱한 데 남으므로 치운다
    setWords([]);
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
    setEmpties([]);
  };

  /** 이 친구가 하는 말 (그 친구 목소리로) */
  const voiced = (f: HideFriend, text: string) => saidBy(f.pororo ?? HIDE_FRIENDS[f.who], text);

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

  /** 친구 머리 위의 말풍선 */
  const write = (id: string, text: string, ms: number) => {
    const at = sim.crown(id);
    if (!at) return;
    const key = ++wordId.current;
    setWords([{ id: key, text, x: at.x, y: at.y }]);
    after(ms, () => setWords((list) => list.filter((v) => v.id !== key)));
  };

  /** 앞의 말이 끝난 뒤에 묻는다. 그 전에 아이가 숫자를 눌렀으면 묻지 않는다 */
  const askWhenQuiet = (minMs: number, text: string) => {
    const deadline = performance.now() + minMs + 4000;
    const tick = (ms: number) =>
      after(ms, () => {
        if (wonRef.current) return;
        if (!answered.current && isSpeaking() && performance.now() < deadline) {
          tick(80);
          return;
        }
        setBlindChick(false);
        if (answered.current) return;
        speak(text, { pitch: 1.25 });
        // 처음 온 아이에게는 버섯들이 차례로 통통 튀어서 누르는 곳을 알려 준다
        const { id, plan: p, lv: now } = roundRef.current;
        if (id === 0 && !p.guided)
          for (let i = 0; i < now.caps; i++) after(900 + i * 110, () => !answered.current && sim.press(i, 0.9));
      });
    tick(minMs);
  };

  /* ---------- 도와주기 ---------- */

  /** 다 센 다음: 맞는 버섯이 빛난다 */
  const shine = () => {
    const r = roundRef.current;
    setCalling(false);
    light(r.count - 1);
    setLine("반짝이는 숫자!");
    speak(P.hideGlow, { pitch: 1.25, interrupt: false });
    scheduleIdle();
  };

  /** 못 찾겠다, 꾀꼬리! 모두 나와서 처음부터 하나씩 같이 센다 */
  const giveUp = () => {
    const r = roundRef.current;
    helping.current = true;
    goal.current = null;
    drop(stepTimer);
    drop(idleTimer);
    setCalling(true);
    const text = out.current < r.count ? P.hideGiveUp : P.countScene;
    speak(text, { pitch: 1.25 });
    chanting.current = true;
    setLine(text);
    flashChick("talk", 1200);
    const from = r.base ? -1 : 0;
    const one = (i: number) => {
      if (sure.current) return;
      if (i >= r.count) {
        shine();
        return;
      }
      if (i < 0) home();
      else if (i < out.current) {
        const b = sim.out()[i];
        if (b) sim.hop([b.f.id], 5.2, 0);
        arrive(i);
      } else {
        const b = sim.hidden()[0];
        if (b) send(b.f.id);
      }
      soon(stepMs(i < 0 ? r.base : r.base + i + 1), () => one(i + 1));
    };
    soon(speakDuration(text) - 250, () => one(from));
  };

  const scheduleIdle = () => {
    drop(idleTimer);
    const r = roundRef.current;
    // 많을수록 세는 시간을 더 준다
    idleTimer.current = after(HINT_WAIT_MS + r.count * 600, () => {
      if (wonRef.current || sure.current) return;
      const hidden = sim.hidden().map((b) => b.f.id);
      if (r.plan.guided || helping.current) {
        // 할 일을 두 번까지 다시 알려 준다 (대신 해 주지 않는다)
        if (nags.current >= MAX_HINTS) return;
        nags.current += 1;
        if (glowRef.current !== null) {
          speak(P.hideGlow, { pitch: 1.25 });
          sim.press(glowRef.current, 1.2);
        } else {
          speak(P.countScene, { pitch: 1.25 });
          sim.hop(hidden, 4);
        }
        scheduleIdle();
        return;
      }
      if (hints.current >= MAX_HINTS) return;
      hints.current += 1;
      report.idle();
      if (hints.current >= 2) {
        giveUp();
        return;
      }
      // 첫 번째는 숨은 친구들이 벌떡 일어나 손을 흔들고 다시 묻는다
      setLine(null);
      if (hidden.length) {
        sim.peek(hidden, 2, true);
        face(hidden, "happy", 1900);
        playRustle();
      } else sim.hop(sim.out().map((b) => b.f.id), 4.4);
      speak(r.ask, { pitch: 1.25 });
      scheduleIdle();
    });
  };

  /* ---------- 판 시작 ---------- */

  useLayoutEffect(() => {
    sim.setRound(round.friends, {
      pose: round.lv.pose,
      pop: round.lv.pop,
      den: round.lv.den,
      caps: round.lv.caps,
      // 첫 판은 "꼭꼭 숨어라" 를 하는 동안 천천히 모여든다
      gap: round.id === 0 ? 0.3 : 0.1,
    });
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    guard.unlock();
    report.start(r.plan.guided, r.total);
    const [f] = r.friends;
    prefetchSpeech([
      r.ask,
      ...Array.from({ length: r.total }, (_, i) => P.count(i + 1)).slice(Math.max(0, r.base - 1)),
      P.hideNobody,
      P.friendsTotal(r.total),
      ...voiced(f, r.count > 2 ? P.hideUs : P.hideMe),
      ...(r.lv.pop ? voiced(f, P.hideBoo) : []),
      ...(r.id === 0 ? [P.hideIntro] : []),
      ...(r.plan.guided ? [P.countScene, P.hideGlow] : []),
    ]);
    // 도전 판은 북소리 뒤에
    const late = r.plan.challenge ? 700 : 0;
    if (r.id === 0) after(200 + late, () => !answered.current && speak(P.hideIntro, { pitch: 1.25 }));
    scheduleIdle();
    return () => drop(idleTimer);
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 다 숨었으면 묻는다 (까꿍 하는 단계는 까꿍이 끝난 다음) */
  const askNow = () => {
    const r = roundRef.current;
    askWhenQuiet(r.lv.den ? 260 : 120, r.plan.guided ? P.countScene : r.ask);
  };

  const nextRound = () => {
    const r = makeRound(levelRef.current, planRef.current(), roundRef.current);
    const now = roundRef.current;
    // 버섯의 수나 숫자가 달라지면 버섯도 새로 돋아난다
    sim.clear(r.lv.caps !== now.lv.caps || r.base !== now.base);
    after(CLEAR_MS, () => {
      clearAll();
      drop(idleTimer);
      drop(stepTimer);
      soonTimers.current = [];
      guard.resetRound();
      goal.current = null;
      out.current = 0;
      sure.current = false;
      counted.current = false;
      tried.current = [];
      hints.current = 0;
      helping.current = false;
      queue.current = [];
      answered.current = false;
      seen.current = false;
      hasty.current = false;
      nags.current = 0;
      taps.current = 0;
      shooed.current = [];
      asleepRef.current = [];
      setWon(false);
      setBlindChick(true);
      setCalling(false);
      setAsleep([]);
      light(null);
      setEmpties([]);
      setLanded({});
      setMoods({});
      setTenantMood("idle");
      setFlowers({});
      setCaught(false);
      setSent([]);
      setWords([]);
      setLine(null);
      roundRef.current = r;
      setRound(r);
    });
  };

  /* ---------- 부르기: 누른 수만큼 하나씩 나온다 ---------- */

  /** 셈말을 한다. 앞의 셈말을 자르지 않는다 */
  const chant = (n: number) => {
    speak(P.count(n), { rate: 0.9, pitch: 1.2, interrupt: !chanting.current });
    chanting.current = true;
  };

  /** 집에 사는 친구들은 한꺼번에 센다: "다섯!" */
  const home = () => {
    const r = roundRef.current;
    counted.current = true;
    sim.house.qv += 4;
    setTenantMood("cheer");
    after(900, () => setTenantMood((m) => (m === "cheer" && !wonRef.current ? "idle" : m)));
    playLand(0);
    chant(r.base);
  };

  /** 버섯 위에 올라섰다: 셈말과 함께 숫자가 톡 튄다 */
  const arrive = (cap: number) => {
    const r = roundRef.current;
    const l = sim.layout;
    playLand(cap);
    chant(r.base + cap + 1);
    setLanded((m) => ({ ...m, [cap]: (m[cap] ?? 0) + 1 }));
    fx.haptic(10);
    if (l) burst(l.caps[cap].x, l.caps[cap].top, "pop", { count: 5, color: "#fff7d6" });
  };

  const send = (id: string) => {
    sim.come(id, out.current);
    out.current += 1;
    setSent((s) => [...s, id]);
    face([id], "happy", 1100);
    playJump();
  };

  /** 부른 수가 될 때까지 한 명씩. 다 나왔으면 어떻게 됐는지 본다 */
  const step = () => {
    stepTimer.current = null;
    const r = roundRef.current;
    if (goal.current === null || wonRef.current) return;
    const go = (ms: number) => {
      stepTimer.current = after(ms, step);
    };
    if (r.base && !counted.current) {
      home();
      // 첫 친구가 뛰어오르는 동안 집을 센 말이 끝난다
      go(stepMs(r.base) - HOP_S * 1000);
      return;
    }
    if (out.current < Math.min(goal.current, r.count)) {
      const id = queue.current.shift() ?? sim.hidden()[0]?.f.id;
      if (id) send(id);
      go(stepMs(r.base + out.current));
      return;
    }
    // 마지막 친구가 아직 뛰는 중이면 내려앉을 때까지
    if (sim.out().some((b) => b.at === "air")) go(90);
    else judge();
  };

  const call = (n: number) => {
    goal.current = n;
    dropSoon();
    setCalling(true);
    setLine(null);
    if (stepTimer.current !== null) return;
    chanting.current = false;
    step();
  };

  const judge = () => {
    const r = roundRef.current;
    const n = goal.current;
    goal.current = null;
    if (n === null) return;
    if (r.plan.guided && !sure.current) {
      if (out.current >= r.count) shine();
      return;
    }
    if (n === r.count) win();
    else if (n < r.count) tooFew(n);
    else tooMany(n);
  };

  /** 적게 불렀다: 남은 친구들이 벌떡 일어나 "나도 있어!" (다 나와 있으면 뒤에 선 친구들이) */
  const tooFew = (n: number) => {
    const hidden = sim.hidden().map((b) => b.f);
    const rest = hidden.length ? hidden : sim.out().slice(n).map((b) => b.f);
    const ids = rest.map((f) => f.id);
    sim.settle("peek");
    if (hidden.length) sim.peek(ids, 1.5, true);
    sim.hop(ids, 4.6, 0.12);
    playRustle();
    face(ids, "cheer", 1500);
    flashChick("surprised", 1000);
    setCaught(true);
    const text = rest.length > 1 ? P.hideUs : P.hideMe;
    speak(voiced(rest[0], text), { pitch: 1.3, interrupt: false });
    write(rest[Math.floor((rest.length - 1) / 2)].id, text, 1500);
    again(FEW_SHOW_MS);
  };

  /** 많이 불렀다: 끝의 버섯에는 아무도 오지 않는다. 빈 버섯은 잠들어서 이번 판에는 눌리지 않는다 */
  const tooMany = (n: number) => {
    const r = roundRef.current;
    const gone = Array.from({ length: n - r.count }, (_, i) => r.count + i);
    setEmpties(gone);
    playNobody();
    gone.forEach((i) => sim.press(i, 0.8, (i % 2 ? -1 : 1) * 2.4));
    setLine(P.hideNobody);
    speak(P.hideNobody, { pitch: 1.25, interrupt: false });
    flashChick("surprised", 1200);
    const on = sim.out().map((b) => b.f.id);
    face(on, "surprised", 1100);
    sim.hop(on, 2.6);
    const sleep = Array.from({ length: r.lv.caps - r.count }, (_, i) => r.count + i);
    asleepRef.current = sleep;
    soon(NOBODY_SHOW_MS - 300, () => {
      setEmpties([]);
      setAsleep(sleep);
    });
    again(NOBODY_SHOW_MS);
  };

  /** 보여 준 다음: 두 번 다르게 불렀으면 같이 세고, 아니면 다시 묻는다 (기다리지 않고 바로 눌러도 된다) */
  const again = (ms: number) => {
    setCalling(false);
    scheduleIdle();
    soon(ms, () => {
      if (tried.current.length >= 2) {
        giveUp();
        return;
      }
      setLine(null);
      speak(roundRef.current.ask, { pitch: 1.25, interrupt: false });
    });
  };

  /** 딱 맞았다! */
  const win = () => {
    const r = roundRef.current;
    const l = sim.layout;
    if (!l || wonRef.current) return;
    setWon(true);
    drop(idleTimer);
    drop(stepTimer);
    dropSoon();
    light(null);
    setCalling(false);
    setWords([]);
    const at = l.caps[r.count - 1];
    playDing();
    fx.haptic([10, 40, 10]);
    burst(at.x, at.top - l.s * 0.5, "stars", { count: 10 });
    face(sim.out().map((b) => b.f.id), "cheer");
    setTenantMood("cheer");
    after(260, () => sim.dance(r.dance));
    const text = r.total === 1 ? P.hideOne : P.friendsTotal(r.total);
    setLine(r.total === 1 ? text : `모두 ${P.count(r.total)}!`);
    speak(text, { pitch: 1.25, interrupt: false });
    // 마지막 셈말이 끝나고 이어서 말하므로 그만큼 더한다
    const doneAt = Math.min(2400, speakDuration(text) + 420);
    const mashed = hasty.current || guard.isMashing(mashLimitFor(r.count));
    after(doneAt, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다). 막 두드리다가 맞은 판은 별만 준다
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(Math.max(DANCE_MS, doneAt + 900), nextRound);
  };

  /* ---------- 누르기 ---------- */

  /** 누를 때마다: 기다리던 도움을 처음부터 다시 잰다 */
  const touch = () => {
    nags.current = 0;
    if (!wonRef.current && !(helping.current && glowRef.current === null)) scheduleIdle();
  };

  /** 춤추는 동안 누르면 그 친구가(빈 곳이면 다 같이) 폴짝 */
  const cheerTap = (cap?: number) => {
    const on = sim.out();
    const b = cap === undefined ? undefined : on.find((v) => v.cap === cap);
    sim.hop(b ? [b.f.id] : on.map((v) => v.f.id), 5, 0.05);
    playLand(b ? b.cap : taps.current++);
  };

  const onCap = (i: number) => {
    const r = roundRef.current;
    const n = i + 1;
    touch();
    if (wonRef.current) {
      sim.press(i, 1.1);
      cheerTap(i);
      return;
    }
    const right = n === r.count;
    const on = sim.out().find((b) => b.cap === i);
    const dozing = asleepRef.current.includes(i);
    // 이번에는 부르지 않는 버섯: 맞는 숫자를 누른 뒤 · 같이 하는 판에서 아직 다 부르지 않았을 때 · 잠들었거나 벌써 눌러 본 숫자 ·
    // 맞는 버섯이 빛나고 있을 때 · 친구가 이미 서 있는 버섯 (다 나와 있으면 그중에서 고르는 것이라 눌린다).
    // 못 누른 것처럼 보이지 않게 통통 튀기는 한다
    const toy =
      sure.current ||
      (r.plan.guided && glowRef.current !== i) ||
      (!right && (dozing || tried.current.includes(n) || helping.current || (out.current < r.count && n <= out.current)));
    if (toy || !guard.accept()) {
      sim.press(i, 0.8, dozing ? 1.4 : 0);
      if (on) sim.hop([on.f.id], 4);
      playTap();
      return;
    }
    answered.current = true;
    if (!seen.current) hasty.current = true;
    setBlindChick(false);
    sim.press(i, 1.3);
    playPop(n);
    fx.haptic(14);
    setCaught(true);
    if (right) {
      sure.current = true;
      if (helping.current) {
        // 세는 중이었으면 남은 친구들만 마저 나온다
        dropSoon();
        counted.current = true;
      }
    } else {
      tried.current.push(n);
      if (seen.current) {
        report.wrong(r.base + n);
        report.miss();
      }
    }
    call(n);
  };

  /** 숨은 친구를 눌렀다: 같이 하는 판에서는 나오고, 아니면 히히 웃으며 고개를 내민다 */
  const poke = (id: string) => {
    const r = roundRef.current;
    const b = sim.body(id);
    if (!b || b.at !== "spot") return;
    if (r.plan.guided && !queue.current.includes(id)) {
      answered.current = true;
      setBlindChick(false);
      queue.current.push(id);
      call(Math.max(goal.current ?? 0, out.current) + 1);
      return;
    }
    const n = flowers[id] ?? Object.keys(flowers).length + 1;
    if (r.lv.pose !== "gone") setFlowers((f) => (f[id] ? f : { ...f, [id]: n }));
    if (id === r.bare) {
      setCaught(true);
      after(1100, () => !answered.current && setCaught(false));
      face([id], "surprised", 900);
    } else {
      sim.peek([id], 0.9, true);
      face([id], "happy", 900);
    }
    sim.hop([id], 3.4);
    playGiggle(n - 1);
    fx.haptic(8);
  };

  const onFriend = (id: string) => {
    const b = sim.body(id);
    if (!b) return;
    if (b.at === "cap") {
      // 빛나는 버섯은 그 위의 친구를 눌러도 버섯을 누른 것이다
      if (glowRef.current === b.cap) onCap(b.cap);
      else {
        touch();
        if (wonRef.current) cheerTap(b.cap);
        else {
          sim.hop([id], 4.6);
          face([id], "happy", 700);
          playGiggle(b.cap);
        }
      }
      return;
    }
    touch();
    poke(id);
  };

  const onCover = (spot: number) => {
    const r = roundRef.current;
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    sim.rustle(spot, 1);
    playRustle();
    const hidden = sim.hidden().filter((b) => b.at === "spot");
    // 바구니는 누를 때마다 한 친구씩 돌아가며 고개를 내민다
    const b = r.lv.den ? hidden[taps.current++ % Math.max(1, hidden.length)] : hidden.find((v) => v.f.spot === spot);
    if (b) poke(b.f.id);
    else if (!r.friends.some((f) => f.spot === spot)) shoo(spot);
  };

  /** 아무도 없는 데를 들추면 나비가 팔랑 날아간다 (한 판에 한 번씩) */
  const shoo = (spot: number) => {
    const l = sim.layout;
    const r = boxRef.current?.getBoundingClientRect();
    if (!l || !r || shooed.current.includes(spot)) return;
    shooed.current.push(spot);
    const at = { x: l.spots[spot].x, y: l.spots[spot].y - l.s * 0.4 };
    const { bug } = HIDE_THEMES[roundRef.current.theme];
    burst(at.x, at.y, "sparkle", { count: 7, color: "#ffffff" });
    if (!bug) return;
    playTwinkle();
    const left = at.x < l.w / 2;
    fx.fly({
      from: { x: r.left + at.x, y: r.top + at.y },
      to: { x: r.left + (left ? l.w + 40 : -40), y: r.top + at.y - l.s * 1.4 },
      emoji: bug,
      size: l.s * 0.3,
      duration: 1.5,
      arc: l.s * 0.5,
    });
  };

  const onHouse = (row: number) => {
    touch();
    if (wonRef.current) {
      cheerTap();
      return;
    }
    sim.house.qv += 2.6;
    setTenantMood("happy");
    after(800, () => setTenantMood((m) => (m === "happy" ? "idle" : m)));
    playGiggle(row * 2 + (taps.current++ % 2));
  };

  // 숨바꼭질은 한 번 만들어 계속 쓰므로, 알려 주는 일은 늘 지금의 함수로 받는다
  sim.on = {
    into: (_, n) => {
      playSnug();
      playPop(n);
      fx.haptic(8);
    },
    hid: () => {
      playRustle();
      if (roundRef.current.lv.pop) return;
      after(roundRef.current.lv.den ? 0 : SEE_MS, () => (seen.current = true));
      askNow();
    },
    boo: (up) => {
      const r = roundRef.current;
      if (!up) {
        playRustle();
        askNow();
        return;
      }
      after(SEE_MS, () => (seen.current = true));
      setBlindChick(false);
      face(r.friends.map((f) => f.id), "happy", POP_S * 1000);
      playGiggle(2);
      if (!answered.current) speak(voiced(r.friends[0], P.hideBoo), { pitch: 1.35 });
      write(r.friends[Math.floor((r.friends.length - 1) / 2)].id, P.hideBoo, 1100);
    },
    wait: () => roundRef.current.id === 0 && !answered.current && isSpeaking(),
    land: (_, cap) => arrive(cap),
    beat: (cap) => playLand(cap),
  };

  /* ---------- 그리기 ---------- */

  const capStates: CapState[] = Array.from({ length: lv.caps }, (_, i) =>
    won && i === round.count - 1 ? "won" : glow === i ? "glow" : asleep.includes(i) ? "off" : "on",
  );
  const callable = round.plan.guided && !won ? round.friends.filter((f) => !sent.includes(f.id)).map((f) => f.id) : [];
  const blind = round.bare && !caught && !sent.includes(round.bare) ? [round.bare] : [];
  const phase = won ? "win" : calling ? "call" : blindChick ? "hide" : "play";
  const bubble = line ?? (blindChick ? "꼭꼭 숨어라!" : round.plan.guided ? P.countScene : round.ask);

  return (
    <GameFrame scene="hide" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="몇 마리일까?" emoji="🌳🐰" shortTitle={false} />

      {/* 술래 병아리가 묻는다 (낮은 가로 화면은 홈 버튼 옆, 제목 자리에) */}
      <div className="pointer-events-none relative z-10 flex shrink-0 items-center justify-center gap-3 px-3 pt-1 short:absolute short:left-[5.4rem] short:top-3.5 short:gap-3 short:p-0">
        <Chick mood={chickMood} blind={blindChick && !won} className="text-5xl sm:text-6xl short:text-4xl" />
        <SpeechBubble
          tail="left"
          className="whitespace-nowrap text-center text-2xl sm:text-3xl short:px-3.5 short:py-1.5 short:text-lg min-[760px]:short:text-xl"
        >
          {won ? <span className="text-emerald-600">{line}</span> : bubble}
        </SpeechBubble>
      </div>

      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-count={round.count}
        data-answer={round.total}
        data-out={sent.length}
        data-kind={lv.pose}
        onPointerDown={(e) => {
          // 춤추는 동안은 빈 곳을 눌러도 다 같이 폴짝
          if (won && e.target === e.currentTarget.firstElementChild) cheerTap();
        }}
        className="relative isolate min-h-0 w-full flex-1"
      >
        {layout ? (
          <HideScene
            sim={sim}
            layout={layout}
            roundId={round.id}
            theme={round.theme}
            covers={round.covers}
            friends={round.friends}
            tenants={round.tenants}
            tenantMood={tenantMood}
            moods={moods}
            flowers={flowers}
            blind={blind}
            callable={callable}
            first={round.base + 1}
            capStates={capStates}
            landed={landed}
            spots={lv.dots}
            empties={empties}
            words={words}
            onFriend={onFriend}
            onCover={onCover}
            onCap={onCap}
            onHouse={onHouse}
          />
        ) : null}
      </div>
    </GameFrame>
  );
}
