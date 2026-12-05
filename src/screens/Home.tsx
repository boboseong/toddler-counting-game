import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { playDing, speak, speakDuration } from "../lib/audio";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { useMood } from "../fx/useMood";
import {
  GAME_IDS,
  GAME_META,
  STICKERS,
  type GameId,
} from "../lib/data";
import type { StarMeter, Visit } from "../hooks/useProgress";
import { P } from "../lib/phrases";
import { Background, SpeechBubble, StarGauge, StarJar } from "../components/ui";
import { StickerFace, useBuddy } from "../components/buddy";
import type { Screen } from "../types";

interface Props {
  stars: StarMeter;
  stickerCount: number;
  todayStars: number;
  visit: Visit;
  onSelect: (s: Screen) => void;
  onCycle: () => void;
  onOpenSettings: () => void;
}

/** 빙글빙글 카드: 놀이가 차례로 바뀌는 모드 */
export const CYCLE_CARD = {
  emoji: "🎠",
  title: "빙글빙글",
  sub: "놀이가 차례로 바뀌어요",
  bg: "linear-gradient(160deg,#fbcfe8,#f472b6 45%,#a78bfa)",
  shadow: "#9d174d",
};

const CARDS: { id: GameId | "cycle"; emoji: string; title: string; sub: string; bg: string; shadow: string }[] = [
  ...GAME_IDS.map((id) => ({ id, ...GAME_META[id] })),
  { id: "cycle" as const, ...CYCLE_CARD },
];

/**
 * 가로 화면의 칸 수와 빙글빙글 폭. 네 칸에서 일곱 칸 중에서 빙글빙글(한 칸 또는 두 칸)까지 넣었을 때
 * 두 줄이 꽉 차는 쪽을 고른다 (놀이 7개 → 네 칸 × 두 줄, 8개 → 다섯 칸 × 두 줄에 빙글빙글 두 칸,
 * 9개 → 다섯 칸 × 두 줄, 10개 → 여섯 칸 × 두 줄에 빙글빙글 두 칸, 11개 → 여섯 칸 × 두 줄,
 * 12개 → 일곱 칸 × 두 줄에 빙글빙글 두 칸). 두 줄로 안 되면 줄이 꽉 차는 쪽
 */
function landscapeGrid(n: number): { cols: 4 | 5 | 6 | 7; cycleSpan: 1 | 2 } {
  const all = [4, 5, 6, 7] as const;
  for (const cycleSpan of [1, 2] as const) {
    for (const cols of all) if (n + cycleSpan === cols * 2) return { cols, cycleSpan };
  }
  for (const cycleSpan of [1, 2] as const) {
    for (const cols of all) if ((n + cycleSpan) % cols === 0) return { cols, cycleSpan };
  }
  return { cols: 4, cycleSpan: 1 };
}
const LANDSCAPE = landscapeGrid(GAME_IDS.length);

/** 세로 화면에서 빙글빙글 카드의 폭: 한 칸 · 두 칸 · 아래에 가로로 긴 띠 */
type CycleSpan = 1 | 2 | "full";

/**
 * 폰 세로 화면의 칸 수와 빙글빙글 폭. 놀이가 열두 개를 넘으면 두 칸으로는 일곱 줄이라 빙글빙글이
 * 화면 밖으로 밀려서 세 칸으로 놓는다. 놀이 카드가 줄을 꽉 채우면 빙글빙글은 아래에 가로로 긴 띠,
 * 마지막 줄에 두 칸이 남으면 그 두 칸에 길게, 한 칸이 남으면 그 빈칸을 채운다
 * (놀이 12개 → 세 칸 네 줄 + 띠, 13개 → 세 칸 다섯 줄: 마지막 줄은 놀이 하나 + 두 칸짜리 빙글빙글)
 */
function phoneGrid(n: number): { cols: 2 | 3; cycle: CycleSpan } {
  const cols = n >= 12 ? 3 : 2;
  const left = (cols - (n % cols)) % cols;
  return { cols, cycle: left === 0 ? "full" : left === 2 ? 2 : 1 };
}

/**
 * 태블릿 세로 화면의 칸 수와 빙글빙글 폭. 네 칸 · 다섯 칸 중에서 줄이 꽉 차는 쪽을 고른다
 * (놀이 12개 → 네 칸 세 줄 + 띠, 13개 → 다섯 칸 세 줄에 빙글빙글 두 칸). 안 되면 폰처럼 세 칸
 */
