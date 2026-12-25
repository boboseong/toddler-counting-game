import { AnimatePresence, motion } from "framer-motion";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAPS,
  ADVENTURE_RULES,
  cycleOrder,
  CYCLE_PACES,
  CYCLE_PACE_IDS,
  CYCLE_RULES,
  FLOW_RULES,
  FOLLOW_TOPS,
  GAME_IDS,
  GAME_GROUPS,
  GAME_META,
  ALBUMS,
  GAME_NAMES,
  HINT_WAIT_MS,
  LEVEL_RULES,
  MAX_LEVELS,
  SCENE_MAX,
  SESSION_LIMITS,
  STICKERS,
  STICKER_PACE,
  albumOf,
  clampFollowLevel,
  followStepFrom,
  isFollowGame,
  problemMax,
  TAP_GAP_OPTIONS,
  levelLabel,
  randomInt,
  shuffle,
  starsForUnlock,
  type CyclePace,
  type GameId,
  type GroupTap,
  type HomeView,
  PORORO_CHANCES,
} from "../lib/data";
import { afterSpeech, playDing, playSoft, speak } from "../lib/audio";
import { P } from "../lib/phrases";
import { APP_VERSION, VERSIONS } from "../lib/versions";
import { adventureRestRounds, adventureRounds } from "../lib/adventure";
import type { Progress, Unlock } from "../hooks/useProgress";
import { StatsPanel } from "./StatsPanel";
import { useBack } from "../lib/backButton";
import { AccountPanel } from "./AccountPanel";
import { FeedbackButton, FeedbackPanel, PRIVACY_URL } from "./FeedbackPanel";
import { pulseSentDays, setPulseOn, usePulseOn } from "../lib/pulse";
import { getMeta } from "../sync/state";
import { StickerFace } from "./buddy";
import { Glyph } from "../art/Glyph";
import { Chick } from "../art/Chick";
import { useAutoAdvance } from "../hooks/useAutoAdvance";
import { fx } from "../fx/bus";
import { setQualityMode, useLowSpec, useQualityMode } from "../lib/lowSpec";

/** 선물 상자는 적어도 이만큼 보여 준 뒤(그리고 "선물이 왔어요!" 가 끝난 뒤) 누를 수 있다 */
const GIFT_MIN_MS = 800;
/** 새 친구는 적어도 이만큼 보여 준 뒤(그리고 이름을 다 말한 뒤) 확인 버튼이 나온다 */
const REVEAL_MIN_MS = 1500;
/** 말이 끝나지 않아도 이만큼 지나면 버튼을 보여 준다 (소리가 멈춰 버린 기기에서 갇히지 않게) */
const BUTTON_WAIT_MAX_MS = 8000;

