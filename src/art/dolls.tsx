import { Svg } from "./Svg";
import { BLUSH, INK, LINE, SHINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 인형 속 인형: 허리에서 위아래로 열리는 통통한 나무 인형.
 * 놀이에서는 아래쪽(DollBottom) · 위쪽 뚜껑(DollTop) · 속(DollHole)을 따로 그려서,
 * 뚜껑을 들고 작은 인형을 아래쪽 속에 넣은 다음 다시 닫는다.
 * 그림의 원점은 바닥 한가운데 (x: -44~44, y: -138~0). 크기는 감싸는 쪽에서 scale 로 정한다.
 * 홈 카드는 DollIcon.
 */

/** 인형의 폭 · 높이 (크기 1 일 때) */
export const DOLL_W = 88;
export const DOLL_H = 138;
/** 허리(위아래가 갈라지는 곳)의 높이 · 반지름 */
export const DOLL_WAIST = 70;
const WAIST_RX = 31;
const WAIST_RY = 7;
/** 속의 바닥 두께 (안에 든 인형은 이만큼 떠 있다) */
export const DOLL_FLOOR = 4;

const SKIN = "#ffe3cc";
const HAIR = "#8a5a3c";
const WOOD = "#c58a55";
const thin = { ...stroke, strokeWidth: LINE * 0.7 };

/** 허리의 앞쪽 테두리 (아래로 볼록한 반원) */
const RIM = `A ${WAIST_RX} ${WAIST_RY} 0 0 0 ${WAIST_RX} -${DOLL_WAIST}`;
/** 아래쪽: 허리에서 바닥까지 */
const BOTTOM = `M -${WAIST_RX} -${DOLL_WAIST} ${RIM} C 38 -62 44 -48 44 -34 C 44 -18 40 -8 36 -3 Q 34 0 28 0 L -28 0 Q -34 0 -36 -3 C -40 -8 -44 -18 -44 -34 C -44 -48 -38 -62 -${WAIST_RX} -${DOLL_WAIST} Z`;
/** 위쪽 뚜껑: 허리에서 머리까지 */
const TOP = `M ${WAIST_RX} -${DOLL_WAIST} C 29 -74 25 -77 24 -84 C 23 -92 28 -98 28 -110 C 28 -126 17 -138 0 -138 C -17 -138 -28 -126 -28 -110 C -28 -98 -23 -92 -24 -84 C -25 -77 -29 -74 -${WAIST_RX} -${DOLL_WAIST} ${RIM} Z`;
/** 닫힌 인형의 바깥 선 */
const WHOLE =
  "M 0 -138 C 17 -138 28 -126 28 -110 C 28 -98 23 -92 24 -84 C 25 -77 29 -74 31 -70 C 38 -62 44 -48 44 -34 C 44 -18 40 -8 36 -3 Q 34 0 28 0 L -28 0 Q -34 0 -36 -3 C -40 -8 -44 -18 -44 -34 C -44 -48 -38 -62 -31 -70 C -29 -74 -25 -77 -24 -84 C -23 -92 -28 -98 -28 -110 C -28 -126 -17 -138 0 -138 Z";

export interface DollLook {
  /** 머릿수건 · 옷 */
  main: string;
  /** 옷자락 · 매듭 (조금 짙은 색) */
  deep: string;
  /** 앞치마 */
  apron: string;
  /** 앞치마의 꽃잎 */
  petal: string;
}

export const DOLL_LOOKS: DollLook[] = [
  { main: "#f87171", deep: "#dc2626", apron: "#fff7ed", petal: "#fbbf24" },
  { main: "#fb923c", deep: "#ea580c", apron: "#fffbeb", petal: "#f472b6" },
  { main: "#facc15", deep: "#ca8a04", apron: "#fefce8", petal: "#f87171" },
  { main: "#4ade80", deep: "#16a34a", apron: "#f0fdf4", petal: "#f472b6" },
  { main: "#60a5fa", deep: "#2563eb", apron: "#eff6ff", petal: "#fbbf24" },
  { main: "#c084fc", deep: "#9333ea", apron: "#faf5ff", petal: "#fde047" },
  { main: "#f472b6", deep: "#db2777", apron: "#fdf2f8", petal: "#fde047" },
];

/** 인형의 표정: 평소 · 활짝 웃음 · 어? (헐렁헐렁할 때) */
export type DollMood = "idle" | "happy" | "oops";

/** 아래쪽: 옷과 앞치마 · 꽃 */
export function DollBottom({ look }: { look: DollLook }) {
  return (
    <g>
      <path d={BOTTOM} fill={look.main} {...stroke} />
      {/* 옷자락 */}
      <path
        d="M -41 -13 Q -20 -5 0 -5 Q 20 -5 41 -13 C 40 -8 38 -5 36 -3 Q 34 0 28 0 L -28 0 Q -34 0 -36 -3 C -38 -5 -40 -8 -41 -13 Z"
        fill={look.deep}
      />
      {/* 앞치마 */}
      <ellipse cx="0" cy="-33" rx="21" ry="23" fill={look.apron} {...thin} />
      {/* 꽃 */}
      <g {...thin} strokeWidth={LINE * 0.5}>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx="0" cy="-41.5" r="5.6" fill={look.petal} transform={`rotate(${a} 0 -34)`} />
        ))}
        <circle cx="0" cy="-34" r="4.4" fill="#fff" />
      </g>
      {/* 잎 */}
      <path d="M -3 -20 Q -10 -22 -12 -15 Q -6 -13 -3 -20 Z" fill="#86c96b" {...thin} strokeWidth={LINE * 0.45} />
      <path d="M 3 -20 Q 10 -22 12 -15 Q 6 -13 3 -20 Z" fill="#86c96b" {...thin} strokeWidth={LINE * 0.45} />
      <path d="M -34 -52 Q -39 -40 -38 -28" fill="none" stroke={SHINE} strokeWidth={3.4} strokeLinecap="round" />
      <path d={BOTTOM} fill="none" {...stroke} />
    </g>
  );
}

