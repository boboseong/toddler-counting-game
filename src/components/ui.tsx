import { AnimatePresence, motion } from "framer-motion";
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { GAME_META, NUM_COLORS, type GameId } from "../lib/data";
import { playDrumRoll } from "../lib/audio";
import type { StarMeter } from "../hooks/useProgress";
import { GameBuddy } from "./buddy";
import { Glyph } from "../art/Glyph";
import { Barn, Basket, Crab, Prop, Shell, Sunflower, Tree } from "../art/scenery";

/* ---------- 배경 ---------- */

/** 놀이마다 다른 장면 */
export type Scene = "sky" | "orchard" | "picnic" | "farm" | "sea" | "dusk" | "meadow" | "town" | "stairs" | "call" | "station" | "pond" | "clinic" | "playroom" | "garden" | "park" | "hide" | "slides" | "wake" | "scoop" | "bath" | "tower" | "beans";

interface SceneSpec {
  sky: string;
  /** 먼 언덕 · 가까운 언덕 색 */
  hills: [string, string];
  /** 해 자리 */
  light: "sun" | "moon" | "sunCloud" | null;
  /** 오른쪽 아래 풀밭 위 소품 (왼쪽 아래는 같이 노는 친구 자리) */
  right: ReactNode;
  /** 놀이가 화면을 통째로 그려서 뒤가 보이지 않는다: 하늘빛만 깔고 구름 · 언덕은 그리지 않는다 */
  plain?: boolean;
}

const PROP_SIZE = "text-[clamp(2.2rem,min(8vw,9vh),4rem)] short:text-[2.2rem]";

