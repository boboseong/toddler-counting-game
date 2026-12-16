import { useMemo, useState } from "react";
import { GAME_IDS, GAME_NAMES, isFollowGame, type GameId } from "../lib/data";
import { FEEDBACK_KINDS, type FeedbackKind, type FeedbackSnapshot } from "../lib/feedbackModel";
import { CELL, parsePulse, type PulseDay } from "../lib/pulseModel";
import { pct } from "./aggregate";
import type { FeedbackDoc } from "./types";
import { ConfirmButton, fmt } from "./ui";

const KIND = new Map(FEEDBACK_KINDS.map((k) => [k.id, k]));
const UA: Record<string, string> = { phone: "폰", tablet: "태블릿", pc: "컴퓨터", ios: "아이폰·아이패드", android: "안드로이드", etc: "그 밖에" };

function when(t: number): string {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function gameName(g: string): string {
  return (GAME_IDS as string[]).includes(g) ? GAME_NAMES[g as GameId] : "";
}

function readSnapshot(s: string): { L: Partial<Record<GameId, number>>; days: [string, PulseDay][] } | null {
  if (!s) return null;
  try {
    const raw = JSON.parse(s) as FeedbackSnapshot;
    const days: [string, PulseDay][] = [];
    for (const [day, p] of Object.entries(raw.days ?? {})) {
      const clean = parsePulse(JSON.stringify(p));
      if (clean) days.push([day, clean]);
    }
    days.sort((a, b) => (a[0] < b[0] ? 1 : -1));
    return { L: raw.L ?? {}, days };
  } catch {
    return null;
  }
}

function Snapshot({ item }: { item: FeedbackDoc }) {
  const snap = useMemo(() => readSnapshot(item.s), [item.s]);
  if (!snap) return <div className="muted small">함께 보낸 요약을 읽지 못했어요.</div>;
  const game = (GAME_IDS as string[]).includes(item.g) ? (item.g as GameId) : null;
  const levels = GAME_IDS.filter((g) => !isFollowGame(g) && snap.L[g] !== undefined);
  return (
    <div style={{ marginTop: 8 }}>
      <div className="small muted" style={{ marginBottom: 4 }}>
        보낼 때의 단계
      </div>
      <div className="chips">
        {levels.map((g) => (
          <span className="chip" key={g} style={g === game ? { borderColor: "var(--blue)" } : undefined}>
            {GAME_NAMES[g]} <b>{snap.L[g]}</b>
          </span>
        ))}
      </div>
      {snap.days.length > 0 ? (
        <div className="scroll" style={{ marginTop: 8 }}>
          <table className="plain" style={{ maxWidth: 640 }}>
            <thead>
              <tr>
                <th>날짜</th>
                <th>논 시간</th>
                <th>끝낸 판</th>
                {game ? <th className="left">{GAME_NAMES[game]} (단계: 한 번에 맞힘 / 보통 판)</th> : null}
              </tr>
            </thead>
            <tbody>
              {snap.days.map(([day, p]) => {
                let rounds = 0;
                for (const lv of Object.values(p.g)) for (const c of Object.values(lv ?? {})) rounds += c[CELL.n];
                const mine = game ? Object.entries(p.g[game] ?? {}).sort((a, b) => Number(a[0]) - Number(b[0])) : [];
                return (
                  <tr key={day}>
                    <td>{day}</td>
                    <td>{(p.ms / 60000).toFixed(1)}분</td>
                    <td>{fmt(rounds)}</td>
                    {game ? (
                      <td className="left">
                        {mine.length === 0
                          ? "-"
                          : mine
                              .map(([lv, c]) => `${lv}단계: ${c[CELL.kc]}/${c[CELL.k]}${c[CELL.k] > 0 ? ` (${pct(c[CELL.kc], c[CELL.k])}%)` : ""}`)
                              .join("  ·  ")}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

function Item({
  item,
  onMark,
  onRemove,
}: {
  item: FeedbackDoc;
  onMark: (id: string, patch: { r?: boolean; n?: string }) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [memo, setMemo] = useState(item.n ?? "");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kind = KIND.get(item.k);
  const [dev, os] = item.ua.split("/");
  const run = (job: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    job()
      .catch(() => setError("저장하지 못했어요. 다시 해 주세요."))
      .finally(() => setBusy(false));
  };
  const mailto = `mailto:${item.e}?subject=${encodeURIComponent("숫자 놀이터에 보내 주신 의견에 답장드려요")}&body=${encodeURIComponent(`\n\n----\n보내 주신 의견 (${item.d})\n${item.m}`)}`;
  return (
    <div className={`fb ${item.r ? "" : "unread"}`}>
      <div className="head">
        <b>
          {kind?.emoji} {kind?.label ?? item.k}
        </b>
        {gameName(item.g) ? <span className="badge">{gameName(item.g)}</span> : null}
        <span className="muted num">{when(item.t)}</span>
        <span className="muted">
          {item.v} · {UA[dev] ?? dev}
          {os ? ` · ${UA[os] ?? os}` : ""}
        </span>
      </div>
      <div className="body">{item.m}</div>
      <div className="acts">
        <button className="btn" disabled={busy} onClick={() => run(() => onMark(item.id, { r: !item.r }))}>
          {item.r ? "읽지 않음으로" : "읽음으로"}
        </button>
        {item.e ? (
          <a className="btn" href={mailto} style={{ textDecoration: "none" }}>
            답장 쓰기 ({item.e})
          </a>
        ) : (
          <span className="muted">답장 받을 이메일 없음</span>
        )}
        {item.s ? (
          <button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "함께 보낸 요약 접기" : "함께 보낸 요약 보기"}
          </button>
        ) : null}
        <ConfirmButton label="지우기" confirm="정말 지우기 (되돌릴 수 없어요)" disabled={busy} onConfirm={() => run(() => onRemove(item.id))} />
      </div>
      <div className="acts" style={{ marginTop: 6 }}>
        <input
          className="memo"
          type="text"
          value={memo}
          maxLength={500}
          placeholder="메모 (나만 봐요)"
          aria-label="메모"
          onChange={(e) => setMemo(e.target.value)}
        />
        <button className="btn" disabled={busy || memo === (item.n ?? "")} onClick={() => run(() => onMark(item.id, { n: memo }))}>
          메모 저장
        </button>
      </div>
      {error ? <div className="err">{error}</div> : null}
      {open ? <Snapshot item={item} /> : null}
    </div>
  );
}

export function InboxView({
  items,
  onMark,
  onRemove,
}: {
  items: FeedbackDoc[];
  onMark: (id: string, patch: { r?: boolean; n?: string }) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [kind, setKind] = useState<FeedbackKind | "">("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const shown = items.filter((i) => (kind === "" || i.k === kind) && (!unreadOnly || !i.r));
  const counts = new Map<string, number>();
  for (const i of items) counts.set(i.k, (counts.get(i.k) ?? 0) + 1);
  return (
    <div className="card">
      <h2>의견함</h2>
      <p className="sub">
        부모님이 [의견 보내기]로 보낸 글이에요. 새 것이 위에 있어요. 답장 받을 이메일을 적은 의견은 [답장 쓰기]로 메일 앱이 열려요.
      </p>
      <div className="filters">
        <div className="seg" role="group" aria-label="종류">
          <button aria-pressed={kind === ""} onClick={() => setKind("")}>
            전체 {items.length}
          </button>
          {FEEDBACK_KINDS.map((k) => (
            <button key={k.id} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
              {k.emoji} {counts.get(k.id) ?? 0}
            </button>
          ))}
        </div>
        <label className="rowgap small">
          <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> 읽지 않은 것만
        </label>
      </div>
      {shown.length === 0 ? (
        <div className="muted">{items.length === 0 ? "아직 받은 의견이 없어요." : "여기에 맞는 의견이 없어요."}</div>
      ) : (
        shown.map((i) => <Item key={i.id} item={i} onMark={onMark} onRemove={onRemove} />)
      )}
    </div>
  );
}
