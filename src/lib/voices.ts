/*
 * 누가 어떤 목소리로 말하는지.
 * - 병아리(해설)는 늘 같은 목소리, 동물 친구는 성격에 따라 네 묶음 중 하나, 버스·기차는 따로.
 * - 동물이 40종이 넘어서 하나씩 다 다르게 하면 음성 파일이 너무 많아지므로 묶음으로 나눈다.
 * - 음성 파일은 (목소리, 문장) 으로 찾는다. 병아리 문장은 예전처럼 문장만으로 찾는다.
 * 이 파일은 앱과 scripts/gen-voice.ts 가 같이 쓴다 (다른 파일에 기대지 않는다).
 */

/** 목소리 묶음 */
export type Voice =
  /** 병아리 (해설) */
  | "chick"
  /** 작고 재빠른 친구: 높고 종알종알 */
  | "small"
  /** 크고 느긋한 친구: 낮고 굵게 */
  | "big"
  /** 장난꾸러기: 신나고 통통 튀게 (예전 "동물 목소리") */
  | "playful"
  /** 상냥한 친구: 부드럽고 다정하게 */
  | "gentle"
  /** 버스·기차 */
  | "vehicle";

export const ANIMAL_VOICES = ["small", "big", "playful", "gentle"] as const satisfies readonly Voice[];

const GROUPS: Record<(typeof ANIMAL_VOICES)[number], string[]> = {
  small: ["토끼", "다람쥐", "생쥐", "햄스터", "개구리", "나비", "꿀벌", "닭", "오리", "고슴도치", "앵무새", "크롱", "해리"],
  big: ["곰", "코끼리", "사자", "호랑이", "고래", "소", "공룡", "판다", "기린", "하마", "코뿔소", "고릴라", "악어", "말", "카피바라", "포비"],
  playful: ["원숭이", "강아지", "돼지", "여우", "고양이", "얼룩말", "너구리", "캥거루", "라마", "염소", "뽀로로", "에디"],
  gentle: [
    "코알라",
    "유니콘",
    "펭귄",
    "홍학",
    "부엉이",
    "거북이",
    "돌고래",
    "문어",
    "달팽이",
    "양",
    "사슴",
    "수달",
    "공작",
    "나무늘보",
    "루피",
    "패티",
  ],
};

const VOICE_OF = new Map<string, Voice>(
  Object.entries(GROUPS).flatMap(([voice, names]) => names.map((n) => [n, voice as Voice] as const)),
);

/** 이 친구의 목소리 (목록에 없으면 장난꾸러기) */
export function voiceOf(name: string): Voice {
  return VOICE_OF.get(name) ?? "playful";
}

/** 친구마다 말 앞에 붙이는 울음소리 (없는 친구는 붙이지 않는다) */
const SOUNDS: Record<string, string> = {
  강아지: "멍멍!",
  고양이: "야옹!",
  돼지: "꿀꿀!",
  닭: "꼬꼬댁!",
  생쥐: "찍찍!",
  햄스터: "찍찍!",
  소: "음매!",
  양: "메에!",
  염소: "메에!",
  개구리: "개굴개굴!",
  사자: "어흥!",
  호랑이: "어흥!",
  오리: "꽥꽥!",
  말: "히힝!",
  원숭이: "우끼끼!",
  코끼리: "뿌우!",
  부엉이: "부엉부엉!",
  꿀벌: "붕붕!",
  공룡: "크앙!",
  토끼: "깡충깡충!",
};

export function soundOf(name: string): string | undefined {
  return SOUNDS[name];
}

/** 울음소리가 있는 친구 이름 */
export const SOUND_NAMES = Object.keys(SOUNDS);

const SOUND_TEXTS = new Set(Object.values(SOUNDS));

/** 울음소리처럼 음성 파일이 없으면 기계 목소리로 읽지 않고 건너뛰는 말 */
export function isOptionalLine(text: string): boolean {
  return SOUND_TEXTS.has(parseSaid(text).text);
}

/* ---------- 목소리를 붙인 문장 ---------- */

/** 문장 앞에 목소리를 붙이는 표시 (화면에는 보이지 않는 글자). "\u0001big\u0001냠냠!" */
const TAG = "\u0001";

/** 이 목소리로 말할 문장. speak()·prefetchSpeech()·speakDuration() 에 그대로 넘긴다 */
export function said(voice: Voice, text: string): string {
  return voice === "chick" ? text : `${TAG}${voice}${TAG}${text}`;
}

/** 이 친구가 말할 문장들. 첫 마디 앞에 울음소리를 붙이려면 withSound */
export function saidBy(name: string, lines: string | string[], withSound = false): string[] {
  const voice = voiceOf(name);
  const sound = withSound ? soundOf(name) : undefined;
  return [...(sound ? [sound] : []), ...(Array.isArray(lines) ? lines : [lines])].map((t) => said(voice, t));
}

/** said() 로 만든 문장을 목소리와 글로 나눈다 */
export function parseSaid(text: string): { voice: Voice; text: string } {
  if (!text.startsWith(TAG)) return { voice: "chick", text };
  const end = text.indexOf(TAG, 1);
  if (end < 0) return { voice: "chick", text };
  return { voice: text.slice(1, end) as Voice, text: text.slice(end + 1) };
}

/** 음성 목록(voice-manifest.json)의 열쇠. 병아리는 문장 그대로, 나머지는 "big|냠냠!" */
export function voiceKey(voice: Voice, cleanText: string): string {
  return voice === "chick" ? cleanText : `${voice}|${cleanText}`;
}
