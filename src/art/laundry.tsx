import { Svg } from "./Svg";
import { INK, LINE, SHINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 빨래 널기: 빨랫줄에 너는 옷 · 빨래집게 · 놀이 카드 그림.
 * 옷은 모두 위쪽 가운데(50, 8 근처)를 집게로 집어 매다는 모양이라, 빨랫줄 위에 나란히 걸면 집게 자리가 맞는다.
 */

export type ClothesKind = "shirt" | "sock" | "pants" | "skirt" | "towel" | "hat";

const thin = { ...stroke, strokeWidth: LINE * 0.75 };

/** 옷 한 벌의 모양 (viewBox 100 안. color 는 몸 빛깔) */
function ClothesShape({ kind, color }: { kind: ClothesKind; color: string }) {
  switch (kind) {
    case "shirt":
      return (
        <g>
          <path
            d="M32 12 L43 8 Q50 17 57 8 L68 12 L88 30 L78 44 L70 38 L70 90 L30 90 L30 38 L22 44 L12 30 Z"
            fill={color}
            {...stroke}
          />
          <path d="M43 8 Q50 17 57 8" fill="none" {...thin} />
          <path d="M36 50 Q50 56 64 50" fill="none" stroke={SHINE} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "sock":
      return (
        <g>
          <path
            d="M36 8 L62 8 L62 56 Q62 63 69 65 L82 69 Q93 73 89 85 Q85 93 73 90 L47 83 Q36 79 36 66 Z"
            fill={color}
            {...stroke}
          />
          {/* 발목의 하얀 띠 · 발끝 · 뒤꿈치 */}
          <path d="M36 8 L62 8 L62 22 L36 22 Z" fill="#fff" {...thin} />
          <path d="M36 15 L62 15" stroke={color} strokeWidth={3} />
          <path d="M80 69 Q88 74 86 86" fill="none" {...thin} />
          <path d="M40 74 Q46 82 54 84" fill="none" {...thin} />
        </g>
      );
    case "pants":
      return (
        <g>
          <path d="M27 9 L73 9 L78 90 L56 90 L50 40 L44 90 L22 90 Z" fill={color} {...stroke} />
          <path d="M27 9 L73 9 L73.8 20 L26.2 20 Z" fill={color} {...thin} />
          <path d="M50 20 L50 34" {...thin} />
          <path d="M34 30 Q38 50 34 70" fill="none" stroke={SHINE} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "skirt":
      return (
        <g>
          <path d="M33 9 L67 9 L86 80 Q50 92 14 80 Z" fill={color} {...stroke} />
          <path d="M33 9 L67 9 L68.5 19 L31.5 19 Z" fill="#fff" {...thin} />
          <path d="M42 19 L34 84 M58 19 L66 84 M50 19 L50 87" fill="none" {...thin} />
        </g>
      );
    case "towel":
      return (
        <g>
          <rect x="22" y="8" width="56" height="82" rx="6" fill={color} {...stroke} />
          <path d="M22 66 L78 66 M22 74 L78 74" stroke="#fff" strokeWidth={4.5} />
          <path d="M28 90 L28 95 M36 90 L36 95 M44 90 L44 95 M52 90 L52 95 M60 90 L60 95 M68 90 L68 95" {...thin} />
          <path d="M30 18 L30 50" stroke={SHINE} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case "hat":
      return (
        <g>
          {/* 고리에 매단 챙 모자 */}
          <path d="M44 8 Q50 2 56 8" fill="none" {...thin} />
          <path d="M24 58 Q24 18 50 18 Q76 18 76 58 Z" fill={color} {...stroke} />
          <path d="M14 58 L86 58 Q92 64 84 70 L16 70 Q8 64 14 58 Z" fill={color} {...stroke} />
          <circle cx="50" cy="18" r="5" fill="#fff" {...thin} />
          <path d="M34 34 Q38 26 46 24" fill="none" stroke={SHINE} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
  }
}

/** 빨랫줄에 너는 옷 한 벌 */
export function ClothesArt({ kind, color }: { kind: ClothesKind; color: string }) {
  return (
    <Svg>
      <ClothesShape kind={kind} color={color} />
    </Svg>
  );
}

/** 나무 빨래집게 (줄 위에 옷을 집는 자리) */
export function PegArt() {
  return (
    <Svg vb="0 0 40 100">
      <rect x="9" y="6" width="22" height="88" rx="8" fill="#e8b878" stroke={INK} strokeWidth={LINE * 1.4} />
      <path d="M20 10 L20 90" stroke={INK} strokeWidth={LINE} />
      <circle cx="20" cy="46" r="6" fill="#cbd5e1" stroke={INK} strokeWidth={LINE} />
    </Svg>
  );
}

/** 놀이 카드 그림: 빨랫줄에 티셔츠 · 양말 · 티셔츠가 번갈아 널려 있다 */
export function PatternIcon(_: ArtProps) {
  const at = (x: number, kind: ClothesKind, color: string, key: string) => (
    <g key={key} transform={`translate(${x} 30) scale(0.34)`}>
      <ClothesShape kind={kind} color={color} />
    </g>
  );
  return (
    <Svg>
      <path d="M4 26 Q50 38 96 26" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      {at(3, "shirt", "#f87171", "a")}
      {at(33, "sock", "#facc15", "b")}
      {at(63, "shirt", "#f87171", "c")}
      {/* 집게 */}
      {[20, 50, 80].map((x) => (
        <rect key={x} x={x - 2.5} y={26} width="5" height="11" rx="2" fill="#e8b878" stroke={INK} strokeWidth={1.6} />
      ))}
    </Svg>
  );
}
