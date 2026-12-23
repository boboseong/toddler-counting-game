import { motion } from "framer-motion";
import { NUM_COLORS, type StairDir } from "../lib/data";
import { INK } from "./palette";

/** 한 층을 오르면 계단참이 반대편에 온다. 그림과 우체부가 같은 좌표를 쓴다. */
export function stairLayout(w: number, h: number, count: number, dir: StairDir) {
  const roof = 62;
  const foot = 32;
  const scale = Math.min(w / 400, h / (roof + 94 * count + foot), 1.85);
  const width = Math.min(580, w / scale);
  const rise = Math.min(154, (h / scale - roof - foot) / count);
  const height = roof + count * rise + foot;
  const size = Math.min(0.205 * width, rise * 0.88);
  const floors = Array.from({ length: count }, (_, i) => {
    const row = dir === "up" ? i : count - 1 - i;
    const left = row % 2 === 0;
    return {
      left,
      y: height - foot - row * rise,
      x: width * (left ? 0.327 : 0.673),
      door: width * (left ? 0.15 : 0.85),
    };
  });
  return { width, height, rise, size, scale, floors };
}

export type StairLayout = ReturnType<typeof stairLayout>;

const trim = "#905035";
const brown = "#693e30";
const outline = { stroke: brown, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Heart() {
  return (
    <path
      d="M0 9 C-4 6 -12 1 -11 -5 Q-9 -13 0 -7 Q9 -13 11 -5 C12 1 4 6 0 9Z"
      fill="#ff5264" stroke="#a63447" strokeWidth="2.2"
    />
  );
}

/** 놀이 카드, 지붕 간판, 우체부 가방, 받은 편지에 같은 하트 봉인을 쓴다. */
export function SealedLetter() {
  return (
    <g {...outline}>
      <rect x="-25" y="-17" width="50" height="34" rx="5" fill="#fff8de" />
      <path d="M-23 14 0 -3 23 14" fill="#ffe6b8" stroke="#d1915f" strokeWidth="2" />
      <path d="M-23 -14 0 4 23 -14" fill="white" />
      <Heart />
    </g>
  );
}

/** 아이가 고르는 실제 편지. 봉투 접힌 선은 숫자 뒤로 보낸다. */
export function NumberLetter({ n }: { n: number }) {
  const color = NUM_COLORS[n - 1];
  return (
    <svg viewBox="0 0 132 100" aria-hidden className="block h-full w-full overflow-visible">
      <g stroke={INK} strokeWidth="3.6" strokeLinejoin="round">
        <rect x="4" y="7" width="124" height="89" rx="16" fill="#a76140" />
        <rect x="4" y="3" width="124" height="88" rx="15" fill={color} />
        <path d="M9 86 56 44 Q66 36 76 44 L123 86 Q120 91 112 91 H20 Q11 91 9 86Z" fill="white" fillOpacity=".22" strokeOpacity=".5" />
        <path d="M6 13 Q9 3 20 3 H112 Q124 3 126 13 L76 55 Q66 63 56 55Z" fill="white" fillOpacity=".45" />
        <path d="M17 10 H115" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <rect x={n >= 10 ? 25 : 32} y="13" width={n >= 10 ? 82 : 68} height="69" rx="30" fill="#fffdf5" />
      </g>
      <text x="66" y="49" dy=".34em" textAnchor="middle" fontSize={n >= 10 ? 55 : 65} fontWeight="bold" fill={INK}>
        {n}
      </text>
      <g transform="translate(115 78) rotate(-12) scale(.88)"><Heart /></g>
    </svg>
  );
}

export function Satchel({ left }: { left: boolean }) {
  return (
    <svg viewBox="0 0 68 56" aria-hidden className={`absolute bottom-0 w-[46%] ${left ? "-left-[3%]" : "-right-[3%]"}`}>
      <g {...outline}>
        <path d="M18 28 V20 C18 0 50 0 50 20 V28" fill="none" strokeWidth="6" />
        <rect x="5" y="17" width="58" height="36" rx="8" fill="#dc6e39" />
        <path d="M5 26 V22 Q5 15 13 15 H55 Q63 15 63 22 V26 Q34 45 5 26Z" fill="#ffac46" />
        <g transform="translate(34 31) scale(.55)"><SealedLetter /></g>
      </g>
    </svg>
  );
}

/** 빛이 드는 계단참의 작은 창과 화분. 숫자를 가리지 않게 문 반대쪽에 둔다. */
function WindowBox({ flower }: { flower: boolean }) {
  return (
    <g stroke="#ba8360" strokeWidth="2.6" strokeLinejoin="round">
      <rect x="-35" y="-35" width="70" height="65" rx="14" fill="#fffbec" />
      <rect x="-29" y="-29" width="58" height="53" rx="9" fill="#a6e0ef" stroke="none" />
      <path d="M-25 -3 -5 -24 M6 14 24 -4" stroke="#def8fc" strokeWidth="6" strokeLinecap="round" />
      <path d="M0 -31 V26 M-31 -5 H31" stroke="#fff7da" strokeWidth="6" />
      <rect x="-41" y="26" width="82" height="9" rx="4.5" fill="#efb47c" />
      {flower ? (
        <g transform="translate(0 13)">
          <path d="M-23 5 Q-41 -5 -32 -10 Q-30 -15 -18 -8 Q-18 -21 -6 -18 L3 -7 Q9 -21 19 -12 Q36 -18 30 -5 L21 6Z" fill="#8acf77" stroke="#629553" />
          {[-19, 0, 18].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? -13 : -6})`} stroke="none">
              <circle r="7.8" fill={i === 1 ? "#ff9c69" : "#ff8994"} />
              <circle r="3.5" fill="#fff9a4" />
            </g>
          ))}
          <path d="M-29 0 H29 L24 16 H-24Z" fill="#f5a178" />
        </g>
      ) : null}
    </g>
  );
}

const roofs = [
  { tile: "#ff6c5e", line: "#ce4b42", light: "#ffb188" },
  { tile: "#5cb9ed", line: "#3486bb", light: "#b9efff" },
  { tile: "#ac95f9", line: "#8564c9", light: "#e3d0ff" },
];

function Roof({ width: w, round }: { width: number; round: number }) {
  const tiles = 12;
  const { tile, line, light } = roofs[round % roofs.length];
  return (
    <g {...outline}>
      <rect x={w - 93} y="6" width="34" height="42" rx="4" fill="#d9684a" />
      <rect x={w - 98} y="3" width="44" height="12" rx="5" fill="#ffaf6e" />
      <path d={`M6 56 38 18 Q42 12 55 12 H${w - 55} Q${w - 42} 12 ${w - 38} 18 L${w - 6} 56Z`} fill={tile} />
      <path d={`M44 20 H${w - 44}`} stroke={light} strokeWidth="6" />
      {Array.from({ length: tiles + 1 }, (_, i) => (
        <path key={i} d={`M${40 + (w - 80) * i / tiles} 19 L${6 + (w - 12) * i / tiles} 54`} stroke={i === 0 || i === tiles ? brown : line} />
      ))}
      <rect x="4" y="47" width={w - 8} height="18" rx="9" fill={line} />
      <path d={`M13 52 H${w - 13}`} stroke={light} strokeWidth="5" />
      <g transform={`translate(${w / 2} 38)`}>
        {[-1, 1].map((side) => (
          <path key={side} transform={`scale(${side} 1)`} d="M22 -4 Q49 -1 66 -12 Q65 1 54 5 Q53 15 40 14 Q34 21 22 15Z" fill="#fff7d4" />
        ))}
        <g transform="scale(1.26)"><SealedLetter /></g>
      </g>
    </g>
  );
}

/** 그 층에 닿는 네 계단. 지금 갈 한 층만 금빛 발판과 움직이는 화살표로 잇는다. */
function Flight({ layout, i, active }: { layout: StairLayout; i: number; active: boolean }) {
  const { floors, rise, width } = layout;
  const a = floors[i];
  const b = floors[i + 1];
  const up = b.y < a.y;
  const low = up ? a : b;
  const run = width * 0.28;
  const dx = run / 4;
  const dy = rise / 4;
  const sign = low.left ? 1 : -1;
  const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <g>
      <g transform={`translate(${width / 2 - sign * run / 2} ${low.y}) scale(${sign} 1)`}>
        {[0, 1, 2, 3].map((j) => (
          <g key={j} transform={`translate(${dx * j} ${-dy * (j + 1)})`}>
            <path d={`M0 0 H${dx} V10 L0 ${dy + 10}Z`} fill={active ? "#eb9041" : "#e4a06a"} stroke={active ? trim : "#bb7c50"} strokeWidth="2.4" />
            <rect x="-4" y="-2" width={dx + 8} height="12" rx="5" fill={active ? "#ffcf43" : "#ffc68a"} stroke={active ? trim : "#bb7c50"} strokeWidth="2.8" />
            <path d={`M2 3.5 h${dx - 4}`} stroke={active ? "#fff997" : "#ffe1ad"} strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {active ? (
        <g transform={`translate(${width / 2} ${low.y - rise / 2 - 10}) rotate(${turn})`}>
          <motion.g animate={{ x: [-7, 7, -7] }} transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}>
            <path d="M-20 -8 H0 V-18 L23 0 0 18 V8 H-20Z" stroke="#fffdf2" strokeWidth="10" strokeLinejoin="round" />
            <path d="M-20 -8 H0 V-18 L23 0 0 18 V8 H-20Z" fill="#ff7946" {...outline} />
          </motion.g>
        </g>
      ) : null}
    </g>
  );
}

export function StairHouse({ layout, active, round }: { layout: StairLayout; active: number; round: number }) {
  const { width: w, height: h, rise, floors } = layout;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      <rect x="17" y="48" width={w - 34} height={h - 65} rx="12" fill="#ffefc9" {...outline} />
      {floors.map(({ y, left }, i) => (
        <g key={i}>
          <rect x="20" y={y - rise} width={w - 40} height={rise} fill={i % 2 ? "#ffe5ba" : "#fff1d0"} />
          <path d={`M20 ${y - rise + 3} H${w - 20}`} stroke="#d78e54" strokeWidth="6" opacity=".23" />
          <g transform={`translate(${left ? w * 0.79 : w * 0.21} ${y - rise * 0.41}) scale(${Math.min(rise / 118, 1.18)})`}>
            <WindowBox flower={(i + round) % 3 !== 1} />
          </g>
        </g>
      ))}
      {[17, w - 29].map((x) => (
        <rect key={x} x={x} y="55" width="12" height={h - 78} rx="5" fill="#efa36d" stroke={trim} strokeWidth="3" />
      ))}
      <rect x="8" y={h - 32} width={w - 16} height="20" rx="8" fill="#cd8456" {...outline} />
      {floors.slice(1).map((_, i) => <Flight key={i} i={i} layout={layout} active={active === i} />)}
      {floors.map(({ left, y }, i) => (
        <g key={i} transform={`translate(${left ? 10 : w - 10} ${y}) scale(${left ? 1 : -1} 1)`}>
          <rect width={w * 0.35} height="15" rx="6" fill="#d18b55" {...outline} />
          <rect y="-3" width={w * 0.35} height="10" rx="5" fill="#ffd48d" stroke={trim} strokeWidth="2.5" />
        </g>
      ))}
      <Roof width={w} round={round} />
    </svg>
  );
}

export function FrontDoor({ open, current, left }: { open: boolean; current: boolean; left: boolean }) {
  const arch = "M6 108 V43 A39 39 0 0 1 84 43 V108Z";
  return (
    <svg viewBox="0 0 90 112" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
      <path d={arch} fill={open ? "#ffca68" : "#985b3a"} {...outline} strokeWidth="10" />
      <path d={arch} fill="none" stroke="#fff8d7" strokeWidth="5" />
      <motion.g
        initial={false}
        animate={{ scaleX: open ? 0.06 : 1 }}
        style={{ originX: left ? 0 : 1 }}
        transition={{ duration: 0.27, ease: "easeOut" }}
      >
        <path d={arch} fill={current ? "#42c6bd" : "#8ccdc5"} {...outline} />
        <path d="M14 99 V44 A31 31 0 0 1 76 44 V99" fill="none" stroke="#c6f5dc" strokeWidth="4" />
        <rect x="26" y="28" width="38" height="12" rx="6" fill="#ffcf68" {...outline} strokeWidth="2.8" />
        <path d="M32 34 H58" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <circle cx={left ? 72 : 18} cy="56" r="5" fill="#ffe071" {...outline} strokeWidth="2.6" />
      </motion.g>
    </svg>
  );
}

export function ReceivedLetter() {
  return (
    <svg viewBox="-28 -20 56 40" className="absolute -right-[1%] bottom-[6%] w-[52%] rotate-12" aria-hidden>
      <SealedLetter />
    </svg>
  );
}
