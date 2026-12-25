import type { ComparePlace } from "./compare";

export interface CountItem {
  emoji: string;
  name: string;
  counter: string; // 개, 마리, 송이 ...
}

export interface Animal {
  emoji: string;
  name: string;
  food: CountItem;
}

export interface Sticker {
  emoji: string;
  name: string;
  food?: CountItem;
}

/** 고유어 수사 (하나, 둘, 셋 ...) — 물건을 셀 때 */
export const COUNT_WORDS = [
  "하나",
  "둘",
  "셋",
  "넷",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
  "열",
  "열하나",
  "열둘",
  "열셋",
  "열넷",
  "열다섯",
  "열여섯",
  "열일곱",
  "열여덟",
  "열아홉",
  "스물",
];

/** 단위 앞에 붙는 관형형 수사 (한 개, 두 개, 세 개 ...) */
export const COUNTER_PREFIX = [
  "한",
  "두",
  "세",
  "네",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
  "열",
  "열한",
  "열두",
  "열세",
  "열네",
  "열다섯",
  "열여섯",
  "열일곱",
  "열여덟",
  "열아홉",
  "스무",
];

/** 이 앱에서 다루는 가장 큰 수 */
export const MAX_NUMBER = COUNT_WORDS.length;

/** 한자어 수사 (일, 이, 삼 ...) — 숫자 이름을 읽을 때 ("숫자 오") */
export const SINO_WORDS = [
  "일",
  "이",
  "삼",
  "사",
  "오",
  "육",
  "칠",
  "팔",
  "구",
  "십",
  "십일",
  "십이",
  "십삼",
  "십사",
  "십오",
  "십육",
  "십칠",
  "십팔",
  "십구",
  "이십", // 딩동 엘리베이터의 꼭대기 층 · 나눠 주기의 가장 많은 개수
];

/** 숫자 이름 읽기: 5 → "오" (TTS 가 숫자를 엉뚱하게 읽지 않도록 한글로 넘긴다) */
export function numeralName(n: number): string {
  return SINO_WORDS[n - 1] ?? String(n);
}

export const NUM_COLORS = [
  "#F87171", // 1
  "#FB923C", // 2
  "#4ADE80", // 3
  "#60A5FA", // 4
  "#A78BFA", // 5
  "#F472B6", // 6
  "#FBBF24", // 7
  "#2DD4BF", // 8
  "#818CF8", // 9
  "#FB7185", // 10
  "#34D399", // 11
  "#F59E0B", // 12
  "#8B5CF6", // 13
  "#EC4899", // 14
  "#06B6D4", // 15
  "#84CC16", // 16
  "#EF4444", // 17
  "#3B82F6", // 18
  "#D946EF", // 19
  "#0D9488", // 20
];

export const ITEMS: CountItem[] = [
  { emoji: "🍎", name: "사과", counter: "개" },
  { emoji: "🍌", name: "바나나", counter: "개" },
  { emoji: "🍓", name: "딸기", counter: "개" },
  { emoji: "🍊", name: "귤", counter: "개" },
  { emoji: "🍑", name: "복숭아", counter: "개" },
  { emoji: "🍒", name: "체리", counter: "개" },
  { emoji: "🥕", name: "당근", counter: "개" },
  { emoji: "🍪", name: "쿠키", counter: "개" },
  { emoji: "🍩", name: "도넛", counter: "개" },
  { emoji: "🧁", name: "컵케이크", counter: "개" },
  { emoji: "🍭", name: "사탕", counter: "개" },
  { emoji: "🍦", name: "아이스크림", counter: "개" },
  { emoji: "🎈", name: "풍선", counter: "개" },
  { emoji: "⭐", name: "별", counter: "개" },
  { emoji: "⚽", name: "공", counter: "개" },
  { emoji: "🎁", name: "선물", counter: "개" },
  { emoji: "🧸", name: "곰인형", counter: "개" },
  { emoji: "🍄", name: "버섯", counter: "개" },
  { emoji: "🚗", name: "자동차", counter: "대" },
  { emoji: "🚌", name: "버스", counter: "대" },
  { emoji: "🚀", name: "로켓", counter: "대" },
  { emoji: "✈️", name: "비행기", counter: "대" },
  { emoji: "🐤", name: "병아리", counter: "마리" },
  { emoji: "🐟", name: "물고기", counter: "마리" },
  { emoji: "🐞", name: "무당벌레", counter: "마리" },
  { emoji: "🦋", name: "나비", counter: "마리" },
  { emoji: "🐝", name: "꿀벌", counter: "마리" },
  { emoji: "🐌", name: "달팽이", counter: "마리" },
  { emoji: "🦆", name: "오리", counter: "마리" },
  { emoji: "🌼", name: "꽃", counter: "송이" },
  { emoji: "🌷", name: "튤립", counter: "송이" },
];

/** 먹이 */
const F = {
  carrot: { emoji: "🥕", name: "당근", counter: "개" },
  banana: { emoji: "🍌", name: "바나나", counter: "개" },
  cookie: { emoji: "🍪", name: "쿠키", counter: "개" },
  bamboo: { emoji: "🎋", name: "대나무", counter: "개" },
  fish: { emoji: "🐟", name: "물고기", counter: "마리" },
  apple: { emoji: "🍎", name: "사과", counter: "개" },
  berry: { emoji: "🍓", name: "딸기", counter: "개" },
  acorn: { emoji: "🌰", name: "도토리", counter: "개" },
  corn: { emoji: "🌽", name: "옥수수", counter: "개" },
  cheese: { emoji: "🧀", name: "치즈", counter: "개" },
  leaf: { emoji: "🍃", name: "나뭇잎", counter: "장" },
  meat: { emoji: "🍖", name: "고기", counter: "개" },
  grape: { emoji: "🍇", name: "포도", counter: "송이" },
  shrimp: { emoji: "🦐", name: "새우", counter: "마리" },
  flower: { emoji: "🌸", name: "꽃", counter: "송이" },
  candy: { emoji: "🍭", name: "사탕", counter: "개" },
  melon: { emoji: "🍉", name: "수박", counter: "개" },
  bug: { emoji: "🐛", name: "애벌레", counter: "마리" },
} satisfies Record<string, CountItem>;

export const ANIMALS: Animal[] = [
  { emoji: "🐰", name: "토끼", food: F.carrot },
  { emoji: "🐵", name: "원숭이", food: F.banana },
  { emoji: "🐶", name: "강아지", food: F.cookie },
  { emoji: "🐼", name: "판다", food: F.bamboo },
  { emoji: "🐱", name: "고양이", food: F.fish },
  { emoji: "🐘", name: "코끼리", food: F.apple },
  { emoji: "🐻", name: "곰", food: F.berry },
  { emoji: "🐿️", name: "다람쥐", food: F.acorn },
  { emoji: "🐔", name: "닭", food: F.corn },
  { emoji: "🐭", name: "생쥐", food: F.cheese },
  { emoji: "🐨", name: "코알라", food: F.leaf },
  { emoji: "🐷", name: "돼지", food: F.melon },
];

/**
 * 스티커. 앨범 순서대로 하나씩 열린다 (0~23 동물 친구 → 24~47 탈것 친구 → 48~71 숲속 친구).
 * food 가 있는 친구는 모은 뒤에 나눠 주기·깡충깡충 계단에 손님으로 찾아온다.
 */
export const STICKERS: Sticker[] = [
  // 1권: 동물 친구
  { emoji: "🦁", name: "사자", food: F.meat },
  { emoji: "🐰", name: "토끼", food: F.carrot },
  { emoji: "🐼", name: "판다", food: F.bamboo },
  { emoji: "🦊", name: "여우", food: F.grape },
  { emoji: "🐸", name: "개구리", food: F.bug },
  { emoji: "🐨", name: "코알라", food: F.leaf },
  { emoji: "🦄", name: "유니콘", food: F.candy },
  { emoji: "🐙", name: "문어", food: F.shrimp },
  { emoji: "🐧", name: "펭귄", food: F.fish },
  { emoji: "🦋", name: "나비", food: F.flower },
  { emoji: "🐬", name: "돌고래", food: F.fish },
  { emoji: "🦖", name: "공룡", food: F.leaf },
  { emoji: "🐢", name: "거북이", food: F.berry },
  { emoji: "🦩", name: "홍학", food: F.shrimp },
  { emoji: "🐳", name: "고래", food: F.shrimp },
  { emoji: "🦉", name: "부엉이", food: F.bug },
  { emoji: "🐯", name: "호랑이", food: F.meat },
  { emoji: "🐮", name: "소", food: F.corn },
  { emoji: "🐷", name: "돼지", food: F.melon },
  { emoji: "🐭", name: "생쥐", food: F.cheese },
  { emoji: "🦒", name: "기린", food: F.leaf },
  { emoji: "🦓", name: "얼룩말", food: F.apple },
  { emoji: "🐝", name: "꿀벌", food: F.flower },
  { emoji: "🐌", name: "달팽이", food: F.berry },
  // 2권: 탈것 친구
  { emoji: "🚗", name: "자동차" },
  { emoji: "🚌", name: "버스" },
  { emoji: "🚒", name: "소방차" },
  { emoji: "🚓", name: "경찰차" },
  { emoji: "🚑", name: "구급차" },
  { emoji: "🚜", name: "트랙터" },
  { emoji: "🚂", name: "기차" },
  { emoji: "✈️", name: "비행기" },
  { emoji: "🚁", name: "헬리콥터" },
  { emoji: "🚀", name: "로켓" },
  { emoji: "⛵", name: "돛단배" },
  { emoji: "🚲", name: "자전거" },
  { emoji: "🛵", name: "오토바이" },
  { emoji: "🚕", name: "택시" },
  { emoji: "🚚", name: "트럭" },
  { emoji: "🏎️", name: "경주용 차" },
  { emoji: "🛸", name: "비행접시" },
  { emoji: "🚠", name: "케이블카" },
  { emoji: "🚤", name: "모터보트" },
  { emoji: "🛴", name: "킥보드" },
  { emoji: "🚃", name: "전철" },
  { emoji: "🚢", name: "큰 배" },
  { emoji: "🛶", name: "카누" },
  { emoji: "🚅", name: "고속열차" },
  // 3권: 숲속 친구
  { emoji: "🐔", name: "닭", food: F.corn },
  { emoji: "🦆", name: "오리", food: F.corn },
  { emoji: "🐴", name: "말", food: F.carrot },
  { emoji: "🐑", name: "양", food: F.leaf },
  { emoji: "🐐", name: "염소", food: F.leaf },
  { emoji: "🦙", name: "라마", food: F.apple },
  { emoji: "🐿️", name: "다람쥐", food: F.acorn },
  { emoji: "🦔", name: "고슴도치", food: F.bug },
  { emoji: "🦝", name: "너구리", food: F.grape },
  { emoji: "🦦", name: "수달", food: F.fish },
  { emoji: "🐹", name: "햄스터", food: F.acorn },
  { emoji: "🦜", name: "앵무새", food: F.grape },
  { emoji: "🦚", name: "공작", food: F.corn },
  { emoji: "🦘", name: "캥거루", food: F.leaf },
  { emoji: "🐒", name: "원숭이", food: F.banana },
  { emoji: "🦥", name: "나무늘보", food: F.leaf },
  { emoji: "🐊", name: "악어", food: F.fish },
  { emoji: "🦛", name: "하마", food: F.melon },
  { emoji: "🦏", name: "코뿔소", food: F.apple },
  { emoji: "🐘", name: "코끼리", food: F.apple },
  { emoji: "🦍", name: "고릴라", food: F.banana },
  { emoji: "🦌", name: "사슴", food: F.leaf },
  { emoji: "🐻", name: "곰", food: F.berry },
  { emoji: "🐶", name: "강아지", food: F.cookie },
];

export interface Album {
  title: string;
  emoji: string;
  /** STICKERS 안의 범위 [start, end) */
  start: number;
  end: number;
}

/** 모은 스티커 친구가 나눠 주기·깡충깡충 계단에 손님으로 올 확률 */
export const GUEST_CHANCE = 0.4;

/**
 * 뽀로로 친구가 나올 확률 (부모님 설정에서 고른다, 처음엔 0 = 안 나옴).
 * 맞힌 뒤 병아리 대신 놀러 오는 것과, 놀이 한 판에 나오는 것
 * (나눠 주기 손님 · 딱 맞게 태워요 정류장 · 엘리베이터 손님 · 전화 받는 친구 · 계단을 오르는 친구 · 톡톡 세기의 셀 것)
 * 모두 이 확률을 쓴다.
 */
export const PORORO_CHANCES = [0, 0.1, 0.2, 0.3, 0.5] as const;
export const DEFAULT_PORORO_CHANCE = 0;

/**
 * 가끔 나오는 뽀로로와 친구들 (그림: art/pororo.tsx).
 * 이모지가 없어서 emoji 자리에 "pororo:이름" 열쇠를 적고, art/registry.ts 가 이 열쇠로 그림을 찾는다
 * (그래서 Glyph 를 쓰는 화면이면 어디서든 그림으로 나온다).
 * 나눠 주기에 손님으로 오면 food 를 달라고 한다.
 */
export const PORORO_GUESTS = [
  { emoji: "pororo:뽀로로", name: "뽀로로", food: F.fish },
  { emoji: "pororo:크롱", name: "크롱", food: F.apple },
  { emoji: "pororo:패티", name: "패티", food: F.shrimp },
  { emoji: "pororo:루피", name: "루피", food: F.cookie },
  { emoji: "pororo:에디", name: "에디", food: F.grape },
  { emoji: "pororo:포비", name: "포비", food: F.berry },
  { emoji: "pororo:해리", name: "해리", food: F.flower },
] as const satisfies readonly Animal[];

export type PororoName = (typeof PORORO_GUESTS)[number]["name"];

/** 톡톡 세기에서 뽀로로 친구들을 셀 때 ("뽀로로 친구 세 명!") */
export const PORORO_COUNT: CountItem = { emoji: "pororo:뽀로로", name: "뽀로로 친구", counter: "명" };

/** 뽀로로 친구를 n 명 세울 때 한 명씩의 그림 열쇠 (섞어서, 일곱 명을 넘으면 다시 처음부터) */
export function pororoFaces(n: number): string[] {
  const order = shuffle(PORORO_GUESTS.map((g) => g.emoji));
  return Array.from({ length: n }, (_, i) => order[i % order.length]);
}

/** 먹이를 먹는 스티커 친구들 (손님) */
export function guestsFrom(friends: number[]): Animal[] {
  const out: Animal[] = [];
  for (const i of friends) {
    const s = STICKERS[i];
    if (s?.food) out.push({ emoji: s.emoji, name: s.name, food: s.food });
  }
  return out;
}

export const ALBUMS: Album[] = [
  { title: "동물 친구", emoji: "🦁", start: 0, end: 24 },
  { title: "탈것 친구", emoji: "🚗", start: 24, end: 48 },
  { title: "숲속 친구", emoji: "🐔", start: 48, end: 72 },
];

export function albumOf(sticker: number): number {
  const i = ALBUMS.findIndex((a) => sticker >= a.start && sticker < a.end);
  return i < 0 ? ALBUMS.length - 1 : i;
}

/** 스티커 꾸미기 장면에 한 번에 놓을 수 있는 친구 수 (같이 세기 좋은 만큼) */
export const SCENE_MAX = 10;

/**
 * 친구 한 명이 오는 데 드는 별. 처음엔 빨리 오고, 갈수록 천천히 온다.
 * from 번째(0부터) 친구부터 stars 개. 스티커를 다 모은 뒤의 반짝이 스티커는 마지막 칸을 따른다.
 */
export const STICKER_PACE: { from: number; stars: number }[] = [
  { from: 0, stars: 5 }, // 1~3번째 친구
  { from: 3, stars: 10 }, // 4~6번째
  { from: 6, stars: 15 }, // 7~9번째
  { from: 9, stars: 20 }, // 10번째부터 끝까지, 반짝이 스티커도
];

/** n 번째(0부터) 선물을 여는 데 드는 별. n 은 새 스티커 다음 반짝이 스티커로 이어서 센다 */
export function starsForUnlock(n: number): number {
  let stars = STICKER_PACE[0].stars;
  for (const step of STICKER_PACE) if (n >= step.from) stars = step.stars;
  return stars;
}

/** 새 스티커 + 반짝이 스티커: 별로 열 수 있는 선물 전체 수 */
export const UNLOCK_TOTAL = STICKERS.length * 2;

export const PRAISES = [
  "잘했어요!",
  "와, 최고야!",
  "정말 대단해!",
  "참 잘했어요!",
  "멋져요!",
  "우와, 똑똑해!",
  "짝짝짝!",
  "최고최고!",
  "우와, 해냈다!",
  "야호, 성공!",
  "너무 멋지다!",
  "척척 잘하네!",
  "반짝반짝 빛나!",
];

export type GameId =
  | "tap"
  | "howmany"
  | "stairs"
  | "bubbles"
  | "find"
  | "elevator"
  | "dial"
  | "share"
  | "bus"
  | "fair"
  | "croc"
  | "dentist"
  | "blocks"
  | "bears"
  | "photo"
  | "dolls"
  | "hidden"
  | "race"
  | "pattern"
  | "squish"
  | "seesaw"
  | "hideseek"
  | "compare"
  | "wake"
  | "scoop"
  | "bath"
  | "tower"
  | "beans";

export const GAME_IDS: GameId[] = [
  "tap",
  "howmany",
  "stairs",
  "bubbles",
  "find",
  "elevator",
  "dial",
  "share",
  "bus",
  "fair",
  "croc",
  "dentist",
  "blocks",
  "bears",
  "photo",
  "dolls",
  "hidden",
  "race",
  "pattern",
  "squish",
  "seesaw",
  "hideseek",
  "compare",
  "wake",
  "scoop",
  "bath",
  "tower",
  "beans",
];

export const GAME_NAMES: Record<GameId, string> = {
  tap: "톡톡 세기",
  howmany: "몇 개 줄까?",
  stairs: "깡충깡충 계단",
  bubbles: "거품 팡팡",
  find: "숫자 미끄럼틀",
  elevator: "딩동 엘리베이터",
  dial: "숫자 따라 누르기",
  share: "쏙쏙 나눠 주기",
  bus: "딱 맞게 태워요",
  fair: "똑같이 나눠요",
  croc: "배고픈 악어",
  dentist: "치과 놀이",
  blocks: "계단 만들기",
  bears: "곰 세 마리",
  photo: "단체 사진 찰칵",
  dolls: "인형 속 인형",
  hidden: "숨은 숫자 찾기",
  race: "달리기 시합",
  pattern: "빨래 널기",
  squish: "말랑말랑 코끼리",
  seesaw: "기우뚱 시소",
  hideseek: "몇 마리일까?",
  compare: "누가 도와줄까?",
  wake: "잠꾸러기 숫자",
  scoop: "아이스크림 하나 더",
  bath: "첨벙첨벙 목욕탕",
  tower: "와르르 친구 탑",
  beans: "쑥쑥 콩나무",
};

/** 홈 카드·전환 화면에서 쓰는 놀이 정보 */
export interface GameMeta {
  emoji: string;
  title: string;
  sub: string;
  bg: string;
  shadow: string;
}

