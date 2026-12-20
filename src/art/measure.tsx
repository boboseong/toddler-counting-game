import { Face } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps, Mood } from "./types";
import type { MeasureThingId } from "../lib/data";

/*
 * 길이 재기: 누워 있는 친구(애벌레 · 뱀 · 연필 · 기차) · 블록 · 블록 상자 · 놀이 카드 그림.
 * 친구는 블록 한 칸이 가로 100 인 viewBox 에 그린다 (len 칸이면 가로 len × 100, 세로 100).
 * 재는 길이가 정확하도록 그림은 가로로 0 에서 len × 100 사이를 꽉 채우고 넘지 않는다 (더듬이 · 굴뚝처럼 위로만 삐져나온다).
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

/** 애벌레: 꼬리(왼쪽)부터 몸 마디가 이어지고 오른쪽 끝이 머리. 마디 수는 블록 수와 다르게 (마디를 세지 않게) */
function Caterpillar({ len, mood }: { len: number; mood: Mood }) {
  const W = len * 100;
  const headR = 40;
  const headX = W - headR - 2;
  const r = 30;
  const first = r + 2;
  const last = headX - headR + 4;
  const segs = Math.max(1, Math.round((last - first) / 42) + 1);
  const xs = Array.from({ length: segs }, (_, i) => (segs === 1 ? first : first + ((last - first) * i) / (segs - 1)));
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i}>
          <path d={`M${x - 8} 84 v8 M${x + 8} 84 v8`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <circle cx={x} cy={i % 2 ? 60 : 64} r={r} fill={i % 2 ? "#9be15d" : "#7bd148"} {...thin} />
          <ellipse cx={x - 8} cy={(i % 2 ? 60 : 64) - 14} rx={8} ry={5} fill="rgba(255,255,255,0.45)" />
        </g>
      ))}
      <path
        d={`M${headX - 14} 22 C ${headX - 20} 8 ${headX - 26} 2 ${headX - 32} 0 M${headX + 12} 22 C ${headX + 16} 8 ${headX + 20} 2 ${headX + 26} 0`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={headX - 32} cy={0} r={5} fill="#ff7b93" {...thin} />
      <circle cx={headX + 26} cy={0} r={5} fill="#ff7b93" {...thin} />
      <circle cx={headX} cy={56} r={headR} fill="#8fe05a" {...stroke} />
      <Face x={headX + 4} y={54} s={1.25} mood={mood} />
    </g>
  );
}

/** 뱀: 왼쪽 끝이 가는 꼬리, 오른쪽 끝이 머리. 몸은 위아래로 살짝 굽이친다 (가로 길이는 그대로) */
function Snake({ len, mood }: { len: number; mood: Mood }) {
  const W = len * 100;
  const headRx = 44;
  const headX = W - headRx - 2;
  const end = headX - 10;
  const N = Math.max(8, len * 6);
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const x = 3 + (end - 3) * t;
    const y = 64 + 8 * Math.sin(t * Math.PI * Math.max(2, len * 0.9));
    const half = 2 + 22 * Math.min(1, t * 1.6);
    return { x, y, half };
  });
  const top = pts.map((p) => `${p.x.toFixed(1)} ${(p.y - p.half).toFixed(1)}`);
  const bottom = pts.map((p) => `${p.x.toFixed(1)} ${(p.y + p.half).toFixed(1)}`).reverse();
  const body = `M${top.join(" L")} L${bottom.join(" L")} Z`;
  return (
    <g>
      <path d={body} fill="#f59e0b" {...stroke} />
      {pts
        .filter((_, i) => i > 1 && i < N && i % 2 === 0)
        .map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={Math.max(3, p.half * 0.45)} ry={Math.max(2, p.half * 0.35)} fill="#fde68a" />
        ))}
      <ellipse cx={headX} cy={54} rx={headRx} ry={32} fill="#fbbf24" {...stroke} />
      <ellipse cx={headX - 12} cy={36} rx={14} ry={6} fill="rgba(255,255,255,0.45)" />
      <Face x={headX + 6} y={52} s={1.15} mood={mood} />
    </g>
  );
}

/** 연필: 왼쪽 끝이 지우개, 오른쪽 끝이 뾰족한 심 */
function Pencil({ len, mood }: { len: number; mood: Mood }) {
  const W = len * 100;
  const coneFrom = W - 62;
  const mid = (44 + coneFrom) / 2;
  return (
    <g>
      <path d={`M14 30 H26 V82 H14 Q3 82 3 70 V42 Q3 30 14 30 Z`} fill="#fda4af" {...stroke} />
      <rect x={26} y={30} width={20} height={52} fill="#cbd5e1" {...stroke} />
      <path d="M32 32 V80 M39 32 V80" stroke="#94a3b8" strokeWidth={3} />
      <rect x={46} y={30} width={coneFrom - 46} height={52} fill="#facc15" {...stroke} />
      <rect x={50} y={36} width={coneFrom - 54} height={8} rx={4} fill="rgba(255,255,255,0.5)" />
      <path d={`M48 64 H${coneFrom - 2}`} stroke="#eab308" strokeWidth={4} />
      <path d={`M${coneFrom} 30 L${W - 2} 56 L${coneFrom} 82 Z`} fill="#f5d0a0" {...stroke} />
      <path d={`M${W - 24} 50 L${W - 2} 56 L${W - 24} 62 Z`} fill="#475569" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <Face x={mid} y={53} s={1} mood={mood} />
    </g>
  );
}

