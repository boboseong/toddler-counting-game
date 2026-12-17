import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { saidBy } from "../lib/voices";
import {
  playChomp,
  playPlate,
  playSad,
  playSame,
  playSoft,
  playTap,
  prefetchSpeech,
  speak,
  speakDuration,
} from "../lib/audio";
import { P } from "../lib/phrases";
import {
  ANIMALS,
  FAIR_TREATS,
  GUEST_CHANCE,
  HINT_WAIT_MS,
  PORORO_GUESTS,
  counterPhrase,
  fairLevel,
  guestsFrom,
  pick,
  randomIntExcept,
  randomShortPraise,
  shuffle,
  type Animal,
  type CountItem,
} from "../lib/data";
import { useTimers } from "../hooks/useTimers";
import { useRoundGuard } from "../hooks/useRoundGuard";
import { useRoundReport } from "../hooks/useRoundReport";
import { BigNumeral, GameFrame, ListenChip, TopBar, WinBanner } from "../components/ui";
import type { GameProps, RoundPlan } from "../types";
import { Glyph } from "../art/Glyph";
import { rollPororo } from "../lib/pororoRoll";
import type { Mood } from "../art/types";
import { centerOf, fx, type Point } from "../fx/bus";

/*
 * 똑같이 나눠요.
 * 위쪽에 친구 둘(나중엔 셋)이 접시를 앞에 두고 기다리고, 아래쪽 바구니에 먹을 것이 있다.
 * 친구를 톡 누르면 하나가 그 친구 접시로 가고, 먹을 것을 끌어서 접시에 놓아도 된다.
 * 접시마다 담긴 개수가 숫자로 보인다. "다 나눴어요" 를 눌렀을 때 남은 것 없이 모두 똑같으면
 * 친구가 "나도 두 개, 너도 두 개! 똑같아요!" 하고 다 같이 냠냠 먹고,
 * 다르면 적게 받은 친구가 시무룩해지며 "나는 조금밖에 없어요!", 많이 받은 친구가 "나는 너무 많아요!" 하고 알려 준다.
 * 접시에 놓은 것은 눌러서 바구니로 돌려받거나, 끌어서 다른 친구 접시로 옮긴다.
 * 같이 하는 판(어려워한 다음 판)은 다음에 받을 친구(가장 적게 받은 친구, 같으면 왼쪽부터)의 접시가 빛나고
 * 그 접시만 받는다. 바구니의 것을 누르면 바로 그 친구에게 가고, 받은 친구가 "하나, 둘" 센다.
 * 접시의 것은 움직이지 않고, 바구니가 비면 "다 나눴어요" 없이 바로 똑같다며 냠냠. 단계 기록에는 넣지 않는다.
 */

interface Round {
  id: number;
  friends: Animal[];
  /** 나눠 줄 먹을 것 */
  item: CountItem;
  /** 한 친구 몫 */
  each: number;
  /** 모두 몇 개 (친구 수 × 몫) */
  total: number;
  plan: RoundPlan;
}

type Phase = "play" | "done";
/** 먹을 것이 있는 곳: 바구니(TRAY) 또는 몇 번째 친구의 접시 */
type Zone = number;
const TRAY: Zone = -1;

/** 누른 채로 이만큼(px) 움직이면 누르기가 아니라 끌기 */
const DRAG_START_PX = 10;
/** 끌어서 놓을 때 접시·바구니를 이만큼(px) 넉넉하게 봐준다 */
const DROP_SLACK_PX = 24;
/** 옮겨지는 먹을 것이 날아가는 시간(초). 건너가는 것이 곧 "준다"는 뜻이라 '동작 줄이기' 에서도 보여 준다 */
const FLY_S = 0.5;
/** 날아가는 그림 크기 (칸 크기에 대한 비율) */
const FLY_SIZE = 0.9;
/** 아무것도 안 하고 HINT_WAIT_MS 가 지나면 다시 알려 준다 (한 라운드에 이만큼까지) */
const MAX_HINTS = 2;
/** "다 나눴어요" 를 연달아 눌러도 한 번만 */
const CONFIRM_GAP_MS = 600;
/** 다 먹고 다음 판으로 넘어가기 전에 칭찬 그림을 보여 주는 시간 */
const WIN_SHOW_MS = 1500;
/** 똑같을 때 접시마다 울리는 "딩" 사이 (audio.ts playSame 의 간격과 같다) */
const SAME_GAP_MS = 240;

const slotSel = (rid: number, zone: Zone, id: number) =>
  `[data-fair-slot="${rid}-${zone === TRAY ? "t" : zone}-${id}"]`;

/** 접시의 칸: 한 줄이 한 친구 몫이 되게 (몫이 하나면 두 칸), 모두 한 접시에 몰아 줘도 담기게 줄을 잡는다 */
function plateGrid(each: number, total: number) {
  const cols = Math.max(2, each);
  return { cols, rows: Math.ceil(total / cols) };
}

/**
 * 접시 한 칸의 크기. 친구 수·칸 수에 맞춰 화면 폭에서 나눠 갖고, 줄이 많으면 화면 높이에 맞춰 줄인다.
 * (--fair-side: 가로로 낮은 화면에서 접시 옆에 서는 친구의 폭)
 */
function cellSize(friends: number, cols: number, rows: number): string {
  const row = `(min(100vw, 48rem) - ${32 + (friends - 1) * 8}px) / ${friends}`;
  const inner = `${row} - var(--fair-side) - ${22 + (cols - 1) * 4}px`;
  return `clamp(20px, min(calc((${inner}) / ${cols}), ${(24 / rows).toFixed(1)}vh), 80px)`;
}