export const GAME_META: Record<GameId, GameMeta> = {
  tap: {
    emoji: "🍎",
    title: "톡톡 세기",
    sub: "하나씩 눌러 세어요",
    bg: "linear-gradient(160deg,#fda4af,#f87171)",
    shadow: "#be123c",
  },
  howmany: {
    emoji: "🔢☂️",
    title: "몇 개 줄까?",
    sub: "친구 수만큼 줘요",
    bg: "linear-gradient(160deg,#86efac,#22c55e)",
    shadow: "#15803d",
  },
  stairs: {
    emoji: "🪜",
    title: "깡충깡충 계단",
    sub: "한 층씩 편지를 배달해요",
    bg: "linear-gradient(160deg,#fcd34d,#f59e0b)",
    shadow: "#b45309",
  },
  bubbles: {
    emoji: "🫧",
    title: "거품 팡팡",
    sub: "터뜨리며 세어요",
    bg: "linear-gradient(160deg,#7dd3fc,#38bdf8)",
    shadow: "#0369a1",
  },
  find: {
    emoji: "🛝",
    title: "숫자 미끄럼틀",
    sub: "부르는 숫자를 타요",
    bg: "linear-gradient(160deg,#c4b5fd,#8b5cf6)",
    shadow: "#5b21b6",
  },
  elevator: {
    emoji: "🛗",
    title: "딩동 엘리베이터",
    sub: "몇 층일까요?",
    bg: "linear-gradient(160deg,#5eead4,#14b8a6)",
    shadow: "#0f766e",
  },
  dial: {
    emoji: "📱",
    title: "숫자 따라 누르기",
    sub: "전화기 숫자를 눌러요",
    bg: "linear-gradient(160deg,#fdba74,#f97316)",
    shadow: "#c2410c",
  },
  share: {
    emoji: "🤲",
    title: "쏙쏙 나눠 주기",
    sub: "달라는 만큼 나눠 줘요",
    // 주황은 숫자 따라 누르기, 청록은 엘리베이터가 쓰고 있어서 연두 (꽃밭 장면과도 어울린다)
    bg: "linear-gradient(160deg,#bef264,#65a30d)",
    shadow: "#3f6212",
  },
  bus: {
    emoji: "🚌",
    title: "딱 맞게 태워요",
    sub: "빈자리만큼 태워요",
    // 남은 색 중에서 노란 버스가 잘 보이는 남색
    bg: "linear-gradient(160deg,#a5b4fc,#6366f1)",
    shadow: "#3730a3",
  },
  fair: {
    emoji: "⚖️",
    title: "똑같이 나눠요",
    sub: "친구들에게 똑같이 줘요",
    // 아직 안 쓴 분홍 (빙글빙글은 분홍에서 보라로 번져서 구별된다)
    bg: "linear-gradient(160deg,#f9a8d4,#ec4899)",
    shadow: "#9d174d",
  },
  croc: {
    // 놀이 카드 그림은 입을 벌린 악어 (registry 의 "🐊🍪", 스티커 악어 "🐊" 와 따로)
    emoji: "🐊🍪",
    title: "배고픈 악어",
    sub: "더 많은 쪽을 줘요",
    // 아직 안 쓴 초록 (톡톡 세기의 빨강 · 몇 개 줄까의 연두보다 짙은 숲빛)
    bg: "linear-gradient(160deg,#6ee7b7,#059669)",
    shadow: "#065f46",
  },
  dentist: {
    // 놀이 카드 그림은 웃는 이와 칫솔 (registry 의 "🦷🪥", 칭찬 그림 "🦷" 와 따로)
    emoji: "🦷🪥",
    title: "치과 놀이",
    sub: "썩은 이를 세어요",
    // 아직 안 쓴 짙은 물빛 (치약 같은 시원한 색. 거품 팡팡의 하늘색보다 짙다)
    bg: "linear-gradient(160deg,#a5f3fc,#0891b2)",
    shadow: "#155e75",
  },
  blocks: {
    // 놀이 카드 그림은 블록 계단 위의 병아리와 별 (registry 의 "🧱⭐", 숫자가 적힌 깡충깡충 계단 "🪜" 과 따로)
    emoji: "🧱⭐",
    title: "계단 만들기",
    sub: "차례대로 놓아요",
    // 아직 안 쓴 나무 블록 빛깔 (주황인 숫자 따라 누르기 · 노랑인 깡충깡충 계단보다 짙은 밤빛)
    bg: "linear-gradient(160deg,#eac7a0,#b9743f)",
    shadow: "#7c4a21",
  },
  bears: {
    // 놀이 카드 그림은 크기가 다른 곰 얼굴 셋 (registry 의 "🐻🥣", 스티커 곰 "🐻" 와 따로)
    emoji: "🐻🥣",
    title: "곰 세 마리",
    sub: "크기가 딱 맞게 줘요",
    // 밤색 곰 얼굴이 잘 보이는 짙은 파랑 (바로 옆 계단 만들기가 밤빛이라 겹치지 않게. 거품의 하늘색 · 버스의 남보라와도 다르다)
    bg: "linear-gradient(160deg,#93c5fd,#2563eb)",
    shadow: "#1e3a8a",
  },
  photo: {
    // 놀이 카드 그림은 번쩍 하는 사진기 (registry 의 "📸")
    emoji: "📸",
    title: "단체 사진 찰칵",
    sub: "키 작은 친구가 앞에 서요",
    // 아직 안 쓴 자줏빛 (똑같이 나눠요의 분홍 · 숫자 미끄럼틀의 보라 사이. 노란 사진기가 잘 보인다)
    bg: "linear-gradient(160deg,#f0abfc,#c026d3)",
    shadow: "#86198f",
  },
  dolls: {
    // 놀이 카드 그림은 큰 인형과 작은 인형 (registry 의 "🪆")
    emoji: "🪆",
    title: "인형 속 인형",
    sub: "차례로 쏙쏙 넣어요",
    // 아직 안 쓴 짙은 장밋빛 (톡톡 세기의 연한 빨강 · 똑같이 나눠요의 분홍보다 짙은 자줏빛)
    bg: "linear-gradient(160deg,#fda4af,#be123c)",
    shadow: "#881337",
  },
  hidden: {
    // 놀이 카드 그림은 풀숲에 숨은 숫자를 비추는 돋보기 (registry 의 "🔎")
    emoji: "🔎",
    title: "숨은 숫자 찾기",
    sub: "그림 속 숫자를 다 찾아요",
    // 그림 한 장처럼 하늘빛에서 풀빛으로 (한 가지 빛깔은 다른 놀이가 다 써서, 두 빛깔을 이어 붙였다)
    bg: "linear-gradient(160deg,#7dd3fc 0%,#38bdf8 44%,#4ade80 56%,#16a34a)",
    shadow: "#166534",
  },
  race: {
    // 놀이 카드 그림은 결승선 깃발과 금메달 (registry 의 "🏁")
    emoji: "🏁",
    title: "달리기 시합",
    sub: "첫 번째는 누구일까?",
    // 운동장 흙빛 (주황과 붉은 벽돌색 사이. 다른 카드와 겹치지 않게)
    bg: "linear-gradient(160deg,#fdba74,#c2410c)",
    shadow: "#7c2d12",
  },
  pattern: {
    // 놀이 카드 그림은 빨랫줄에 번갈아 널린 티셔츠와 양말 (registry 의 "👚")
    emoji: "👚",
    title: "빨래 널기",
    sub: "규칙대로 이어 널어요",
    // 맑은 날 빨래 마당의 하늘빛 (다른 카드와 겹치지 않게 청록에서 바다색으로)
    bg: "linear-gradient(160deg,#99f6e4,#0d9488)",
    shadow: "#115e59",
  },
  squish: {
    // 놀이 카드 그림은 물을 마신 젤리 코끼리 (registry 의 "🐘💧")
    emoji: "🐘💧",
    title: "말랑말랑 코끼리",
    sub: "모양이 바뀌어도 그대로예요",
    // 레몬 젤리빛 (보라 코끼리가 잘 보이고 다른 카드와 겹치지 않게)
    bg: "linear-gradient(160deg,#fef08a,#eab308)",
    shadow: "#a16207",
  },
  seesaw: {
    // 놀이 카드 그림은 한쪽이 기운 시소 (registry 의 "🛝🐻")
    emoji: "🛝🐻",
    title: "기우뚱 시소",
    sub: "양쪽에 똑같이 태워요",
    // 시소 양쪽 자리의 분홍과 하늘 (두 빛깔을 반씩 나눠 가져서 다른 카드와 겹치지 않는다)
    bg: "linear-gradient(115deg,#fb8f9c 0%,#f2738a 49.6%,#5aa7ee 50.4%,#3b86dd 100%)",
    shadow: "#4c51a0",
  },
  hideseek: {
    // 놀이 카드 그림은 덤불 뒤에서 빼꼼 내다보는 토끼 (registry 의 "🌳🐰")
    emoji: "🌳🐰",
    title: "몇 마리일까?",
    sub: "숨은 친구를 세어 불러요",
    bg: "linear-gradient(160deg,#fde68a 0%,#fbbf24 47%,#84a92c 53%,#4d7c0f)",
    shadow: "#365314",
  },
  compare: {
    // 놀이 카드 그림은 개울에 다리를 놓은 긴 강아지와 그 등을 건너는 병아리 (registry 의 "🐶🌉")
    emoji: "🐶🌉",
    title: "누가 도와줄까?",
    sub: "길이 · 키 · 무게를 견주어요",
    // 개울가의 풀빛과 물빛 (두 빛깔을 물결처럼 비스듬히 이어 다른 카드와 겹치지 않게)
    bg: "linear-gradient(200deg,#bbf7d0 0%,#6ee7b7 47%,#38bdf8 53%,#0369a1)",
    shadow: "#0c4a6e",
  },
  wake: {
    // 놀이 카드 그림은 달밤에 구름 위에서 새근새근 자는 숫자 2 (registry 의 "🌙💤")
    emoji: "🌙💤",
    title: "잠꾸러기 숫자",
    sub: "부르는 숫자를 깨워요",
    // 동트기 직전의 하늘빛 (짙은 남색에서 살굿빛으로. 다른 카드와 겹치지 않게)
    bg: "linear-gradient(170deg,#3b3f8f 0%,#6d5bb0 55%,#f0a58f 100%)",
    shadow: "#272a63",
  },
  scoop: {
    // 놀이 카드 그림은 나란히 선 두 콘: 한 덩이, 그 옆에 한 덩이 더 얹은 콘 (registry 의 "🍦➕")
    emoji: "🍦➕",
    title: "아이스크림 하나 더",
    sub: "하나 더, 하나 빼기",
    // 딸기와 민트 아이스크림 (두 빛깔을 비스듬히 이어 다른 카드와 겹치지 않게)
    bg: "linear-gradient(200deg,#ffd9e4 0%,#ff9fbb 47%,#7fdcc0 53%,#2fae8c)",
    shadow: "#1b7a61",
  },
  bath: {
    // 놀이 카드 그림은 욕조에 뜬 고무 오리와 수건을 얹은 곰 (registry 의 "🛁")
    emoji: "🛁",
    title: "첨벙첨벙 목욕탕",
    sub: "하나 더, 하나 빼기",
    // 나무 욕조와 그 안의 따뜻한 물 (다른 카드와 겹치지 않게)
    bg: "linear-gradient(180deg,#f7c98b 0%,#e39a55 44%,#35b8c4 50%,#0f7f92)",
    shadow: "#0b5563",
  },
  tower: {
    // 놀이 카드 그림은 빨간 수레 위에 목말을 탄 세 친구와 맨 위의 딸기 (registry 의 "🐻🐷🐸")
    emoji: "🐻🐷🐸",
    title: "와르르 친구 탑",
    sub: "하나 더 할까, 뺄까?",
    // 하나 빼기의 분홍과 하나 더의 연둣빛 (놀이 화면의 두 발판 색. 층층이 갈라서 다른 카드와 겹치지 않게)
    bg: "linear-gradient(180deg,#a7f3c4 0%,#4fcf8a 49.5%,#ff9fbf 50.5%,#f0648f 100%)",
    shadow: "#9f2f5b",
  },
  beans: {
    // 놀이 카드 그림은 잎 위의 콩 셋과 아래에 매달린 두 깍지 침대 (registry 의 "🌱🫛")
    emoji: "🌱🫛",
    title: "쑥쑥 콩나무",
    sub: "콩을 가르고 모아요",
    // 두 깍지의 이불 색(산홋빛 · 하늘빛)이 연둣빛 잎에서 만난다
    bg: "linear-gradient(180deg,#b7e87a 0%,#7ccb4f 52%,#58b56a 100%)",
    shadow: "#2f6b34",
  },
};

/* ---------- 놀이 묶음 ---------- */

/**
 * 무엇을 익히는지가 비슷한 놀이끼리 묶은 것 (2026-12-24 Boss: "비슷한 게임을 묶어서 순서를 정리하고, 묶음 단위로").
 * 묶음 안에서는 쉬운 놀이부터 놓는다. 홈 화면은 묶음 카드로 보이고, 묶음을 누르면 그 묶음 놀이가 섞여서 차례로 나온다
 * (부모 설정에서 묶음 안 놀이를 골라서 하게 바꿀 수 있다).
 * 빨래 널기는 크기와는 다른 규칙 찾기라서 (Boss) 따로 묶었다. 나중에 같은 것끼리 모으기 · 모양 찾기가 오면 여기에 넣는다.
 * 하나 더 · 하나 빼기와 가르기 · 모으기는 세기 다음에 배우는 셈이라 세기와 섞지 않고 마지막 묶음으로 두었다
 */
export type GroupId = "count" | "numeral" | "amount" | "size" | "pattern" | "add";

export interface GameGroup {
  id: GroupId;
  title: string;
  sub: string;
  bg: string;
  shadow: string;
  games: GameId[];
}

export const GAME_GROUPS: GameGroup[] = [
  {
    id: "count",
    title: "하나 둘 세기",
    sub: "세어 보고 맞게 줘요",
    bg: "linear-gradient(160deg,#fda4af,#f43f5e)",
    shadow: "#9f1239",
    games: ["tap", "bubbles", "dentist", "hideseek", "howmany", "share"],
  },
  {
    id: "numeral",
    title: "숫자 친구",
    sub: "숫자를 보고 찾아요",
    bg: "linear-gradient(160deg,#c4b5fd,#7c3aed)",
    shadow: "#4c1d95",
    games: ["find", "wake", "hidden", "dial", "elevator", "stairs"],
  },
  {
    id: "amount",
    title: "많다 적다",
    sub: "많이, 적게, 똑같이",
    bg: "linear-gradient(160deg,#86efac,#16a34a)",
    shadow: "#14532d",
    games: ["croc", "seesaw", "bus", "fair", "squish"],
  },
  {
    id: "size",
    title: "크다 작다",
    sub: "크기를 견주고 차례대로",
    bg: "linear-gradient(160deg,#fcd34d,#d97706)",
    shadow: "#78350f",
    games: ["bears", "compare", "dolls", "blocks", "photo", "race"],
  },
  {
    id: "pattern",
    title: "규칙 찾기",
    sub: "규칙을 찾아 이어요",
    bg: "linear-gradient(160deg,#99f6e4,#0d9488)",
    shadow: "#115e59",
    games: ["pattern"],
  },
  {
    id: "add",
    title: "더하기 빼기",
    sub: "더하고 빼고 갈라 봐요",
    bg: "linear-gradient(160deg,#93c5fd,#2563eb)",
    shadow: "#1e3a8a",
    games: ["scoop", "bath", "tower", "beans"],
  },
];

export const GROUP_IDS: GroupId[] = GAME_GROUPS.map((g) => g.id);

export function gameGroup(id: GroupId): GameGroup {
  return GAME_GROUPS.find((g) => g.id === id) ?? GAME_GROUPS[0];
}

/** 묶음 차례대로 늘어놓은 모든 놀이 (홈의 "놀이 다 보기" · 부모 설정의 보이는 놀이) */
export const GROUPED_GAMES: GameId[] = GAME_GROUPS.flatMap((g) => g.games);

/** 묶음에서 부모님이 숨기지 않은 놀이 (묶음 차례대로) */
export function groupGames(id: GroupId, hidden: readonly GameId[] = []): GameId[] {
  return gameGroup(id).games.filter((g) => !hidden.includes(g));
}

/** 묶음을 누르면: 섞어서 바로 시작 · 묶음 안 놀이를 골라서 */
export type GroupTap = "shuffle" | "pick";
/** 홈 화면: 묶음 카드로 · 놀이 카드를 다 */
export type HomeView = "groups" | "all";

/**
 * 묶음을 섞어 놀 때의 한 바퀴 차례. 바퀴가 바뀔 때 같은 놀이가 연달아 나오지 않게, 지난 바퀴의 마지막 놀이(last)는
 * 새 바퀴의 첫 놀이가 되지 않는다
 */
export function groupLap(games: readonly GameId[], last: GameId | null = null): GameId[] {
  const order = shuffle([...games]);
  if (order.length > 1 && last !== null && order[0] === last) {
    const k = 1 + Math.floor(Math.random() * (order.length - 1));
    [order[0], order[k]] = [order[k], order[0]];
  }
  return order;
}

/* ---------- 빙글빙글 (놀이 자동 순환) ---------- */

/**
 * 순환 순서.
 * 집중이 많이 필요한 놀이(숫자 따라 누르기 · 몇 개 줄까 · 딩동 엘리베이터 · 숫자 미끄럼틀) 사이에 친구를 눌러 가며
 * 노는 놀이(톡톡 세기 · 딱 맞게 태워요 · 거품 팡팡 · 나눠 주기)를 끼워서 긴장과 이완이 번갈아 오게 한다.
 * 버튼을 누르는 두 놀이(숫자 따라 누르기 · 딩동 엘리베이터), 탈것이 나오는 두 놀이(딱 맞게 태워요 · 딩동 엘리베이터),
 * 딱 맞게 주는 두 놀이(딱 맞게 태워요 · 나눠 주기), 층을 오르는 두 놀이(딩동 엘리베이터 · 깡충깡충 계단)는 떨어뜨렸다.
 * 똑같이 나눠요는 먹이를 건네는 나눠 주기와 붙지 않게 숫자 미끄럼틀 다음에 두었다.
 * 배고픈 악어는 가볍게 하나만 고르는 놀이라 집중이 필요한 숫자 따라 누르기 다음에 쉬어 가게 두었다
 * (먹이를 건네는 나눠 주기 · 똑같이 나눠요와는 떨어뜨렸다).
 * 치과 놀이는 악어가 간식을 먹은 다음 이를 닦는 차례로 두었다. 썩은 이를 세어 숫자를 고르는 놀이라
 * 같은 방식의 몇 개 줄까와는 딱 맞게 태워요를 사이에 두고 떨어뜨렸다.
 * 계단 만들기는 블록을 눌러 놓기만 하는 가벼운 놀이라 수를 세어 고르는 치과 놀이 다음에 쉬어 가게 두었다
 * (계단이 나오는 깡충깡충 계단 · 층을 오르는 딩동 엘리베이터와는 멀리 떨어뜨렸다).
 * 곰 세 마리는 숫자를 고르지 않고 크기를 견주는 놀이라, 숫자를 고르는 몇 개 줄까 다음에 쉬어 가게 두었다
 * (친구에게 건네는 나눠 주기 · 똑같이 나눠요와는 떨어뜨렸다).
 * 단체 사진 찰칵은 친구를 차례로 눌러 세우는 가벼운 놀이라 집중이 필요한 숫자 미끄럼틀 다음에 쉬어 가게 두었다
 * (친구를 눌러 고르는 딱 맞게 태워요와는 멀리 떨어뜨렸다).
 * 인형 속 인형은 숫자 없이 크기만 견주는 가벼운 놀이라 집중이 필요한 딩동 엘리베이터 다음에 쉬어 가게 두었다.
 * 크기 차례를 익히는 네 놀이(계단 만들기 · 곰 세 마리 · 인형 속 인형 · 단체 사진 찰칵)는 서로 붙지 않게 사이에 다른 놀이를 둘씩 두었다.
 * 숨은 숫자 찾기는 틀리는 일 없이 그림을 구경하며 찾는 느긋한 놀이라, 수를 세어 태우는 딱 맞게 태워요와
 * 수를 세어 고르는 몇 개 줄까 사이에 두었다 (같은 숫자 알기 놀이인 숫자 미끄럼틀 · 딩동 엘리베이터 · 숫자 따라 누르기와는 멀리 떨어뜨렸다).
 * 달리기 시합은 "땅!" 을 누르고 응원하는 신나는 놀이라, 수를 세어 고르는 몇 개 줄까 다음에 두었다
 * (친구를 줄 세우는 단체 사진 찰칵과는 멀리 떨어뜨렸다).
 * 빨래 널기는 규칙을 듣고 이어 너는 놀이라, 숫자 없이 크기만 견주는 인형 속 인형 다음에 두었다
 * (줄 세우는 단체 사진 찰칵 · 달리기 시합과는 떨어뜨렸다).
 * 말랑말랑 코끼리는 꾹꾹 누르며 노는 놀이라 크기를 견주는 곰 세 마리 다음에 두었다
 * (수를 세어 고르는 몇 개 줄까 · 치과 놀이, 양을 견주는 배고픈 악어 · 똑같이 나눠요와는 떨어뜨렸다).
 * 기우뚱 시소는 세지 않고 눈으로 보고 태우는 가벼운 놀이라, 규칙을 듣고 이어 너는 빨래 널기와 수를 세어 주는
 * 나눠 주기 사이에 쉬어 가게 두었다 (양을 견주는 말랑말랑 코끼리 · 똑같이 나눠요와는 셋 넘게 떨어뜨렸다).
 * 몇 마리일까는 수를 알아보고 숫자를 누르는 놀이라, 같은 것을 하는 몇 개 줄까 · 치과 놀이와는 멀리 떨어뜨리고
 * 숫자가 나오지 않는 빨래 널기와 기우뚱 시소 사이에 두었다.
 * 누가 도와줄까는 친구 하나만 부르면 되는 가벼운 놀이라, 숫자를 찾는 숨은 숫자 찾기와 숫자를 고르는 몇 개 줄까 사이에
 * 두었다 (크기를 견주는 계단 만들기 · 곰 세 마리와는 둘씩, 무거운 쪽이 내려가는 기우뚱 시소와는 멀리 떨어뜨렸다).
 * 잠꾸러기 숫자는 소리를 듣고 숫자를 찾는 놀이라, 숫자를 고르는 몇 개 줄까와 층 버튼을 누르는 딩동 엘리베이터의 한가운데,
 * 숫자 없이 크기만 견주는 곰 세 마리와 꾹꾹 누르며 노는 말랑말랑 코끼리 사이에 두었다 (숫자 미끄럼틀 · 숫자 따라 누르기와는 멀리 떨어진다).
 * 아이스크림 하나 더는 한 덩이씩 얹어 가며 노는 놀이라, 숫자를 찾는 숫자 미끄럼틀과 친구를 세우는 단체 사진 찰칵 사이에 두었다
 * (먹이를 건네는 나눠 주기 · 똑같이 나눠요와는 붙지 않게, 덩이가 계단처럼 서므로 계단 만들기와는 멀리 떨어뜨렸다).
 * 첨벙첨벙 목욕탕은 하나 더하고 빼면 몇인지 숫자 오리로 고르는 놀이라, 응원하는 달리기 시합과 숫자 없이 크기만 견주는
 * 곰 세 마리 사이에 두었다 (수를 세어 고르는 몇 개 줄까 · 치과 놀이 · 몇 마리일까와도, 물이 나오는 말랑말랑 코끼리 · 숫자 미끄럼틀과도 붙지 않는다).
 * 와르르 친구 탑은 친구를 태우고 내리다가 와르르 무너뜨리는 신나는 놀이라, 귀 기울여 듣는 잠꾸러기 숫자 다음에 두었다
 * (친구를 태우는 딱 맞게 태워요 · 기우뚱 시소, 층을 오르는 깡충깡충 계단, 쌓는 계단 만들기와는 멀리 떨어뜨렸다).
 * 쑥쑥 콩나무는 수를 둘로 가르고 다시 모으는 놀이라, 숫자 없이 크기만 견주는 인형 속 인형과 규칙을 이어 가는 빨래 널기 사이에
 * 두었다 (나눠 주는 쏙쏙 나눠 주기 · 똑같이 나눠요, 자리에 맞추는 딱 맞게 태워요와는 셋 넘게 떨어뜨렸다).
 * 한 바퀴의 끝은 친구가 깡충깡충 뛰는 계단이고, 그다음은 가장 쉬운 톡톡 세기로 돌아온다.
 */
export const CYCLE_ORDER: GameId[] = [
  "tap",
  "dial",
  "croc",
  "dentist",
  "blocks",
  "bus",
  "hidden",
  "compare",
  "howmany",
  "race",
  "bath",
  "bears",
  "wake",
  "tower",
  "squish",
  "bubbles",
  "elevator",
  "dolls",
  "beans",
  "pattern",
  "hideseek",
  "seesaw",
  "share",
  "find",
  "scoop",
  "photo",
  "fair",
  "stairs",
];

export type CyclePace = "fast" | "normal" | "slow";

export interface CyclePaceSpec {
  label: string;
  desc: string;
  /** 이만큼 성공하면 다음 놀이로 */
  wins: number;
  /** 이 시간 전에는 wins 보다 2번 더 성공해야 넘어간다 (푹 빠져 있을 때 방해하지 않기) */
  minMs: number;
  /** 이 시간이 지나면 성공 횟수가 모자라도 다음 성공 직후 넘어간다 */
  maxMs: number;
  /** 세기만 하면 끝나는 놀이(톡톡 세기·거품 팡팡)는 최소 시간 없이 이만큼 성공하면 바로 다음 놀이로 */
  quickWins: number;
}

export const CYCLE_PACES: Record<CyclePace, CyclePaceSpec> = {
  fast: { label: "빠르게", desc: "2번 성공 · 1분 30초", wins: 2, minMs: 40_000, maxMs: 90_000, quickWins: 1 },
  normal: { label: "보통", desc: "3번 성공 · 2분 30초", wins: 3, minMs: 60_000, maxMs: 150_000, quickWins: 2 },
  slow: { label: "천천히", desc: "5번 성공 · 4분", wins: 5, minMs: 90_000, maxMs: 240_000, quickWins: 3 },
};