const SCENES: Record<Scene, SceneSpec> = {
  sky: {
    sky: "from-sky-200 via-sky-50 to-amber-50",
    hills: ["#d9f99d", "#bef264"],
    light: "sun",
    right: (
      <>
        <Prop emoji="🌷" className={PROP_SIZE} />
        <Prop emoji="🌼" className={PROP_SIZE} />
      </>
    ),
  },
  orchard: {
    sky: "from-sky-200 via-sky-50 to-lime-50",
    hills: ["#bbf7d0", "#86efac"],
    light: "sun",
    right: (
      <>
        <Prop art={Tree} className="text-[clamp(3rem,min(11vw,13vh),5.5rem)] short:text-[3rem]" />
        <Prop emoji="🍎" className={PROP_SIZE} sound="chomp" />
      </>
    ),
  },
  picnic: {
    sky: "from-cyan-100 via-sky-50 to-yellow-50",
    hills: ["#d9f99d", "#bef264"],
    light: "sunCloud",
    right: (
      <>
        <Prop art={Basket} className={PROP_SIZE} sound="chomp" />
        <Prop emoji="🌼" className={PROP_SIZE} />
      </>
    ),
  },
  farm: {
    sky: "from-sky-200 via-orange-50 to-amber-50",
    hills: ["#fef08a", "#d9f99d"],
    light: "sun",
    right: (
      <>
        <Prop art={Sunflower} className="text-[clamp(2.6rem,min(9vw,11vh),4.6rem)] short:text-[2.6rem]" />
        <Prop art={Barn} className={PROP_SIZE} />
      </>
    ),
  },
  sea: {
    sky: "from-sky-200 via-cyan-50 to-cyan-50",
    hills: ["#a5f3fc", "#fde68a"],
    light: "sun",
    right: (
      <>
        <Prop art={Shell} className={PROP_SIZE} sound="bubble" />
        <Prop art={Crab} className={PROP_SIZE} sound="bubble" />
      </>
    ),
  },
  dusk: {
    sky: "from-violet-200 via-pink-50 to-amber-50",
    hills: ["#a7f3d0", "#6ee7b7"],
    light: "moon",
    right: (
      <>
        <Prop emoji="⭐" className={PROP_SIZE} />
        <Prop emoji="🌟" className={PROP_SIZE} />
      </>
    ),
  },
  meadow: {
    sky: "from-teal-100 via-sky-50 to-rose-50",
    hills: ["#bbf7d0", "#a7f3d0"],
    light: "sunCloud",
    right: (
      <>
        <Prop emoji="🍄" className={PROP_SIZE} />
        <Prop emoji="🌷" className={PROP_SIZE} />
      </>
    ),
  },
  town: {
    sky: "from-sky-200 via-sky-50 to-rose-50",
    hills: ["#d9f99d", "#bef264"],
    light: "sun",
    right: null,
  },
  // 세로 화면에서는 질문이 하늘을 가득 채운다. 뒤에 눌리는 소품을 두지 않는다.
  stairs: {
    sky: "from-sky-200 via-cyan-50 to-amber-50",
    hills: ["#b8e99b", "#8edb87"],
    light: null,
    right: null,
  },
  // 숫자 따라 누르기: 오른쪽 아래는 키패드 자리라 소품을 두지 않는다
  call: {
    sky: "from-teal-100 via-sky-50 to-amber-50",
    hills: ["#ccfbf1", "#99f6e4"],
    light: "sunCloud",
    right: null,
  },
  // 배고픈 악어: 연못가 (물빛 언덕). 아래쪽은 접시 자리라 소품을 두지 않는다
  pond: {
    sky: "from-emerald-100 via-sky-50 to-cyan-50",
    hills: ["#a5f3fc", "#bbf7d0"],
    light: "sunCloud",
    right: null,
  },
  // 치과 놀이: 시원한 물빛 치과. 아래쪽은 숫자 버튼 자리라 소품을 두지 않는다
  clinic: {
    sky: "from-cyan-100 via-sky-50 to-white",
    hills: ["#cffafe", "#a5f3fc"],
    light: "sunCloud",
    right: null,
  },
  // 인형 속 인형: 따뜻한 살구빛 놀이방. 아래쪽은 인형 선반 자리라 소품을 두지 않는다
  playroom: {
    sky: "from-rose-100 via-orange-50 to-amber-50",
    hills: ["#fde68a", "#fed7aa"],
    light: "sunCloud",
    right: null,
  },
  // 말랑말랑 코끼리: 물 마시기 좋은 맑은 뜰. 아래쪽은 카드 자리라 소품을 두지 않는다
  garden: {
    sky: "from-sky-200 via-cyan-50 to-lime-50",
    hills: ["#bbf7d0", "#86efac"],
    light: "sunCloud",
    right: null,
  },
  // 기우뚱 시소: 놀이터 풀밭. 아래쪽은 친구들이 기다리는 자리라 소품을 두지 않는다 (가까운 풀밭은 놀이가 그린다)
  park: {
    sky: "from-sky-300 via-sky-100 to-amber-50",
    hills: ["#c9f2b0", "#a5e08c"],
    light: "sun",
    right: null,
  },
  // 숫자 미끄럼틀: 맑은 하늘에 숫자가 떠 있다. 아래쪽은 물이라 소품을 두지 않고, 해는 구름 위 친구에 가려서 두지 않는다
  slides: {
    sky: "from-sky-300 via-sky-100 to-cyan-50",
    hills: ["#c9f2b0", "#a5e08c"],
    light: null,
    right: null,
  },
  // 몇 마리일까? (숨바꼭질): 숨는 곳(풀밭 · 가을 밭 · 눈밭 · 바닷가)은 놀이가 그리므로 하늘만 쓴다.
  // 해는 묻는 말풍선에 가려지므로 두지 않는다
  hide: {
    sky: "from-sky-300 via-sky-100 to-sky-50",
    hills: ["#d3efbd", "#bfe5a4"],
    light: null,
    right: null,
  },
  // 잠꾸러기 숫자: 밤에서 아침으로 바뀌는 하늘과 땅을 놀이가 화면 끝까지 그린다
  wake: {
    sky: "from-indigo-950 to-indigo-400",
    hills: ["#3c4683", "#2f3a72"],
    light: null,
    right: null,
    plain: true,
  },
  // 아이스크림 하나 더: 가게가 선 곳마다 다른 하늘과 땅을 놀이가 화면 끝까지 그린다
  scoop: {
    sky: "from-sky-200 to-sky-50",
    hills: ["#ffeec2", "#ffe0a3"],
    light: null,
    right: null,
    plain: true,
  },
  // 첨벙첨벙 목욕탕: 타일 벽을 놀이가 화면 끝까지 그린다
  bath: {
    sky: "from-[#d3f0ee] to-[#bfe6ec]",
    hills: ["#a9d9df", "#8ccad3"],
    light: null,
    right: null,
    plain: true,
  },
  // 와르르 친구 탑: 판마다 바뀌는 다섯 곳의 하늘과 땅을 놀이가 화면 끝까지 그린다
  tower: {
    sky: "from-[#a9dcff] to-[#d8f1ff]",
    hills: ["#dcf3d0", "#c4ebae"],
    light: null,
    right: null,
    plain: true,
  },
  // 쑥쑥 콩나무: 판마다 바뀌는 다섯 곳의 하늘과 땅을 놀이가 화면 끝까지 그린다
  beans: {
    sky: "from-[#8fd0fb] to-[#eefaff]",
    hills: ["#d5f0c4", "#b9e4a0"],
    light: null,
    right: null,
    plain: true,
  },
  // 딱 맞게 태워요: 아래쪽은 정류장이라 소품을 두지 않는다
  station: {
    sky: "from-indigo-100 via-sky-50 to-orange-50",
    hills: ["#d9f99d", "#a7f3d0"],
    light: "sun",
    right: null,
  },
};

