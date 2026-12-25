import { motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { playDing, speak, speakDuration } from "../lib/audio";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";
import { useMood } from "../fx/useMood";
import { useLandscape, useShort } from "../hooks/useLandscape";
import { useLowSpec } from "../lib/lowSpec";
import {
  GAME_GROUPS,
  GAME_META,
  GROUPED_GAMES,
  STICKERS,
  groupGames,
  type GameId,
  type GroupId,
  type HomeView,
} from "../lib/data";
import type { StarMeter, Visit } from "../hooks/useProgress";
import { P } from "../lib/phrases";
import { Background, ParentPress, SpeechBubble, StarGauge, StarJar } from "../components/ui";
import { StickerFace, useBuddy } from "../components/buddy";
import { ADVENTURE_CARD } from "../components/adventure";
import type { Screen } from "../types";

interface Props {
  stars: StarMeter;
  stickerCount: number;
  todayStars: number;
  visit: Visit;
  onSelect: (s: Screen) => void;
  onCycle: () => void;
  onAdventure: () => void;
  /** 오늘 하다 만 모험 (끝낸 정류장 수 · 정류장 수). 모험 카드에 점으로 보여 준다 */
  adventure: { done: number; stops: number } | null;
  onOpenSettings: () => void;
  /** 부모님이 숨긴 놀이 (카드를 그리지 않는다) */
  hidden: readonly GameId[];
  /** 묶음 카드로 보일지, 놀이 카드를 다 보일지 (부모 설정) */
  view: HomeView;
  /** 묶음 카드를 눌렀다 */
  onGroup: (id: GroupId) => void;
}

/** 빙글빙글 카드: 놀이가 차례로 바뀌는 모드 */
export const CYCLE_CARD = {
  emoji: "🎠",
  title: "빙글빙글",
  sub: "놀이가 차례로 바뀌어요",
  bg: "linear-gradient(160deg,#fbcfe8,#f472b6 45%,#a78bfa)",
  shadow: "#9d174d",
};

interface HomeCard {
  /** 놀이 · 묶음("group-…") · 빙글빙글 · 모험 떠나기 (카드의 key) */
  id: string;
  game?: GameId;
  group?: GroupId;
  emoji: string;
  /** 묶음 카드: 큰 그림 대신 안에 든 놀이 그림을 몇 개 나란히 */
  icons?: string[];
  title: string;
  sub: string;
  bg: string;
  shadow: string;
  /** 그림이 흔들리기 시작하는 때 (카드마다 조금씩 늦게) */
  iconStyle: { animationDelay: string };
}

/** 묶음 카드에 보여 주는 놀이 그림 수 */
const GROUP_ICONS = 3;

/**
 * 놀이 카드(또는 묶음 카드) 뒤에 빙글빙글 · 모험 떠나기 (놀이를 저절로 골라 주는 두 가지) 가 나란히 놓인다.
 * 빙글빙글이 혼자 차지하던 자리를 둘이 나눠 쓴다
 */
function cardsFor(view: HomeView, hidden: readonly GameId[]): HomeCard[] {
  const items: Omit<HomeCard, "iconStyle">[] =
    view === "groups"
      ? GAME_GROUPS.flatMap((g) => {
          const games = groupGames(g.id, hidden);
          if (games.length === 0) return [];
          return [
            {
              id: `group-${g.id}`,
              group: g.id,
              emoji: GAME_META[games[0]].emoji,
              icons: games.slice(0, GROUP_ICONS).map((x) => GAME_META[x].emoji),
              title: g.title,
              sub: g.sub,
              bg: g.bg,
              shadow: g.shadow,
            },
          ];
        })
      : GROUPED_GAMES.filter((g) => !hidden.includes(g)).map((id) => ({ id, game: id, ...GAME_META[id] }));
  const all: Omit<HomeCard, "iconStyle">[] = [...items, { id: "cycle", ...CYCLE_CARD }, { id: "adventure", ...ADVENTURE_CARD }];
  return all.map((g, i) => ({ ...g, iconStyle: { animationDelay: `${i * 0.3}s` } }));
}

interface LandscapeGrid {
  cols: 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  /** 빙글빙글 · 모험 떠나기가 쓰는 칸 수 */
  cycleSpan: 1 | 2;
  adventureSpan: 1 | 2;
  /** 두 줄에 다 못 들어가서 세 줄로 놓는다 */
  threeRows: boolean;
}

/**
 * 가로 화면의 칸 수 (n: 놀이 수). 놀이 카드에 모험 떠나기 한 칸과 빙글빙글(한 칸 또는 두 칸)을 더해
 * 두 줄이 꽉 차는 쪽을 고른다 (놀이 6개 → 네 칸 × 두 줄, 7개 → 다섯 칸 × 두 줄에 빙글빙글 두 칸, 8개 → 다섯 칸 × 두 줄 …
 * 21개 → 열두 칸 × 두 줄에 빙글빙글 두 칸, 22개 → 열두 칸 × 두 줄).
 * 그보다 많으면 칸이 너무 좁아서 세 줄로 놓는다 (23개 → 아홉 칸 × 세 줄에 둘 다 두 칸씩, 24개 → 빙글빙글만 두 칸, 25개 → 한 칸씩).
 * 어느 쪽도 안 되면 줄이 꽉 차는 쪽
 */
function landscapeGrid(n: number): LandscapeGrid {
  const all = [4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
  const two = { adventureSpan: 1, threeRows: false } as const;
  for (const cycleSpan of [1, 2] as const) {
    for (const cols of all) if (n + 1 + cycleSpan === cols * 2) return { cols, cycleSpan, ...two };
  }
  if (n > 22) {
    for (const [cycleSpan, adventureSpan] of [[2, 2], [2, 1], [1, 1]] as const) {
      for (const cols of all) {
        if (n + cycleSpan + adventureSpan === cols * 3) return { cols, cycleSpan, adventureSpan, threeRows: true };
      }
    }
  }
  for (const cycleSpan of [1, 2] as const) {
    for (const cols of all) if ((n + 1 + cycleSpan) % cols === 0) return { cols, cycleSpan, ...two };
  }
  return { cols: 4, cycleSpan: 1, ...two };
}
/** 가로 화면 칸 수 (Tailwind 가 읽도록 클래스는 통째로 적는다) */
const LANDSCAPE_COLS = {
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
  8: "grid-cols-8",
  9: "grid-cols-9",
  10: "grid-cols-10",
  11: "grid-cols-11",
  12: "grid-cols-12",
} as const;

/**
 * 태블릿 세로 화면에서 빙글빙글과 모험 떠나기가 마지막 줄의 남는 칸을 나눠 채울 때의 폭
 * (빙글빙글 · 모험 떠나기 차례. Tailwind 가 읽도록 클래스는 통째로 적는다)
 */
const TABLET_MODE_SPANS = {
  2: ["sm:col-span-1", "sm:col-span-1"],
  3: ["sm:col-span-2", "sm:col-span-1"],
  4: ["sm:col-span-2", "sm:col-span-2"],
} as const;
/** 줄을 통째로 둘이 나눠 쓸 때 (네 칸이면 두 칸씩, 다섯 칸이면 세 칸 · 두 칸) */
const TABLET_MODE_HALVES = ["sm:col-span-2", "sm:col-span-2"] as const;
const TABLET_MODE_FIVE = ["sm:col-span-3", "sm:col-span-2"] as const;
/** 여섯 칸을 놀이(묶음) 카드 셋이 두 칸씩, 아래 띠는 빙글빙글과 모험 떠나기가 세 칸씩 */
const TABLET_MODE_SIXTHS = ["sm:col-span-3", "sm:col-span-3"] as const;
/** 빙글빙글은 놀이 카드처럼 한 칸, 모험 떠나기만 두 칸 */
const TABLET_ADVENTURE_TWO = ["", "sm:col-span-2"] as const;

/**
 * 태블릿 세로 화면의 칸 수. 놀이 카드와 빙글빙글 · 모험 떠나기(둘이 합쳐 modeCells 칸. 아래 띠면 0)가 줄을 꽉 채우는 쪽을 고른다
 * (Tailwind 가 읽도록 클래스는 통째로 적는다).
 * 둘이 아래 띠인데 네 칸으로 네 줄이 넘으면(놀이 16개: 네 줄 + 띠 = 다섯 줄) 스티커북이 화면 밖으로 밀리므로,
 * 다섯 칸으로 놓고 마지막 줄의 남는 칸을 둘이 나눠 채운다 (16개: 다섯 칸 × 네 줄, 마지막 줄은 놀이 하나와 빙글빙글 두 칸 · 모험 두 칸).
 * modeCls 는 그때 빙글빙글 · 모험 떠나기에 붙이는 폭, cardCls 는 놀이(묶음) 카드에 붙이는 폭
 */
function portraitTabletCols(
  n: number,
  modeCells: number,
): { cols: 3 | 4 | 5; cls: string; modeCls: readonly [string, string]; cardCls?: string } {
  const cells = n + modeCells;
  const left = ((5 - (n % 5)) % 5) as 0 | 1 | 2 | 3 | 4;
  if (modeCells === 0 && n % 4 === 0 && n / 4 >= 4 && left >= 2) {
    return { cols: 5, cls: "sm:grid-cols-5", modeCls: TABLET_MODE_SPANS[left as 2 | 3 | 4] };
  }
  // 다섯 칸으로 줄이 꽉 차면 다섯 칸 (놀이 20개: 네 칸이면 다섯 줄 + 띠라서 스티커북이 밀린다. 다섯 칸 × 네 줄 + 띠)
  if (modeCells === 0 && left === 0 && n / 4 > 4) return { cols: 5, cls: "sm:grid-cols-5", modeCls: TABLET_MODE_FIVE };
  // 네 칸으로 다섯 줄이 되는데 다섯 칸이면 네 줄로 꽉 차면 다섯 칸 (놀이 17개 + 빙글빙글 두 칸 + 모험 = 다섯 칸 × 네 줄)
  if (modeCells > 0 && cells % 5 === 0 && cells / 4 > 4) return { cols: 5, cls: "sm:grid-cols-5", modeCls: ["", ""] };
  // 네 칸이면 여섯 줄인데, 모험 떠나기도 두 칸을 쓰면 다섯 칸으로 다섯 줄이 꽉 찬다
  // (놀이 21개: 마지막 줄은 놀이 하나 · 빙글빙글 두 칸 · 모험 떠나기 두 칸)
  if (modeCells === 3 && (cells + 1) % 5 === 0 && cells / 4 > 5) {
    return { cols: 5, cls: "sm:grid-cols-5", modeCls: TABLET_MODE_SPANS[4] };
  }
  // (놀이 22개: 마지막 줄은 놀이 둘 · 빙글빙글 한 칸 · 모험 떠나기 두 칸)
  if (modeCells === 2 && (cells + 1) % 5 === 0 && cells / 4 > 5) {
    return { cols: 5, cls: "sm:grid-cols-5", modeCls: TABLET_ADVENTURE_TWO };
  }
  if (cells % 4 === 0) return { cols: 4, cls: "sm:grid-cols-4", modeCls: TABLET_MODE_HALVES };
  // 카드가 세 칸으로 줄을 꽉 채우고 둘이 아래 띠면 (묶음 여섯 개) 띠를 반씩 나눠 쓰게 한 칸을 둘로 쪼갠다
  if (modeCells === 0 && n % 3 === 0) return { cols: 3, cls: "sm:grid-cols-6", modeCls: TABLET_MODE_SIXTHS, cardCls: "sm:col-span-2" };
  if (cells % 5 === 0) return { cols: 5, cls: "sm:grid-cols-5", modeCls: modeCells === 0 ? TABLET_MODE_FIVE : ["", ""] };
  return { cols: 3, cls: "sm:grid-cols-3", modeCls: ["", ""] };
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
  onAdventure,
  adventure,
  onOpenSettings,
  hidden,
  view,
  onGroup,
}: Props) {
  // 부모님이 숨긴 놀이는 빼고 놓는다 (다 숨긴 묶음도 뺀다). 칸 수는 보이는 놀이(묶음) 카드 수로 정한다
  const CARDS = useMemo(() => cardsFor(view, hidden), [view, hidden]);
  const n = CARDS.length - 2;
  const LANDSCAPE = landscapeGrid(n);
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
  const landscape = useLandscape();
  const short = useShort();
  const light = useLowSpec();
  // 저사양 모드에서는 카드마다 따로 스프링을 돌리지 않는다. 누르는 반응은 .pressable이 맡는다.
  // 터치 도중 자동으로 바뀌어도 손가락 아래의 버튼은 교체하지 않는다.
  const [startedLight] = useState(light);
  const Card = startedLight && light ? "button" : motion.button;
  // 폰 세로 화면의 칸 수: 놀이가 열두 개부터는 두 칸이면 일곱 줄이라 빙글빙글이 화면 밖으로 밀려서 세 칸,
  // 열다섯 개부터는 세 칸이면 여섯 줄이라 스티커북이 화면 밖으로 밀려서 네 칸 (15개: 네 칸 × 네 줄, 빙글빙글이 마지막 칸.
  // 16개: 네 칸 × 네 줄 아래에 빙글빙글 띠), 스물세 개부터는 네 칸이면 여섯 줄 + 띠라서 다섯 칸 (23개: 다섯 칸 × 다섯 줄)
  const phoneCols = n >= 23 ? 5 : n >= 15 ? 4 : n >= 12 ? 3 : 2;
  // 세로 화면에서 놀이 카드의 마지막 줄에 남는 칸 수 (0 이면 줄이 꽉 찼다)
  const spare = (phoneCols - (n % phoneCols)) % phoneCols;
  // 세로 화면: 놀이 카드가 줄을 꽉 채우면 빙글빙글과 모험 떠나기는 아래 띠를 반씩 나눠 쓰고(옆으로 눕힌 카드),
  // 두 칸 넘게 남으면 마지막 줄의 남는 칸을 채운다 (모험이 한 칸, 빙글빙글이 나머지).
  // 한 칸만 남으면 빙글빙글이 그 칸을 채우고 모험은 아래 띠가 된다
  const cycleBanner = !landscape && spare === 0;
  const cycleTwo = !landscape && spare >= 3;
  const adventureBanner = !landscape && spare === 1;
  const cycleCells = cycleBanner ? 0 : spare;
  // 빙글빙글 · 모험 떠나기를 옆으로 눕혀 그리는지 (세로 화면의 띠 · 두 칸짜리)
  const cycleRow = cycleBanner || cycleTwo || (landscape && LANDSCAPE.cycleSpan === 2);
  const adventureTwo = landscape && LANDSCAPE.adventureSpan === 2;
  const adventureRow = cycleBanner || adventureBanner || adventureTwo;
  const tablet = portraitTabletCols(n, cycleCells);
  // 폰에서는 한 칸이지만 태블릿 세로에서는 빙글빙글처럼 두 칸에 옆으로 눕히는 모험 떠나기
  const adventureTwoSm = !landscape && !adventureRow && tablet.modeCls[1] === "sm:col-span-2";
  // 폰 세로 화면의 줄 수: 놀이 카드 + 빙글빙글 · 모험 떠나기(아래 띠 또는 마지막 줄의 남는 칸)
  const phoneRows =
    cycleBanner || adventureBanner
      ? Math.ceil(n / phoneCols) + 1
      : Math.ceil((n + cycleCells) / phoneCols);
  // 폰 세로 화면에 세 칸짜리 줄이 다섯 줄이면(빙글빙글이 아래 띠가 아니라 다섯째 줄에 들어감) 조금 더 촘촘하게 놓는다
  const tight = !landscape && phoneCols === 3 && !cycleBanner && phoneRows >= 5;
  // 폰 세로 화면에 네 칸 × 네 줄 아래로 빙글빙글 띠까지 있거나 네 칸 × 다섯 줄이면 (놀이 17개: 마지막 줄은 놀이 하나 · 빙글빙글 두 칸 · 모험)
  // 스티커북이 화면 밖으로 밀리지 않게 틈과 띠를 조금 줄인다
  const packed = !landscape && phoneCols >= 4 && (cycleBanner || phoneRows >= 5);
  // 네 칸 × 다섯 줄이면 (아래에 띠가 하나 더 있어도) 카드와 병아리도 조금 더 낮춘다
  const fiveRows = packed && Math.ceil((n + cycleCells) / phoneCols) >= 5;
  // 네 칸 × 여섯 줄이면 (놀이 21개: 마지막 줄은 놀이 하나 · 빙글빙글 두 칸 · 모험) 다섯 줄 + 띠일 때와 높이가 비슷하게 더 낮춘다
  const sixRows = packed && Math.ceil((n + cycleCells) / phoneCols) >= 6;
  // 다섯 칸 × 다섯 줄 아래에 띠까지 있으면 (놀이 24개는 모험 떠나기 띠, 25개는 빙글빙글과 모험 떠나기가 나눠 쓰는 띠)
  // 스티커북까지 한 화면에 들어오게 카드와 스티커북을 더 낮춘다. 다섯 칸 × 여섯 줄이어도 (놀이 28개) 마찬가지
  const banded = phoneCols === 5 && (adventureBanner || cycleBanner || phoneRows >= 6);
  // 카드가 적은 세로 화면(묶음 카드)의 낮은 폰: 스티커북까지 한 화면에 들어오게 틈과 카드 여백을 줄인다
  const few = !landscape && n < 12;
  // 태블릿 세로 화면에 다섯 칸 × 네 줄이면 스티커북이 화면 밖으로 밀리지 않게 틈 · 카드 여백 · 그림을 조금 줄인다
  const tabletPacked = packed && tablet.cols === 5;
  // 한 줄에 다섯 칸이면 카드가 좁아서 판을 조금 넓힌다 (태블릿 세로는 제목 글씨도 줄인다)
  const fiveCols = landscape ? LANDSCAPE.cols >= 5 : tablet.cols === 5;
  // 가로 화면에 여섯 칸이면 카드가 더 좁아서 판을 더 넓히고 제목 글씨를 줄인다
  const sixCols = landscape && LANDSCAPE.cols >= 6;
  const sevenCols = landscape && LANDSCAPE.cols === 7;
  // 가로 화면에 여덟 칸이면 카드가 아주 좁아서 판을 끝까지 넓히고, 틈과 카드 옆 여백 · 제목 글씨를 더 줄이고 설명은 뺀다
  const eightCols = landscape && LANDSCAPE.cols >= 8;
  // 아홉 칸 · 열 칸이면 좁은 폰 가로에서 틈과 제목 글씨를 조금 더 줄인다 (열 칸이면 글씨를 더 줄인다)
  const nineCols = landscape && LANDSCAPE.cols >= 9;
  const tenCols = landscape && LANDSCAPE.cols >= 10;
  const twelveCols = landscape && LANDSCAPE.cols >= 12;
  // 가로 화면에 세 줄이면 줄이 낮아서 카드 안의 여백과 그림 · 제목 글씨를 줄인다
  const threeRows = landscape && LANDSCAPE.threeRows;
  const gridMax = eightCols
    ? "max-w-[88rem]"
    : sevenCols
      ? "max-w-7xl"
      : sixCols
        ? "max-w-6xl"
        : fiveCols
          ? "max-w-5xl"
          : "max-w-4xl";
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

  /** 마스코트의 인사. 낮은 가로 화면에서는 카드가 한 화면에 다 들어가게 맨 윗줄(별 항아리 왼쪽)로 올라간다 */
  const hello = (
    <div className="flex min-w-0 items-center gap-3 short:gap-2">
      <motion.button
        onPointerDown={tapMascot}
        whileTap={{ scale: 0.85, rotate: -10 }}
        className={`${fiveRows ? "text-[clamp(2.8rem,min(12vw,8.5vh),7rem)] sm:text-[clamp(3.5rem,min(14vw,12vh),7rem)]" : "text-[clamp(3.5rem,min(14vw,12vh),7rem)]"} drop-shadow-lg short:flex short:text-[2.6rem]`}
        aria-label="병아리 친구"
      >
        <Chick mood={mood} />
      </motion.button>
      <SpeechBubble
        tail="left"
        className="max-w-[min(70vw,28rem)] break-keep text-xl max-[379px]:text-lg small-phone:px-2.5! small-phone:py-1! sm:text-2xl short:min-w-0 short:px-3! short:py-0.5! short:text-base short:leading-tight"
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
          className={`${light ? "" : "bob"} hidden min-[420px]:block`}
        >
          <StickerFace
            index={buddy.index}
            shiny={buddy.shiny}
            className="text-[clamp(2.6rem,min(10vw,9vh),4.5rem)] drop-shadow-lg short:text-[2.2rem]"
          />
        </motion.button>
      ) : null}
    </div>
  );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background />

      <div className="relative z-10 flex items-center justify-between px-4 pt-4 small-phone:px-2.5 small-phone:pt-2 small-phone:[&>#star-jar]:h-12 short:gap-3 short:pt-1 short:[&>#star-jar]:h-12 sm:px-6">
        <div className="shrink-0 text-2xl text-slate-500 max-[350px]:text-xl sm:text-3xl short:hidden min-[800px]:short:block min-[800px]:short:text-xl">
          <Glyph emoji="🎈" /> 숫자 놀이터
        </div>
        {short ? hello : null}
        <StarJar meter={stars} />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center justify-center-safe gap-3 overflow-y-auto px-4 py-3 no-scrollbar small-phone:gap-2 small-phone:px-2.5 small-phone:pt-1.5 small-phone:pb-2.5 short:gap-2 short:py-1 sm:gap-5 short:sm:gap-2">
        {short ? null : hello}

        {todayStars > 0 ? (
          <div className="-mt-1 rounded-full bg-white/80 px-4 py-0.5 text-lg text-amber-600 shadow short:hidden">
            오늘 모은 별 <Glyph emoji="⭐" /> {todayStars}
          </div>
        ) : null}

        {/*
          게임 카드. 폰 세로는 두 칸(놀이가 열두 개부터는 세 칸, 열다섯 개부터는 네 칸, 스물세 개부터는 다섯 칸), 태블릿 세로는 네 칸 · 다섯 칸(또는 세 칸),
          가로 화면은 네 칸에서 열두 칸씩 두 줄(스물세 개부터는 세 줄).
          세로 화면에서 놀이 카드가 줄을 꽉 채우면 빙글빙글을 아래에 가로로 길게, 아니면 마지막 빈칸을 채운다
        */}
        <div
          className={`grid w-full ${gridMax} ${
            landscape
              ? `${LANDSCAPE_COLS[LANDSCAPE.cols]} ${tenCols ? "gap-1.5 sm:gap-2 short:gap-1" : nineCols ? "gap-2 sm:gap-2.5 short:gap-1" : eightCols ? "gap-2 sm:gap-3 short:gap-1.5" : "gap-3 sm:gap-4 short:gap-2"}`
              : // 태블릿 세로: 줄이 꽉 차는 칸 수 (네 칸 · 다섯 칸, 안 되면 세 칸)
                `${
                  phoneCols === 5
                    ? "grid-cols-5 gap-1.5 small-phone:gap-1.25"
                  : phoneCols === 4
                    ? `grid-cols-4 ${packed ? "gap-1.5" : "gap-2"}`
                    : phoneCols === 3
                      ? `grid-cols-3 ${tight ? "gap-2" : "gap-2.5"}`
                      : "grid-cols-2 gap-3 small-phone:gap-2"
                } ${tabletPacked ? "sm:gap-3" : "sm:gap-4"} ${tablet.cls}`
          }`}
        >
          {CARDS.map((g, i) => {
            const wide = g.id === "cycle" ? cycleRow : g.id === "adventure" && adventureRow;
            // 아래 띠를 빙글빙글과 모험 떠나기가 반씩 나눠 쓴다 (폰에서는 좁아서 설명을 뺀다)
            const half = wide && cycleBanner;
            const span = half
              ? `${phoneCols === 5 && g.id === "cycle" ? "col-span-3" : phoneCols >= 4 ? "col-span-2" : phoneCols === 3 && g.id === "cycle" ? "col-span-2" : "col-span-1"} ${tablet.modeCls[g.id === "cycle" ? 0 : 1]}`
              : g.id === "adventure"
                ? adventureTwo
                  ? "col-span-2"
                  : "col-span-full"
                : !landscape && spare >= 3
                  ? spare === 3
                    ? "col-span-2"
                    : "col-span-3"
                  : "col-span-2";
            return (
              <Card
                key={g.id}
                {...(light ? {} : {
                  initial: { opacity: 0, y: 30, scale: 0.8 },
                  animate: { opacity: 1, y: 0, scale: 1 },
                  transition: { delay: 0.08 * i, type: "spring" as const, stiffness: 260, damping: 18 },
                  whileTap: { scale: wide ? 0.97 : 0.93 },
                })}
                onClick={() =>
                  g.id === "cycle"
                    ? onCycle()
                    : g.id === "adventure"
                      ? onAdventure()
                      : g.group
                        ? onGroup(g.group)
                        : g.game
                          ? onSelect(g.game)
                          : undefined
                }
                className={`pressable flex items-center justify-center ${phoneCols === 5 && !landscape ? "rounded-3xl sm:rounded-[2rem]" : "rounded-[2rem]"} border-4 border-white text-white short:rounded-2xl ${threeRows ? "short:p-0.5" : "short:p-1.5"} ${
                  wide
                    ? `${span} flex-row ${half ? "gap-2 px-2" : "gap-3 px-3"} ${packed ? "py-1 sm:py-2" : few ? "py-2 small-phone:py-1" : "py-2"} sm:gap-4 sm:px-3 short:gap-2 short:py-1`
                    : // 폰 세로 화면은 카드가 다섯 줄이라 조금 촘촘하게 (모두 여섯 줄이면 더 낮게, 세 칸이면 좁으니 조금 낮게,
                      // 세 칸에 빙글빙글까지 다섯 줄이면 한 화면에 들어오게 더 낮게)
                      `${
                        phoneCols === 5
                          ? // 다섯 칸 × 다섯 줄: 칸이 좁은 만큼 조금 길쭉하게 (가로 화면의 세 줄은 화면 높이에 맞춰서)
                            `${landscape ? "min-h-[clamp(72px,13.5vh,220px)]" : banded ? "min-h-[clamp(66px,min(26vw,9.6vh),220px)] sm:min-h-[min(17vw,8.8vh)]" : "min-h-[clamp(68px,min(26vw,10.6vh),220px)] sm:min-h-[min(17vw,10.2vh)]"} px-0`
                          : phoneCols === 4
                          ? // 네 칸이면 카드가 좁아서 옆 여백을 줄이고, 네 줄이 한 화면에 들어오게 조금 낮게
                            // (태블릿 세로에서도 네 줄이 들어오게 그 폭에서는 더 낮게. 아래에 빙글빙글 띠가 더 있으면 큰 폰에서도 조금 낮게)
                            `${sixRows ? "min-h-[clamp(70px,min(20vw,9.6vh),220px)]" : fiveRows ? "min-h-[clamp(72px,min(21vw,10.5vh),220px)]" : packed ? "min-h-[clamp(80px,min(23vw,13vh),220px)]" : "min-h-[clamp(80px,min(23vw,15vh),220px)]"} px-0.5 ${landscape ? "" : tabletPacked ? (sixRows ? "sm:min-h-[min(17vw,10.4vh)]" : "sm:min-h-[min(18vw,12vh)]") : "sm:min-h-[min(20vw,12.5vh)]"}`
                          : tight
                          ? "min-h-[clamp(78px,min(23vw,17vh),220px)] px-1"
                          : phoneCols === 3
                          ? "min-h-[clamp(84px,min(25vw,19vh),220px)] px-1"
                          : phoneRows >= 6
                            ? "min-h-[clamp(88px,min(25vw,24vh),220px)] px-2"
                            : n < 12
                              ? // 묶음 카드처럼 카드가 적으면 넓은 화면에서 너무 키우지 않는다 (스티커북까지 한 화면에)
                                landscape
                                ? "min-h-[clamp(84px,19vh,200px)] px-2"
                                : "min-h-[clamp(84px,min(28vw,14.2vh),200px)] px-2 sm:min-h-[clamp(96px,min(28vw,21vh),200px)]"
                              : "min-h-[clamp(96px,min(28vw,24vh),220px)] px-2"
                      } flex-col ${tight ? "gap-0.5 py-1.5" : sixRows ? "gap-0 py-0.5 sm:gap-1 sm:py-1" : banded ? "gap-0.5 py-1 sm:gap-1" : fiveRows ? "gap-0.5 py-1 sm:gap-1 sm:py-2" : few ? "gap-1 py-2 small-phone:gap-0.5 small-phone:py-1" : "gap-1 py-2"} ${tabletPacked ? (banded || sixRows ? "sm:px-2" : "sm:p-2") : threeRows ? "sm:py-1.5" : "sm:p-3"} ${
                        g.id === "adventure" && adventureTwoSm ? "sm:col-span-2 sm:flex-row sm:gap-4" : landscape ? "" : (tablet.cardCls ?? "")
                      } short:min-h-0 short:gap-0 ${
                        nineCols ? "sm:px-1 short:px-0" : eightCols ? "sm:px-1 short:px-0.5" : ""
                      }`
                }`}
                style={{ background: g.bg, boxShadow: `0 8px 0 0 ${g.shadow}55` }}
              >
                {(() => {
                  const art = `${light ? "" : "drop-shadow"} ${
                    wide
                      ? `${g.id === "cycle" ? "spin-slow" : "wiggle"} ${packed ? "text-[2rem] sm:text-[clamp(2.2rem,min(9vw,7vh),4rem)]" : "text-[clamp(2.2rem,min(9vw,7vh),4rem)]"} short:text-[1.8rem]`
                      : // 세 칸(태블릿 세로는 네 칸 세 줄 + 빙글빙글 띠)이면 그림을 조금 작게
                        `wiggle ${
                          phoneCols >= 4 && !landscape
                            ? `${sixRows ? "text-[clamp(1.85rem,min(8.2vw,4.7vh),5rem)]" : fiveRows ? "text-[clamp(1.9rem,min(8.6vw,5.4vh),5rem)]" : "text-[clamp(2.2rem,min(10vw,7vh),5rem)]"} ${banded ? "sm:text-[min(7vw,4.4vh)]" : tabletPacked ? "sm:text-[min(7.5vw,5vh)]" : "sm:text-[min(8.5vw,5.6vh)]"}`
                            : tight
                            ? "text-[clamp(2.2rem,min(10vw,6.6vh),5rem)]"
                            : phoneCols === 3 && !landscape
                            ? "text-[clamp(2.5rem,min(11vw,7.5vh),5rem)]"
                            : threeRows
                            ? "text-[clamp(2.5rem,min(8vw,6.5vh),5.5rem)]"
                            : "text-[clamp(2.5rem,min(11vw,9vh),5.5rem)]"
                        } ${threeRows ? "short:text-[1.65rem]" : "short:text-[2rem]"}`
                  }`;
                  const delay = light ? undefined : g.iconStyle;
                  // 묶음 카드: 안에 든 놀이 그림을 살짝 겹쳐 나란히 (가운데 그림을 조금 크게)
                  return g.icons ? (
                    <span className={`${art} flex h-[1.15em] items-end justify-center -space-x-[0.12em] leading-none`} style={delay}>
                      {g.icons.map((e, k) => (
                        <Glyph
                          key={k}
                          emoji={e}
                          className={
                            g.icons!.length === 1
                              ? ""
                              : g.icons!.length === 2
                                ? "text-[0.8em]"
                                : k === 1
                                  ? "relative z-10 text-[0.8em]"
                                  : "text-[0.66em]"
                          }
                        />
                      ))}
                    </span>
                  ) : (
                    <Glyph emoji={g.emoji} className={art} style={delay} />
                  );
                })()}
                <span className={wide ? "flex flex-col items-start" : g.id === "adventure" && adventureTwoSm ? "contents sm:flex sm:flex-col sm:items-start" : "contents"}>
                  <span
                    className={`break-keep text-center text-balance leading-tight ${
                      phoneCols === 5
                        ? // 다섯 칸이면 "엘리베이터" 가 카드 안에 들어가게 화면 폭에 맞춰 줄인다
                          "text-[clamp(0.625rem,3.05vw,0.9375rem)] leading-[1.15]!"
                        : phoneCols === 4
                        ? "text-sm min-[400px]:text-base"
                        : phoneCols === 3
                          ? "text-base min-[400px]:text-lg"
                          : "text-lg min-[400px]:text-2xl"
                    } ${
                      twelveCols
                        ? // 열두 칸이면 가장 좁은 폰 가로(667px)에서도 "엘리베이터" 가 들어가게 한 번 더 줄인다
                          "short:text-[clamp(0.5625rem,1.36vw,0.8125rem)] short:leading-tight short:sm:text-[clamp(0.5625rem,1.36vw,0.8125rem)]"
                        : tenCols
                        ? // 열 칸이면 "엘리베이터" 가 카드 안에 들어가게 더 줄인다
                          "short:text-[clamp(0.625rem,1.42vw,0.8125rem)] short:leading-tight short:sm:text-[clamp(0.625rem,1.42vw,0.8125rem)]"
                        : threeRows
                        ? // 세 줄이면 두 줄짜리 제목도 낮은 카드에 들어가게
                          "short:text-[clamp(0.625rem,1.45vw,0.875rem)] short:sm:text-[clamp(0.625rem,1.45vw,0.875rem)]"
                        : nineCols
                        ? // 아홉 칸이면 카드가 더 좁아서 조금 더 줄인다
                          "short:text-[clamp(0.6875rem,1.6vw,0.875rem)] short:leading-tight short:sm:text-[clamp(0.6875rem,1.6vw,0.875rem)]"
                        : eightCols
                        ? // 좁은 폰 가로(667px)에서도 "엘리베이터"가 한 줄에 들어가게 화면 폭에 맞춰 줄인다
                          "short:text-[clamp(0.75rem,1.75vw,0.875rem)] short:leading-tight short:sm:text-[clamp(0.75rem,1.75vw,0.875rem)]"
                        : sixCols
                          ? "short:text-sm short:leading-tight short:sm:text-sm"
                          : "short:text-lg"
                    } ${
                      landscape
                        ? threeRows
                          ? "sm:text-[clamp(0.875rem,1.3vw,1.25rem)]"
                          : nineCols
                          ? "sm:text-base xl:text-xl"
                          : eightCols
                          ? "sm:text-lg xl:text-xl"
                          : sixCols
                            ? "sm:text-xl"
                            : "sm:text-2xl"
                        : fiveCols
                          ? "sm:text-xl"
                          : phoneCols >= 3
                            ? "sm:text-2xl"
                            : "sm:text-3xl"
                    }`}
                    style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}
                  >
                    {g.title}
                  </span>
                  <span
                    className={`break-keep text-sm opacity-90 short:hidden ${landscape ? "" : "sm:text-base"} ${
                      // 좁은 폰 · 여덟 칸 · 세로 네 칸 네 줄(태블릿 세로)에서는 설명을 빼서 한 화면에 들어가게
                      half || (sixRows && (wide || (g.id === "adventure" && adventureTwoSm)))
                        ? "hidden text-left sm:block"
                        : wide
                          ? "text-left"
                          : eightCols || (phoneCols >= 4 && !landscape)
                            ? "hidden"
                            : "hidden sm:block"
                    }`}
                  >
                    {g.sub}
                  </span>
                  {/* 오늘 하다 만 모험: 끝낸 정류장만큼 점이 찬다 (누르면 이어서 간다) */}
                  {g.id === "adventure" && adventure ? (
                    <span className="mt-0.5 flex items-center gap-1" aria-label={`정류장 ${adventure.stops}곳 가운데 ${adventure.done}곳을 지났어요`}>
                      {Array.from({ length: adventure.stops }).map((_, k) => (
                        <span
                          key={k}
                          className={`h-2 w-2 rounded-full border border-white ${k < adventure.done ? "bg-yellow-300" : "bg-white/30"}`}
                        />
                      ))}
                    </span>
                  ) : null}
                </span>
              </Card>
            );
          })}
        </div>

        {/* 스티커북 */}
        <motion.button
          initial={light ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelect("stickers")}
          className={`pressable flex w-full ${gridMax} items-center justify-between rounded-[2rem] border-4 border-white bg-gradient-to-r from-violet-300 to-fuchsia-300 px-5 ${banded ? "py-1 sm:py-3" : "py-3"} text-white shadow-[0_8px_0_0_rgba(109,40,217,0.35)] short:rounded-2xl short:py-1 short:pr-3`}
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
      <div className="relative z-10 flex items-center justify-end px-4 pb-3 small-phone:pb-1.5 short:pb-1 sm:px-6">
        <ParentPress label="부모님 설정" onOpen={onOpenSettings} />
      </div>
    </div>
  );
}
