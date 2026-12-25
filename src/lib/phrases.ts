/*
 * 앱이 말하는 모든 문장을 한곳에 모은 카탈로그.
 * - 게임 코드는 문장을 직접 만들지 않고 P.* 를 쓴다.
 * - allPhrases() 가 나올 수 있는 모든 문장을 열거하고, scripts/gen-voice.ts 가 이것으로 음성 파일을 만든다.
 * - 이름·수가 들어간 문장은 억양이 자연스럽도록 문장 통째로 만들고,
 *   칭찬처럼 아무 문장 뒤에나 붙는 말은 따로 만들어 이어서 재생한다 (조합 수가 터지지 않게).
 */
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAPS,
  ALBUMS,
  ANIMALS,
  BEAN_MOST,
  BEAR_NAMES,
  BEAR_THINGS,
  BEAR_VOICES,
  BUS_KINDS,
  BUS_MAX,
  COUNT_WORDS,
  CYCLE_ORDER,
  DENTIST_MAX,
  ELEVATOR_TOP,
  DIAL_KEYS,
  DIAL_KEY_NAMES,
  FAIR_LEVELS,
  FLOW_RULES,
  GAME_META,
  HIDDEN_LEVELS,
  HIDE_MOST,
  HOWMANY_FRIENDS,
  HOWMANY_GIFTS,
  HOWMANY_LEVELS,
  HOWMANY_THEMES,
  ITEMS,
  LAUNDRY_COLORS,
  LAUNDRY_KINDS,
  MAX_NUMBER,
  ORDINAL_WORDS,
  PORORO_COUNT,
  PORORO_GUESTS,
  PRAISES,
  SCENE_MAX,
  SEESAW_FRIENDS,
  BATHER_NAMES,
  SLOW_PHRASES,
  SQUISH_LEVELS,
  SQUISH_PAIR,
  TOWER_FRIENDS,
  STAIR_TOP,
  STICKERS,
  conj,
  copula,
  counterPhrase,
  numeralName,
  obj,
  randomInt,
  residentOf,
  starPhrase,
  subj,
  topic,
  withIt,
  type BusKind,
  type CountItem,
  type CycleReason,
  type DialKey,
  type GameId,
  type HowManyTheme,
  type StairDir,
} from "./data";
import type { ComparePlace } from "./compare";
import { ANIMAL_VOICES, SOUND_NAMES, soundOf, voiceKey, voiceOf, type Voice } from "./voices";

/** 쑥쑥 콩나무의 콩들은 작고 종알거리는 목소리 */
export const BEAN_VOICE: Voice = "small";

/** 이어서 말할 문장들 (앞에서부터 차례로) */
export type Line = string[];

/**
 * 이름이 친구 이름인 놀이 ("배고픈 악어") · 하는 것이 아니라 타는 시소와 미끄럼틀 · 주문하는 말인 아이스크림 하나 더:
 * "하러 가자" 를 붙이지 않는다
 */
const FRIEND_NAMED: GameId[] = ["croc", "bears", "dolls", "squish", "seesaw", "find", "scoop"];

/** 누가 도와줄까?에서 견주는 말: 둘 가운데 · 셋 가운데 */
const COMPARE_WORDS: Record<ComparePlace, readonly [string, string]> = {
  bridge: ["더 긴", "제일 긴"],
  apple: ["키가 더 큰", "키가 제일 큰"],
  hole: ["더 작은", "제일 작은"],
  launch: ["더 무거운", "제일 무거운"],
  balloon: ["더 가벼운", "제일 가벼운"],
  raft: ["등이 더 넓은", "등이 제일 넓은"],
};

/* ---------- 문장 ---------- */

function cycleName(game: GameId) {
  const name = GAME_META[game].title;
  return { name, bang: name.endsWith("?") ? "" : "!" }; // "몇 개 줄까?!" 가 되지 않게
}