export const CYCLE_PACE_IDS: CyclePace[] = ["fast", "normal", "slow"];

/**
 * 아무것도 안 누르고 이만큼 지나면 놀이 안에서 힌트를 준다 (다시 부탁하기 · 정답 깜빡임 · 같이 세기 · 노란 빛).
 * 힌트를 받은 판은 한 번은 봐주고, 연달아 받으면 어려워한 것으로 친다 (FLOW_RULES.idleForgive).
 * 몇 개 줄까는 셀 것이 많으면 조금 더 기다린다.
 * 두 번째 힌트(노란 빛, 빈자리 같이 세기 등)는 첫 힌트 뒤에 또 이만큼 기다린다.
 */
export const HINT_WAIT_MS = 15_000;

export const CYCLE_RULES = {
  /** 어려워하는 신호(실패 보고)가 이만큼 쌓이면, 다음에 성공하자마자 분위기를 바꾼다 */
  missesToSwitch: 2,
  /** 아무것도 안 누르고 이만큼 지나면 흥미를 잃은 것으로 보고 다른 놀이로 (놀이 안의 두 번째 힌트보다 늦게) */
  idleMs: 45_000,
  /** 라운드가 끝나지 않아도(막 누르기 반복 등) 이 시간이 지나면 넘어간다 */
  hardCapMs: 300_000,
  /** 전환 화면("이번엔 거품 팡팡!")에서 시작 버튼이 나오기까지 적어도 이만큼 (말이 끝나야 나온다) */
  transitionMs: 1500,
  /**
   * 성공(onWin) 뒤 스티커 공개·다음 놀이로 넘어가기까지 적어도 이만큼 축하를 보여 준다.
   * 그 뒤에도 칭찬·"더 어려운 것도 해냈어!" 를 말하는 중이면 끝날 때까지 기다린다 (그동안 놀이는 멈춰 둔다)
   */
  afterWinMs: 2000,
};

export interface CycleStats {
  wins: number;
  misses: number;
  elapsedMs: number;
  /**
   * 단계가 오르는 중: 틀리지 않고 연달아 맞히고 있고, 이번에 이 놀이에 와서 아직 단계가 오르지 않았다
   * (맨 위 단계면 더 오를 곳이 없으니 false)
   */
  climbing?: boolean;
}

/** 이 놀이에서 몇 번 성공하면 다음 놀이로 넘어가는지 (순서 띠에 보여 주는 칸 수) */
export function cycleWinsFor(game: GameId, pace: CyclePace): number {
  const p = CYCLE_PACES[pace];
  return isFollowGame(game) ? p.quickWins : p.wins;
}

/** 이번 성공 뒤에 다음 놀이로 넘어갈지 */
export function cycleShouldSwitch(s: CycleStats, pace: CyclePace, game: GameId): boolean {
  const p = CYCLE_PACES[pace];
  if (s.wins < 1) return false; // 적어도 한 번은 성공하고 넘어간다
  // 톡톡 세기·거품 팡팡은 세기만 하면 무조건 성공이라 오래 붙잡지 않는다
  if (isFollowGame(game)) return s.wins >= p.quickWins;
  if (s.misses >= CYCLE_RULES.missesToSwitch) return true; // 어려워했으면 성공한 김에 분위기 전환
  // 연달아 맞히는 중이면 단계가 오를 때까지 이 놀이에 머문다. 여기서 넘어가면 다음에 돌아올 때까지
  // 맞힌 기록이 끊기기 쉬워서, 다 맞혀도 단계가 좀처럼 오르지 않는다 (길어야 LEVEL_RULES.upNeed 번)
  if (s.climbing) return false;
  if (s.elapsedMs >= p.maxMs) return true; // 오래 했으면
  if (s.wins >= p.wins + 2) return true; // 아주 잘하고 있어도 한 놀이만 너무 오래 하지 않게
  return s.wins >= p.wins && s.elapsedMs >= p.minMs; // 기본: 정해진 횟수 + 최소 시간
}

/** 빙글빙글에서 game 다음 놀이 (부모님이 숨긴 놀이는 건너뛴다. 모두 숨겼으면 game 그대로) */
export function cycleNextOf(game: GameId, hidden: readonly GameId[] = []): GameId {
  return cycleFrom(CYCLE_ORDER.indexOf(game) + 1, hidden) ?? game;
}

/** 빙글빙글 순서의 i 번째부터 숨기지 않은 첫 놀이 (모두 숨겼으면 null) */
export function cycleFrom(i: number, hidden: readonly GameId[] = []): GameId | null {
  const n = CYCLE_ORDER.length;
  for (let k = 0; k < n; k++) {
    const g = CYCLE_ORDER[(((i + k) % n) + n) % n];
    if (!hidden.includes(g)) return g;
  }
  return null;
}

/** 빙글빙글 순서에서 숨기지 않은 놀이만 */
export function cycleOrder(hidden: readonly GameId[] = []): GameId[] {
  return CYCLE_ORDER.filter((g) => !hidden.includes(g));
}

export type CycleReason = "start" | "next" | "idle";

/** 한 라운드에 나오는 수의 범위 */
export interface CountLevel {
  min: number;
  max: number;
}

/**
 * 숫자 미끄럼틀·딩동 엘리베이터: 그 단계에서 새로 나온 수 하나가 문제로 나올 확률.
 * 한 단계에 두 수씩 늘어서, 새로 나온 두 수가 합쳐서 2번에 1번 나온다.
 */
export const NEW_NUMBER_CHANCE = 1 / 4;

/**
 * 문제로 낼 수 (min~max). 그 단계에서 새로 나온 수(fresh)는 하나에 NEW_NUMBER_CHANCE 씩 나오고,
 * 나머지는 다른 수에서 고르게 나온다. 다른 수끼리는 바로 앞 문제와 같은 수를 (가능하면) 피하고,
 * 새로 나온 수는 확률을 지키려고 연달아 나올 수도 있다.
 * 새로 나온 수가 없는 단계(첫 단계)는 모든 수가 고르게 나온다.
 */
export function pickTarget(min: number, max: number, fresh: number[], prev?: number): number {
  const isNew = fresh.filter((n) => n >= min && n <= max);
  const rest: number[] = [];
  for (let n = min; n <= max; n++) if (!isNew.includes(n)) rest.push(n);
  if (isNew.length > 0 && (rest.length === 0 || Math.random() < isNew.length * NEW_NUMBER_CHANCE)) {
    return pick(isNew);
  }
  // 두 수뿐인데 바로 앞과 다른 수만 내면 번갈아 나와서 맞힐 수 있으니 그냥 고른다
  return rest.length > 2 ? pick(rest, prev) : pick(rest);
}

/** 단계마다 새로 나온 수: 앞 단계의 가장 큰 수보다 큰 수 (첫 단계는 없다) */
function freshByLevel(tops: number[]): number[][] {
  return tops.map((top, i) => {
    const out: number[] = [];
    if (i > 0) for (let n = tops[i - 1] + 1; n <= top; n++) out.push(n);
    return out;
  });
}

/** 설정 화면 단계 설명: "2번에 1번은 새로 나온 4·5층" */
function freshNote(fresh: number[], unit = ""): string {
  if (fresh.length === 0) return "";
  const times = Math.round(1 / (fresh.length * NEW_NUMBER_CHANCE));
  return ` · ${times}번에 1번은 새로 나온 ${fresh.join("·")}${unit}`;
}

/**
 * 세기만 하면 끝나는 놀이(톡톡 세기 · 거품 팡팡)는 틀릴 일이 없어서 스스로 난이도를 잴 수 없다.
 * 그래서 처음에는 '자동'으로, 문제를 푸는 놀이(몇 개 줄까 · 숫자 미끄럼틀 · 나눠 주기)에서
 * 지금 다루는 가장 큰 수까지 센다 (followMax). 부모님이 설정에서 단계(FOLLOW_TOPS)를 직접 고르면
 * 그 단계에 머문다 (Progress.followLevels, 저절로 오르내리지 않는다).
 */
export const FOLLOW_GAMES: GameId[] = ["tap", "bubbles"];

export function isFollowGame(game: GameId): boolean {
  return FOLLOW_GAMES.includes(game);
}

/** 병아리가 장면 안에 나와서 같이 기뻐하는 놀이. 화면 구석에서 춤추는 병아리를 따로 부르지 않는다 (둘이 되지 않게) */
export const CHICK_ON_STAGE: readonly GameId[] = ["compare", "wake", "scoop", "bath", "tower", "beans"];

/** 화면 아래쪽에 바로 부를 친구나 누를 통이 있는 놀이. "우와, 더 어려운 것도 해냈어!" 를 가리지 않게 위쪽에 띄운다 */
export const FRIENDS_BELOW: readonly GameId[] = ["compare", "scoop"];

/** 문제를 푸는 놀이들의 지금 단계에서 나오는 가장 큰 수 */
export function problemMax(levels: Record<GameId, number>): number {
  return Math.max(
    howManyLevel(levels.howmany).max,
    findLevel(levels.find).max,
    shareLevel(levels.share).max,
  );
}

/**
 * 톡톡 세기 · 거품 팡팡을 부모님이 직접 고를 때의 단계: 단계마다 세는 가장 큰 수.
 * 자동일 때 나오는 가장 작은 수(몇 개 줄까 첫 단계의 3)에서 시작해 10까지는 잘게, 그 위로는 성기게 늘린다
 */
export const FOLLOW_TOPS = [3, 4, 5, 6, 7, 8, 10, 12, 15, 20];

/** 톡톡 세기 · 거품 팡팡의 고른 단계 (0 = 자동) */
export type FollowLevels = Partial<Record<GameId, number>>;

/** 고른 단계를 표 안으로 (0 이나 알 수 없는 값은 자동) */
export function clampFollowLevel(level: unknown): number {
  if (typeof level !== "number" || !Number.isFinite(level) || level < 1) return 0;
  return Math.min(FOLLOW_TOPS.length, Math.round(level));
}

/** 톡톡 세기 · 거품 팡팡에서 셀 가장 큰 수: 고른 단계가 있으면 그 단계, 없으면(자동) 다른 놀이의 가장 큰 수 */
export function followMax(game: GameId, levels: Record<GameId, number>, follow: FollowLevels = {}): number {
  const l = clampFollowLevel(follow[game]);
  return l > 0 ? FOLLOW_TOPS[l - 1] : problemMax(levels);
}

/** 자동일 때 지금 나오는 수에서 한 칸 쉽게(-1) · 어렵게(+1) 고를 단계 (없으면 0) */
export function followStepFrom(autoMax: number, dir: -1 | 1): number {
  if (dir < 0) {
    let best = 0;
    FOLLOW_TOPS.forEach((t, i) => {
      if (t < autoMax) best = i + 1;
    });
    return best;
  }
  const i = FOLLOW_TOPS.findIndex((t) => t > autoMax);
  return i < 0 ? 0 : i + 1;
}

/** 톡톡 세기: 1~최고 수. 5를 넘으면 너무 작은 수는 빼고 위쪽 60% 정도에서 낸다 */
export function tapRange(maxN: number): CountLevel {
  const max = Math.min(MAX_NUMBER, Math.max(2, maxN));
  const min = max <= 5 ? 1 : Math.max(1, Math.round(max * 0.6));
  return { min, max };
}

/** 거품 팡팡: 최고 수까지 센다 */
export function bubbleTargetFor(maxN: number): number {
  return Math.min(MAX_NUMBER, Math.max(2, maxN));
}

/**
 * 깡충깡충 계단: 바로 위층(아래층)에 보낼 편지를 골라 한 층씩 배달한다.
 * 지나온 집에는 숫자와 이웃이 남고, 다음 집은 물음표, 그 너머는 닫힌 문이다.
 * - min~max: 계단이 놓이는 층의 범위. 계단 한 줄은 그 안에서 이어진 (hops + 1) 층
 * - hops: 한 판에 뛰는 횟수 (= 한 판의 문제 수)
 * - choices: 보기 개수
 * - dir: up = 올라가기 (다음 수), down = 내려가기 (앞의 수), both = 판마다 둘 중 하나
 * - fromEnd: 늘 범위의 끝에서 출발 (올라갈 땐 min 층, 내려갈 땐 max 층). 아니면 범위 안 아무 층에서나
 * - color: 다음 층 문패와 편지가 같은 색이다 (처음 두 단계의 도움)
 */
export type StairDir = "up" | "down";

export interface StairLevel extends CountLevel {
  hops: number;
  choices: number;
  dir: StairDir | "both";
  fromEnd: boolean;
  color: boolean;
}

export const STAIR_LEVELS: StairLevel[] = [
  { min: 1, max: 3, hops: 2, choices: 2, dir: "up", fromEnd: true, color: true },
  { min: 1, max: 5, hops: 4, choices: 2, dir: "up", fromEnd: true, color: true },
  { min: 1, max: 5, hops: 4, choices: 3, dir: "up", fromEnd: true, color: false },
  { min: 1, max: 10, hops: 4, choices: 3, dir: "up", fromEnd: false, color: false },
  { min: 1, max: 5, hops: 4, choices: 2, dir: "down", fromEnd: true, color: false },
  { min: 1, max: 10, hops: 4, choices: 3, dir: "down", fromEnd: false, color: false },
  { min: 1, max: 10, hops: 4, choices: 3, dir: "both", fromEnd: false, color: false },
  { min: 7, max: 15, hops: 4, choices: 3, dir: "up", fromEnd: false, color: false },
  { min: 11, max: 20, hops: 4, choices: 3, dir: "up", fromEnd: false, color: false },
  { min: 1, max: 20, hops: 4, choices: 3, dir: "both", fromEnd: false, color: false },
];

/** 깡충깡충 계단에서 나오는 가장 높은 층 */
export const STAIR_TOP = Math.max(...STAIR_LEVELS.map((l) => l.max));

/**
 * 계단 한 줄: 지나갈 층을 차례로 (첫 칸이 출발 층).
 * 아무 층에서나 출발하는 단계는 바로 앞 판(prevStart)과 같은 층에서 연달아 출발하지 않게 한다
 */
export function stairPath(lv: StairLevel, dir: StairDir, prevStart?: number): number[] {
  const hops = Math.min(lv.hops, lv.max - lv.min);
  // 계단의 맨 아래층이 될 수 있는 가장 높은 층
  const lowMax = lv.max - hops;
  let low: number;
  if (lv.fromEnd) {
    low = dir === "up" ? lv.min : lowMax;
  } else {
    const prevLow = prevStart === undefined ? undefined : dir === "up" ? prevStart : prevStart - hops;
    low = randomIntExcept(lv.min, lowMax, prevLow);
  }
  const up = Array.from({ length: hops + 1 }, (_, i) => low + i);
  return dir === "up" ? up : up.reverse();
}

/**
 * 계단 보기 만들기: from 층에서 to 층(바로 위나 아래)으로 갈 때의 보기. 자리는 섞는다
 * (작은 수부터 놓으면 1층 다음의 2처럼 낮은 층에서는 정답이 늘 맨 왼쪽에 온다).
 * 오답은 정답 가까이에서 고른다: 지금 서 있는 층은 빼고, 정답보다 작은 수 둘과 큰 수 둘 중에서.
 * (위쪽 수만 내면 정답이 늘 보기 중 가장 작은 수가 된다)
 */
export function stairChoices(from: number, to: number, lv: StairLevel): number[] {
  const ok = (n: number) => n >= lv.min && n <= lv.max && n !== from;
  const near = [
    ...[to - 1, to - 2, to - 3].filter(ok).slice(0, 2),
    ...[to + 1, to + 2, to + 3].filter(ok).slice(0, 2),
  ];
  const picked = shuffle(near).slice(0, lv.choices - 1);
  return shuffle([to, ...picked]);
}

/**
 * 몇 개 줄까?: 다른 놀이보다 어려워서 단계를 잘게 나눈다.
 * - choices: 보기 개수
 * - spread: 오답 보기를 고르는 방식
 *   far  = 정답과 2 이상 차이 나는 수만 (1 vs 3 처럼 한눈에 구분)
 *   any  = 범위 안에서 아무 수나
 *   near = 정답과 1~2 차이 나는 수만 (13 vs 14 처럼 꼼꼼히 세야 함)
 */
export type ChoiceSpread = "far" | "any" | "near";

export interface HowManyLevel extends CountLevel {
  choices: number;
  spread: ChoiceSpread;
}

/**
 * 몇 개 줄까?의 판 종류 (수를 어떻게 알아보는지가 다르다)
 *   show = 친구가 모두 보인다
 *   have = 몇 명은 벌써 우산(모자·풍선)이 있다. 없는 친구만 세어서 "몇 개 더 줄까?"
 *   tent = 친구들이 텐트 안에 숨어 있다. 텐트를 누르면 "까꿍!" 하고 잠깐 보인다 (몇 번이든)
 */
export type HowManyKind = "show" | "have" | "tent";

/**
 * 몇 개 줄까?의 단계.
 * - min · max: 줄 개수(답)의 범위. have 판은 벌써 가진 친구가 더 있어서 보이는 친구는 답보다 많다
 * - kinds: 판마다 이 중 하나 (텐트는 TENT_MOST 명까지만)
 * - pictures: 숫자 카드에 그 수만큼 그림이 같이 있다. 없으면 숫자만 보고 고른다
 * - mixed: 서로 다른 동물이 섞여서 온다 (모양이 달라도 수는 하나씩)
 */
export interface HowManyGameLevel extends HowManyLevel {
  kinds: HowManyKind[];
  pictures: boolean;
  mixed: boolean;
}

export const HOWMANY_LEVELS: HowManyGameLevel[] = [
  { min: 1, max: 3, choices: 2, spread: "far", kinds: ["show"], pictures: true, mixed: false },
  { min: 1, max: 3, choices: 2, spread: "any", kinds: ["show"], pictures: true, mixed: false },
  { min: 1, max: 4, choices: 2, spread: "any", kinds: ["show"], pictures: true, mixed: false },
  { min: 1, max: 4, choices: 3, spread: "any", kinds: ["show"], pictures: true, mixed: true },
  { min: 1, max: 5, choices: 2, spread: "any", kinds: ["show"], pictures: false, mixed: false },
  { min: 1, max: 5, choices: 3, spread: "any", kinds: ["show"], pictures: false, mixed: true },
  { min: 1, max: 6, choices: 3, spread: "any", kinds: ["have", "show"], pictures: false, mixed: true },
  { min: 2, max: 7, choices: 3, spread: "far", kinds: ["tent", "show"], pictures: false, mixed: true },
  { min: 3, max: 8, choices: 3, spread: "any", kinds: ["show", "tent", "have"], pictures: false, mixed: true },
  { min: 4, max: 10, choices: 3, spread: "any", kinds: ["show", "have"], pictures: false, mixed: true },
  { min: 5, max: 12, choices: 3, spread: "any", kinds: ["show", "have"], pictures: false, mixed: true },
  { min: 7, max: 15, choices: 3, spread: "any", kinds: ["show", "have"], pictures: false, mixed: true },
  { min: 10, max: 19, choices: 3, spread: "any", kinds: ["show"], pictures: false, mixed: true },
  { min: 10, max: 19, choices: 3, spread: "near", kinds: ["show"], pictures: false, mixed: true },
];

/** 텐트에 숨는 친구는 이만큼까지 (잠깐 보고 알 수 있는 만큼) */
export const TENT_MOST = 6;

/** 몇 개 줄까?에 오는 친구들 (이름으로 목소리를 찾는다. 그림은 art/howmany). 모자를 써도 귀와 눈이 보이는 동물만 */
export const HOWMANY_FRIENDS = ["강아지", "판다", "돼지", "곰", "펭귄", "고양이", "코알라", "여우", "햄스터"] as const;

/**
 * 몇 개 줄까?에서 친구에게 하나씩 주는 것 (판마다 차례로 바뀐다).
 * rain 비가 와서 우산 · snow 눈이 와서 모자 · balloon 다 같이 하늘로 날아가려고 풍선
 */
export type HowManyTheme = "rain" | "snow" | "balloon";
export const HOWMANY_THEMES: HowManyTheme[] = ["rain", "snow", "balloon"];
export const HOWMANY_GIFTS: Record<HowManyTheme, CountItem> = {
  rain: { emoji: "☂️", name: "우산", counter: "개" },
  snow: { emoji: "🧢", name: "모자", counter: "개" },
  balloon: { emoji: "🎈", name: "풍선", counter: "개" },
};
/** 풍선은 키가 커서 친구가 이보다 많은 판에는 나오지 않는다 */
export const BALLOON_MOST = 10;

/**
 * 숫자 미끄럼틀 (id 는 예전 이름 그대로 find): 병아리가 부르는 수("삼!" · "셋!")의 미끄럼틀을 눌러 친구를 태운다.
 * 소리와 숫자의 모양을 잇는 놀이라, 어려워지는 것은 숫자의 크기뿐이다. 미끄럼틀 수 · 도움 · 말은 단계가 올라도 그대로다.
 * 10단계. 딩동 엘리베이터처럼 한 단계에 가장 큰 수가 두 개씩 늘고(1~3 → 1~5 → 1~7 … → 10~20),
 * 새로 나온 두 수가 합쳐서 2번에 1번 문제로 나온다 (pickTarget).
 * 10을 넘으면 범위를 열 개쯤으로 두어 아래쪽 작은 수가 빠진다.
 * - slides: 미끄럼틀 수. 셋이고, 수가 셋뿐인 1단계만 둘
 * - fresh: 그 단계에서 새로 나온 수 (표에서 계산)
 */
export interface FindLevel extends CountLevel {
  slides: number;
  fresh: number[];
}

const FIND_ROWS: CountLevel[] = [
  { min: 1, max: 3 },
  { min: 1, max: 5 },
  { min: 1, max: 7 },
  { min: 1, max: 9 },
  { min: 2, max: 11 },
  { min: 4, max: 13 },
  { min: 6, max: 15 },
  { min: 8, max: 17 },
  { min: 10, max: 19 },
  { min: 10, max: 20 },
];

const FIND_FRESH = freshByLevel(FIND_ROWS.map((l) => l.max));

export const FIND_LEVELS: FindLevel[] = FIND_ROWS.map((l, i) => ({ ...l, slides: i === 0 ? 2 : 3, fresh: FIND_FRESH[i] }));

/** 미끄럼틀이 이만큼 친구를 태우면 새 미끄럼틀로 바뀐다 */
export const FIND_SET = 3;

/** 숫자를 부르는 말: sino 일 · 이 · 삼, native 하나 · 둘 · 셋 */
export type NumberWord = "sino" | "native";

