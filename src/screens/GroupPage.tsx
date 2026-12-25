import { motion } from "framer-motion";
import { Glyph } from "../art/Glyph";
import { Background, TopBar } from "../components/ui";
import { useLandscape } from "../hooks/useLandscape";
import type { StarMeter } from "../hooks/useProgress";
import { GAME_META, gameGroup, groupGames, type GameId, type GroupId } from "../lib/data";
import type { Screen } from "../types";

/**
 * 묶음 화면 (부모 설정의 "묶음을 누르면: 놀이 골라서"): 맨 위의 섞어서 놀기 버튼과 묶음 안 놀이 카드.
 * 🏠 은 처음 화면(묶음 카드)으로 돌아간다
 */
export default function GroupPage({
  group,
  stars,
  hidden,
  onSelect,
  onShuffle,
  onBack,
}: {
  group: GroupId;
  stars: StarMeter;
  hidden: readonly GameId[];
  onSelect: (s: Screen) => void;
  onShuffle: () => void;
  onBack: () => void;
}) {
  const g = gameGroup(group);
  const games = groupGames(group, hidden);
  const landscape = useLandscape();
  // 폰 세로는 두 칸, 태블릿 세로는 세 칸, 가로 화면은 한 줄(여섯 개까지)에
  const cols = landscape
    ? (["", "grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-4", "grid-cols-5", "grid-cols-6"][Math.min(6, games.length)] ??
      "grid-cols-6")
    : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <Background />
      <TopBar onHome={onBack} stars={stars} />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center justify-center-safe gap-4 overflow-y-auto px-4 py-3 no-scrollbar short:gap-2 short:py-1 sm:gap-6">
        <div className="flex items-center gap-2 rounded-full bg-white/85 px-5 py-1.5 text-2xl text-slate-700 shadow sm:text-3xl short:py-0.5 short:text-xl">
          <span className="flex -space-x-1">
            {games.slice(0, 3).map((x) => (
              <Glyph key={x} emoji={GAME_META[x].emoji} className="text-[0.9em]" />
            ))}
          </span>
          {g.title}
        </div>

        <motion.button
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          whileTap={{ scale: 0.96 }}
          onClick={onShuffle}
          className="pressable flex w-full max-w-4xl items-center justify-center gap-3 rounded-[2rem] border-4 border-white px-4 py-3 text-white short:rounded-2xl short:py-1.5"
          style={{ background: g.bg, boxShadow: `0 8px 0 0 ${g.shadow}55` }}
        >
          <Glyph emoji="🎲" className="wiggle text-[clamp(2.4rem,min(11vw,8vh),4rem)] drop-shadow short:text-[2rem]" />
          <span className="flex flex-col items-start">
            <span className="text-2xl sm:text-3xl short:text-xl" style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}>
              섞어서 놀기
            </span>
            <span className="text-sm opacity-90 short:hidden sm:text-base">놀이가 하나씩 섞여서 나와요</span>
          </span>
        </motion.button>

        <div className={`grid w-full max-w-4xl gap-3 sm:gap-4 short:gap-2 ${cols}`}>
          {games.map((id, i) => {
            const m = GAME_META[id];
            return (
              <motion.button
                key={id}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.06 * (i + 1), type: "spring", stiffness: 260, damping: 18 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => onSelect(id)}
                className="pressable flex min-h-[clamp(96px,min(28vw,20vh),200px)] flex-col items-center justify-center gap-1 rounded-[2rem] border-4 border-white px-2 py-2 text-white short:min-h-0 short:gap-0 short:rounded-2xl short:p-1.5 sm:p-3"
                style={{ background: m.bg, boxShadow: `0 8px 0 0 ${m.shadow}55` }}
              >
                <Glyph
                  emoji={m.emoji}
                  className="wiggle text-[clamp(2.5rem,min(11vw,8vh),5rem)] drop-shadow short:text-[2rem]"
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
                <span
                  className="break-keep text-center text-lg leading-tight min-[400px]:text-xl sm:text-2xl short:text-base"
                  style={{ textShadow: "0 2px 0 rgba(0,0,0,0.2)" }}
                >
                  {m.title}
                </span>
                <span className="hidden break-keep text-sm opacity-90 sm:block short:hidden">{m.sub}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
