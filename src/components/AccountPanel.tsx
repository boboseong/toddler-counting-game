import { useEffect, useState } from "react";
import { Glyph } from "../art/Glyph";
import { deviceLabel, loadCloud, loadedCloud, syncNow, useSyncStatus, type SyncStatus } from "../sync/state";
import { HoldButton } from "./overlays";

type Cloud = typeof import("../sync/cloud");

/** "방금" · "3분 전" · "2시간 전" · "어제" … */
function ago(ms: number): string {
  if (!ms) return "아직 없음";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return "방금";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}분 전`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.round(h / 24);
  return d === 1 ? "어제" : `${d}일 전`;
}

function statusLine(st: SyncStatus): string {
  if (st.phase === "busy") return "맞추는 중이에요…";
  if (st.phase === "offline") return "인터넷이 연결되면 맞출게요.";
  if (st.phase === "error") return st.error ?? "맞추지 못했어요. 잠시 뒤에 다시 해 볼게요.";
  if (st.pending) return "아이가 노는 중이라, 처음 화면으로 돌아가면 다른 기기의 기록을 합칠게요.";
  return `마지막으로 맞춘 때: ${ago(st.lastSync)}`;
}

/**
 * 부모님 화면의 [계정] 탭: 로그인하면 이 기기의 기록을 계정에 올리고, 같은 계정으로 로그인한
 * 다른 기기와 단계 · 스티커 · 모험 친구 · 기록 탭 · 놀이 시간을 함께 쓴다 (sync/)
 */
export function AccountPanel() {
  const st = useSyncStatus();
  const [cloud, setCloud] = useState<Cloud | null>(loadedCloud());
  const [msg, setMsg] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [working, setWorking] = useState(false);

  // 구글 로그인 창은 버튼을 누른 바로 그 자리에서 열어야 막히지 않아서, 탭을 열 때 미리 불러 둔다
  useEffect(() => {
    if (st.phase === "unconfigured" || cloud) return;
    loadCloud().then(setCloud, () => setMsg("로그인 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요."));
  }, [st.phase, cloud]);

  const run = async (job: () => Promise<string | null>, ok?: string) => {
    setMsg(null);
    setNote(null);
    setWorking(true);
    try {
      const err = await job();
      if (err) setMsg(err);
      else if (ok) setNote(ok);
    } finally {
      setWorking(false);
    }
  };

  const intro = (
    <div className="rounded-2xl bg-sky-50 p-4 text-sm text-slate-600">
      <div className="mb-1 text-lg text-slate-700">
        <Glyph emoji="📱" /> 다른 기기에서 이어 보기
      </div>
      부모님이 로그인하면 이 기기의 단계 · 스티커 · 모험 친구 · 기록을 계정에 올려요. 다른 기기에서 같은 계정으로
      로그인하면 그대로 이어서 놀고, 기록 탭에서 두 기기의 기록을 합쳐 봐요. 하루 놀이 시간과 "오늘은 여기까지"도
      함께 세요. 아이 이름이나 사진은 올리지 않아요.
    </div>
  );

  if (st.phase === "unconfigured") {
    return (
      <div className="space-y-3">
        {intro}
        <div className="rounded-2xl bg-slate-50 p-4 text-slate-500">계정 기능은 아직 준비 중이에요.</div>
      </div>
    );
  }

  const messages = (
    <>
      {msg ? <div className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-600">{msg}</div> : null}
      {note ? <div className="rounded-2xl bg-green-50 p-3 text-sm text-green-700">{note}</div> : null}
    </>
  );

  if (!st.account) {
    const busy = working || st.phase === "busy";
    return (
      <div className="space-y-3">
        {intro}
        <button
          disabled={!cloud || busy}
          onClick={() => {
            if (!cloud) return;
            // 기다리지 않고 바로 부른다 (창이 막히지 않게)
            void run(() => cloud.signInGoogle());
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white py-3 text-lg disabled:opacity-50"
        >
          <span className="rounded-full bg-slate-100 px-2 font-bold text-blue-500">G</span> 구글로 로그인
        </button>
        {messages}
        {!emailOpen ? (
          <button onClick={() => setEmailOpen(true)} className="w-full py-1 text-base text-slate-500 underline">
            이메일로 로그인
          </button>
        ) : (
          <form
            className="space-y-2 rounded-2xl bg-slate-50 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (cloud) void run(() => cloud.signInEmail(email, password, false));
            }}
          >
            <div className="text-sm text-slate-500">
              구글 로그인 창이 열리지 않을 때 써요. 처음이면 이메일과 새 비밀번호(6자 이상)를 넣고 [계정 만들기]를 눌러요.
            </div>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="이메일"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-lg"
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-lg"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!cloud || busy}
                className="flex-1 rounded-xl bg-violet-500 py-2 text-lg text-white disabled:opacity-50"
              >
                로그인
              </button>
              <button
                type="button"
                disabled={!cloud || busy}
                onClick={() => cloud && void run(() => cloud.signInEmail(email, password, true))}
                className="flex-1 rounded-xl border-2 border-violet-300 bg-white py-2 text-lg text-violet-600 disabled:opacity-50"
              >
                계정 만들기
              </button>
            </div>
            <button
              type="button"
              disabled={!cloud || busy}
              onClick={() =>
                cloud &&
                void run(() => cloud.resetPassword(email), "비밀번호를 다시 정하는 메일을 보냈어요. 메일함을 확인해 주세요.")
              }
              className="w-full py-1 text-sm text-slate-500 underline"
            >
              비밀번호를 잊었어요
            </button>
          </form>
        )}
        <div className="px-1 text-xs text-slate-400">
          두 기기에서 같은 방법(구글이면 구글, 이메일이면 같은 이메일)으로 로그인해야 같은 계정이 돼요.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {intro}
      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="text-lg text-slate-700">
          <Glyph emoji="✅" /> 로그인했어요
        </div>
        <div className="text-sm text-slate-500">
          {st.account.email ?? "이메일 없음"} · {st.account.method === "google" ? "구글" : "이메일"}
        </div>
        <div className="mt-2 text-base text-slate-600">{statusLine(st)}</div>
        <button
          disabled={st.phase === "busy"}
          onClick={() => void syncNow()}
          className="mt-3 w-full rounded-xl border-2 border-violet-300 bg-white py-2 text-lg text-violet-600 disabled:opacity-50"
        >
          지금 맞추기
        </button>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 text-lg text-slate-700">이어진 기기</div>
        <ul className="space-y-1 text-base text-slate-600">
          <li>
            {deviceLabel()} <span className="text-sm text-slate-400">· 이 기기</span>
          </li>
          {st.peers.map((p) => (
            <li key={p.device}>
              {p.label} <span className="text-sm text-slate-400">· 마지막으로 맞춘 때 {ago(p.at)}</span>
            </li>
          ))}
        </ul>
        {st.peers.length === 0 ? (
          <div className="mt-1 text-sm text-slate-400">다른 기기에서 같은 계정으로 로그인하면 여기에 나와요.</div>
        ) : null}
      </div>

      {messages}

      <button
        disabled={working}
        onClick={() => cloud && void run(async () => (await cloud.signOut(), null), "로그아웃했어요. 이 기기의 기록은 그대로 있어요.")}
        className="w-full rounded-2xl border-2 border-slate-200 bg-white py-3 text-lg text-slate-600"
      >
        로그아웃
      </button>
      <div className="-mt-1 px-1 text-xs text-slate-400">로그아웃해도 이 기기의 기록과 계정의 기록은 그대로예요.</div>

      <HoldButton
        label="계정 지우기 (2초 길게 누르기)"
        onHold={() => cloud && void run(() => cloud.deleteAccount(), "계정과 계정에 올린 기록을 지웠어요.")}
      />
      <div className="-mt-1 px-1 text-xs text-slate-400">
        계정에 올린 모든 기기의 기록과 로그인 정보를 지워요. 이 기기 안의 기록은 남아요.
      </div>
    </div>
  );
}