/** 바구니가 두 줄일 때 한 줄의 칸 수: 두 줄이 비슷하게 차도록 (6개 → 3칸, 8개 → 4칸, 9·10개 → 5칸) */
const TRAY_COLS: Record<number, string> = { 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5" };

/** 바구니의 먹을 것 크기: 많을수록 작게 (Tailwind 가 읽도록 클래스는 통째로 적는다) */
function traySizes(total: number) {
  if (total > 5) {
    return {
      grid: `mx-auto grid w-fit ${TRAY_COLS[Math.ceil(total / 2)] ?? "grid-cols-5"} justify-items-center gap-2 short:grid-cols-10 short:gap-1.5`,
      box: "h-[clamp(40px,min(13vw,7vh),72px)] w-[clamp(40px,min(13vw,7vh),72px)] short:h-[36px] short:w-[36px]",
      tile: "rounded-2xl border-4 short:border-2",
      emoji: "text-[clamp(1.7rem,min(9vw,5vh),3.1rem)] short:text-[1.55rem]",
    };
  }
  return {
    grid: "flex flex-wrap justify-center gap-2 sm:gap-4 short:gap-2",
    box: "h-[clamp(48px,min(14vw,9vh),92px)] w-[clamp(48px,min(14vw,9vh),92px)] short:h-[44px] short:w-[44px]",
    tile: "rounded-3xl border-4 short:rounded-2xl short:border-2",
    emoji: "text-[clamp(2.2rem,min(10.5vw,6.4vh),4rem)] short:text-[1.9rem]",
  };
}

/** 같이 하는 판에서 다음에 받을 친구: 가장 적게 받은 친구 (같으면 왼쪽부터) */
const nextFriendOf = (ps: number[][]): number => {
  let best = 0;
  ps.forEach((p, i) => {
    if (p.length < ps[best].length) best = i;
  });
  return best;
};

export default function FairGame({ level, friends, stars, tapGap, onHome, onWin, plan, onResult }: GameProps) {
  const { after, clearAll } = useTimers();
  const guard = useRoundGuard(tapGap);
  const report = useRoundReport(onResult);
  const planRef = useRef(plan);
  planRef.current = plan;
  const prev = useRef<{ names: string[]; item?: CountItem; friends?: number; each?: number }>({ names: [] });
  const levelRef = useRef(level);
  levelRef.current = level;
  const friendsRef = useRef(friends);
  friendsRef.current = friends;

  const newRound = (id: number): Round => {
    const opt = pick(fairLevel(levelRef.current));
    const last = prev.current;
    const each = randomIntExcept(opt.each[0], opt.each[1], last.friends === opt.friends ? last.each : undefined);
    // 가끔 뽀로로 친구들이 오고, 아니면 늘 오는 동물 친구에 스티커로 모은 친구가 섞여 온다
    let pool: Animal[];
    if (rollPororo()) {
      pool = [...PORORO_GUESTS];
    } else {
      const guests = guestsFrom(friendsRef.current).filter(() => Math.random() < GUEST_CHANCE);
      const seen = new Set<string>();
      pool = [...guests, ...ANIMALS].filter((a) => (seen.has(a.name) ? false : (seen.add(a.name), true)));
    }
    // 바로 앞 판의 친구는 쉬게 한다 (남는 친구가 모자라면 다시 온다)
    const fresh = pool.filter((a) => !last.names.includes(a.name));
    const who = shuffle(fresh.length >= opt.friends ? fresh : pool).slice(0, opt.friends);
    const item = pick(FAIR_TREATS, last.item);
    prev.current = { names: who.map((a) => a.name), item, friends: opt.friends, each };
    return { id, friends: who, item, each, total: each * opt.friends, plan: planRef.current() };
  };

  const [round, setRound] = useState<Round>(() => newRound(0));
  /** 접시마다 담긴 먹을 것 (놓은 순서대로) */
  const [plates, setPlates] = useState<number[][]>(() => round.friends.map(() => []));
  /** 날아가는 중이라 도착하기 전까지 자리만 비워 둔 것 */
  const [landing, setLanding] = useState<number[]>([]);
  /** 엉뚱한 곳에 놓아서 제자리로 돌아가는 중인 것 (자리를 옮긴 게 아니라 개수는 그대로) */
  const [snapping, setSnapping] = useState<number[]>([]);
  /** 지금 끌고 있는 것 */
  const [drag, setDrag] = useState<{ id: number; from: Zone; x: number; y: number; size: number } | null>(null);
  /** 끌고 있는 것이 지금 올라가 있는 곳 (놓으면 거기로 간다) */
  const [over, setOver] = useState<Zone | null>(null);
  /** 바구니에서 톡 눌러 고른 것 (다음에 친구를 누르면 이것이 간다) */
  const [picked, setPicked] = useState<number | null>(null);
  /** 바구니의 것을 눌렀을 때: "누구에게 줄까?" 하고 친구들이 들썩인다 */
  const [pulse, setPulse] = useState(0);
  const [phase, setPhaseState] = useState<Phase>("play");
  /** "다 나눴어요" 를 눌렀는데 안 맞았을 때: 적게 받은 친구 · 많이 받은 친구 · 바구니에 남았는지 */
  const [feedback, setFeedback] = useState<{ few: number[]; many: number[]; left: boolean } | null>(null);
  /** 옮기면 되는 것을 알려 준다: 많은 접시의 하나가 흔들리고 적은 접시가 빛난다 */
  const [fix, setFix] = useState<{ id: number; to: number[] } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  /** 다 나눠 줬거나 한참 가만히 있어서 초록 버튼이 두근거린다 */
  const [nudge, setNudge] = useState(false);
  /** 똑같이 나눈 뒤 친구마다 먹은 개수 */
  const [eaten, setEaten] = useState(0);
  /** 지금 말하고 있는 친구 (똑같이 나눴을 때 대표로 말한다) */
  const [talker, setTalker] = useState<number | null>(null);
  const [banner, setBanner] = useState(false);
  const [praise, setPraise] = useState("");

  const roundRef = useRef(round);
  roundRef.current = round;
  const platesRef = useRef<number[][]>(plates);
  const pickedRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("play");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  /** 똑같지 않게 나눈 채로 "다 나눴어요" 를 누른 횟수 (두 번째부터 옮길 것을 알려 준다) */
  const unequalTries = useRef(0);
  /** 이번 판에 "누구에게 줄까?" 를 말했는지 (한 판에 한 번만) */
  const askedWho = useRef(false);
  const lastConfirm = useRef(0);
  const hints = useRef(0);
  const idleTimer = useRef<number | null>(null);
  /** 누르고 있는 손가락 (한 번에 하나만) */
  const press = useRef<{
    id: number;
    from: Zone;
    pointerId: number;
    x0: number;
    y0: number;
    el: HTMLElement;
    dragging: boolean;
  } | null>(null);
  /** 상태가 바뀐 뒤 새 자리를 재서 날려 보낼 것 */
  const pendingFly = useRef<{ id: number; to: Zone; from: Point; arc: number; n: number }[]>([]);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animalRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const trayRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  const { item, each, total } = round;
  const k = round.friends.length;
  const locked = guard.locked;

  const zoneOf = (id: number, ps: number[][] = platesRef.current): Zone => ps.findIndex((p) => p.includes(id));
  const trayIds = (ps: number[][] = platesRef.current) =>
    Array.from({ length: roundRef.current.total }, (_, id) => id).filter((id) => zoneOf(id, ps) === TRAY);

  // 날아가는 중인 것은 어느 쪽에도 세지 않는다: 떠나면 그쪽 숫자가 줄고, 도착해야 받는 쪽 숫자가 오른다
  const plateCount = (p: number) => plates[p].filter((id) => !landing.includes(id)).length;
  const inTray = trayIds(plates);
  const trayCount = inTray.filter((id) => !landing.includes(id)).length;

  /* ---------- 가만히 있을 때 다시 알려 주기 ---------- */

  const clearIdle = () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = null;
  };

  const giveIdleHint = () => {
    idleTimer.current = null;
    if (phaseRef.current !== "play") return;
    if (guard.lockedRef.current || press.current) {
      scheduleIdle();
      return;
    }
    hints.current += 1;
    report.idle();
    // 다 나눠 줬으면 "다 나눴으면 초록 버튼을 눌러 줘", 아니면 나눠 주는 방법을 알려 준다
    const allGiven = trayIds().length === 0;
    const line = allGiven ? P.fairPressGreen : P.fairHowTo;
    // 초록 버튼을 누르라는 말을 하는 동안에는 바로 누를 수 있게 잠그지 않는다
    if (allGiven) setNudge(true);
    else guard.lock(speakDuration(line));
    speak(line, { pitch: 1.25 });
    scheduleIdle();
  };

  const scheduleIdle = (extra = 0) => {
    clearIdle();
    if (hints.current >= MAX_HINTS) return;
    idleTimer.current = window.setTimeout(giveIdleHint, HINT_WAIT_MS + extra);
  };

  /* ---------- 라운드 ---------- */

  useEffect(() => {
    report.start(round.plan.guided);
    // 첫 판은 "똑같이 나눠요! 도넛 네 개!", 다음 판부터는 "쿠키 여섯 개!" 만 (부탁은 처음 한 번만)
    const intro: string[] = [];
    if (round.id === 0) intro.push(P.fairIntro);
    intro.push(P.itemCount(item, total));
    prefetchSpeech([
      ...intro,
      P.fairWho,
      P.fairHowTo,
      ...round.friends.flatMap((f) => saidBy(f.name, P.fairSame(k, each))),
    ]);
    const ms = 400 + speakDuration(intro);
    guard.lock(ms);
    after(400, () => speak(intro, { interrupt: false, pitch: 1.25 }));
    scheduleIdle(ms);
    return clearIdle;
  }, [round.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextRound = () => {
    clearAll();
    clearIdle();
    const r = newRound(roundRef.current.id + 1);
    const empty = r.friends.map(() => [] as number[]);
    platesRef.current = empty;
    pickedRef.current = null;
    askedWho.current = false;
    unequalTries.current = 0;
    hints.current = 0;
    press.current = null;
    pendingFly.current = [];
    guard.resetRound();
    setPlates(empty);
    setLanding([]);
    setSnapping([]);
    setDrag(null);
    setOver(null);
    setPicked(null);
    setFeedback(null);
    setFix(null);
    setNudge(false);
    setEaten(0);
    setTalker(null);
    setBanner(false);
    setPhase("play");
    setRound(r);
  };

  /* ---------- 옮기기 ---------- */

  const land = (id: number) => setLanding((l) => l.filter((x) => x !== id));

  /** 같이 하는 판: 바구니에서 다음에 받을 친구(빛나는 접시)에게만 줄 수 있다 */
  const canGive = (from: Zone, to: Zone) =>
    !roundRef.current.plan.guided || (from === TRAY && to === nextFriendOf(platesRef.current));

  /** 먹을 것 하나를 to 로 옮긴다. 새 자리를 잰 뒤 from 에서 그 자리로 날아간다 */
  const move = (id: number, to: Zone, from: Point, arc: number) => {
    const cur = platesRef.current;
    if (zoneOf(id, cur) === to) return;
    if (!canGive(zoneOf(id, cur), to)) return;
    const next = cur.map((p, i) => {
      const rest = p.filter((x) => x !== id);
      return i === to ? [...rest, id] : rest;
    });
    platesRef.current = next;
    pickedRef.current = null;
    setPlates(next);
    setLanding((l) => [...l.filter((x) => x !== id), id]);
    const n = to === TRAY ? 0 : next[to].length;
    pendingFly.current.push({ id, to, from, arc, n });
    setPicked(null);
    setFeedback(null);
    setFix(null);
    // 다 나눠 주면 초록 버튼이 두근거린다 (맞았는지는 알려 주지 않는다)
    setNudge(trayIds(next).length === 0);
    fx.haptic(12);
    playTap(); // 접시에 놓이는 소리와 담긴 개수는 도착할 때
    scheduleIdle();
  };

  // 옮긴 것의 새 자리가 그려진 뒤, 그 자리로 날려 보낸다 (도착하면 나타난다)
  useLayoutEffect(() => {
    const flights = pendingFly.current;
    if (flights.length === 0) return;
    pendingFly.current = [];
    const rid = roundRef.current.id;
    const emoji = roundRef.current.item.emoji;
    for (const f of flights) {
      const el = document.querySelector<HTMLElement>(slotSel(rid, f.to, f.id));
      const to = centerOf(el);
      if (!el || !to) {
        land(f.id);
        continue;
      }
      let done = false;
      const arrive = () => {
        if (done) return;
        done = true;
        land(f.id);
        if (f.to !== TRAY && roundRef.current.id === rid && phaseRef.current === "play") {
          fx.burst(to.x, to.y, "sparkle", { count: 4 });
          playPlate(f.n);
          speak(P.count(f.n), { rate: 0.85, pitch: 1.2 });
          // 같이 하는 판: 바구니가 비면(늘 똑같이 나눠진다) "다 나눴어요" 없이 바로 냠냠
          if (roundRef.current.plan.guided && trayIds().length === 0) {
            after(450, () => {
              if (phaseRef.current === "play" && roundRef.current.id === rid) finish();
            });
          }
        }
      };
      fx.fly({
        from: f.from,
        to,
        emoji,
        size: el.getBoundingClientRect().width * FLY_SIZE,
        arc: f.arc,
        duration: FLY_S,
        essential: true,
        onArrive: arrive,
      });
      // 화면이 가려져 애니메이션이 멈춰도 먹을 것이 사라진 채로 남지 않게
      after(FLY_S * 1000 + 500, arrive);
    }
  }, [plates]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 친구(접시)를 톡 누르기: 바구니에서 하나가 그 친구에게 간다 */
  const onCardDown = (p: number) => {
    if (phaseRef.current !== "play" || press.current) return;
    // 같이 하는 판: 빛나는 친구만 받는다
    if (roundRef.current.plan.guided && p !== nextFriendOf(platesRef.current)) return;
    if (!guard.accept()) return;
    const tray = trayIds();
    if (tray.length === 0) {
      // 더 줄 것이 없다
      playSoft();
      return;
    }
    const id = pickedRef.current !== null && tray.includes(pickedRef.current) ? pickedRef.current : tray[0];
    const from = centerOf(document.querySelector(slotSel(roundRef.current.id, TRAY, id)));
    if (from) move(id, p, from, 70);
  };

  /** 먹을 것을 톡 누르기: 접시의 것은 바구니로 돌아가고, 바구니의 것은 골라 둔다 (친구를 누르면 간다) */
  const tapItem = (id: number, from: Zone, el: HTMLElement) => {
    if (roundRef.current.plan.guided) {
      // 같이 하는 판: 바구니의 것을 누르면 바로 빛나는 친구에게 간다 (접시의 것은 움직이지 않는다)
      if (from !== TRAY || !guard.accept()) return;
      const c = centerOf(el);
      if (c) move(id, nextFriendOf(platesRef.current), c, 70);
      return;
    }
    if (!guard.accept()) return;
    if (from === TRAY) {
      pickedRef.current = id;
      setPicked(id);
      setFeedback(null);
      setPulse((n) => n + 1);
      playTap();
      fx.haptic(8);
      // "누구에게 줄까?" (한 판에 한 번만, 말하는 동안에도 친구를 누를 수 있다)
      if (!askedWho.current) {
        askedWho.current = true;
        speak(P.fairWho, { pitch: 1.25 });
      }
      return;
    }
    const c = centerOf(el);
    if (c) move(id, TRAY, c, 70);
  };

  /** 손가락 아래가 어느 접시인지, 바구니인지 (넉넉하게 본다) */
  const zoneAt = (x: number, y: number): Zone | null => {
    let best: Zone | null = null;
    let bestDist = Infinity;
    cardRefs.current.slice(0, roundRef.current.friends.length).forEach((el, i) => {
      const r = el?.getBoundingClientRect();
      if (!r) return;
      if (y < r.top - DROP_SLACK_PX || y > r.bottom + DROP_SLACK_PX) return;
      if (x < r.left - DROP_SLACK_PX || x > r.right + DROP_SLACK_PX) return;
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < bestDist) {
        best = i;
        bestDist = d;
      }
    });
    if (best !== null) return best;
    const tray = trayRef.current?.getBoundingClientRect();
    if (tray && y >= tray.top - DROP_SLACK_PX) return TRAY;
    return null;
  };

  const onItemDown = (id: number, from: Zone, e: PointerEvent<HTMLButtonElement>) => {
    // 접시 안의 것을 눌러도 친구를 누른 것으로 치지 않게
    e.stopPropagation();
    if (phaseRef.current !== "play") return;
    if (press.current) return; // 다른 손가락이 이미 끌고 있다
    if (guard.lockedRef.current) return; // 안내를 듣는 중
    if (roundRef.current.plan.guided && from !== TRAY) return; // 같이 하는 판: 접시의 것은 움직이지 않는다
    press.current = {
      id,
      from,
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      el: e.currentTarget,
      dragging: false,
    };
    clearIdle();
  };

  const onPointerMove = (e: globalThis.PointerEvent) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return;
    if (!p.dragging) {
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < DRAG_START_PX) return;
      p.dragging = true;
      const size = Math.max(44, p.el.getBoundingClientRect().width * 1.15);
      setDrag({ id: p.id, from: p.from, x: e.clientX, y: e.clientY, size });
      playTap();
    }
    const g = ghostRef.current;
    if (g) {
      const s = g.offsetWidth;
      g.style.transform = `translate(${e.clientX - s / 2}px, ${e.clientY - s / 2}px)`;
    }
    const z = zoneAt(e.clientX, e.clientY);
    // 같이 하는 판: 빛나는 접시 위에서만 "여기 놓으면 간다" 고 보여 준다
    const target = z === p.from || (z !== null && !canGive(p.from, z)) ? null : z;
    setOver((o) => (o === target ? o : target));
  };

  const onPointerUp = (e: globalThis.PointerEvent, cancel: boolean) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return;
    press.current = null;
    if (!p.dragging) {
      if (!cancel && phaseRef.current === "play") tapItem(p.id, p.from, p.el);
      scheduleIdle();
      return;
    }
    setDrag(null);
    setOver(null);
    const at = { x: e.clientX, y: e.clientY };
    const z = cancel || phaseRef.current !== "play" ? null : zoneAt(at.x, at.y);
    if (z !== null && z !== p.from && canGive(p.from, z)) {
      move(p.id, z, at, 24);
      return;
    }
    // 접시도 바구니도 아니면 제자리로 돌아간다
    const slot = document.querySelector<HTMLElement>(slotSel(roundRef.current.id, p.from, p.id));
    const home = centerOf(slot);
    if (slot && home) {
      setSnapping((l) => [...l.filter((x) => x !== p.id), p.id]);
      let done = false;
      const back = () => {
        if (done) return;
        done = true;
        setSnapping((l) => l.filter((x) => x !== p.id));
      };
      fx.fly({
        from: at,
        to: home,
        emoji: roundRef.current.item.emoji,
        size: slot.getBoundingClientRect().width * FLY_SIZE,
        arc: 10,
        duration: 0.3,
        essential: true,
        onArrive: back,
      });
      after(800, back);
    }
    scheduleIdle();
  };

  // 끄는 손가락은 먹을 것 밖으로 나가도 따라가도록 창 전체에서 듣는다 (최신 함수는 ref 로)
  const handlers = useRef({ onPointerMove, onPointerUp });
  handlers.current = { onPointerMove, onPointerUp };
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => handlers.current.onPointerMove(e);
    const up = (e: globalThis.PointerEvent) => handlers.current.onPointerUp(e, false);
    const cancel = (e: globalThis.PointerEvent) => handlers.current.onPointerUp(e, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);

  /* ---------- 다 나눴어요 ---------- */

  /** 똑같이 나눴다: 친구들이 한 개씩 같이 냠냠 먹고 고맙다고 한다 */
  const finish = () => {
    setPhase("done");
    clearIdle();
    setNudge(false);
    setPicked(null);
    const r = roundRef.current;
    const k = r.friends.length;
    // 접시마다 같은 소리가 차례로 딩, 딩 (접시도 차례로 반짝) — "소리가 똑같네!"
    playSame(k);
    r.friends.forEach((_, p) =>
      after(p * SAME_GAP_MS, () => {
        const el = cardRefs.current[p];
        if (el) fx.burstAt(el, "sparkle", { count: 6 });
      }),
    );
    // 친구 하나가 대표로 "나도 두 개, 너도 두 개! 똑같아요!"
    // (목소리마다 말 길이가 많이 달라서, 말이 가장 짧은 친구가 한다. 길이가 같으면 아무나)
    const lines = r.friends.map((f) => saidBy(f.name, P.fairSame(k, r.each)));
    const shortest = Math.min(...lines.map((l) => speakDuration(l)));
    const who = pick(lines.flatMap((l, p) => (speakDuration(l) <= shortest + 300 ? [p] : [])));
    const same = lines[who];
    const talkAt = k * SAME_GAP_MS + 250;
    after(talkAt, () => {
      setTalker(who);
      speak(same, { pitch: 1.3 });
    });
    const talkEnd = talkAt + speakDuration(same);
    after(talkEnd, () => setTalker(null));
    // 친구가 말하는 동안 다 같이 하나씩 냠냠
    const eatAt = talkAt + 300;
    const step = Math.min(240, 1000 / r.each);
    for (let n = 0; n < r.each; n++) {
      after(eatAt + n * step, () => {
        setEaten(n + 1);
        platesRef.current.forEach((plate, p) => {
          const box = animalRefs.current[p]?.getBoundingClientRect();
          const from = centerOf(document.querySelector(slotSel(r.id, p, plate[n])));
          if (!box || !from) return;
          fx.fly({
            from,
            to: { x: box.left + box.width / 2, y: box.top + box.height * 0.55 },
            emoji: r.item.emoji,
            size: box.width * 0.3,
            arc: 40,
            duration: 0.4,
            essential: true,
            onArrive: p === 0 ? playChomp : undefined,
          });
        });
      });
    }
    // 말과 냠냠이 끝나면 칭찬 그림만 잠깐 보여 주고 바로 다음 판으로
    // (정답 뒤가 길어지지 않게 병아리는 말하지 않는다. 말은 친구의 한마디뿐)
    const doneAt = Math.max(talkEnd, eatAt + r.each * step + 450);
    after(doneAt, () => {
      animalRefs.current.slice(0, k).forEach((el) => fx.burstAt(el, "hearts", { count: 6 }));
      fx.haptic([10, 40, 10]);
      setPraise(randomShortPraise());
      setBanner(true);
      // 단계 결과를 먼저 알린다 (빙글빙글이 onWin 에서 단계가 오르는 중인지 본다)
      report.win();
      onWin();
    });
    after(doneAt + WIN_SHOW_MS, nextRound);
  };

  const handleConfirm = () => {
    if (phaseRef.current !== "play" || roundRef.current.plan.guided) return;
    if (guard.lockedRef.current || press.current) return;
    const now = performance.now();
    if (now - lastConfirm.current < CONFIRM_GAP_MS) return;
    lastConfirm.current = now;
    setNudge(false);
    const r = roundRef.current;
    const ps = platesRef.current;
    const counts = ps.map((p) => p.length);
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    const left = trayIds().length;
    if (left === 0 && min === max) {
      finish();
      return;
    }
    report.miss();
    fx.haptic(30);
    setShakeKey((n) => n + 1);
    let line: string[];
    /** 여기까지는 끝까지 듣는다 (그 뒤의 도움말은 아이가 움직이면 끊긴다) */
    let listen: string[];
    if (min === max) {
      // 똑같이 주긴 했는데 바구니에 남았다 (하나도 안 줬으면 나눠 주는 방법을 알려 준다)
      playSoft();
      setFeedback({ few: [], many: [], left: true });
      line = [max === 0 ? P.fairHowTo : P.fairLeft];
      listen = line;
    } else {
      playSad();
      const few = counts.flatMap((c, i) => (c === min ? [i] : []));
      const many = counts.flatMap((c, i) => (c === max ? [i] : []));
      setFeedback({ few, many, left: false });
      // 적게 받은 친구가 "나는 조금밖에 없어요!", 많이 받은 친구가 "나는 너무 많아요!"
      line = [...saidBy(r.friends[few[0]].name, P.fairFewer), ...saidBy(r.friends[many[0]].name, P.fairMore)];
      listen = line;
      unequalTries.current += 1;
      if (left === 0 && unequalTries.current >= 2) {
        // 두 번째부터: 많은 접시의 하나가 흔들리고 "많이 받은 친구 걸 적게 받은 친구한테 줘!"
        const from = ps[many[0]];
        setFix({ id: from[from.length - 1], to: few });
        line = [...line, P.fairFix];
      }
    }
    guard.lock(speakDuration(listen));
    // 시무룩 소리가 지나간 뒤에 말한다
    after(min === max ? 0 : 450, () => speak(line, { pitch: 1.3 }));
    scheduleIdle();
  };

  /* ---------- 그리기 ---------- */

  const guided = round.plan.guided;
  // 같이 하는 판: 다음에 받을 친구의 접시가 빛난다
  const nextUp = guided && phase === "play" && !locked && inTray.length > 0 ? nextFriendOf(plates) : -1;
  const tray = traySizes(total);
  const grid = plateGrid(each, total);
  const cell = cellSize(k, grid.cols, grid.rows);

  const moodOf = (p: number): Mood => {
    if (phase === "done") {
      if (eaten >= each) return "cheer";
      if (eaten > 0) return "eating";
      return p === talker ? "cheer" : "happy";
    }
    if (feedback?.few.includes(p)) return "hmm";
    if (feedback?.many.includes(p)) return "surprised";
    if (drag && over === p) return "happy";
    if (drag) return "hungry";
    return "idle";
  };

  /**
   * 먹을 것 하나. 끌고 있는 동안에는 손가락을 따라다니는 그림이 따로 그려지고 제자리의 것은 투명해진다
   * (없애 버리면 터치 기기에서 끄는 도중에 손가락 움직임이 끊길 수 있다)
   */
  const itemButton = (id: number, zone: Zone) => {
    const lifted = drag !== null && drag.id === id;
    const chosen = zone === TRAY && picked === id && !lifted;
    const wiggle = fix?.id === id && !lifted;
    return (
      <motion.button
        key={`${round.id}-${id}`}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={
          wiggle
            ? { scale: [1, 1.2, 1], rotate: [0, -12, 12, 0], opacity: 1 }
            : { scale: chosen ? 1.15 : 1, rotate: 0, opacity: lifted ? 0 : 1 }
        }
        transition={
          wiggle
            ? { duration: 0.9, repeat: Infinity }
            : lifted
              ? { duration: 0.05 }
              : { type: "spring", stiffness: 380, damping: 20 }
        }
        onPointerDown={(e) => onItemDown(id, zone, e)}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={item.name}
        className={
          zone === TRAY
            ? `flex h-full w-full items-center justify-center bg-white shadow-[0_5px_0_0_rgba(0,0,0,0.1)] ${tray.tile} ${
                chosen ? "border-pink-400" : "border-white"
              } ${phase === "play" && !locked && !chosen ? "bob" : ""}`
            : "flex h-full w-full items-center justify-center"
        }
        // 끄는 동안 화면이 스크롤되지 않게 (index.css 의 button 기본값 manipulation 을 덮는다)
        style={{ touchAction: "none", animationDelay: `${(id % 7) * 0.15}s` }}
      >
        <Glyph
          emoji={item.emoji}
          className={`pointer-events-none ${zone === TRAY ? tray.emoji : "text-[calc(var(--fair-cell)*0.74)]"}`}
        />
      </motion.button>
    );
  };

  const hintText =
    phase === "done" ? (
      <span>
        똑같아요! <Glyph emoji="🎉" />
      </span>
    ) : locked ? (
      <ListenChip />
    ) : feedback?.left ? (
      "아직 남았어요"
    ) : guided ? (
      "반짝이는 친구에게 줘요"
    ) : inTray.length === 0 ? (
      "다 나눴으면 아래 버튼을 눌러요"
    ) : (
      "친구를 누르거나 끌어다 줘요"
    );

  return (
    <GameFrame scene="picnic" challenge={round.plan.challenge}>
      <TopBar onHome={onHome} stars={stars} title="똑같이 나눠요" emoji="⚖️" />

      <div
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-between gap-1 overflow-y-auto px-4 pb-3 pt-1 no-scrollbar [--fair-side:0px] short:pb-1.5 short:pt-0 short:[--fair-side:64px]"
        style={{ "--fair-cell": cell } as CSSProperties}
      >
        {/* 무엇을 몇 개 나누는지 */}
        <motion.div
          key={round.id}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex shrink-0 items-center gap-2 rounded-3xl border-4 border-white bg-white/95 px-4 py-1 text-slate-600 shadow-lg short:rounded-2xl short:border-2 short:px-3 short:py-0"
        >
          <Glyph emoji={item.emoji} className="text-4xl sm:text-5xl short:text-2xl" />
          <BigNumeral n={total} className="text-[clamp(2.6rem,7vh,4.2rem)] short:text-[1.9rem]" />
          <span className="whitespace-nowrap text-xl sm:text-2xl short:text-base">
            {item.counter}를 똑같이!
          </span>
        </motion.div>

        {/* 친구들과 접시 (친구를 누르거나 여기에 끌어다 놓는다) */}
        <div className="flex w-full max-w-3xl items-end justify-center gap-2">
          {round.friends.map((friend, p) => {
            const count = plateCount(p);
            const few = feedback?.few.includes(p) ?? false;
            const many = feedback?.many.includes(p) ?? false;
            const glow = (drag !== null && over === p) || (fix?.to.includes(p) ?? false);
            const plate = plates[p];
            return (
              <div
                key={`${round.id}-${p}`}
                ref={(el) => {
                  cardRefs.current[p] = el;
                }}
                onPointerDown={() => onCardDown(p)}
                className="flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 short:flex-row short:items-end short:justify-center"
                style={{ touchAction: "manipulation" }}
              >
                <div className="relative flex shrink-0 flex-col items-center short:w-[var(--fair-side)]">
                  {/* 바구니의 것을 고르면 "나 줄래?" 하고 들썩인다 */}
                  <motion.div
                    key={pulse}
                    initial={false}
                    animate={pulse > 0 ? { y: [0, -12, 0] } : {}}
                    transition={{ duration: 0.4, delay: p * 0.08 }}
                  >
                    {/* 안 맞게 나누면 적게 받은 친구가 도리도리 */}
                    <motion.span
                      key={few ? shakeKey : -1}
                      initial={false}
                      animate={few ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                      transition={{ duration: 0.45 }}
                      ref={(el) => {
                        animalRefs.current[p] = el;
                      }}
                      className="inline-block leading-none"
                    >
                      <Glyph
                        emoji={friend.emoji}
                        mood={moodOf(p)}
                        fullness={phase === "done" ? Math.min(1, eaten / each) : 0}
                        className={`drop-shadow-lg short:text-[2.8rem] ${
                          k > 2
                            ? "text-[clamp(3rem,min(17vw,9vh),6rem)]"
                            : "text-[clamp(3.4rem,min(20vw,10vh),7rem)]"
                        }`}
                      />
                    </motion.span>
                  </motion.div>
                  {phase === "done" && talker === p ? (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: [1, 1.12, 1], opacity: 1 }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white bg-emerald-500 px-2 py-0.5 text-sm text-white shadow sm:text-base short:-top-3 short:text-xs"
                    >
                      똑같아요!
                    </motion.span>
                  ) : null}
                  {few || many ? (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white px-2 py-0.5 text-sm text-white shadow sm:text-base short:-top-3 short:text-xs ${
                        few ? "bg-sky-500" : "bg-rose-400"
                      }`}
                    >
                      {few ? "적어요" : "많아요"}
                    </motion.span>
                  ) : null}
                </div>

                {/* 접시 */}
                <div
                  className={`relative mt-4 rounded-[1.6rem] border-4 px-[7px] pb-[7px] pt-[7px] shadow-[inset_0_3px_0_0_rgba(0,0,0,0.06)] transition-colors short:mt-0 short:rounded-2xl ${
                    glow
                      ? "border-teal-400 bg-teal-50"
                      : many
                        ? "border-rose-300 bg-white/95"
                        : few
                          ? "border-sky-300 bg-white/95"
                          : "border-sky-200 bg-white/90"
                  }`}
                >
                  {p === nextUp ? (
                    <motion.span
                      className="pointer-events-none absolute -inset-2 rounded-[2rem] border-[6px] border-yellow-300 short:rounded-3xl"
                      animate={{ opacity: [1, 0.4, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  ) : null}
                  {/* 접시에 담긴 개수 */}
                  <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 items-center rounded-2xl border-4 border-white bg-white px-2.5 shadow short:-left-1 short:-top-4 short:translate-x-0 short:border-2 short:px-1.5">
                    <motion.span key={count} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="inline-block">
                      <BigNumeral n={count} className="text-3xl sm:text-4xl short:text-2xl" />
                    </motion.span>
                  </div>
                  <div
                    className="grid justify-center gap-1 pt-3 short:pt-1"
                    style={{ gridTemplateColumns: `repeat(${grid.cols}, var(--fair-cell))` }}
                  >
                    {plate.map((id, n) => (
                      <div
                        key={`${round.id}-${id}`}
                        data-fair-slot={`${round.id}-${p}-${id}`}
                        className="h-[var(--fair-cell)] w-[var(--fair-cell)]"
                      >
                        {landing.includes(id) || snapping.includes(id) || (phase === "done" && n < eaten)
                          ? null
                          : itemButton(id, p)}
                      </div>
                    ))}
                    {/* 받을 자리 (모두 몰아 줘도 담기게 미리 잡아 두어서 줄 때 화면이 움직이지 않게) */}
                    {Array.from({ length: Math.max(0, grid.cols * grid.rows - plate.length) }).map((_, i) => (
                      <div key={`space-${i}`} className="h-[var(--fair-cell)] w-[var(--fair-cell)]" />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 안내 */}
        <div className="flex h-11 shrink-0 items-center text-xl text-slate-500 sm:text-2xl short:h-8 short:text-base">
          {hintText}
        </div>

        <div className="flex w-full max-w-xl flex-col items-center gap-1 short:max-w-3xl short:flex-row short:gap-3">
          {/* 바구니: 남은 개수만 보여 준다 */}
          <motion.div
            key={feedback?.left ? shakeKey : -1}
            initial={false}
            animate={feedback?.left ? { x: [0, -8, 8, -6, 6, 0] } : {}}
            transition={{ duration: 0.45 }}
            ref={trayRef}
            className={`relative w-full rounded-[2rem] border-4 px-3 pb-3 pt-7 shadow-xl transition-colors short:min-w-0 short:flex-1 short:rounded-2xl short:px-2 short:pb-1.5 short:pt-5 ${
              drag !== null && drag.from !== TRAY
                ? over === TRAY
                  ? "border-amber-400 bg-amber-200/95"
                  : "border-amber-300 bg-amber-100/95"
                : feedback?.left
                  ? "border-rose-300 bg-amber-100/95"
                  : "border-white bg-amber-100/90"
            }`}
          >
            <div className="absolute -top-6 left-3 flex items-center rounded-2xl border-4 border-white bg-white px-3 shadow short:-top-5 short:px-2">
              <motion.span key={trayCount} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="inline-block">
                <BigNumeral n={trayCount} className="text-4xl sm:text-5xl short:text-3xl" />
              </motion.span>
            </div>
            <div className={tray.grid}>
              {Array.from({ length: total }).map((_, id) => {
                const here = inTray.includes(id) && !landing.includes(id) && !snapping.includes(id);
                const lifted = drag !== null && drag.id === id;
                return (
                  <div
                    key={`${round.id}-${id}`}
                    data-fair-slot={`${round.id}-t-${id}`}
                    className={`relative ${tray.box}`}
                  >
                    {/* 준 자리·끌려 나간 자리는 점선으로 남겨 둔다 (돌려받으면 여기로 돌아온다) */}
                    {!here || lifted ? (
                      <div className={`absolute inset-0 border-dashed border-amber-300/80 ${tray.tile}`} />
                    ) : null}
                    {here ? itemButton(id, TRAY) : null}
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.button
            animate={nudge && phase === "play" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={nudge ? { duration: 1, repeat: Infinity } : { duration: 0.2 }}
            whileTap={{ scale: 0.93 }}
            onPointerDown={handleConfirm}
            disabled={phase !== "play"}
            className={`pressable mt-2 shrink-0 whitespace-nowrap rounded-full border-4 border-white bg-green-500 px-8 py-2.5 text-2xl text-white shadow-[0_6px_0_0_rgba(0,0,0,0.15)] transition-opacity sm:text-3xl short:mt-0 short:px-4 short:py-1.5 short:text-lg ${
              phase !== "play" || guided ? "invisible" : locked ? "opacity-60" : ""
            }`}
          >
            <Glyph emoji="✔" className="text-[0.9em]" /> 다 나눴어요!
          </motion.button>
        </div>
      </div>

      {/* 끌고 있는 것 (손가락을 따라다닌다) */}
      {drag
        ? createPortal(
            <div
              ref={ghostRef}
              className="pointer-events-none fixed left-0 top-0 z-[60] flex items-center justify-center"
              style={{
                width: drag.size,
                height: drag.size,
                fontSize: drag.size * 0.75,
                transform: `translate(${drag.x - drag.size / 2}px, ${drag.y - drag.size / 2}px)`,
              }}
            >
              <motion.span
                animate={{ scale: over !== null ? 1.2 : 1.05, rotate: over !== null ? [0, -8, 8, 0] : 0 }}
                transition={{ duration: 0.3 }}
                className="inline-block drop-shadow-xl"
              >
                <Glyph emoji={item.emoji} />
              </motion.span>
            </div>,
            document.body,
          )
        : null}

      <AnimatePresence>
        {banner ? (
          <WinBanner
            emoji={item.emoji}
            n={each}
            label={`똑같이 ${counterPhrase(each, item.counter)}씩`}
            praise={praise}
          />
        ) : null}
      </AnimatePresence>
    </GameFrame>
  );
}
