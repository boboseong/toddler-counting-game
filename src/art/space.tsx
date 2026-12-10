import type { CritterSpec } from "./Critter";
import { Shine } from "./Face";
import { starPath } from "./items";
import { INK, LINE, stroke } from "./palette";

/* 우주 알에서 나오는 친구들 (모험 떠나기). 모두 Critter 틀을 쓴다 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 아기 용: 보라색 몸 · 크림색 뿔 · 분홍 날개 · 꼬리 */
export const DRAGON: CritterSpec = {
  fur: "#b58cf2",
  light: "#f1e6ff",
  ears: "none",
  nose: "none",
  crown: (
    <g fill="#fff1c9" {...thin}>
      <path d="M32 26 L27 3 L44 19 Z" />
      <path d="M68 26 L73 3 L56 19 Z" />
    </g>
  ),
  back: (
    <g>
      <path d="M32 68 C 16 56 6 62 1 76 C 9 72 13 78 16 84 C 19 77 26 78 30 84 Z" fill="#ff9ecf" {...stroke} />
      <path d="M68 68 C 84 56 94 62 99 76 C 91 72 87 78 84 84 C 81 77 74 78 70 84 Z" fill="#ff9ecf" {...stroke} />
      <path d="M62 86 C 76 96 90 94 97 84 C 92 86 86 82 84 76 C 80 82 72 82 64 78 Z" fill="#b58cf2" {...stroke} />
    </g>
  ),
  marks: (
    <g>
      <g fill="#9a6fe0">
        <circle cx="30" cy="34" r="3.4" />
        <circle cx="69" cy="31" r="3" />
        <circle cx="50" cy="22" r="2.6" />
      </g>
      <circle cx="46.5" cy="52" r="1.5" fill={INK} opacity="0.6" />
      <circle cx="53.5" cy="52" r="1.5" fill={INK} opacity="0.6" />
    </g>
  ),
  belly: (
    <path d="M42 77 q8 3 16 0 M41 83 q9 3 18 0 M43 89 q7 2.5 14 0" fill="none" stroke="#d9c2ff" strokeWidth={2} strokeLinecap="round" />
  ),
};

/** 아기 외계인: 연두색 얼굴 · 더듬이 둘 · 큰 눈 · 하늘색 우주복 */
export const ALIEN: CritterSpec = {
  fur: "#8fe08a",
  light: "#e3fbd9",
  ears: "none",
  nose: "none",
  body: "#8fc5ff",
  bellyColor: "#dff0ff",
  limbs: "#8fc5ff",
  hands: "#8fe08a",
  feet: "#5b8fe0",
  eyeScale: 1.3,
  eyeGap: 13,
  crown: (
    <g>
      <path d="M38 20 C 34 10 30 6 26 4" fill="none" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
      <path d="M38 20 C 34 10 30 6 26 4" fill="none" stroke="#8fe08a" strokeWidth={3} strokeLinecap="round" />
      <path d="M62 20 C 66 10 70 6 74 4" fill="none" stroke={INK} strokeWidth={6.4} strokeLinecap="round" />
      <path d="M62 20 C 66 10 70 6 74 4" fill="none" stroke="#8fe08a" strokeWidth={3} strokeLinecap="round" />
      <circle cx="25" cy="4" r="5.5" fill="#ffd23f" {...thin} />
      <circle cx="75" cy="4" r="5.5" fill="#ffd23f" {...thin} />
    </g>
  ),
  marks: (
    <g fill="#6fcf6a">
      <circle cx="33" cy="27" r="2.6" />
      <circle cx="66" cy="26" r="3" />
      <circle cx="50" cy="20" r="2" />
    </g>
  ),
  belly: <path d={starPath(50, 82, 6.5, 3)} fill="#ffd23f" {...thin} strokeWidth={1.8} />,
};

/** 아기 로봇: 네모난 은빛 머리 · 빨간 불이 달린 안테나 · 배에 알록달록 단추 */
export const ROBOT: CritterSpec = {
  fur: "#d5dde8",
  light: "#f1f5f9",
  ears: "none",
  nose: "none",
  limbs: "#a9b8ca",
  feet: "#7d8ea3",
  body: "#bcc8d6",
  bellyColor: "#eef3f8",
  crown: (
    <g>
      <path d="M50 18 V7" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M50 18 V7" stroke="#a9b8ca" strokeWidth={2.6} strokeLinecap="round" />
      <circle cx="50" cy="5" r="5.5" fill="#ff5a7a" {...thin} />
      <rect x="15" y="36" width="10" height="16" rx="4" fill="#a9b8ca" {...thin} />
      <rect x="75" y="36" width="10" height="16" rx="4" fill="#a9b8ca" {...thin} />
    </g>
  ),
  head: (
    <>
      <rect x="22" y="17" width="56" height="53" rx="14" fill="#d5dde8" {...stroke} />
      <Shine x={34} y={28} rx={5} ry={7} />
    </>
  ),
  marks: <rect x="29" y="31" width="42" height="29" rx="10" fill="#f8fafc" />,
  belly: (
    <g {...thin} strokeWidth={1.6}>
      <circle cx="43" cy="82" r="3.2" fill="#ff5a7a" />
      <circle cx="50" cy="82" r="3.2" fill="#ffd23f" />
      <circle cx="57" cy="82" r="3.2" fill="#6cc04a" />
    </g>
  ),
};

/** 아기 달토끼: 달빛 노란 토끼 · 이마에 초승달 */
export const MOON_RABBIT: CritterSpec = {
  fur: "#fff1b0",
  light: "#fffbe6",
  ears: "long",
  earInner: "#ffd76a",
  nose: "tri",
  noseColor: "#ff8fa3",
  muzzle: true,
  marks: <path d="M46 20 C 40 24 40 33 47 36 C 43 31 43 25 46 20 Z" fill="#ffb13b" stroke="#e8951c" strokeWidth={1.4} strokeLinejoin="round" />,
  belly: <path d={starPath(50, 83, 5.5, 2.5)} fill="#ffd23f" {...thin} strokeWidth={1.6} />,
};