/** 위쪽 뚜껑: 머릿수건을 쓴 얼굴 */
export function DollTop({ look, mood = "idle" }: { look: DollLook; mood?: DollMood }) {
  return (
    <g>
      <path d={TOP} fill={look.main} {...stroke} />
      {/* 얼굴 · 앞머리 */}
      <circle cx="0" cy="-109" r="19.5" fill={SKIN} {...thin} />
      <path
        d="M -18.8 -114 C -15 -131 15 -131 18.8 -114 C 11 -122 4 -123 0 -118 C -4 -123 -11 -122 -18.8 -114 Z"
        fill={HAIR}
      />
      {/* 눈 */}
      {mood === "happy" ? (
        <g fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round">
          <path d="M -10.5 -106 Q -7.5 -110.5 -4.5 -106" />
          <path d="M 4.5 -106 Q 7.5 -110.5 10.5 -106" />
        </g>
      ) : (
        <g fill={INK}>
          <circle cx="-7.5" cy="-107" r="2.5" />
          <circle cx="7.5" cy="-107" r="2.5" />
          <circle cx="-6.7" cy="-107.9" r="0.8" fill="#fff" />
          <circle cx="8.3" cy="-107.9" r="0.8" fill="#fff" />
        </g>
      )}
      {mood === "oops" ? (
        <g fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round">
          <path d="M -11.5 -112 L -5.5 -114" />
          <path d="M 11.5 -112 L 5.5 -114" />
        </g>
      ) : null}
      {/* 볼 · 입 */}
      <ellipse cx="-12.5" cy="-101.5" rx="3.8" ry="2.5" fill={BLUSH} opacity="0.75" />
      <ellipse cx="12.5" cy="-101.5" rx="3.8" ry="2.5" fill={BLUSH} opacity="0.75" />
      {mood === "happy" ? (
        <path d="M -4.5 -100.5 Q 0 -93.5 4.5 -100.5 Z" fill="#c2414b" {...thin} strokeWidth={LINE * 0.45} />
      ) : mood === "oops" ? (
        <ellipse cx="0" cy="-98.5" rx="2.2" ry="2.6" fill="#c2414b" />
      ) : (
        <path d="M -3.6 -99.8 Q 0 -96 3.6 -99.8" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
      )}
      {/* 턱 밑 매듭 */}
      <g fill={look.deep} {...thin} strokeWidth={LINE * 0.55}>
        <ellipse cx="-6.5" cy="-82.5" rx="6.2" ry="3.6" transform="rotate(-20 -6.5 -82.5)" />
        <ellipse cx="6.5" cy="-82.5" rx="6.2" ry="3.6" transform="rotate(20 6.5 -82.5)" />
        <circle cx="0" cy="-84.5" r="3.3" />
      </g>
      <path d="M -21 -122 Q -16 -132 -6 -135" fill="none" stroke={SHINE} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
}

/** 속: 뚜껑을 들면 보이는 빈 통 (아래쪽보다 먼저 그린다) */
export function DollHole() {
  return (
    <g>
      <ellipse cx="0" cy={-DOLL_WAIST} rx={WAIST_RX} ry={WAIST_RY} fill={WOOD} {...stroke} />
      <path
        d={`M -${WAIST_RX - 5} -${DOLL_WAIST} A ${WAIST_RX - 5} ${WAIST_RY - 1.6} 0 0 0 ${WAIST_RX - 5} -${DOLL_WAIST}`}
        fill="#8f5a30"
        opacity="0.55"
      />
    </g>
  );
}

/** 이 통에 딱 맞는 인형의 자리 (그 인형의 색으로 흐리게 칠한 점선) */
export function DollGhost({ look }: { look: DollLook }) {
  return (
    <g>
      <path d={WHOLE} fill="#fff" opacity="0.75" />
      <path d={WHOLE} fill={look.main} opacity="0.3" />
      <path
        d={WHOLE}
        fill="none"
        stroke={look.deep}
        strokeWidth={LINE}
        strokeDasharray="7 7"
        strokeLinecap="round"
        opacity="0.9"
      />
    </g>
  );
}

/** 닫힌 인형 하나 (바닥 한가운데가 x, y) */
function Whole({ look, x, y, s, mood }: { look: DollLook; x: number; y: number; s: number; mood?: DollMood }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <DollBottom look={look} />
      <DollTop look={look} mood={mood} />
    </g>
  );
}

/** 홈 카드 · 빙글빙글 · 칭찬 그림: 큰 인형과 작은 인형이 나란히 */
export function DollIcon({ mood }: ArtProps) {
  const face: DollMood = mood === "cheer" || mood === "happy" ? "happy" : "idle";
  return (
    <Svg vb="0 0 100 100">
      <Whole look={DOLL_LOOKS[0]} x={36} y={97} s={0.68} mood={face} />
      <Whole look={DOLL_LOOKS[4]} x={79} y={97} s={0.4} mood={face} />
    </Svg>
  );
}
