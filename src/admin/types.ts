import type { FeedbackKind } from "../lib/feedbackModel";
import type { PulseDay } from "../lib/pulseModel";

/** 서버에서 받은 하루 요약 한 장 (기기 하나의 하루) */
export interface PulseDoc {
  /** 기기의 무작위 번호 */
  id: string;
  day: string;
  /** 앱 버전 */
  v: string;
  p: PulseDay;
}

export interface FeedbackDoc {
  id: string;
  k: FeedbackKind;
  g: string;
  m: string;
  e: string;
  v: string;
  ua: string;
  d: string;
  t: number;
  /** 함께 보낸 단계와 최근 요약 (JSON 글자, 없으면 "") */
  s: string;
  /** 읽음 · 메모 (관리자가 덧붙인다) */
  r?: boolean;
  n?: string;
}

/** 관리자 화면이 자료를 받고 고치는 길 (진짜 서버 또는 연습용 자료) */
export interface Backend {
  demo: boolean;
  loadPulse(fromDay: string, fresh: boolean): Promise<PulseDoc[]>;
  loadFeedback(): Promise<FeedbackDoc[]>;
  markFeedback(id: string, patch: { r?: boolean; n?: string }): Promise<void>;
  removeFeedback(id: string): Promise<void>;
  /** 이 날보다 오래된 하루 요약과 의견을 지우고 지운 수를 돌려준다 */
  removeOld(beforeDay: string): Promise<{ pulse: number; feedback: number }>;
}