/** 천천히 흘러가는 구름 */
function DriftCloud({ top, size, delay, duration }: { top: string; size: string; delay: number; duration: number }) {
  return (
    <div
      className="drift absolute left-0 opacity-80"
      style={{ top, fontSize: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
    >
      <svg viewBox="0 0 100 60" width="1.6em" height="1em" aria-hidden>
        <path
          d="M18 52 C 4 52 2 34 16 32 C 14 18 32 12 42 22 C 48 6 74 8 76 26 C 92 26 96 50 80 52 Z"
          fill="#fff"
        />
      </svg>
    </div>
  );
}

export const Background = memo(function Background({ scene = "sky" }: { scene?: Scene }) {
  const sp = SCENES[scene];
  if (sp.plain) return <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${sp.sky}`} />;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-b ${sp.sky}`} />
      <div className="floaty absolute -left-10 top-10 h-40 w-64 rounded-full bg-white/60 blur-md" />
      <div className="floaty-slow absolute right-[-40px] top-24 h-32 w-56 rounded-full bg-white/50 blur-md" />
      <DriftCloud top="14%" size="3.5rem" delay={-8} duration={46} />
      <DriftCloud top="30%" size="2.4rem" delay={-30} duration={62} />
      {/* 해 · 달 (누르면 웃는다) */}
      {sp.light && (
        <div className="floaty-slow absolute right-4 top-[5.5rem] opacity-90 sm:top-24 short:right-[30%] short:top-2">
          <Prop
            emoji={sp.light === "moon" ? "🌙" : "☀️"}
            base={sp.light === "moon" ? "sleepy" : "idle"}
            className="text-6xl short:text-5xl"
          />
          {sp.light === "sunCloud" ? (
            <span className="absolute -bottom-3 -left-6 text-4xl">
              <Glyph emoji="☁️" />
            </span>
          ) : null}
        </div>
      )}
      {scene === "dusk" ? (
        <>
          <span className="twinkle absolute left-[12%] top-[18%] text-2xl">
            <Glyph emoji="⭐" />
          </span>
          <span className="twinkle absolute left-[48%] top-[9%] text-xl" style={{ animationDelay: "0.8s" }}>
            <Glyph emoji="🌟" />
          </span>
          <span className="twinkle absolute right-[22%] top-[30%] text-2xl" style={{ animationDelay: "1.6s" }}>
            <Glyph emoji="⭐" />
          </span>
        </>
      ) : null}
      {/* 언덕 두 겹 */}
      <svg
        className="absolute bottom-0 left-0 h-32 w-full short:h-20"
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d="M0 50 C 60 20 120 30 190 48 C 260 66 320 26 400 40 L400 100 L0 100 Z" fill={sp.hills[0]} />
        <path d="M0 74 C 80 52 160 58 230 70 C 300 82 350 60 400 66 L400 100 L0 100 Z" fill={sp.hills[1]} />
      </svg>
      {sp.right ? (
        <div className="absolute bottom-2 right-2 flex items-end gap-1 opacity-90 sm:bottom-3 sm:right-3">{sp.right}</div>
      ) : null}
    </div>
  );
});