/** 기차: 오른쪽 끝이 기관차, 왼쪽으로 칸이 이어진다 (칸 폭은 블록과 다르게) */
function Train({ len, mood }: { len: number; mood: Mood }) {
  const W = len * 100;
  const engineFrom = W - 132;
  const room = Math.max(40, engineFrom - 6);
  const cars = Math.max(1, Math.round(room / 108));
  const gap = 8;
  const cw = (room - (cars - 1) * gap) / cars;
  const carColors = ["#60a5fa", "#f472b6", "#34d399", "#a78bfa"];
  const wheel = (x: number, k: string | number) => (
    <g key={k}>
      <circle cx={x} cy={86} r={11} fill="#475569" {...thin} />
      <circle cx={x} cy={86} r={4} fill="#cbd5e1" />
    </g>
  );
  return (
    <g>
      {Array.from({ length: cars }, (_, i) => {
        const x = 3 + i * (cw + gap);
        return (
          <g key={i}>
            <path d={`M${x + cw} 70 H${x + cw + gap + 2}`} stroke={INK} strokeWidth={5} />
            <rect x={x} y={38} width={cw} height={42} rx={8} fill={carColors[i % carColors.length]} {...stroke} />
            <rect x={x + 8} y={46} width={Math.max(8, cw - 16)} height={14} rx={5} fill="#e0f2fe" {...thin} />
            {wheel(x + 16, "a")}
            {wheel(x + cw - 16, "b")}
          </g>
        );
      })}
      <rect x={engineFrom} y={18} width={50} height={64} rx={6} fill="#ef4444" {...stroke} />
      <rect x={engineFrom + 9} y={28} width={32} height={22} rx={4} fill="#e0f2fe" {...thin} />
      <rect x={engineFrom + 44} y={42} width={W - 12 - (engineFrom + 44)} height={40} rx={10} fill="#f87171" {...stroke} />
      <rect x={W - 46} y={20} width={16} height={24} rx={3} fill="#475569" {...stroke} />
      <path d={`M${W - 14} 54 L${W - 2} 84 H${W - 18} Z`} fill="#fbbf24" {...stroke} />
      {wheel(engineFrom + 20, "e1")}
      {wheel(engineFrom + 62, "e2")}
      {wheel(W - 30, "e3")}
      <Face x={W - 44} y={62} s={0.9} mood={mood} />
    </g>
  );
}

/** 누워 있는 친구 한 마리 (가로 len 칸). 칸 수와 가로세로 비율이 같은 상자에 넣는다 */
export function MeasureThingArt({ id, len, mood = "idle" }: { id: MeasureThingId; len: number; mood?: Mood }) {
  const W = len * 100;
  return (
    <svg viewBox={`0 0 ${W} 100`} className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {id === "caterpillar" ? (
        <Caterpillar len={len} mood={mood} />
      ) : id === "snake" ? (
        <Snake len={len} mood={mood} />
      ) : id === "pencil" ? (
        <Pencil len={len} mood={mood} />
      ) : (
        <Train len={len} mood={mood} />
      )}
    </svg>
  );
}

/** 블록 한 칸 (위에 동그란 돌기 둘) */
export function MeasureBlockArt({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      <rect x={24} y={4} width={18} height={14} rx={5} fill={color} {...thin} />
      <rect x={58} y={4} width={18} height={14} rx={5} fill={color} {...thin} />
      <rect x={3} y={14} width={94} height={82} rx={14} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M8 74 H92 V82 Q92 91 82 91 H18 Q8 91 8 82 Z" fill="rgba(0,0,0,0.12)" />
      <rect x={14} y={22} width={72} height={11} rx={5.5} fill="rgba(255,255,255,0.5)" />
    </svg>
  );
}

/** 블록 상자: 나무 상자에 블록이 담겨 있다 (누르면 하나씩 나간다) */
export function BlockBoxArt({ color, empty = false }: { color: string; empty?: boolean }) {
  return (
    <svg viewBox="0 0 120 100" className="block h-full w-full overflow-visible" aria-hidden focusable="false">
      {empty ? null : (
        <g>
          <rect x={22} y={12} width={30} height={30} rx={6} fill={color} {...thin} transform="rotate(-12 37 27)" />
          <rect x={48} y={6} width={30} height={30} rx={6} fill={color} {...thin} transform="rotate(8 63 21)" />
          <rect x={72} y={14} width={30} height={30} rx={6} fill={color} {...thin} transform="rotate(-4 87 29)" />
        </g>
      )}
      <path d="M8 36 H112 L104 94 H16 Z" fill="#d6a46a" {...stroke} />
      <path d="M12 56 H108 M14 74 H106" stroke="#b07a3f" strokeWidth={4} />
      <path d="M8 36 H112" stroke={INK} strokeWidth={LINE * 1.4} strokeLinecap="round" />
    </svg>
  );
}

/** 놀이 카드 그림: 블록 줄 위에 누운 애벌레 */
export function MeasureIcon({ mood }: ArtProps) {
  const colors = ["#f87171", "#fbbf24", "#60a5fa"];
  return (
    <Svg>
      <g transform="translate(4 18) scale(0.3)">
        <Caterpillar len={3} mood={mood ?? "happy"} />
      </g>
      {colors.map((c, i) => (
        <g key={i} transform={`translate(${5 + i * 30} 52) scale(0.3)`}>
          <rect x={24} y={4} width={18} height={14} rx={5} fill={c} {...thin} />
          <rect x={58} y={4} width={18} height={14} rx={5} fill={c} {...thin} />
          <rect x={3} y={14} width={94} height={82} rx={14} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
      <path d="M5 92 H95" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <path d="M5 86 V98 M35 88 V96 M65 88 V96 M95 86 V98" stroke={INK} strokeWidth={LINE * 0.8} strokeLinecap="round" />
    </Svg>
  );
}
