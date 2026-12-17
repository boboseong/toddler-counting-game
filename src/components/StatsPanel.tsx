import { useMemo, useState } from "react";
import { useBack } from "../lib/backButton";
import {
  ADVENTURE_BABIES,
  ADVENTURE_MAPS,
  GAME_NAMES,
  MAX_LEVELS,
  STICKERS,
  isFollowGame,
  FOLLOW_TOPS,
  clampFollowLevel,
  levelLabel,
  type GameId,
} from "../lib/data";
import { hatchedList } from "../lib/adventure";
import { loadStats, KEEP_ROUND_DAYS, type StatsData } from "../lib/stats";
import {
  KIND_GROUPS,
  MODE_LABELS,
  NUMBER_GAMES,
  PERIODS,
  RECENT,
  agoLabel,
  eventText,
  gameDetail,
  gameStatus,
  levelEvents,
  levelSeries,
  notables,
  overview,
  playStyle,
  rangeOf,
  tableChanges,
  type GameStatus,
  type Period,
  type Range,
} from "../lib/statsReport";
import type { Progress } from "../hooks/useProgress";
import { Glyph } from "../art/Glyph";

/**
 * 부모님 기록 탭 (부모님 확인을 지나야 열린다). 숫자는 lib/statsReport.ts 가 뽑는다.
 * 점수나 또래 비교 없이, 얼마나 놀았는지 · 어디까지 왔는지 · 어디서 어려워하는지 · 어떻게 노는지를 보여 준다.
 */
