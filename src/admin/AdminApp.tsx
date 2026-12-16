import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameId } from "../lib/data";
import { shiftDay, statsDay } from "../lib/stats";
import { APP_VERSION } from "../lib/versions";
import { REMOTE_READY } from "../lib/remote";
import { devices, inPeriod, versionSort, type Filters } from "./aggregate";
import { InboxView } from "./Inbox";
import type { Backend, FeedbackDoc, PulseDoc } from "./types";
import { ConfirmButton, TipLayer, fmt } from "./ui";
import { DevicesView, DifficultyView, OverviewView, UseView } from "./views";

/**
 * 관리자 화면 (admin.html): 모든 기기가 올린 이름 없는 하루 요약과 부모님이 보낸 의견을 본다.
 * 서버 규칙이 관리자로 정한 계정으로 로그인해야 읽을 수 있다. admin.html?demo 는 지어낸 자료로 화면만 보여 준다.
 */

// 미리보기용으로 VITE_ADMIN_DEMO=1 로 빌드하면 늘 연습용 자료로 연다
const DEMO = import.meta.env.VITE_ADMIN_DEMO === "1" || new URLSearchParams(window.location.search).has("demo");
const EXCLUDED_KEY = "sutja-nori-admin-excluded";
/** 하루 요약과 의견을 서버에 두는 날 수 */
const KEEP_DAYS = 365;

type Tab = "overview" | "difficulty" | "use" | "devices" | "inbox";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "한눈에" },
  { id: "difficulty", label: "난이도 표" },
  { id: "use", label: "놀이 인기와 꾸준함" },
  { id: "devices", label: "기기별" },
  { id: "inbox", label: "의견함" },
];
const PERIODS = [7, 30, 90, 365];

type Fb = typeof import("./firebase");
type Gate =
  | { phase: "loading" }
  | { phase: "off" }
  | { phase: "out" }
  | { phase: "denied"; uid: string; email: string | null }
  | { phase: "error"; message: string }
  | { phase: "ready"; backend: Backend; email: string | null };

function readExcluded(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(EXCLUDED_KEY) ?? "[]") as unknown;
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

function tabFromHash(): Tab {
  const h = window.location.hash.replace("#", "");
  return TABS.some((t) => t.id === h) ? (h as Tab) : "overview";
}

