import { motion } from "framer-motion";
import { useEffect } from "react";
import { speak } from "../lib/audio";
import { STICKERS } from "../lib/data";
import { P } from "../lib/phrases";
import { Background, ParentPress, SpeechBubble } from "../components/ui";
import { Chick } from "../art/Chick";
import { Glyph } from "../art/Glyph";

interface Props {
  todayStars: number;
  todayStickers: number[];
  /** 부모님용 버튼을 길게 눌렀다 (부모님 확인 문제를 풀면 오늘 다시 놀 수 있다) */
  onUnlock: () => void;
}

/** 별을 이만큼까지만 그리고, 넘으면 "+n" */
const MAX_DRAWN = 12;

/**
 * 놀이 시간 알림: "오늘은 여기까지! 내일 또 만나".
 * 이 화면은 그날 하루 그대로 있다 (눌러도 처음으로 가지 않고, 앱을 다시 열어도 이 화면).
 * 부모님용 버튼을 길게 누르고 문제를 풀면 풀린다. 다음 날이 되면 저절로 처음으로 간다
 */
export default function Goodbye({ todayStars, todayStickers, onUnlock }: Props) {
  useEffect(() => {
    const say = P.bye(
      todayStars,
      todayStickers.map((i) => STICKERS[i].name),
    );
    const t = window.setTimeout(() => speak(say, { pitch: 1.2 }), 300);
    return () => window.clearTimeout(t);
  }, [todayStars, todayStickers]);

  const drawn = Math.min(todayStars, MAX_DRAWN);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden px-4 short:gap-2">
      <Background scene="dusk" />

      <div className="relative z-10 flex items-center gap-3">
        <Chick mood="sleepy" className="text-[clamp(4rem,min(18vw,16vh),7rem)] drop-shadow-lg" />
        <SpeechBubble tail="left" className="text-2xl sm:text-3xl short:py-1.5 short:text-xl">
          오늘은 여기까지!
        </SpeechBubble>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2 rounded-[2.5rem] border-8 border-yellow-200 bg-white/95 px-8 py-5 shadow-2xl short:gap-1 short:py-2">
        <div className="text-2xl text-slate-600 sm:text-3xl short:text-lg">오늘 모은 별</div>
        <div className="flex max-w-[20rem] flex-wrap justify-center gap-1 sm:max-w-md">
          {Array.from({ length: drawn }).map((_, i) => (
            <motion.span
              key={i}
              className="inline-block text-3xl leading-none sm:text-4xl short:text-2xl"
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.4 + i * 0.12, type: "spring", stiffness: 400 }}
            >
              <Glyph emoji="⭐" />
            </motion.span>
          ))}
          {todayStars > MAX_DRAWN ? (
            <span className="self-center text-2xl text-amber-500">+{todayStars - MAX_DRAWN}</span>
          ) : null}
        </div>
        <div className="text-4xl text-amber-500 sm:text-5xl short:text-3xl">{todayStars}개</div>
        {todayStickers.length > 0 ? (
          <div className="mt-1 flex items-center gap-2 text-xl text-slate-500 short:mt-0 short:text-base">
            <span>새 친구</span>
            {todayStickers.slice(-6).map((i) => (
              <Glyph key={i} emoji={STICKERS[i].emoji} mood="happy" className="text-4xl short:text-3xl" />
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative z-10 text-3xl text-violet-600 sm:text-4xl short:text-2xl">
        내일 또 만나! <Glyph emoji="👋" />
      </div>

      {/* 부모님용 (길게 누르기): 홈의 설정 버튼과 같은 모양. 오른쪽 아래에는 밤하늘 별 그림이 있어서 왼쪽 아래에 */}
      <div className="absolute bottom-3 left-4 z-10 short:bottom-1 sm:left-6">
        <ParentPress label="기록 보기 · 다시 놀기" onOpen={onUnlock} />
      </div>
    </div>
  );
}
