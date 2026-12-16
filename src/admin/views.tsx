import { useMemo, useState } from "react";
import { GAME_IDS, GAME_NAMES, LEVELS_VERSION, MAX_LEVELS, isFollowGame, type GameId } from "../lib/data";
import { CELL } from "../lib/pulseModel";
import { shiftDay } from "../lib/stats";
import {
  EASY_ABOVE,
  HARD_BELOW,
  MIN_ROUNDS,
  devices,
  difficulty,
  eventCounts,
  exportSummary,
  gameUse,
  kindLabel,
  modeUse,
  overview,
  pct,
  playTimeBins,
  retention,
  roundsOf,
  type DeviceRow,
  type Filters,
  type GameDifficulty,
  type LevelCell,
} from "./aggregate";
import type { PulseDoc } from "./types";
import { BarList, Columns, Spark, Tile, fmt, md, tip } from "./ui";

/* ---------- 한눈에 ---------- */

const VERDICT_TEXT = { hard: "▲ 어려움", easy: "▽ 쉬움", ok: "알맞음", few: "판 수 부족" } as const;

function dayLabels(days: string[]): string[] {
  const step = days.length <= 10 ? 1 : days.length <= 35 ? 7 : days.length <= 100 ? 14 : 60;
  return days.map((d, i) => ((days.length - 1 - i) % step === 0 ? md(d) : ""));
}

