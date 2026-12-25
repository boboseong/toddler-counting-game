import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { useLowSpec } from "../lib/lowSpec";
import { playDing, playEggTap, playPop, speak } from "../lib/audio";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAPS,
  ALBUMS,
  NUM_COLORS,
  STICKERS,
  adventureBaby,
  albumOf,
  type AdventureBaby,
  type AdventureMapId,
} from "../lib/data";
import { hatchedList, type HatchedBabies } from "../lib/adventure";
import { sceneKey, type SceneFriend, type SceneSpot, type StarMeter } from "../hooks/useProgress";
import { adventureBabyVoice, P } from "../lib/phrases";
import { said } from "../lib/voices";
import { useTimers } from "../hooks/useTimers";
import { GameFrame, StarGauge, TopBar } from "../components/ui";
import { StickerFace } from "../components/buddy";
import { Glyph } from "../art/Glyph";
import { AdventureEgg } from "../art/egg";
import type { Mood } from "../art/types";

interface Props {
  stars: StarMeter;
  unlocked: number[];
  shiny: number;
  /** 모험에서 알에서 나온 아기 친구 (지도마다, 만난 차례대로) */
  babies: HatchedBabies;
  scene: SceneSpot[];
  onPlace: (friend: SceneFriend) => boolean;
  onBuddy: (i: number) => void;
  onHome: () => void;
}

/** 아래 칸: 스티커북(ALBUMS 의 번호) 또는 모험에서 만난 아기 친구들 */
type Tab = number | "babies";

/** 모험 친구 칸에 지도 차례로 늘어놓는 아기 친구 21 */
const ALL_BABIES = ADVENTURE_MAPS.flatMap((m) => ADVENTURE_BABIES[m.id].map((b) => ({ ...b, map: m.id })));

/** 모험 친구 칸의 바탕: 지도마다 빛깔을 달리해서 어느 지도에서 만났는지 보이게 */
const BABY_CARD: Record<AdventureMapId, string> = {
  meadow: "from-white to-lime-200",
  sea: "from-white to-sky-200",
  space: "from-white to-violet-200",
};

/** 아기 친구의 인사 ("안녕! 나는 아기 오리야!", 이미 녹음된 목소리) */
function helloBaby(b: AdventureBaby) {
  speak(said(adventureBabyVoice(b), P.adventureHello(b.name)), { pitch: b.giant ? 0.95 : 1.35 });
}