/** 일 · 이 · 삼으로 부르면 소리가 비슷해서 헷갈리는 짝. 일이삼으로 부르는 미끄럼틀에는 둘을 같이 내지 않는다 */
const SOUND_TWINS: [number, number][] = [
  [1, 2],
  [11, 12],
  [12, 20],
];

/** 뒤집으면 같은 모양이라 헷갈리는 짝은 같이 내지 않는다 */
const LOOK_TWINS: [number, number][] = [
  [6, 9],
  [16, 19],
];

const twins = (pairs: [number, number][], a: number, b: number) =>
  pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/** target 이 들어 있는 미끄럼틀 숫자들 (작은 수부터). how 는 이 숫자들을 부를 말 */
export function findNums(target: number, lv: FindLevel, how: NumberWord): number[] {
  const apart = how === "sino" ? [...LOOK_TWINS, ...SOUND_TWINS] : LOOK_TWINS;
  const out = [target];
  for (const n of shuffle(Array.from({ length: lv.max - lv.min + 1 }, (_, i) => lv.min + i))) {
    if (out.length >= lv.slides) break;
    if (!out.includes(n) && !out.some((m) => twins(apart, m, n))) out.push(n);
  }
  return out.sort((a, b) => a - b);
}

/** 미끄럼틀을 타는 친구들 (art/slides 의 그림과 같은 차례) */
export const SLIDE_FRIENDS = ["토끼", "곰", "강아지", "펭귄", "개구리", "판다", "돼지", "코알라", "고양이", "원숭이"] as const;

/**
 * 숨은 숫자 찾기: 그림 속 물건 자리에 서 있는 숫자를 모두 찾는다 ("숫자 1을 모두 찾아보자!").
 * 숫자 모양은 그대로이고 (뒤집거나 눕히지 않는다), 초 · 울타리 · 젓가락 같은 물건의 자리에 서 있다.
 * 다른 숫자를 눌러도 틀린 것으로 치지 않고 "이건 숫자 이야." 하고 알려 주기만 한다.
 * 어려워한 것은 시간으로만 잰다: 한참 못 찾으면 숨은 숫자 하나가 반짝이고, 한 판에 두 번 반짝이면 어려워한 판이다.
 * 6단계. 작은 수에서 시작해 가장 큰 수가 3 → 5 → 7 → 9 → 10 → 12 로 늘고,
 * 새로 나온 수는 숫자 미끄럼틀처럼 자주 나온다 (pickTarget).
 * - hide: 찾을 숫자가 몇 개 숨는지 (이 사이에서 판마다 고른다)
 * - others: 같이 숨는 다른 숫자 개수 (서로 다른 수)
 * - look: pop = 눈에 띄는 색에 흰 테두리, blend = 그 물건의 색 (초는 초 색, 울타리는 나무 색)
 * - cover: 풀이나 구름에 아래쪽이 살짝 가려진다
 * - fresh: 그 단계에서 새로 나온 수 (표에서 계산)
 */
export type HiddenLook = "pop" | "blend";

export interface HiddenLevel extends CountLevel {
  hide: [number, number];
  others: number;
  look: HiddenLook;
  cover: boolean;
  fresh: number[];
}

const HIDDEN_ROWS: Omit<HiddenLevel, "fresh">[] = [
  { min: 1, max: 3, hide: [2, 2], others: 0, look: "pop", cover: false },
  { min: 1, max: 5, hide: [2, 3], others: 2, look: "pop", cover: false },
  { min: 1, max: 7, hide: [3, 3], others: 2, look: "blend", cover: false },
  { min: 1, max: 9, hide: [3, 3], others: 3, look: "blend", cover: false },
  { min: 1, max: 10, hide: [3, 4], others: 4, look: "blend", cover: true },
  { min: 1, max: 12, hide: [3, 4], others: 5, look: "blend", cover: true },
];

const HIDDEN_FRESH = freshByLevel(HIDDEN_ROWS.map((l) => l.max));

export const HIDDEN_LEVELS: HiddenLevel[] = HIDDEN_ROWS.map((l, i) => ({ ...l, fresh: HIDDEN_FRESH[i] }));

/** 한 숫자 안에 다른 숫자가 통째로 들어 있다 (1 과 10·11·12, 2 와 12): 1 을 찾는데 11 이 옆에 있으면 헷갈린다 */
function hiddenAlike(a: number, b: number): boolean {
  return String(a).includes(String(b)) || String(b).includes(String(a));
}

/**
 * 숨은 숫자 찾기에서 같이 숨는 다른 숫자 (서로 다른 수 others 개).
 * 찾는 수가 통째로 들어 있는 수(1 을 찾을 때 10·11·12)는 맨 위 단계에서만 섞는다.
 */
export function hiddenOthers(target: number, lv: HiddenLevel, top: boolean): number[] {
  const all: number[] = [];
  for (let n = lv.min; n <= lv.max; n++) if (n !== target) all.push(n);
  const plain = all.filter((n) => !hiddenAlike(n, target));
  const pool = top || plain.length < lv.others ? all : plain;
  return shuffle(pool).slice(0, lv.others);
}

/**
 * 달리기 시합: 친구들이 오른쪽에서 왼쪽으로 달리다가, 맨 앞 친구가 결승선에 닿는 순간 모두 그 자리에 멈춘다.
 * 멈춘 채로 "가장 빠른 친구는 누구야?", "두 번째로 빠른 친구는 누구야?" 하고 물으면 그 친구를 누른다
 * (첫 번째 · 두 번째 … 를 익힌다. 차례가 화면에 그대로 보여서 외울 것이 없다).
 * - runners: 달리는 친구 수
 * - ask: ends = 가장 빠른 친구나 가장 느린 친구 중 하나만 묻는다 (판마다 랜덤) ·
 *        mix = 판마다 둘 중 하나: "첫 번째로 빠른 친구는 누구야? 두 번째는? 세 번째는?" 하고 차례로 모두 묻거나,
 *              "두 번째로 빠른 친구" · "첫 번째로 느린 친구" 처럼 하나만 묻는다
 *        (묻지 않은 친구들은 병아리가 세며 메달을 걸어 준다)
 * - hint: 그 친구가 빛난다 (다른 친구를 누를 수는 있다). soon = 묻는 말이 끝나자마자 · wait = 조금 기다리면
 */
export type RaceAsk = "ends" | "mix";

export interface RaceLevel {
  runners: number;
  ask: RaceAsk;
  hint?: "soon" | "wait";
}

export const RACE_LEVELS: RaceLevel[] = [
  { runners: 3, ask: "ends", hint: "soon" },
  { runners: 3, ask: "ends" },
  { runners: 3, ask: "mix", hint: "wait" },
  { runners: 3, ask: "mix" },
  { runners: 4, ask: "mix" },
  { runners: 5, ask: "mix" },
];

/** 차례를 세는 말: 첫 번째, 두 번째 … (달리기 시합) */
export const ORDINAL_WORDS = ["첫 번째", "두 번째", "세 번째", "네 번째", "다섯 번째"];

/**
 * 빨래 널기 (규칙 이어가기): 빨랫줄에 옷이 규칙대로 널려 있고 (티셔츠, 양말, 티셔츠, 양말 …),
 * 빨래 바구니에서 다음에 널 옷을 골라 이어 넌다.
 * 병아리가 널린 옷을 하나씩 짚으면 옷마다 제 실로폰 음이 나서 규칙이 가락으로 들리고 ("도 솔 도 솔 도, 삐약?"),
 * 아이는 그 가락을 이어 간다.
 * - units: 이 단계에서 나오는 규칙 (판마다 하나를 고른다). 같은 글자는 같은 옷
 * - blanks: 끝에 비워 둔 집게 수 (차례로 하나씩 채운다)
 * - end: 끝 빈 집게가 규칙의 어디에 오는지. complete = 반복 하나를 마치는 자리 (A B A B A ? → B.
 *        끝을 채우면 짝이 맞춰져서 가장 쉽다) · any = 규칙의 아무 자리 (A B A B ? → A 처럼 새 반복을 시작하는 자리도)
 * - gap: 끝이 아니라 줄 가운데 한 자리가 비어 있다 ("빈 곳엔 뭘 널까?")
 * - options: 바구니에 담긴 옷 가짓수 (규칙에 나오는 옷 + 나오지 않는 옷)
 * - look: kind = 모양과 색이 다 다른 옷 (티셔츠 · 양말 · 바지 …) · color = 모양은 같고 색만 다른 옷 (빨간 양말 · 파란 양말 …)
 * - ghost: 빈 집게에 널 옷이 흐릿하게 보인다 (가장 쉬운 단계)
 */
export type PatternUnit = "AB" | "AAB" | "ABB" | "ABC" | "AABB";

export interface PatternLevel {
  units: PatternUnit[];
  blanks: number;
  end: "complete" | "any";
  gap: boolean;
  options: number;
  look: "kind" | "color";
  ghost: boolean;
}

export const PATTERN_LEVELS: PatternLevel[] = [
  // 1단계는 늘 A B A B A ? (B) 하나 (Boss 2026-12-21)
  { units: ["AB"], blanks: 1, end: "complete", gap: false, options: 2, look: "kind", ghost: true },
  { units: ["AB"], blanks: 1, end: "complete", gap: false, options: 3, look: "kind", ghost: false },
  { units: ["AB", "AAB", "ABB"], blanks: 1, end: "complete", gap: false, options: 3, look: "kind", ghost: false },
  { units: ["AB", "AAB", "ABB", "ABC"], blanks: 1, end: "any", gap: false, options: 3, look: "kind", ghost: false },
  { units: ["AB", "AAB", "ABB", "ABC", "AABB"], blanks: 2, end: "any", gap: false, options: 4, look: "color", ghost: false },
  { units: ["AB", "AAB", "ABB", "ABC", "AABB"], blanks: 1, end: "any", gap: true, options: 4, look: "color", ghost: false },
];

/** 모양과 색이 다 다른 옷 (look: kind). 이름은 병아리가 박자에 맞춰 부르는 말 */
export const LAUNDRY_KINDS = [
  { kind: "shirt", name: "티셔츠", color: "#f87171" },
  { kind: "sock", name: "양말", color: "#facc15" },
  { kind: "pants", name: "바지", color: "#60a5fa" },
  { kind: "skirt", name: "치마", color: "#f472b6" },
  { kind: "towel", name: "수건", color: "#a78bfa" },
  { kind: "hat", name: "모자", color: "#4ade80" },
] as const;

/** 모양이 같은 옷의 색 (look: color). 이름은 색 이름 */
export const LAUNDRY_COLORS = [
  { name: "빨강", color: "#ef4444" },
  { name: "파랑", color: "#3b82f6" },
  { name: "노랑", color: "#facc15" },
  { name: "초록", color: "#22c55e" },
  { name: "보라", color: "#a855f7" },
] as const;

/** 색만 다른 옷이 나오는 판에서 쓰는 모양 (판마다 하나) */
export const LAUNDRY_COLOR_SHAPES = ["sock", "shirt", "towel"] as const;

/** 줄 전체 자리 수 (길어도 여덟 자리) */
export const PATTERN_MAX_SLOTS = 8;

/**
 * 끝에 이어 너는 판의 줄 길이. 마지막 빈 집게가 규칙의 at 번째 자리(0부터)에 오고,
 * 그 앞에 규칙이 두 번 다 보이게 (A B A B A ? 처럼). 여덟 자리가 넘으면 규칙이 한 번 + 조금만 보이게 줄인다
 * (A A B A A ?). 가운데가 빈 판은 규칙 두 번 (길어도 여섯 벌) 에 한 자리를 더한다.
 */
export function patternLength(unit: PatternUnit, blanks: number, at: number, gap: boolean): number {
  const len = unit.length;
  if (gap) return Math.min(len * 2, 6) + 1;
  let last = at;
  while (last - blanks + 1 < len * 2) last += len;
  while (last + 1 > PATTERN_MAX_SLOTS && last - len - blanks + 1 >= len) last -= len;
  return last + 1;
}

/**
 * 말랑말랑 코끼리 (보존: 모양이 바뀌어도 양은 그대로).
 * 코끼리가 물을 마시고, 꾹 누르면 길쭉해지거나 납작해진다. "배 속에 물이 몇 컵 있을까?" 를 맞히면 코로 도로 따라 보여 준다.
 * 1~4단계는 혼자 마신 물이 몇 컵인지, 5단계는 진짜로 늘거나 준 것까지 (모양이 바뀐 것과 다르다),
 * 6~7단계는 모양이 서로 다른 두 코끼리 가운데 누가 더 많이 마셨는지 (피아제의 액체 보존 문제)
 */
export interface SquishLevel {
  /** 코끼리 수: 하나면 몇 컵인지 숫자로, 둘이면 누가 더 많이 마셨는지 고른다 */
  friends: 1 | 2;
  /** 한 코끼리가 마시는 컵 수 */
  min: number;
  max: number;
  /** 숫자 보기의 수 · far 면 정답과 두 컵 차이 나는 수만 (한눈에 다르게) */
  options: number;
  far: boolean;
  /** 컵마다 물 색이 달라서 배 속에 색 띠로 쌓인다 (몇 컵인지 보인다) */
  colors: boolean;
  /** 마시고 난 빈 컵이 식탁에 남아 있다 */
  keep: boolean;
  /** 누른 다음에 한 컵을 더 마시거나 재채기로 한 컵이 나온다 */
  change: boolean;
  /** 둘일 때 똑같이 마시는 판의 비율 · 다르게 마실 때 납작한(적어 보이는) 쪽이 더 많이 마신다 */
  same: number;
  lure: boolean;
}

export const SQUISH_LEVELS: SquishLevel[] = [
  { friends: 1, min: 1, max: 3, options: 2, far: true, colors: true, keep: true, change: false, same: 0, lure: false },
  { friends: 1, min: 2, max: 3, options: 2, far: false, colors: false, keep: true, change: false, same: 0, lure: false },
  { friends: 1, min: 2, max: 4, options: 3, far: false, colors: false, keep: false, change: false, same: 0, lure: false },
  { friends: 1, min: 3, max: 5, options: 3, far: false, colors: false, keep: false, change: false, same: 0, lure: false },
  { friends: 1, min: 2, max: 4, options: 3, far: false, colors: false, keep: false, change: true, same: 0, lure: false },
  { friends: 2, min: 2, max: 3, options: 3, far: false, colors: false, keep: true, change: false, same: 0.5, lure: false },
  { friends: 2, min: 2, max: 4, options: 3, far: false, colors: false, keep: false, change: false, same: 0.4, lure: true },
];

/** 둘이 나오는 판의 코끼리 이름 ("보라 코끼리가 더 많이 마셨네!"). 그림의 색은 art/squish 의 JELLIES 앞의 둘 */
export const SQUISH_PAIR = ["노랑", "보라"] as const;

/** 배 속에 가장 많이 들어가는 컵 수 */
export function squishMost(lv: SquishLevel): number {
  return lv.max + (lv.change ? 1 : 0);
}

/** 이 단계의 숫자 보기에 나올 수 있는 가장 큰 수 (한 줄에 놓이는 컵 수도 여기까지) */
export function squishTop(lv: SquishLevel): number {
  return lv.friends === 2 ? lv.max : squishMost(lv) + 1;
}

/**
 * 숫자 보기 만들기.
 * total: 배 속에 있는 컵 수, tall: 길쭉해졌는지, first: 처음 마신 컵 수 (그 뒤에 늘거나 줄었으면 이것도 보기에 넣는다).
 * 길쭉하면 물이 높아 보여서 한 컵 많은 수를, 납작하면 낮아 보여서 한 컵 적은 수를 꼭 넣는다
 */
export function squishChoices(total: number, lv: SquishLevel, tall: boolean, first: number): number[] {
  if (lv.far) return shuffle([total, total <= 2 ? total + 2 : total - 2]);
  const top = squishTop(lv);
  const wrong: number[] = [];
  const take = (n: number) => {
    if (n >= 1 && n <= top && n !== total && !wrong.includes(n)) wrong.push(n);
  };
  if (first !== total) take(first);
  take(tall ? total + 1 : total - 1);
  const rest = shuffle([total - 1, total + 1]);
  const far = shuffle([total - 2, total + 2]);
  // 정답이 늘 가운데 수가 되지 않게, 가끔은 두 컵 차이 나는 수가 먼저 온다
  (Math.random() < 0.5 ? [...rest, ...far] : [...far, ...rest]).forEach(take);
  return shuffle([total, ...wrong.slice(0, lv.options - 1)]);
}

/**
 * 기우뚱 시소 (같다 · 더 많다를 세지 않고 눈과 움직임으로 느낀다. 숫자는 화면에도 말에도 나오지 않는다).
 * 왼쪽에 앉은 친구만큼 오른쪽에 태우면 시소가 평평해져서 함께 오르락내리락하고, 한쪽이 많으면 그쪽이 쿵 내려간다.
 * 1~2단계는 한 명씩 태우며 시소가 어떻게 기우는지 보고, 3단계부터는 모여 있는 친구들 가운데 한 무리를 한눈에 고른다.
 * 한눈에 알아볼 수 있게 한쪽은 많아야 네 명(SEESAW_MOST)이다
 */
export interface SeesawLevel {
  /** one: 한 명씩 태우고 내린다 · group: 모여 있는 무리 가운데 하나를 골라 한꺼번에 태운다 */
  pick: "one" | "group";
  /** 왼쪽에 앉아 있는 친구 수 */
  min: number;
  max: number;
  /** group: 고를 무리의 수 · one: 왼쪽보다 이만큼 더 많이 기다린다 */
  groups: number;
  /** 다른 무리는 왼쪽과 적어도 이만큼 차이 난다 */
  gap: number;
  /** (one) 똑같아진 뒤에도 시소가 멈출 때까지는 더 탈 수 있다. 시소를 보고 멈춰야 한다 (아니면 똑같아진 다음에는 안 탄다) */
  watch: boolean;
  /** (group) 시소에 앉는 모양과 다르게 흩어져 모여 있다. 모양이 아니라 얼마나 있는지를 봐야 한다 */
  loose: boolean;
  /** (group) 받침이 시소를 붙잡고 있다가 고른 다음에 빠진다. 기운 것을 보지 않고 먼저 맞혀 본다 */
  posts: boolean;
  /** (group) 왼쪽과 오른쪽의 동물이 다르다. 달라도 똑같을 수 있다 */
  mixed: boolean;
}

/** 시소 한쪽에 앉는 친구는 많아야 이만큼 */
export const SEESAW_MOST = 4;

export const SEESAW_LEVELS: SeesawLevel[] = [
  { pick: "one", min: 1, max: 2, groups: 2, gap: 1, watch: false, loose: false, posts: false, mixed: false },
  { pick: "one", min: 2, max: 3, groups: 2, gap: 1, watch: true, loose: false, posts: false, mixed: false },
  { pick: "group", min: 1, max: 4, groups: 2, gap: 2, watch: false, loose: false, posts: false, mixed: false },
  { pick: "group", min: 1, max: 3, groups: 2, gap: 1, watch: false, loose: false, posts: false, mixed: false },
  { pick: "group", min: 1, max: 4, groups: 3, gap: 1, watch: false, loose: false, posts: false, mixed: false },
  { pick: "group", min: 2, max: 4, groups: 3, gap: 1, watch: false, loose: true, posts: true, mixed: false },
  { pick: "group", min: 2, max: 4, groups: 3, gap: 1, watch: false, loose: true, posts: true, mixed: true },
];

/** 시소를 타는 친구들 (이름으로 목소리를 찾는다. 그림은 art/seesaw). 귀가 작아서 겹쳐 앉아도 뒤에 앉은 친구가 보인다 */
export const SEESAW_FRIENDS = ["강아지", "판다", "돼지", "곰", "펭귄", "개구리", "고양이", "코알라"] as const;

/**
 * 고를 무리들의 친구 수 (섞어서). 왼쪽과 똑같은 무리가 꼭 하나 있고, 나머지는 왼쪽과 gap 넘게 차이 난다.
 * 한 명 차이까지 나오는 단계면 꼭 한 명 차이 나는 무리를 하나 넣는다 (한눈에 다른 무리들만 나오지 않게)
 */
export function seesawGroups(left: number, lv: SeesawLevel): number[] {
  const all = Array.from({ length: lv.max }, (_, i) => i + 1).filter((n) => Math.abs(n - left) >= lv.gap);
  const near = shuffle(all.filter((n) => Math.abs(n - left) === 1));
  const rest = shuffle(all.filter((n) => n !== near[0]));
  return shuffle([left, ...near.slice(0, 1), ...rest].slice(0, lv.groups));
}

/** 몇 마리일까?의 숨는 곳 (판마다 다른 곳으로 간다) */
export type HideTheme = "meadow" | "farm" | "winter" | "beach";

/** 친구들이 숨는 물건 (그림은 art/hide) */
export type HideCover =
  | "bush"
  | "flowers"
  | "stump"
  | "pumpkins"
  | "hay"
  | "maple"
  | "snow"
  | "pine"
  | "gift"
  | "umbrella"
  | "castle"
  | "rock"
  | "daisy"
  | "gourd"
  | "snowman"
  | "ball";

/**
 * 곳마다: 숨는 물건 세 가지 · 커다란 친구가 숨었다고 우기는 아주 작은 물건 ·
 * 아무도 없는 데를 들추면 날아오르는 것 (없으면 눈가루만 날린다)
 */
export const HIDE_THEMES: Record<HideTheme, { covers: HideCover[]; tiny: HideCover; bug?: string }> = {
  meadow: { covers: ["bush", "flowers", "stump"], tiny: "daisy", bug: "🦋" },
  farm: { covers: ["pumpkins", "hay", "maple"], tiny: "gourd", bug: "🐞" },
  winter: { covers: ["snow", "pine", "gift"], tiny: "snowman" },
  beach: { covers: ["umbrella", "castle", "rock"], tiny: "ball", bug: "🦋" },
};

/** 숨는 친구들 (이름으로 목소리를 찾는다. 그림은 art/hide 의 같은 차례) */
export const HIDE_FRIENDS = [
  "토끼",
  "강아지",
  "고양이",
  "곰",
  "판다",
  "원숭이",
  "생쥐",
  "코알라",
  "돼지",
  "여우",
  "호랑이",
  "사자",
  "코끼리",
  "햄스터",
  "개구리",
  "기린",
  "사슴",
  "양",
] as const;

export type HideName = (typeof HIDE_FRIENDS)[number];

/** 귀 · 뿔만 내밀어도 보이는 친구들 (귀만 쫑긋 보이는 단계) */
export const HIDE_EARS: HideName[] = ["토끼", "고양이", "생쥐", "여우", "기린", "사슴"];

/** 아주 작은 물건 뒤에 숨었다고 우기면 재미있는 커다란 친구들 */
export const HIDE_BIG: HideName[] = ["곰", "판다", "호랑이", "사자", "코끼리", "기린"];