export function OverviewView({
  docs,
  filters,
  unread,
  onOpenCell,
  onOpenInbox,
}: {
  docs: PulseDoc[];
  filters: Filters;
  unread: number;
  onOpenCell: (game: GameId, level: number) => void;
  onOpenInbox: () => void;
}) {
  const o = useMemo(() => overview(docs, filters), [docs, filters]);
  const table = useMemo(() => difficulty(docs), [docs]);
  const flagged = useMemo(() => {
    const cells = table.flatMap((g) => g.cells.filter((c): c is LevelCell => c !== null));
    return {
      hard: cells.filter((c) => c.verdict === "hard").sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0)).slice(0, 5),
      easy: cells.filter((c) => c.verdict === "easy").sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0)).slice(0, 5),
    };
  }, [table]);
  const labels = dayLabels(o.series.map((p) => p.day));

  if (docs.length === 0) return <Empty />;
  return (
    <>
      <div className="tiles">
        <Tile label="논 기기" value={fmt(o.devices)} unit="대" note="이 기간에 한 번이라도 논 기기" />
        <Tile label="끝낸 판" value={fmt(o.rounds)} unit="판" note={`모두 ${fmt(o.hours)}시간`} />
        <Tile label="하루 놀이 시간" value={o.medianMinutes.toFixed(1)} unit="분" note="기기 하나가 논 날의 가운데 값" />
        <Tile label="논 날 수" value={o.medianDays % 1 ? o.medianDays.toFixed(1) : o.medianDays} unit="일" note="기기 하나의 가운데 값" />
        <Tile
          label="읽지 않은 의견"
          value={fmt(unread)}
          unit="건"
          note={
            <button className="btn link" onClick={onOpenInbox}>
              의견함 열기
            </button>
          }
        />
      </div>

      <div className="card">
        <h2>날마다 논 기기</h2>
        <p className="sub">그날 한 판이라도 한 기기의 수예요. 한 가족이 폰 두 대를 쓰면 두 대로 세요.</p>
        <Columns
          unit="대"
          tableHead={["날짜", "논 기기"]}
          items={o.series.map((p, i) => ({
            key: p.day,
            label: labels[i],
            value: p.devices,
            tip: `${p.day}\n논 기기 ${p.devices}대\n끝낸 판 ${fmt(p.rounds)}판 · ${fmt(p.minutes)}분`,
          }))}
        />
      </div>

      <div className="grid2">
        <div className="card">
          <h2>눈에 띄는 단계</h2>
          <p className="sub">
            한 번에 맞힌 비율이 {HARD_BELOW}% 아래이거나 내려간 일이 올라간 일의 두 배를 넘으면 어려움, {EASY_ABOVE}%를 넘고 빨리
            끝나면 쉬움으로 표시해요. {MIN_ROUNDS}판이 안 되는 단계는 빼요.
          </p>
          <h3>어려운 단계</h3>
          <FlagList cells={flagged.hard} onOpen={onOpenCell} empty="어렵다고 표시된 단계가 없어요." />
          <h3>쉬운 단계</h3>
          <FlagList cells={flagged.easy} onOpen={onOpenCell} empty="쉽다고 표시된 단계가 없어요." />
        </div>
        <div className="card">
          <h2>기기와 버전</h2>
          <p className="sub">기기마다 마지막으로 보낸 요약을 기준으로 세요.</p>
          <h3>앱 버전</h3>
          <BarList items={o.versions.map((v) => ({ ...v, text: `${v.value}대` }))} />
          <h3>기기 종류</h3>
          <BarList items={o.kinds.map((v) => ({ ...v, text: `${v.value}대` }))} />
          <h3>쓰는 방법</h3>
          <div className="kv">
            <span>
              홈 화면에 설치 <b>{o.installed}대</b> ({pct(o.installed, o.devices) ?? 0}%)
            </span>
            <span>
              부모님 로그인 <b>{o.signedIn}대</b> ({pct(o.signedIn, o.devices) ?? 0}%)
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

function FlagList({ cells, onOpen, empty }: { cells: LevelCell[]; onOpen: (g: GameId, l: number) => void; empty: string }) {
  if (cells.length === 0) return <div className="muted small">{empty}</div>;
  return (
    <ul className="clean">
      {cells.map((c) => (
        <li key={`${c.game}:${c.level}`}>
          <button className="btn link" onClick={() => onOpen(c.game, c.level)}>
            {GAME_NAMES[c.game]} {c.level}단계
          </button>
          <span className="num small">
            <b>{c.rate}%</b> <span className="muted">· {fmt(c.cell[CELL.k])}판 · 올라감 {c.ups} · 내려감 {c.downs + c.reviewDowns}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Empty() {
  return (
    <div className="card">
      <h2>아직 받은 요약이 없어요</h2>
      <p className="sub" style={{ marginBottom: 0 }}>
        이 기간에 올라온 하루 요약이 없어요. 기간을 넓히거나, 새 버전이 배포된 뒤에 다시 열어 주세요.
      </p>
    </div>
  );
}

/* ---------- 난이도 표 ---------- */

function bucket(rate: number): string {
  if (rate < 40) return "dv-n3";
  if (rate < 55) return "dv-n2";
  if (rate < 68) return "dv-n1";
  if (rate < 82) return "dv-0";
  if (rate < 90) return "dv-p1";
  if (rate < 96) return "dv-p2";
  return "dv-p3";
}

const LEGEND: [string, string][] = [
  ["dv-n3", "~39"],
  ["dv-n2", "40~"],
  ["dv-n1", "55~"],
  ["dv-0", "68~"],
  ["dv-p1", "82~"],
  ["dv-p2", "90~"],
  ["dv-p3", "96~"],
];

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DifficultyView({
  docs,
  filters,
  selected,
  onSelect,
}: {
  docs: PulseDoc[];
  filters: Filters;
  selected: { game: GameId; level: number } | null;
  onSelect: (sel: { game: GameId; level: number } | null) => void;
}) {
  const table = useMemo(() => difficulty(docs), [docs]);
  const other = useMemo(() => docs.filter((d) => d.p.lvv !== LEVELS_VERSION).length, [docs]);
  const maxLevel = Math.max(...table.map((g) => g.maxLevel));
  const [copied, setCopied] = useState(false);
  const game = selected ? table.find((g) => g.game === selected.game) : undefined;
  const cell = selected && game ? game.cells[selected.level - 1] : null;

  if (docs.length === 0) return <Empty />;
  const summary = () => JSON.stringify(exportSummary(docs, filters), null, 1);
  return (
    <>
      <div className="card">
        <div className="rowgap" style={{ justifyContent: "space-between" }}>
          <h2>놀이 · 단계별로 한 번에 맞힌 비율</h2>
          <div className="rowgap">
            <button className="btn" onClick={() => download(`sutja-nori-summary-${filters.to}.json`, summary())}>
              요약 내려받기
            </button>
            <button
              className="btn"
              onClick={() => {
                void navigator.clipboard?.writeText(summary()).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                });
              }}
            >
              {copied ? "복사했어요" : "요약 복사"}
            </button>
          </div>
        </div>
        <p className="sub">
          아이가 저장된 단계에서 한 보통 판 가운데 힌트 없이 한 번에 맞힌 판의 비율이에요 (복습 · 같이 하기 · 모험 사이 놀이는 빼요).
          칸을 누르면 아래에 자세히 나와요. 요약 파일을 Claude에게 주면 단계 표를 어떻게 고칠지 제안받을 수 있어요.
        </p>
        <div className="legend">
          <span className="scale" aria-label="색의 뜻">
            <span>어려움</span>
            {LEGEND.map(([cls, label]) => (
              <span key={cls} className={`sw ${cls}`}>
                {label}
              </span>
            ))}
            <span>쉬움 (%)</span>
          </span>
          <span className="flagtext">▲ 어려움 표시</span>
          <span className="flagtext">▽ 쉬움 표시</span>
          <span>테두리만 있는 칸은 {MIN_ROUNDS}판이 안 돼서 판단하지 않아요</span>
        </div>
        <div className="scroll">
          <table className="heat">
            <thead>
              <tr>
                <th className="game">놀이</th>
                {Array.from({ length: maxLevel }, (_, i) => (
                  <th key={i} scope="col">
                    {i + 1}단계
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((g) => (
                <tr key={g.game}>
                  <th className="game" scope="row">
                    {g.name}
                  </th>
                  {Array.from({ length: maxLevel }, (_, i) => {
                    const level = i + 1;
                    if (level > g.maxLevel) return <td key={i} />;
                    const c = g.cells[i];
                    if (!c)
                      return (
                        <td key={i}>
                          <span className="hcell none" aria-label={`${g.name} ${level}단계: 기록 없음`}>
                            <span className="r">·</span>
                          </span>
                        </td>
                      );
                    const on = selected?.game === g.game && selected.level === level;
                    const few = c.verdict === "few";
                    const k = c.cell[CELL.k];
                    return (
                      <td key={i}>
                        <button
                          className={`hcell ${few ? "few" : bucket(c.rate ?? 0)} ${on ? "on" : ""}`}
                          aria-pressed={on}
                          aria-label={`${g.name} ${level}단계: 한 번에 맞힌 비율 ${c.rate ?? "없음"}%, 보통 판 ${k}판, ${VERDICT_TEXT[c.verdict]}`}
                          onClick={() => onSelect(on ? null : { game: g.game, level })}
                          {...tip(
                            `${g.name} ${level}단계 · ${VERDICT_TEXT[c.verdict]}\n한 번에 맞힘 ${c.rate ?? "-"}% (보통 판 ${fmt(k)}판)\n기기 ${c.devices}대 · 올라감 ${c.ups} · 내려감 ${c.downs + c.reviewDowns}`,
                          )}
                        >
                          {c.verdict === "hard" ? <span className="flag">▲</span> : c.verdict === "easy" ? <span className="flag">▽</span> : null}
                          <span className="r">{c.rate === null ? "-" : `${c.rate}%`}</span>
                          <span className="n">{fmt(k)}판</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {other > 0 ? (
          <p className="muted small" style={{ margin: "8px 0 0" }}>
            예전 단계 표로 논 요약 {fmt(other)}장은 단계 번호의 뜻이 달라서 이 표에서 뺐어요.
          </p>
        ) : null}
      </div>
      {game && cell ? <CellDetail game={game} cell={cell} /> : null}
    </>
  );
}

function CellDetail({ game, cell }: { game: GameDifficulty; cell: LevelCell }) {
  const c = cell.cell;
  const started = c[CELL.n] + c[CELL.x];
  const outcomes = [
    { key: "한 번에 맞힘", value: c[CELL.c] },
    { key: "힌트를 받고 맞힘", value: c[CELL.h] },
    { key: "여러 번 틀림", value: c[CELL.s] },
    { key: "같이 하기", value: c[CELL.g] },
    { key: "도중에 나감", value: c[CELL.x] },
  ].map((o) => ({ ...o, text: `${fmt(o.value)}판 · ${pct(o.value, started) ?? 0}%` }));
  const reason =
    cell.verdict === "hard"
      ? (cell.rate ?? 100) < HARD_BELOW
        ? `한 번에 맞힌 비율이 ${HARD_BELOW}%보다 낮아요.`
        : "이 단계에서 내려간 일이 올라간 일의 두 배를 넘어요."
      : cell.verdict === "easy"
        ? `한 번에 맞힌 비율이 ${EASY_ABOVE}%를 넘고, 이 놀이의 평균보다 빨리 끝나요.`
        : cell.verdict === "few"
          ? `보통 판이 ${MIN_ROUNDS}판이 안 돼서 아직 판단하지 않아요.`
          : "어렵지도 쉽지도 않은 단계예요.";
  const maxAsked = Math.max(1, ...game.asked.map((a) => a[1]));
  return (
    <div className="card" id="cell-detail">
      <h2>
        {game.name} {cell.level}단계 <span className="badge">{VERDICT_TEXT[cell.verdict]}</span>
      </h2>
      <p className="sub">{reason}</p>
      <div className="tiles">
        <Tile label="한 번에 맞힌 비율" value={cell.rate ?? "-"} unit="%" note={`보통 판 ${fmt(c[CELL.k])}판 가운데 ${fmt(c[CELL.kc])}판`} />
        <Tile label="논 기기" value={cell.devices} unit="대" />
        <Tile
          label="한 판에 걸린 시간"
          value={cell.secPerRound === null ? "-" : Math.round(cell.secPerRound)}
          unit="초"
          note={game.secPerRound === null ? undefined : `이 놀이 평균 ${Math.round(game.secPerRound)}초`}
        />
        <Tile label="올라감 · 내려감" value={`${cell.ups} · ${cell.downs + cell.reviewDowns}`} note={`복습에서 내려감 ${cell.reviewDowns} 포함`} />
      </div>
      <div className="grid2">
        <div>
          <h3 style={{ marginTop: 0 }}>판이 어떻게 끝났나 (시작한 {fmt(started)}판)</h3>
          <BarList items={outcomes} />
          <h3>부모님이 손으로 바꾼 일</h3>
          <div className="kv">
            <span>
              올림 <b>{cell.manualUps}번</b>
            </span>
            <span>
              내림 <b>{cell.manualDowns}번</b>
            </span>
          </div>
        </div>
        <div>
          <h3 style={{ marginTop: 0 }}>앱 버전별</h3>
          <div className="scroll">
            <table className="plain">
              <thead>
                <tr>
                  <th>버전</th>
                  <th>보통 판</th>
                  <th>한 번에 맞힘</th>
                </tr>
              </thead>
              <tbody>
                {cell.byVersion.map((v) => (
                  <tr key={v.version}>
                    <td>{v.version || "?"}</td>
                    <td>{fmt(v.k)}</td>
                    <td>{v.k >= MIN_ROUNDS ? `${pct(v.kc, v.k)}%` : <span className="muted">판 수 부족</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {game.wrong.length > 0 || game.asked.length > 0 ? (
        <>
          <h3>{game.name} 전체에서 자주 틀리게 고른 수</h3>
          <p className="sub" style={{ marginBottom: 6 }}>
            하루 요약에는 수 기록이 단계별이 아니라 놀이별로 들어 있어서, 이 놀이의 모든 단계를 합친 것이에요.
          </p>
          {game.wrong.length > 0 ? (
            <div className="chips">
              {game.wrong.slice(0, 10).map(([want, picked, n]) => (
                <span className="chip" key={`${want}:${picked}`}>
                  <b>{want}</b>인데 <b>{picked}</b> <span className="muted">{n}번</span>
                </span>
              ))}
            </div>
          ) : (
            <div className="muted small">틀리게 고른 기록이 없어요.</div>
          )}
          {game.asked.length > 0 ? (
            <>
              <h3>물어본 수마다 한 번에 맞힌 비율</h3>
              <div className="chips">
                {game.asked.map(([num, asked, clean]) => (
                  <span
                    className="chip"
                    key={num}
                    style={{ opacity: asked >= 10 ? 1 : 0.6 }}
                    {...tip(`${num}: 물어본 ${asked}판 가운데 ${clean}판을 한 번에 맞힘`)}
                  >
                    <b>{num}</b> {pct(clean, asked)}% <span className="muted">{fmt(asked)}판</span>
                    <span className="inbar" style={{ width: Math.max(2, (asked / maxAsked) * 28), marginRight: 0 }} />
                  </span>
                ))}
              </div>
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/* ---------- 놀이 인기와 꾸준함 ---------- */

export function UseView({ docs, allDevices, today }: { docs: PulseDoc[]; allDevices: DeviceRow[]; today: string }) {
  const use = useMemo(() => gameUse(docs), [docs]);
  const modes = useMemo(() => modeUse(docs), [docs]);
  const bins = useMemo(() => playTimeBins(docs), [docs]);
  const ret = useMemo(() => retention(allDevices, today), [allDevices, today]);
  const ev = useMemo(() => eventCounts(docs), [docs]);
  const top = Math.max(1, ...use.map((u) => u.rounds));
  const modeTotal = modes.reduce((n, m) => n + m.value, 0);
  const days = docs.length;
  if (docs.length === 0) return <Empty />;
  const rate = (x: { came: number; of: number }) => (x.of > 0 ? Math.round((x.came / x.of) * 100) : "-");
  return (
    <>
      <div className="card">
        <h2>놀이별 인기</h2>
        <p className="sub">
          끝낸 판이 많은 순서예요. 혼자 고른 몫은 아이가 처음 화면에서 직접 고른 판, 나간 비율은 시작한 판 가운데 도중에 나간 판이에요.
        </p>
        <div className="scroll">
          <table className="plain">
            <thead>
              <tr>
                <th>놀이</th>
                <th className="left">끝낸 판</th>
                <th>몫</th>
                <th>시간</th>
                <th>논 기기</th>
                <th>혼자 고른 몫</th>
                <th>나간 비율</th>
                <th>한 판</th>
              </tr>
            </thead>
            <tbody>
              {use.map((u) => (
                <tr key={u.game}>
                  <td>{u.name}</td>
                  <td className="left">
                    <span className="inbar" style={{ width: Math.max(2, (u.rounds / top) * 140) }} />
                    {fmt(u.rounds)}
                  </td>
                  <td>{u.share}%</td>
                  <td>{u.hours.toFixed(1)}시간</td>
                  <td>{u.devices}대</td>
                  <td>{u.freeShare === null ? "-" : `${u.freeShare}%`}</td>
                  <td>{u.quitRate === null ? "-" : `${u.quitRate}%`}</td>
                  <td>{u.secPerRound === null ? "-" : `${Math.round(u.secPerRound)}초`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>다시 오는 비율</h2>
        <p className="sub">
          처음 논 날부터 충분히 지난 기기만 세요 (위의 기간과 상관없이 받은 요약 전체로 계산해요). 기록 초기화를 하면 새 기기로 세요.
        </p>
        <div className="tiles" style={{ marginBottom: 0 }}>
          <Tile label="다음 날 다시 옴" value={rate(ret.d1)} unit="%" note={`${ret.d1.of}대 가운데 ${ret.d1.came}대`} />
          <Tile label="7일 안에 다시 옴" value={rate(ret.w1)} unit="%" note={`${ret.w1.of}대 가운데 ${ret.w1.came}대`} />
          <Tile label="7일 뒤에도 옴" value={rate(ret.later)} unit="%" note={`처음 논 지 14일 넘은 ${ret.later.of}대 가운데 ${ret.later.came}대`} />
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h2>하루에 얼마나 노나</h2>
          <p className="sub">기기 하나가 하루에 논 시간으로 나눈 날 수예요 (모두 {fmt(days)}일).</p>
          <Columns
            unit="일"
            tableHead={["하루 놀이 시간", "날 수"]}
            items={bins.map((b) => ({
              key: b.key,
              label: b.key,
              value: b.value,
              tip: `${b.key}\n${fmt(b.value)}일 (${pct(b.value, days) ?? 0}%)`,
            }))}
          />
        </div>
        <div className="card">
          <h2>어떻게 노나</h2>
          <p className="sub">끝낸 판을 놀이를 고른 방식으로 나눈 것이에요.</p>
          <BarList items={modes.map((m) => ({ ...m, text: `${fmt(m.value)}판 · ${pct(m.value, modeTotal) ?? 0}%` }))} />
          <h3>있었던 일</h3>
          <div className="kv">
            <span>
              "오늘은 여기까지" <b>{fmt(ev.bye ?? 0)}번</b>
            </span>
            <span>
              부모님이 풀어 줌 <b>{fmt(ev.unlock ?? 0)}번</b>
            </span>
            <span>
              모험 완주 <b>{fmt(ev.adv ?? 0)}번</b>
            </span>
            <span>
              새 스티커 <b>{fmt((ev.sticker ?? 0) + (ev.shiny ?? 0))}장</b>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- 기기별 ---------- */

export function DevicesView({
  allDocs,
  excluded,
  onToggleExcluded,
  today,
}: {
  allDocs: PulseDoc[];
  excluded: ReadonlySet<string>;
  onToggleExcluded: (id: string) => void;
  today: string;
}) {
  const list = useMemo(() => devices(allDocs), [allDocs]);
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? list : list.slice(0, 50);
  const dev = open ? list.find((d) => d.id === open) : undefined;
  if (list.length === 0) return <Empty />;
  return (
    <>
      <div className="card">
        <h2>기기별</h2>
        <p className="sub">
          기기는 무작위 번호로만 구분하고, 별명은 그 번호로 지은 것이에요. 누구의 기기인지는 알 수 없어요. 내 시험용 기기처럼 통계에서
          빼고 싶은 기기는 [빼기]를 눌러 주세요 (이 브라우저에만 기억해요). 줄을 누르면 아래에 자세히 나와요.
        </p>
        <div className="scroll">
          <table className="plain">
            <thead>
              <tr>
                <th>별명</th>
                <th className="left">기기</th>
                <th>처음</th>
                <th>마지막</th>
                <th>논 날</th>
                <th>끝낸 판</th>
                <th>논 시간</th>
                <th>버전</th>
                <th>통계</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id} className={`clickable ${open === d.id ? "on" : ""}`} onClick={() => setOpen(open === d.id ? null : d.id)}>
                  <td>
                    <button className="btn link" style={{ textDecoration: "none", color: "inherit" }} aria-expanded={open === d.id}>
                      {d.name}
                    </button>
                  </td>
                  <td className="left">
                    {kindLabel(d.env)}
                    {d.env.pwa ? " · 설치" : ""}
                    {d.env.acct ? " · 로그인" : ""}
                  </td>
                  <td>{md(d.first)}</td>
                  <td>{md(d.last)}</td>
                  <td>{d.days}일</td>
                  <td>{fmt(d.rounds)}</td>
                  <td>{fmt(d.ms / 60000)}분</td>
                  <td>{d.version || "?"}</td>
                  <td>
                    <button
                      className="btn"
                      style={{ padding: "1px 8px" }}
                      aria-pressed={excluded.has(d.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleExcluded(d.id);
                      }}
                    >
                      {excluded.has(d.id) ? "뺐음 · 되돌리기" : "빼기"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length > shown.length ? (
          <p style={{ margin: "8px 0 0" }}>
            <button className="btn" onClick={() => setShowAll(true)}>
              {list.length}대 모두 보기
            </button>
          </p>
        ) : null}
      </div>
      {dev ? <DeviceDetail dev={dev} today={today} /> : null}
    </>
  );
}

function DeviceDetail({ dev, today }: { dev: DeviceRow; today: string }) {
  const span = 30;
  const byDay = new Map(dev.docs.map((d) => [d.day, d]));
  const days = Array.from({ length: span }, (_, i) => shiftDay(today, span - 1 - i));
  const labels = dayLabels(days);
  const games = GAME_IDS.filter((g) => !isFollowGame(g) && dev.levels[g] !== undefined);
  return (
    <div className="card">
      <h2>{dev.name}</h2>
      <p className="sub">
        {kindLabel(dev.env)} · 처음 {dev.first} · 마지막 {dev.last} · 논 날 {dev.days}일 · 끝낸 판 {fmt(dev.rounds)}판
      </p>
      <h3 style={{ marginTop: 0 }}>최근 30일의 하루 놀이 시간</h3>
      <Columns
        unit="분"
        tableHead={["날짜", "논 시간"]}
        items={days.map((day, i) => {
          const d = byDay.get(day);
          const minutes = d ? d.p.ms / 60000 : 0;
          return {
            key: day,
            label: labels[i],
            value: Math.round(minutes),
            tip: d ? `${day}\n${minutes.toFixed(1)}분 · 끝낸 판 ${roundsOf(d)}판` : `${day}\n놀지 않음`,
          };
        })}
      />
      <h3>놀이별 단계</h3>
      {games.length === 0 ? (
        <div className="muted small">단계 기록이 없어요.</div>
      ) : (
        <div className="scroll">
          <table className="plain" style={{ maxWidth: 520 }}>
            <thead>
              <tr>
                <th>놀이</th>
                <th>지금 단계</th>
                <th className="left">흐름 (논 날마다)</th>
              </tr>
            </thead>
            <tbody>
              {games.map((g) => {
                const path = dev.docs.map((d) => d.p.L?.[g]).filter((v): v is number => typeof v === "number");
                return (
                  <tr key={g}>
                    <td>{GAME_NAMES[g]}</td>
                    <td>
                      {dev.levels[g]} / {MAX_LEVELS[g]}
                    </td>
                    <td className="left">
                      <Spark values={path} max={MAX_LEVELS[g]} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
