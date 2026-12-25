import { useEffect, useState, type ComponentType } from "react";
import type { GameId } from "../lib/data";
import type { GameProps, Screen } from "../types";

type Game = ComponentType<GameProps>;

// 설치할 때는 서비스 워커가 모두 저장한다. 실행할 때는 고른 놀이만 읽고 해석한다.
const GAMES: Record<GameId, () => Promise<{ default: Game }>> = {
  tap: () => import("../games/TapCountGame"),
  howmany: () => import("../games/HowManyGame"),
  stairs: () => import("../games/StairGame"),
  bubbles: () => import("../games/BubbleGame"),
  find: () => import("../games/FindGame"),
  elevator: () => import("../games/ElevatorGame"),
  dial: () => import("../games/DialGame"),
  share: () => import("../games/ShareGame"),
  bus: () => import("../games/BusGame"),
  fair: () => import("../games/FairGame"),
  croc: () => import("../games/CrocGame"),
  dentist: () => import("../games/DentistGame"),
  blocks: () => import("../games/BlockStairGame"),
  bears: () => import("../games/BearsGame"),
  photo: () => import("../games/PhotoGame"),
  dolls: () => import("../games/DollGame"),
  hidden: () => import("../games/HiddenGame"),
  race: () => import("../games/RaceGame"),
  pattern: () => import("../games/PatternGame"),
  squish: () => import("../games/SquishGame"),
  seesaw: () => import("../games/SeesawGame"),
  hideseek: () => import("../games/HideSeekGame"),
  compare: () => import("../games/CompareGame"),
  wake: () => import("../games/WakeGame"),
  scoop: () => import("../games/ScoopGame"),
  bath: () => import("../games/BathGame"),
  tower: () => import("../games/TowerGame"),
  beans: () => import("../games/BeanGame"),
};

export function isGame(s: Screen): s is GameId {
  return s in GAMES;
}

/** 앞 화면이 사라지는 동안(빙글빙글은 시작 안내 중에) 다음 놀이를 준비한다. */
export function useGame(screen: Screen) {
  const [result, setResult] = useState<{ id: GameId; Game: Game | null } | null>(null);
  useEffect(() => {
    if (!isGame(screen)) return;
    let active = true;
    GAMES[screen]().then(
      (module) => { if (active) setResult({ id: screen, Game: module.default }); },
      () => { if (active) setResult({ id: screen, Game: null }); },
    );
    // 뒤로 가거나 다른 놀이를 골랐으면 뒤늦게 도착해도 열지 않는다.
    return () => { active = false; };
  }, [screen]);

  const current = result?.id === screen ? result : null;
  return {
    Game: current?.Game,
    failed: current?.Game === null,
  };
}
