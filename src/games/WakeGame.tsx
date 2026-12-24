import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  isSpeaking,
  playDoze,
  playMorning,
  playNightfall,
  playNote,
  playNumTrick,
  playPeep,
  playPop,
  playSnore,
  playTwinkle,
  playWake,
  playYawn,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import { HINT_WAIT_MS, pick, shuffle, wakeCalls, wakeLevel, wakeNumbers, type WakeWords } from "../lib/data";
import { WAKE_PLACES, WakeRoom, wakeLayout, type WakePlace } from "../lib/wake";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { useBox } from "../hooks/useBox";
import { GameFrame, SpeechBubble, TopBar } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Chick } from "../art/Chick";
import { CallWaves, WAKE_COLORS, WakeScene, type WakeFriend } from "../art/wake";
import { fx } from "../fx/bus";
import { useMood } from "../fx/useMood";

/*
 * 잠꾸러기 숫자 (숫자의 소리와 모양 잇기).
 * 한밤중에 숫자 친구들이 자고 있다. 병아리가 "셋!" 하고 이름을 부르면 3 을 콕 눌러 깨운다.
 * 3 은 벌떡 일어나 "셋!" 하고 대답하고 제 모양을 닮은 재주를 부린다 (2 는 오리, 9 는 풍선). 한 친구가 일어날 때마다
 * 하늘이 밝아지고, 모두 일어나면 해가 떠서 다 같이 춤춘다.
 *
 * 말은 부를 때 한 낱말, 대답할 때 한 낱말뿐이다. 그 사이에 다른 말(칭찬 · 다시 부탁)을 넣지 않아야 소리와 모양이 바로 이어진다.
 * 하나둘셋과 일이삼은 판마다 한 가지로만 부른다.
 * 다른 숫자를 누르면 그 숫자가 제 이름을 느릿느릿 잠꼬대하고 더 깊이 잠든다 (이번에는 눌리지 않는다). 그 사이에
 * 부른 숫자가 반짝이며 꿈틀거리고, 병아리가 한 번 더 부른다.
 * 기다리게 하는 잠금은 없다. 부르지 않은 동안 자는 숫자를 누르면 코를 골고, 깨어 있는 숫자를 누르면 폴짝 뛴다.
 */

interface Round {
  id: number;
  plan: RoundPlan;
  place: WakePlace;
  how: WakeWords;
  friends: WakeFriend[];
  /** 부르는 차례 */
  calls: number[];
}

/** 깨운 때부터 다음 이름을 부르기까지: 재주를 거의 다 볼 만큼 */
const NEXT_MS = 2250;
/** 그 사이에 다음 친구를 누르면 여기까지만 기다리고 바로 부른다 (대답하는 말이 끝날 만큼) */
const HURRY_MS = 1000;
/** 가만히 있으면: 한 번 더 부르고 → (HINT_WAIT_MS) 반짝이고 → 손가락으로 가리키고 → 마지막으로 한 번 더 */
const REPEAT_MS = 8000;
const POINT_MS = 9000;
/** 마지막 친구를 깨운 때부터 다 같이 춤추기까지 · 춤추는 시간 */
const PARTY_AT_MS = 2300;
const PARTY_MS = 3000;
/** 밤이 되면서 친구들이 물러나는 시간 */
const LEAVE_MS = 460;
/** 대답하는 숫자는 높고 또랑또랑하게, 잠꼬대는 낮고 느리게 */
const ANSWER = { pitch: 1.6, rate: 1, speed: 1.14 };
const MUMBLE = { pitch: 0.6, rate: 0.7, speed: 0.8 };

const wordOf = (how: WakeWords, n: number) => (how === "native" ? P.count(n) : P.elevatorCount(n));

/** 바로 앞 판에서 부른 말. 놀이를 나갔다가 다시 와도 하나둘셋과 일이삼이 번갈아 나오게 기억해 둔다 */
let lastHow: WakeWords = Math.random() < 0.5 ? "native" : "sino";
/** 새로 만난 숫자와, 아직 그 숫자를 불러 본 적이 없는 말 */
let newcomer: { n: number; left: WakeWords[] } | null = null;