/** 첫 방문에서 고른 놀이가 아직 준비되지 않은 경우. 연결이 없어도 이미 받은 놀이로 돌아갈 수 있다. */
export function GameLoading({ game, failed, onHome }: { game: GameId; failed: boolean; onHome: () => void }) {
  const meta = GAME_META[game];
  const [offline, setOffline] = useState(() => navigator.onLine === false);
  useEffect(() => {
    if (!failed) return;
    const sync = () => setOffline(navigator.onLine === false);
    sync();
    window.addEventListener("offline", sync);
    window.addEventListener("online", sync);
    return () => {
      window.removeEventListener("offline", sync);
      window.removeEventListener("online", sync);
    };
  }, [failed]);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-sky-200 to-amber-50 p-4 text-center short:gap-2">
      <span className="rounded-3xl border-4 border-white p-3 text-6xl shadow-md short:text-4xl" style={{ background: meta.bg }}>
        <Glyph emoji={meta.emoji} />
      </span>
      <div role="status" className="break-keep">
        <p className="text-2xl">{meta.title}</p>
        <p className="text-lg text-slate-600">{failed ? "놀이를 불러오지 못했어요" : "놀이를 준비하고 있어요"}</p>
        {failed && <p>{offline ? "인터넷에 연결되면 다시 열 수 있어요." : "연결을 확인한 뒤 새로고침해 주세요."}</p>}
      </div>
      <div className="flex gap-3 text-xl">
        <button className="pressable rounded-2xl bg-white px-5 py-3 shadow" onClick={onHome}>처음으로</button>
        {/* 같은 주소의 모듈은 브라우저가 실패까지 기억한다. 페이지를 새로 열어야 다시 요청한다. */}
        {failed && !offline && (
          <button className="pressable rounded-2xl bg-sky-600 px-5 py-3 text-white shadow" onClick={() => window.location.reload()}>새로고침</button>
        )}
      </div>
    </div>
  );
}