export function StatsPanel({ progress, today }: { progress: Progress; today: string }) {
  // 탭을 열 때 한 번 읽는다 (열려 있는 동안 아이는 놀지 않는다)
  const data = useMemo<StatsData>(() => loadStats(), []);
  const [period, setPeriod] = useState<Period>("7");
  const [detail, setDetail] = useState<GameId | null>(null);
  // 폰의 뒤로 가기: 놀이 하나의 자세한 기록이면 목록으로
  useBack(detail !== null, () => setDetail(null));
  const range = useMemo(() => rangeOf(period, today, data.since), [period, today, data.since]);

  const empty = data.since === null && data.rounds.length === 0;
  const where = "기록은 로그인하지 않으면 기기에, 로그인하면 계정에 저장돼요.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`rounded-full border-2 px-4 py-1.5 text-base ${
              period === p.id ? "border-violet-400 bg-violet-100" : "border-slate-200 bg-white"
            }`}
          >
            {p.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-400">
          {data.since ? `${dayLabel(data.since)}부터 쌓인 기록` : ""}
          {data.devices > 1 ? ` · 기기 ${data.devices}대 합침` : ""}
        </span>
      </div>

      {empty ? (
        <div className="rounded-2xl bg-slate-50 p-6 text-center text-slate-500">
          아직 기록이 없어요. 아이가 놀면 판마다 여기에 쌓여요.
          <div className="mt-2 text-sm text-slate-400">{where}</div>
        </div>
      ) : detail ? (
        <GameDetailView data={data} range={range} game={detail} progress={progress} today={today} onBack={() => setDetail(null)} />
      ) : (
        <>
          <Glance data={data} range={range} period={period} />
          <Notables data={data} range={range} progress={progress} today={today} />
          <GameList data={data} range={range} progress={progress} today={today} onOpen={setDetail} />
          <StyleBox data={data} range={range} />
          <LevelLog data={data} range={range} />
          <Collection data={data} range={range} progress={progress} />
          <div className="text-xs text-slate-400">
            {where} 판마다의 기록은 최근 {KEEP_ROUND_DAYS}일만 두고, 그보다
            오래된 날은 날짜별 요약만 남아요. 아래 [설정]의 기록 초기화를 하면 이 기록도 지워져요.
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- 작은 도움 ---------- */

function dayLabel(day: string): string {
  const [, m, d] = day.split("-").map(Number);
  return `${m}월 ${d}일`;
}

function shortDay(day: string): string {
  const [, m, d] = day.split("-").map(Number);
  return `${m}/${d}`;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
function weekday(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return WEEKDAYS[new Date(y, m - 1, d).getDay()];
}

function minutes(ms: number): string {
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${m}분`;
  return `${Math.floor(m / 60)}시간 ${m % 60}분`;
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-slate-50 p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-lg text-slate-700">{title}</h3>
        {sub ? <span className="text-xs text-slate-400">{sub}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Tile({ name, value, note }: { name: string; value: string; note?: string }) {
  return (
    <div className="min-w-[6.5rem] flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 py-2">
      <div className="text-xs text-slate-500">{name}</div>
      <div className="text-base text-slate-800 sm:text-xl">{value}</div>
      {note ? <div className="text-xs text-slate-400">{note}</div> : null}
    </div>
  );
}

/** 날마다(또는 주마다)의 막대 */
function Bars({
  items: bars,
  unit,
  weekly,
  height = 80,
}: {
  items: { day: string; v: number }[];
  unit: (v: number) => string;
  weekly?: boolean;
  height?: number;
}) {
  const vals = bars.map((b) => b.v);
  const max = Math.max(1, ...vals);
  const w = 400;
  const gap = bars.length > 20 ? 2 : 6;
  const bw = (w - gap * (bars.length - 1)) / bars.length;
  const labelEvery = bars.length <= 8 ? 1 : bars.length <= 16 ? 2 : Math.ceil(bars.length / 6);
  return (
    <svg viewBox={`0 0 ${w} ${height + 34}`} className="w-full" role="img" aria-label="날짜별 막대 그래프">
      {bars.map((b, i) => {
        const v = vals[i];
        const h = v === 0 ? 0 : Math.max(2, (v / max) * height);
        const x = i * (bw + gap);
        return (
          <g key={b.day}>
            <rect x={x} y={14 + height - h} width={bw} height={h} rx={Math.min(3, bw / 3)} fill="#a78bfa" />
            {bars.length <= 8 && v > 0 ? (
              <text x={x + bw / 2} y={10 + height - h} textAnchor="middle" fontSize="12" fill="#64748b">
                {unit(v)}
              </text>
            ) : null}
            {i % labelEvery === 0 ? (
              <text x={x + bw / 2} y={height + 30} textAnchor="middle" fontSize="12" fill="#94a3b8">
                {bars.length <= 8 && !weekly ? weekday(b.day) : weekly ? `${shortDay(b.day)}~` : shortDay(b.day)}
              </text>
            ) : null}
          </g>
        );
      })}
      <line x1="0" x2={w} y1={14 + height + 0.5} y2={14 + height + 0.5} stroke="#cbd5e1" />
    </svg>
  );
}

/** 단계의 흐름 (작은 선). 기록이 없는 날은 비워 둔다 */
function Spark({ values, max }: { values: (number | null)[]; max: number }) {
  const w = 84;
  const h = 26;
  if (values.every((v) => v === null)) return <span className="text-xs text-slate-300">–</span>;
  const step = w / Math.max(1, values.length - 1);
  const y = (v: number) => h - 3 - ((v - 1) / Math.max(1, max - 1)) * (h - 6);
  let d = "";
  values.forEach((v, i) => {
    if (v === null) return;
    d += `${d === "" || values[i - 1] === null ? "M" : "L"}${(i * step).toFixed(1)} ${y(v).toFixed(1)}`;
  });
  const lastI = values.length - 1;
  const lastV = values[lastI];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden>
      <path d={d} fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinejoin="round" />
      {lastV !== null ? <circle cx={lastI * step} cy={y(lastV)} r="2.5" fill="#8b5cf6" /> : null}
    </svg>
  );
}

/* ---------- 한눈에 ---------- */