/** step 이 바뀐 뒤 적어도 minMs 가 지나고 모든 말이 끝나면 true. 버튼은 이때부터 누를 수 있다 */
function useReadyAfterSpeech(step: string | null, minMs: number): boolean {
  const [readyFor, setReadyFor] = useState<string | null>(null);
  useEffect(() => {
    if (step === null) return;
    const timers: number[] = [];
    afterSpeech(minMs, BUTTON_WAIT_MAX_MS, () => setReadyFor(step), (id) => timers.push(id));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [step, minMs]);
  return step !== null && readyFor === step;
}

/* ---------- 새 스티커 획득 ----------
 * 한 단계씩 끝나고 나서 다음으로:
 *   ① 선물 상자 + "선물이 왔어요! 눌러 봐!" → 말이 끝나면 상자를 누를 수 있다
 *   ② 상자를 누르면 새 친구 + "와! 새 친구가 왔어요! ○○!" → 말이 끝나면 [확인] 버튼
 *   ③ [확인] 을 누르면 onClose (다음 라운드 / 다음 놀이)
 * 버튼이 아닌 곳을 눌러도 넘어가지 않는다. 버튼이 나온 뒤 한참(AUTO_ADVANCE_MS) 안 누르면 저절로 넘어간다.
 */
export function StickerReveal({
  unlock,
  onOpen,
  onClose,
}: {
  unlock: Unlock | null;
  /** 선물 상자를 연 순간 (축하 연출) */
  onOpen: () => void;
  onClose: () => void;
}) {
  const index = unlock?.index ?? null;
  const shiny = unlock?.shiny ?? false;
  // 새 스티커북의 첫 장이면 "새 스티커북" 이라고 알려 준다
  const newAlbum = index !== null && !shiny && index > 0 && ALBUMS.some((a) => a.start === index);
  const album = index !== null ? ALBUMS[albumOf(index)] : null;
  const title = shiny ? "반짝반짝 스티커!" : newAlbum ? "새 스티커북이 열렸어요!" : "새 친구가 왔어요!";

  // 선물 상자를 연 스티커. 새 스티커가 오면 다시 선물 상자부터
  const [openedFor, setOpenedFor] = useState<Unlock | null>(null);
  const opened = unlock !== null && openedFor === unlock;
  const step = index === null ? null : opened ? `open-${index}` : `gift-${index}`;
  const giftReady = useReadyAfterSpeech(index !== null && !opened ? step : null, GIFT_MIN_MS);
  const closeReady = useReadyAfterSpeech(index !== null && opened ? step : null, REVEAL_MIN_MS);

  // ① 선물 상자
  useEffect(() => {
    if (index === null || opened) return;
    speak(P.gift, { pitch: 1.3 });
  }, [index, opened]);

  // ② 새 친구
  useEffect(() => {
    if (index === null || !opened) return;
    const name = STICKERS[index].name;
    const say = shiny
      ? P.revealShiny(name)
      : newAlbum && album
        ? P.revealAlbum(album.title, name)
        : P.revealNew(name);
    speak(say, { pitch: 1.3 });
  }, [index, opened, shiny, newAlbum, album]);

  // 상자를 열 때 흔드는 자리. 가려진 뒤 화면 전체를 흔들면 저사양 폰에서 버벅여서 카드만 흔든다
  const stageRef = useRef<HTMLDivElement>(null);

  const openGift = () => {
    if (!giftReady || opened) return;
    setOpenedFor(unlock);
    fx.shake(1, stageRef.current);
    onOpen();
  };

  const close = () => {
    if (!closeReady) return;
    onClose();
  };

  // 한참 안 누르면 저절로 상자를 열고, 또 한참 지나면 저절로 확인
  useAutoAdvance(giftReady && !opened, openGift);
  useAutoAdvance(closeReady, close);

  return (
    <AnimatePresence>
      {index !== null ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // 흐림(backdrop-blur)은 뒤 화면이 바뀔 때마다 다시 계산해야 해서 저사양 폰에서 버벅인다.
          // 흐림 대신, 흐렸을 때와 같은 보랏빛을 거의 불투명하게 깔아 뒤 화면을 가린다
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#8364bb]/90"
        >
          {/* 빛줄기 (index.css 의 .rays: CSS 애니메이션이라 메인 스레드가 아닌 GPU 가 돌린다) */}
          <div className="rays pointer-events-none absolute opacity-40" />
          <div ref={stageRef} className="relative">
            <AnimatePresence mode="wait">
              {!opened ? (
                <motion.div
                  key="gift"
                  initial={{ scale: 0.2, y: 80, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 1.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  className="relative flex flex-col items-center gap-4 text-center short:gap-2"
                >
                  <div className="break-keep text-4xl text-white drop-shadow sm:text-5xl short:text-3xl">
                    선물이 왔어요!
                  </div>
                  <motion.button
                    onClick={openGift}
                    disabled={!giftReady}
                    aria-label="선물 열기"
                    animate={
                      giftReady
                        ? { scale: [1, 1.1, 1], rotate: [0, -6, 6, 0] }
                        : { scale: 1, rotate: [0, -3, 3, 0] }
                    }
                    transition={{ duration: giftReady ? 0.9 : 1.6, repeat: Infinity }}
                    whileTap={giftReady ? { scale: 0.9 } : undefined}
                    className={`relative flex h-[clamp(9rem,min(40vw,34vh),15rem)] w-[clamp(9rem,min(40vw,34vh),15rem)] items-center justify-center rounded-[3rem] border-8 bg-white/90 shadow-2xl transition-colors ${
                      giftReady ? "border-yellow-300" : "border-white/60"
                    }`}
                  >
                    {giftReady ? (
                      <motion.span
                        className="pointer-events-none absolute inset-0 rounded-[2.6rem] border-8 border-yellow-200"
                        initial={{ opacity: 0.9, scale: 1 }}
                        animate={{ opacity: 0, scale: 1.35 }}
                        transition={{ duration: 1.1, repeat: Infinity }}
                      />
                    ) : null}
                    <Glyph emoji="🎁" mood="happy" className="text-[clamp(5rem,min(24vw,20vh),9rem)]" />
                  </motion.button>
                  <div className="h-10 text-2xl text-white/90 short:h-8 short:text-xl">
                    {giftReady ? (
                      <motion.span
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2"
                      >
                        <motion.span
                          className="inline-block"
                          animate={{ y: [0, -8, 0] }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                        >
                          <Glyph emoji="👆" />
                        </motion.span>
                        눌러 봐요
                      </motion.span>
                    ) : (
                      <span className="text-white/60">잘 들어 봐!</span>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="friend"
                  initial={{ scale: 0.2, rotate: -20, y: 80 }}
                  animate={{ scale: 1, rotate: 0, y: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 14 }}
                  className={`relative flex flex-col items-center gap-3 rounded-[3rem] border-8 px-10 py-8 text-center shadow-2xl short:gap-1 short:py-4 ${
                    shiny ? "border-amber-400 bg-gradient-to-b from-yellow-50 to-amber-100" : "border-yellow-300 bg-white"
                  }`}
                >
                  <div className="break-keep text-3xl text-violet-500 sm:text-4xl short:text-2xl">{title}</div>
                  {newAlbum && album ? (
                    <div className="rounded-full bg-violet-100 px-4 py-1 text-xl text-violet-600">
                      <Glyph emoji={album.emoji} /> {album.title}
                    </div>
                  ) : null}
                  <motion.div
                    className="drop-shadow-xl"
                    animate={{ y: [0, -18, 0], rotate: [0, -8, 8, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  >
                    <StickerFace
                      index={index}
                      shiny={shiny}
                      mood="cheer"
                      className="text-[clamp(6rem,min(30vw,30vh),12rem)]"
                    />
                  </motion.div>
                  <div className="text-5xl text-slate-700 sm:text-6xl short:text-4xl">{STICKERS[index].name}</div>
                  {/* 이름을 다 말하고 나서 확인 버튼 (그전에는 자리만 잡아 둔다) */}
                  <div className="mt-2 flex h-16 items-center justify-center short:mt-0 short:h-12">
                    {closeReady ? (
                      <motion.button
                        onClick={close}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [1, 1.06, 1], opacity: 1 }}
                        transition={{ scale: { duration: 1, repeat: Infinity }, opacity: { duration: 0.2 } }}
                        whileTap={{ scale: 0.9 }}
                        className="rounded-full border-4 border-white bg-emerald-400 px-10 py-2 text-3xl text-white shadow-[0_6px_0_0_#059669] short:py-1 short:text-2xl"
                      >
                        확인 <Glyph emoji="✔" />
                      </motion.button>
                    ) : (
                      <span className="text-lg text-slate-300">잘 들어 봐!</span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- 날아가는 별 ---------- */
export interface FlyingStarItem {
  id: number;
  /** 보너스 별은 금빛으로, 조금 늦게 */
  gold?: boolean;
  /** 날아오르는 자리 (없으면 화면 가운데) */
  at?: { x: number; y: number };
  /** 옆으로 비켜서 나오는 거리(px) · 늦게 나오는 시간(초). 없으면 보너스 별만 옆에서 조금 늦게 */
  dx?: number;
  delay?: number;
}

export function FlyingStars({
  items,
  onDone,
}: {
  items: FlyingStarItem[];
  onDone: (id: number) => void;
}) {
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const jar = document.getElementById("star-jar")?.getBoundingClientRect();
    if (jar) {
      setTarget({ x: jar.left + jar.width / 2, y: jar.top + jar.height / 2 });
    } else {
      setTarget({ x: window.innerWidth - 50, y: 40 });
    }
  }, [items.length]);

  if (!target) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      {items.map((it) => {
        const cx = (it.at?.x ?? window.innerWidth / 2) + (it.dx ?? (it.gold ? 50 : 0));
        const cy = it.at?.y ?? window.innerHeight / 2;
        return (
          <motion.div
            key={it.id}
            className="absolute text-6xl leading-none"
            style={{
              left: cx - 30,
              top: cy - 30,
              filter: it.gold ? "drop-shadow(0 0 10px #f59e0b)" : undefined,
            }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{
              x: [0, 0, target.x - cx],
              y: [0, -60, target.y - cy],
              scale: [0, 2.2, 0.7],
              opacity: [1, 1, 0.9],
              rotate: [0, 20, 360],
            }}
            transition={{
              duration: 1.4,
              times: [0, 0.35, 1],
              ease: "easeInOut",
              delay: it.delay ?? (it.gold ? 0.35 : 0),
            }}
            onAnimationComplete={() => onDone(it.id)}
          >
            <Glyph emoji={it.gold ? "🌟" : "⭐"} mood="cheer" />
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------- 풍선이 둥실둥실 (축하 연출 중 하나) ---------- */
const BALLOON_HUES = [0, 200, 35, 265, 320, 180, 0, 230, 300, 20];

export function BalloonRise({ burst }: { burst: number }) {
  const [shown, setShown] = useState(0);
  const light = useLowSpec();
  // 같은 burst 번호로 다시 그리면 풍선 위치가 바뀌지 않게 한 번만 만든다
  const items = useMemo(
    () =>
      Array.from({ length: light ? 4 : 10 }, (_, i) => ({
        x: light ? 4 + i * 24 : 4 + ((i * 97) % 90),
        delay: (i % 5) * 0.12 + Math.random() * 0.2,
        dur: 2.2 + Math.random() * 0.8,
        // 빨간 풍선을 돌려서 예쁜 색만 (초록·올리브는 탁해 보여서 뺀다)
        hue: BALLOON_HUES[i % BALLOON_HUES.length],
      })),
    [burst, light],
  );

  useEffect(() => {
    if (burst === 0) return;
    setShown(burst);
    const t = window.setTimeout(() => setShown(0), 3400);
    return () => window.clearTimeout(t);
  }, [burst]);

  if (shown === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {items.map((b, i) => (
        <motion.span
          key={`${shown}-${i}`}
          className="absolute bottom-0 text-6xl leading-none sm:text-7xl"
          style={{ left: `${b.x}%`, filter: `hue-rotate(${b.hue}deg)` }}
          initial={{ y: "20vh", x: 0, rotate: 0 }}
          animate={{ y: "-115vh", x: [0, 18, -14, 10], rotate: [0, 8, -8, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: "easeIn" }}
        >
          <Glyph emoji="🎈" mood={i % 2 ? "happy" : "cheer"} />
        </motion.span>
      ))}
    </div>
  );
}

/* ---------- 보너스 별 ---------- */
export function BonusBadge({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 320, damping: 16 }}
          className="pointer-events-none fixed inset-x-0 top-[16%] z-[56] flex justify-center short:top-[12%]"
        >
          <div className="flex items-center gap-2 rounded-full border-4 border-white bg-gradient-to-r from-amber-300 to-yellow-400 px-6 py-2 text-3xl text-white shadow-xl sm:text-4xl short:text-2xl">
            <motion.span
              className="inline-block leading-none"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            >
              <Glyph emoji="🌟" />
            </motion.span>
            <span style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}>보너스 별!</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- 더 어려운 것도 해냈어! (레벨업) ---------- */
/** high: 아래쪽을 가리면 안 되는 놀이에서는 위쪽에 (보너스 별 바로 밑) */
export function LevelUpBadge({ show, high = false }: { show: boolean; high?: boolean }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.6 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ type: "spring", stiffness: 300, damping: 16 }}
          className={`pointer-events-none fixed inset-x-0 z-[56] flex justify-center ${high ? "top-[27%] short:top-[30%]" : "bottom-[18%]"}`}
        >
          <div className="flex items-center gap-2 rounded-full border-4 border-white bg-gradient-to-r from-sky-400 to-violet-400 px-6 py-2 text-2xl text-white shadow-xl sm:text-3xl short:text-xl">
            <motion.span
              className="inline-block leading-none"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            >
              <Glyph emoji="🚀" mood="cheer" />
            </motion.span>
            <span style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}>우와, 더 어려운 것도 해냈어!</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** 새 버전으로 바뀐 뒤 홈 위에 잠깐 뜨는 표시 (부모님이 알아볼 수 있게, 소리는 없음) */
export function UpdatedNote({ show }: { show: boolean }) {
  const [visible, setVisible] = useState(show);
  useEffect(() => {
    setVisible(show);
    if (!show) return;
    const t = window.setTimeout(() => setVisible(false), 4000);
    return () => window.clearTimeout(t);
  }, [show]);
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[57] flex justify-center"
        >
          <div className="flex items-center gap-2 rounded-full border-4 border-white bg-white/95 px-5 py-1.5 text-lg text-slate-700 shadow-lg sm:text-xl">
            <Glyph emoji="✨" />
            <span>새 버전 {APP_VERSION}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- 부모님 화면: [기록] [설정] ---------- */
export type ParentTab = "stats" | "settings" | "account";

export function ParentSettings({
  open,
  progress,
  today,
  soundOn,
  voiceOn,
  levels,
  reviewGames,
  tapGap,
  cyclePace,
  sessionMin,
  pororoChance,
  onSetPororoChance,
  adventureStops,
  onSetAdventureStops,
  hiddenGames,
  onSetGameHidden,
  onSetSessionMin,
  onToggleSound,
  onToggleVoice,
  hapticsOn,
  onToggleHaptics,
  onSetLevel,
  onSetFollowLevel,
  onSetTapGap,
  onSetCyclePace,
  groupTap,
  onSetGroupTap,
  homeView,
  onSetHomeView,
  onReset,
  onClose,
}: {
  open: boolean;
  /** 기록 탭에 쓴다 */
  progress: Progress;
  today: string;
  soundOn: boolean;
  voiceOn: boolean;
  levels: Record<GameId, number>;
  /** 오늘 복습 판(한 단계 낮게)이 아직 남은 놀이 */
  reviewGames: GameId[];
  tapGap: number;
  cyclePace: CyclePace;
  sessionMin: number;
  pororoChance: number;
  onSetPororoChance: (c: number) => void;
  /** 모험 떠나기의 정류장 수 */
  adventureStops: number;
  onSetAdventureStops: (n: number) => void;
  /** 부모님이 숨긴 놀이 */
  hiddenGames: GameId[];
  onSetGameHidden: (game: GameId, hide: boolean) => void;
  onSetSessionMin: (m: number) => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  hapticsOn: boolean;
  onToggleHaptics: () => void;
  onSetLevel: (game: GameId, level: number) => void;
  /** 톡톡 세기 · 거품 팡팡의 단계를 고른다 (0 = 자동) */
  onSetFollowLevel: (game: GameId, level: number) => void;
  onSetTapGap: (ms: number) => void;
  onSetCyclePace: (pace: CyclePace) => void;
  /** 홈의 묶음 카드를 누르면: 섞어서 바로 · 골라서 */
  groupTap: GroupTap;
  onSetGroupTap: (t: GroupTap) => void;
  /** 홈 화면: 묶음 카드 · 놀이 카드 다 */
  homeView: HomeView;
  onSetHomeView: (v: HomeView) => void;
  /** 기록 초기화 (로그인했으면 계정과 모든 기기까지). 실패하면 오류 문장 */
  onReset: () => Promise<string | null>;
  onClose: () => void;
}) {
  const [allVersions, setAllVersions] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const signedIn = open && getMeta().account !== null;
  // 열 때마다 기록 탭부터
  const [tab, setTab] = useState<ParentTab>("stats");
  // 의견 보내기 양식을 열었는지 (탭을 누르거나 창을 다시 열면 닫힌다)
  const [feedback, setFeedback] = useState(false);
  // 폰의 뒤로 가기: 의견 보내기 양식이면 양식만 닫는다 (창은 App 에서 닫는다)
  useBack(open && feedback, () => setFeedback(false));
  useEffect(() => {
    if (open) {
      setTab("stats");
      setFeedback(false);
      setResetMsg(null);
    }
  }, [open]);
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-no-sparkle
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4"
        >
          <motion.div
            initial={{ y: 40, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 40, scale: 0.95 }}
            className={`max-h-[90vh] w-full ${tab === "stats" ? "max-w-2xl" : "max-w-md"} overflow-y-auto rounded-3xl bg-white p-3 text-slate-700 shadow-2xl no-scrollbar sm:p-6`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex flex-1 gap-1 sm:flex-none sm:gap-2" role="tablist">
                {(
                  [
                    ["stats", "📊", "기록"],
                    ["settings", "⚙️", "설정"],
                    ["account", "👤", "계정"],
                  ] as const
                ).map(([id, emoji, label]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={tab === id && !feedback}
                    onClick={() => {
                      setTab(id);
                      setFeedback(false);
                    }}
                    className={`flex min-h-11 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl border-2 px-0.5 py-1.5 text-base min-[400px]:text-lg sm:px-4 sm:text-xl ${
                      tab === id && !feedback ? "border-violet-400 bg-violet-100" : "border-slate-200 bg-white"
                    }`}
                  >
                    <Glyph emoji={emoji} /> {label}
                  </button>
                ))}
              </div>
              <button
                onClick={onClose}
                className="min-h-11 whitespace-nowrap rounded-full bg-slate-100 px-2 py-2 text-base sm:px-4 sm:text-lg"
              >
                닫기
              </button>
            </div>

            {feedback ? (
              <FeedbackPanel levels={levels} onBack={() => setFeedback(false)} />
            ) : tab === "stats" ? (
              <div className="space-y-4">
                <StatsPanel progress={progress} today={today} />
                <FeedbackButton onOpen={() => setFeedback(true)} />
              </div>
            ) : tab === "account" ? (
              <div className="space-y-3">
                <AccountPanel />
                <FeedbackButton onOpen={() => setFeedback(true)} />
                <div className="px-1 text-center text-xs text-slate-400">
                  <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
                    개인정보 처리방침
                  </a>
                </div>
              </div>
            ) : (
            <div className="space-y-3">
              <QualityRow />

              <GroupSettings
                homeView={homeView}
                onSetHomeView={onSetHomeView}
                groupTap={groupTap}
                onSetGroupTap={onSetGroupTap}
              />

              <GamePicker hidden={hiddenGames} onToggle={onSetGameHidden} />

              <Row label="효과음" value={soundOn} onToggle={onToggleSound} />
              <Row label="음성 안내" value={voiceOn} onToggle={onToggleVoice} />
              <Row label="누를 때 진동 (지원 기기만)" value={hapticsOn} onToggle={onToggleHaptics} />

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">누르기 속도</div>
                <div className="mb-2 text-sm text-slate-500">
                  너무 빨리 연달아 누른 것은 세지 않아요. 아이가 화면을 막 두드리면 "천천히"로 바꿔 보세요.
                </div>
                <div className="flex gap-2">
                  {TAP_GAP_OPTIONS.map((o) => (
                    <button
                      key={o.ms}
                      onClick={() => onSetTapGap(o.ms)}
                      className={`flex-1 rounded-xl border-2 py-2 text-lg ${
                        tapGap === o.ms
                          ? "border-violet-400 bg-violet-100"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      {o.label}
                      <span className="block text-xs text-slate-400">{o.ms / 1000}초</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">난이도</div>
                <div className="mb-2 text-sm text-slate-500">
                  아이가 하는 것을 보고 단계가 저절로 바뀌어요. 최근 {LEVEL_RULES.upWindow}판 가운데 {LEVEL_RULES.upNeed}판을 한
                  번에 맞히면 한 단계 올라가고, 어려워하면 바로 한 단계 내려가요. 아래에서 놀이마다 직접 바꿀 수도 있어요.
                </div>
                <More>
                  <li>틀렸다가 맞힌 판은 어려워한 판으로 쳐요. 아이에게는 똑같이 칭찬해요.</li>
                  <li>
                    가만히 있으면 {HINT_WAIT_MS / 1000}초쯤 뒤에 힌트가 나와요. 힌트는 {FLOW_RULES.idleForgive}번은 봐주고, 연달아
                    받으면 어려워한 판으로 쳐요.
                  </li>
                  <li>어려워한 다음 판은 정답이 빛나거나 처음부터 같이 세어서, 꼭 맞히게 도와줘요.</li>
                  <li>
                    날이 바뀌면 놀이마다 첫 판은 한 단계 낮게 나와요. 한 번에 맞히면 바로 원래 단계로 돌아가요. 단계를 직접
                    바꾼 날은 낮추지 않아요.
                  </li>
                  <li>새 단계에 처음 올라가면 첫 판에 반짝이는 테두리가 나오고, 한 번에 맞히면 크게 축하해요.</li>
                  <li>
                    아이가 직접 고른 놀이에서 {FLOW_RULES.strugglesToRest}번 어려워하면 톡톡 세기나 거품 팡팡을 한 판 하고
                    돌아와요. 같은 놀이를 {FLOW_RULES.roundsToVisit}판쯤 이어서 하면 다른 놀이를 한 판 하고 돌아와요.
                  </li>
                  <li>
                    톡톡 세기 · 거품 팡팡은 틀릴 일이 없어서 단계가 저절로 바뀌지 않아요. 처음에는 [자동]이라 다른 놀이에서
                    지금 나오는 가장 큰 수까지 세고, −·+로 단계를 고르면 그 범위에 머물러요.
                  </li>
                  <li>
                    숨은 숫자 찾기는 다른 숫자를 눌러도 틀린 것으로 치지 않아요. 한참 못 찾아서 숨은 숫자가 두 번 반짝이면
                    어려워한 판으로 쳐요.
                  </li>
                  <li>
                    달리기 시합에서 달리는 친구를 눌러 응원한 것은 단계와 상관없어요. 메달을 받을 친구를 처음에 맞혔는지만
                    봐요.
                  </li>
                </More>
                <div className="space-y-2">
                  {GAME_IDS.map((g) =>
                    isFollowGame(g) ? (
                      <FollowLevelRow
                        key={g}
                        name={GAME_NAMES[g]}
                        level={clampFollowLevel(progress.followLevels[g])}
                        autoMax={problemMax(levels)}
                        label={levelLabel(g, levels, progress.followLevels)}
                        onChange={(l) => onSetFollowLevel(g, l)}
                      />
                    ) : (
                      <LevelRow
                        key={g}
                        name={GAME_NAMES[g]}
                        level={levels[g]}
                        max={MAX_LEVELS[g]}
                        label={levelLabel(g, levels)}
                        review={reviewGames.includes(g)}
                        onChange={(l) => onSetLevel(g, l)}
                      />
                    ),
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">
                  <Glyph emoji="🎠" /> 빙글빙글 빠르기
                </div>
                <div className="mb-2 text-sm text-slate-500">
                  빙글빙글에서는 놀이가{" "}
                  {cycleOrder(hiddenGames).map((g, i) => (
                    <Fragment key={g}>
                      {i > 0 ? " → " : null}
                      <Glyph emoji={GAME_META[g].emoji} />
                    </Fragment>
                  ))}{" "}
                  순서로 바뀌어요. 한 놀이에서 아래만큼 성공하거나 시간이 지나면 다음 놀이로 넘어가요.
                </div>
                <div className="flex gap-2">
                  {CYCLE_PACE_IDS.map((p) => (
                    <button
                      key={p}
                      onClick={() => onSetCyclePace(p)}
                      className={`flex-1 rounded-xl border-2 py-2 text-lg ${
                        cyclePace === p
                          ? "border-violet-400 bg-violet-100"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      {CYCLE_PACES[p].label}
                      <span className="block text-xs text-slate-400">{CYCLE_PACES[p].desc}</span>
                      <span className="block text-xs text-slate-400">
                        <Glyph emoji={GAME_META.tap.emoji} />
                        <Glyph emoji={GAME_META.bubbles.emoji} /> {CYCLE_PACES[p].quickWins}번
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  톡톡 세기 · 거품 팡팡은 아랫줄에 적힌 만큼만 성공해도 넘어가요. 어려워하거나{" "}
                  {CYCLE_RULES.idleMs / 1000}초 동안 가만히 있으면 더 일찍 넘어가요. 놀이 중에 위쪽 순서 띠를 길게 누르면 바로
                  다음 놀이로 가요.
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">
                  <Glyph emoji="🗺️" /> 모험 떠나기 길이
                </div>
                <div className="mb-2 text-sm text-slate-500">
                  길을 따라 정류장을 지나 둥지의 알까지 가요. 정류장마다 갈림길에서 아이가 놀이를 고르고, 쉬운 판에서 시작해
                  조금씩 어려워져요. 끝까지 가면 알에서 아기 친구가 나와요.
                </div>
                <More>
                  <li>정류장 사이에는 톡톡 세기나 거품 팡팡을 한두 판 해요.</li>
                  <li>어려워한 판은 도움을 받으며 한 번 더 해서, 꼭 성공하고 넘어가요. 어려워한 판이 있어도 알은 깨져요.</li>
                  <li>모험에서는 지금 단계와 다음 단계로 낸 판만 단계를 올리고 내리는 데 쳐요. 그보다 쉬운 판은 치지 않아요.</li>
                  <li>
                    지도({ADVENTURE_MAPS.map((m) => m.name).join(" · ")})마다 아기 친구가{" "}
                    {ADVENTURE_BABIES[ADVENTURE_MAPS[0].id].length}마리 있고, 못 만난 친구부터 나와요. 만난 친구는 지도 고르기 화면의
                    [친구들]과 내 스티커의 [모험 친구]에서 볼 수 있어요.
                  </li>
                  <li>도중에 그만둬도 그날 다시 누르면 이어서 가요.</li>
                  <li>놀이 중에 위쪽 모험 띠를 길게 누르면 다음으로 넘어가요.</li>
                </More>
                <div className="flex gap-2">
                  {ADVENTURE_RULES.stopOptions.map((n) => (
                    <button
                      key={n}
                      onClick={() => onSetAdventureStops(n)}
                      className={`flex-1 rounded-xl border-2 py-2 text-lg ${
                        adventureStops === n
                          ? "border-violet-400 bg-violet-100"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      정류장 {n}곳
                      <span className="block text-xs text-slate-400">
                        {adventureRounds(n)}판 + 톡톡·거품 {adventureRestRounds(n)}판
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  이미 떠난 모험은 떠날 때의 길이 그대로 가고, 다음 모험부터 바뀌어요.
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">
                  <Glyph emoji="pororo:뽀로로" /> 뽀로로와 친구들
                </div>
                <div className="mb-2 text-sm text-slate-500">
                  놀이에 뽀로로 친구들이 얼마나 자주 나올지 골라요. 0%면 나오지 않아요.
                </div>
                <div className="flex gap-2">
                  {PORORO_CHANCES.map((c) => (
                    <button
                      key={c}
                      onClick={() => onSetPororoChance(c)}
                      className={`flex-1 rounded-xl border-2 py-2 text-lg ${
                        pororoChance === c
                          ? "border-violet-400 bg-violet-100"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      {Math.round(c * 100)}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 text-lg">
                  <Glyph emoji="⏰" /> 놀이 시간 알림
                </div>
                <div className="mb-2 text-sm text-slate-500">
                  하루에 이만큼 놀면 병아리가 "오늘은 여기까지!" 하고 인사하고, 그날은 그 화면에 머물러요. 더 놀게 하려면 그
                  화면에서 [부모님용 · 길게 누르기]를 눌러 주세요.
                </div>
                <div className="flex gap-2">
                  {SESSION_LIMITS.map((m) => (
                    <button
                      key={m}
                      onClick={() => onSetSessionMin(m)}
                      className={`flex-1 rounded-xl border-2 py-2 text-lg ${
                        sessionMin === m
                          ? "border-violet-400 bg-violet-100"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      {m === 0 ? "끄기" : `${m}분`}
                    </button>
                  ))}
                </div>
              </div>

              <PulseRow />

              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                <div className="mb-1 text-lg">
                  <Glyph emoji="💡" /> 함께 놀기 팁
                </div>
                <ul className="list-disc space-y-1 pl-5">
                  <li>아이가 누를 때 "하나, 둘, 셋" 하고 같이 소리 내어 세어 주세요.</li>
                  <li>두세 살 아이는 한 번에 5~10분이면 충분해요.</li>
                  <li>틀려도 혼내거나 별을 빼지 않고, 같이 다시 세어 줘요.</li>
                  <li>
                    <Glyph emoji="👂" /> 표시가 보이는 동안은 안내를 듣는 시간이라 눌러도 세지 않아요.
                  </li>
                  <li>막 눌러서 끝낸 판에는 별을 주지 않아요.</li>
                  <li>
                    무엇을 할지 모르겠으면 <Glyph emoji="🎠" /> 빙글빙글을 눌러 보세요. 놀이 {cycleOrder(hiddenGames).length}가지가 차례로 나와요.
                  </li>
                  <li>깡충깡충 계단에서 편지를 배달한 뒤, 집에서도 층수를 보며 “지금 2층이네. 한 층 올라가면 몇 층일까?” 하고 물어보세요.</li>
                  <li>딱 맞게 태워요에서는 빈자리와 친구를 손가락으로 하나씩 짚어 보게 도와주세요.</li>
                  <li>수가 많아지면 5개씩 줄을 맞춰 보여 줘요. "다섯, 그리고 하나 더" 하고 묶어서 세어 보세요.</li>
                  <li>내 스티커에서 친구를 누르면 위쪽 풀밭에 올라가고, 놀이에도 같이 나와요. 풀밭에는 {SCENE_MAX}마리까지 올라가요.</li>
                  <li>
                    새 친구는 처음엔 별 {STICKER_PACE[0].stars}개마다 오고, 갈수록 천천히 와요. 스티커 {STICKERS.length}개를 다 모으면 별{" "}
                    {starsForUnlock(STICKERS.length)}개마다 스티커가 하나씩 반짝이 스티커로 바뀌어요.
                  </li>
                  <li>
                    숨은 숫자 찾기에서는 다른 숫자를 눌러도 "이건 숫자 삼이야." 하고 이름만 알려 줘요. 여러 숫자를 눌러 보며
                    이름을 들어도 좋아요.
                  </li>
                  <li>목소리가 안 나오면 기기에 한국어 음성(TTS)을 설치해 주세요.</li>
                </ul>
              </div>

              <HoldButton
                label={resetting ? "지우는 중…" : "기록 초기화 (2초 길게 누르기)"}
                onHold={() => {
                  if (resetting) return;
                  setResetMsg(null);
                  setResetting(true);
                  onReset().then(
                    (err) => {
                      setResetting(false);
                      if (err) setResetMsg(err);
                      else onClose();
                    },
                    () => {
                      setResetting(false);
                      setResetMsg("지우지 못했어요. 잠시 뒤에 다시 해 주세요.");
                    },
                  );
                }}
              />
              {resetMsg ? <div className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-600">{resetMsg}</div> : null}
              <div className="-mt-1 px-1 text-xs text-slate-400">
                {signedIn
                  ? "별 · 스티커 · 단계와 [기록] 탭의 기록이 계정과 이어진 모든 기기에서 지워져요 (다른 기기는 다음에 맞출 때). 인터넷 연결이 필요해요. 설정은 그대로예요."
                  : "별 · 스티커 · 단계와 [기록] 탭의 기록이 모두 지워져요. 설정은 그대로예요."}
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <span className="text-lg text-slate-700">
                    <Glyph emoji="✨" /> 버전 기록
                  </span>
                  <span>지금 버전 {APP_VERSION}</span>
                </div>
                <ol className="space-y-3">
                  {(allVersions ? VERSIONS : VERSIONS.slice(0, 1)).map((v) => (
                    <li key={v.version}>
                      <div className="text-base text-slate-700">
                        {v.version} <span className="text-sm text-slate-400">· {v.date}</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-5">
                        {v.notes.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
                {VERSIONS.length > 1 ? (
                  <button
                    onClick={() => setAllVersions((a) => !a)}
                    className="mt-3 w-full rounded-xl border-2 border-slate-200 bg-white py-2 text-base text-slate-600"
                  >
                    {allVersions ? "접기" : `지난 기록 보기 (${VERSIONS.length - 1}개)`}
                  </button>
                ) : null}
              </div>
            </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** 놀이 하나의 단계 조절 줄: [−] n단계 · 범위 [+] */
function LevelRow({
  name,
  level,
  max,
  label,
  review,
  onChange,
}: {
  name: string;
  level: number;
  max: number;
  label: string;
  /** 오늘 복습 판이 아직 남았다 (다음 판은 한 단계 낮게 나온다) */
  review: boolean;
  onChange: (level: number) => void;
}) {
  const btn =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-2xl leading-none disabled:opacity-30";
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="text-base text-slate-700">{name}</div>
        <div className="text-sm text-slate-500">
          {level}/{max}단계 · {label}
        </div>
        {review ? (
          <div className="text-xs text-violet-500">오늘 첫 판은 한 단계 낮게 복습해요</div>
        ) : null}
      </div>
      <button
        onClick={() => onChange(level - 1)}
        disabled={level <= 1}
        className={btn}
        aria-label={`${name} 쉽게`}
      >
        −
      </button>
      <button
        onClick={() => onChange(level + 1)}
        disabled={level >= max}
        className={btn}
        aria-label={`${name} 어렵게`}
      >
        +
      </button>
    </div>
  );
}

/**
 * 톡톡 세기 · 거품 팡팡의 단계 줄: [자동] 이면 다른 놀이의 가장 큰 수를 따라가고,
 * −·+ 로 단계(FOLLOW_TOPS)를 고르면 그 범위에 머문다. 자동에서 −·+ 를 누르면 지금 세는 수보다 한 칸 쉽게·어렵게
 */
function FollowLevelRow({
  name,
  level,
  autoMax,
  label,
  onChange,
}: {
  name: string;
  /** 고른 단계 (0 = 자동) */
  level: number;
  /** 자동일 때 세는 가장 큰 수 */
  autoMax: number;
  label: string;
  onChange: (level: number) => void;
}) {
  const auto = level === 0;
  const max = FOLLOW_TOPS.length;
  const down = auto ? followStepFrom(autoMax, -1) : level - 1;
  const up = auto ? followStepFrom(autoMax, 1) : level + 1;
  const btn =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-2xl leading-none disabled:opacity-30";
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="text-base text-slate-700">{name}</div>
        <div className="text-sm text-slate-500">
          {auto ? `자동 · ${label} · 다른 놀이의 가장 큰 수에 맞춰요` : `${level}/${max}단계 · ${label}`}
        </div>
      </div>
      <button
        onClick={() => onChange(0)}
        disabled={auto}
        className={`h-10 shrink-0 rounded-xl border-2 px-2.5 text-base ${
          auto ? "border-violet-400 bg-violet-100 text-slate-700" : "border-slate-200 bg-white text-slate-500"
        }`}
        aria-label={`${name} 자동`}
        aria-pressed={auto}
      >
        자동
      </button>
      <button onClick={() => onChange(down)} disabled={down < 1} className={btn} aria-label={`${name} 쉽게`}>
        −
      </button>
      <button onClick={() => onChange(up)} disabled={up < 1 || up > max} className={btn} aria-label={`${name} 어렵게`}>
        +
      </button>
    </div>
  );
}

/** 길게 눌러야 실행되는 버튼 (실수로 초기화되지 않게) */
export function HoldButton({ label, onHold, ms = 2000 }: { label: string; onHold: () => void; ms?: number }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      timer.current = null;
      onHold();
    }, ms);
  };
  const end = () => {
    setHolding(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <button
      onPointerDown={start}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full overflow-hidden rounded-2xl border-2 border-rose-200 py-3 text-lg text-rose-500"
    >
      {holding ? (
        <motion.span
          className="absolute inset-0 bg-rose-200/60"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: ms / 1000, ease: "linear" }}
          style={{ transformOrigin: "left" }}
        />
      ) : null}
      <span className="relative">{label}</span>
    </button>
  );
}

/** 설정 설명의 접어 둔 부분: 평소에는 "자세히" 한 줄만 보이고, 누르면 항목이 펼쳐진다 */
function More({ children }: { children: ReactNode }) {
  return (
    <details className="mb-3 text-sm text-slate-500">
      <summary className="cursor-pointer py-1 text-violet-500">자세히</summary>
      <ul className="mt-1 list-disc space-y-1 pl-5">{children}</ul>
    </details>
  );
}

function Row({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={value}
      className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-lg"
    >
      <span>{label}</span>
      <span
        className={`relative h-8 w-14 rounded-full transition-colors ${
          value ? "bg-green-400" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
            value ? "left-7" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}

const QUALITY_OPTIONS = [["auto", "자동"], ["normal", "일반"], ["low", "저사양"]] as const;

function QualityRow() {
  const mode = useQualityMode();
  const light = useLowSpec();
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-lg">화면 품질</span>
        <span className="text-sm text-slate-600" role="status">현재 {light ? "저사양" : "일반"}</span>
      </div>
      <div role="group" aria-label="화면 품질" className="my-2 grid grid-cols-3 gap-1 rounded-2xl bg-slate-200 p-1">
        {QUALITY_OPTIONS.map(([value, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={mode === value}
            onClick={() => setQualityMode(value)}
            className="min-h-11 rounded-xl whitespace-nowrap text-slate-700 aria-pressed:bg-sky-700 aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="break-keep text-sm text-slate-600">
        {mode === "auto"
          ? light
            ? "화면이 자주 끊겨서 효과를 줄였어요. 앱을 새로 열면 일반으로 다시 시작해요."
            : "일반으로 시작해 화면이 계속 끊기면 저사양으로 바꿔요."
          : light
            ? "배경 움직임과 축하 효과를 줄여요. 숫자와 음성 안내는 그대로예요."
            : "화면이 끊겨도 모든 효과를 그대로 보여 줘요."}
      </p>
    </div>
  );
}

/** 설정 탭의 "익명 놀이 통계 보내기": 끌 때 이미 보낸 것도 지울지 고른다 (lib/pulse.ts) */
function PulseRow() {
  const on = usePulseOn();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const turnOff = (wipe: boolean) => {
    setBusy(true);
    setPulseOn(false, wipe).then((all) => {
      setBusy(false);
      setAsking(false);
      setNote(
        !wipe
          ? "이제 보내지 않아요."
          : all
            ? "이제 보내지 않아요. 이미 보낸 것도 지웠어요."
            : "이제 보내지 않아요. 인터넷이 연결되지 않아서 이미 보낸 것은 다 지우지 못했어요. 연결된 뒤에 켰다가 다시 꺼 주세요.",
      );
    });
  };

  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <button
        onClick={() => {
          setNote(null);
          if (!on) {
            void setPulseOn(true);
            setAsking(false);
          } else if (pulseSentDays() > 0) setAsking((a) => !a);
          else turnOff(false);
        }}
        disabled={busy}
        aria-pressed={on}
        className="flex w-full items-center justify-between text-left text-lg"
      >
        <span>익명 놀이 통계 보내기</span>
        <span className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? "bg-green-400" : "bg-slate-300"}`}>
          <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
        </span>
      </button>
      <div className="mt-2 text-sm text-slate-500">
        어느 놀이의 어느 단계가 어려운지 알아보고 놀이를 고치는 데 써요. 놀이마다 몇 판을 했고 어떻게 됐는지를 하루에 한
        장으로 줄인 요약만 보내요. 이름 · 이메일 · 계정은 들어가지 않아서 누구의 기록인지 알 수 없어요.
      </div>
      {asking ? (
        <div className="mt-3 space-y-2">
          <div className="text-sm text-slate-600">이미 보낸 요약은 어떻게 할까요?</div>
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => turnOff(false)}
              className="flex-1 rounded-xl border-2 border-slate-200 bg-white py-2 text-base text-slate-600 disabled:opacity-50"
            >
              끄기만 하기
            </button>
            <button
              disabled={busy}
              onClick={() => turnOff(true)}
              className="flex-1 rounded-xl border-2 border-rose-200 bg-white py-2 text-base text-rose-500 disabled:opacity-50"
            >
              {busy ? "지우는 중…" : "끄고 보낸 것도 지우기"}
            </button>
          </div>
        </div>
      ) : null}
      {note ? <div className="mt-2 text-sm text-slate-600">{note}</div> : null}
    </div>
  );
}

/* ---------- "오늘은 여기까지" 화면에서 부모님 확인을 지난 뒤: 기록 보기 · 다시 놀기 ---------- */
export function UnlockChoice({
  open,
  onRecords,
  onPlay,
  onClose,
}: {
  open: boolean;
  /** 기록만 본다 (오늘 잠금은 그대로) */
  onRecords: () => void;
  /** 오늘 잠금을 풀고 처음으로 */
  onPlay: () => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onPointerDown={onClose}
          data-no-sparkle
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4"
        >
          <motion.div
            onPointerDown={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 40, scale: 0.95 }}
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center text-slate-700 shadow-2xl"
          >
            <div className="text-lg text-slate-500">무엇을 할까요?</div>
            <div className="mt-4 flex flex-col gap-2">
              <button onClick={onRecords} className="rounded-2xl border-2 border-violet-300 bg-violet-50 py-3 text-xl">
                <Glyph emoji="📊" /> 기록 보기
              </button>
              <div className="-mt-1 text-xs text-slate-400">기록만 보고 닫으면 오늘은 그대로 끝난 채예요</div>
              <button onClick={onPlay} className="mt-1 rounded-2xl border-2 border-slate-200 bg-slate-50 py-3 text-xl">
                다시 놀기
              </button>
              <div className="-mt-1 text-xs text-slate-400">오늘 잠금을 풀고 놀이 시간을 처음부터 다시 세요</div>
            </div>
            <button onClick={onClose} className="mt-4 text-slate-400 underline">
              닫기
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- 부모 설정: 놀이 묶음 (홈 화면 · 묶음을 누르면) ---------- */
function GroupSettings({
  homeView,
  onSetHomeView,
  groupTap,
  onSetGroupTap,
}: {
  homeView: HomeView;
  onSetHomeView: (v: HomeView) => void;
  groupTap: GroupTap;
  onSetGroupTap: (t: GroupTap) => void;
}) {
  const pick = <T extends string>(value: T, cur: T, label: string, onPick: (v: T) => void) => (
    <button
      key={value}
      onClick={() => onPick(value)}
      className={`flex-1 rounded-xl border-2 py-2 text-base ${cur === value ? "border-violet-400 bg-violet-100" : "border-slate-200 bg-white"}`}
    >
      {label}
    </button>
  );
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="mb-1 text-lg">놀이 묶음</div>
      <div className="mb-3 text-sm text-slate-500">
        비슷한 놀이를 {["", "한", "두", "세", "네", "다섯", "여섯", "일곱"][GAME_GROUPS.length] ?? GAME_GROUPS.length} 묶음으로 모아 처음 화면에 보여 줘요. 묶음을 누르면 그 묶음 놀이가 섞여서 하나씩 나오고, 넘어가는 빠르기는 빙글빙글 빠르기를 따라요.
      </div>
      <div className="mb-1 text-sm text-slate-600">처음 화면</div>
      <div className="mb-3 flex gap-2">
        {pick<HomeView>("groups", homeView, "묶음으로 보기", onSetHomeView)}
        {pick<HomeView>("all", homeView, "놀이 다 보기", onSetHomeView)}
      </div>
      <div className={homeView === "all" ? "pointer-events-none opacity-40" : ""} aria-disabled={homeView === "all"}>
        <div className="mb-1 text-sm text-slate-600">묶음을 누르면</div>
        <div className="flex gap-2">
          {pick<GroupTap>("shuffle", groupTap, "섞어서 바로 시작", onSetGroupTap)}
          {pick<GroupTap>("pick", groupTap, "놀이 골라서", onSetGroupTap)}
        </div>
      </div>
    </div>
  );
}

/* ---------- 부모 설정: 보이는 놀이 (누르면 숨기기 · 다시 보이기) ---------- */
function GamePicker({ hidden, onToggle }: { hidden: GameId[]; onToggle: (game: GameId, hide: boolean) => void }) {
  // 모험 떠나기에는 단계가 있는 놀이가 하나는 있어야 해서, 마지막 하나는 숨기지 못한다
  const leveledShown = GAME_IDS.filter((g) => !isFollowGame(g) && !hidden.includes(g));
  const locked = (g: GameId) => !hidden.includes(g) && !isFollowGame(g) && leveledShown.length <= 1;
  const blocked = leveledShown.length <= 1;
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <div className="text-lg">보이는 놀이</div>
        <div className="text-sm text-slate-400">
          {GAME_IDS.length - hidden.length} / {GAME_IDS.length}
        </div>
      </div>
      <div className="mb-3 text-sm text-slate-500">
        눌러서 끈 놀이는 처음 화면에서 숨고, 빙글빙글과 모험 떠나기에도 나오지 않아요. 기록과 단계는 그대로 남아요.
      </div>
      <div className="space-y-3">
        {GAME_GROUPS.map((grp) => (
          <div key={grp.id}>
            <div className="mb-1 text-sm text-slate-500">{grp.title}</div>
            <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-3">
              {grp.games.map((g) => {
                const off = hidden.includes(g);
                return (
                  <button
                    key={g}
                    role="switch"
                    aria-checked={!off}
                    disabled={locked(g)}
                    onClick={() => onToggle(g, !off)}
                    className={`flex items-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-left text-sm leading-tight ${
                      off ? "border-dashed border-slate-200 bg-white text-slate-400" : "border-violet-300 bg-violet-50"
                    }`}
                  >
                    <Glyph emoji={GAME_META[g].emoji} className={`text-xl ${off ? "opacity-30 grayscale" : ""}`} />
                    <span className="min-w-0 flex-1 break-keep">{GAME_NAMES[g]}</span>
                    {off ? <span className="shrink-0 text-xs">숨김</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {blocked ? (
        <div className="mt-2 text-xs text-slate-400">모험 떠나기에 나올 놀이 하나는 남겨 두어야 해요.</div>
      ) : null}
    </div>
  );
}

/* ---------- 부모님 확인 (덧셈 문제 하나, 보기 넷) ----------
 * 예전에는 문제 두 개를 이어서 풀었는데, 설정 열기가 오래 걸려서 (2026-12-19 Boss) 하나로 줄이고 보기를 넷으로 늘렸다.
 * 아이가 아무거나 눌러 열 확률은 1/9 에서 1/4 이 되지만, 그 전에 구석의 작은 버튼을 길게 눌러야 한다
 */
const GATE_QUESTIONS = 1;
const GATE_OPTIONS = 4;

function makeQuestion() {
  const a = randomInt(3, 9);
  const b = randomInt(2, 9);
  const answer = a + b;
  const wrong = new Set<number>();
  while (wrong.size < GATE_OPTIONS - 1) {
    const w = answer + randomInt(-4, 4);
    if (w !== answer && w > 0) wrong.add(w);
  }
  return { a, b, answer, options: shuffle([answer, ...wrong]) };
}

export function ParentGate({
  open,
  hint = "아이가 열지 못하게 문제를 풀어 주세요",
  onPass,
  onClose,
}: {
  open: boolean;
  /** 문제 위의 안내 (무엇을 열려는지) */
  hint?: string;
  onPass: () => void;
  onClose: () => void;
}) {
  const [shake, setShake] = useState(false);
  const [solved, setSolved] = useState(0);
  // 열릴 때마다, 그리고 한 문제 맞힐 때마다 새 문제
  const q = useMemo(makeQuestion, [open, solved]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open) setSolved(0);
  }, [open]);

  const pickAnswer = (n: number) => {
    if (n === q.answer) {
      playDing();
      if (solved + 1 >= GATE_QUESTIONS) onPass();
      else setSolved(solved + 1);
    } else {
      playSoft();
      setShake(true);
      window.setTimeout(() => {
        setShake(false);
        onClose();
      }, 500);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onPointerDown={onClose}
          data-no-sparkle
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4"
        >
          <motion.div
            onPointerDown={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.95 }}
            animate={shake ? { x: [0, -12, 12, -8, 8, 0], y: 0, scale: 1 } : { y: 0, scale: 1 }}
            exit={{ y: 40, scale: 0.95 }}
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center text-slate-700 shadow-2xl"
          >
            <div className="text-lg text-slate-500">
              부모님 확인{GATE_QUESTIONS > 1 ? ` (${solved + 1}/${GATE_QUESTIONS})` : ""}
            </div>
            <div className="mt-1 text-sm text-slate-400">{hint}</div>
            <div className="my-4 text-5xl">
              {q.a} + {q.b} = ?
            </div>
            <div className="flex gap-2">
              {q.options.map((n) => (
                <button
                  key={n}
                  onClick={() => pickAnswer(n)}
                  className="flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 py-3 text-3xl"
                >
                  {n}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="mt-4 text-slate-400 underline">
              닫기
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- 같이 춤추는 병아리 (라운드 성공마다) ---------- */
export function CheerChick({ cheer, skip = false }: { cheer: number; skip?: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (cheer === 0) return;
    // 이번엔 뽀로로 친구가 대신 온다
    if (skip) {
      setShown(0);
      return;
    }
    setShown(cheer);
    const t = window.setTimeout(() => setShown(0), 2600);
    return () => window.clearTimeout(t);
  }, [cheer]);
  return (
    <AnimatePresence>
      {shown ? (
        <motion.div
          key={shown}
          className="pointer-events-none fixed bottom-0 right-[16%] z-[54] text-[clamp(4rem,min(16vw,16vh),7rem)] short:text-[3.5rem]"
          initial={{ y: "110%", rotate: -10 }}
          animate={{ y: "8%", rotate: 0 }}
          exit={{ y: "120%", transition: { duration: 0.3 } }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
        >
          <Chick mood="cheer" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
