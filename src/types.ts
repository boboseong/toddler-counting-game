import type { GameId, StarMeter } from "./hooks/useProgress";

/** "adventure": 모험 떠나기의 지도 (정류장 놀이를 하는 동안에는 그 놀이의 GameId) */
export type Screen = "home" | "stickers" | "bye" | "adventure" | GameId;

/**
 * 판의 결과를 어떻게 알리는지 (onResult 의 두 번째 값, hooks/useRoundReport 가 정한다)
 * - 없음: 한 번에 맞혔다(ok) · 틀렸다(!ok)
 * - "idle": 한참 가만히 있어서 힌트를 받았다. 틀린 게 아니라서 App 이 한 번은 봐준다 (FLOW_RULES.idleForgive)
 * - "idleMiss": 힌트를 받은 판에서 이어서 틀렸다 (봐준 힌트였으면 이때 어려워한 것으로 친다)
 * - "guided": 같이 하는 판을 끝냈다 (단계 기록에 넣지 않는다)
 */
export type ResultHow = "idle" | "idleMiss" | "guided";

/** 한 판을 어떻게 낼지. 놀이가 새 판을 만들 때 plan() 으로 묻고, 그 판이 끝날 때까지 그대로 쓴다 */
export interface RoundPlan {
  /**
   * 같이 하는 판 (어려워한 바로 다음 판): 판 처음부터 도움(같이 세기 · 정답 반짝임)을 켜고,
   * 틀린 것을 눌러도 틀렸다는 반응 없이 맞는 것만 받는다. 단계 기록에 넣지 않는다
   */
  guided: boolean;
  /** 도전 판: 처음 오른 단계의 첫 판. 반짝이는 테두리와 북소리로 꾸미고, 맞히면 크게 축하한다 */
  challenge: boolean;
}

export interface GameProps {
  level: number;
  stars: StarMeter;
  /** 세는 탭 사이 최소 간격(ms). 부모 설정에서 조절 */
  tapGap: number;
  voiceOn: boolean;
  /** 문제를 푸는 놀이들에서 지금 나오는 가장 큰 수. 톡톡 세기·거품 팡팡은 여기까지 센다 */
  countMax: number;
  /** 모은 스티커 (나눠 주기·깡충깡충 계단에 손님으로 온다) */
  friends: number[];
  /** 딩동 엘리베이터: 층마다 손님을 집에 데려다 준 횟수 (자주 데려다 준 친구는 가끔 층을 말하지 않는다) */
  rides: number[];
  onRide: (floor: number) => void;
  onHome: () => void;
  onWin: () => void;
  /** 새 판을 만들 때 부른다 (같이 하는 판인지, 도전 판인지) */
  plan: () => RoundPlan;
  onResult: (ok: boolean, how?: ResultHow) => void;
}
