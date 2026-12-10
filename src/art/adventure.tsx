import { starPath } from "./items";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 모험 떠나기의 그림: 놀이 카드의 지도 · 정류장 사이의 천막(풀밭) · 야자수 섬(바다) · 고리 행성(우주). 알과 둥지는 egg.tsx */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 접힌 보물 지도: 점선 길 끝에 X 표시 (모험 떠나기 카드) */
export function AdventureIcon(_: ArtProps) {
  const paper = "M8 26 L34 15 L66 26 L92 15 V76 L66 87 L34 76 L8 87 Z";
  return (
    <Svg>
      <path d={paper} fill="#fff1cf" />
      {/* 풀밭과 물 */}
      <path d="M8 62 C 18 54 28 58 34 64 V76 L8 87 Z" fill="#b9e58a" />
      <path d="M66 26 L92 15 V40 C 84 46 74 44 66 38 Z" fill="#a8dcff" />
      {/* 접힌 자국 */}
      <path d="M34 15 V76 M66 26 V87" stroke="#e3c88f" strokeWidth={2.4} />
      {/* 점선 길 */}
      <path
        d="M19 72 C 26 58 38 62 44 50 C 50 38 60 52 70 56"
        fill="none"
        stroke="#ff7b54"
        strokeWidth={4.4}
        strokeDasharray="0.5 8.5"
        strokeLinecap="round"
      />
      <circle cx="19" cy="72" r="4.2" fill="#4fb3ff" {...thin} strokeWidth={2} />
      {/* 보물 자리 */}
      <path d="M72 60 L86 74 M86 60 L72 74" stroke={INK} strokeWidth={8.4} strokeLinecap="round" />
      <path d="M72 60 L86 74 M86 60 L72 74" stroke="#ff5a7a" strokeWidth={4.6} strokeLinecap="round" />
      <path d={starPath(49, 29, 9, 4.2)} fill="#ffd23f" {...thin} strokeWidth={2} />
      <path d={paper} fill="none" {...stroke} />
    </Svg>
  );
}

/** 천막 (풀밭 지도에서 정류장 사이의 톡톡 세기 · 거품 팡팡 자리) */
export function Tent(_: ArtProps) {
  return (
    <Svg>
      <path d="M50 16 V5" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M50 4 L64 8.5 L50 13 Z" fill="#ff5a7a" {...thin} strokeWidth={2} />
      <path d="M50 16 L92 86 H8 Z" fill="#ff9f43" {...stroke} />
      <path d="M50 16 L71 86 H29 Z" fill="#ffc078" />
      <path d="M50 40 L63 86 H37 Z" fill="#7a4a26" {...thin} />
      <path d="M50 16 L92 86 H8 Z" fill="none" {...stroke} />
      <path d="M4 86 H96" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
    </Svg>
  );
}

/** 야자수 섬 (바다 지도에서 정류장 사이의 톡톡 세기 · 거품 팡팡 자리) */
export function Island(_: ArtProps) {
  return (
    <Svg>
      {/* 물결 */}
      <path d="M4 84 q 8 -6 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 12 0" fill="none" stroke="#4fb3ff" strokeWidth={4} strokeLinecap="round" />
      {/* 모래섬 */}
      <path d="M12 80 C 16 58 84 58 88 80 Z" fill="#ffe08a" {...stroke} />
      {/* 야자수 줄기 */}
      <path d="M50 68 C 48 52 50 40 56 28" fill="none" stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
      <path d="M50 68 C 48 52 50 40 56 28" fill="none" stroke="#b8733a" strokeWidth={4.6} strokeLinecap="round" />
      {/* 잎 */}
      <g fill="#4cc38a" {...thin}>
        <path d="M56 28 C 44 16 30 16 20 24 C 34 22 44 26 56 28 Z" />
        <path d="M56 28 C 66 14 80 12 90 18 C 78 18 66 22 56 28 Z" />
        <path d="M56 28 C 46 28 36 34 32 44 C 42 36 50 32 56 28 Z" />
        <path d="M56 28 C 68 28 78 36 80 46 C 72 38 64 32 56 28 Z" />
        <path d="M56 28 C 54 18 58 10 66 6 C 62 14 60 20 56 28 Z" />
      </g>
      <circle cx="54" cy="31" r="3.6" fill="#99582a" {...thin} strokeWidth={1.8} />
      <circle cx="60" cy="32" r="3.2" fill="#99582a" {...thin} strokeWidth={1.8} />
    </Svg>
  );
}

/** 고리 달린 행성 (우주 지도의 꾸밈) */
export function Planet(_: ArtProps) {
  return (
    <Svg>
      <path d="M12 62 C 2 72 30 68 54 56 C 78 44 98 28 88 22" fill="none" stroke={INK} strokeWidth={9.4} strokeLinecap="round" />
      <path d="M12 62 C 2 72 30 68 54 56 C 78 44 98 28 88 22" fill="none" stroke="#ffe27a" strokeWidth={4.6} strokeLinecap="round" />
      <circle cx="50" cy="44" r="27" fill="#ff9f6b" {...stroke} />
      <path d="M26 34 C 38 40 60 36 74 30" fill="none" stroke="#ffc59a" strokeWidth={5} strokeLinecap="round" />
      <path d="M26 54 C 40 60 62 56 76 48" fill="none" stroke="#f47c4a" strokeWidth={5} strokeLinecap="round" />
      <circle cx="50" cy="44" r="27" fill="none" {...stroke} />
      {/* 앞으로 지나가는 고리 */}
      <path d="M21 60 C 32 62 44 60 56 55 C 68 49 78 42 84 34" fill="none" stroke={INK} strokeWidth={9.4} strokeLinecap="round" />
      <path d="M21 60 C 32 62 44 60 56 55 C 68 49 78 42 84 34" fill="none" stroke="#ffe27a" strokeWidth={4.6} strokeLinecap="round" />
    </Svg>
  );
}