function tabletGrid(n: number): { cols: 3 | 4 | 5; cycle: CycleSpan } {
  for (const cycle of ["full", 1, 2] as const) {
    const cells = n + (cycle === "full" ? 0 : cycle);
    for (const cols of [4, 5] as const) if (cells % cols === 0) return { cols, cycle };
  }
  return { cols: 3, cycle: phoneGrid(Math.max(12, n)).cycle };
}

/** 칸 수 · 빙글빙글 폭 (Tailwind 가 읽도록 클래스는 통째로 적는다) */
const GRID_COLS = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
} as const;
const CYCLE_SPAN = { 1: "", 2: "col-span-2", full: "col-span-full" } as const;
const PHONE = phoneGrid(GAME_IDS.length);
const TABLET = tabletGrid(GAME_IDS.length);

/** 화면이 이 조건에 맞는지 (화면을 돌리거나 크기가 바뀌면 다시 본다) */
function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setOn(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return on;
}

/** 다시 찾아온 아이를 기억하는 인사, 오늘 모은 별 이야기를 앞에 붙인다 */
function greetingsFor(visit: Visit, buddyName: string | null, todayStars: number): string[] {
  const out: string[] = [];
  if (visit.returning && buddyName) {
    out.push(P.buddyWaiting(visit.yesterday, buddyName));
  } else if (visit.returning) {
    out.push(P.missedYou);
  }
  if (todayStars > 0) out.push(P.todayStars(todayStars));
  return [...out, ...P.greetings];
}

