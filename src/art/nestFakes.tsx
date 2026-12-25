import { useId, type ReactNode } from "react";
import type { NestFamily } from "../lib/data";
import { BLUSH, INK, LINE, MOUTH, SHINE, shade, stroke } from "./palette";

/*
 * 살금살금 둥지의 가짜들: 선반에 있을 때는 그냥 호박 · 주전자 · 감자이고, 둥지에 들어앉으면 종이 눈과 크레용 입,
 * 종이로 만든 귀(부리), 잠옷 모자가 생긴다. 누가 봐도 가짜인데 자는 어른만 모른다.
 * 모두 100 × 100 칸에 그리고 바닥은 96 쯤이다. 둥지에서는 아래쪽 1/6 이 테두리에 가린다.
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 얼굴(눈 사이의 가운데)과 모자(머리띠의 가운데)가 놓이는 자리 */
interface FakeSpec {
  body: ReactNode;
  face: readonly [x: number, y: number, k: number];
  cap: readonly [x: number, y: number, k: number, r?: number];
}

const Shine = ({ x, y, rx = 5, ry = 9 }: { x: number; y: number; rx?: number; ry?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={SHINE} transform={`rotate(24 ${x} ${y})`} />
);

const SPECS: readonly FakeSpec[] = [
  // 호박
  {
    face: [50, 56, 1.06],
    cap: [50, 34, 1.02],
    body: (
      <g>
        <path d="M46 34 C45 24 47 18 54 14 L61 19 C56 22 55 27 56 34 Z" fill="#79b857" {...stroke} />
        <ellipse cx="24" cy="64" rx="16" ry="26" fill="#f0812a" {...stroke} />
        <ellipse cx="76" cy="64" rx="16" ry="26" fill="#f0812a" {...stroke} />
        <ellipse cx="36" cy="63" rx="17" ry="30" fill="#fb9236" {...thin} />
        <ellipse cx="64" cy="63" rx="17" ry="30" fill="#fb9236" {...thin} />
        <ellipse cx="50" cy="63" rx="19" ry="32" fill="#ffa348" {...thin} />
        <Shine x={34} y={46} rx={4} ry={8} />
      </g>
    ),
  },
  // 수박
  {
    face: [50, 56, 1.06],
    cap: [50, 32, 1.04],
    body: (
      <g>
        <circle cx="50" cy="61" r="35" fill="#63bf5c" {...stroke} />
        <g fill="none" stroke="#2c8a44" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 30 C28 36 24 42 25 48 L19 55 L25 62 L20 70 L28 77 L28 84" />
          <path d="M60 30 C72 36 76 42 75 48 L81 55 L75 62 L80 70 L72 77 L72 84" />
          <path d="M46 29 L41 37 L45 44 M54 29 L59 37 L55 44 M44 80 L40 86 L44 92 M56 80 L60 86 L56 92" />
        </g>
        <Shine x={34} y={45} />
      </g>
    ),
  },
  // 물놀이 공
  { face: [50, 57, 1.04], cap: [50, 32, 1.04], body: <BeachBall /> },
  // 양은 주전자
  {
    face: [50, 60, 1.02],
    cap: [50, 40, 0.92],
    body: (
      <g>
        <path d="M24 58 C8 52 4 78 21 84" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d="M24 58 C8 52 4 78 21 84" fill="none" stroke="#5c5148" strokeWidth={5.6} strokeLinecap="round" />
        <path d="M76 82 C88 80 86 64 92 56 L99 53 L94 45 C82 48 80 60 73 62 Z" fill="#f3bf35" {...stroke} />
        <path d="M20 86 C13 66 22 46 38 42 H62 C78 46 87 66 80 86 Q79 95 70 95 H30 Q21 95 20 86 Z" fill="#ffd24a" {...stroke} />
        <path d="M34 43 Q50 33 66 43 Q50 49 34 43 Z" fill="#ffe08a" {...thin} />
        <circle cx="50" cy="34" r="4.6" fill="#5c5148" {...thin} />
        <Shine x={31} y={60} rx={4} ry={9} />
      </g>
    ),
  },
  // 가지
  {
    face: [50, 56, 0.98],
    cap: [50, 34, 0.88],
    body: (
      <g>
        <path d="M50 27 C69 27 73 44 75 60 C77 83 67 96 50 96 C33 96 23 83 25 60 C27 44 31 27 50 27 Z" fill="#8f62c9" {...stroke} />
        <path d="M30 40 C32 24 42 20 47 20 L48 10 L56 12 L54 20 C62 21 68 28 70 40 L61 36 L56 46 L50 37 L43 46 L39 36 Z" fill="#74b356" {...thin} />
        <Shine x={34} y={58} rx={4} ry={11} />
      </g>
    ),
  },
  // 무
  {
    face: [50, 54, 1.02],
    cap: [50, 36, 0.96],
    body: (
      <g>
        <g fill="#6cba50" {...thin}>
          <path d="M46 36 C30 34 14 24 9 8 C24 6 40 16 50 32 Z" />
          <path d="M54 36 C70 34 86 24 91 8 C76 6 60 16 50 32 Z" />
          <path d="M44 34 C34 22 36 8 46 2 C56 8 58 22 54 34 Z" fill="#86d066" />
        </g>
        <path d="M50 30 C74 30 80 46 77 61 C74 80 60 90 50 98 C40 90 26 80 23 61 C20 46 26 30 50 30 Z" fill="#fffdf4" {...stroke} />
        <path d="M50 32 C70 32 77 43 76 55 C62 47 38 47 24 55 C23 43 30 32 50 32 Z" fill="#d8efad" />
        <path d="M28 74 q5 2 9 1 M68 80 q4 0 7 -3" fill="none" stroke="#d9d3bd" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    ),
  },
  // 감자
  {
    face: [49, 56, 1.02],
    cap: [52, 35, 0.96, 4],
    body: (
      <g>
        <path d="M27 46 C30 29 60 22 74 35 C89 48 86 79 71 90 C57 99 30 97 20 81 C13 68 21 56 27 46 Z" fill="#e0b27a" {...stroke} />
        <g fill="#b98549">
          <ellipse cx="72" cy="52" rx="3" ry="2" />
          <ellipse cx="29" cy="82" rx="3.4" ry="2.2" />
          <ellipse cx="66" cy="87" rx="2.6" ry="1.8" />
          <ellipse cx="78" cy="70" rx="2.2" ry="1.7" />
        </g>
        <Shine x={33} y={50} rx={4} ry={8} />
      </g>
    ),
  },
  // 식빵
  {
    face: [50, 56, 1.06],
    cap: [50, 33, 1.04],
    body: (
      <g>
        <path d="M21 53 C8 46 13 27 33 27 H67 C87 27 92 46 79 53 V89 Q79 96 72 96 H28 Q21 96 21 89 Z" fill="#d18f48" {...stroke} />
        <path d="M28 50 C18 45 21 33 35 33 H65 C79 33 82 45 72 50 V86 Q72 89 69 89 H31 Q28 89 28 86 Z" fill="#ffe8bb" />
        <g fill="#efcd93">
          <circle cx="35" cy="79" r="2" />
          <circle cx="64" cy="82" r="2.4" />
          <circle cx="66" cy="42" r="1.8" />
        </g>
      </g>
    ),
  },
  // 털실 뭉치
  {
    face: [50, 57, 1.04],
    cap: [50, 32, 1.04],
    body: (
      <g>
        <path d="M76 86 C88 96 98 88 92 79" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M76 86 C88 96 98 88 92 79" fill="none" stroke="#ff9ccb" strokeWidth={3} strokeLinecap="round" />
        <circle cx="50" cy="61" r="35" fill="#ffa6d0" {...stroke} />
        <g fill="none" stroke="#e874ac" strokeWidth={2.8} strokeLinecap="round">
          <path d="M18 52 C30 38 56 32 72 38" />
          <path d="M16 62 C28 47 60 40 79 46" />
          <path d="M22 80 C36 92 62 92 78 78" />
          <path d="M18 72 C34 84 66 86 83 68" />
        </g>
      </g>
    ),
  },
  // 선인장 화분
  {
    face: [50, 50, 0.92],
    cap: [50, 33, 0.86],
    body: (
      <g>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 68 H24 Q15 68 15 59 V54" stroke={INK} strokeWidth={17} />
          <path d="M68 62 H76 Q85 62 85 53 V48" stroke={INK} strokeWidth={17} />
          <path d="M32 68 H24 Q15 68 15 59 V54" stroke="#63b862" strokeWidth={10.6} />
          <path d="M68 62 H76 Q85 62 85 53 V48" stroke="#63b862" strokeWidth={10.6} />
        </g>
        <path d="M27 88 V50 C27 18 73 18 73 50 V88 Z" fill="#74c972" {...stroke} />
        <g stroke="#fff" strokeWidth={2.4} strokeLinecap="round">
          <path d="M33 44 l-3 -3 M33 74 l-3 3 M67 44 l3 -3 M67 76 l3 3 M50 78 v4 M14 60 l-2 -2 M86 53 l2 -2" />
        </g>
        <path d="M24 80 H76 V88 H72 L69 97 H31 L28 88 H24 Z" fill="#e58a5b" {...stroke} />
      </g>
    ),
  },
];

/** 가짜마다의 색 (비슷해 보이는 것은 같은 이름) */
export const FAKE_HUES = ["orange", "green", "stripe", "yellow", "purple", "white", "brown", "brown", "pink", "green"] as const;

function BeachBall() {
  const id = useId();
  return (
    <g>
      <clipPath id={id}>
        <circle cx="50" cy="61" r="35" />
      </clipPath>
      <circle cx="50" cy="61" r="35" fill="#fffaf0" />
      <g clipPath={`url(#${id})`}>
        <path d="M50 30 C30 40 14 56 12 74 L6 40 L34 18 Z" fill="#ff7b7b" />
        <path d="M50 30 C70 40 86 56 88 74 L94 40 L66 18 Z" fill="#5bbcf5" />
        <path d="M50 30 C40 56 40 80 44 100 H56 C60 80 60 56 50 30 Z" fill="#ffd34f" />
      </g>
      <circle cx="50" cy="61" r="35" fill="none" {...stroke} />
      <Shine x={33} y={47} rx={4} ry={8} />
    </g>
  );
}

/* ---------- 얼굴과 꾸밈 ---------- */

/** 종이 눈동자가 보는 쪽 (저마다 엉뚱한 데를 본다) */
const PUPILS: readonly (readonly [number, number, number, number])[] = [
  [1.8, 1.2, -1.6, 1.6],
  [-1.8, -1.4, 1.8, 1.4],
  [0, 2.2, 0, -2],
  [2, 0, 2, 0.4],
  [-2, 1, 2, 1],
  [1.4, -1.6, -1.8, -1],
  [0.4, 2, 1.8, -1.4],
  [-1.6, 0.4, -1.8, 1.6],
  [1.8, 1.6, -2, -0.6],
  [2, -1.6, -2, -1.6],
];

/** 크레용으로 그린 입 (삐뚤빼뚤) */
const SMILES = [
  "M-9 11 C-5 19 5 20 10 10",
  "M-8 13 C-3 17 6 18 9 11",
  "M-10 10 C-6 21 7 20 9 11 Z",
  "M-7 14 L-3 11.5 L0 15 L4 11.5 L8 14",
] as const;

const CRAYON = "#d8324a";

function PaperFace({ kind, family, at }: { kind: number; family: NestFamily; at: FakeSpec["face"] }) {
  const [x, y, k] = at;
  const [ax, ay, bx, by] = PUPILS[kind % PUPILS.length];
  const beak = family === "hen" || family === "penguin";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {/* 크레용으로 문지른 볼 */}
      {[-1, 1].map((side) => (
        <path
          key={side}
          d="M-5 1 L-3 -2.6 L-1.6 2.4 L0.4 -2.8 L2 2.2 L3.6 -2 L5 1"
          transform={`translate(${side * 21} 9)`}
          fill="none"
          stroke={BLUSH}
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {/* 오려 붙인 종이 눈: 크기도 다르고 보는 곳도 다르다 */}
      <circle cx={-11} cy={-1} r={7.6} fill="#fff" stroke={INK} strokeWidth={2.4} />
      <circle cx={11} cy={-2} r={6.4} fill="#fff" stroke={INK} strokeWidth={2.4} />
      <circle cx={-11 + ax * 1.4} cy={-1 + ay * 1.4} r={3.5} fill={INK} />
      <circle cx={11 + bx} cy={-2 + by} r={3.1} fill={INK} />
      {beak ? (
        <PaperBeak color={family === "hen" ? "#ff9b2f" : "#ffb52e"} />
      ) : (
        <>
          <path d={SMILES[kind % SMILES.length]} fill={kind % SMILES.length === 2 ? MOUTH : "none"} stroke={CRAYON} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <PaperNose family={family} />
        </>
      )}
    </g>
  );
}

/** 색종이 부리 (테이프로 붙였다) */
function PaperBeak({ color }: { color: string }) {
  return (
    <g>
      <path d="M-9 7 L10 5.6 L1 19 Z" fill={color} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M-6.6 7 L7.6 6 L4 10.6 L-3.4 11.4 Z" fill="#fff" opacity={0.35} />
      <rect x={-5} y={1.8} width={11} height={5} rx={1} fill="#fff8d8" opacity={0.92} transform="rotate(-5)" />
    </g>
  );
}

function PaperNose({ family }: { family: NestFamily }) {
  if (family === "bear") return <ellipse cx={0} cy={6} rx={4.6} ry={3.4} fill={INK} transform="rotate(-6)" />;
  return (
    <g>
      <path d="M-4 3.6 L4.4 3 L0.4 8.4 Z" fill="#ff7f98" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      {family === "cat" ? (
        <g stroke={INK} strokeWidth={1.9} strokeLinecap="round">
          <path d="M-15 8 L-30 5 M-15 11.6 L-29 13.4 M15 7.4 L30 3.6 M15 11 L30 12.4" />
        </g>
      ) : (
        // 토끼 앞니
        <path d="M-3.4 17 H3.8 V22.4 H-3.4 Z M0.2 17 V22.4" fill="#fff" stroke={INK} strokeWidth={1.7} strokeLinejoin="round" />
      )}
    </g>
  );
}

/** 종이 귀: 머리띠에 붙여서 모자 옆으로 삐죽 나온다 */
function PaperEars({ family, at }: { family: NestFamily; at: FakeSpec["cap"] }) {
  const [x, y, k] = at;
  const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round" as const };
  if (family === "hen" || family === "penguin") return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[-1, 1].map((side) => (
        // 오른쪽은 모자 끝이 늘어져 있으니 그만큼 바깥으로
        <g key={side} transform={side > 0 ? "translate(5 -1) rotate(13)" : "scale(-1 1) rotate(-4)"}>
          {family === "bear" ? (
            <>
              <circle cx={24} cy={-12} r={10.4} fill="#b27a47" {...line} />
              <circle cx={24} cy={-11} r={5.2} fill="#ecc795" />
            </>
          ) : family === "cat" ? (
            <>
              <path d="M9 -8 L29 -29 L33 -2 Z" fill="#f8a94e" {...line} />
              <path d="M17 -9 L26.6 -20 L28.6 -6 Z" fill="#ffb3c1" />
            </>
          ) : (
            <>
              <path d="M10 -4 C4 -26 12 -46 21 -46 C30 -44 30 -22 23 -2 Z" fill="#fffaf3" {...line} />
              <path d="M15 -8 C11 -24 16 -38 20.4 -38 C25 -36 25 -20 20 -7 Z" fill="#ffb3c1" />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

/* ---------- 잠옷 모자 ---------- */

export const CAP_COLORS = ["#ff8a9d", "#62b8fb", "#ffcf4d", "#86d271", "#b996fb", "#ffa45e", "#4fcfbe", "#ff95cd", "#8fa6ff", "#dba56c", "#f27474", "#9ccf4a", "#e58be8", "#53b4c9"] as const;

/** 머리띠의 가운데가 (x, y). 끝이 옆으로 축 늘어지고 방울이 달렸다 */
export function Nightcap({ color, x, y, k = 1, r = 0 }: { color: string; x: number; y: number; k?: number; r?: number }) {
  const line = { ...stroke, strokeWidth: (LINE * 0.86) / k };
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${r})`}>
      <path d="M-23 0 C-22 -18 -9 -31 9 -30 C26 -29 37 -17 38 -5 C31 -13 23 -15 17 -13 C21 -9 23 -5 23 0 Z" fill={color} {...line} />
      <path d="M-17.6 -14 C-9 -10 4 -10 13.6 -14 L16.6 -20.6 C6 -16.6 -6 -16.8 -14 -20.6 Z" fill="#fff" opacity={0.62} />
      <path d="M2 -29.4 C10 -26.6 20 -22 25.6 -14.6 L31 -12.8 C27 -21.6 18 -28.6 9 -29.6 Z" fill="#fff" opacity={0.45} />
      <circle cx={38} cy={-2} r={6} fill="#fffaf0" {...line} />
      <rect x={-27} y={-5} width={54} height={10.4} rx={5.2} fill="#fffaf0" {...line} />
      <path d="M-20 0.4 h8 M-6 0.4 h10 M10 0.4 h9" stroke={shade(color, -0.05)} strokeWidth={2.6} strokeLinecap="round" opacity={0.65} />
    </g>
  );
}

/* ---------- 가짜 하나 ---------- */

/** 선반에 있을 때는 그냥 물건, 둥지에 들어앉으면(dressed) 가족인 척한다. cap 이 있으면 잠옷 모자까지 */
export function Fake({ kind, family, dressed, cap }: { kind: number; family: NestFamily; dressed: boolean; cap: string | null }) {
  const s = SPECS[kind % SPECS.length];
  const [x, y, k, r] = s.cap;
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {s.body}
      {dressed ? (
        <g className="nest-dress">
          <PaperEars family={family} at={s.cap} />
          <PaperFace kind={kind} family={family} at={s.face} />
          {cap ? <Nightcap color={cap} x={x} y={y} k={k} r={r} /> : null}
        </g>
      ) : null}
    </svg>
  );
}
