import { useRef } from "react";
import type { GameProps } from "../types";
import { roundAsked, roundWrong } from "../lib/stats";

export interface RoundReport {
  /**
   * 새 판이 시작됐다 (판의 계획에서 같이 하는 판인지 적어 둔다). 판이 시작하는 effect 에서 부른다.
   * asked: 이 판에서 묻는 수 (부모님 기록의 숫자별 기록에 쓴다. 수를 묻지 않는 놀이는 없음)
   */
  start: (guided: boolean, asked?: number) => void;
  /**
   * 한참 가만히 있어서 힌트를 받았다. 이 판에서 처음 어려워한 것일 때만 알린다.
   * asked: 한 판에 여러 수를 차례로 묻는 놀이에서 그때 묻던 수 (그 판은 이 수를 물은 판으로 적힌다. miss 도 같다)
   */
  idle: (asked?: number) => void;
  /** 틀렸다. 앞서 힌트만 받았으면 한 번 더 알린다 (App 이 봐준 힌트를 그때 어려워한 것으로 바꾼다) */
  miss: (asked?: number) => void;
  /**
   * 틀리게 골랐다 (부모님 기록의 숫자별 기록에만 쓰고, 판의 결과는 miss 가 알린다).
   * expected: 그때 맞는 수 (없으면 start 에서 알린 수)
   */
  wrong: (picked: number, expected?: number) => void;
  /** 판을 끝냈다: 어려워한 적이 없으면 한 번에 맞힌 것, 같이 하는 판이면 그 판을 끝낸 것을 알린다 */
  win: () => void;
  /** 이번 판에서 힌트를 받았거나 틀린 적이 있다 */
  troubled: () => boolean;
}

/**
 * 한 판의 결과를 App 에 알린다 (onResult). 판마다 어려워한 것은 한 번만, 힌트와 틀림은 따로 알린다.
 * 같이 하는 판에서는 힌트·틀림을 알리지 않고, 끝났을 때 "guided" 만 알린다 (단계 기록에 넣지 않게).
 */
export function useRoundReport(onResult: GameProps["onResult"]): RoundReport {
  const cb = useRef(onResult);
  cb.current = onResult;
  const state = useRef<"" | "idle" | "miss">("");
  const guided = useRef(false);
  const api = useRef<RoundReport | null>(null);
  if (!api.current) {
    api.current = {
      start: (g, asked) => {
        state.current = "";
        guided.current = g;
        if (asked !== undefined) roundAsked(asked);
      },
      idle: (asked) => {
        if (guided.current || state.current !== "") return;
        state.current = "idle";
        if (asked !== undefined) roundAsked(asked);
        cb.current(false, "idle");
      },
      miss: (asked) => {
        if (guided.current || state.current === "miss") return;
        const afterIdle = state.current === "idle";
        state.current = "miss";
        if (asked !== undefined) roundAsked(asked);
        cb.current(false, afterIdle ? "idleMiss" : undefined);
      },
      wrong: (picked, expected) => {
        if (!guided.current) roundWrong(picked, expected);
      },
      win: () => {
        if (guided.current) cb.current(true, "guided");
        else if (state.current === "") cb.current(true);
      },
      troubled: () => state.current !== "",
    };
  }
  return api.current;
}
