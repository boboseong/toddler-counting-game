import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/* ---------- 떠 있는 설명 (막대 · 칸 위에 올리면 나온다) ---------- */

interface TipState {
  text: string;
  x: number;
  y: number;
  /** 설명이 달린 것 (화면에서 사라지거나 손가락이 벗어나면 설명도 지운다) */
  from: Element;
}

let tipState: TipState | null = null;
const tipListeners = new Set<() => void>();
function setTip(next: TipState | null) {
  tipState = next;
  tipListeners.forEach((l) => l());
}

/** 올리거나 초점을 주면 설명이 뜨게 하는 속성 */
export function tip(text: string) {
  return {
    onPointerEnter: (e: React.PointerEvent) => setTip({ text, x: e.clientX, y: e.clientY, from: e.currentTarget }),
    onPointerMove: (e: React.PointerEvent) => setTip({ text, x: e.clientX, y: e.clientY, from: e.currentTarget }),
    onPointerLeave: () => setTip(null),
    onFocus: (e: React.FocusEvent) => {
      const r = e.currentTarget.getBoundingClientRect();
      setTip({ text, x: r.left + r.width / 2, y: r.top, from: e.currentTarget });
    },
    onBlur: () => setTip(null),
  };
}

export function TipLayer() {
  const t = useSyncExternalStore(
    (l) => {
      tipListeners.add(l);
      return () => tipListeners.delete(l);
    },
    () => tipState,
  );
  useEffect(() => {
    const hide = () => setTip(null);
    const check = (e: Event) => {
      const from = tipState?.from;
      if (from && (!from.isConnected || !(e.target instanceof Node && from.contains(e.target)))) hide();
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("hashchange", hide);
    document.addEventListener("pointermove", check);
    document.addEventListener("click", check);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("hashchange", hide);
      document.removeEventListener("pointermove", check);
      document.removeEventListener("click", check);
    };
  }, []);
  // 설명이 달린 것이 화면에서 사라졌으면 (다른 화면으로 넘어감) 보여 주지 않는다
  if (t && !t.from.isConnected) return null;
  if (!t) return null;
  const w = typeof window !== "undefined" ? window.innerWidth : 1000;
  const left = Math.min(Math.max(8, t.x + 12), w - 272);
  const below = t.y < 90;
  return (
    <div className="tip" role="tooltip" style={{ left, top: below ? t.y + 18 : undefined, bottom: below ? undefined : window.innerHeight - t.y + 10 }}>
      {t.text}
    </div>
  );
}

/* ---------- 숫자 타일 ---------- */

export function Tile({ label, value, unit, note }: { label: string; value: ReactNode; unit?: string; note?: ReactNode }) {
  return (
    <div className="tile">
      <div className="label">{label}</div>
      <div className="value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      {note ? <div className="note">{note}</div> : null}
    </div>
  );
}

export const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

/** 날짜를 "12/16" 으로 */
export const md = (day: string) => `${Number(day.slice(5, 7))}/${Number(day.slice(8, 10))}`;

/* ---------- 가로 막대 목록 (많은 것부터) ---------- */

export interface BarItem {
  key: string;
  value: number;
  /** 값 자리에 보여 줄 글 (없으면 숫자) */
  text?: string;
  tip?: string;
}

export function BarList({ items, max }: { items: BarItem[]; max?: number }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <div className="muted small">아직 없어요.</div>;
  return (
    <div className="bars">
      {items.map((i) => (
        <div className="row" key={i.key} {...(i.tip ? tip(i.tip) : {})}>
          <span className="name">{i.key}</span>
          <span className="track">
            <span className="fill" style={{ width: `${(i.value / top) * 100}%` }} />
          </span>
          <span className="val">{i.text ?? fmt(i.value)}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- 세로 막대 그림 ---------- */

export interface ColItem {
  key: string;
  /** 아래에 적을 이름 ("" 이면 적지 않는다) */
  label: string;
  value: number;
  tip: string;
}

function niceMax(v: number): number {
  if (v <= 4) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 4, 5, 8, 10]) if (v <= m * pow) return m * pow;
  return 10 * pow;
}

export function Columns({ items, unit, tableHead }: { items: ColItem[]; unit: string; tableHead: [string, string] }) {
  const top = niceMax(Math.max(0, ...items.map((i) => i.value)));
  const ticks = [0.25, 0.5, 0.75, 1].map((f) => top * f);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="cols" role="img" aria-label={`${tableHead[1]} 그림. 아래 "표로 보기"에 같은 숫자가 있어요.`}>
        {ticks.map((t) => (
          <div className="gridline" key={t} style={{ bottom: `${(t / top) * 100}%` }}>
            <span>{Number.isInteger(t) ? t : ""}</span>
          </div>
        ))}
        <div className="plot">
          {items.map((i) => (
            <div className="slot" key={i.key} tabIndex={0} {...tip(i.tip)}>
              {i.value > 0 ? <div className="bar" style={{ height: `${Math.max(1.5, (i.value / top) * 100)}%` }} /> : null}
            </div>
          ))}
        </div>
      </div>
      <div className="colsx" aria-hidden="true">
        {items.map((i) => (
          <span key={i.key}>{i.label}</span>
        ))}
      </div>
      <details className="tableview" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary>표로 보기</summary>
        {open ? (
          <div className="scroll">
            <table className="plain" style={{ maxWidth: 320 }}>
              <thead>
                <tr>
                  <th>{tableHead[0]}</th>
                  <th>
                    {tableHead[1]} ({unit})
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.key}>
                    <td>{i.key}</td>
                    <td>{fmt(i.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </details>
    </div>
  );
}

/* ---------- 작은 꺾은선 (단계 흐름) ---------- */

export function Spark({ values, max }: { values: number[]; max: number }) {
  const w = 72;
  const h = 20;
  if (values.length === 0) return null;
  const x = (i: number) => (values.length === 1 ? w / 2 : 2 + (i / (values.length - 1)) * (w - 4));
  const y = (v: number) => h - 3 - ((v - 1) / Math.max(1, max - 1)) * (h - 6);
  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline
        points={values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
        fill="none"
        stroke="var(--blue)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r="3" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.5" />
    </svg>
  );
}

/** 두 번 눌러야 하는 단추 (지우기처럼 되돌릴 수 없는 일) */
export function ConfirmButton({ label, confirm, onConfirm, disabled }: { label: string; confirm: string; onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      className="btn danger"
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirm : label}
    </button>
  );
}
