import { Critter, type CritterSpec } from "./Critter";
import { Face, Shine } from "./Face";
import { Svg } from "./Svg";
import * as A from "./animals";
import { LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";

/*
 * 단체 사진 찰칵: 키가 서로 다른 친구들 · 사진기.
 *
 * 친구는 Critter 틀에 tall(늘어난 몸 길이)을 준 키다리 그림이다. 머리 크기는 모두 같고 몸과 다리만 길어져서,
 * 나란히 서면 머리 높이로 키를 견줄 수 있고 앞뒤로 서면 뒤 친구의 얼굴이 보이는지가 키로만 정해진다.
 * 길이 단위는 Critter 의 viewBox 단위(머리 지름 56)이고, 놀이 화면이 이것에 px 배율을 곱해서 놓는다.
 */

/** 사진 찍으러 온 친구 */
export interface PhotoFriend {
  name: string;
  emoji: string;
  spec: CritterSpec;
}

/**
 * 사진 찍으러 오는 친구들. 진짜 몸집이 작은 친구부터 큰 친구 순서로 적는다:
 * 한 판에 뽑힌 친구들은 이 순서대로 키가 정해진다 (생쥐가 곰보다 크면 아이가 헷갈린다).
 * 귀가 길거나 뿔이 있어서 키가 헷갈리는 친구(토끼·기린·사슴·유니콘)는 뺐다.
 */
export const PHOTO_FRIENDS: PhotoFriend[] = [
  { name: "생쥐", emoji: "🐭", spec: A.MOUSE },
  { name: "햄스터", emoji: "🐹", spec: A.HAMSTER },
  { name: "다람쥐", emoji: "🐿️", spec: A.SQUIRREL },
  { name: "고양이", emoji: "🐱", spec: A.CAT },
  { name: "강아지", emoji: "🐶", spec: A.DOG },
  { name: "여우", emoji: "🦊", spec: A.FOX },
  { name: "원숭이", emoji: "🐵", spec: A.MONKEY },
  { name: "돼지", emoji: "🐷", spec: A.PIG },
  { name: "코알라", emoji: "🐨", spec: A.KOALA },
  { name: "판다", emoji: "🐼", spec: A.PANDA },
  { name: "곰", emoji: "🐻", spec: A.BEAR },
  { name: "호랑이", emoji: "🐯", spec: A.TIGER },
  { name: "사자", emoji: "🦁", spec: A.LION },
  { name: "소", emoji: "🐮", spec: A.COW },
];

/* ---------- 키다리 친구의 치수 (Critter viewBox 단위) ---------- */

/** 친구 그림 칸의 폭 */
export const FRIEND_W = 100;
/** 발바닥에서 그림 칸 아래 끝까지 */
const FOOT_GAP = 1.5;
/** 정수리 · 눈 · 입의 높이 (그림 칸 위에서부터) */
const HEAD_TOP_Y = 16;
const MOUTH_Y = 60;

/** 그림 칸의 높이 */
export function friendBoxH(tall: number): number {
  return 100 + tall;
}
/** 땅(발바닥)에서 정수리까지의 키 */
export function friendHeight(tall: number): number {
  return friendBoxH(tall) - FOOT_GAP - HEAD_TOP_Y;
}
/** 땅에서 입까지의 높이 (여기까지 보이면 얼굴이 다 보인다) */
export function friendMouthH(tall: number): number {
  return friendBoxH(tall) - FOOT_GAP - MOUTH_Y;
}
/** 발바닥이 그림 칸 아래 끝에서 얼마나 위에 있는지 */
export const FRIEND_FOOT_GAP = FOOT_GAP;
/** 귀·볏이 정수리 위로 올라오는 만큼 (자리를 잡을 때 위쪽 여유) */
export const FRIEND_EAR_ROOM = 14;

/** 키다리 친구 그림 (칸: 100 × (100 + tall)) */
export function TallFriendArt({ spec, tall, mood = "idle", look }: ArtProps & { spec: CritterSpec; tall: number }) {
  // 키가 0 이어도 같은 틀(긴 몸)로 그려서 친구들끼리 몸 모양이 같게 한다
  return <Critter spec={spec} tall={Math.max(tall, 0.01)} mood={mood} look={look} />;
}

/* ---------- 사진기 ---------- */

const CAM = "#fbbf24";
const CAM_DARK = "#f59e0b";
const LENS = "#38bdf8";
const SPARK = "#fde047";
const thin = { ...stroke, strokeWidth: LINE * 0.75 };

function sparkPath(cx: number, cy: number, r: number): string {
  const k = r * 0.28;
  return `M${cx} ${cy - r} L${cx + k} ${cy - k} L${cx + r} ${cy} L${cx + k} ${cy + k} L${cx} ${cy + r} L${cx - k} ${cy + k} L${cx - r} ${cy} L${cx - k} ${cy - k} Z`;
}

/** 사진기 몸통 (viewBox 100 기준, 가운데쯤). 렌즈가 얼굴이다 */
function CameraBody({ mood, look, flash }: { mood?: Mood; look?: ArtProps["look"]; flash?: boolean }) {
  return (
    <g>
      {/* 셔터 단추 · 플래시 */}
      <rect x="20" y="20" width="16" height="10" rx="3.5" fill="#f87171" {...thin} />
      <rect x="58" y="16" width="22" height="13" rx="4" fill={flash ? "#fffbeb" : "#fff"} {...thin} />
      {/* 몸통 */}
      <rect x="8" y="27" width="84" height="58" rx="13" fill={CAM} {...stroke} />
      <path d="M8 62 H92 V72 Q92 85 79 85 H21 Q8 85 8 72 Z" fill={CAM_DARK} />
      <rect x="8" y="27" width="84" height="58" rx="13" fill="none" {...stroke} />
      {/* 렌즈 */}
      <circle cx="50" cy="57" r="23" fill="#fff" {...stroke} />
      <circle cx="50" cy="57" r="16.5" fill={LENS} {...thin} />
      <Face x={50} y={57} s={0.5} mood={mood} look={look} cheeks={false} />
      <Shine x={39} y={47} rx={2.6} ry={5} />
      <circle cx="80" cy="38" r="3.2" fill="#fff" {...thin} strokeWidth={LINE * 0.5} />
    </g>
  );
}

/** 놀이 화면의 사진기 (찍는 순간 플래시가 번쩍) */
export function CameraArt({ mood = "idle", look, flash = false }: ArtProps & { flash?: boolean }) {
  return (
    <Svg>
      <CameraBody mood={mood} look={look} flash={flash} />
      {flash ? (
        <g>
          <path d={sparkPath(69, 14, 16)} fill="#fff" {...thin} />
          <path d={sparkPath(90, 30, 7)} fill={SPARK} {...thin} />
        </g>
      ) : null}
    </Svg>
  );
}

/** 홈 카드 · 빙글빙글 아이콘 "📸": 번쩍 하는 사진기 */
export function PhotoIcon({ mood, look }: ArtProps) {
  return (
    <Svg>
      <g transform="translate(0 6)">
        <CameraBody mood={mood ?? "happy"} look={look} flash />
      </g>
      <path d={sparkPath(76, 14, 13)} fill="#fff" {...thin} />
      <path d={sparkPath(94, 34, 6)} fill={SPARK} {...thin} />
      <path d={sparkPath(12, 16, 7)} fill={SPARK} {...thin} />
    </Svg>
  );
}
