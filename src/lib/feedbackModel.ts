import type { GameId } from "./data";
import type { PulseDay } from "./pulseModel";

/** 의견의 종류와 모양. 놀이 앱(lib/feedback.ts)과 관리자 화면이 함께 쓴다 */

export type FeedbackKind = "hard" | "easy" | "bug" | "idea" | "etc";

export const FEEDBACK_KINDS: { id: FeedbackKind; emoji: string; label: string }[] = [
  { id: "hard", emoji: "🥵", label: "너무 어려워요" },
  { id: "easy", emoji: "😴", label: "너무 쉬워요" },
  { id: "bug", emoji: "🔧", label: "고장났어요" },
  { id: "idea", emoji: "💡", label: "이런 놀이가 있으면 좋겠어요" },
  { id: "etc", emoji: "💬", label: "그 밖에" },
];

/** 의견에 붙이는 것: 지금 단계와 최근 며칠의 하루 요약 (부모님이 체크했을 때만) */
export interface FeedbackSnapshot {
  L: Partial<Record<GameId, number>>;
  days: Record<string, PulseDay>;
}