export const P = {
  /** 셈말: 하나, 둘, 셋 … */
  count: (n: number) => COUNT_WORDS[n - 1],

  /* 공통 */
  /** "사과 세 개!" */
  itemCount: (item: CountItem, n: number) => `${item.name} ${counterPhrase(n, item.counter)}!`,
  tapAgain: "천천히, 하나씩 눌러 봐!",

  /* 톡톡 세기 */
  tapIntro: (item: CountItem) => `${item.name} 몇 ${item.counter}? 하나씩 눌러 봐!`,

  /* 몇 개 줄까 (친구마다 하나씩: 비가 오면 우산, 눈이 오면 모자, 하늘로 갈 때는 풍선) */
  howManyScene: { rain: "비가 온다!", snow: "눈이 온다!", balloon: "풍선 타고 날아가자!" } as Record<HowManyTheme, string>,
  /** "우산 몇 개 줄까?" */
  howManyAsk: (gift: CountItem) => `${gift.name} 몇 ${gift.counter} 줄까?`,
  /** 벌써 가진 친구가 있을 때: "우산 몇 개 더 줄까?" */
  howManyMore: (gift: CountItem) => `${gift.name} 몇 ${gift.counter} 더 줄까?`,
  howManyTent: "텐트에 몇 명 숨었을까?",
  /** 텐트 문이 열렸을 때 (친구 목소리) */
  howManyPeek: "까꿍!",
  /** 못 받은 친구 (친구 목소리) */
  howManyMe: (gift: CountItem) => `나도 ${gift.name} 줘!`,
  /** 친구보다 많이 줬을 때: "어? 우산이 남네!" */
  howManyLeft: (gift: CountItem) => `어? ${subj(gift.name)} 남네!`,
  /** 모두 하나씩 받았을 때 ("우산 세 개!" 다음에) */
  howManyFit: ["딱 맞아!", "모두 하나씩!"],

  /* 세어서 숫자 고르기 (치과 놀이도 같이 쓴다) */
  countTogether: "같이 세어 볼까?",
  right: "맞았어요!",
  wrongCountTogether: "음, 다시 같이 세어 볼까?",
  sameColor: "이제 같은 색 숫자를 눌러 봐!",
  lookAndPress: "천천히 보고, 숫자를 눌러 봐!",

  /* 나눠 주기 (동물이 말하는 문장은 동물 목소리) */
  feedAsk: (food: CountItem, n: number) => `${food.name} ${counterPhrase(n, food.counter)} 주세요!`,
  guestHello: (name: string) => `${subj(name)} 놀러 왔어!`,
  feedThanks: (food: CountItem, n: number) => `냠냠, ${food.name} ${counterPhrase(n, food.counter)}! 고마워!`,
  pressGreen: "다 줬으면 초록 버튼을 눌러 줘!",
  shareIntro: "친구가 달라는 만큼 쏙쏙 나눠 주자!",
  /** "너무 많아요! 두 개 빼 주세요!" (동물 목소리) */
  shareTooMany: (n: number, counter: string) => `너무 많아요! ${counterPhrase(n, counter)} 빼 주세요!`,
  /** "너무 적어요! 한 개 더 주세요!" (동물 목소리) */
  shareTooFew: (n: number, counter: string) => `너무 적어요! ${counterPhrase(n, counter)} 더 주세요!`,

  /* 거품 팡팡 */
  bubbleIntro: "거품을 톡톡 터뜨리면서 같이 세어 보자!",
  bubbleAgain: "천천히, 하나씩 터뜨려 봐!",
  bubbleDone: (n: number) => `와! ${COUNT_WORDS[n - 1]}까지 다 셌어요!`,

  /* 숫자 미끄럼틀 (숫자를 부르는 말은 셈말 count "셋" 과 numeral "삼" 을 그대로 쓴다) */
  /** 숫자 이름만: "삼" */
  numeral: (n: number) => numeralName(n),
  /** 놀이에 들어와 첫 판에만 */
  slideIntro: "부르는 숫자를 눌러 줘!",
  /** 한참 가만히 있을 때 */
  slideGlow: "반짝이는 숫자를 눌러 봐!",
  /** 새로 오른 단계에서 새 숫자를 처음 보여 줄 때 ("새 숫자다! 십이!") */
  slideNew: "새 숫자다!",

  /** 숨은 숫자 찾기에서 다른 숫자를 눌렀을 때: "이건 숫자 일이야." */
  findWrong: (n: number) => `이건 숫자 ${copula(numeralName(n))}.`,
  hereMaybe: "여기 있을까?",
  lookSlowly: "천천히 봐!",

  /* 숨은 숫자 찾기 */
  /** "숫자 일을 모두 찾아보자!" */
  hiddenAsk: (n: number) => `숫자 ${obj(numeralName(n))} 모두 찾아보자!`,
  /** "세 개 숨어 있어!" */
  hiddenCount: (k: number) => `${counterPhrase(k, "개")} 숨어 있어!`,
  /** "숫자 일을 다 찾았다!" */
  hiddenWin: (n: number) => `숫자 ${obj(numeralName(n))} 다 찾았다!`,

  /* 딩동 엘리베이터 (손님이 말하는 문장은 동물 목소리) */
  /** "사자가 탔어요!" */
  elevatorBoard: (name: string) => `${subj(name)} 탔어요!`,
  /** 손님: "오 층 눌러 주세요!" */
  elevatorAsk: (floor: number) => `${numeralName(floor)} 층 눌러 주세요!`,
  /** 손님 (외우기): 층을 말하지 않는다 */
  elevatorAskHome: "우리 집에 데려다 줘!",
  /** 손님: "우리 집은 오 층이에요!" */
  elevatorHomeIs: (floor: number) => `우리 집은 ${numeralName(floor)} 층이에요!`,
  /** 층을 지나며 세는 말: 일, 이, 삼 … */
  elevatorCount: (floor: number) => numeralName(floor),
  /**
   * 여러 층을 한 번에 이어 세는 말: "일 이 삼 … 십", "십일 십이 … 십오".
   * 쉼표를 넣으면 층마다 길게 쉬어서 오히려 느려진다
   */
  elevatorCountRun: (from: number, to: number) => range(from, to).map(numeralName).join(" "),
  /** "오 층입니다!" */
  elevatorArrive: (floor: number) => `${numeralName(floor)} 층입니다!`,
  /** 다른 층에서 문이 열렸을 때: "여기는 삼 층, 토끼네 집이야!" */
  elevatorVisit: (floor: number, name: string) => `여기는 ${numeralName(floor)} 층, ${name}네 집이야!`,
  /** 손님 */
  elevatorNotHere: "여기가 아니에요!",
  /** 손님: 집에 도착해서 (번갈아 말한다) */
  elevatorThanks: ["우리 집이다! 고마워!", "도착! 데려다 줘서 고마워!"],
  /** 친구네 집에 놀러 가는 손님 (뽀로로 친구) */
  elevatorVisitThanks: "친구네 집이다! 고마워!",

  /* 깡충깡충 계단 (층의 숫자와 이웃 소개는 딩동 엘리베이터와 함께 쓴다) */
  stairIntro: (dir: StairDir) =>
    dir === "up" ? "한 층씩 올라가며 편지를 배달하자!" : "한 층씩 내려가며 편지를 배달하자!",
  /** "삼 층 다음은?" (올라갈 때) · "삼 층 아래는?" (내려갈 때) */
  stairAsk: (floor: number, dir: StairDir) => `${numeralName(floor)} 층 ${dir === "up" ? "다음은" : "아래는"}?`,
  stairChoose: "편지에 적힌 숫자를 눌러 줘!",
  stairGlow: "반짝이는 편지를 눌러 줘!",
  stairThanks: "편지 고마워!",

  /* 숫자 따라 누르기 (버튼은 한 자리씩 읽는다: 12 → 일, 이) */
  /** 버튼 이름: "일", "영", "별", "샵" */
  dialKey: (k: DialKey) => DIAL_KEY_NAMES[k],
  /** "삼을 눌러줘!" */
  dialPress: (k: DialKey) => `${obj(DIAL_KEY_NAMES[k])} 눌러줘!`,
  /** 두 자리는 한 문장으로: "일과 이를 눌러줘!" */
  dialPressTwo: (a: DialKey, b: DialKey) => `${conj(DIAL_KEY_NAMES[a])} ${obj(DIAL_KEY_NAMES[b])} 눌러줘!`,
  /** 누를 번호 전체. 세 자리부터는 버튼 이름을 이어서 말하고 마지막에 "삼을 눌러줘!" */
  dialAsk: (keys: DialKey[]): Line =>
    keys.length === 2
      ? [P.dialPressTwo(keys[0], keys[1])]
      : [...keys.slice(0, -1).map(P.dialKey), P.dialPress(keys[keys.length - 1])],
  /** 말풍선에 보여 줄 글: "일, 이, 삼을 눌러줘!" (한 자리는 "일을 눌러줘!") */
  dialAskText: (keys: DialKey[]) =>
    keys.length === 1
      ? P.dialPress(keys[0])
      : keys.length === 2
        ? P.dialPressTwo(keys[0], keys[1])
        : `${keys.slice(0, -1).map(P.dialKey).join(", ")}, ${P.dialPress(keys[keys.length - 1])}`,
  dialHowTo: "전화기 숫자를 똑같이 눌러 봐!",
  dialWrong: "어? 다른 버튼이네! 지우기를 눌러 볼까?",
  dialEraseFirst: "먼저 지우기를 눌러 봐!",
  dialErased: "잘 지웠어!",
  dialNotYet: "아직 다 안 눌렀어!",
  /** 다 누른 뒤 한참 가만히 있거나 숫자를 더 누를 때 (다 누른 순간에는 말하지 않는다) */
  dialPressCall: "초록 전화 버튼을 눌러 봐!",
  /** 전화를 받은 동물 친구 (동물 목소리) */
  dialHello: (name: string) => `여보세요? 나 ${copula(name)}! 전화해 줘서 고마워!`,

  /* 딱 맞게 태워요 (직접 태워 본 뒤에 남은 자리나 기다리는 친구 수를 알려 준다) */
  busArrive: (kind: BusKind) => (kind === "bus" ? "빵빵! 버스가 왔어요!" : "칙칙폭폭! 기차가 왔어요!"),
  busAsk: "빈자리에 딱 맞게 친구를 골라 줘!",
  /** 다른 친구가 먼저 몇 자리에 타 있을 때 */
  busAskTaken: "먼저 탄 친구가 있어요! 남은 자리만큼 태워 줘!",
  busPressGo: "다 골랐으면 출발 버튼을 눌러 줘!",
  busPickFirst: "먼저 탈 친구를 골라 줘!",
  busRoom: (n: number) => `어? 아직 ${counterPhrase(n, "자리")}가 남았네!`,
  busMore: "친구를 더 태워 줘!",
  busFull: "어? 자리가 다 찼네!",
  busWait: (kind: BusKind, n: number) =>
    `${counterPhrase(n, "명")}은 다음 ${kind === "bus" ? "버스" : "기차"}를 타자!`,
  busReturn: "기다리는 친구를 톡 눌러 줘!",
  busCountSeats: "빈자리를 같이 세어 볼까?",
  busSameFriends: "친구도 똑같이 골라 줘!",
  /** 다 타고 나서: "딱 맞아요! 친구 세 명!" */
  busFit: (n: number) => `딱 맞아요! 친구 ${counterPhrase(n, "명")}!`,
  busGo: (kind: BusKind) => (kind === "bus" ? "부릉부릉, 출발!" : "칙칙폭폭, 출발!"),

  /* 똑같이 나눠요 ("쿠키 네 개!" 는 톡톡 세기의 문장을 같이 쓴다. 친구가 말하는 문장은 동물 목소리) */
  /** 놀이에 들어와 첫 판에만: "똑같이 나눠요!" 뒤에 "도넛 네 개!" 가 이어진다 */
  fairIntro: "똑같이 나눠요!",
  /** 바구니의 먹을 것을 눌렀을 때 (한 판에 한 번) */
  fairWho: "누구에게 줄까?",
  /** 한참 가만히 있거나 하나도 안 주고 버튼을 눌렀을 때 */
  fairHowTo: "친구를 눌러서 하나씩 나눠 줘!",
  /** 다 나눠 주고 가만히 있을 때 */
  fairPressGreen: "다 나눴으면 초록 버튼을 눌러 줘!",
  /** 적게 받은 친구 (동물 목소리) */
  fairFewer: "나는 조금밖에 없어요!",
  /** 많이 받은 친구 (동물 목소리) */
  fairMore: "나는 너무 많아요!",
  /** 다 나눠 줬는데 똑같지 않을 때, 두 번째부터 */
  fairFix: "많이 받은 친구 걸 적게 받은 친구한테 줘!",
  /** 똑같이 줬지만 아직 남았을 때 */
  fairLeft: "아직 남았어요! 모두 나눠 줘!",
  /** 똑같이 나눴을 때 친구가 (동물 목소리): 둘이면 "나도 두 개, 너도 두 개! 똑같아요!", 셋이면 "우리 모두 두 개씩! 똑같아요!" */
  fairSame: (friends: number, each: number) =>
    friends === 2
      ? `나도 ${counterPhrase(each, "개")}, 너도 ${counterPhrase(each, "개")}! 똑같아요!`
      : `우리 모두 ${counterPhrase(each, "개")}씩! 똑같아요!`,

  /* 배고픈 악어 (악어가 말하는 문장은 악어 목소리) */
  /** 놀이에 들어와 첫 판에만 */
  crocIntro: "배고픈 악어가 왔어요! 더 많은 쪽을 줘!",
  /** 다음 판부터 */
  crocAsk: "어느 쪽이 더 많아?",
  /** 한참 가만히 있을 때 */
  crocHowTo: "더 많은 쪽을 눌러 줘!",
  /** 적은 쪽을 눌렀을 때 악어가 */
  crocHungry: "에이, 배고파~",
  /** 많은 쪽을 다 먹고 악어가 (하나를 골라 말한다) */
  crocYum: ["냠냠! 맛있다!", "와, 많다! 냠냠!", "배불러! 고마워!"],

  /*
   * 치과 놀이 (같이 세기 · "이제 같은 색 숫자를 눌러 봐!" 는 몇 개 줄까의 문장을 같이 쓴다).
   * 판마다 의사 선생님 치료 → 칫솔 양치 → 치료 … 번갈아 한다
   */
  /** 놀이에 들어와 첫 판에만 (첫 판은 치료) */
  dentistIntro: "하마가 아~ 했어요! 썩은 이가 몇 개일까?",
  /** 치료하는 판을 시작할 때 (병아리가 의사 선생님) */
  dentistAskTreat: "의사 선생님이 치료해 줄게! 썩은 이가 몇 개일까?",
  /** 양치하는 판을 시작할 때 */
  dentistAskBrush: "이번엔 칫솔로 쓱싹! 썩은 이가 몇 개일까?",
  /** 같이 센 뒤에 다시 물을 때 */
  dentistAsk: "썩은 이가 몇 개일까?",
  /** 같이 센 뒤: "썩은 이 세 개!" */
  dentistRotten: (n: number) => `썩은 이 ${counterPhrase(n, "개")}!`,
  /** 고른 수가 모자라서 덜 닦았을 때: "썩은 이가 한 개 남았다!" */
  dentistLeft: (n: number) => `썩은 이가 ${counterPhrase(n, "개")} 남았다!`,
  /** 칫솔로 썩은 이를 다 닦고 나서 */
  dentistDone: "다 닦았다! 반짝반짝!",
  /** 의사 선생님이 썩은 이를 다 치료하고 나서 */
  dentistTreated: "다 치료했다! 반짝반짝!",

  /* 계단 만들기 (병아리가 한 칸씩 오르며 세는 "하나, 둘, 셋" 은 셈말을 같이 쓴다) */
  /** 놀이에 들어와 첫 판에만 */
  blockIntro: "별을 따러 올라가자! 작은 것부터 놓아 줘!",
  /** 다음 판부터 */
  blockAsk: "작은 것부터 놓아 줘!",
  /** 한참 가만히 있을 때 */
  blockHowTo: "제일 작은 걸 눌러 줘!",
  /** 너무 높은 기둥을 놓아서 병아리가 턱에 막혔을 때 */
  blockTooHigh: "너무 높아서 못 올라가! 더 작은 걸 줘!",
  /* 내려오는 판 (가장 높은 기둥 위에서 땅의 별까지: 큰 것부터) */
  /** 놀이에 들어온 첫 판, 또는 올라가는 판 다음에 */
  blockDownIntro: "별을 따러 내려가자! 큰 것부터 놓아 줘!",
  blockDownAsk: "큰 것부터 놓아 줘!",
  blockDownHowTo: "제일 큰 걸 눌러 줘!",
  /** 너무 낮은 기둥을 놓아서 병아리가 못 내려갈 때 */
  blockTooLow: "너무 낮아서 못 내려가! 더 큰 걸 줘!",
  /** 별을 땄을 때 (하나를 골라 말한다) */
  blockStar: ["별을 땄다!", "야호, 별을 땄다!"],

  /*
   * 곰 세 마리 (곰이 말하는 문장은 그 곰의 목소리: 아빠 곰은 굵게, 엄마 곰은 다정하게, 아기 곰은 높게)
   */
  /** 놀이에 들어와 첫 판에만, 첫 물음 앞에 */
  bearsIntro: "곰 세 마리가 왔어요!",
  /** 곰의 물건 고르기: "아빠 곰 그릇은 어느 거야?" */
  bearsAsk: (bear: string, thing: string) => `${bear} ${topic(thing)} 어느 거야?`,
  /** 물건의 주인 곰 고르기: "이 그릇은 누구 거야?" */
  bearsWhose: (thing: string) => `이 ${topic(thing)} 누구 거야?`,
  /** 한참 가만히 있을 때 (물건 고르기 · 주인 곰 고르기) */
  bearsHowTo: "크기가 딱 맞는 걸 눌러 줘!",
  bearsHowToOwner: "크기가 딱 맞는 곰을 눌러 줘!",
  /** 곰에게 너무 큰 것 · 너무 작은 것을 줬을 때 곰이 */
  bearsTooBig: "너무 커요!",
  bearsTooSmall: "너무 작아요!",
  /** 세 마리 모두 딱 맞는 것을 받았을 때 */
  bearsDone: "모두 딱 맞아요!",

  /* 단체 사진 찰칵 (가려진 친구가 말하는 문장은 동물 목소리) */
  /** 놀이에 들어와 첫 판에만 */
  photoIntro: "단체 사진을 찍어요! 키 작은 친구부터 눌러 줘!",
  /** 다음 판부터 */
  photoAsk: "키 작은 친구부터 눌러 줘!",
  /** 한참 가만히 있을 때 */
  photoHowTo: "제일 작은 친구를 눌러 봐!",
  /** 키 큰 친구 뒤에 서서 얼굴이 가려진 친구가 (동물 목소리) */
  photoHidden: "안 보여요!",
  /** 두 번째 가려졌을 때부터 병아리가 */
  photoRule: "키 작은 친구가 앞에 서야 모두 보여!",
  /** 모두 보이게 서서 사진을 찍을 때 */
  photoSnap: "찰칵! 모두 보여요!",

  /* 달리기 시합 (다른 친구를 눌렀을 때 그 친구가 하는 말은 동물 목소리) */
  /** 놀이에 들어와 첫 판에만 */
  raceIntro: "달리기 시합을 해요! 초록 버튼을 눌러 줘!",
  /** 다음 판부터 · 한참 안 누를 때 */
  raceReady: "준비~ 초록 버튼을 눌러 줘!",
  /** 초록 버튼을 눌러 출발할 때 */
  raceGo: "땅!",
  /** 맨 앞 친구가 결승선에 닿아 모두 멈출 때 */
  raceStop: "그대로 멈춰!",
  /** "첫 번째!" (메달을 걸 때 · 세어 줄 때) */
  raceRank: (k: number) => `${ORDINAL_WORDS[k - 1]}!`,
  /** 가장 빠른 친구 · 가장 느린 친구만 묻는 단계 */
  raceAskFastest: "가장 빠른 친구는 누구야?",
  raceAskSlowest: "가장 느린 친구는 누구야?",
  /** "두 번째로 빠른 친구는 누구야?" (차례로 모두 물을 때의 첫 물음 "첫 번째로 빠른 친구는 누구야?" 도 이 말) */
  raceAskNth: (k: number) => `${ORDINAL_WORDS[k - 1]}로 빠른 친구는 누구야?`,
  /** 뒤에서부터: "두 번째로 느린 친구는 누구야?" */
  raceAskNthSlow: (k: number) => `${ORDINAL_WORDS[k - 1]}로 느린 친구는 누구야?`,
  /** 차례로 모두 물을 때 두 번째 물음부터는 짧게: "두 번째는?" */
  raceAskNext: (k: number) => `${ORDINAL_WORDS[k - 1]}는?`,
  /** 다른 친구를 눌렀을 때 그 친구가 (동물 목소리): "나는 세 번째로 빨라!" · 느린 친구를 묻는 중이면 "나는 두 번째로 느려!" */
  raceMine: (k: number) => `나는 ${ORDINAL_WORDS[k - 1]}로 빨라!`,
  raceMineSlow: (k: number) => `나는 ${ORDINAL_WORDS[k - 1]}로 느려!`,
  /** 또 헤맬 때, 병아리가 세어 주기 전에 (느린 친구를 묻는 중이면 뒤에서부터) */
  raceCount: "앞에서부터 같이 세어 보자!",
  raceCountBack: "뒤에서부터 같이 세어 보자!",
  /** "두 번째로 느린 친구" 를 맞혔을 때 (빠른 차례가 아니라서 "네 번째!" 하고 외치면 헷갈린다) */
  raceRight: "맞았어!",
  /** 메달을 다 걸고 시상대로 갈 때 */
  raceToPodium: "상 받으러 가자!",
  /** 모두 시상대에 올랐을 때 */
  raceDone: "모두 잘 달렸어!",

  /* 빨래 널기 (규칙 이어가기) */
  /** 놀이에 들어와 첫 판에, 병아리가 줄을 짚어 빈 집게에 닿으면 ("다음엔 뭘 널까?" 대신) */
  patternIntro: "규칙대로 이어서 널어 줘!",
  /** 옷 이름 · 색 이름 ("티셔츠", "빨강"): 바구니에서 넌 옷이 집게에 걸릴 때, 줄의 옷을 눌렀을 때 */
  patternWord: (name: string) => name,
  /** 병아리가 실로폰 박자로 줄을 짚어 빈 집게에 닿으면 (끝에 이어 널 때) */
  patternAsk: "다음엔 뭘 널까?",
  /** 줄 가운데가 비어 있을 때 */
  patternAskGap: "빈 곳엔 뭘 널까?",
  /** 줄을 다 채웠을 때 (줄 끝까지 실로폰 가락이 한 번 지나가는 동안) */
  patternDone: "규칙대로 다 널었어!",

  /* 말랑말랑 코끼리 (모양이 바뀌어도 양은 그대로) */
  /** 놀이에 들어와 첫 판 · 둘이 처음 나온 판 · 다음 판부터 */
  squishIntro: "코끼리가 목이 마르대! 물컵을 눌러 줘!",
  squishIntroPair: "둘 다 목이 마르대! 물컵을 눌러 줘!",
  squishDrink: "물컵을 눌러 줘!",
  /** 물을 다 마시고 나서 */
  squishPress: "코끼리를 꾹 눌러 봐!",
  /** 꾹 눌러서 모양이 바뀌었을 때 */
  squishTall: "쭈욱! 길쭉해졌다!",
  squishFlat: "꾸욱! 납작해졌다!",
  squishAsk: "배 속에 물이 몇 컵 있을까?",
  /** 고른 수보다 물이 많을 때 (배 속에 남았다) · 적을 때 (따를 물이 없다) */
  squishLeft: "배 속에 물이 남았네! 빈 컵을 눌러 줘!",
  squishDry: "어? 물이 없네! 빈 컵을 눌러서 치워 줘!",
  /** 다 따라서 몇 컵인지 보였을 때 (칭찬 대신 이 말 하나만) */
  squishSame: (n: number) => `꾹 눌러도 그대로 ${counterPhrase(n, "컵")}!`,
  /** 누른 다음에 한 컵을 더 마시거나 재채기로 한 컵이 나왔을 때 (코끼리가 하는 말 · 병아리가 하는 말) */
  squishMore: "한 컵 더 마실래!",
  squishSneeze: "에취!",
  squishOut: "어? 한 컵이 나왔네!",
  /** 늘거나 준 판에서 다 따랐을 때 */
  squishNow: (n: number) => `이제 ${counterPhrase(n, "컵")}이야!`,
  /** 코끼리 둘: 누가 더 많이 마셨는지 */
  squishWho: "누가 더 많이 마셨을까?",
  squishBoth: (n: number) => `모양은 달라도 똑같이 ${counterPhrase(n, "컵")}!`,
  squishWinner: (name: string) => `${name} 코끼리가 더 많이 마셨네!`,

  /* 기우뚱 시소 (수를 말하지 않는다. 타는 친구가 하는 말은 동물 목소리) */
  /** 놀이에 들어와 첫 판에만 */
  seesawIntro: "시소 타자! 양쪽에 똑같이 태워 줘!",
  /** 다음 판부터, 그리고 한참 가만히 있을 때 */
  seesawAsk: "똑같이 태워 줘!",
  /** 또 가만히 있거나 거듭 다르게 태워서 태울 친구가 빛날 때 · 같이 하는 판 */
  seesawGlow: "반짝이는 친구를 태워 줘!",
  /** 시소가 한쪽으로 쿵 내려갔을 때 무거운 쪽 친구들이 (동물 목소리) */
  seesawMore: "우리가 더 많아!",
  /** 한 명씩 태우다가 너무 많이 태웠을 때, 마지막에 탄 친구가 (동물 목소리) */
  seesawOff: "나 내릴래!",
  /** 양쪽이 똑같아서 시소가 평평해졌을 때 (칭찬 대신 이 말 하나만. 하나를 골라 말한다) */
  seesawSame: ["똑같다!", "와, 똑같다!"],

  /* 몇 마리일까 (숨바꼭질. 숨은 친구가 하는 말은 그 친구 목소리) */
  /** 놀이에 들어와 첫 판에만, 친구들이 숨는 동안 */
  hideIntro: "꼭꼭 숨어라, 머리카락 보일라!",
  /** 다 숨은 다음 */
  hideAsk: "몇 마리일까?",
  /** 뽀로로 친구들이 숨은 판: "뽀로로 친구 몇 명일까?" */
  hideAskPororo: `${PORORO_COUNT.name} 몇 ${PORORO_COUNT.counter}일까?`,
  /** 집에 사는 친구까지 물을 때 */
  hideAll: "모두 몇 마리일까?",
  /** 다 숨은 다음 다 같이 한 번 (숨은 친구) */
  hideBoo: "까꿍!",
  /** 적게 불러서 아직 숨어 있을 때 (숨은 친구: 한 마리 · 여러 마리) */
  hideMe: "나도 있어!",
  hideUs: "우리도 있어!",
  /** 많이 불러서 빈 버섯이 남았을 때 */
  hideNobody: "어? 아무도 없네!",
  /** 모두 나오게 해서 같이 셀 때 */
  hideGiveUp: "못 찾겠다, 꾀꼬리!",
  /** 다 세고 맞는 숫자가 빛날 때 */
  hideGlow: "반짝이는 숫자를 눌러 봐!",
  /** 딱 한 마리 숨은 판을 맞혔을 때 */
  hideOne: "한 마리 찾았다!",

  /* 누가 도와줄까 (길이 · 키 · 크기 · 무게 · 넓이 견주기. 모두 병아리가 말한다) */
  /** 새로운 곳에 왔을 때: 하고 싶은 일 */
  compareWish: {
    bridge: "개울을 건너고 싶어!",
    apple: "사과를 따고 싶어!",
    hole: "공이 굴에 들어갔어!",
    launch: "저 위로 올라가고 싶어!",
    balloon: "연이 나무에 걸렸어!",
    raft: "둘이 같이 건너고 싶어!",
  } satisfies Record<ComparePlace, string>,
  /** 어떤 친구를 부를지: 둘 가운데 "더 긴", 셋 가운데 "제일 긴" */
  compareWord: (place: ComparePlace, many: boolean) => COMPARE_WORDS[place][many ? 1 : 0],
  compareAsk: (place: ComparePlace, many: boolean) => `${COMPARE_WORDS[place][many ? 1 : 0]} 친구를 불러 줘!`,
  /** 무엇을 견줄지 말해 주지 않는 단계 */
  compareWho: "누가 도와줄까?",
  /** 또 가만히 있어서 부를 친구가 빛날 때 · 같이 하는 판 */
  compareGlow: "반짝이는 친구를 불러 줘!",
  /** 된 까닭 (칭찬 대신 이 말 하나만) */
  compareRight: {
    bridge: "길어서 닿았다!",
    apple: "키가 커서 닿았다!",
    hole: "작아서 쏙 들어갔다!",
    launch: "무거워서 슝 올라갔다!",
    balloon: "가벼워서 둥실 떴다!",
    raft: "넓어서 같이 탔다!",
  } satisfies Record<ComparePlace, string>,
  /** 안 되는 까닭 */
  compareWrong: {
    bridge: "짧아서 안 닿아!",
    apple: "키가 작아서 안 닿아!",
    hole: "커서 안 들어가!",
    launch: "가벼워서 안 올라가!",
    balloon: "무거워서 안 떠!",
    raft: "좁아서 같이 못 타!",
  } satisfies Record<ComparePlace, string>,

  /* 잠꾸러기 숫자 (부르는 말은 count 와 elevatorCount 를 쓴다) */
  /** 놀이에 들어와 첫 판에만, 숫자들이 하품하고 잠드는 동안 */
  wakeIntro: "부르는 숫자를 깨워 줘!",
  /** 모두 깨어나 해가 떴을 때 */
  wakeMorning: "꼬끼오! 아침이다!",

  /* 아이스크림 하나 더 (콘에 몇 덩이인지는 count 로 말한다) */
  /** 똑같이 담긴 콘에 한 덩이를 얹을 때 · 뺄 때 (만든 다음에 "넷!") */
  scoopMore: "하나 더!",
  scoopLess: "하나 빼기!",
  /** 빈 콘에 처음부터 쌓을 때 */
  scoopMoreThan: "친구보다 하나 더!",
  scoopLessThan: "친구보다 하나 적게!",
  /** 눌러야 할 것이 빛날 때 */
  scoopGlow: "반짝이는 걸 눌러 봐!",
  /** 판의 끝에 다 같이 먹고 나서 (손님 목소리) */
  scoopThanks: "잘 먹었습니다!",
  /* 첨벙첨벙 목욕탕 (몇이 되었는지는 count 로 말한다) */
  /** 친구가 한 명 들어오려 할 때 · 나가려 할 때. 누르기 전에는 이 말 하나만 한다 */
  bathMore: "하나 더!",
  bathLess: "하나 빼기!",
  /** 놀이에 들어와 첫 판에만 */
  bathIntro: "몇 번 오리가 둥둥 뜰까?",
  /** 판을 마치고 물속 친구가 하는 말 */
  bathAhh: "어허, 시원하다!",
  /* 와르르 친구 탑 (탑이 몇이 되었는지 · 문이 몇 층짜리인지는 count 로 말한다) */
  /** 놀이에 들어와 첫 판에만 */
  towerIntro: "친구 탑을 문에 딱 맞춰 줘!",
  /** 발판을 눌렀을 때 */
  towerMore: "하나 더!",
  towerLess: "하나 빼기!",
  /** 맨 위 친구가 하는 말: 과일이 높다 · 문이 낮다 (한 판에 한 번씩만) */
  towerShort: "안 닿아!",
  towerTall: "너무 높아!",
  /** 한참 가만히 있을 때 · 눌러야 할 발판이 빛날 때 */
  towerAsk: "하나 더 할까, 하나 뺄까?",
  towerGlow: "반짝이는 걸 눌러 봐!",
  /** 판의 끝에 탑이 무너질 때 */
  towerFall: "와르르!",
  /* 쑥쑥 콩나무 (모두 몇인지는 count 로 말한다) */
  /** 놀이에 들어와 첫 판에만: 아무 데서나 가르기 · 침대에 맞춰 가르기 · 숫자에 맞춰 가르기 · 모으기 */
  beanFree: "콩들을 나눠서 재워 줘!",
  beanBeds: "침대에 딱 맞게 나눠 줘!",
  beanSigns: "숫자만큼 나눠서 재워 줘!",
  beanJoin: "콩들을 깨워서 잎을 꽉 채워 줘!",
  /** 한쪽을 먼저 말할 때: "둘이랑" + "셋" */
  beanAnd: (n: number) => withIt(COUNT_WORDS[n - 1]),
  /** 침대가 없어서 · 잎에 자리가 없어서 병아리 머리 위에 떨어진 콩이 (한 판에 한 번씩만) */
  beanNoBed: "내 침대는?",
  beanNoSeat: "내 자리는?",
  /** 한참 가만히 있어서 눌러야 할 것이 빛날 때 */
  beanGlow: "반짝이는 걸 눌러 봐!",
  /** 콩나무가 꼭대기에 닿았을 때 */
  beanTop: "꼭대기다!",

  /* 인형 속 인형 */
  /** 놀이에 들어와 첫 판에만 */
  dollIntro: "인형 속에 인형이 쏙쏙! 작은 인형부터 차례로 넣어 줘!",
  /** 다음 판부터, 그리고 한참 가만히 있을 때 */
  dollAsk: "누구 속에 쏙 들어갈까?",
  /** 건너뛴 작은 인형이 큰 인형을 담지 못하고 통 튕겨 나올 때 (처음부터 다시 한다) */
  dollTight: "앗, 작은 인형 속에는 안 들어가요! 다시 해 보자!",
  /** 또 가만히 있어서 딱 맞는 인형이 빛날 때 */
  dollGlow: "반짝이는 인형을 눌러 봐!",
  /** 모두 넣고 나서 */
  dollDone: "쏙쏙 다 들어갔다!",

  /* 홈 */
  greetings: ["안녕! 같이 숫자 세어 볼까?", "삐약! 오늘도 재미있게 놀자!", "하나, 둘, 셋! 준비됐어?"],
  missedYou: "다시 왔구나! 보고 싶었어!",
  buddyWaiting: (yesterday: boolean, name: string) =>
    `${yesterday ? "어제" : "지난번에"} 만난 ${subj(name)} 기다리고 있었어!`,
  todayStars: (n: number) =>
    n <= MAX_NUMBER ? `오늘 ${starPhrase(n)} 모았어! 더 놀자!` : "오늘 별을 아주 많이 모았어! 더 놀자!",
  buddyPlay: (name: string) => `${name}도 같이 놀자!`,

  /* 스티커북 */
  moreStars: "별을 더 모으면 만날 수 있어요!",
  stickerHop: (name: string) => `${name}, 폴짝!`,
  stickerName: (name: string) => `${name}!`,
  countScene: "같이 세어 보자!",
  friendsTotal: (n: number) => `친구들이 모두 ${COUNT_WORDS[n - 1]}!`,

  /* 오늘은 여기까지 */
  bye: (stars: number, newFriends: string[]): Line => {
    const out = ["오늘은 여기까지!"];
    if (stars > 0) {
      out.push(stars <= MAX_NUMBER ? `${starPhrase(stars)}나 모았어!` : "별을 아주 많이 모았어!");
      if (newFriends.length === 1) out.push(`새 친구 ${newFriends[0]}도 만났지?`);
      else if (newFriends.length > 1) out.push("새 친구들도 만났지?");
    }
    out.push("내일 또 만나!");
    return out;
  },

  /* 새 스티커 */
  revealShiny: (name: string) => `우와! ${name} 스티커가 반짝반짝해졌어요!`,
  revealAlbum: (album: string, name: string) => `와! 새 스티커북이 열렸어요! ${album}! 첫 번째 친구는 ${name}!`,
  revealNew: (name: string) => `와! 새 친구가 왔어요! ${name}!`,
  /** 새 스티커를 보여 주기 전에, 선물 상자를 눌러 열어 보게 한다 */
  gift: "선물이 왔어요! 눌러 봐!",

  /* 레벨업 · 빙글빙글 */
  levelUp: "우와, 더 어려운 것도 해냈어!",
  cycleVariants: (game: GameId, reason: CycleReason): string[] => {
    const { name, bang } = cycleName(game);
    if (reason === "start") return [`먼저 ${name}${bang}`];
    if (reason === "idle") return [`다른 놀이 해 볼까? 이번엔 ${name}${bang}`];
    // "딱 맞게 태워요" · "몇 개 줄까?" 처럼 문장으로 된 이름이나 "배고픈 악어" 처럼 친구 이름에는 "하러 가자" 를 붙이지 않는다
    const go = /[요?]$/.test(name) || FRIEND_NAMED.includes(game) ? [] : [`${name} 하러 가자!`];
    return [`이번엔 ${name}${bang}`, `다음은 ${name}${bang}`, ...go];
  },
  cycle: (game: GameId, reason: CycleReason): string => {
    const v = P.cycleVariants(game, reason);
    return v[randomInt(0, v.length - 1)];
  },
  /** "거품 팡팡 하러 가자!" (모험에서 정류장 사이의 톡톡 세기 · 거품 팡팡으로 갈 때. cycleVariants 의 말 가운데 하나) */
  cycleGo: (game: GameId): string => `${cycleName(game).name} 하러 가자!`,

  /**
   * 모험의 갈림길에서 길을 골랐을 때: "숨은 숫자 찾기 하러 가자!" (cycleVariants 의 말 가운데 하나.
   * "하러 가자" 를 붙이지 않는 놀이는 "이번엔 배고픈 악어!" · "이번엔 몇 개 줄까?")
   */
  adventureGo: (game: GameId): string => {
    const v = P.cycleVariants(game, "next");
    return v.find((t) => t.endsWith("하러 가자!")) ?? v[0];
  },
  /**
   * 모험에서 정류장 사이의 톡톡 세기 · 거품 팡팡으로 갈 때: "거품 팡팡 하러 가자!". 두 판을 해도 판 수는 말하지 않고
   * ("두 번 하러 가자" 라고 하지 않고), "쉬어 가자" 라고도 하지 않고 놀이 이름만 말한다
   */
  adventureRest: (game: GameId): string => P.cycleGo(game),

  /* 모험 떠나기 (지도에서 하는 말. 뒤에 "먼저 몇 개 줄까?" · "이번엔 거품 팡팡!" 같은 놀이 이름을 이어서 말한다) */
  /** 지도를 고를 때 */
  adventureWhere: "어디로 모험을 떠날까?",
  /** 지도를 골랐을 때: "바다로 모험을 떠나자!" */
  adventureStartAt: (to: string): string => `${to} 모험을 떠나자!`,
  /** 하다 만 모험을 이어서 갈 때 */
  adventureResume: "모험을 이어서 가자!",
  /** 모험을 떠날 때 알을 처음 보여 주며 ("풀밭으로 모험을 떠나자! 알에서 누가 나올까?") */
  adventureEgg: "알에서 누가 나올까?",
  /**
   * 정류장을 끝낼 때마다 알에 금이 간다 (n: 끝낸 정류장 수. 둘째부터는 알 속에서 눈이 빼꼼 보인다).
   * 뒤에 "거품 팡팡 하러 가자!" 처럼 사이 놀이 이름을 이어서 말한다 ("쉬어 가자" 라고 하지 않는다)
   */
  adventureCrack: (n: number): string =>
    n <= 1 ? "쩍! 알에 금이 갔어!" : n === 2 ? "어? 알 속에 누가 있어!" : "쩍쩍! 곧 나오겠어!",
  adventureNext: "다음 정류장으로 출발!",
  adventureLast: "마지막 정류장이야!",
  /** 갈림길 앞에서: 두세 놀이 가운데 하나를 고른다 ("갈림길이야! 어느 길로 갈까?" · "마지막 정류장이야! 어느 길로 갈까?") */
  adventureFork: "갈림길이야!",
  adventureWhich: "어느 길로 갈까?",
  /** 마지막 정류장을 끝내고 둥지 앞에서: 알을 두드려 깬다 */
  adventureNest: "친구가 나오려고 해! 알을 톡톡 두드려 봐!",
  /** 알에서 나온 아기 친구의 첫인사 (아기 목소리로): "안녕! 나는 아기 펭귄이야!" */
  adventureHello: (name: string): string => `안녕! 나는 ${copula(name)}!`,
  /** 알이 깨진 뒤 병아리가 (처음 만난 친구 · 전에 만났던 친구) */
  adventureDone: "우와, 새 친구야! 모험 성공!",
  adventureDoneAgain: "우와, 또 만났네! 모험 성공!",
};