/** 숨은 모습: 눈까지 빼꼼 · 귀만 쫑긋 · 머리끝까지 꼭꼭 */
export type HidePose = "peek" | "ears" | "gone";

/**
 * 몇 마리일까? (숨바꼭질): 숨은 친구가 몇인지 보고 숫자 버섯을 누르면, 그만큼 친구들이 나와서
 * 버섯 위로 하나씩 폴짝 올라선다. 단계마다 수를 알아보는 방법이 다르다.
 * 보고 한눈에 알기(1~3) → 귀만 보고 · 하나씩 들어가는 것을 기억해서 · 까꿍 하는 사이에 알기(4~6) →
 * 다섯(열)이 사는 집에 이어서 알기(7~10). 버섯은 늘 차례대로 서 있어서 수가 커지는 길이 보인다.
 */
export interface HideLevel {
  /** 밖에 숨는 친구 수 */
  min: number;
  max: number;
  /** 숫자 버섯의 수 */
  caps: number;
  /** 갓에 그 수만큼 점을 찍는다 (숫자를 아직 모르는 아이도 세어서 찾을 수 있다) */
  dots: boolean;
  pose: HidePose;
  /** 다 숨은 다음 다 같이 까꿍! 하고 다시 숨는다 */
  pop: boolean;
  /** 큰 바구니에 하나씩 쏙쏙 들어간다 */
  den: boolean;
  /** 같은 친구들이 같은 물건 뒤에 숨는다 (아니면 친구도 숨는 곳도 제각각) */
  same: boolean;
  /** 집의 층수 (한 층에 다섯. 여럿이면 판마다 고르고, 없으면 집이 없다) */
  floors: number[];
}

const HIDE_PLAIN = { dots: true, pose: "peek", pop: false, den: false, same: false, floors: [] } satisfies Partial<HideLevel>;

export const HIDE_LEVELS: HideLevel[] = [
  { ...HIDE_PLAIN, min: 1, max: 3, caps: 3, same: true },
  { ...HIDE_PLAIN, min: 2, max: 4, caps: 4, same: true },
  { ...HIDE_PLAIN, min: 2, max: 5, caps: 5 },
  { ...HIDE_PLAIN, min: 1, max: 3, caps: 4, pose: "ears", pop: true },
  { ...HIDE_PLAIN, min: 2, max: 4, caps: 5, pose: "gone", den: true },
  { ...HIDE_PLAIN, min: 2, max: 5, caps: 5, dots: false, pose: "gone", pop: true },
  { ...HIDE_PLAIN, min: 1, max: 5, caps: 5, dots: false, floors: [1] },
  { ...HIDE_PLAIN, min: 1, max: 5, caps: 5, dots: false, floors: [1], pose: "ears", pop: true },
  { ...HIDE_PLAIN, min: 1, max: 5, caps: 5, dots: false, floors: [2] },
  { ...HIDE_PLAIN, min: 1, max: 5, caps: 5, dots: false, floors: [2, 3], pose: "ears", pop: true },
];

/** 집 한 층에 사는 친구 수 */
export const HIDE_FLOOR = 5;

/** 그 단계에서 나오는 가장 작은 수 · 가장 큰 수 (집에 사는 친구까지 모두) */
export function hideRange(lv: HideLevel): [number, number] {
  const floors = lv.floors.length ? lv.floors : [0];
  return [Math.min(...floors) * HIDE_FLOOR + lv.min, Math.max(...floors) * HIDE_FLOOR + lv.max];
}

/** 몇 마리일까?에서 나오는 가장 큰 수 */
export const HIDE_MOST = Math.max(...HIDE_LEVELS.map((l) => hideRange(l)[1]));

/**
 * 누가 도와줄까?: 길을 가다가 만나는 곳마다, 도와줄 수 있는 친구를 견주어 부른다. 견주는 것은 곳마다 하나다:
 * 개울(길이) · 사과나무(키) · 굴(크기) · 널뛰기와 열기구(무게) · 연못(등의 넓이).
 * 단계마다 견주는 방법이 다르다: 한눈에 다른 둘(1~2) → 조금 다른 둘, 여섯 곳 모두(3) → 셋 가운데 제일(4~5) →
 * 겉모습에 속지 않기(6~7) → 무엇을 견줄지 스스로 알아내기(8)
 */
export interface CompareLevel {
  places: readonly ComparePlace[];
  /** 같은 곳을 두 판씩 이어서 한다 (방금 본 까닭을 바로 써 볼 수 있게) */
  twice: boolean;
  /** 다른 친구들의 크기: 도와줄 수 있는 친구에 견줘 이만큼 짧고 작고 가볍다 (작은 친구 · 가벼운 친구를 부르는 곳에서는 거꾸로 그만큼 크다) */
  sizes: readonly number[];
  /** 겉모습에 속기 쉽게 선다: 짧은 강아지가 머리는 더 앞에 있고, 작은 기린이 그루터기에 올라서 있고, 크기는 같은데 무게만 다르다 */
  trick: boolean;
  /** "더 긴 친구를 불러 줘!" 처럼 무엇을 견줄지 말해 준다. 아니면 하고 싶은 일만 말하고 "누가 도와줄까?" */
  named: boolean;
}

const COMPARE_ALL = ["bridge", "apple", "hole", "launch", "balloon", "raft"] as const;

export const COMPARE_LEVELS: CompareLevel[] = [
  // 처음에는 길고 큰 쪽을 부르는 두 곳만
  { places: ["bridge", "apple"], twice: true, sizes: [0.5], trick: false, named: true },
  { places: ["hole", "launch", "bridge", "apple"], twice: true, sizes: [0.5], trick: false, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.64], trick: false, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.72, 0.45], trick: false, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.8, 0.62], trick: false, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.64], trick: true, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.76, 0.54], trick: true, named: true },
  { places: COMPARE_ALL, twice: false, sizes: [0.76, 0.54], trick: false, named: false },
];

/** 숫자를 부르는 말: 하나 둘 셋 · 일 이 삼. 한 판은 한 가지로만 부른다 */
export type WakeWords = "native" | "sino";

/**
 * 잠꾸러기 숫자: 자고 있는 숫자들 가운데 병아리가 부르는 숫자를 깨운다 (소리와 모양 잇기).
 * 18단계. 어려워지는 것은 수의 크기뿐이다: 한 단계에 새 숫자가 하나씩 는다 (1~3 → 1~4 → … → 1~10).
 * 10을 넘으면 범위를 열 개로 두어 아래쪽 작은 수가 하나씩 빠진다 (2~11, 3~12 … 11~20).
 * 자는 숫자는 셋이다. 4까지만 나오는 처음 두 단계는 소리가 비슷한 수(일 · 이, 삼 · 사)를 빼면 셋이 모이지 않아서 둘
 */
export interface WakeLevel {
  min: number;
  max: number;
  sleepers: number;
}

export const WAKE_LEVELS: WakeLevel[] = Array.from({ length: MAX_NUMBER - 2 }, (_, i) => ({
  min: Math.max(1, i + 3 - 9),
  max: i + 3,
  sleepers: i < 2 ? 2 : 3,
}));

/**
 * 한 판에 같이 재우지 않는 짝: 뒤집힌 모양이거나 한 획 차이(6 · 9, 1 · 7), 또는 부르는 소리가 비슷한 것(일 · 이, 셋 · 넷).
 * 부르는 말에 따라 비슷한 소리가 다르다
 */
const WAKE_APART: Record<"shape" | WakeWords, [number, number][]> = {
  shape: [[6, 9], [16, 19], [1, 7], [11, 17]],
  native: [[3, 4], [5, 6], [6, 8], [13, 14], [15, 16], [16, 18]],
  sino: [[1, 2], [3, 4], [7, 8], [11, 12], [13, 14], [17, 18], [12, 20]],
};

/** 새 숫자(그 단계의 가장 큰 수)는 이만큼의 판에 나온다 */
const WAKE_NEW_CHANCE = 0.55;

/**
 * 한 판에 재울 숫자들. must 는 되도록 꼭 넣고(지난 판에 헷갈린 수 · 처음 만나는 수. 단계 범위를 넘어도 된다),
 * 바로 앞 판(prev)과는 되도록 겹치지 않게 한다
 */
export function wakeNumbers(lv: WakeLevel, how: WakeWords, must: number[] = [], prev: number[] = []): number[] {
  const all = Array.from({ length: lv.max - lv.min + 1 }, (_, i) => lv.min + i);
  for (const n of must) if (!all.includes(n)) all.push(n);
  const apart = [...WAKE_APART.shape, ...WAKE_APART[how]];
  const fits = (a: number, b: number) => !apart.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  const teams = all.reduce<number[][]>(
    (list, n) => [...list, ...list.filter((t) => t.length < lv.sleepers && t.every((m) => fits(m, n))).map((t) => [...t, n])],
    [[]],
  );
  const wantNew = Math.random() < WAKE_NEW_CHANCE;
  const same = (t: number[], xs: number[]) => t.filter((n) => xs.includes(n)).length;
  const score = (t: number[]) => same(t, must) * 10 - same(t, prev) * 2 + (t.includes(lv.max) === wantNew ? 3 : 0) + Math.random();
  const full = teams.filter((t) => t.length === lv.sleepers).map((t) => ({ t, s: score(t) }));
  return shuffle(full.reduce((a, b) => (b.s > a.s ? b : a)).t);
}

/** 부르는 차례. 마지막은 하나만 남아서 저절로 맞으므로, 익혀야 하는 수(first)는 마지막에 부르지 않는다 */
export function wakeCalls(nums: number[], first: number[] = []): number[] {
  const calls = shuffle(nums);
  const last = calls.length - 1;
  if (first.includes(calls[last])) {
    const i = calls.findIndex((n) => !first.includes(n));
    if (i >= 0) [calls[i], calls[last]] = [calls[last], calls[i]];
  }
  return calls;
}

/**
 * 아이스크림 하나 더: 옆 친구보다 하나 더 많으면 다음 수, 하나 적으면 앞의 수.
 * 답 숫자나 "더하기 · 빼기" 를 고르는 놀이가 아니라, 나란히 선 옆 친구 것을 보고 아이가 손으로 그 수를 만든다.
 * 어려워지는 것은 수의 크기이고, 만드는 방법은 세 번만 바뀐다: 똑같이 담긴 콘에 한 덩이만 얹거나 덜기(same) →
 * 빈 콘에 처음부터 쌓기(build) → 옆 친구가 벌써 다 먹어서 숫자만 보고 쌓기(numeral)
 */
export interface ScoopLevel {
  /** 친구들이 받는 덩이 수 */
  min: number;
  max: number;
  /** 하나 더만 · 하나 빼기만 · 섞인다 */
  ops: "more" | "less" | "mix";
  way: "same" | "build" | "numeral";
  /** 맨 처음 친구 다음에 오는 친구 수 (아이가 만드는 횟수) */
  turns: number;
  /** 조금 담긴 콘을 들고 온다 (수가 커도 두 번에서 네 번만 얹으면 되게) */
  base: boolean;
}

export const SCOOP_LEVELS: ScoopLevel[] = [
  { min: 1, max: 4, ops: "more", way: "same", turns: 2, base: false },
  { min: 1, max: 5, ops: "more", way: "same", turns: 3, base: false },
  { min: 1, max: 5, ops: "less", way: "same", turns: 3, base: false },
  { min: 1, max: 5, ops: "mix", way: "same", turns: 3, base: false },
  { min: 5, max: 10, ops: "mix", way: "same", turns: 3, base: false },
  { min: 1, max: 5, ops: "more", way: "build", turns: 3, base: false },
  { min: 1, max: 5, ops: "mix", way: "build", turns: 3, base: false },
  { min: 5, max: 10, ops: "mix", way: "build", turns: 3, base: true },
  { min: 1, max: 5, ops: "mix", way: "numeral", turns: 3, base: false },
  { min: 5, max: 10, ops: "mix", way: "numeral", turns: 3, base: true },
];

/** 한 판의 줄거리: 맨 처음 친구의 수 · 차례로 하나 더(1)인지 하나 적게(-1)인지 · 콘에 벌써 담겨 있는 수 */
export interface ScoopPlan {
  first: number;
  ops: (1 | -1)[];
  bases: number[];
}

/** 다음 판의 줄거리. 바로 앞 판(prev)과 같은 줄거리는 피하고, 섞이는 단계에서는 하나 더와 하나 빼기가 한 판에 다 나온다 */
export function scoopPlan(lv: ScoopLevel, prev?: ScoopPlan): ScoopPlan {
  const all: { first: number; ops: (1 | -1)[] }[] = [];
  for (let first = lv.min; first <= lv.max; first++) {
    for (let bits = 0; bits < 1 << lv.turns; bits++) {
      const ops = Array.from({ length: lv.turns }, (_, i) => ((bits >> i) & 1 ? 1 : -1) as 1 | -1);
      const kinds = ops.includes(1) ? (ops.includes(-1) ? "mix" : "more") : "less";
      if (kinds !== lv.ops) continue;
      let n = first;
      if (ops.every((op) => (n += op) >= lv.min && n <= lv.max)) all.push({ first, ops });
    }
  }
  const fresh = all.filter((p) => p.first !== prev?.first && p.ops.join() !== prev?.ops.join());
  const other = all.filter((p) => p.first !== prev?.first || p.ops.join() !== prev?.ops.join());
  const { first, ops } = pick(fresh.length ? fresh : other.length ? other : all);
  let n = first;
  return { first, ops, bases: ops.map((op) => (lv.base ? Math.max(1, (n += op) - randomInt(2, 4)) : 0)) };
}

/**
 * 첨벙첨벙 목욕탕: 친구가 한 명 들어오거나(하나 더) 나가면(하나 빼기) 물속에 모두 몇인지 숫자 오리로 고른다.
 * 하나 더를 하나 빼기보다 먼저 익힌다. 두세 살은 "하나 더하면 다음 수" 를 먼저 알고, 빼기를 물어도 다음 수를 고르기 쉽다
 * (Sella & Lucangeli 2020, https://doi.org/10.1016/j.cognition.2019.104104).
 */
export interface BathLevel {
  /** 물속 친구 수 (답이 되는 수도 이 안에서) */
  min: number;
  max: number;
  /** 벤치에 앉는 오리 (이어지는 수). 눈금도 이만큼 있다 */
  ducks: number;
  ops: "add" | "take" | "both";
  /** 한 판에 친구가 들고 나는 횟수 */
  steps: number;
  /** 눈금에 숫자가 적혀 있다: 물이 한 칸 올라가면 어느 숫자에 닿을지 눈으로 보고 고를 수 있다 */
  marks: boolean;
  /** 오리가 차례대로 앉지 않는다 */
  mixed?: boolean;
  /**
   * 거품이 물속 친구들을 가려서 세어 볼 수 없다.
   * duck: 지금 수의 오리는 거품 위에 떠 있다 · all: 오리도 벤치로 돌아와서 지금이 몇이었는지 기억해야 한다
   */
  foam?: "duck" | "all";
}

export const BATH_LEVELS: BathLevel[] = [
  // 눈금의 숫자를 보며: 하나 더 → 하나 빼기 → 섞어서
  { min: 1, max: 4, ducks: 3, ops: "add", steps: 2, marks: true },
  { min: 1, max: 5, ducks: 4, ops: "add", steps: 3, marks: true },
  { min: 1, max: 4, ducks: 3, ops: "take", steps: 2, marks: true },
  { min: 1, max: 5, ducks: 4, ops: "take", steps: 3, marks: true },
  { min: 1, max: 5, ducks: 5, ops: "both", steps: 3, marks: true },
  // 눈금의 숫자 없이, 그다음에는 오리가 섞여 앉아서 (자리로 맞히지 않게)
  { min: 1, max: 5, ducks: 5, ops: "both", steps: 3, marks: false },
  { min: 1, max: 6, ducks: 5, ops: "both", steps: 3, marks: false, mixed: true },
  // 거품에 가려진 친구들: 세지 않고 머릿속으로
  { min: 1, max: 5, ducks: 5, ops: "both", steps: 3, marks: true, foam: "duck" },
  { min: 1, max: 5, ducks: 5, ops: "both", steps: 3, marks: true, foam: "all" },
  // 다섯보다 큰 수
  { min: 4, max: 8, ducks: 5, ops: "both", steps: 3, marks: true },
  { min: 5, max: 10, ducks: 5, ops: "both", steps: 3, marks: false, mixed: true },
  { min: 5, max: 10, ducks: 5, ops: "both", steps: 3, marks: true, foam: "duck" },
];

/** 목욕하러 오는 친구들 (그림은 art/bath 의 BATHERS 와 같은 차례, 목소리는 이름으로 찾는다: lib/voices) */
export const BATHER_NAMES = ["카피바라", "원숭이", "곰", "토끼", "판다", "돼지", "강아지", "고양이", "코알라", "펭귄", "하마", "햄스터"] as const;

/** 한 판의 줄거리: 처음에 몇 명이 있고, 차례로 한 명이 들어오는지(1) 나가는지(-1) */
export interface BathPlan {
  start: number;
  ops: (1 | -1)[];
  /** 오리가 앉은 차례 */
  seats: number[];
}

/**
 * 다음 판의 줄거리. 늘 벤치의 오리 안에서 오르내린다.
 * 바로 앞 판(prev)과 같은 줄거리는 피하고, again(지난 판에 헷갈린 수와 그때 한 일)이 있으면 그 일이 되도록 다시 나오게 한다
 */
export function bathPlan(lv: BathLevel, prev?: BathPlan, again?: { from: number; op: 1 | -1 } | null): BathPlan {
  const all: { start: number; ops: (1 | -1)[]; lo: number }[] = [];
  for (let lo = lv.min; lo + lv.ducks - 1 <= lv.max; lo++) {
    const hi = lo + lv.ducks - 1;
    for (let bits = 0; bits < 1 << lv.steps; bits++) {
      const ops = Array.from({ length: lv.steps }, (_, i) => ((bits >> i) & 1 ? 1 : -1) as 1 | -1);
      if (lv.ops !== "both" ? ops.some((v) => v !== (lv.ops === "add" ? 1 : -1)) : !ops.includes(1) || !ops.includes(-1)) continue;
      for (let start = lo; start <= hi; start++) {
        let n = start;
        if (ops.every((v) => (n += v) >= lo && n <= hi)) all.push({ start, ops, lo });
      }
    }
  }
  const same = (p: { start: number; ops: number[] }) => p.start === prev?.start && p.ops.join() === prev.ops.join();
  const has = (p: { start: number; ops: number[] }) => {
    let n = p.start;
    return p.ops.some((v) => {
      const hit = n === again?.from && v === again.op;
      n += v;
      return hit;
    });
  };
  const fresh = all.filter((p) => !same(p));
  const pool = again ? fresh.filter(has) : [];
  // 앞 판과 시작하는 수가 다른 쪽을 먼저
  const list = pool.length ? pool : fresh.length ? fresh : all;
  const moved = list.filter((p) => p.start !== prev?.start);
  const { start, ops, lo } = pick(moved.length ? moved : list);
  const line = Array.from({ length: lv.ducks }, (_, i) => lo + i);
  let seats = line;
  if (lv.mixed) for (let i = 0; i < 6 && seats.every((n, j) => j === 0 || n > seats[j - 1]); i++) seats = shuffle(line);
  return { start, ops, seats };
}

/** 와르르 친구 탑의 곳 (판마다 다른 곳으로 간다. 그림은 art/tower) */
export type TowerPlace = "flower" | "leaf" | "snow" | "beach" | "night";

export const TOWER_PLACES: TowerPlace[] = ["flower", "leaf", "snow", "beach", "night"];

/** 한 판에 지나가는 문의 수 */
export const TOWER_DOORS = 3;

/**
 * 와르르 친구 탑 (하나 더 · 하나 빼기 가운데 무엇을 할지 아이가 고른다).
 * 목말을 탄 친구들이 수레를 타고 과일이 달린 문을 지나간다. 문은 탑보다 꼭 한 층 높거나 한 층 낮다.
 * 처음에는 가서 해 보고 알고(안 닿아 · 콩), 다음에는 눈으로 보고 미리 알고, 그다음에는 천에 덮인 문의 숫자만 보고 안다.
 * 첨벙첨벙 목욕탕처럼 "하나 더하면 몇?" 을 묻지 않는다. "몇이 되려면 하나 더일까, 하나 빼기일까?" 를 고르는 놀이다
 */
export interface TowerLevel {
  /** 탑과 문의 층수 */
  min: number;
  max: number;
  /** 지금 필요한 발판 하나만 나온다 (친구가 하나 더 타고 하나 내리면 어떻게 되는지 본다) */
  solo: boolean;
  /** 문 앞에 멈추지 않고 먼저 가 본다: 과일이 안 닿거나 대들보에 콩 한다 */
  tries: boolean;
  /** 문이 천에 덮여 있고 몇 층짜리인지 숫자만 보인다. 고르고 나면 천이 걷힌다 */
  veil: boolean;
  /** 수레에 지금 몇 층인지 적혀 있다 (없으면 세거나 기억한다) */
  badge: boolean;
}

export const TOWER_LEVELS: TowerLevel[] = [
  // 가서 해 보고 안다
  { min: 1, max: 3, solo: true, tries: true, veil: false, badge: true },
  { min: 1, max: 3, solo: false, tries: true, veil: false, badge: true },
  { min: 1, max: 5, solo: false, tries: true, veil: false, badge: true },
  // 가 보지 않고 눈으로 견주어 안다
  { min: 1, max: 5, solo: false, tries: false, veil: false, badge: true },
  // 숫자만 보고 안다
  { min: 1, max: 3, solo: false, tries: false, veil: true, badge: true },
  { min: 1, max: 5, solo: false, tries: false, veil: true, badge: true },
  { min: 1, max: 5, solo: false, tries: false, veil: true, badge: false },
  // 다섯보다 큰 수
  { min: 4, max: 8, solo: false, tries: false, veil: true, badge: true },
  { min: 5, max: 10, solo: false, tries: false, veil: true, badge: true },
  { min: 5, max: 10, solo: false, tries: false, veil: true, badge: false },
];

/** 탑을 쌓는 친구들 (그림은 art/tower 의 차례와 같고, 목소리는 이름으로 찾는다). 위 친구를 가리지 않게 귀가 짧은 친구들만 */
export const TOWER_FRIENDS = ["곰", "돼지", "개구리", "판다", "고양이", "펭귄", "코알라", "호랑이", "여우", "생쥐", "강아지", "사자", "하마", "햄스터"] as const;

/** 한 판에 나오는 친구 수: 가장 높은 탑에서도 하나 더 눌러 볼 수 있게 한 명 더 */
export const towerCrew = (lv: TowerLevel) => lv.max + 1;

