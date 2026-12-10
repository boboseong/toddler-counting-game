import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";
import { starPath } from "./items";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";
import type { AdventureMapId } from "../lib/data";

/*
 * 모험 떠나기의 알과 둥지.
 * 알은 지도마다 무늬가 다르다: 풀밭은 점박이, 바다는 조개 무늬, 우주는 반짝이는 별.
 * 정류장을 끝낼 때마다 금이 하나씩 늘고(cracks), 둘째부터는 금 사이로 눈이 빼꼼 보인다(peek).
 * 깨진 뒤에는 위 · 아래 껍데기(EggShell)로 나눠 그린다: 아래 껍데기 안에 아기 친구가 앉고, 위 껍데기는 날아간다.
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

const EGG = "M50 8 C 26 8 16 44 16 62 C 16 84 32 94 50 94 C 68 94 84 84 84 62 C 84 44 74 8 50 8 Z";
/** 알이 둘로 갈라지는 톱니 금 (왼쪽에서 오른쪽으로) */
const BELT = "M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59";
const SHELL_TOP = `${BELT} C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z`;
const SHELL_BOTTOM = `${BELT} L84 62 C 84 84 68 94 50 94 C 32 94 16 84 16 61 Z`;

interface EggLook {
  base: string;
  /** 아래쪽 그림자 빛깔 */
  shade: string;
  /** 금 사이로 새어 나오는 빛 */
  glow: string;
}

const LOOKS: Record<AdventureMapId, EggLook> = {
  meadow: { base: "#fff6e6", shade: "#f3dfbd", glow: "#fff3a6" },
  sea: { base: "#c9f0fb", shade: "#8fd6ee", glow: "#fffbd0" },
  space: { base: "#7c6ae6", shade: "#4b3bb0", glow: "#ffe98a" },
};

/** 알 무늬 (알 모양으로 잘라서 쓴다) */
function Pattern({ map }: { map: AdventureMapId }) {
  if (map === "sea") {
    // 조개 무늬: 물결처럼 겹친 부채꼴 줄 + 작은 물방울
    const row = (y: number, shift: number) =>
      Array.from({ length: 6 }, (_, i) => {
        const x = 8 + shift + i * 16;
        return `M${x} ${y} q8 -11 16 0`;
      }).join(" ");
    return (
      <g>
        <path d="M0 68 H100 V100 H0 Z" fill="#8fd6ee" opacity="0.55" />
        <g fill="none" stroke="#3fb4d8" strokeWidth={3} strokeLinecap="round">
          <path d={row(38, 0)} />
          <path d={row(52, 8)} />
          <path d={row(66, 0)} />
          <path d={row(80, 8)} />
        </g>
        <g fill="#fff">
          <circle cx="44" cy="22" r="3" />
          <circle cx="60" cy="27" r="2" />
          <circle cx="36" cy="30" r="1.6" />
        </g>
      </g>
    );
  }
  if (map === "space") {
    // 별 알: 금빛 별과 작은 반짝이
    return (
      <g>
        <path d="M0 62 H100 V100 H0 Z" fill="#4b3bb0" opacity="0.6" />
        <g fill="#ffd23f" stroke="#e8a51c" strokeWidth={1.4} strokeLinejoin="round">
          <path d={starPath(40, 34, 9, 4.2)} />
          <path d={starPath(66, 50, 7, 3.3)} />
          <path d={starPath(34, 66, 6.5, 3)} />
          <path d={starPath(60, 78, 8, 3.7)} />
        </g>
        <g fill="#fff">
          <circle cx="58" cy="24" r="2" className="twinkle" />
          <circle cx="26" cy="50" r="1.8" />
          <circle cx="74" cy="66" r="2" className="twinkle" />
          <circle cx="46" cy="52" r="1.5" />
          <circle cx="48" cy="86" r="1.6" />
        </g>
      </g>
    );
  }
  // 점박이 알: 알록달록한 점
  return (
    <g>
      <path d="M0 70 H100 V100 H0 Z" fill="#f3dfbd" opacity="0.7" />
      <circle cx="36" cy="34" r="7" fill="#8fd16a" />
      <circle cx="62" cy="28" r="5" fill="#ff9ecf" />
      <circle cx="70" cy="52" r="8" fill="#ffd23f" />
      <circle cx="30" cy="60" r="6" fill="#ff9ecf" />
      <circle cx="50" cy="76" r="7.5" fill="#8fd16a" />
      <circle cx="74" cy="76" r="4.5" fill="#7cc8ff" />
      <circle cx="48" cy="48" r="4" fill="#7cc8ff" />
      <circle cx="26" cy="80" r="4" fill="#ffd23f" />
    </g>
  );
}