export default function StickerBook({ stars, unlocked, shiny, babies, scene, onPlace, onBuddy, onHome }: Props) {
  const light = useLowSpec();
  const { after, clearAll } = useTimers();
  const [bounce, setBounce] = useState<string | null>(null);
  const [wobble, setWobble] = useState<{ id: string; n: number } | null>(null);
  const [counting, setCounting] = useState(-1);
  const countingRef = useRef(false);
  const met = hatchedList(babies);
  // 지금 모으는 중인 스티커북까지만 보여 준다. 모험 친구 칸은 아기 친구를 한 번이라도 만나면 생긴다
  const lastAlbum = albumOf(Math.min(unlocked.length, STICKERS.length - 1));
  const [tab, setTab] = useState<Tab>(() =>
    unlocked.length > 0 ? albumOf(unlocked[unlocked.length - 1]) : met.length > 0 ? "babies" : 0,
  );
  const isShiny = (i: number) => i < shiny;
  const latestBaby = met.length > 0 ? adventureBaby(met[met.length - 1]) : null;

  const hop = (key: string) => {
    setBounce(key);
    after(700, () => setBounce((b) => (b === key ? null : b)));
  };

  const tapSticker = (i: number) => {
    if (!unlocked.includes(i)) {
      speak(P.moreStars);
      return;
    }
    if (countingRef.current) return;
    playDing();
    hop(sceneKey({ i }));
    onBuddy(i);
    const placed = onPlace({ i });
    speak(placed ? P.stickerHop(STICKERS[i].name) : P.stickerName(STICKERS[i].name), { pitch: 1.3 });
  };

  /** 모험 친구 칸의 아기 친구: 놀이터로 폴짝 올라가며 인사한다 */
  const tapBaby = (b: AdventureBaby) => {
    if (countingRef.current) return;
    playDing();
    hop(sceneKey({ baby: b.id }));
    onPlace({ baby: b.id });
    helloBaby(b);
  };

  /** 아직 못 만난 친구의 알: 톡 두드리면 흔들흔들 (누가 들었는지는 모험에서 알이 깨질 때까지 비밀) */
  const tapEgg = (id: string) => {
    playEggTap(1);
    setWobble((w) => ({ id, n: (w?.n ?? 0) + 1 }));
  };

  const tapInScene = (s: SceneSpot) => {
    if (countingRef.current) return;
    playPop(2);
    hop(sceneKey(s));
    if ("baby" in s) {
      const b = adventureBaby(s.baby);
      if (b) helloBaby(b);
    } else {
      speak(P.stickerName(STICKERS[s.i].name), { pitch: 1.3 });
    }
  };

  /** 놀이터에 선 친구의 그림과 이름 */
  const sceneFace = (s: SceneSpot, mood: Mood) => {
    const size = "text-[clamp(2.2rem,min(9vw,8vh),3.8rem)] drop-shadow";
    if ("baby" in s) {
      const b = adventureBaby(s.baby);
      if (!b) return null;
      // 거인 친구는 놀이터에서 1.3배 크게 선다
      const giant = "text-[clamp(2.86rem,min(11.7vw,10.4vh),4.94rem)] drop-shadow";
      return <Glyph emoji={b.emoji} mood={mood} className={b.giant ? giant : size} />;
    }
    return <StickerFace index={s.i} shiny={isShiny(s.i)} mood={mood} className={size} />;
  };
  const sceneName = (s: SceneSpot) => ("baby" in s ? (adventureBaby(s.baby)?.name ?? "") : STICKERS[s.i].name);

  /** 장면에 있는 친구를 하나씩 짚으며 같이 센다 */
  const countScene = () => {
    if (countingRef.current || scene.length === 0) return;
    countingRef.current = true;
    clearAll();
    const step = 750;
    speak(P.countScene);
    scene.forEach((_, k) => {
      after(1100 + k * step, () => {
        setCounting(k);
        playPop(k + 1);
        speak(P.count(k + 1), { rate: 0.85, pitch: 1.2 });
      });
    });
    after(1100 + scene.length * step + 200, () => {
      speak(P.friendsTotal(scene.length), { pitch: 1.25 });
    });
    after(1100 + scene.length * step + 2400, () => {
      setCounting(-1);
      countingRef.current = false;
    });
  };

  const a = typeof tab === "number" ? ALBUMS[tab] : null;
  const inScene = (f: SceneFriend) => {
    const key = sceneKey(f);
    return scene.some((x) => sceneKey(x) === key);
  };

  return (
    <GameFrame scene="town" buddy={false}>
      <TopBar onHome={onHome} stars={stars} title="내 스티커" emoji="📒" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-3 px-4 pb-4 pt-2 short:gap-1.5 short:pb-2 short:pt-1">
        {/* 꾸미기 장면: 스티커를 누르면 여기로 폴짝 */}
        <div className="relative h-[clamp(130px,30vh,260px)] w-full max-w-3xl shrink-0 overflow-hidden rounded-[2rem] border-4 border-white shadow-xl short:h-[34vh] short:rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-100 to-sky-50" />
          <div className="absolute bottom-0 left-0 right-0 h-[48%] rounded-t-[40%] bg-gradient-to-t from-lime-300 to-lime-200" />
          <Glyph emoji="☀️" className="absolute right-3 top-2 text-3xl" />
          <Glyph emoji="☁️" className="absolute left-4 top-3 text-2xl opacity-80" />

          {scene.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-xl text-slate-500 sm:text-2xl">
              아래 친구를 누르면 여기로 폴짝! <Glyph emoji="🐾" />
            </div>
          ) : null}

          <AnimatePresence>
            {scene.map((s, k) => {
              const key = sceneKey(s);
              const active = counting === k;
              const counted = counting >= k;
              return (
                <motion.button
                  key={key}
                  initial={{ scale: 0, y: 60 }}
                  animate={
                    active || bounce === key
                      ? { scale: [1, 1.35, 1], y: [0, -24, 0] }
                      : { scale: 1, y: 0 }
                  }
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 14 }}
                  onPointerDown={() => tapInScene(s)}
                  aria-label={sceneName(s)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                >
                  {sceneFace(s, active || bounce === key ? "cheer" : counting >= 0 && counted ? "happy" : "idle")}
                  {counting >= 0 && counted ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-base text-white shadow"
                      style={{ background: NUM_COLORS[k % NUM_COLORS.length] }}
                    >
                      {k + 1}
                    </motion.span>
                  ) : null}
                </motion.button>
              );
            })}
          </AnimatePresence>

          {scene.length > 0 ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={countScene}
              className="pressable absolute bottom-2 right-2 flex items-center gap-1 rounded-full border-4 border-white bg-amber-400 px-4 py-1.5 text-xl text-white shadow-[0_5px_0_0_rgba(0,0,0,0.12)] short:py-0.5 short:text-base"
            >
              <Glyph emoji="🔢" /> 같이 세기
            </motion.button>
          ) : null}
        </div>

        {/* 다음 스티커까지 */}
        <div className="flex w-full max-w-3xl flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-2 rounded-full border-4 border-white bg-white/90 px-4 py-1 shadow short:py-0">
            <span className="text-lg text-slate-600 sm:text-xl">
              {stars.done ? "모두 모았어요!" : stars.shiny ? "반짝이까지" : "다음 친구까지"}
            </span>
            <StarGauge meter={stars} big className="w-[clamp(9rem,40vw,16rem)]" />
          </div>
          {/* 스티커북 고르기 (두 번째 스티커북부터) · 모험 친구 (아기 친구를 만난 뒤부터) */}
          {lastAlbum > 0 || latestBaby ? (
            <div className="flex items-center justify-center gap-2">
              {ALBUMS.slice(0, lastAlbum + 1).map((al, k) => (
                <button
                  key={al.title}
                  onClick={() => setTab(k)}
                  aria-label={al.title}
                  className={`flex items-center gap-1 rounded-full border-4 px-3 py-1 text-lg shadow short:py-0 ${
                    tab === k
                      ? "border-white bg-violet-400 text-white"
                      : "border-white bg-white/80 text-slate-500"
                  }`}
                >
                  <Glyph emoji={al.emoji} className="text-2xl" />
                  <span className="hidden sm:inline">{al.title}</span>
                </button>
              ))}
              {latestBaby ? (
                <button
                  onClick={() => setTab("babies")}
                  aria-label="모험 친구"
                  className={`flex items-center gap-1 rounded-full border-4 px-3 py-1 text-lg shadow short:py-0 ${
                    tab === "babies"
                      ? "border-white bg-emerald-400 text-white"
                      : "border-white bg-white/80 text-slate-500"
                  }`}
                >
                  <Glyph emoji={latestBaby.emoji} className="text-2xl" />
                  <span className="hidden sm:inline">모험 친구</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* 스티커 그리드 */}
        <div className="min-h-0 w-full max-w-3xl flex-1 overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-4 gap-3 pb-2 sm:grid-cols-6 sm:gap-4 short:grid-cols-8 short:gap-2">
            {a ? STICKERS.slice(a.start, a.end).map((s, k) => {
              const i = a.start + k;
              const has = unlocked.includes(i);
              const placed = inScene({ i });
              const key = sceneKey({ i });
              return (
                <motion.button
                  key={i}
                  initial={light ? false : { opacity: 0, scale: 0.6 }}
                  animate={
                    bounce === key
                      ? { opacity: 1, scale: [1, 1.3, 0.95, 1.1, 1], rotate: [0, -12, 12, 0] }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{ delay: light || bounce === key ? 0 : k * 0.03, duration: 0.6 }}
                  whileTap={{ scale: 0.9 }}
                  onPointerDown={() => tapSticker(i)}
                  aria-label={has ? s.name : "잠긴 스티커"}
                  className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl border-4 shadow-[0_6px_0_0_rgba(0,0,0,0.1)] short:gap-0 short:rounded-2xl ${
                    has
                      ? isShiny(i)
                        ? "border-amber-300 bg-gradient-to-br from-yellow-50 to-amber-200"
                        : "border-white bg-gradient-to-br from-white to-yellow-100"
                      : "border-dashed border-slate-300 bg-white/50"
                  }`}
                >
                  {has ? (
                    <StickerFace
                      index={i}
                      shiny={isShiny(i)}
                      className="text-[clamp(2.2rem,min(9vw,9vh),4.2rem)] short:text-3xl"
                    />
                  ) : (
                    <Glyph emoji="❔" className="text-[clamp(2.2rem,min(9vw,9vh),4.2rem)] opacity-30 short:text-3xl" />
                  )}
                  <span
                    className={`text-sm sm:text-base short:hidden ${has ? "text-slate-600" : "text-slate-400"}`}
                  >
                    {has ? s.name : "?"}
                  </span>
                  {placed ? (
                    <Glyph emoji="🏡" className="absolute -right-1 -top-1 text-lg" />
                  ) : null}
                </motion.button>
              );
            }) : ALL_BABIES.map((b, k) => {
              const has = met.includes(b.id);
              const key = sceneKey({ baby: b.id });
              const placed = has && inScene({ baby: b.id });
              return has ? (
                <motion.button
                  key={b.id}
                  initial={light ? false : { opacity: 0, scale: 0.6 }}
                  animate={
                    bounce === key
                      ? { opacity: 1, scale: [1, 1.3, 0.95, 1.1, 1], rotate: [0, -12, 12, 0] }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{ delay: light || bounce === key ? 0 : k * 0.03, duration: 0.6 }}
                  whileTap={{ scale: 0.9 }}
                  onPointerDown={() => tapBaby(b)}
                  aria-label={b.name}
                  className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl border-4 border-white bg-gradient-to-br shadow-[0_6px_0_0_rgba(0,0,0,0.1)] short:gap-0 short:rounded-2xl ${BABY_CARD[b.map]}`}
                >
                  <Glyph
                    emoji={b.emoji}
                    mood={bounce === key ? "cheer" : "idle"}
                    className="text-[clamp(2.2rem,min(9vw,9vh),4.2rem)] short:text-3xl"
                  />
                  <span className="text-sm text-slate-600 sm:text-base short:hidden">{b.name}</span>
                  {placed ? <Glyph emoji="🏡" className="absolute -right-1 -top-1 text-lg" /> : null}
                </motion.button>
              ) : (
                <motion.button
                  key={b.id}
                  initial={light ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: light ? 0 : k * 0.03, duration: 0.4 }}
                  onPointerDown={() => tapEgg(b.id)}
                  aria-label="아직 못 만난 친구"
                  className="relative flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl border-4 border-dashed border-slate-300 bg-white/50 shadow-[0_6px_0_0_rgba(0,0,0,0.1)] short:gap-0 short:rounded-2xl"
                >
                  <motion.span
                    key={wobble?.id === b.id ? wobble.n : 0}
                    className="glyph text-[clamp(2.2rem,min(9vw,9vh),4.2rem)] opacity-60 short:text-3xl"
                    animate={wobble?.id === b.id ? { rotate: [0, -14, 12, -8, 5, 0] } : { rotate: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <AdventureEgg map={b.map} />
                  </motion.span>
                  <span className="text-sm text-slate-400 sm:text-base short:hidden">?</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </GameFrame>
  );
}