export default function Home({
  stars,
  stickerCount,
  todayStars,
  visit,
  onSelect,
  onCycle,
  onOpenSettings,
}: Props) {
  const buddy = useBuddy();
  const buddyName = buddy ? STICKERS[buddy.index].name : null;
  // 홈에 들어온 순간의 인사말 목록 (놀다 돌아와도 첫 인사가 바뀌지 않게 한 번만)
  const greetings = useMemo(
    () => greetingsFor(visit, buddyName, todayStars),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [greet, setGreet] = useState(0);
  const [mood, flashMood] = useMood("idle", 20000);
  const [buddyHop, setBuddyHop] = useState(0);
  const landscape = useMedia("(orientation: landscape)");
  // 세로 화면은 폭에 따라 폰 · 태블릿 (Tailwind 의 sm 과 같은 폭에서 나뉜다)
  const tabletWide = useMedia("(min-width: 640px)");
  const tablet = !landscape && tabletWide;
  // 지금 화면의 칸 수와 빙글빙글 폭
  const grid: { cols: keyof typeof GRID_COLS; cycle: CycleSpan } = landscape
    ? { cols: LANDSCAPE.cols, cycle: LANDSCAPE.cycleSpan }
    : tablet
      ? TABLET
      : PHONE;
  // 빙글빙글을 옆으로 눕혀 그리는지 (세로 화면 아래의 긴 띠 · 두 칸짜리)
  const cycleRow = grid.cycle !== 1;
  const phoneCols = PHONE.cols;
  // 폰 세로 화면의 줄 수: 놀이 카드 + 빙글빙글(아래 띠 또는 마지막 줄의 남은 칸)
  const phoneRows =
    PHONE.cycle === "full" ? GAME_IDS.length / phoneCols + 1 : (GAME_IDS.length + PHONE.cycle) / phoneCols;
  // 폰 세로 화면에 세 칸으로 다섯 줄이 넘으면 한 화면에 들어가게 그림과 틈을 조금 줄인다
  const compact = !landscape && !tablet && phoneCols === 3 && phoneRows >= 5;
  // 한 줄에 다섯 칸이면 카드가 좁아서 판을 조금 넓힌다 (태블릿 세로는 제목 글씨도 줄인다)
  const fiveCols = landscape ? LANDSCAPE.cols >= 5 : TABLET.cols === 5;
  // 가로 화면에 여섯 칸이면 카드가 더 좁아서 판을 더 넓히고 제목 글씨를 줄인다
  const sixCols = landscape && LANDSCAPE.cols >= 6;
  const sevenCols = landscape && LANDSCAPE.cols === 7;
  const gridMax = sevenCols ? "max-w-7xl" : sixCols ? "max-w-6xl" : fiveCols ? "max-w-5xl" : "max-w-4xl";
  const pressTimer = useRef<number | null>(null);
  const [pressing, setPressing] = useState(false);

  const startPress = () => {
    setPressing(true);
    pressTimer.current = window.setTimeout(() => {
      setPressing(false);
      onOpenSettings();
    }, 1500);
  };
  const endPress = () => {
    setPressing(false);
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  // 첫 번째 누름은 지금 보이는 인사를 읽어 주고, 그다음부터 다음 인사로
  const spoken = useRef(false);
  const tapMascot = () => {
    playDing();
    const i = spoken.current ? (greet + 1) % greetings.length : greet;
    spoken.current = true;
    setGreet(i);
    speak(greetings[i]);
    flashMood("talk", speakDuration(greetings[i]));
  };

  const tapBuddy = () => {
    if (!buddyName) return;
    playDing();
    setBuddyHop((h) => h + 1);
    speak(P.buddyPlay(buddyName), { pitch: 1.3 });
  };

  const toNext = stars.goal - stars.fill;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 short:pt-2 sm:px-6">
        <div className="text-2xl text-slate-500 sm:text-3xl short:text-xl">
          <Glyph emoji="🎈" /> 숫자 놀이터
        </div>
        <StarJar meter={stars} />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center justify-center-safe gap-3 overflow-y-auto px-4 py-3 no-scrollbar short:gap-2 short:py-1 sm:gap-5 short:sm:gap-2">
        {/* 마스코트 */}
        <div className="flex items-center gap-3">
          <motion.button
            onPointerDown={tapMascot}
            whileTap={{ scale: 0.85, rotate: -10 }}
            className="text-[clamp(3.5rem,min(14vw,12vh),7rem)] drop-shadow-lg short:text-[2.6rem]"
            aria-label="병아리 친구"
          >
            <Chick mood={mood} />
          </motion.button>
          <SpeechBubble
            tail="left"
            className="max-w-[min(70vw,28rem)] break-keep text-xl sm:text-2xl short:px-3 short:py-1 short:text-base"
          >
            {greetings[greet]}
          </SpeechBubble>
          {buddy ? (
            <motion.button
              key={buddyHop}
              onPointerDown={tapBuddy}
              animate={buddyHop ? { y: [0, -24, 0], rotate: [0, -10, 10, 0] } : {}}
              transition={{ duration: 0.6 }}
              aria-label={`${buddyName} 친구`}
              className="bob hidden min-[420px]:block"
            >
              <StickerFace
                index={buddy.index}
                shiny={buddy.shiny}
                className="text-[clamp(2.6rem,min(10vw,9vh),4.5rem)] drop-shadow-lg short:text-[2.2rem]"
              />
            </motion.button>
          ) : null}
        </div>

        {todayStars > 0 ? (
          <div className="-mt-1 rounded-full bg-white/80 px-4 py-0.5 text-lg text-amber-600 shadow short:hidden">
            오늘 모은 별 <Glyph emoji="⭐" /> {todayStars}
          </div>
        ) : null}

        {/*
          게임 카드. 폰 세로는 두 칸 · 세 칸, 태블릿 세로는 네 칸 · 다섯 칸(또는 세 칸), 가로 화면은 네 칸에서 일곱 칸씩 두 줄.
          세로 화면에서 놀이 카드가 줄을 꽉 채우면 빙글빙글을 아래에 가로로 길게, 아니면 마지막 줄의 남은 칸을 채운다
        */}
        <div
          className={`grid w-full ${gridMax} ${GRID_COLS[grid.cols]} ${
            landscape
              ? "gap-3 sm:gap-4 short:gap-2"
              : `${compact ? "gap-2" : phoneCols === 3 ? "gap-2.5" : "gap-3"} sm:gap-4`
          }`}
        >
          {CARDS.map((g, i) => {
            const wide = g.id === "cycle" && cycleRow;
            return (
              <motion.button
                key={g.id}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.08 * i, type: "spring", stiffness: 260, damping: 18 }}
                whileTap={{ scale: wide ? 0.97 : 0.93 }}
                onClick={() => (g.id === "cycle" ? onCycle() : onSelect(g.id))}
                className={`pressable flex items-center justify-center rounded-[2rem] border-4 border-white text-white short:rounded-2xl short:p-1.5 ${
                  wide
                    ? `${CYCLE_SPAN[grid.cycle]} flex-row gap-3 p-3 py-2 sm:gap-4 short:gap-2 short:py-1`
                    : // 폰 세로 화면은 카드가 다섯 줄이라 조금 촘촘하게 (모두 여섯 줄이면 더 낮게, 세 칸이면 좁으니 조금 낮게,
                      // 세 칸 다섯 줄이면 더 낮게)
                      `${
                        compact
                          ? "min-h-[clamp(80px,min(23vw,17vh),220px)] px-1"
                          : phoneCols === 3
                            ? "min-h-[clamp(84px,min(25vw,19vh),220px)] px-1"
                            : phoneRows >= 6
                              ? "min-h-[clamp(88px,min(25vw,24vh),220px)] px-2"
                              : "min-h-[clamp(96px,min(28vw,24vh),220px)] px-2"
                      } flex-col gap-1 py-2 sm:p-3 short:min-h-0 short:gap-0`
                }`}
                style={{ background: g.bg, boxShadow: `0 8px 0 0 ${g.shadow}55` }}
              >
                <Glyph
                  emoji={g.emoji}
                  className={`drop-shadow ${
                    wide
                      ? "spin-slow text-[clamp(2.2rem,min(9vw,7vh),4rem)] short:text-[1.8rem]"
                      : // 세 칸(태블릿 세로는 네 칸 · 다섯 칸 세 줄)이면 그림을 조금 작게, 폰에서 다섯 줄이면 더 작게
                        `wiggle ${
                          compact
                            ? "text-[clamp(2.2rem,min(9.5vw,7vh),5rem)]"
                            : phoneCols === 3 && !landscape
                              ? "text-[clamp(2.5rem,min(11vw,7.5vh),5rem)]"
                              : "text-[clamp(2.5rem,min(11vw,9vh),5.5rem)]"
                        } short:text-[2rem]`
                  }`}
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
                <span className={wide ? "flex flex-col items-start" : "contents"}>
                  <span
                    className={`break-keep text-center leading-tight ${
                      phoneCols === 3 ? "text-base min-[400px]:text-lg" : "text-lg min-[400px]:text-2xl"
                    } ${
                      sixCols ? "short:text-sm short:leading-tight short:sm:text-sm" : "short:text-lg"
                    } ${
                      landscape
                        ? sixCols
                          ? "sm:text-xl"
                          : "sm:text-2xl"
                        : fiveCols
                          ? "sm:text-xl"
                          : phoneCols === 3
                            ? "sm:text-2xl"
                            : "sm:text-3xl"
                    }`}
                    style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}
                  >
                    {g.title}
                  </span>
                  <span
                    // 태블릿 세로에 다섯 칸이면 카드가 좁아서 설명을 작게, 낱말이 중간에 끊기지 않게
                    className={`break-keep text-sm opacity-90 short:hidden ${landscape || fiveCols ? "" : "sm:text-base"} ${wide ? "" : "text-center"} ${
                      wide ? "" : "hidden sm:block" // 좁은 폰에서는 설명을 빼서 한 화면에 들어가게
                    }`}
                  >
                    {g.sub}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* 스티커북 */}
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelect("stickers")}
          className={`pressable flex w-full ${gridMax} items-center justify-between rounded-[2rem] border-4 border-white bg-gradient-to-r from-violet-300 to-fuchsia-300 px-5 py-3 text-white shadow-[0_8px_0_0_rgba(109,40,217,0.35)] short:rounded-2xl short:py-1 short:pr-3`}
        >
          <div className="flex items-center gap-3">
            <Glyph emoji="📒" className="text-4xl sm:text-6xl short:text-3xl" />
            <div className="text-left">
              <div className="text-2xl sm:text-3xl short:text-lg" style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}>
                내 스티커 {stickerCount > 0 ? `(${stickerCount})` : ""}
              </div>
              <div className="text-sm sm:text-base short:text-xs">
                {stars.done ? (
                  <>
                    스티커를 모두 모았어요! <Glyph emoji="🎉" />
                  </>
                ) : stars.shiny
                    ? `별 ${toNext}개 더 모으면 반짝이 스티커!`
                    : `별 ${toNext}개 더 모으면 새 친구가 와요!`}
              </div>
            </div>
          </div>
          <StarGauge meter={stars} big onDark className="hidden w-[clamp(9rem,30vw,16rem)] shrink-0 min-[400px]:flex" />
        </motion.button>
      </div>

      {/* 부모님용 설정 (길게 누르기) */}
      <div className="relative z-10 flex items-center justify-end px-4 pb-3 short:pb-1 sm:px-6">
        <button
          onPointerDown={startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
          onPointerCancel={endPress}
          onContextMenu={(e) => e.preventDefault()}
          className="relative flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm text-slate-500 shadow"
          aria-label="부모님 설정 (길게 누르기)"
        >
          <Glyph emoji="⚙️" className="text-lg" />
          <span>부모님용 · 길게 누르기</span>
          {pressing ? (
            <motion.span
              className="absolute inset-0 rounded-full bg-violet-300/40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.5, ease: "linear" }}
              style={{ transformOrigin: "left" }}
            />
          ) : null}
        </button>
      </div>
    </div>
  );
}