/** 금 (앞에서부터 하나씩 는다) */
const CRACKS = [
  "M63 26 L58 34 L66 39 L61 47",
  "M20 58 L29 53 L35 61 L44 55",
  "M66 55 L74 60 L70 68 L79 72",
  "M31 27 L38 33 L32 40 L40 46",
  BELT,
  "M48 12 L52 21 L46 28 M34 76 L41 70 L46 79 L54 73 L58 82",
];
/** 허리를 한 바퀴 도는 금(BELT)이 가면 틈으로 빛이 새어 나온다 */
const BELT_AT = CRACKS.indexOf(BELT);

/** 금 사이의 어두운 틈 (눈이 빼꼼 보이는 자리) */
const HOLE = "M36 52 L44 46 L50 51 L57 45 L65 52 L61 62 L53 58 L46 65 L39 60 Z";

/**
 * 모험의 알. cracks: 금의 수 (0~6. 정류장을 끝낼 때마다 하나씩 4까지, 5부터는 알을 두드려 생기는 금), peek: 틈으로 눈이 보인다 (금이 둘 이상일 때)
 */
export function AdventureEgg({
  map,
  cracks = 0,
  peek = false,
}: {
  map: AdventureMapId;
  cracks?: number;
  peek?: boolean;
}) {
  const id = useId();
  const look = LOOKS[map];
  const n = Math.max(0, Math.min(CRACKS.length, Math.floor(cracks)));
  const hole = n >= 2;
  const dark = map === "space";
  return (
    <Svg>
      <defs>
        <clipPath id={id}>
          <path d={EGG} />
        </clipPath>
      </defs>
      <path d={EGG} fill={look.base} {...stroke} />
      <g clipPath={`url(#${id})`}>
        <Pattern map={map} />
        <ellipse cx="36" cy="30" rx="6" ry="11" fill="#fff" opacity={dark ? 0.25 : 0.6} transform="rotate(18 36 30)" />
      </g>
      <path d={EGG} fill="none" {...stroke} />
      {/* 금이 많이 가면 틈으로 빛이 새어 나온다 */}
      {n > BELT_AT ? <path d={BELT} fill="none" stroke={look.glow} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {hole ? (
        <g>
          <path d={HOLE} fill="#3a2a20" {...thin} />
          {peek ? (
            <motion.g
              style={{ originX: "50%", originY: "55%" }}
              animate={{ scaleY: [1, 1, 0.1, 1, 1, 1, 0.1, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.42, 0.46, 0.5, 0.8, 0.9, 0.94, 1] }}
            >
              <ellipse cx="46" cy="55" rx="3.6" ry="4.4" fill="#fff" />
              <ellipse cx="56" cy="54" rx="3.6" ry="4.4" fill="#fff" />
              <circle cx="46.6" cy="55.6" r="1.9" fill={INK} />
              <circle cx="56.6" cy="54.6" r="1.9" fill={INK} />
            </motion.g>
          ) : null}
        </g>
      ) : null}
      <g fill="none" stroke={dark ? "#2a1f6b" : INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
        {CRACKS.slice(0, n).map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </Svg>
  );
}

/** 깨진 알의 껍데기: 위쪽(top) · 아래쪽(bottom). 아래 껍데기는 안쪽이 보이게 뒤쪽 테두리도 그린다 */
export function EggShell({ map, part }: { map: AdventureMapId; part: "top" | "bottom" }) {
  const id = useId();
  const look = LOOKS[map];
  const d = part === "top" ? SHELL_TOP : SHELL_BOTTOM;
  return (
    <Svg>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={look.base} {...stroke} />
      <g clipPath={`url(#${id})`}>
        <Pattern map={map} />
      </g>
      <path d={d} fill="none" {...stroke} />
    </Svg>
  );
}

/** 아래 껍데기의 안쪽 (아기 친구 뒤에 놓는다) */
export function EggShellInside({ map }: { map: AdventureMapId }) {
  const look = LOOKS[map];
  return (
    <Svg>
      <path d="M16 61 L26 50 L34 58 L42 49 L50 57 L58 48 L66 56 L74 48 L84 59 C 80 70 20 70 16 61 Z" fill={look.shade} {...stroke} />
    </Svg>
  );
}

interface NestLook {
  rim: string;
  bowl: string;
  line: string;
}

const NESTS: Record<AdventureMapId, NestLook> = {
  // 풀밭: 지푸라기 둥지 · 바다: 모래 둥지 · 우주: 구름 둥지
  meadow: { rim: "#a8743f", bowl: "#d9a45b", line: "#b07a35" },
  sea: { rim: "#d9b877", bowl: "#f6dfae", line: "#d9b877" },
  space: { rim: "#7c6ae6", bowl: "#c4b5fd", line: "#8f7cf0" },
};

function NestMarks({ map }: { map: AdventureMapId }): ReactNode {
  const look = NESTS[map];
  if (map === "sea") {
    return (
      <g>
        <path d="M24 88 q4 -6 8 0 Z" fill="#ff9ecf" {...thin} strokeWidth={1.8} />
        <path d={starPath(72, 87, 5.5, 2.6)} fill="#ffb13b" {...thin} strokeWidth={1.8} />
        <circle cx="50" cy="92" r="1.8" fill={look.line} />
        <circle cx="40" cy="86" r="1.4" fill={look.line} />
        <circle cx="62" cy="91" r="1.4" fill={look.line} />
      </g>
    );
  }
  if (map === "space") {
    return (
      <g fill="#ffd23f" stroke="#e8a51c" strokeWidth={1.2} strokeLinejoin="round">
        <path d={starPath(28, 87, 4.5, 2.1)} />
        <path d={starPath(52, 92, 3.6, 1.7)} />
        <path d={starPath(74, 86, 4.5, 2.1)} />
      </g>
    );
  }
  return (
    <g fill="none" stroke={look.line} strokeWidth={2.2} strokeLinecap="round">
      <path d="M18 82 L32 90 M30 80 L24 92 M44 84 L58 94 M56 82 L48 95 M68 84 L82 88 M78 80 L70 93" />
    </g>
  );
}

/**
 * 둥지: 알 뒤에 놓는 뒤쪽 테두리(back)와 알 앞을 덮는 앞쪽(front).
 * 같은 칸에 back → 알(또는 아기 친구) → front 차례로 겹쳐 놓는다
 */
export function Nest({ map, part }: { map: AdventureMapId; part: "back" | "front" }) {
  const look = NESTS[map];
  if (part === "back") {
    return (
      <Svg>
        <ellipse cx="50" cy="76" rx="45" ry="15" fill={look.rim} {...stroke} />
      </Svg>
    );
  }
  return (
    <Svg>
      <path d="M5 76 C 5 93 26 99 50 99 C 74 99 95 93 95 76 C 82 86 18 86 5 76 Z" fill={look.bowl} {...stroke} />
      <NestMarks map={map} />
    </Svg>
  );
}

/** 그림 모음에 보이게: 지도마다의 알 (금이 조금 간 모습) */
export function MeadowEgg(_: ArtProps) {
  return <AdventureEgg map="meadow" cracks={1} />;
}
export function SeaEgg(_: ArtProps) {
  return <AdventureEgg map="sea" cracks={2} peek />;
}
export function SpaceEgg(_: ArtProps) {
  return <AdventureEgg map="space" />;
}