/** 알에서 나온 아기 친구의 목소리: 작고 높은 목소리 묶음 (친구마다 따로 두지 않는다) */
export const ADVENTURE_BABY_VOICE: Voice = "small";

/** 거인 친구는 크고 느긋한 목소리(big), 나머지 아기 친구는 아기 목소리 묶음(small) */
export function adventureBabyVoice(b: { giant?: boolean }): Voice {
  return b.giant ? "big" : ADVENTURE_BABY_VOICE;
}

/* ---------- 음성 파일 카탈로그 ---------- */

/** 누가 말하는지: 목소리 묶음 (lib/voices.ts) */
export type { Voice } from "./voices";

/** 어떻게 말하는지 (생성할 때 목소리 연기 지시로 쓴다) */
export type Style = "count" | "countRun" | "cheer" | "talk" | "ask";

export interface PhraseSpec {
  text: string;
  voice: Voice;
  style: Style;
  /** 자주 나오는 짧은 문장. 앱과 함께 미리 받아 둔다 (오프라인에서도 바로) */
  core: boolean;
}

/** TTS 가 그대로 읽어 버리는 기호(물결표, 따옴표, 괄호 등) */
const SPEECH_SYMBOLS = /[~∼～'"“”‘’()[\]{}*·•…_|<>^`#]/g;

/** 말할 문장 정리. 음성 파일을 찾는 열쇠로도 쓴다 */
export function cleanForSpeech(text: string): string {
  return text.replace(SPEECH_SYMBOLS, " ").replace(/\s+/g, " ").trim();
}

function uniqueBy<T>(xs: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** 음성 목록의 열쇠 (목소리 + 문장) */
export function phraseKey(p: Pick<PhraseSpec, "voice" | "text">): string {
  return voiceKey(p.voice, p.text);
}

/** 앱이 말할 수 있는 모든 문장 (같은 목소리의 같은 문장은 처음 것만) */
export function allPhrases(): PhraseSpec[] {
  const out: PhraseSpec[] = [];
  const add = (text: string, style: Style, core = false, voice: Voice = "chick") =>
    out.push({ text: cleanForSpeech(text), voice, style, core });
  /** 이 친구들이 말하는 문장: 친구들의 목소리마다 하나씩 */
  const addBy = (speakers: readonly string[], text: string, style: Style, core = false) =>
    new Set(speakers.map(voiceOf)).forEach((v) => add(text, style, core, v));
  /** 어느 동물이든 말할 수 있는 문장: 동물 목소리 네 개 모두 */
  const addAnimals = (text: string, style: Style, core = false) =>
    ANIMAL_VOICES.forEach((v) => add(text, style, core, v));

  const nums = range(1, MAX_NUMBER);
  const foods = uniqueBy(
    [...ANIMALS.map((a) => a.food), ...STICKERS.flatMap((s) => (s.food ? [s.food] : []))],
    (f) => f.name,
  );
  const names = uniqueBy(STICKERS, (s) => s.name).map((s) => s.name);
  const guests = uniqueBy(
    STICKERS.filter((s) => s.food),
    (s) => s.name,
  ).map((s) => s.name);
  const pororoNames = PORORO_GUESTS.map((g) => g.name);
  /** 이런 먹이를 좋아하는 친구들 (나눠 주기에 오는 동물 · 스티커 손님 · 뽀로로 친구) */
  const eaterNames = (match: (f: CountItem) => boolean) =>
    [...ANIMALS, ...STICKERS, ...PORORO_GUESTS].flatMap((a) => (a.food && match(a.food) ? [a.name] : []));

  // 자주 나오는 짧은 말 (미리 받아 둔다)
  nums.forEach((n) => add(P.count(n), "count", true));
  PRAISES.forEach((p) => add(p, "cheer", true));
  SLOW_PHRASES.forEach((p) => add(p, "talk", true));
  [
    P.tapAgain,
    P.countTogether,
    P.wrongCountTogether,
    P.sameColor,
    P.lookAndPress,
    P.pressGreen,
    P.shareIntro,
    P.bubbleIntro,
    P.bubbleAgain,
    P.hereMaybe,
    P.lookSlowly,
    P.missedYou,
    P.moreStars,
    P.countScene,
    P.levelUp,
    "오늘은 여기까지!",
    "새 친구들도 만났지?",
    "내일 또 만나!",
    "별을 아주 많이 모았어!",
    ...P.greetings,
  ].forEach((t) => add(t, "talk", true));
  add(P.right, "cheer", true);
  add(P.gift, "cheer", true);
  // 숫자 따라 누르기: 버튼 이름 · "삼을 눌러줘!" · 안내
  DIAL_KEYS.forEach((k) => {
    add(P.dialKey(k), "count", true);
    add(P.dialPress(k), "ask", true);
  });
  add(P.dialHowTo, "ask", true);
  add(P.dialWrong, "talk", true);
  add(P.dialEraseFirst, "talk", true);
  add(P.dialErased, "cheer", true);
  add(P.dialNotYet, "talk", true);
  add(P.dialPressCall, "cheer", true);
  CYCLE_ORDER.forEach((g) =>
    (["start", "next", "idle"] as CycleReason[]).forEach((r) =>
      P.cycleVariants(g, r).forEach((t) => add(t, "cheer", true)),
    ),
  );
  // 모험 떠나기
  [
    P.adventureResume,
    P.adventureEgg,
    ...[1, 2, 3].map((n) => P.adventureCrack(n)),
    P.adventureNext,
    P.adventureLast,
    P.adventureFork,
    P.adventureNest,
    P.adventureDone,
    P.adventureDoneAgain,
    ...ADVENTURE_MAPS.map((m) => P.adventureStartAt(m.to)),
    ...FLOW_RULES.restGames.map((g) => P.adventureRest(g)),
  ].forEach((t) => add(t, "cheer", true));
  [P.adventureWhere, P.adventureWhich].forEach((t) => add(t, "ask", true));
  // 알에서 나온 아기 친구의 첫인사 (아기 목소리: 작고 높은 목소리 묶음)
  ADVENTURE_MAPS.forEach((m) =>
    ADVENTURE_BABIES[m.id].forEach((b) => add(P.adventureHello(b.name), "cheer", true, adventureBabyVoice(b))),
  );

  // 몇 개 줄까: 우산 · 모자 · 풍선 ("풍선 세 개!" 는 물건 × 수에 있다)
  add(P.howManyTent, "ask", true);
  addBy(HOWMANY_FRIENDS, P.howManyPeek, "cheer", true);
  P.howManyFit.forEach((t) => add(t, "cheer", true));
  HOWMANY_THEMES.forEach((theme) => {
    const gift = HOWMANY_GIFTS[theme];
    add(P.howManyScene[theme], "cheer", true);
    add(P.howManyAsk(gift), "ask", true);
    add(P.howManyMore(gift), "ask", true);
    add(P.howManyLeft(gift), "talk", true);
    addBy(HOWMANY_FRIENDS, P.howManyMe(gift), "talk", true);
    if (!ITEMS.some((i) => i.name === gift.name))
      range(1, HOWMANY_LEVELS[HOWMANY_LEVELS.length - 1].max).forEach((n) => add(P.itemCount(gift, n), "cheer"));
  });

  // 물건 × 수
  ITEMS.forEach((item) => {
    add(P.tapIntro(item), "ask");
    nums.forEach((n) => add(P.itemCount(item, n), "cheer"));
  });
  nums.forEach((n) => {
    add(P.findWrong(n), "talk");
    add(P.bubbleDone(n), "cheer");
    add(P.todayStars(n), "talk");
    add(`${starPhrase(n)}나 모았어!`, "cheer");
  });
  // 숨은 숫자 찾기: "숫자 일을 모두 찾아보자!" · "세 개 숨어 있어!" · "숫자 일을 다 찾았다!"
  range(1, HIDDEN_LEVELS[HIDDEN_LEVELS.length - 1].max).forEach((n) => {
    add(P.hiddenAsk(n), "ask");
    add(P.hiddenWin(n), "cheer");
  });
  range(
    Math.min(...HIDDEN_LEVELS.map((l) => l.hide[0])),
    Math.max(...HIDDEN_LEVELS.map((l) => l.hide[1])),
  ).forEach((k) => add(P.hiddenCount(k), "talk"));
  add(P.todayStars(MAX_NUMBER + 1), "talk");

  // 딩동 엘리베이터: 층 × 그 층에 사는 친구
  addAnimals(P.elevatorAskHome, "ask", true);
  addAnimals(P.elevatorNotHere, "talk", true);
  P.elevatorThanks.forEach((t) => addAnimals(t, "cheer", true));
  range(1, ELEVATOR_TOP).forEach((f) => {
    add(P.elevatorCount(f), "count", true);
    add(P.elevatorVisit(f, residentOf(f).name), "talk");
  });
  add(P.elevatorCountRun(1, 10), "countRun");
  range(12, ELEVATOR_TOP).forEach((f) => add(P.elevatorCountRun(11, f), "countRun"));
  range(2, ELEVATOR_TOP).forEach((f) => {
    add(P.elevatorBoard(residentOf(f).name), "talk");
    addBy([residentOf(f).name, ...pororoNames], P.elevatorAsk(f), "ask");
    addBy([residentOf(f).name], P.elevatorHomeIs(f), "talk");
    add(P.elevatorArrive(f), "cheer");
  });
  range(1, SCENE_MAX).forEach((n) => add(P.friendsTotal(n), "cheer"));

  // 깡충깡충 계단: 층마다 "삼 층 다음은?" · "삼 층 아래는?", 1층 도착 (2층부터는 엘리베이터 문장에 있다)
  (["up", "down"] as StairDir[]).forEach((dir) => add(P.stairIntro(dir), "ask", true));
  range(1, STAIR_TOP - 1).forEach((f) => add(P.stairAsk(f, "up"), "ask", true));
  range(2, STAIR_TOP).forEach((f) => add(P.stairAsk(f, "down"), "ask", true));
  add(P.elevatorArrive(1), "cheer");
  add(P.stairChoose, "ask", true);
  add(P.stairGlow, "ask", true);
  addAnimals(P.stairThanks, "cheer", true);

  // 먹이 × 수 (그 먹이를 좋아하는 친구들의 목소리로)
  foods.forEach((food) => {
    const eaters = eaterNames((f) => f.name === food.name);
    nums.forEach((n) => {
      addBy(eaters, P.feedAsk(food, n), "ask");
      addBy(eaters, P.feedThanks(food, n), "cheer");
    });
  });
  guests.forEach((name) => add(P.guestHello(name), "cheer"));
  // 뽀로로와 친구들: 놀러 왔어 · 엘리베이터에 탔어요 · 전화 받기 · 세기
  PORORO_GUESTS.forEach(({ name }) => {
    add(P.guestHello(name), "cheer");
    add(P.elevatorBoard(name), "talk");
    addBy([name], P.dialHello(name), "cheer");
  });
  addBy(pororoNames, P.elevatorVisitThanks, "cheer");
  add(P.tapIntro(PORORO_COUNT), "ask");
  nums.forEach((n) => add(P.itemCount(PORORO_COUNT, n), "cheer"));

  // 숫자 따라 누르기: 두 자리 문장 (숫자만, 같은 숫자가 이어지지 않음) · 전화 받는 동물 친구
  const digits = DIAL_KEYS.filter((k) => /\d/.test(k));
  digits.forEach((a) =>
    digits.forEach((b) => {
      if (a !== b) add(P.dialPressTwo(a, b), "ask");
    }),
  );
  uniqueBy([...ANIMALS.map((a) => a.name), ...guests], (n) => n).forEach((name) =>
    addBy([name], P.dialHello(name), "cheer"),
  );

  // 딱 맞게 태워요
  BUS_KINDS.forEach((k) => {
    add(P.busArrive(k), "cheer", true);
    add(P.busGo(k), "cheer", true, "vehicle");
  });
  add(P.busAsk, "ask", true);
  add(P.busAskTaken, "ask", true);
  add(P.busPickFirst, "ask", true);
  add(P.busSameFriends, "ask", true);
  [P.busPressGo, P.busCountSeats, P.busFull, P.busMore, P.busReturn].forEach((t) => add(t, "talk", true));
  range(1, BUS_MAX - 1).forEach((n) => {
    add(P.busRoom(n), "talk");
    BUS_KINDS.forEach((k) => add(P.busWait(k, n), "talk"));
  });
  range(1, BUS_MAX).forEach((n) => add(P.busFit(n), "cheer"));

  // 똑같이 나눠요
  add(P.fairIntro, "cheer", true);
  add(P.fairWho, "ask", true);
  add(P.fairHowTo, "ask", true);
  [P.fairPressGreen, P.fairFix, P.fairLeft].forEach((t) => add(t, "talk", true));
  addAnimals(P.fairFewer, "talk", true);
  addAnimals(P.fairMore, "talk", true);
  // 친구 수 × 한 친구 몫 (단계 표에 나오는 것만)
  uniqueBy(
    FAIR_LEVELS.flat().flatMap((o) => range(o.each[0], o.each[1]).map((each) => P.fairSame(o.friends, each))),
    (t) => t,
  ).forEach((t) => addAnimals(t, "cheer", true));

  // 배고픈 악어
  add(P.crocIntro, "ask", true);
  add(P.crocAsk, "ask", true);
  add(P.crocHowTo, "ask", true);
  addBy(["악어"], P.crocHungry, "talk", true);
  P.crocYum.forEach((t) => addBy(["악어"], t, "cheer", true));

  // 치과 놀이
  add(P.dentistIntro, "ask", true);
  add(P.dentistAskTreat, "ask", true);
  add(P.dentistAskBrush, "ask", true);
  add(P.dentistAsk, "ask", true);
  add(P.dentistDone, "cheer", true);
  add(P.dentistTreated, "cheer", true);
  range(1, DENTIST_MAX).forEach((n) => add(P.dentistRotten(n), "cheer"));
  range(1, DENTIST_MAX - 1).forEach((n) => add(P.dentistLeft(n), "talk"));

  // 계단 만들기
  add(P.blockIntro, "ask", true);
  add(P.blockAsk, "ask", true);
  add(P.blockHowTo, "ask", true);
  add(P.blockTooHigh, "talk", true);
  add(P.blockDownIntro, "ask", true);
  add(P.blockDownAsk, "ask", true);
  add(P.blockDownHowTo, "ask", true);
  add(P.blockTooLow, "talk", true);
  P.blockStar.forEach((t) => add(t, "cheer", true));

  // 곰 세 마리: 곰 × 물건 · 물건의 주인 · 곰이 하는 말 (곰마다 목소리가 다르다)
  add(P.bearsIntro, "cheer", true);
  BEAR_THINGS.forEach(({ name: thing }) => {
    BEAR_NAMES.forEach((bear) => add(P.bearsAsk(bear, thing), "ask", true));
    add(P.bearsWhose(thing), "ask", true);
  });
  add(P.bearsHowTo, "ask", true);
  add(P.bearsHowToOwner, "ask", true);
  BEAR_VOICES.forEach((v) => {
    add(P.bearsTooBig, "talk", true, v);
    add(P.bearsTooSmall, "talk", true, v);
  });
  add(P.bearsDone, "cheer", true);

  // 단체 사진 찰칵
  add(P.photoIntro, "ask", true);
  add(P.photoAsk, "ask", true);
  add(P.photoHowTo, "ask", true);
  add(P.photoRule, "talk", true);
  add(P.photoSnap, "cheer", true);
  addAnimals(P.photoHidden, "talk", true);

  // 달리기 시합: "첫 번째!" · "가장 빠른 친구는 누구야?" · "두 번째로 빠른 친구는 누구야?" · "두 번째는?" · "나는 세 번째로 빨라!"
  add(P.raceIntro, "ask", true);
  add(P.raceReady, "ask", true);
  add(P.raceGo, "cheer", true);
  add(P.raceStop, "cheer", true);
  add(P.raceAskFastest, "ask", true);
  add(P.raceAskSlowest, "ask", true);
  ORDINAL_WORDS.forEach((_, i) => {
    add(P.raceRank(i + 1), "count", true);
    add(P.raceAskNth(i + 1), "ask", true);
    if (i < 3) add(P.raceAskNthSlow(i + 1), "ask", true);
    if (i > 0) add(P.raceAskNext(i + 1), "ask", true);
    addAnimals(P.raceMine(i + 1), "talk", true);
    addAnimals(P.raceMineSlow(i + 1), "talk", true);
  });
  add(P.raceCount, "talk", true);
  add(P.raceCountBack, "talk", true);
  add(P.raceRight, "cheer", true);
  add(P.raceToPodium, "cheer", true);
  add(P.raceDone, "cheer", true);

  // 빨래 널기: 옷 이름 · 색 이름은 박자에 맞춰 하나씩 이어 부른다
  add(P.patternIntro, "ask", true);
  add(P.patternAsk, "ask", true);
  add(P.patternAskGap, "ask", true);
  add(P.patternDone, "cheer", true);
  [...LAUNDRY_KINDS, ...LAUNDRY_COLORS].forEach((w) => add(P.patternWord(w.name), "count", true));

  // 말랑말랑 코끼리: 컵 수는 단계 표에 나오는 만큼만 (한 컵 늘거나 준 판까지)
  [P.squishIntro, P.squishIntroPair, P.squishDrink, P.squishPress, P.squishAsk, P.squishWho].forEach((t) =>
    add(t, "ask", true),
  );
  [P.squishTall, P.squishFlat].forEach((t) => add(t, "cheer", true));
  [P.squishLeft, P.squishDry, P.squishOut].forEach((t) => add(t, "talk", true));
  addBy(["코끼리"], P.squishMore, "ask", true);
  addBy(["코끼리"], P.squishSneeze, "cheer", true);
  SQUISH_LEVELS.forEach((lv) => {
    range(lv.min, lv.max).forEach((n) => {
      if (lv.friends === 2) add(P.squishBoth(n), "cheer");
      else if (!lv.change) add(P.squishSame(n), "cheer");
      else [n - 1, n + 1].forEach((k) => add(P.squishNow(k), "cheer"));
    });
  });
  SQUISH_PAIR.forEach((name) => add(P.squishWinner(name), "cheer"));

  // 숫자 미끄럼틀 ("삼" 과 "셋" 은 엘리베이터의 층 이름 · 셈말에 있다)
  [P.slideIntro, P.slideGlow].forEach((t) => add(t, "ask", true));
  add(P.slideNew, "cheer", true);

  // 기우뚱 시소
  [P.seesawIntro, P.seesawAsk, P.seesawGlow].forEach((t) => add(t, "ask", true));
  addBy(SEESAW_FRIENDS, P.seesawMore, "cheer", true);
  addBy(SEESAW_FRIENDS, P.seesawOff, "talk", true);
  P.seesawSame.forEach((t) => add(t, "cheer", true));

  // 몇 마리일까 (숨바꼭질)
  [P.hideIntro, P.hideAsk, P.hideAskPororo, P.hideAll, P.hideGiveUp, P.hideGlow].forEach((t) => add(t, "ask", true));
  add(P.hideNobody, "talk", true);
  add(P.hideOne, "cheer", true);
  addAnimals(P.hideBoo, "cheer", true);
  addAnimals(P.hideMe, "cheer", true);
  addAnimals(P.hideUs, "cheer", true);
  range(SCENE_MAX + 1, HIDE_MOST).forEach((n) => add(P.friendsTotal(n), "cheer"));

  // 누가 도와줄까
  (Object.keys(COMPARE_WORDS) as ComparePlace[]).forEach((place) => {
    [P.compareWish[place], P.compareAsk(place, false), P.compareAsk(place, true)].forEach((t) => add(t, "ask", true));
    add(P.compareRight[place], "cheer", true);
    add(P.compareWrong[place], "talk", true);
  });
  add(P.compareWho, "ask", true);
  add(P.compareGlow, "ask", true);

  // 잠꾸러기 숫자
  add(P.wakeIntro, "ask", true);
  add(P.wakeMorning, "cheer", true);

  // 아이스크림 하나 더
  [P.scoopMore, P.scoopLess, P.scoopMoreThan, P.scoopLessThan, P.scoopGlow].forEach((t) => add(t, "ask", true));
  add(P.scoopThanks, "cheer", true, "small");
  // 첨벙첨벙 목욕탕
  add(P.bathMore, "ask", true);
  add(P.bathLess, "ask", true);
  add(P.bathIntro, "ask", true);
  addBy(BATHER_NAMES, P.bathAhh, "cheer", true);
  // 와르르 친구 탑
  [P.towerIntro, P.towerMore, P.towerLess, P.towerAsk, P.towerGlow].forEach((t) => add(t, "ask", true));
  addBy(TOWER_FRIENDS, P.towerShort, "talk", true);
  addBy(TOWER_FRIENDS, P.towerTall, "talk", true);
  add(P.towerFall, "cheer", true);
  // 쑥쑥 콩나무
  [P.beanFree, P.beanBeds, P.beanSigns, P.beanJoin, P.beanGlow].forEach((t) => add(t, "ask", true));
  range(1, BEAN_MOST - 1).forEach((n) => add(P.beanAnd(n), "count", true));
  add(P.beanNoBed, "ask", true, BEAN_VOICE);
  add(P.beanNoSeat, "ask", true, BEAN_VOICE);
  add(P.beanTop, "cheer", true);

  // 인형 속 인형
  add(P.dollIntro, "ask", true);
  add(P.dollAsk, "ask", true);
  add(P.dollTight, "talk", true);
  add(P.dollGlow, "ask", true);
  add(P.dollDone, "cheer", true);

  // 나눠 주기: 몇 개 빼고 더 달라는 말 (먹이의 단위 × 차이)
  uniqueBy(foods, (f) => f.counter).forEach(({ counter }) => {
    const eaters = eaterNames((f) => f.counter === counter);
    nums.forEach((n) => {
      addBy(eaters, P.shareTooMany(n, counter), "talk");
      addBy(eaters, P.shareTooFew(n, counter), "ask");
    });
  });

  // 친구마다 말 앞에 붙이는 울음소리 ("멍멍!", "어흥!")
  SOUND_NAMES.forEach((name) => addBy([name], soundOf(name)!, "cheer", true));

  // 스티커 친구 이름
  names.forEach((name) => {
    add(P.buddyWaiting(true, name), "talk");
    add(P.buddyWaiting(false, name), "talk");
    add(P.buddyPlay(name), "cheer");
    add(P.stickerHop(name), "cheer");
    add(P.stickerName(name), "cheer");
    add(`새 친구 ${name}도 만났지?`, "talk");
    add(P.revealShiny(name), "cheer");
    add(P.revealNew(name), "cheer");
  });
  ALBUMS.slice(1).forEach((a) => add(P.revealAlbum(a.title, STICKERS[a.start].name), "cheer"));

  return uniqueBy(out, phraseKey);
}
