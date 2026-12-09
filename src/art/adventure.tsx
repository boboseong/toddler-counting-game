import { starPath } from "./items";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/* 모험 떠나기의 그림: 놀이 카드의 지도 · 쉼터 천막 · 보물 상자 */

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

/** 쉼터 천막 (정류장 사이에서 한 판 쉬어 가는 곳) */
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

const WOOD = "#b8733a";
const WOOD_DARK = "#99582a";
const GOLD = "#ffd23f";

/** 보물 상자. open 이면 뚜껑이 뒤로 젖혀지고 별과 금화가 보인다 */
export function TreasureChest({ open = false }: { open?: boolean }) {
  const box = (
    <g>
      <path d="M12 54 H88 V84 Q88 91 81 91 H19 Q12 91 12 84 Z" fill={WOOD} {...stroke} />
      <path d="M12 68 H88" stroke={WOOD_DARK} strokeWidth={2.4} />
      <rect x="22" y="54" width="9" height="37" fill={GOLD} {...thin} />
      <rect x="69" y="54" width="9" height="37" fill={GOLD} {...thin} />
    </g>
  );
  if (!open) {
    return (
      <Svg>
        <path d="M12 54 V44 C 12 16 88 16 88 44 V54 Z" fill="#c9843c" {...stroke} />
        <path d="M22 54 V34 C 22 30 31 27 31 31 V54 Z M69 54 V31 C 69 27 78 30 78 34 V54 Z" fill={GOLD} {...thin} />
        {box}
        <rect x="41" y="46" width="18" height="20" rx="5" fill={GOLD} {...stroke} />
        <circle cx="50" cy="54" r="2.8" fill={INK} />
        <path d="M50 55 V61" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg>
      {/* 젖혀진 뚜껑 (안쪽이 보인다) */}
      <path d="M14 54 L10 24 C 9 2 91 2 90 24 L86 54 Z" fill="#8a4f24" {...stroke} />
      <path d="M20 50 L17 26 C 17 10 83 10 83 26 L80 50 Z" fill="#6b3a1a" />
      {/* 상자 안에서 새어 나오는 빛 */}
      <ellipse cx="50" cy="50" rx="34" ry="13" fill="#fff3b0" />
      {/* 금화와 별 */}
      <circle cx="30" cy="49" r="8" fill={GOLD} {...thin} />
      <circle cx="70" cy="49" r="8" fill={GOLD} {...thin} />
      <circle cx="44" cy="52" r="7" fill="#ffc21a" {...thin} />
      <circle cx="59" cy="52" r="7" fill="#ffc21a" {...thin} />
      <path d={starPath(50, 31, 17, 8)} fill={GOLD} {...stroke} />
      <path d={starPath(24, 30, 8, 3.8)} fill="#ffe27a" {...thin} strokeWidth={2} />
      <path d={starPath(77, 27, 9, 4.2)} fill="#ffe27a" {...thin} strokeWidth={2} />
      {box}
    </Svg>
  );
}

/** 닫힌 보물 상자 · 열린 보물 상자 (그림 모음에 보이게 따로 둔다) */
export function ChestClosed(_: ArtProps) {
  return <TreasureChest />;
}

export function ChestOpen(_: ArtProps) {
  return <TreasureChest open />;
}