function Glance({ data, range, period }: { data: StatsData; range: Range; period: Period }) {
  const o = overview(data, range);
  const oneDay = period === "today";
  return (
    <Section title="한눈에" sub={oneDay ? dayLabel(range.to) : `${dayLabel(range.from)} ~ ${dayLabel(range.to)}`}>
      <div className="flex flex-wrap gap-2">
        <Tile
          name="논 시간"
          value={minutes(o.ms)}
          note={oneDay ? undefined : o.playedDays > 0 ? `논 날 ${o.playedDays}일 · 하루 평균 ${minutes(o.ms / o.playedDays)}` : "논 날 없음"}
        />
        <Tile name="끝낸 판" value={`${o.rounds}판`} />
        <Tile
          name="한 번에 맞힌 판"
          value={o.normal > 0 ? `${o.clean}/${o.normal}판` : "–"}
          note={`지금 단계로 낸 ${o.normal}판 가운데`}
        />
      </div>
      {!oneDay ? (
        <div className="mt-3">
          <div className="mb-1 text-xs text-slate-500">{o.weekly ? "주마다 논 시간" : "날짜별 논 시간"}</div>
          <Bars items={o.bars.map((b) => ({ day: b.day, v: Math.round(b.ms / 60_000) }))} unit={(v) => `${v}분`} weekly={o.weekly} />
        </div>
      ) : null}
    </Section>
  );
}

/* ---------- 눈에 띄는 것 ---------- */

function Notables({ data, range, progress, today }: { data: StatsData; range: Range; progress: Progress; today: string }) {
  const lines = notables(data, range, progress.levels, progress.levelDays, today);
  return (
    <Section title="눈에 띄는 것">
      {lines.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-base text-slate-700">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ) : (
        <div className="text-sm text-slate-500">이 기간에는 크게 달라진 것이 없어요.</div>
      )}
    </Section>
  );
}

/* ---------- 놀이별 현황 ---------- */