/* ---------- 상단 바 ---------- */
export function TopBar({
  onHome,
  stars,
  title,
  emoji,
  right,
  shortTitle = true,
}: {
  onHome?: () => void;
  stars: StarMeter;
  title?: string;
  emoji?: string;
  right?: ReactNode;
  /** false 면 낮은 가로 화면에서 제목을 비운다 (그 자리에 놀이가 말풍선을 놓는다) */
  shortTitle?: boolean;
}) {
  return (
    <div className="relative z-10 flex items-center justify-between px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="flex items-center gap-3">
        {onHome ? (
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={onHome}
            aria-label="홈으로"
            className="pressable flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-[0_5px_0_0_rgba(0,0,0,0.12)] sm:h-16 sm:w-16 sm:text-4xl"
          >
            <Glyph emoji="🏠" />
          </motion.button>
        ) : null}
        {title ? (
          <div
            className={`hidden items-center gap-2 rounded-2xl bg-white/80 px-4 py-2 text-xl text-slate-700 shadow sm:flex sm:text-2xl ${shortTitle ? "" : "short:hidden"}`}
          >
            {emoji ? <Glyph emoji={emoji} className="text-2xl" /> : null}
            <span>{title}</span>
          </div>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {right}
        <StarJar meter={stars} />
      </div>
    </div>
  );
}

/* ---------- 별 항아리 ---------- */

/**
 * 다음 선물까지 채우는 별 칸 (아이는 숫자보다 칸이 차는 걸 보고 안다).
 * 칸 수는 친구가 늘수록 5·10·15·20 으로 늘고, 열 칸 틀처럼 한 줄에 열 칸(5칸 + 5칸)씩 놓는다
 * (15칸이면 열 칸 + 다섯 칸 두 줄). 별이 들어오면 막 찬 칸이 톡 튀고,
 * 한 칸만 남으면 빈 칸과 끝의 선물 상자가 두근거린다.
 */
export function StarGauge({
  meter,
  big = false,
  onDark = false,
  className = "",
}: {
  meter: StarMeter;
  big?: boolean;
  /** 진한 바탕 위 (빈 칸을 반투명 흰색으로) */
  onDark?: boolean;
  className?: string;
}) {
  const { fill, goal, done } = meter;
  const almost = !done && fill === goal - 1;
  const rows: number[][] = [];
  for (let start = 0; start < goal; start += 10) rows.push([start, start + 5].filter((g) => g < goal));
  const twoRows = rows.length > 1;
  const height = big
    ? twoRows
      ? "h-10 sm:h-12 short:h-8"
      : "h-6 sm:h-7 short:h-5"
    : twoRows
      ? "h-7 sm:h-9"
      : "h-4 sm:h-5";
  const empty = onDark ? "bg-white/45" : "bg-slate-200";
  return (
    <div className={`flex items-center ${big ? "gap-2" : "gap-1"} ${className}`}>
      <div className={`flex min-w-0 flex-1 flex-col gap-[3px] ${height}`}>
        {rows.map((groups, r) => (
          <div key={r} className="flex min-h-0 flex-1 gap-[5px]">
            {groups.map((start) => {
              const n = Math.min(5, goal - start);
              return (
                <div key={start} className="flex gap-px" style={{ flex: n }}>
                  {Array.from({ length: n }, (_, j) => {
                    const i = start + j;
                    const on = done || i < fill;
                    const just = !done && i === fill - 1;
                    const next = almost && i === fill;
                    return (
                      <motion.span
                        key={i}
                        className={`flex-1 rounded-[3px] ${on ? "bg-gradient-to-b from-yellow-300 to-amber-400 shadow-[inset_0_-2px_0_rgba(180,83,9,0.25)]" : next ? "bg-amber-200" : empty}`}
                        animate={just ? { scale: [1, 1.5, 1] } : next ? { opacity: [1, 0.35, 1] } : {}}
                        transition={
                          just ? { duration: 0.45, delay: 0.1 } : next ? { duration: 0.9, repeat: Infinity } : undefined
                        }
                      />
                    );
                  })}
                </div>
              );
            })}
            {/* 아랫줄이 다섯 칸뿐이면 윗줄과 칸 크기를 맞춘다 */}
            {twoRows && groups.length < 2 ? <div style={{ flex: 5 }} /> : null}
          </div>
        ))}
      </div>
      <motion.span
        className={`inline-block leading-none ${big ? "text-3xl sm:text-4xl short:text-2xl" : "text-xl sm:text-3xl"}`}
        animate={almost ? { scale: [1, 1.3, 1], rotate: [0, -10, 10, 0] } : {}}
        transition={almost ? { duration: 0.9, repeat: Infinity } : undefined}
      >
        <Glyph emoji={done ? "🎉" : "🎁"} />
      </motion.span>
    </div>
  );
}

/** 위쪽의 별 항아리: 별이 날아와 들어가는 곳. 모은 별 전체 수는 옆에 작게 */
export function StarJar({ meter }: { meter: StarMeter }) {
  return (
    <motion.div
      key={meter.total}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }}
      transition={{ duration: 0.5 }}
      id="star-jar"
      aria-label={`별 ${meter.total}개`}
      className="flex h-14 items-center gap-1.5 rounded-2xl bg-white px-2 shadow-[0_5px_0_0_rgba(0,0,0,0.12)] sm:h-16 sm:gap-2 sm:px-3"
    >
      <span className="flex items-center gap-0.5">
        <Glyph emoji="⭐" className="text-xl leading-none sm:text-3xl" />
        <span className="hidden min-w-[1.5ch] text-center text-lg text-amber-500 min-[400px]:inline sm:text-2xl">
          {meter.total}
        </span>
      </span>
      <StarGauge meter={meter} className="w-[clamp(8rem,36vw,13rem)]" />
    </motion.div>
  );
}

/* ---------- 큰 숫자 ---------- */
export function BigNumeral({
  n,
  className = "",
  outline = true,
}: {
  n: number;
  className?: string;
  outline?: boolean;
}) {
  return (
    <span
      className={`inline-block font-bold leading-none ${outline ? "text-outline" : ""} ${className}`}
      style={{
        color: n > 0 ? NUM_COLORS[(n - 1) % NUM_COLORS.length] : "#94a3b8",
        textShadow: "0 4px 0 rgba(0,0,0,0.12)",
      }}
    >
      {n}
    </span>
  );
}