/** 한 판의 줄거리: 처음에 몇 층이고, 차례로 몇 층짜리 문을 지나는지 (늘 한 층 차이) */
export interface TowerPlan {
  start: number;
  gates: number[];
}

/**
 * 다음 판의 줄거리. 하나 더와 하나 빼기가 한 판에 다 나온다(처음 단계는 늘 하나 더부터).
 * 바로 앞 판(prev)과 같은 줄거리 · 같은 시작은 피하고, again(지난 판에 헷갈린 수와 그때 해야 했던 일)이 있으면 되도록 다시 나온다
 */
export function towerPlan(lv: TowerLevel, prev?: TowerPlan, again?: { from: number; op: 1 | -1 } | null): TowerPlan {
  const all: TowerPlan[] = [];
  for (let start = lv.min; start <= lv.max; start++) {
    for (let bits = 0; bits < 1 << TOWER_DOORS; bits++) {
      const ops = Array.from({ length: TOWER_DOORS }, (_, i) => ((bits >> i) & 1 ? 1 : -1));
      if (!ops.includes(1) || !ops.includes(-1) || (lv.solo && ops[0] < 0)) continue;
      let n = start;
      const gates = ops.map((op) => (n += op));
      // 마지막에는 둘은 되어야 와르르 무너진다
      if (gates.every((m) => m >= lv.min && m <= lv.max) && n > 1) all.push({ start, gates });
    }
  }
  const same = (p: TowerPlan) => p.start === prev?.start && p.gates.join() === prev.gates.join();
  const has = (p: TowerPlan) => p.gates.some((m, i) => (i ? p.gates[i - 1] : p.start) === again?.from && m === again.from + again.op);
  const fresh = all.filter((p) => !same(p));
  const pool = again ? fresh.filter(has) : [];
  const list = pool.length ? pool : fresh;
  const moved = list.filter((p) => p.start !== prev?.start);
  return pick(moved.length ? moved : list);
}

/** 쑥쑥 콩나무가 자라는 곳 (판마다 다른 곳에서 돋아 다른 꼭대기에 닿는다. 그림은 art/beanPlaces) */
export type BeanPlace = "yard" | "meadow" | "beach" | "snow" | "woods";

export const BEAN_PLACES: BeanPlace[] = ["yard", "meadow", "beach", "snow", "woods"];

/**
 * 쑥쑥 콩나무 (가르기와 모으기). 긴 잎에 앉은 콩들이 두 깍지 침대로 갈라져 자고, 깨어나 다시 잎에 모이면 콩나무가 자란다.
 * 같은 수를 차례마다 다르게 가른다: 다섯은 하나와 넷이기도 하고 둘과 셋이기도 하다.
 * 어디서 갈라도 맞는 데서 시작해서, 보이는 침대에 맞춰 가르고, 자는 콩을 골라 모으고, 그다음에 숫자만 보고 한다
 */
export interface BeanLevel {
  /** 잎에 앉는 콩의 수 (전체) */
  min: number;
  max: number;
  /** free 아무 데서나 가른다 · split 두 깍지에 맞춰 가른다 · join 깍지를 골라 잎에 모은다 · both 판마다 번갈아 */
  ask: "free" | "split" | "join" | "both";
  /** 깍지가 닫혀 있고 몇인지 숫자만 보인다 */
  signs: boolean;
}

export const BEAN_LEVELS: BeanLevel[] = [
  // 아무 데서나 갈라도 된다: 갈라도 다시 모으면 그대로인 것을 본다
  { min: 2, max: 3, ask: "free", signs: false },
  // 보이는 침대에 맞춰 가른다
  { min: 3, max: 3, ask: "split", signs: false },
  { min: 3, max: 4, ask: "split", signs: false },
  // 자는 콩을 골라 잎을 꽉 채운다
  { min: 3, max: 4, ask: "join", signs: false },
  { min: 4, max: 5, ask: "split", signs: false },
  { min: 4, max: 5, ask: "join", signs: false },
  // 숫자만 보고
  { min: 3, max: 5, ask: "split", signs: true },
  { min: 3, max: 5, ask: "join", signs: true },
  // 다섯보다 큰 수
  { min: 5, max: 7, ask: "both", signs: true },
  { min: 7, max: 10, ask: "both", signs: true },
  // 열 만들기
  { min: 10, max: 10, ask: "both", signs: true },
];

/** 쑥쑥 콩나무에서 나오는 가장 큰 수 */
export const BEAN_MOST = Math.max(...BEAN_LEVELS.map((l) => l.max));

/** 한 판의 줄거리 (src/lib/beans 가 그대로 움직인다) */
export interface BeanPlan {
  /** 전체 */
  n: number;
  ask: "free" | "split" | "join";
  /** 차례마다: 가르기는 두 깍지의 침대 수, 모으기는 처음에 달린 깍지 셋의 콩 수, 아무 데서나 가르기는 빈 칸 */
  turns: number[][];
}

/** 모으기에서 고르기 어렵게 섞어 두는 수: 맞는 수(need)와 비슷하면서 이미 달린 것과 다른 수 */
function beanOther(n: number, need: number, others: number[]): number {
  const all = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const fresh = all.filter((k) => k !== need && !others.includes(k));
  const near = (fresh.length ? fresh : all).sort((a, b) => Math.abs(a - need) - Math.abs(b - need));
  return pick(near.slice(0, 3));
}

/** 모으기: 깨워서 비워진 깍지 자리에 다음에 달릴 깍지의 콩 수. 남은 자리(need)에 꼭 맞는 깍지가 늘 하나는 있다 */
export function beanRefill(n: number, need: number, others: number[]): number {
  return others.includes(need) ? beanOther(n, need, others) : need;
}

/**
 * 다음 판의 줄거리. 한 판 동안 전체는 그대로이고 가르는 곳만 차례마다 바뀐다(셋까지는 두 번, 넷부터는 세 번).
 * 그 단계의 가장 큰 수가 조금 더 자주 나오고, again(지난 판에 헷갈린 전체와 한쪽)이 있으면 같은 수를 그 자리부터 다시 가른다
 */
export function beanPlan(lv: BeanLevel, prev?: BeanPlan, again?: { n: number; part: number } | null): BeanPlan {
  const ask = lv.ask !== "both" ? lv.ask : prev ? (prev.ask === "join" ? "split" : "join") : "split";
  const pool = Array.from({ length: lv.max - lv.min + 1 }, (_, i) => lv.min + i);
  const bag = pool.flatMap((k) => Array.from({ length: (k === lv.max ? 2 : 1) * (k === prev?.n ? 1 : 2) }, () => k));
  // 아무 데서나 가르는 단계는 둘에서 시작한다 (꽃봉오리가 하나뿐이라 무엇을 누를지 바로 안다)
  const n = again && pool.includes(again.n) ? again.n : ask === "free" && !prev ? lv.min : pick(bag);
  const times = n <= 3 ? 2 : 3;
  if (ask === "free") return { n, ask, turns: Array.from({ length: times }, () => []) };

  const last = prev?.n === n ? prev.turns[prev.turns.length - 1][0] : 0;
  let parts = shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1));
  // 다섯보다 크면 자리만 바뀐 짝(3과 7 · 7과 3)이 한 판에 같이 나오지 않게 한다
  if (n > 5) parts = parts.filter((a, i) => !parts.slice(0, i).includes(n - a));
  // 앞 판의 마지막과 같은 데서 시작하지 않는다 (셋은 가를 데가 둘뿐이라, 늘 번갈아 나와서 외우지 않게 그냥 섞는다)
  if (n > 3 && parts[0] === last) parts = [...parts.slice(1), parts[0]];
  if (again?.n === n) parts = [again.part, ...parts.filter((a) => a !== again.part && (n <= 5 || a !== n - again.part))];
  const turns = Array.from({ length: times }, (_, i) => parts[i % parts.length]).map((a) => {
    if (ask === "split") return [a, n - a];
    return shuffle([a, n - a, beanOther(n, a, [a, n - a])]);
  });
  return { n, ask, turns };
}

/** 엘리베이터 아파트의 꼭대기 층 */
export const ELEVATOR_TOP = 20;

/**
 * 딩동 엘리베이터: 손님이 "오 층 눌러 주세요!" 하면 그 층 버튼을 누른다.
 * 엘리베이터는 늘 1층에서 손님을 태우므로 목적지는 2층부터다.
 * 10단계. 2~3층에서 시작해 한 단계에 두 층씩 늘고(2~5층, 2~7층 … 2~19층, 마지막은 2~20층),
 * 새로 생긴 두 층이 합쳐서 2번에 1번 목적지로 나온다 (pickTarget, 마지막 단계의 20층은 4번에 1번).
 * 정답 버튼의 노란 빛은 두 번 틀리거나 한참 가만히 있을 때만 비춘다.
 * - floors: 누를 수 있는 층 (1~floors 층). 버튼판은 단계가 바뀌어도 자리가 그대로이게
 *   10층씩 묶어서 보여 주고, 묶음 안의 나머지 층(5층 단계의 6~10층 등)은 음영으로 눌리지 않게 둔다
 * - fresh: 그 단계에서 새로 생긴 층 (표에서 계산)
 */
export interface ElevatorLevel {
  floors: number;
  fresh: number[];
}

const ELEVATOR_TOPS = [3, 5, 7, 9, 11, 13, 15, 17, 19, ELEVATOR_TOP];

const ELEVATOR_FRESH = freshByLevel(ELEVATOR_TOPS);

export const ELEVATOR_LEVELS: ElevatorLevel[] = ELEVATOR_TOPS.map((floors, i) => ({
  floors,
  fresh: ELEVATOR_FRESH[i],
}));

/**
 * 이 층 이상으로 올라갈 때는 층을 한 낱말씩 끊지 않고 이어서 빠르게 센다
 * ("일 이 … 십" 과 "십일 십이 … 십오" 를 한 번에).
 */
export const ELEVATOR_RUN_FROM = 10;

/** 외우기: 여러 번 데려다 준 친구는 가끔 층을 말하지 않고 "우리 집에 데려다 줘!" 한다 */
export const ELEVATOR_MEMORY = {
  /** 이만큼 데려다 준 친구부터 */
  known: 5,
  /** 이 확률로 */
  chance: 0.1,
};

export interface Resident {
  emoji: string;
  name: string;
}

/**
 * 층마다 사는 친구. 늘 같은 층에 살아서 누가 몇 층에 사는지 외울 수 있다.
 * 1층은 병아리네 집(로비)이고, 2층부터 동물 친구 스티커북 순서대로 한 층에 한 친구씩 산다
 * (사자 2층, 토끼 3층, 판다 4층 … 돼지 20층).
 */
export function residentOf(floor: number): Resident {
  const s = floor >= 2 ? STICKERS[floor - 2] : undefined;
  return s ? { emoji: s.emoji, name: s.name } : { emoji: "🐤", name: "병아리" };
}

/**
 * 쏙쏙 나눠 주기: 아이가 가진 개수(max)가 단계마다 늘고, 친구는 1개부터 가진 개수까지 아무 수나 달라고 한다.
 * 끌거나 눌러서 준 뒤 "다 줬어요" 를 눌러야 끝난다.
 */
export const SHARE_LEVELS: CountLevel[] = [2, 3, 5, 7, 10, 15, 20].map((have) => ({ min: 1, max: have }));

/**
 * 딱 맞게 태워요: 버스·기차의 빈자리만큼 정류장의 친구를 골라 태운다.
 * - 쏙쏙 나눠 주기와 같은 단계를 10까지만 쓴다: 정류장 친구 수(riders)가 나눠 주기의 가진 개수(2·3·5·7·10)이고,
 *   자리(min~max)는 1개부터 그 수까지.
 * - 그 앞에 도움 단계(help)를 하나 둔다. 도움 단계는 그다음 단계와 수가 같고, 말은 더하지 않는 대신
 *   빈자리와 빈자리만큼의 친구를 노랗게 비춰서 무엇을 누를지 알려 준다.
 * - 끝의 세 단계는 다른 친구가 먼저 몇 자리에 타 있어서(taken), 남은 자리만큼만 태운다.
 * 빈자리 수는 보여 주지도 말하지도 않고, 고를 때만 "하나, 둘, 셋" 하고 세어 준다
 */
export interface BusLevel extends CountLevel {
  /** 정류장에서 기다리는 친구 수 */
  riders: number;
  /** 빈자리와 태울 친구, 다 고르면 출발 버튼까지 노랗게 비춘다 */
  help: boolean;
  /** 먼저 타 있는 친구 수 [가장 적게, 가장 많이] (늘 한 자리는 비어 있게 자리 수보다 적게) */
  taken: [number, number];
}

export const BUS_LEVELS: BusLevel[] = [
  { min: 1, max: 2, riders: 2, help: true, taken: [0, 0] },
  ...[2, 3, 5, 7, 10].map((n): BusLevel => ({ min: 1, max: n, riders: n, help: false, taken: [0, 0] })),
  // 먼저 탄 친구가 있다: 자리 3~5개 중 1~2자리 · 5~7개 중 1~3자리 · 8~10개 중 2~4자리
  { min: 3, max: 5, riders: 5, help: false, taken: [1, 2] },
  { min: 5, max: 7, riders: 7, help: false, taken: [1, 3] },
  { min: 8, max: 10, riders: 10, help: false, taken: [2, 4] },
];

/**
 * 똑같이 나눠요: 친구 둘(나중엔 셋)의 접시에 먹이를 똑같이 나눠 담는다.
 * 남는 것 없이 딱 나눠지는 수만 낸다 (친구 수 × 한 친구 몫). 접시가 좁아서 모두 합쳐 10개까지.
 * 한 단계에 여러 가지가 적혀 있으면 그중에서 고른다.
 */
export interface FairOption {
  /** 친구 수 */
  friends: number;
  /** 한 친구 몫 [가장 적게, 가장 많이] */
  each: [number, number];
}

export const FAIR_LEVELS: FairOption[][] = [
  [{ friends: 2, each: [1, 2] }],
  [{ friends: 2, each: [2, 3] }],
  [{ friends: 2, each: [3, 4] }],
  [{ friends: 3, each: [1, 2] }],
  [{ friends: 2, each: [4, 5] }],
  [{ friends: 3, each: [2, 3] }],
  [
    { friends: 2, each: [3, 5] },
    { friends: 3, each: [2, 3] },
  ],
];

/**
 * 똑같이 나눠요에서 나눠 주는 먹을 것 (모두 "개"로 세고, 톡톡 세기의 "쿠키 네 개!" 음성을 같이 쓴다).
 * 친구마다 좋아하는 먹이가 달라서, 누구나 좋아하는 간식으로 정했다
 */
export const FAIR_TREATS: CountItem[] = ["쿠키", "딸기", "사과", "도넛", "컵케이크", "사탕", "귤", "복숭아"].map(
  (name) => ITEMS.find((i) => i.name === name)!,
);

/**
 * 배고픈 악어: 접시 두 개 중에서 더 많은 쪽을 고른다.
 * 처음에는 차이가 큰 것(1과 3)만, 단계가 오르면 수가 커지고 차이가 줄어든다.
 * 앞의 단계는 접시에 가지런히 줄을 맞춰 놓고(한눈에 보기 쉽게), 뒤의 단계는 흩어 놓는다.
 */
export interface CrocLevel {
  /** 접시에 놓이는 가장 적은 수 · 가장 많은 수 */
  min: number;
  max: number;
  /** 두 접시의 차이가 적어도 이만큼 */
  diff: number;
  /** 많은 쪽이 적은 쪽의 적어도 몇 배 */
  ratio: number;
  /** 비슷한 수만 (차이가 이만큼 이하이고 ratio 배 미만) */
  near?: number;
  /** 흩어 놓기 */
  scatter: boolean;
}

export const CROC_LEVELS: CrocLevel[] = [
  { min: 1, max: 4, diff: 2, ratio: 2, scatter: false },
  { min: 1, max: 5, diff: 2, ratio: 1.6, scatter: false },
  { min: 1, max: 5, diff: 1, ratio: 1.5, scatter: false },
  { min: 1, max: 7, diff: 2, ratio: 1.5, scatter: true },
  { min: 2, max: 10, diff: 2, ratio: 1.5, scatter: true },
  { min: 2, max: 10, diff: 1, ratio: 1.3, scatter: true },
  { min: 3, max: 10, diff: 1, ratio: 1.5, near: 2, scatter: true },
];

/** 그 단계에서 나올 수 있는 [적은 쪽, 많은 쪽] */
export function crocPairs(lv: CrocLevel): [number, number][] {
  const out: [number, number][] = [];
  for (let a = lv.min; a <= lv.max; a++) {
    for (let b = a + 1; b <= lv.max; b++) {
      if (b - a < lv.diff) continue;
      if (lv.near !== undefined) {
        if (b - a <= lv.near && b / a < lv.ratio) out.push([a, b]);
      } else if (b / a >= lv.ratio) {
        out.push([a, b]);
      }
    }
  }
  return out;
}

/** 악어가 먹는 간식 (똑같이 나눠요와 같은 것. "도넛 다섯 개!" 음성을 같이 쓴다) */
export const CROC_SNACKS: CountItem[] = FAIR_TREATS;

/**
 * 치과 놀이: 하마가 입을 "아~" 벌리면 썩은 이가 몇 개인지 세어서 숫자를 고른다.
 * 몇 개 줄까와 같은 보기 방식(choices · spread)에, 입 안의 이 개수(teeth)가 단계마다 늘어난다.
 * 이는 위아래 반씩, 썩은 이는 그중 아무 자리에나 생긴다. 폰 화면에서 이가 너무 작아지지 않게 이는 16개까지.
 */
export interface DentistLevel extends HowManyLevel {
  /** 입 안의 이 개수 (짝수: 위아래 반씩) */
  teeth: number;
}

export const DENTIST_LEVELS: DentistLevel[] = [
  { min: 1, max: 3, teeth: 8, choices: 2, spread: "far" },
  { min: 1, max: 4, teeth: 8, choices: 3, spread: "any" },
  { min: 2, max: 5, teeth: 10, choices: 3, spread: "any" },
  { min: 3, max: 6, teeth: 12, choices: 3, spread: "any" },
  { min: 4, max: 8, teeth: 14, choices: 3, spread: "any" },
  { min: 5, max: 10, teeth: 16, choices: 3, spread: "any" },
  { min: 5, max: 10, teeth: 16, choices: 3, spread: "near" },
];

/** 치과 놀이에서 나오는 가장 많은 썩은 이 */
export const DENTIST_MAX = Math.max(...DENTIST_LEVELS.map((l) => l.max));

/**
 * 치과 놀이 보기: 남은 썩은 이 수(count)가 단계의 범위보다 작아도(덜 닦고 남은 것) 정답이 보기에 들어가고,
 * 오답은 그 수에서 단계의 가장 큰 수 사이에서 고른다.
 */
export function dentistChoices(count: number, lv: DentistLevel): number[] {
  return howManyChoices(count, { ...lv, min: Math.min(lv.min, count) });
}

/**
 * 곰 세 마리: 아빠 곰 · 엄마 곰 · 아기 곰에게 크기가 딱 맞는 물건(그릇 · 의자 · 모자)을 나눠 준다.
 * 숫자를 세지 않고 크기를 견주어 차례(큰 것 · 중간 것 · 작은 것)를 익히고, 같은 차례끼리 짝을 짓는다.
 * 단계가 오르면 도움(큰 곰부터 묻기 · 크기 차례대로 묻기 · 딱 맞는 크기를 흐리게 보여 주기 · 크기 순서대로 서기)이 빠지고,
 * 뒤에서는 거꾸로 물건을 보고 주인 곰을 고르며, 마지막에는 크기 차이가 줄어든다.
 */
export interface BearsLevel {
  /** 묻는 차례: 큰 곰부터 차례로(big) · 판마다 큰 곰부터 또는 아기 곰부터 차례로(ends) · 아무 차례로(any) */
  order: "big" | "ends" | "any";
  /** 지금 묻는 곰 앞에 딱 맞는 크기를 흐린 그림으로 보여 준다 */
  ghost: boolean;
  /** 곰들이 크기 순서대로 서지 않고 섞여 선다 */
  mixed: boolean;
  /** 묻는 방식: 곰의 물건 고르기(thing) · 물건의 주인 곰 고르기(owner) · 판마다 번갈아(both) */
  ask: "thing" | "owner" | "both";
  /** 크기 차이가 작다 */
  close: boolean;
}

export const BEARS_LEVELS: BearsLevel[] = [
  { order: "big", ghost: true, mixed: false, ask: "thing", close: false },
  { order: "ends", ghost: true, mixed: false, ask: "thing", close: false },
  { order: "any", ghost: false, mixed: false, ask: "thing", close: false },
  { order: "any", ghost: false, mixed: true, ask: "thing", close: false },
  { order: "any", ghost: false, mixed: true, ask: "owner", close: false },
  { order: "any", ghost: false, mixed: true, ask: "both", close: true },
];

/** 곰 가족 이름 (큰 순서) */
export const BEAR_NAMES = ["아빠 곰", "엄마 곰", "아기 곰"] as const;

/** 곰마다 다른 목소리 (큰 순서: 굵게 · 다정하게 · 높게). lib/voices.ts 의 목소리 묶음 */
export const BEAR_VOICES = ["big", "gentle", "small"] as const;

/** 곰들에게 나눠 주는 물건 (판마다 돌아가며 나온다) */
export const BEAR_THINGS = [
  { kind: "bowl", name: "그릇" },
  { kind: "chair", name: "의자" },
  { kind: "hat", name: "모자" },
] as const;

/** 곰 가족의 크기 (아빠 곰 그림 한 변을 1 로 본 엄마 곰 · 아기 곰의 크기). 물건도 같은 비율로 작아진다 */
export const BEAR_SIZES: Record<"far" | "close", [number, number, number]> = {
  far: [1, 0.76, 0.54],
  close: [1, 0.85, 0.7],
};

/**
 * 단체 사진 찰칵: 키가 서로 다른 친구들을 키 작은 친구부터 앞에 세워서 모두 보이게 사진을 찍는다.
 * 친구가 세 명에서 다섯 명으로 늘고, 이웃한 키의 차이(step)가 줄어든다.
 * step 은 친구 그림의 단위(머리 지름이 56)이고, 가장 작은 친구의 키가 82 이다.
 */
export interface PhotoLevel {
  /** 사진을 찍는 친구 수 */
  friends: number;
  /** 이웃한 키의 차이 */
  step: number;
}

export const PHOTO_LEVELS: PhotoLevel[] = [
  { friends: 3, step: 40 },
  { friends: 3, step: 24 },
  { friends: 4, step: 26 },
  { friends: 4, step: 18 },
  { friends: 5, step: 20 },
  { friends: 5, step: 16 },
];