function GameList({
  data,
  range,
  progress,
  today,
  onOpen,
}: {
  data: StatsData;
  range: Range;
  progress: Progress;
  today: string;
  onOpen: (g: GameId) => void;
}) {
  const status = gameStatus(data, range, progress.levels, progress.levelDays, today);
  const byGame = new Map(status.map((s) => [s.game, s]));
  return (
    <Section title="놀이별 현황" sub="누르면 자세히 보여요">
      <div className="space-y-3">
        {KIND_GROUPS.map((group) => (
          <div key={group.id}>
            <div className="mb-1 text-xs text-slate-500">{group.label}</div>
            <div className="space-y-1.5">
              {group.games.map((g) => (
                <GameRow key={g} s={byGame.get(g)!} progress={progress} today={today} onOpen={() => onOpen(g)} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 text-xs text-slate-400">
        가운데 숫자는 저장된 단계로 낸 최근 {RECENT}판 가운데 한 번에 맞힌 판이에요. 보기를 고르는 놀이는 짐작으로도 맞힐
        수 있어서 판이 적으면 숫자가 흔들려요. 선은 최근 14일의 단계예요.
      </div>
    </Section>
  );
}

/** 톡톡 세기 · 거품 팡팡의 단계 설명: "자동 · 1~5" 또는 "3/10단계 · 1~5" */
function followText(g: GameId, progress: Progress): string {
  const l = clampFollowLevel(progress.followLevels[g]);
  const label = levelLabel(g, progress.levels, progress.followLevels);
  return l > 0 ? `${l}/${FOLLOW_TOPS.length}단계 · ${label}` : `자동 · ${label}`;
}

function GameRow({ s, progress, today, onOpen }: { s: GameStatus; progress: Progress; today: string; onOpen: () => void }) {
  const g = s.game;
  const follow = isFollowGame(g);
  const level = progress.levels[g];
  const best = Math.max(1, progress.bestLevels[g] ?? 1);
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 rounded-xl bg-white px-3 py-2 text-left">
      <div className="min-w-0 flex-1">
        <div className="text-base text-slate-700">{GAME_NAMES[g]}</div>
        <div className="truncate text-xs text-slate-500">
          {follow ? followText(g, progress) : `${level}/${MAX_LEVELS[g]}단계 · ${levelLabel(g, progress.levels)}`}
        </div>
        {!follow && best > level ? <div className="text-xs text-slate-400">가 본 가장 높은 단계 {best}</div> : null}
        <div className="whitespace-nowrap text-xs text-slate-400 sm:hidden">
          {follow ? `${s.rounds}판` : s.recent > 0 ? `최근 ${s.recent}판 · 한 번에 ${s.recentClean}판` : ""}
        </div>
      </div>
      <div className="hidden w-24 shrink-0 text-xs text-slate-500 sm:block">
        {follow ? `${s.rounds}판` : s.recent > 0 ? `${s.recent}판 중 ${s.recentClean}판` : "–"}
      </div>
      <div className="shrink-0">{follow ? null : <Spark values={s.trend} max={MAX_LEVELS[g]} />}</div>
      <div className="w-11 shrink-0 text-right text-xs text-slate-500 sm:w-14">{agoLabel(s.last, today)}</div>
    </button>
  );
}

/* ---------- 놀이 상세 ---------- */

function GameDetailView({
  data,
  range,
  game,
  progress,
  today,
  onBack,
}: {
  data: StatsData;
  range: Range;
  game: GameId;
  progress: Progress;
  today: string;
  onBack: () => void;
}) {
  const d = gameDetail(data, range, game, today);
  const follow = isFollowGame(game);
  const numberGame = NUMBER_GAMES.includes(game);
  const allDays = rangeOf("all", today, data.since).days;
  const series = follow ? [] : levelSeries(data, game, allDays, progress.levels[game], today);
  const changes = tableChanges(data, allDays);
  const askedOften = d.numbers.filter((n) => n.asked >= 1);
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="rounded-full bg-slate-100 px-4 py-1.5 text-base">
        ← 기록으로
      </button>
      <Section title={GAME_NAMES[game]} sub={follow ? undefined : `지금 ${progress.levels[game]}/${MAX_LEVELS[game]}단계`}>
        <div className="text-sm text-slate-500">
          {follow ? followText(game, progress) : levelLabel(game, progress.levels)}
        </div>
        {!follow ? (
          <div className="mt-3">
            <div className="mb-1 text-xs text-slate-500">기록을 시작한 뒤의 단계</div>
            <LevelChart days={allDays} values={series} max={MAX_LEVELS[game]} changes={changes} />
          </div>
        ) : null}
      </Section>

      {!follow ? (
        <Section title="단계마다" sub="지금 단계로 낸 판">
          {d.levels.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="whitespace-nowrap text-xs text-slate-500">
                <tr>
                  <th className="py-1 pr-3 text-left font-normal">단계</th>
                  <th className="py-1 text-left font-normal">무엇을 하나</th>
                  <th className="py-1 pl-3 text-right font-normal">판</th>
                  <th className="py-1 pl-3 text-right font-normal">한 번에</th>
                </tr>
              </thead>
              <tbody>
                {d.levels.map((l) => (
                  <tr key={l.level} className="border-t border-slate-200">
                    <td className="py-1 pr-3">{l.level}</td>
                    <td className="py-1 text-xs text-slate-500">{levelLabel(game, { ...progress.levels, [game]: l.level })}</td>
                    <td className="py-1 pl-3 text-right">{l.rounds}</td>
                    <td className="py-1 pl-3 text-right">{l.clean}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-sm text-slate-500">이 기간에 지금 단계로 낸 판이 없어요.</div>
          )}
        </Section>
      ) : null}

      <Section title="날짜별 판 수">
        <Bars items={d.perDay.map((b) => ({ day: b.day, v: b.rounds }))} unit={(v) => `${v}판`} />
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          {d.medianSec !== null ? <span>한 판에 보통 {d.medianSec}초</span> : null}
          <span>같이 하는 판 {d.guided}번</span>
          <span>힌트 받고 맞힌 판 {d.hinted}번</span>
          <span>어려워하다 나간 판 {d.quit}번</span>
        </div>
      </Section>

      {numberGame ? (
        <Section title="숫자별" sub={d.partial ? `최근 ${KEEP_ROUND_DAYS}일만` : undefined}>
          {askedOften.length > 0 || d.confusions.length > 0 ? (
            <>
              {askedOften.length > 0 ? (
                <>
                  <div className="mb-1 text-xs text-slate-500">물어본 수마다 한 번에 맞힌 판 (같이 하는 판은 빼고)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {askedOften.map((n) => (
                      <div key={n.n} className="w-14 rounded-lg bg-white px-1 py-1 text-center">
                        <div className="text-lg text-slate-700">{n.n}</div>
                        <div className="text-[10px] leading-tight text-slate-500">
                          {n.asked}판 중 {n.clean}
                        </div>
                        <div className="mt-0.5 h-1 rounded bg-slate-100">
                          <div className="h-1 rounded bg-violet-400" style={{ width: `${(n.clean / n.asked) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
              <div className="mt-3 mb-1 text-xs text-slate-500">자주 틀리게 고른 수</div>
              {d.confusions.length > 0 ? (
                <ul className="space-y-0.5 text-sm text-slate-700">
                  {d.confusions.map((c) => (
                    <li key={`${c.want}>${c.picked}`}>
                      답이 {c.want}일 때 {c.picked} 고름 · {c.count}번
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-slate-500">이 기간에는 틀리게 고른 수가 없어요.</div>
              )}
            </>
          ) : (
            <div className="text-sm text-slate-500">이 기간에 숫자별 기록이 없어요.</div>
          )}
        </Section>
      ) : null}
    </div>
  );
}

/** 기록을 시작한 뒤 날마다의 단계 (계단 모양 선). 단계 표가 바뀐 날에는 점선 */
function LevelChart({
  days,
  values,
  max,
  changes,
}: {
  days: string[];
  values: (number | null)[];
  max: number;
  changes: string[];
}) {
  const w = 320;
  const h = 110;
  const left = 22;
  const n = Math.max(1, days.length - 1);
  const x = (i: number) => left + (i / n) * (w - left - 6);
  const y = (v: number) => 8 + (1 - (v - 1) / Math.max(1, max - 1)) * (h - 16);
  let d = "";
  values.forEach((v, i) => {
    if (v === null) return;
    const prev = values[i - 1];
    if (d === "" || prev === null || prev === undefined) d += `M${x(i)} ${y(v)}`;
    else d += `H${x(i)}V${y(v)}`;
  });
  const ticks = max <= 6 ? Array.from({ length: max }, (_, i) => i + 1) : [1, Math.round(max / 2), max];
  return (
    <svg viewBox={`0 0 ${w} ${h + 18}`} className="w-full" role="img" aria-label="단계 흐름">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={w - 6} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
          <text x={left - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
            {t}
          </text>
        </g>
      ))}
      {changes.map((c) => {
        const i = days.indexOf(c);
        return i < 0 ? null : (
          <line key={c} x1={x(i)} x2={x(i)} y1={4} y2={h - 4} stroke="#f59e0b" strokeDasharray="3 3" />
        );
      })}
      <path d={d} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinejoin="round" />
      <text x={left} y={h + 14} fontSize="10" fill="#94a3b8">
        {shortDay(days[0])}
      </text>
      <text x={w - 6} y={h + 14} textAnchor="end" fontSize="10" fill="#94a3b8">
        {shortDay(days[days.length - 1])}
      </text>
    </svg>
  );
}

/* ---------- 놀이 방식 ---------- */

const MODE_COLORS: Record<string, string> = {
  f: "#a78bfa",
  c: "#f9a8d4",
  a: "#6ee7b7",
  r: "#a7f3d0",
  d: "#fcd34d",
};

function StyleBox({ data, range }: { data: StatsData; range: Range }) {
  const s = playStyle(data, range);
  if (s.total === 0) {
    return (
      <Section title="놀이 방식">
        <div className="text-sm text-slate-500">이 기간에 끝낸 판이 없어요.</div>
      </Section>
    );
  }
  return (
    <Section title="놀이 방식">
      <div className="flex h-4 overflow-hidden rounded">
        {s.modes.map((m) => (
          <div key={m.mode} style={{ width: `${(m.rounds / s.total) * 100}%`, background: MODE_COLORS[m.mode] }} />
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
        {s.modes.map((m) => (
          <span key={m.mode} className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: MODE_COLORS[m.mode] }} />
            {MODE_LABELS[m.mode]} {m.rounds}판
          </span>
        ))}
      </div>
      <div className="mt-3 grid gap-x-4 gap-y-1 text-sm text-slate-700 sm:grid-cols-2">
        <div>
          <div className="mb-0.5 text-xs text-slate-500">많이 한 놀이</div>
          <ol className="space-y-0.5">
            {s.top.map((t, i) => (
              <li key={t.game}>
                {i + 1}. {GAME_NAMES[t.game]} <span className="text-slate-400">{t.rounds}판</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-0.5">
          <div className="mb-0.5 text-xs text-slate-500">흐름</div>
          <div>
            혼자 고른 {s.free}판 가운데 톡톡 세기·거품 팡팡 {s.freeFollow}판
          </div>
          <div>같이 하는 판 {s.guided}번</div>
          <div>한 판 다녀오기 {s.detours}번</div>
          <div>힌트 받고 맞힌 판 {s.hinted}번</div>
          <div>어려워하다 나간 판 {s.quit}번</div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- 단계 변화 기록 ---------- */

function LevelLog({ data, range }: { data: StatsData; range: Range }) {
  const [all, setAll] = useState(false);
  const list = levelEvents(data, range);
  const shown = all ? list : list.slice(0, 12);
  return (
    <Section title="단계 변화 기록" sub={list.length > 0 ? `${list.length}번` : undefined}>
      {list.length > 0 ? (
        <>
          <ul className="space-y-1 text-sm text-slate-700">
            {shown.map((e, i) => (
              <li key={`${e.d}-${e.t}-${i}`} className="flex gap-2">
                <span className="w-16 shrink-0 text-slate-400">{shortDay(e.d)}</span>
                <span>{eventText(e)}</span>
              </li>
            ))}
          </ul>
          {list.length > shown.length || all ? (
            <button
              onClick={() => setAll((a) => !a)}
              className="mt-2 w-full rounded-xl border-2 border-slate-200 bg-white py-1.5 text-sm text-slate-600"
            >
              {all ? "접기" : `더 보기 (${list.length - shown.length}개)`}
            </button>
          ) : null}
        </>
      ) : (
        <div className="text-sm text-slate-500">이 기간에 단계가 바뀐 일이 없어요.</div>
      )}
    </Section>
  );
}

/* ---------- 모은 것 ---------- */

function Collection({ data, range, progress }: { data: StatsData; range: Range; progress: Progress }) {
  const babies = hatchedList(progress.adventureBabies).length;
  const babyTotal = ADVENTURE_MAPS.reduce((n, m) => n + ADVENTURE_BABIES[m.id].length, 0);
  const inRange = data.events.filter((e) => e.d >= range.from && e.d <= range.to);
  const byes = inRange.filter((e) => e.k === "bye").length;
  const unlocks = inRange.filter((e) => e.k === "unlock").length;
  const stars = range.days.reduce((n, d) => n + (data.daily[d]?.st ?? 0), 0);
  const stickers = inRange.filter((e) => e.k === "sticker").length;
  return (
    <Section title="모은 것">
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-700">
        <div>
          <Glyph emoji="⭐" /> 별 {progress.stars}개 <span className="text-slate-400">(이 기간 {stars}개)</span>
        </div>
        <div>
          스티커 {progress.stickers.length}/{STICKERS.length}{" "}
          <span className="text-slate-400">(이 기간 {stickers}개)</span>
        </div>
        <div>반짝이 스티커 {progress.shiny}개</div>
        <div>
          아기 친구 {babies}/{babyTotal}
        </div>
        <div className="col-span-2">
          모험 완주 {progress.adventuresDone}번
          {progress.adventuresDone > 0
            ? ` (${ADVENTURE_MAPS.map((m) => `${m.name} ${progress.adventureMaps[m.id] ?? 0}`).join(" · ")})`
            : ""}
        </div>
        <div className="col-span-2">
          놀이 시간이 다 차서 끝난 날 {byes}번 · 부모님이 풀어 준 날 {unlocks}번{" "}
          <span className="text-slate-400">(이 기간)</span>
        </div>
      </div>
    </Section>
  );
}
