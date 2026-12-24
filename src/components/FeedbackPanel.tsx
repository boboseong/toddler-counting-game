import { useState } from "react";
import { Glyph } from "../art/Glyph";
import { GAME_IDS, GAME_NAMES, type GameId } from "../lib/data";
import {
  FEEDBACK_DAILY_MAX,
  FEEDBACK_KINDS,
  FEEDBACK_TEXT_MAX,
  feedbackLeft,
  sendFeedback,
  type FeedbackKind,
} from "../lib/feedback";

export const PRIVACY_URL = `${import.meta.env.BASE_URL}privacy.html`;

/** [의견 보내기]로 들어가는 단추 ([계정] · [기록] 탭 아래) */
export function FeedbackButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50 py-3 text-lg text-sky-700"
    >
      <Glyph emoji="💌" /> 의견 보내기
    </button>
  );
}

/**
 * 부모님 화면의 의견 보내기: 어렵다 · 쉽다 · 고장 · 바라는 놀이를 만든 사람에게 보낸다.
 * 로그인하지 않아도 보낼 수 있고, 답장 받을 이메일은 적고 싶을 때만 적는다 (lib/feedback.ts)
 */
export function FeedbackPanel({ levels, onBack }: { levels: Record<GameId, number>; onBack: () => void }) {
  const [kind, setKind] = useState<FeedbackKind | null>(null);
  const [game, setGame] = useState<GameId | "">("");
  const [text, setText] = useState("");
  // 로그인했어도 이메일을 미리 채우지 않는다 (답장을 바랄 때만 직접 적게)
  const [email, setEmail] = useState("");
  const [attach, setAttach] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"sent" | "queued" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const left = feedbackLeft();

  const submit = async () => {
    if (!kind || !text.trim() || busy) return;
    setBusy(true);
    setError(null);
    const res = await sendFeedback({ kind, game, text, email, levels: attach ? levels : null });
    setBusy(false);
    if (res === "sent" || res === "queued") setDone(res);
    else if (res === "limit") setError(`하루에 ${FEEDBACK_DAILY_MAX}건까지 보낼 수 있어요. 내일 다시 보내 주세요.`);
    else setError("보내지 못했어요. 잠시 뒤에 다시 해 주세요.");
  };

  if (done) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl bg-green-50 p-5 text-center text-green-800">
          <div className="text-4xl">
            <Glyph emoji="💌" />
          </div>
          <div className="mt-2 text-xl">{done === "sent" ? "의견을 보냈어요. 고맙습니다!" : "의견을 적어 두었어요."}</div>
          {done === "queued" ? (
            <div className="mt-1 text-sm">지금은 인터넷이 연결되지 않아서, 연결되면 저절로 보낼게요.</div>
          ) : null}
        </div>
        <button onClick={onBack} className="w-full rounded-2xl border-2 border-slate-200 bg-white py-3 text-lg text-slate-600">
          돌아가기
        </button>
      </div>
    );
  }

  const chip = (on: boolean) =>
    `rounded-xl border-2 px-3 py-2 text-base ${on ? "border-violet-400 bg-violet-100" : "border-slate-200 bg-white"}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xl text-slate-700">
          <Glyph emoji="💌" /> 의견 보내기
        </div>
        <button onClick={onBack} className="rounded-full bg-slate-100 px-4 py-1.5 text-base text-slate-600">
          돌아가기
        </button>
      </div>
      <div className="rounded-2xl bg-sky-50 p-4 text-sm text-slate-600">
        놀이가 너무 어렵거나 쉬울 때, 고장난 곳이 있을 때, 바라는 놀이가 있을 때 알려 주세요. 만든 사람이 읽고 놀이를
        고치는 데 써요.
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 text-lg text-slate-700">어떤 의견인가요?</div>
        <div className="flex flex-wrap gap-2">
          {FEEDBACK_KINDS.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className={chip(kind === k.id)}>
              <Glyph emoji={k.emoji} /> {k.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <label className="mb-2 block text-lg text-slate-700" htmlFor="feedback-game">
          어느 놀이인가요? <span className="text-sm text-slate-400">(안 골라도 돼요)</span>
        </label>
        <select
          id="feedback-game"
          value={game}
          onChange={(e) => setGame(e.target.value as GameId | "")}
          className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-lg"
        >
          <option value="">고르지 않음 · 앱 전체</option>
          {GAME_IDS.map((g) => (
            <option key={g} value={g}>
              {GAME_NAMES[g]}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <label className="mb-2 block text-lg text-slate-700" htmlFor="feedback-text">
          내용
        </label>
        <textarea
          id="feedback-text"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, FEEDBACK_TEXT_MAX))}
          rows={5}
          placeholder="예: 숫자 미끄럼틀 4단계에서 아이가 6과 9를 자꾸 헷갈려요."
          className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-lg"
        />
        <div className="text-right text-xs text-slate-400">
          {text.length}/{FEEDBACK_TEXT_MAX}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <label className="mb-2 block text-lg text-slate-700" htmlFor="feedback-email">
          답장 받을 이메일 <span className="text-sm text-slate-400">(안 적어도 돼요)</span>
        </label>
        <input
          id="feedback-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="답장이 필요할 때만 적어 주세요"
          className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-lg"
        />
        <div className="mt-1 text-xs text-slate-400">
          적은 이메일은 이 의견에 답장할 때만 써요.{" "}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
            개인정보 처리방침
          </a>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-base text-slate-700">
        <input
          type="checkbox"
          checked={attach}
          onChange={(e) => setAttach(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-violet-500"
        />
        <span>
          아이의 지금 단계와 최근 7일 놀이 요약도 함께 보내기
          <span className="block text-sm text-slate-400">
            어느 단계에서 어려워했는지 보면 고치기 쉬워요. 놀이별 판 수와 결과만 들어가요.
          </span>
        </span>
      </label>

      {error ? <div className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-600">{error}</div> : null}

      <button
        onClick={() => void submit()}
        disabled={!kind || !text.trim() || busy || left <= 0}
        className="w-full rounded-2xl bg-violet-500 py-3 text-xl text-white disabled:opacity-40"
      >
        {busy ? "보내는 중…" : "보내기"}
      </button>
      {left <= 0 ? (
        <div className="px-1 text-xs text-slate-400">오늘은 {FEEDBACK_DAILY_MAX}건을 모두 보냈어요. 내일 다시 보낼 수 있어요.</div>
      ) : !kind || !text.trim() ? (
        <div className="px-1 text-xs text-slate-400">의견의 종류를 고르고 내용을 적으면 보낼 수 있어요.</div>
      ) : null}
    </div>
  );
}