/**
 * 인형 속 인형: 크기가 다른 인형들을 작은 것부터 차례로, 바로 다음으로 큰 인형 속에 넣는다.
 * 숫자는 나오지 않는다 (크기를 견주어 차례로 늘어놓는 놀이). 인형은 3개에서 시작해 한 단계에 하나씩 7개까지 는다.
 */
export interface DollLevel {
  /** 인형 개수 */
  dolls: number;
  /** 바로 다음으로 큰 인형에 대한 크기 비 (작을수록 크기 차이가 커서 쉽다. 속에 들어가야 하니 0.86 까지) */
  ratio: number;
}

/**
 * 한 단계에 인형이 하나씩 는다. 인형이 늘수록 크기 차이를 줄여서,
 * 가장 작은 아기 인형이 어느 단계에서나 가장 큰 인형의 0.37~0.5배쯤 되게 한다 (너무 작아지지 않게).
 */
export const DOLL_LEVELS: DollLevel[] = [
  { dolls: 3, ratio: 0.7 },
  { dolls: 4, ratio: 0.74 },
  { dolls: 5, ratio: 0.78 },
  { dolls: 6, ratio: 0.82 },
  { dolls: 7, ratio: 0.85 },
];

/** 딱 맞게 태워요에서 나오는 가장 많은 자리 (= 한 번에 태우는 가장 많은 친구) */
export const BUS_MAX = Math.max(...BUS_LEVELS.map((l) => l.max));

/** 딱 맞게 태워요에 오는 탈것 */
export type BusKind = "bus" | "train";
export const BUS_KINDS: BusKind[] = ["bus", "train"];

/* ---------- 숫자 따라 누르기 (전화기 키패드) ---------- */

/** 전화기 키패드의 버튼 (지우기·전화 버튼 빼고) */
export type DialKey = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "*" | "0" | "#";

/** 키패드 배치 (전화기처럼 1 2 3 / 4 5 6 / 7 8 9 / 별 0 샵) */
export const DIAL_ROWS: DialKey[][] = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["*", "0", "#"],
];

export const DIAL_KEYS: DialKey[] = DIAL_ROWS.flat();
const DIAL_DIGITS: DialKey[] = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** 버튼 이름 (한 자리씩 읽는다: 12 → "일", "이") */
export const DIAL_KEY_NAMES: Record<DialKey, string> = {
  "1": "일",
  "2": "이",
  "3": "삼",
  "4": "사",
  "5": "오",
  "6": "육",
  "7": "칠",
  "8": "팔",
  "9": "구",
  "0": "영",
  "*": "별",
  "#": "샵",
};

/** 버튼 글자 색. 1~9 는 다른 놀이의 숫자 색과 같고, 별은 금색 */
export const DIAL_KEY_COLORS: Record<DialKey, string> = {
  "1": NUM_COLORS[0],
  "2": NUM_COLORS[1],
  "3": NUM_COLORS[2],
  "4": NUM_COLORS[3],
  "5": NUM_COLORS[4],
  "6": NUM_COLORS[5],
  "7": NUM_COLORS[6],
  "8": NUM_COLORS[7],
  "9": NUM_COLORS[8],
  "0": "#64748B",
  "*": "#F59E0B",
  "#": "#0891B2",
};

/**
 * 숫자 따라 누르기 단계.
 * - digits: 눌러야 할 자리 수
 * - guide: 다음에 누를 버튼을 노랗게 알려 준다
 * - step: 하나씩 안내. 하나 맞게 누를 때마다 다음 숫자 하나만 "이 눌러줘!" 하고 말해 준다 (노란 표시와 함께)
 * - special: 별·샵이 섞이는지 (always = 꼭 하나, some = 절반쯤 하나, none = 숫자만)
 */
export interface DialLevel {
  digits: number;
  guide: boolean;
  step: boolean;
  special: "none" | "always" | "some";
}

export const DIAL_LEVELS: DialLevel[] = [
  { digits: 1, guide: true, step: false, special: "none" },
  { digits: 1, guide: false, step: false, special: "none" },
  { digits: 2, guide: true, step: true, special: "none" },
  { digits: 2, guide: false, step: false, special: "none" },
  { digits: 3, guide: true, step: true, special: "none" },
  { digits: 3, guide: false, step: false, special: "none" },
  { digits: 3, guide: false, step: false, special: "always" },
  { digits: 4, guide: false, step: false, special: "some" },
  { digits: 5, guide: false, step: false, special: "some" },
  { digits: 6, guide: false, step: false, special: "some" },
  { digits: 8, guide: false, step: false, special: "some" },
];

/**
 * 이번에 누를 번호. 같은 버튼이 바로 이어서 나오지 않게 한다
 * (같은 버튼을 두 번 누르면 눌렸는지 헷갈린다). 별·샵은 한 번만.
 */
export function dialNumber(lv: DialLevel): DialKey[] {
  const specialAt =
    lv.special === "always" || (lv.special === "some" && Math.random() < 0.5)
      ? randomInt(0, lv.digits - 1)
      : -1;
  const out: DialKey[] = [];
  for (let i = 0; i < lv.digits; i++) {
    const pool = i === specialAt ? (["*", "#"] as DialKey[]) : DIAL_DIGITS;
    out.push(pick(pool.filter((k) => k !== out[i - 1])));
  }
  return out;
}

/** 번호를 보기 좋게 끊어서 보여 줄 자리 (전화번호처럼 3-4, 4-4). 끊는 자리 앞의 인덱스들 */
export function dialGroupBreaks(len: number): number[] {
  if (len <= 4) return [];
  return [len <= 6 ? Math.floor(len / 2) : len - 4];
}

/**
 * 계단 만들기: 높이가 다른 블록 기둥을 차례로 놓아 계단을 만든다 (크기 순서 · 하나씩 커지고 작아지는 수).
 * 기둥은 블록 1개 · 2개 · 3개 … 로 쌓여 있다. 작은 것부터 놓으면 병아리가 한 칸씩 올라가 꼭대기의 별을 따고,
 * 내려오는 판에서는 병아리가 처음부터 놓여 있는 가장 높은 기둥 위에 서 있고, 나머지를 큰 것부터 놓으면
 * 한 칸씩 내려와 계단 끝 땅에 있는 별을 딴다.
 * - cols: 기둥 수 (가장 높은 기둥의 블록 수와 같다)
 * - dir: 올라가기 · 내려오기 · 한 판씩 번갈아
 * - ghost: 놓을 자리에 계단 모양 그림자를 보여 준다 (그림자와 같은 크기를 찾으면 된다)
 */
export interface BlockLevel {
  cols: number;
  /**
   * up:   작은 것부터 놓아 땅에서 꼭대기의 별까지 올라간다
   * down: 큰 것부터 놓아 가장 높은 기둥 위에서 땅의 별까지 내려온다
   * mix:  한 판씩 번갈아 (올라가기 → 내려오기 → …)
   */
  dir: "up" | "down" | "mix";
  ghost: boolean;
}

/**
 * 처음 두 단계는 자리 그림자 도움을 받으며 올라가기와 내려오기를 하나씩 익히고,
 * 셋째 단계부터는 도움 없이 한 판씩 번갈아 하면서 기둥 수만 3개에서 5개까지 하나씩 는다
 * (6개 · 7개는 화면에 기둥이 너무 많아 보여서 두지 않는다)
 */
export const BLOCK_LEVELS: BlockLevel[] = [
  { cols: 3, dir: "up", ghost: true },
  { cols: 3, dir: "down", ghost: true },
  { cols: 3, dir: "mix", ghost: false },
  { cols: 4, dir: "mix", ghost: false },
  { cols: 5, dir: "mix", ghost: false },
];

/** 계단 만들기에서 가장 많은 기둥 수 */
export const BLOCK_MAX = Math.max(...BLOCK_LEVELS.map((l) => l.cols));

/** 기둥 빛깔 (판마다 섞어서 쓴다: 빛깔 순서를 외워서 맞히지 않게) */
export const BLOCK_COLORS = ["#F87171", "#FBBF24", "#4ADE80", "#60A5FA", "#A78BFA", "#F472B6"];

/**
 * 적응형 난이도 (놀이마다 따로 센다. 판정은 lib/leveling.ts).
 * 한 번에 맞힌 판 = 틀리지도 힌트를 받지도 않고 끝낸 판.
 */
export const LEVEL_RULES = {
  /**
   * 최근 upWindow 판 가운데 upNeed 판을 한 번에 맞히면 한 단계 올린다 (연속이 아니어도 된다).
   * 다만 어려워하면 바로 한 단계 내려가며 기록을 새로 쌓으니, 실제로는 3판 연속 맞혀야 오르는 셈이다
   */
  upWindow: 4,
  upNeed: 3,
  /**
   * 이만큼 연속으로 어려워하면 한 단계 내린다. 1: 한 번 어려워하면 티 나지 않게 바로 한 단계 내린다
   * (모의실험에서 한 번에 맞히는 판이 41~55% → 78~79%. 2026-12-07 "아이가 톡톡 세기로 돌아가는 이유와 방안")
   */
  downStreak: 1,
  /** 단계가 오른 직후 이만큼의 판은 어려워해도 내려가는 기준에 넣지 않는다 (0: 보호 없음) */
  graceRounds: 0,
  /** 날이 바뀌어 다시 하면 놀이마다 첫 판은 이만큼 낮은 단계로 복습한다. 한 번에 맞히면 바로 원래 단계 */
  reviewDrop: 1,
  /** 복습 판을 이만큼 연속으로 어려워하면 낮은 단계를 저장된 단계로 삼는다 */
  reviewDownStreak: 3,
};

/**
 * 판 사이의 흐름 (App.tsx): 같이 하는 판 · 한 판 다녀오기 · 15초 힌트 봐주기.
 * 숫자는 출발점이라 놀이 기록을 보며 맞춘다.
 */
export const FLOW_RULES = {
  /** 한참 가만히 있다 받은 힌트는 연달아 이만큼까지 봐준다 (그다음 판부터 어려워한 것으로 친다) */
  idleForgive: 1,
  /** 한 놀이에서 이만큼 어려워하면, 같이 하는 판 대신 톡톡 세기·거품 팡팡을 번갈아 한 판 쉬고 온다 */
  strugglesToRest: 2,
  /** 한 놀이를 이만큼 이어서 했으면 빙글빙글 순서의 다음 놀이를 한 단계 낮춰 한 판 하고 온다 */
  roundsToVisit: 6,
  /** 한 판 다녀온 뒤 이만큼의 판은 다시 다녀오지 않는다 */
  detourCooldown: 3,
  /** 쉬는 판으로 가는 놀이 (번갈아) */
  restGames: ["tap", "bubbles"] as GameId[],
};

/** 모험 떠나기에서 한 판을 어느 단계로 낼지 */
export type AdventureStepKind = "easy" | "familiar" | "current" | "next";

/**
 * 모험 떠나기 (lib/adventure.ts · App.tsx): 길을 따라 정류장을 차례로 지나 알이 놓인 둥지까지 간다.
 * 떠날 때 아이가 지도를 고르고(ADVENTURE_MAPS), 정류장마다 길이 둘 또는 셋으로 갈라져서 아이가 놀이 하나를 고른다.
 * 정류장을 끝낼 때마다 거기서 기다리던 친구가 줄지어 따라오고 둥지의 알에 금이 간다. 둥지에서 알을 톡톡 두드리면
 * 아기 친구가 나온다 (ADVENTURE_BABIES).
 * 정류장마다 다른 놀이가 나오고, 그 놀이 안에서 쉬운 단계부터 계단처럼 올라간다.
 * 정류장 사이에는 톡톡 세기·거품 팡팡을 한다 (FLOW_RULES.restGames). 첫째 정류장 뒤에는 한 판, 그 뒤로는 두 판.
 * 숫자는 출발점이라 놀아 보며 맞춘다.
 */
export const ADVENTURE_RULES = {
  /** 부모님 설정에서 고르는 정류장 수 */
  stopOptions: [3, 4],
  /** 처음 정해 둔 정류장 수 */
  defaultStops: 4,
  /**
   * 정류장마다 내는 판 (앞에서부터). 뒤로 갈수록 계단이 길어지고, 마지막 정류장에만 '다음 단계' 판이 있다.
   * 정류장이 셋이면 앞의 둘과 last 를 쓴다
   * - easy: 쉬운 단계 (지금 단계의 절반쯤. 지금 3단계까지는 첫 단계)
   * - familiar: 익숙한 단계 (지금 단계보다 한 단계 아래)
   * - current: 지금 단계
   * - next: 다음 단계 (지금 단계보다 한 단계 위. 도전 판으로 꾸민다)
   */
  ladders: [["easy"], ["easy", "familiar"], ["easy", "familiar", "current"]] as AdventureStepKind[][],
  last: ["easy", "current", "next"] as AdventureStepKind[],
  /**
   * 정류장 사이의 톡톡 세기·거품 팡팡 판 수 (앞에서부터: 첫째 정류장 뒤 · 둘째 정류장 뒤 · …).
   * 정류장의 계단이 길어지는 만큼 사이 놀이도 는다 (애쓴 만큼 숨을 돌리게). 더 뒤는 마지막 수를 쓴다.
   * 세 판은 너무 길어서 두 판까지만 한다
   */
  restRounds: [1, 2, 2],
  /** 둥지에서 알을 이만큼 두드리면 아기 친구가 나온다 */
  eggTaps: 3,
  /** 최근 모험에 나온 놀이를 이만큼 기억해 두고 다음 모험에서는 피한다 (놀이가 골고루 나오게) */
  recentKeep: 8,
};

/** 모험 지도 */
export type AdventureMapId = "meadow" | "sea" | "space";

export interface AdventureMapSpec {
  id: AdventureMapId;
  /** 지도 이름 (지도 고르기 카드에 적는다) */
  name: string;
  /** 떠날 때 하는 말에 넣는 곳 ("바다로 모험을 떠나자!") */
  to: string;
  /**
   * 정류장마다 갈라지는 길의 수 (앞에서부터), 정류장 수마다. 모든 정류장이 갈림길이라 아이가 늘 놀이를 고르고,
   * 길은 둘 또는 셋으로 갈라진다
   */
  ways: Record<number, number[]>;
  /** 첫 정류장이 놓이는 쪽 (1: 세로 화면에서 오른쪽 · 가로 화면에서 위쪽, -1: 그 반대). 그 뒤로는 번갈아 놓인다 */
  side: 1 | -1;
}

/**
 * 모험 지도 세 가지 (그림은 components/adventure.tsx 의 MAP_THEMES). 지도마다 세 갈래 길이 놓인 자리가 다르다
 * (정류장 4곳이면): 풀밭은 가운데 두 정류장, 바다는 첫째 · 셋째 정류장, 우주는 첫째 · 둘째 정류장.
 * 마지막 정류장은 늘 두 갈래다 (세 갈래의 가운데 길이 둥지와 겹치지 않게)
 */
export const ADVENTURE_MAPS: AdventureMapSpec[] = [
  { id: "meadow", name: "풀밭", to: "풀밭으로", ways: { 3: [2, 3, 2], 4: [2, 3, 3, 2] }, side: 1 },
  { id: "sea", name: "바다", to: "바다로", ways: { 3: [3, 2, 2], 4: [3, 2, 3, 2] }, side: -1 },
  { id: "space", name: "우주", to: "우주로", ways: { 3: [3, 3, 2], 4: [3, 3, 2, 2] }, side: 1 },
];

export const ADVENTURE_MAP_IDS = ADVENTURE_MAPS.map((m) => m.id);

export function adventureMap(id: AdventureMapId): AdventureMapSpec {
  return ADVENTURE_MAPS.find((m) => m.id === id) ?? ADVENTURE_MAPS[0];
}

/**
 * 알에서 나오는 아기 친구 (지도마다 일곱). 모험을 떠날 때 그 지도에서 아직 못 만난 친구 가운데 하나가 알에 들어 있고
 * (누구인지는 알이 깨질 때까지 비밀), 다 만난 뒤에는 만났던 친구가 다시 나온다.
 * 만난 친구는 '내 친구들'에 모이고, 다음 모험부터 정류장에서 기다리다가 줄지어 따라오거나 길가에서 응원한다.
 * id 는 저장되는 값이라 바꾸지 않는다. emoji 는 그림을 찾는 열쇠 (art/registry.ts).
 * 아기 그림은 같은 동물의 평범한 그림과 구분하려고 'baby-<id>' 열쇠를 쓴다 (art/babies.tsx).
 * 거인 친구(강아지 · 고래 · 공룡)는 'giant-<id>' 열쇠로 따로 그린 거인 그림을 쓰고 (art/giants.tsx), 목소리는 큰 목소리(big)다.
 */
export interface AdventureBaby {
  id: string;
  emoji: string;
  /** "아기 펭귄" ("안녕! 나는 아기 펭귄이야!") */
  name: string;
  /** 거인 친구: 거인 그림과 큰 목소리를 쓴다 (없으면 아기 친구) */
  giant?: boolean;
}

export const ADVENTURE_BABIES: Record<AdventureMapId, AdventureBaby[]> = {
  // 풀밭: 점박이 알
  meadow: [
    { id: "duck", emoji: "baby-duck", name: "아기 오리" },
    { id: "rabbit", emoji: "baby-rabbit", name: "아기 토끼" },
    { id: "puppy", emoji: "giant-puppy", name: "거인 강아지", giant: true },
    { id: "kitten", emoji: "baby-kitten", name: "아기 고양이" },
    { id: "piglet", emoji: "baby-piglet", name: "아기 돼지" },
    { id: "hedgehog", emoji: "baby-hedgehog", name: "아기 고슴도치" },
    { id: "fox", emoji: "baby-fox", name: "아기 여우" },
  ],
  // 바다: 조개 무늬 알
  sea: [
    { id: "penguin", emoji: "baby-penguin", name: "아기 펭귄" },
    { id: "turtle", emoji: "baby-turtle", name: "아기 거북이" },
    { id: "octopus", emoji: "baby-octopus", name: "아기 문어" },
    { id: "dolphin", emoji: "baby-dolphin", name: "아기 돌고래" },
    { id: "whale", emoji: "giant-whale", name: "거인 고래", giant: true },
    { id: "crab", emoji: "baby-crab", name: "아기 꽃게" },
    { id: "otter", emoji: "baby-otter", name: "아기 수달" },
  ],
  // 우주: 반짝이는 별 알
  space: [
    { id: "dragon", emoji: "baby-dragon", name: "아기 용" },
    { id: "alien", emoji: "baby-alien", name: "아기 외계인" },
    { id: "robot", emoji: "baby-robot", name: "아기 로봇" },
    { id: "moonrabbit", emoji: "baby-moonrabbit", name: "아기 달토끼" },
    { id: "dino", emoji: "giant-dino", name: "거인 공룡", giant: true },
    { id: "unicorn", emoji: "baby-unicorn", name: "아기 유니콘" },
    { id: "star", emoji: "baby-star", name: "아기 별" },
  ],
};

/** id 로 아기 친구를 찾는다 (없는 id 면 null) */
export function adventureBaby(id: string): (AdventureBaby & { map: AdventureMapId }) | null {
  for (const m of ADVENTURE_MAPS) {
    const b = ADVENTURE_BABIES[m.id].find((x) => x.id === id);
    if (b) return { ...b, map: m.id };
  }
  return null;
}

/**
 * 알에서 나온 친구가 아직 모자랄 때 정류장에서 기다리다가 따라오는 친구들
 * (아기 친구들과 겹치지 않는 동물로: 알에서 나온 친구와 헷갈리지 않게)
 */
export const ADVENTURE_PALS = ["🐵", "🐼", "🐘", "🐻", "🐿️", "🐭", "🐨", "🐔", "🦁", "🐯", "🐮", "🐸"];

/**
 * 모험에서 놀이를 고를 때의 갈래. 한 모험에는 될수록 갈래가 다른 놀이를 넣고, 같은 갈래가 이어 나오지 않게 놓는다
 * (세기 · 숫자 알기 · 양 견주기 · 크기와 길이 견주기). 한 갈림길에 놓인 놀이들도 될수록 갈래가 다르게 놓는다.
 * 톡톡 세기·거품 팡팡은 정류장 사이에 하는 놀이라 정류장이 되지 않는다
 */
export const ADVENTURE_KINDS: Partial<Record<GameId, "count" | "numeral" | "amount" | "size" | "order" | "pattern">> = {
  howmany: "count",
  dentist: "count",
  share: "count",
  find: "numeral",
  dial: "numeral",
  elevator: "numeral",
  stairs: "numeral",
  bus: "amount",
  fair: "amount",
  croc: "amount",
  blocks: "size",
  bears: "size",
  photo: "size",
  dolls: "size",
  hidden: "numeral",
  race: "order",
  pattern: "pattern",
  squish: "amount",
  seesaw: "amount",
  hideseek: "count",
  compare: "size",
  wake: "numeral",
  scoop: "count",
  bath: "count",
  tower: "count",
  beans: "count",
};

export const MAX_LEVELS: Record<GameId, number> = {
  tap: 1,
  howmany: HOWMANY_LEVELS.length,
  stairs: STAIR_LEVELS.length,
  bubbles: 1,
  find: FIND_LEVELS.length,
  elevator: ELEVATOR_LEVELS.length,
  dial: DIAL_LEVELS.length,
  share: SHARE_LEVELS.length,
  bus: BUS_LEVELS.length,
  fair: FAIR_LEVELS.length,
  croc: CROC_LEVELS.length,
  dentist: DENTIST_LEVELS.length,
  blocks: BLOCK_LEVELS.length,
  bears: BEARS_LEVELS.length,
  photo: PHOTO_LEVELS.length,
  dolls: DOLL_LEVELS.length,
  hidden: HIDDEN_LEVELS.length,
  race: RACE_LEVELS.length,
  pattern: PATTERN_LEVELS.length,
  squish: SQUISH_LEVELS.length,
  seesaw: SEESAW_LEVELS.length,
  hideseek: HIDE_LEVELS.length,
  compare: COMPARE_LEVELS.length,
  wake: WAKE_LEVELS.length,
  scoop: SCOOP_LEVELS.length,
  bath: BATH_LEVELS.length,
  tower: TOWER_LEVELS.length,
  beans: BEAN_LEVELS.length,
};

export function clampLevel(game: GameId, level: number): number {
  const max = MAX_LEVELS[game];
  if (!Number.isFinite(level)) return 1;
  return Math.min(max, Math.max(1, Math.round(level)));
}

/**
 * 저장된 단계 번호가 어느 단계 표를 기준으로 한 것인지. 단계 표의 번호가 바뀌면 올린다.
 * 2: 숫자 찾기(지금의 숫자 미끄럼틀)·딩동 엘리베이터를 한 단계에 숫자 하나씩 늘리는 표로 바꿈 (18단계)
 * 3: 숫자 찾기·딩동 엘리베이터를 한 단계에 숫자 두 개씩 늘리는 10단계로 줄임
 */