export function AdminApp() {
  const [gate, setGate] = useState<Gate>({ phase: "loading" });
  const [fb, setFb] = useState<Fb | null>(null);

  useEffect(() => {
    if (DEMO) {
      void import("./demo").then((m) => setGate({ phase: "ready", backend: m.demoBackend(), email: null }));
      return;
    }
    if (!REMOTE_READY) {
      setGate({ phase: "off" });
      return;
    }
    let stop: (() => void) | undefined;
    let alive = true;
    void import("./firebase")
      .then((m) => {
        if (!alive) return;
        setFb(m);
        stop = m.watchUser((user) => {
          if (!user) {
            setGate({ phase: "out" });
            return;
          }
          setGate({ phase: "loading" });
          m.checkAdmin()
            .then((ok) => {
              if (!alive) return;
              setGate(ok ? { phase: "ready", backend: m.backend, email: user.email } : { phase: "denied", uid: user.uid, email: user.email });
            })
            .catch(() => alive && setGate({ phase: "error", message: "서버에 닿지 못했어요. 인터넷을 확인하고 다시 열어 주세요." }));
        });
      })
      .catch(() => setGate({ phase: "error", message: "화면을 불러오지 못했어요. 다시 열어 주세요." }));
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  if (gate.phase === "ready") {
    return <Dashboard backend={gate.backend} email={gate.email} onSignOut={fb ? () => void fb.signOutAdmin() : undefined} />;
  }
  return (
    <div className="page">
      <div className="center">
        <div className="card stack">
          <h1 style={{ margin: 0, fontSize: 20 }}>숫자 놀이터 관리자</h1>
          {gate.phase === "loading" ? <div className="muted">불러오는 중…</div> : null}
          {gate.phase === "off" ? <div className="muted">서버가 아직 연결되지 않았어요.</div> : null}
          {gate.phase === "error" ? <div className="err">{gate.message}</div> : null}
          {gate.phase === "out" && fb ? <SignIn fb={fb} /> : null}
          {gate.phase === "denied" ? (
            <>
              <div>
                <b>{gate.email ?? "이 계정"}</b>은 관리자로 정해져 있지 않아요.
              </div>
              <div className="small muted">
                이 계정으로 보려면 아래 사용자 번호를 서버 규칙(firebase/firestore.rules)의 isAdmin 목록에 넣고 Firebase 콘솔에 게시해야
                해요.
              </div>
              <code className="uid">{gate.uid}</code>
              <div className="rowgap">
                <button className="btn" onClick={() => void navigator.clipboard?.writeText(gate.uid)}>
                  번호 복사
                </button>
                <button className="btn" onClick={() => void fb?.signOutAdmin()}>
                  로그아웃
                </button>
              </div>
            </>
          ) : null}
          <div className="small">
            <a href="?demo">연습용 자료로 둘러보기</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function SignIn({ fb }: { fb: Fb }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = (job: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    job()
      .catch((e: unknown) => {
        const code = typeof e === "object" && e !== null ? String((e as { code?: string }).code ?? "") : "";
        if (code.includes("popup-closed") || code.includes("cancelled-popup")) return;
        setError(code.includes("popup-blocked") ? "로그인 창이 막혔어요. 팝업을 허용하고 다시 눌러 주세요." : "로그인하지 못했어요. 다시 해 주세요.");
      })
      .finally(() => setBusy(false));
  };
  return (
    <>
      <div className="muted small">관리자 계정으로 로그인해야 볼 수 있어요.</div>
      <button className="btn primary" disabled={busy} onClick={() => run(() => fb.signInGoogle())}>
        구글 계정으로 로그인
      </button>
      <details>
        <summary className="small muted" style={{ cursor: "pointer" }}>
          이메일과 비밀번호로 로그인
        </summary>
        <form
          className="stack"
          style={{ marginTop: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            run(() => fb.signInEmail(email.trim(), password));
          }}
        >
          <input type="email" autoComplete="username" placeholder="이메일" aria-label="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" autoComplete="current-password" placeholder="비밀번호" aria-label="비밀번호" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn" disabled={busy || !email || !password}>
            로그인
          </button>
        </form>
      </details>
      {error ? <div className="err">{error}</div> : null}
    </>
  );
}

function Dashboard({ backend, email, onSignOut }: { backend: Backend; email: string | null; onSignOut?: () => void }) {
  const today = statsDay();
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [period, setPeriod] = useState(30);
  const [version, setVersion] = useState("");
  const [excluded, setExcluded] = useState<Set<string>>(readExcluded);
  const [pulse, setPulse] = useState<PulseDoc[] | null>(null);
  const [loadedDays, setLoadedDays] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackDoc[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [selected, setSelected] = useState<{ game: GameId; level: number } | null>(null);

  const load = useCallback(
    async (days: number, fresh: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const [p, f] = await Promise.all([backend.loadPulse(shiftDay(today, days - 1), fresh), backend.loadFeedback()]);
        setPulse(p);
        setFeedback(f);
        setLoadedDays(days);
        setLoadedAt(new Date());
      } catch {
        setError("자료를 받지 못했어요. 인터넷을 확인하고 [새로 받기]를 눌러 주세요.");
        setPulse((cur) => cur ?? []);
      } finally {
        setBusy(false);
      }
    },
    [backend, today],
  );

  // 처음에는 90일 치를 받고, 1년을 고르면 그때 더 받는다
  useEffect(() => {
    void load(90, false);
  }, [load]);
  useEffect(() => {
    if (loadedDays > 0 && period > loadedDays && !busy) void load(period, false);
  }, [period, loadedDays, busy, load]);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    try {
      window.history.replaceState(null, "", `#${t}`);
    } catch {
      /* 주소를 바꿀 수 없는 곳(끼워 넣은 화면)에서는 넘어간다 */
    }
  };

  const filters: Filters = useMemo(
    () => ({ from: shiftDay(today, period - 1), to: today, version, excluded }),
    [today, period, version, excluded],
  );
  const all = pulse ?? [];
  const docs = useMemo(() => inPeriod(all, filters), [all, filters]);
  const kept = useMemo(() => all.filter((d) => !excluded.has(d.id)), [all, excluded]);
  const allDevices = useMemo(() => devices(kept), [kept]);
  const versions = useMemo(() => [...new Set(all.map((d) => d.v).filter(Boolean))].sort(versionSort), [all]);
  const unread = feedback.filter((f) => !f.r).length;

  const toggleExcluded = (id: string) => {
    setExcluded((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(EXCLUDED_KEY, JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const mark = async (id: string, patch: { r?: boolean; n?: string }) => {
    await backend.markFeedback(id, patch);
    setFeedback((cur) => cur.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };
  const remove = async (id: string) => {
    await backend.removeFeedback(id);
    setFeedback((cur) => cur.filter((f) => f.id !== id));
  };
  const removeOld = () => {
    setBusy(true);
    setNote(null);
    backend
      .removeOld(shiftDay(today, KEEP_DAYS))
      .then((n) => {
        setNote(
          n.pulse + n.feedback > 0
            ? `1년이 넘은 하루 요약 ${fmt(n.pulse)}장과 의견 ${fmt(n.feedback)}건을 지웠어요.`
            : "1년이 넘은 요약과 의견이 없어요.",
        );
        return load(Math.max(90, loadedDays), true);
      })
      .catch(() => setNote("지우지 못했어요. 다시 해 주세요."))
      .finally(() => setBusy(false));
  };

  return (
    <div className="page">
      <TipLayer />
      <header className="top">
        <h1>숫자 놀이터 관리자</h1>
        {backend.demo ? <span className="badge demo">연습용 자료 · 진짜 사용자의 기록이 아니에요</span> : null}
        <span className="spacer" />
        {email ? <span className="muted small">{email}</span> : null}
        {onSignOut && !backend.demo ? (
          <button className="btn" onClick={onSignOut}>
            로그아웃
          </button>
        ) : null}
      </header>

      <nav className="tabs" role="tablist" aria-label="화면">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => go(t.id)}>
            {t.label}
            {t.id === "inbox" && unread > 0 ? <span className="count">{unread}</span> : null}
          </button>
        ))}
      </nav>

      {tab !== "inbox" ? (
        <div className="filters">
          {tab !== "devices" ? (
            <>
              <div className="seg" role="group" aria-label="기간">
                {PERIODS.map((p) => (
                  <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>
                    {p === 365 ? "1년" : `${p}일`}
                  </button>
                ))}
              </div>
              <label className="rowgap small">
                앱 버전
                <select value={version} onChange={(e) => setVersion(e.target.value)}>
                  <option value="">전체</option>
                  {versions.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : null}
          {excluded.size > 0 ? <span className="badge">통계에서 뺀 기기 {excluded.size}대</span> : null}
          {busy ? <span className="muted small">받는 중…</span> : null}
        </div>
      ) : null}

      {error ? (
        <div className="card err" role="alert">
          {error}
        </div>
      ) : null}

      {pulse === null ? (
        <div className="card muted">자료를 받는 중…</div>
      ) : tab === "overview" ? (
        <OverviewView
          docs={docs}
          filters={filters}
          unread={unread}
          onOpenInbox={() => go("inbox")}
          onOpenCell={(game, level) => {
            setSelected({ game, level });
            go("difficulty");
          }}
        />
      ) : tab === "difficulty" ? (
        <DifficultyView docs={docs} filters={filters} selected={selected} onSelect={setSelected} />
      ) : tab === "use" ? (
        <UseView docs={docs} allDevices={allDevices} today={today} />
      ) : tab === "devices" ? (
        <DevicesView allDocs={all} excluded={excluded} onToggleExcluded={toggleExcluded} today={today} />
      ) : (
        <InboxView items={feedback} onMark={mark} onRemove={remove} />
      )}

      <footer className="foot">
        <span>
          받은 하루 요약 {fmt(all.length)}장 (최근 {loadedDays}일)
          {loadedAt ? ` · ${loadedAt.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}에 받음` : ""} · 관리자 화면 {APP_VERSION}
        </span>
        <button className="btn" disabled={busy} onClick={() => void load(Math.max(90, loadedDays), false)}>
          새로 받기
        </button>
        <button className="btn" disabled={busy} onClick={() => void load(Math.max(90, loadedDays), true)}>
          처음부터 다시 받기
        </button>
        <ConfirmButton label="1년 넘은 요약과 의견 지우기" confirm="정말 지우기 (되돌릴 수 없어요)" disabled={busy} onConfirm={removeOld} />
        {note ? <span>{note}</span> : null}
      </footer>
    </div>
  );
}