/* ---------- 점 패턴 (수량 시각화) ---------- */
export function Dots({
  n,
  color,
  size = 14,
}: {
  n: number;
  color?: string;
  size?: number;
}) {
  const c = color ?? NUM_COLORS[(n - 1) % NUM_COLORS.length];
  // 5개가 넘으면 5개씩 줄을 맞춰서 (열 묶음이 눈에 보이게)
  const layout =
    n > 5 ? "grid grid-cols-5 gap-1" : "flex flex-wrap items-center justify-center gap-1.5";
  return (
    <div className={layout}>
      {Array.from({ length: n }).map((_, i) => (
        <span
          key={i}
          className="inline-block rounded-full border-2 border-white shadow"
          style={{ width: size, height: size, background: c }}
        />
      ))}
    </div>
  );
}

/* ---------- 말풍선 ---------- */
export function SpeechBubble({
  children,
  className = "",
  tail = "left",
  tailAt,
}: {
  children: ReactNode;
  className?: string;
  tail?: "left" | "bottom";
  /** 아래로 난 꼬리의 자리 (말풍선 왼쪽 끝에서 px 이나 CSS 값). 없으면 가운데 */
  tailAt?: number | string;
}) {
  return (
    <div
      className={`relative rounded-3xl border-4 border-white bg-white/95 px-5 py-3 text-slate-700 shadow-lg ${className}`}
    >
      {children}
      {tail === "left" ? (
        <span className="absolute -left-4 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[14px] border-r-[18px] border-y-transparent border-r-white" />
      ) : (
        <span
          className="absolute -bottom-4 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[18px] border-x-transparent border-t-white"
          style={tailAt === undefined ? undefined : { left: tailAt }}
        />
      )}
    </div>
  );
}