export const LEVELS_VERSION = 3;

/**
 * 예전 단계 표에서 단계마다 가장 큰 수 (숫자 찾기 · 엘리베이터 맨 위층).
 * 예전 숫자 찾기의 마지막 "비슷한 수" 단계는 범위가 같은 앞 단계보다 어려워서 19.5 로 쳤다.
 */
const OLD_TOPS: Record<number, Partial<Record<GameId, number[]>>> = {
  1: {
    find: [3, 5, 5, 5, 5, 7, 9, 10, 13, 16, 19, 19.5],
    elevator: [5, 5, 10, 15, 20],
  },
  2: {
    find: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 19.5],
    elevator: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  },
};

/** 지금 표에서 그 단계의 가장 큰 수 */
function levelTop(game: "find" | "elevator", level: number): number {
  return game === "elevator" ? elevatorLevel(level).floors : findLevel(level).max;
}

/**
 * 예전 단계 표(version)의 단계 번호를 지금 표로 옮긴다: 하던 단계의 가장 큰 수를 넘지 않는 가장 높은 단계.
 * 아이가 하던 범위를 이어 가되, 아직 안 나온 수가 갑자기 나오지는 않게 한다 (2~4층 → 2~3층, 2~5층 → 2~5층).
 * 단계 표가 그대로인 놀이는 번호도 그대로.
 */
export function levelFromOld(game: GameId, version: number, level: number): number {
  const tops = OLD_TOPS[version]?.[game];
  if (!tops || !Number.isFinite(level) || (game !== "find" && game !== "elevator")) return level;
  const top = tops[Math.min(tops.length, Math.max(1, Math.round(level))) - 1];
  let best = 1;
  for (let l = 1; l <= MAX_LEVELS[game]; l++) if (levelTop(game, l) <= top) best = l;
  return best;
}

export function stairLevel(level: number): StairLevel {
  return STAIR_LEVELS[clampLevel("stairs", level) - 1];
}

export function howManyLevel(level: number): HowManyGameLevel {
  return HOWMANY_LEVELS[clampLevel("howmany", level) - 1];
}

export function findLevel(level: number): FindLevel {
  return FIND_LEVELS[clampLevel("find", level) - 1];
}

export function elevatorLevel(level: number): ElevatorLevel {
  return ELEVATOR_LEVELS[clampLevel("elevator", level) - 1];
}

export function dialLevel(level: number): DialLevel {
  return DIAL_LEVELS[clampLevel("dial", level) - 1];
}

export function shareLevel(level: number): CountLevel {
  return SHARE_LEVELS[clampLevel("share", level) - 1];
}

export function busLevel(level: number): BusLevel {
  return BUS_LEVELS[clampLevel("bus", level) - 1];
}

export function fairLevel(level: number): FairOption[] {
  return FAIR_LEVELS[clampLevel("fair", level) - 1];
}

export function crocLevel(level: number): CrocLevel {
  return CROC_LEVELS[clampLevel("croc", level) - 1];
}

export function dentistLevel(level: number): DentistLevel {
  return DENTIST_LEVELS[clampLevel("dentist", level) - 1];
}

export function blockLevel(level: number): BlockLevel {
  return BLOCK_LEVELS[clampLevel("blocks", level) - 1];
}

export function bearsLevel(level: number): BearsLevel {
  return BEARS_LEVELS[clampLevel("bears", level) - 1];
}

export function photoLevel(level: number): PhotoLevel {
  return PHOTO_LEVELS[clampLevel("photo", level) - 1];
}

export function dollLevel(level: number): DollLevel {
  return DOLL_LEVELS[clampLevel("dolls", level) - 1];
}

export function hiddenLevel(level: number): HiddenLevel {
  return HIDDEN_LEVELS[clampLevel("hidden", level) - 1];
}

export function raceLevel(level: number): RaceLevel {
  return RACE_LEVELS[clampLevel("race", level) - 1];
}

export function patternLevel(level: number): PatternLevel {
  return PATTERN_LEVELS[clampLevel("pattern", level) - 1];
}

export function squishLevel(level: number): SquishLevel {
  return SQUISH_LEVELS[clampLevel("squish", level) - 1];
}

export function seesawLevel(level: number): SeesawLevel {
  return SEESAW_LEVELS[clampLevel("seesaw", level) - 1];
}

export function hideLevel(level: number): HideLevel {
  return HIDE_LEVELS[clampLevel("hideseek", level) - 1];
}

export function compareLevel(level: number): CompareLevel {
  return COMPARE_LEVELS[clampLevel("compare", level) - 1];
}

export function wakeLevel(level: number): WakeLevel {
  return WAKE_LEVELS[clampLevel("wake", level) - 1];
}

export function scoopLevel(level: number): ScoopLevel {
  return SCOOP_LEVELS[clampLevel("scoop", level) - 1];
}

export function bathLevel(level: number): BathLevel {
  return BATH_LEVELS[clampLevel("bath", level) - 1];
}

export function towerLevel(level: number): TowerLevel {
  return TOWER_LEVELS[clampLevel("tower", level) - 1];
}

export function beanLevel(level: number): BeanLevel {
  return BEAN_LEVELS[clampLevel("beans", level) - 1];
}

/** 설정 화면에 보여 줄 단계 설명 (톡톡 세기·거품 팡팡은 고른 단계, 자동이면 levels 전체를 보고 정한다) */
export function levelLabel(game: GameId, levels: Record<GameId, number>, follow: FollowLevels = {}): string {
  const level = levels[game];
  switch (game) {
    case "tap": {
      const s = tapRange(followMax(game, levels, follow));
      return `${s.min}~${s.max}`;
    }
    case "stairs": {
      const s = stairLevel(level);
      const dir = s.dir === "up" ? "올라가기" : s.dir === "down" ? "내려가기" : "오르내리기";
      const from = s.fromEnd ? ` · ${s.dir === "down" ? s.max : s.min}층에서 출발` : "";
      return `${s.min}~${s.max}층 ${dir}${from} · 보기 ${s.choices}개${s.color ? " · 같은 색 도움" : ""}`;
    }
    case "howmany": {
      const s = howManyLevel(level);
      const extra =
        s.spread === "far" ? " · 쉬운 보기" : s.spread === "near" ? " · 비슷한 수" : "";
      const help = s.pictures ? " · 그림 도움" : "";
      const kinds = `${s.kinds.includes("have") ? " · 더 줄 만큼 세기" : ""}${s.kinds.includes("tent") ? " · 텐트 까꿍" : ""}`;
      return `${s.min}~${s.max} · 보기 ${s.choices}개${extra}${help}${kinds}`;
    }
    case "bubbles":
      return `${bubbleTargetFor(followMax(game, levels, follow))}까지`;
    case "find": {
      const s = findLevel(level);
      return `${s.min}~${s.max} · 미끄럼틀 ${s.slides}개${freshNote(s.fresh)}`;
    }
    case "elevator": {
      const s = elevatorLevel(level);
      return `2~${s.floors}층${freshNote(s.fresh, "층")} · 가끔 외우기`;
    }
    case "dial": {
      const s = dialLevel(level);
      const special = s.special === "always" ? " · 별·샵" : s.special === "some" ? " · 별·샵 가끔" : "";
      const help = s.step ? " · 하나씩 안내" : s.guide ? " · 누를 버튼 노랗게" : "";
      return `${s.digits}자리${help}${special}`;
    }
    case "share": {
      const s = shareLevel(level);
      return `${s.max}개 가지고 ${s.min}~${s.max}개 주기`;
    }
    case "bus": {
      const s = busLevel(level);
      if (s.taken[1] > 0) {
        return `친구 ${s.riders}명 · 자리 ${s.min}~${s.max}개 중 ${s.taken[0]}~${s.taken[1]}자리는 먼저 탐`;
      }
      return `친구 ${s.riders}명 중 ${s.min}~${s.max}명 태우기${s.help ? " · 노란 빛 도움" : ""}`;
    }
    case "fair":
      return fairLevel(level)
        .map((o) => `친구 ${o.friends}명 · ${o.each[0]}~${o.each[1]}개씩`)
        .join(" 또는 ");
    case "croc": {
      const s = crocLevel(level);
      const gap = s.near !== undefined ? "비슷한 수" : `${s.diff}개 이상 차이`;
      return `${s.min}~${s.max}개 · ${gap}${s.scatter ? " · 흩어 놓기" : " · 줄 맞춰 놓기"}`;
    }
    case "dentist": {
      const s = dentistLevel(level);
      const extra = s.spread === "far" ? " · 쉬운 보기" : s.spread === "near" ? " · 비슷한 수" : "";
      return `이 ${s.teeth}개 중 썩은 이 ${s.min}~${s.max}개 · 보기 ${s.choices}개${extra}`;
    }
    case "blocks": {
      const s = blockLevel(level);
      const dir = s.dir === "up" ? "올라가기" : s.dir === "down" ? "내려오기" : "올라가기 · 내려오기 번갈아";
      return `기둥 ${s.cols}개 · ${dir}${s.ghost ? " · 자리 그림자 도움" : ""}`;
    }
    case "bears": {
      const s = bearsLevel(level);
      const how =
        s.ask === "owner" ? "물건의 주인 곰 고르기" : s.ask === "both" ? "물건 고르기 · 주인 곰 고르기 번갈아" : "곰의 물건 고르기";
      const orders = { big: " · 큰 곰부터", ends: " · 큰 곰부터 또는 아기 곰부터", any: " · 아무 곰부터" };
      const order = s.ask === "thing" ? orders[s.order] : "";
      return `${how}${order}${s.ghost ? " · 크기 미리 보기" : ""}${s.mixed ? " · 섞여 서기" : ""}${s.close ? " · 비슷한 크기" : ""}`;
    }
    case "photo": {
      const s = photoLevel(level);
      const gap = s.step >= 36 ? "크게" : s.step >= 22 ? "보통" : "조금";
      return `친구 ${s.friends}명 · 키 차이 ${gap}`;
    }
    case "dolls": {
      const s = dollLevel(level);
      const gap = s.ratio <= 0.74 ? "크기 차이 크게" : s.ratio <= 0.8 ? "크기 차이 보통" : "비슷한 크기";
      return `인형 ${s.dolls}개 · ${gap}`;
    }
    case "hidden": {
      const s = hiddenLevel(level);
      const hide = s.hide[0] === s.hide[1] ? `${s.hide[0]}` : `${s.hide[0]}~${s.hide[1]}`;
      const others = s.others > 0 ? ` · 다른 숫자 ${s.others}개` : "";
      const look = s.look === "pop" ? "눈에 띄는 색" : s.cover ? "물건 색 · 살짝 가림" : "물건 색";
      return `${s.min}~${s.max} · ${hide}개 숨음${others} · ${look}${freshNote(s.fresh)}`;
    }
    case "race": {
      const s = raceLevel(level);
      const how = s.ask === "ends" ? "가장 빠른 · 느린 친구 중 하나 묻기" : "차례로 모두 묻거나 하나만 묻기";
      const hint = s.hint === "soon" ? " · 바로 빛남" : s.hint === "wait" ? " · 기다리면 빛남" : "";
      return `친구 ${s.runners}명 · ${how}${hint}`;
    }
    case "pattern": {
      const s = patternLevel(level);
      const units = s.units.join(" · ");
      const where = s.gap ? "가운데 빈 곳 하나" : `끝에 ${s.blanks}벌${s.end === "complete" ? " (반복을 마치는 자리)" : ""}`;
      const look = s.look === "kind" ? "다른 옷" : "같은 옷 다른 색";
      return `${units} · ${where} · 바구니 ${s.options}벌 · ${look}${s.ghost ? " · 흐릿하게 보임" : ""}`;
    }
    case "squish": {
      const s = squishLevel(level);
      if (s.friends === 2) return `코끼리 둘 · ${s.min}~${s.max}컵씩 · 누가 더 많이 마셨는지${s.keep ? " · 빈 컵 보임" : ""}`;
      const near = s.far ? " · 쉬운 보기" : " · 비슷한 수";
      const help = s.colors ? " · 컵마다 다른 색" : s.keep ? " · 빈 컵 보임" : "";
      return `물 ${s.min}~${s.max}컵 · 보기 ${s.options}개${near}${help}${s.change ? " · 한 컵 늘거나 줄기" : ""}`;
    }
    case "seesaw": {
      const s = seesawLevel(level);
      if (s.pick === "one") return `친구 ${s.min}~${s.max}명 · 한 명씩 태우기${s.watch ? " · 시소 보고 멈추기" : ""}`;
      const near = s.gap > 1 ? " · 차이 크게" : "";
      return `친구 ${s.min}~${s.max}명 · 한꺼번에 태우기 · 보기 ${s.groups}개${near}${s.posts ? " · 기울기 전에 맞히기" : ""}${s.mixed ? " · 서로 다른 동물" : ""}`;
    }
    case "hideseek": {
      const s = hideLevel(level);
      const [min, max] = hideRange(s);
      const home = s.floors.length ? `집에 ${s.floors.map((f) => f * HIDE_FLOOR).join("이나 ")}마리 · ` : "";
      const how = s.den
        ? "바구니에 하나씩 숨기"
        : s.pose === "gone"
          ? "까꿍 하고 꼭꼭 숨기"
          : s.pose === "ears"
            ? "까꿍 하고 귀만 보이기"
            : s.same
              ? "빼꼼 내다보기"
              : "여기저기서 빼꼼";
      return `${min}~${max} · ${home}${how}`;
    }
    case "compare": {
      const s = compareLevel(level);
      const closest = Math.max(...s.sizes);
      const gap = closest <= 0.5 ? "차이 크게" : closest < 0.75 ? "차이 보통" : "비슷하게";
      const look = s.trick ? " · 겉모습에 속지 않기" : s.named ? ` · ${gap}` : " · 무엇을 견줄지 스스로 알아내기";
      return `${s.places.length}곳 · 친구 ${s.sizes.length + 1}명 중에 고르기${look}`;
    }
    case "wake": {
      const s = wakeLevel(level);
      return `${s.min}~${s.max} · 숫자 ${s.sleepers}개 중에서 · 하나둘셋과 일이삼 번갈아`;
    }
    case "scoop": {
      const s = scoopLevel(level);
      const what = { more: "하나 더", less: "하나 빼기", mix: "하나 더 · 하나 빼기" }[s.ops];
      const one = { more: "한 덩이만 얹어요", less: "한 덩이만 덜어요", mix: "한 덩이만 얹거나 덜어요" }[s.ops];
      const how = { same: one, build: "옆 친구를 보고 처음부터 쌓아요", numeral: "숫자만 보고 쌓아요" }[s.way];
      return `${s.min}~${s.max} · ${what} · ${how}`;
    }
    case "bath": {
      const s = bathLevel(level);
      const ops = s.ops === "add" ? "하나 더" : s.ops === "take" ? "하나 빼기" : "하나 더 · 하나 빼기 섞어서";
      const foam = s.foam === "all" ? " · 거품에 가려져 기억하기" : s.foam === "duck" ? " · 친구들이 거품에 가려짐" : "";
      const marks = s.marks ? "" : " · 눈금에 숫자 없음";
      return `${s.min}~${s.max} · ${ops} · 오리 ${s.ducks}마리${s.mixed ? " (섞여 앉기)" : ""}${foam || marks}`;
    }
    case "tower": {
      const s = towerLevel(level);
      const how = s.solo
        ? "필요한 발판만 나와요"
        : s.tries
          ? "문에 먼저 가 보고 골라요"
          : !s.veil
            ? "문을 눈으로 보고 골라요"
            : `문의 숫자만 보고 골라요${s.badge ? "" : " · 탑의 숫자는 안 보여요"}`;
      return `${s.min}~${s.max} · 하나 더 · 하나 빼기 · ${how}`;
    }
    case "beans": {
      const s = beanLevel(level);
      const how = {
        free: "아무 데서나 갈라요",
        split: "두 침대에 맞춰 갈라요",
        join: "자는 콩을 골라 모아요",
        both: "가르기와 모으기를 번갈아 해요",
      }[s.ask];
      return `${s.min === s.max ? s.max : `${s.min}~${s.max}`} · ${how}${s.signs ? " · 깍지에 숫자만 보여요" : ""}`;
    }
  }
}

/**
 * 몇 개 줄까? 보기 만들기. 정답 + 오답 (choices-1)개를 섞어서 돌려준다.
 * spread 조건에 맞는 오답이 모자라면 범위 안의 아무 수로 채운다.
 */
export function howManyChoices(count: number, lv: HowManyLevel): number[] {
  const all: number[] = [];
  for (let n = lv.min; n <= lv.max; n++) if (n !== count) all.push(n);
  const want = Math.min(lv.choices, all.length + 1) - 1;

  let preferred = all;
  if (lv.spread === "far") preferred = all.filter((n) => Math.abs(n - count) >= 2);
  else if (lv.spread === "near") preferred = all.filter((n) => Math.abs(n - count) <= 2);

  const picked = shuffle(preferred).slice(0, want);
  if (picked.length < want) {
    const rest = shuffle(all.filter((n) => !picked.includes(n)));
    picked.push(...rest.slice(0, want - picked.length));
  }
  return shuffle([count, ...picked]);
}

/** 한 라운드에서 무시된 탭(잠금 중·너무 빠름)이 이만큼 쌓이면 "막 누르는 중"으로 본다 */
export const MASH_LIMIT = 4;

/** 셀 것이 많은 라운드는 무시된 탭이 조금 더 쌓여도 봐준다 */
export function mashLimitFor(count: number): number {
  return Math.max(MASH_LIMIT, Math.ceil(count * 0.35));
}

/**
 * 세는 탭 사이 최소 간격(ms). 이보다 빨리 이어 누르면 세지 않고, 그런 탭이 쌓이면 "천천히, 하나씩!" 이 뜬다.
 * 아이가 조금 서둘러 누르는 정도로는 뜨지 않게 짧게 두었다 (정말 다다닥 누를 때만 뜬다).
 */
export const DEFAULT_TAP_GAP = 350;
export const TAP_GAP_OPTIONS = [
  { label: "빠르게", ms: 175 },
  { label: "보통", ms: 350 },
  { label: "천천히", ms: 550 },
];

/**
 * 저장된 누르기 속도가 어느 표 기준인지.
 * 2: 간격을 절반으로 줄임 (0.35 · 0.7 · 1.1초 → 0.175 · 0.35 · 0.55초). 그 전의 값은 불러올 때 같은 칸으로 옮긴다
 */
export const TAP_GAP_VERSION = 2;

/** 예전 간격을 지금 표의 같은 칸으로 옮긴다 (보통 0.7초 → 보통 0.35초) */
export function tapGapFromOld(ms: number): number {
  const half = ms / 2;
  return TAP_GAP_OPTIONS.reduce((best, o) => (Math.abs(o.ms - half) < Math.abs(best.ms - half) ? o : best)).ms;
}

/** 막 눌렀을 때 */
export const SLOW_PHRASES = [
  "너무 빨라! 천천히, 하나씩 해 보자.",
  "잠깐! 천천히 하나씩 눌러 보자.",
];

export function randomSlowPhrase(): string {
  return SLOW_PHRASES[randomInt(0, SLOW_PHRASES.length - 1)];
}

/** 아이템을 하나씩 짚으며 셀 때 한 개당 걸리는 시간(ms). 많으면 조금 빠르게 */
export function countStepMs(count: number): number {
  if (count > 10) return 560;
  if (count > 5) return 640;
  return 720;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** min~max 사이 정수. except 와 같은 값은 (가능하면) 피한다 */
export function randomIntExcept(min: number, max: number, except?: number): number {
  if (except === undefined || except < min || except > max || max <= min) {
    return randomInt(min, max);
  }
  const v = randomInt(min, max - 1);
  return v >= except ? v + 1 : v;
}

export function pick<T>(arr: T[], except?: T): T {
  if (arr.length <= 1) return arr[0];
  let v = arr[randomInt(0, arr.length - 1)];
  let guard = 0;
  while (v === except && guard < 10) {
    v = arr[randomInt(0, arr.length - 1)];
    guard++;
  }
  return v;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let lastPraise = "";

/** 칭찬 한 마디 (바로 앞과 같은 말은 피한다) */
export function randomPraise(): string {
  lastPraise = pick(PRAISES, lastPraise);
  return lastPraise;
}

/** 동물 친구가 먼저 고마워한 뒤에 병아리가 덧붙이는 짧은 칭찬 (두 목소리가 길게 이어지지 않게) */
export const SHORT_PRAISES = ["짝짝짝!", "최고최고!", "야호, 성공!", "멋져요!"];

export function randomShortPraise(): string {
  lastPraise = pick(SHORT_PRAISES, lastPraise);
  return lastPraise;
}

/** 받침 유무 판별 */
export function hasBatchim(word: string): boolean {
  const ch = word.charCodeAt(word.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return false;
  return (ch - 0xac00) % 28 !== 0;
}

/** 주격 조사 이/가 */
export function subj(word: string): string {
  return word + (hasBatchim(word) ? "이" : "가");
}

/** 접속 조사 과/와 ("일과", "이와") */
export function conj(word: string): string {
  return word + (hasBatchim(word) ? "과" : "와");
}

/** 이랑/랑 ("둘이랑 셋") */
export function withIt(word: string): string {
  return word + (hasBatchim(word) ? "이랑" : "랑");
}

/** 목적격 조사 을/를 */
export function obj(word: string): string {
  return word + (hasBatchim(word) ? "을" : "를");
}

/** 보조사 은/는 */
export function topic(word: string): string {
  return word + (hasBatchim(word) ? "은" : "는");
}

/** 서술격 조사 이야/야 ("일이야", "오야") */
export function copula(word: string): string {
  return word + (hasBatchim(word) ? "이야" : "야");
}

/** "세 개", "다섯 마리" */
export function counterPhrase(n: number, counter: string): string {
  return `${COUNTER_PREFIX[n - 1]} ${counter}`;
}

/* ---------- 축하 · 놀이 시간 ---------- */

/** 이 확률로 "보너스 별" (별 2개 + 특별 축하). 첫 성공에는 주지 않는다 */
export const BONUS_CHANCE = 1 / 6;

/** 부모 설정: 놀이 시간 알림 (분, 0 = 끔) */
export const SESSION_LIMITS = [0, 10, 15, 20];

/** "별 다섯 개" (19 를 넘으면 숫자 그대로) */
export function starPhrase(n: number): string {
  return n >= 1 && n <= MAX_NUMBER ? `별 ${counterPhrase(n, "개")}` : `별 ${n}개`;
}