/** 앞 판(prev)과 곳 · 숫자가 겹치지 않게 다음 판을 만든다. again 은 바로 앞 판에서 헷갈린 숫자 */
function makeRound(level: number, plan: RoundPlan, prev: Round | null, again: number | null): Round {
  const lv = wakeLevel(level);
  if (plan.challenge) newcomer = { n: lv.max, left: ["native", "sino"] };
  // 헷갈린 숫자는 바로 다음 판에 같은 말로 한 번 더 만난다
  const how: WakeWords = prev && again !== null ? prev.how : lastHow === "native" ? "sino" : "native";
  const must = [...(again !== null ? [again] : []), ...(plan.challenge ? [lv.max] : [])];
  const nums = wakeNumbers(lv, how, must, prev?.friends.map((f) => f.n));
  const id = prev ? prev.id + 1 : 0;
  const hues = shuffle([...WAKE_COLORS]);
  return {
    id,
    plan,
    how,
    place: pick(WAKE_PLACES.filter((p) => p !== prev?.place)),
    friends: nums.map((n, i) => ({ id: `${id}-${n}`, n, color: pick([...hues[i % hues.length]]) })),
    calls: wakeCalls(nums, must.length ? must : [lv.max]),
  };
}

export default function WakeGame({ level, stars, tapGap, voiceOn, onHome, onWin, plan, onResult }: GameProps) {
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

  const roomRef = useRef<WakeRoom | null>(null);
  if (!roomRef.current) roomRef.current = new WakeRoom();
  const room = roomRef.current;

  /** 지금 부르고 있는 숫자 (말풍선). key 는 부를 때마다 바뀐다 */
  const [call, setCall] = useState<{ key: number; n: number } | null>(null);
  const [awake, setAwake] = useState<string[]>([]);
  const [glow, setGlow] = useState<string | null>(null);
  const [point, setPoint] = useState(false);
  const [intro, setIntro] = useState(false);
  const [won, setWon] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [chickMood, flashChick] = useMood(won ? "cheer" : "idle");

  /** 판이 도는 동안의 값 (그림을 다시 그리지 않는다) */
  const live = useRef({ turn: 0, asking: false, awake: [] as string[], won: false, wokeAt: 0, calledAt: 0, nags: 0, again: null as number | null });
  const now = live.current;
  const calls = useRef(0);
  const taps = useRef(0);
  const nextTimer = useRef<number | null>(null);
  const idleTimer = useRef<number | null>(null);

  const [boxRef, box] = useBox<HTMLDivElement>();
  const ready = box.w > 60 && box.h > 60;
  const layout = useMemo(
    () => (ready ? wakeLayout(box.w, box.h, round.friends.map((f) => f.n), boxRef.current?.offsetTop ?? 0) : null),
    [ready, box.w, box.h, round.friends], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // 놀이에 들어와 첫 판에는 모두 깨어 있다가 하품하고 잠든다
  useLayoutEffect(() => {
    room.fill(round.friends.map((f) => ({ id: f.id, n: f.n, awake: round.id === 0 })));
  }, [room, round]);
  useLayoutEffect(() => {
    if (layout) room.place(layout);
  }, [room, layout, round]);

  /* ---------- 자잘한 도구 ---------- */

  const drop = (t: { current: number | null }) => {
    if (t.current) window.clearTimeout(t.current);
    t.current = null;
  };
  const spotOf = (id: string) => layout?.spots[roundRef.current.friends.findIndex((f) => f.id === id)];
  /** 친구의 몸 가운데에서 조각이 터진다 */
  const burst = (id: string, kind: Parameters<typeof fx.burst>[2], opts: { count: number; color?: string }) => {
    const r = boxRef.current?.getBoundingClientRect();
    const s = spotOf(id);
    if (r && s && layout) fx.burst(r.left + s.x, r.top + s.y - 70 * layout.u, kind, opts);
  };
  const target = () => roundRef.current.friends.find((f) => f.n === roundRef.current.calls[now.turn]);

  /* ---------- 부르기 ---------- */

  /** 병아리가 이름을 부른다 (한 낱말만) */
  const shout = () => {
    const f = target();
    if (!f) return;
    now.calledAt = performance.now();
    setCall({ key: ++calls.current, n: f.n });
    flashChick("talk", 800);
    speak(wordOf(roundRef.current.how, f.n), { pitch: 1.25 });
  };

  /** 부른 숫자가 반짝이며 깨워 달라고 꿈틀거린다 */
  const shine = () => {
    const f = target();
    if (!f) return;
    setGlow(f.id);
    room.set(f.id, "stir");
  };

  const waitIdle = () => {
    drop(idleTimer);
    const step = now.nags;
    if (step > 3) return;
    idleTimer.current = after([REPEAT_MS, HINT_WAIT_MS - REPEAT_MS, POINT_MS, POINT_MS][step], () => {
      if (!now.asking) return;
      now.nags += 1;
      if (step >= 1) {
        report.idle(target()?.n);
        shine();
      }
      if (step >= (roundRef.current.plan.guided ? 0 : 2)) setPoint(true);
      shout();
      waitIdle();
    });
  };

  const ask = () => {
    const f = target();
    if (!f || now.won) return;
    drop(nextTimer);
    const { plan: p, how, friends, id } = roundRef.current;
    friends.forEach((v) => room.of(v.id)?.at === "deep" && room.set(v.id, "sleep"));
    now.asking = true;
    now.nags = 0;
    // 새로 만난 숫자를 처음 부를 때와, 놀이를 처음 해 보는 아이의 첫 숫자는 바로 반짝여서 알려 준다
    const fresh = newcomer?.n === f.n && newcomer.left.includes(how);
    if (fresh && newcomer) newcomer = { ...newcomer, left: newcomer.left.filter((v) => v !== how) };
    if (p.guided || fresh || (levelRef.current === 1 && id === 0 && now.turn === 0)) shine();
    shout();
    waitIdle();
  };

  /** ms 뒤에, 하던 말이 끝나면 다음 이름을 부른다 */
  const askSoon = (ms: number, extra = 2500) => {
    drop(nextTimer);
    const until = performance.now() + ms + extra;
    const tick = (wait: number) => {
      nextTimer.current = after(wait, () => {
        if (isSpeaking() && performance.now() < until) tick(80);
        else ask();
      });
    };
    tick(ms);
  };

  /* ---------- 판 시작 ---------- */

  useEffect(() => {
    if (!ready) return;
    const r = roundRef.current;
    lastHow = r.how;
    guard.unlock();
    report.start(r.plan.guided, r.calls[0]);
    prefetchSpeech([...r.calls.map((n) => wordOf(r.how, n)), P.wakeMorning, ...(r.id === 0 ? [P.wakeIntro] : [])]);
    // 도전 판은 북소리 뒤에
    const late = r.plan.challenge ? 700 : 0;
    if (r.id > 0) {
      askSoon(620 + late);
      return;
    }
    setIntro(true);
    after(260 + late, () => {
      if (now.asking) return;
      flashChick("talk", 1600);
      speak(P.wakeIntro, { pitch: 1.25 });
    });
    r.friends.forEach((f, i) =>
      after(620 + late + i * 170, () => {
        if (room.of(f.id)?.at !== "up") return;
        room.set(f.id, "yawn");
        if (i === 0) playYawn();
      }),
    );
    askSoon(2350 + late, 3000);
  }, [round.id, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    const next = makeRound(levelRef.current, planRef.current(), roundRef.current, now.again);
    setLeaving(true);
    playNightfall();
    after(LEAVE_MS, () => {
      clearAll();
      guard.resetRound();
      nextTimer.current = null;
      idleTimer.current = null;
      live.current = { turn: 0, asking: false, awake: [], won: false, wokeAt: 0, calledAt: 0, nags: 0, again: null };
      setCall(null);
      setAwake([]);
      setGlow(null);
      setPoint(false);
      setWon(false);
      setLeaving(false);
      roundRef.current = next;
      setRound(next);
    });
  };

  /* ---------- 깨우기 ---------- */

  const wakeUp = (f: WakeFriend) => {
    const r = roundRef.current;
    drop(idleTimer);
    now.asking = false;
    now.wokeAt = performance.now();
    now.awake = [...now.awake, f.id];
    now.turn += 1;
    setAwake(now.awake);
    setGlow(null);
    setPoint(false);
    setCall(null);
    setIntro(false);
    room.poke(f.id, 0.6);
    room.set(f.id, "wake");
    speak(wordOf(r.how, f.n), ANSWER);
    playWake();
    fx.haptic([12, 30, 12]);
    burst(f.id, "stars", { count: 9, color: f.color });
    flashChick("happy", 1100);
    if (now.turn < r.calls.length) askSoon(NEXT_MS);
    else morning();
  };

  /** 다른 숫자를 눌렀다: 제 이름을 잠꼬대하고 더 깊이 잠든다. 부른 숫자는 반짝이고, 병아리가 한 번 더 부른다 */
  const mumble = (f: WakeFriend) => {
    const right = target();
    if (!right) return;
    report.wrong(f.n, right.n);
    report.miss(right.n);
    now.again = right.n;
    room.poke(f.id, 0.7);
    room.set(f.id, "mumble");
    playPop(1);
    fx.haptic(16);
    speak(wordOf(roundRef.current.how, f.n), MUMBLE);
    flashChick("surprised", 700);
    shine();
    waitIdle();
    // 잠꼬대 → 음냐 → 다시 부르기: 한 번에 한 소리만 들리게 차례로
    const turn = now.turn;
    const until = performance.now() + 2400;
    const then = (ms: number, act: () => void) => after(ms, () => now.asking && now.turn === turn && act());
    const doze = () => {
      if (isSpeaking() && performance.now() < until) {
        then(80, doze);
        return;
      }
      playDoze();
      then(480, () => {
        shout();
        waitIdle();
      });
    };
    then(700, doze);
  };

  /** 모두 깨어났다: 해가 뜨고, 마지막 친구의 재주가 끝나면 다 같이 춤춘다 */
  const morning = () => {
    const r = roundRef.current;
    now.won = true;
    setWon(true);
    const mashed = guard.isMashing();
    after(PARTY_AT_MS, () => {
      r.friends.forEach((f) => {
        room.set(f.id, "party");
        burst(f.id, "confetti", { count: 7 });
      });
      flashChick("cheer", PARTY_MS);
      playMorning();
      speak(P.wakeMorning, { pitch: 1.35, interrupt: false });
    });
    const doneAt = PARTY_AT_MS + Math.min(2200, speakDuration(P.wakeMorning) + 200);
    after(doneAt, () => {
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다). 막 두드리다가 맞은 판은 별만 준다
      if (r.plan.guided || !mashed) report.win();
      onWin();
    });
    after(Math.max(PARTY_AT_MS + PARTY_MS, doneAt + 900), nextRound);
  };

  /* ---------- 누르기 ---------- */

  const onFriend = (id: string) => {
    const r = roundRef.current;
    const f = r.friends.find((v) => v.id === id);
    const b = room.of(id);
    if (!f || !b) return;
    // 깨어 있는 친구는 콕 누르면 폴짝
    if (b.at === "up" || b.at === "party" || b.at === "wake" || b.at === "trick" || b.at === "yawn") {
      room.poke(id, 1.2);
      playNote(f.n);
      fx.haptic(8);
      if (b.at === "up" || b.at === "party") burst(id, "sparkle", { count: 4, color: "#fff7d6" });
      return;
    }
    const right = now.asking && r.calls[now.turn] === f.n;
    // 지금은 깨지 않는 친구: 아직 부르지 않았을 때 · 벌써 잠꼬대한 친구 · 같이 하는 판에서 부르지 않은 친구. 못 누른 것처럼 보이지 않게 코를 곤다
    const toy = !now.asking || (!right && (r.plan.guided || b.at === "deep" || b.at === "mumble"));
    if (toy || !guard.accept()) {
      room.poke(id);
      fx.haptic(6);
      playSnore();
      if (now.asking) waitIdle();
      else if (nextTimer.current !== null && (r.id > 0 || now.turn > 0)) askSoon(Math.max(0, HURRY_MS - (performance.now() - now.wokeAt)));
      return;
    }
    if (right) wakeUp(f);
    else mumble(f);
  };

  /** 병아리를 누르면 한 번 더 부른다 */
  const onChick = () => {
    if (now.asking && performance.now() - now.calledAt > 700) {
      shout();
      waitIdle();
    } else if (!now.asking) {
      playPeep();
      flashChick("happy", 700);
    }
  };

  const onSky = (x: number, y: number) => {
    playTwinkle();
    fx.burst(x, y, "sparkle", { count: 5, color: "#fff6c9" });
  };

  const onMoon = () => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || !layout) return;
    playNote(taps.current++);
    fx.burst(r.left + layout.sky.x, r.top + layout.sky.moon, "stars", { count: 6, color: "#ffe98f" });
  };

  room.onTrick = (b) => playNumTrick(b.n);

  /* ---------- 그리기 ---------- */

  const phase = won ? "win" : call ? "ask" : "wait";
  const l = layout;
  const text = call ? (voiceOn ? wordOf(round.how, call.n) : String(call.n)) : intro && !won ? P.wakeIntro : null;
  // 안내는 뜻이 끊기는 데에서 줄을 바꾼다 ("부르는 숫자를 / 깨워 줘!")
  const lines = call || !text ? [text] : [text.slice(0, text.indexOf("깨")), text.slice(text.indexOf("깨"))];

  return (
    <GameFrame scene="wake" buddy={false} challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="잠꾸러기 숫자" emoji="🌙💤" shortTitle={false} />
      <div
        ref={boxRef}
        data-phase={phase}
        data-round={round.id}
        data-place={round.place}
        data-how={round.how}
        data-target={call?.n ?? ""}
        data-calls={round.calls.join(",")}
        data-guided={round.plan.guided || undefined}
        className="relative isolate z-[5] min-h-0 w-full flex-1"
      >
        {l ? (
          <>
            <WakeScene
              room={room}
              layout={l}
              roundId={round.id}
              place={round.place}
              friends={round.friends}
              light={awake.length / round.friends.length}
              glow={glow}
              point={point}
              leaving={leaving}
              onFriend={onFriend}
              onMoon={onMoon}
              onSky={onSky}
            />
            <button
              aria-label="병아리"
              data-chick
              onPointerDown={onChick}
              className="absolute z-[42] block leading-none"
              style={{ left: l.chick.x - l.chick.s / 2, top: l.chick.y - l.chick.s, width: l.chick.s, height: l.chick.s, fontSize: l.chick.s, touchAction: "manipulation" }}
            >
              <Chick mood={chickMood} />
              {call ? <CallWaves key={call.key} size={l.chick.s * 0.5} up={l.wide} /> : null}
            </button>
            {text ? (
              <div
                className={`pointer-events-none absolute z-[41] flex ${l.wide ? "items-end justify-center" : "items-center"}`}
                style={{ left: l.bubble.x, top: l.bubble.y, width: l.bubble.w, height: l.bubble.h }}
              >
                <SpeechBubble
                  key={call ? call.n : "intro"}
                  tail={l.bubble.tail}
                  className={`wake-say text-center ${call ? "whitespace-nowrap px-6 py-1.5" : "break-keep px-4 py-2"}`}
                >
                  <span className="block leading-tight" style={{ fontSize: call ? Math.min(l.bubble.h * 0.56, 84) : Math.min(l.bubble.h * 0.25, 26) }}>
                    {lines.map((v) => (
                      <span key={v} className="block">
                        {v}
                      </span>
                    ))}
                  </span>
                </SpeechBubble>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </GameFrame>
  );
}