/* ---------- 라운드 성공 배너 ---------- */
export function WinBanner({
  emoji,
  n,
  label,
  praise,
  stars = n,
}: {
  emoji: string;
  n: number;
  label: string; // "세 개"
  praise: string;
  /** 아래에 늘어놓는 별의 수 (없으면 n 개. 숨은 숫자 찾기는 찾은 개수만큼) */
  stars?: number;
}) {
  return (
    <motion.div
      initial={{ scale: 0.3, opacity: 0, y: 40 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.5, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
    >
      <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-300 bg-white/95 px-8 py-6 text-center shadow-2xl short:gap-0.5 short:rounded-3xl short:border-4 short:px-5 short:py-2">
        <div className="text-2xl text-amber-500 sm:text-3xl short:text-lg">{praise}</div>
        <div className="flex items-center gap-4 short:gap-2">
          <Glyph emoji={emoji} mood="cheer" className="text-6xl sm:text-7xl short:text-4xl" />
          <BigNumeral n={n} className="text-8xl sm:text-9xl short:text-6xl" />
        </div>
        <div className="text-3xl text-slate-700 sm:text-4xl short:text-xl">{label}!</div>
        <div className="mt-1 flex max-w-[18rem] flex-wrap justify-center gap-1.5 sm:max-w-sm sm:gap-2 short:mt-0 short:max-w-md short:gap-1">
          {Array.from({ length: stars }).map((_, i) => (
            <motion.span
              key={i}
              className={`inline-block leading-none ${stars > 10 ? "text-2xl sm:text-3xl short:text-lg" : "text-3xl sm:text-4xl short:text-xl"}`}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 400 }}
            >
              <Glyph emoji="⭐" />
            </motion.span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ---------- 안내 듣는 중 ---------- */
export function ListenChip({ text = "잘 들어 봐!" }: { text?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: [1, 1.06, 1] }}
      transition={{ scale: { duration: 0.9, repeat: Infinity } }}
      className="flex items-center gap-2 rounded-full border-4 border-white bg-violet-100 px-5 py-2 text-2xl text-violet-600 shadow"
    >
      <Glyph emoji="👂" className="text-3xl" />
      <span>{text}</span>
    </motion.div>
  );
}

/* ---------- 막 눌렀을 때 배너 ---------- */
export function SlowBanner({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.6, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
    >
      <div className="flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-sky-300 bg-white/95 px-8 py-6 text-center shadow-2xl">
        <motion.span
          className="inline-block text-7xl leading-none sm:text-8xl"
          animate={{ x: [0, 12, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Glyph emoji="🐢" mood="sleepy" />
        </motion.span>
        <div className="text-3xl text-sky-600 sm:text-4xl">천천히, 하나씩!</div>
        <div className="text-xl text-slate-500 sm:text-2xl">{text}</div>
      </div>
    </motion.div>
  );
}

/* ---------- 게임 화면 프레임 ---------- */
/** 도전 판 테두리에서 반짝이는 별 자리 (화면 가장자리, %) */
const CHALLENGE_SPARKS: [number, number][] = [
  [3, 14],
  [96, 10],
  [2, 52],
  [97, 46],
  [5, 90],
  [94, 88],
  [30, 2],
  [68, 1],
  [50, 97],
];

/**
 * 도전 판: 화면 가장자리가 금빛으로 반짝이고 작은 별들이 둘레에서 깜빡인다.
 * 판이 시작될 때(on 이 켜질 때) 짧은 북소리 "두구두구 둥!" (판을 누르는 데는 걸리지 않는다)
 */
function ChallengeFrame({ on }: { on: boolean }) {
  useEffect(() => {
    if (on) playDrumRoll();
  }, [on]);
  return (
    <AnimatePresence>
      {on ? (
        <motion.div
          key="challenge"
          className="pointer-events-none absolute inset-0 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          aria-hidden
        >
          <motion.div
            className="absolute inset-1 rounded-[1.75rem] border-[6px] border-amber-300 short:border-4"
            style={{ boxShadow: "0 0 18px 4px rgba(251,191,36,0.7), inset 0 0 18px 4px rgba(251,191,36,0.5)" }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
          {CHALLENGE_SPARKS.map(([x, y], i) => (
            <motion.span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-xl sm:text-2xl short:text-base"
              style={{ left: `${x}%`, top: `${y}%` }}
              animate={{ scale: [0.4, 1.15, 0.4], opacity: [0.25, 1, 0.25], rotate: [0, 25, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.17, ease: "easeInOut" }}
            >
              <Glyph emoji="✨" />
            </motion.span>
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function GameFrame({
  children,
  scene,
  buddy = true,
  challenge = false,
}: {
  children: ReactNode;
  scene?: Scene;
  /** 왼쪽 아래에 같이 노는 친구를 보여 줄지 */
  buddy?: boolean;
  /** 지금 판이 도전 판 (처음 오른 단계의 첫 판): 반짝이는 테두리와 북소리 */
  challenge?: boolean;
}) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background scene={scene} />
      {buddy ? <GameBuddy /> : null}
      {children}
      <ChallengeFrame on={challenge} />
    </div>
  );
}

/* ---------- 부모님용 버튼 (길게 누르기) ---------- */
/** 이만큼 누르고 있어야 열린다 (아이가 톡 눌러서는 안 열리게. 1.5초는 길어서 2026-12-19 에 줄였다) */
const PARENT_PRESS_MS = 800;

/**
 * "부모님용 · 길게 누르기" 버튼을 누르고 있으면 onOpen (그다음 부모님 확인 문제가 나온다).
 * 홈의 설정과 "오늘은 여기까지" 화면의 잠금 풀기가 같이 쓴다
 */
export function ParentPress({ label, onOpen }: { label: string; onOpen: () => void }) {
  const timer = useRef<number | null>(null);
  const [pressing, setPressing] = useState(false);

  const start = () => {
    setPressing(true);
    timer.current = window.setTimeout(() => {
      setPressing(false);
      timer.current = null;
      onOpen();
    }, PARENT_PRESS_MS);
  };
  const end = () => {
    setPressing(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => end, []);

  return (
    <button
      onPointerDown={start}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex items-center gap-2 overflow-hidden rounded-full bg-white/70 px-3 py-1.5 text-sm text-slate-500 shadow"
      aria-label={`${label} (길게 누르기)`}
    >
      <Glyph emoji="⚙️" className="text-lg" />
      <span>부모님용 · 길게 누르기</span>
      {pressing ? (
        <motion.span
          className="absolute inset-0 rounded-full bg-violet-300/40"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: PARENT_PRESS_MS / 1000, ease: "linear" }}
          style={{ transformOrigin: "left" }}
        />
      ) : null}
    </button>
  );
}
