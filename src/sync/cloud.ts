import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  deleteUser,
  indexedDBLocalPersistence,
  initializeAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  runTransaction,
  setDoc,
  writeBatch,
  type DocumentData,
  type DocumentReference,
} from "firebase/firestore/lite";
import { LEVELS_VERSION } from "../lib/data";
import { rawStats, type DailyRow, type RoundRow, type StatEvent } from "../lib/stats";
import { playInfo } from "../lib/playTime";
import { APP_VERSION } from "../lib/versions";
import { dayKey, type Progress } from "../hooks/useProgress";
import { EMULATOR, EMULATOR_HOST, FIREBASE_CONFIG } from "./config";
import { changedPaths, flatten, merge3, unflatten, upgradeLevels, type Flat, type Stamps } from "./model";
import {
  applyAllowed,
  deviceLabel,
  emitRemote,
  forgetAccount,
  getMeta,
  getPeers,
  newEpoch,
  progressSink,
  savePeers,
  setMeta,
  setPending,
  setPhase,
  syncNow,
  type Peer,
  type SignInMethod,
} from "./state";

/**
 * 부모님 계정 (Firebase): 로그인과, 이 폰의 기록을 계정과 맞추는 일.
 * 로그인한 폰에서만 불러온다 (sync/state.ts 의 loadCloud).
 *
 * Firestore 에 두는 것 (families/{uid} 아래는 그 계정으로 로그인한 사람만 읽고 쓴다):
 * - kids/main: 함께 쓰는 진행 기록 { epoch, rev, lvv, json: {d: 칸, ts: 칸마다 바뀐 때} }
 * - kids/main/devices/{폰}: 폰마다 { label, at, play(오늘 놀이 시간), dh, eh, days(날짜마다 판 기록의 해시) }
 *   - data/daily · data/events: 기록 탭의 날짜별 기록 · 단계 변화와 받은 것 { json }
 *   - rounds/{YYYY-MM-DD}: 그날 판마다의 기록 { json }
 * Firestore 는 배열 안의 배열을 못 담아서 기록은 JSON 글자로 담는다.
 */

const app = initializeApp(FIREBASE_CONFIG!);
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
auth.languageCode = "ko";
const db = getFirestore(app);
if (EMULATOR) {
  connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, EMULATOR_HOST, 8080);
}

const kidRef = (uid: string) => doc(db, "families", uid, "kids", "main");
const devCol = (uid: string) => collection(db, "families", uid, "kids", "main", "devices");
const devRef = (uid: string, dev: string) => doc(devCol(uid), dev);
const dataRef = (uid: string, dev: string, name: "daily" | "events") => doc(devRef(uid, dev), "data", name);
const roundsCol = (uid: string, dev: string) => collection(devRef(uid, dev), "rounds");
const roundRef = (uid: string, dev: string, day: string) => doc(roundsCol(uid, dev), day);

/* ---------- 오류 문장 ---------- */

function codeOf(e: unknown): string {
  return typeof e === "object" && e && "code" in e ? String((e as { code: unknown }).code) : "";
}

export function messageOf(e: unknown): string {
  const code = codeOf(e);
  switch (code) {
    case "auth/popup-blocked":
    case "auth/cancelled-popup-request":
    case "auth/operation-not-supported-in-this-environment":
      return "구글 로그인 창이 열리지 않았어요. 홈 화면에 설치한 앱에서는 창이 막힐 수 있어요. 아래의 '이메일로 로그인'을 써 주세요.";
    case "auth/popup-closed-by-user":
      return "로그인 창이 닫혔어요. 창이 바로 닫히면 아래의 '이메일로 로그인'을 써 주세요.";
    case "auth/network-request-failed":
    case "unavailable":
    case "deadline-exceeded":
      return "인터넷에 연결되지 않았어요. 연결되면 다시 해 주세요.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "이메일이나 비밀번호가 맞지 않아요.";
    case "auth/email-already-in-use":
      return "이미 있는 계정이에요. [로그인]을 눌러 주세요.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "비밀번호를 6자 이상으로 해 주세요.";
    case "auth/invalid-email":
    case "auth/missing-email":
      return "이메일 주소를 다시 확인해 주세요.";
    case "auth/missing-password":
      return "비밀번호를 넣어 주세요.";
    case "auth/too-many-requests":
      return "여러 번 시도해서 잠시 막혔어요. 조금 뒤에 다시 해 주세요.";
    case "auth/unauthorized-domain":
      return "이 사이트 주소가 Firebase의 승인된 도메인에 없어요.";
    case "auth/operation-not-allowed":
      return "Firebase에서 이 로그인 방법이 꺼져 있어요.";
    case "auth/account-exists-with-different-credential":
      return "이 이메일은 다른 방법으로 만든 계정이에요. 처음에 쓴 방법(구글 또는 이메일)으로 로그인해 주세요.";
    case "auth/requires-recent-login":
      return "보안을 위해 다시 로그인한 뒤에 해 주세요.";
    case "permission-denied":
      return "계정 기록에 접근할 수 없어요. Firestore 규칙을 확인해 주세요.";
    default:
      return `잠시 뒤에 다시 해 주세요.${code ? ` (${code})` : ""}`;
  }
}

function offlineError(e: unknown): boolean {
  const code = codeOf(e);
  return code === "unavailable" || code === "auth/network-request-failed" || code === "deadline-exceeded" || !navigator.onLine;
}

/* ---------- 로그인 ---------- */

async function currentUser(): Promise<User | null> {
  await auth.authStateReady();
  return auth.currentUser;
}

/** 로그인됐다: 다른 계정이었으면 그 계정과 맞춘 것을 잊고, 바로 맞춘다 */
function signedIn(user: User, method: SignInMethod) {
  const m = getMeta();
  if (m.account && m.account.uid !== user.uid) forgetAccount();
  setMeta((x) => {
    x.account = { uid: user.uid, email: user.email, method };
  });
  setPhase("idle");
  void syncNow();
}

/** 구글로 로그인 (버튼을 누른 바로 그 자리에서 불러야 창이 막히지 않는다). 실패하면 오류 문장 */
export function signInGoogle(): Promise<string | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const popup = signInWithPopup(auth, provider);
  setPhase("busy");
  return popup.then(
    (cred) => {
      signedIn(cred.user, "google");
      return null;
    },
    (e) => {
      setPhase("signedOut");
      return messageOf(e);
    },
  );
}

/** 이메일로 로그인 · 계정 만들기 */
export async function signInEmail(email: string, password: string, create: boolean): Promise<string | null> {
  setPhase("busy");
  try {
    const cred = create
      ? await createUserWithEmailAndPassword(auth, email.trim(), password)
      : await signInWithEmailAndPassword(auth, email.trim(), password);
    signedIn(cred.user, "email");
    return null;
  } catch (e) {
    setPhase("signedOut");
    return messageOf(e);
  }
}

export async function resetPassword(email: string): Promise<string | null> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return null;
  } catch (e) {
    return messageOf(e);
  }
}

/** 로그아웃: 이 폰의 놀이 기록과 계정의 기록은 그대로 둔다 */
export async function signOut(): Promise<void> {
  try {
    await fbSignOut(auth);
  } finally {
    forgetAccount();
    setPending(false);
    setPhase("signedOut");
  }
}

/* ---------- 계정 기록 지우기 ---------- */

/** 계정의 기록을 지운다. keepKid 면 함께 쓰는 진행 기록(kids/main)은 남긴다 */
async function deleteAll(uid: string, keepKid: boolean) {
  const refs: DocumentReference<DocumentData>[] = [];
  const devs = await getDocs(devCol(uid));
  for (const d of devs.docs) {
    const rounds = await getDocs(roundsCol(uid, d.id));
    rounds.docs.forEach((r) => refs.push(r.ref));
    refs.push(dataRef(uid, d.id, "daily"), dataRef(uid, d.id, "events"), d.ref);
  }
  if (!keepKid) refs.push(kidRef(uid));
  for (let i = 0; i < refs.length; i += 400) {
    const b = writeBatch(db);
    refs.slice(i, i + 400).forEach((r) => b.delete(r));
    await b.commit();
  }
}

/** 계정 지우기: 계정에 올린 기록을 모두 지우고 로그인 정보도 지운다. 이 폰의 놀이 기록은 남는다 */
export async function deleteAccount(): Promise<string | null> {
  const user = await currentUser();
  if (!user) {
    forgetAccount();
    setPhase("signedOut");
    return null;
  }
  try {
    await deleteAll(user.uid, false);
  } catch (e) {
    return messageOf(e);
  }
  let msg: string | null = null;
  try {
    await deleteUser(user);
  } catch (e) {
    // 기록은 지웠다. 로그인 정보는 다시 로그인해야 지울 수 있다
    msg = codeOf(e) === "auth/requires-recent-login"
      ? "계정의 기록은 모두 지웠어요. 로그인 정보까지 지우려면 다시 로그인한 뒤 한 번 더 눌러 주세요."
      : messageOf(e);
    await fbSignOut(auth).catch(() => undefined);
  }
  forgetAccount();
  setPending(false);
  setPhase("signedOut");
  return msg;
}

/**
 * 기록 초기화 (로그인한 폰): 계정의 기록과 모든 폰의 기록을 지운다. 다른 폰은 다음에 맞출 때 따라 지운다.
 * localReset 은 이 폰의 기록을 지우는 일 (useProgress.reset). 인터넷이 안 되면 아무것도 지우지 않고 오류 문장
 */
export async function resetAccount(localReset: () => void): Promise<string | null> {
  const s = progressSink();
  const user = await currentUser();
  if (!s || !user) return "로그인이 풀렸어요. 다시 로그인해 주세요.";
  if (!navigator.onLine) return "인터넷에 연결된 뒤에 지워 주세요.";
  const cur = s.get();
  // 초기화해도 남는 놀이 규칙 설정
  const after: Progress = {
    ...s.defaults,
    sessionMin: cur.sessionMin,
    pororoChance: cur.pororoChance,
    cyclePace: cur.cyclePace,
    adventureStops: cur.adventureStops,
    hiddenGames: cur.hiddenGames,
    groupTap: cur.groupTap,
    homeView: cur.homeView,
  };
  const flat = flatten(after);
  const epoch = newEpoch();
  try {
    await setDoc(kidRef(user.uid), pack(flat, {}, 1, epoch));
  } catch (e) {
    return messageOf(e);
  }
  await deleteAll(user.uid, true).catch(() => undefined);
  localReset();
  savePeers({});
  setMeta((m) => {
    m.epoch = epoch;
    m.rev = 1;
    m.base = flat;
    m.stamps = {};
    m.up = { days: {} };
  });
  void syncNow();
  return null;
}

/* ---------- 맞추기 ---------- */

interface Remote {
  epoch: string;
  rev: number;
  lvv: number;
  d: Flat;
  ts: Stamps;
}

function pack(flat: Flat, ts: Stamps, rev: number, epoch: string) {
  return {
    v: 1,
    epoch,
    rev,
    lvv: LEVELS_VERSION,
    json: JSON.stringify({ d: flat, ts }),
    by: getMeta().device,
    app: APP_VERSION,
    at: Date.now(),
  };
}

function unpack(data: DocumentData): Remote {
  let d: Flat = {};
  let ts: Stamps = {};
  try {
    const j = JSON.parse(String(data.json ?? "{}")) as { d?: Flat; ts?: Stamps };
    d = j.d && typeof j.d === "object" ? j.d : {};
    ts = j.ts && typeof j.ts === "object" ? j.ts : {};
  } catch {
    /* 망가진 기록은 빈 것으로 */
  }
  return {
    epoch: String(data.epoch ?? ""),
    rev: Number(data.rev) || 0,
    lvv: Number(data.lvv) || 1,
    d,
    ts,
  };
}

type Outcome =
  | { kind: "same" }
  | { kind: "newer" }
  | { kind: "pending"; remote: Flat }
  | { kind: "wiped"; epoch: string }
  | { kind: "wrote"; flat: Flat; ts: Stamps; rev: number; epoch: string; applyFrom: Flat | null };

/** 함께 쓰는 진행 기록을 맞춘다. 놀이 중이고 다른 폰에서 바뀐 것이 있으면 홈 화면까지 미룬다 */
async function syncProgress(uid: string, depth = 0): Promise<void> {
  const s = progressSink();
  if (!s) return;
  const m = getMeta();
  const L = flatten(s.get());
  const B = m.base ?? flatten(s.defaults);
  const stamps = { ...m.stamps };
  const out = await runTransaction(db, async (tx): Promise<Outcome> => {
    const snap = await tx.get(kidRef(uid));
    if (!snap.exists()) {
      // 이 계정의 첫 폰
      const epoch = m.epoch ?? newEpoch();
      tx.set(kidRef(uid), pack(L, stamps, 1, epoch));
      return { kind: "wrote", flat: L, ts: stamps, rev: 1, epoch, applyFrom: null };
    }
    const R = unpack(snap.data());
    if (R.lvv > LEVELS_VERSION) return { kind: "newer" };
    if (m.epoch && R.epoch !== m.epoch) return { kind: "wiped", epoch: R.epoch };
    const remote = upgradeLevels(R.d, R.lvv);
    if (m.epoch === R.epoch && R.rev === m.rev) {
      // 지난번 뒤로 다른 폰은 바꾼 게 없다: 이 폰에서 바뀐 것만 올린다
      if (changedPaths(B, L).length === 0) return { kind: "same" };
      const merged = merge3(B, L, remote, stamps, R.ts);
      tx.set(kidRef(uid), pack(merged.flat, merged.ts, R.rev + 1, R.epoch));
      return { kind: "wrote", flat: merged.flat, ts: merged.ts, rev: R.rev + 1, epoch: R.epoch, applyFrom: null };
    }
    if (!applyAllowed()) return { kind: "pending", remote };
    const merged = merge3(B, L, remote, stamps, R.ts);
    const changed = changedPaths(remote, merged.flat).length > 0;
    const rev = changed ? R.rev + 1 : R.rev;
    if (changed) tx.set(kidRef(uid), pack(merged.flat, merged.ts, rev, R.epoch));
    return { kind: "wrote", flat: merged.flat, ts: merged.ts, rev, epoch: R.epoch, applyFrom: L };
  });

  switch (out.kind) {
    case "same":
      setPending(false);
      return;
    case "newer":
      // 다른 폰이 새 버전이다. 이 폰도 새 버전으로 바뀌면(홈 화면에서 저절로) 맞춘다
      setPending(true);
      return;
    case "pending": {
      setPending(true);
      const bye = out.remote.byeDay;
      if (typeof bye === "string" && bye >= dayKey() && s.get().byeDay !== bye) emitRemote({ kind: "bye" });
      return;
    }
    case "wiped":
      if (!applyAllowed() || depth > 0) {
        setPending(true);
        return;
      }
      // 다른 폰에서 기록 초기화를 했다: 이 폰도 따라 지운다
      s.wipe();
      savePeers({});
      setMeta((x) => {
        x.epoch = out.epoch;
        x.rev = 0;
        x.base = null;
        x.stamps = {};
        x.up = { days: {} };
      });
      await syncProgress(uid, depth + 1);
      return;
    case "wrote": {
      setMeta((x) => {
        x.epoch = out.epoch;
        x.rev = out.rev;
        x.base = out.flat;
        for (const [k, t] of Object.entries(out.ts)) x.stamps[k] = Math.max(x.stamps[k] ?? 0, t);
      });
      if (out.applyFrom) {
        // 합치는 사이에 이 폰에서 바뀐 것도 살려서 넣는다
        const now = s.get();
        const cur = flatten(now);
        const fin = merge3(out.applyFrom, cur, out.flat, getMeta().stamps, out.ts);
        if (changedPaths(cur, fin.flat).length > 0) s.apply(unflatten(now, fin.flat));
      }
      setPending(false);
      return;
    }
  }
}

function parseJson<T>(data: DocumentData | undefined, fallback: T): T {
  try {
    return data && typeof data.json === "string" ? (JSON.parse(data.json) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** 기록 탭 재료를 올리고, 다른 폰의 것을 내려받는다 */
async function syncStats(uid: string): Promise<void> {
  const m = getMeta();
  const dev = m.device;
  const { daily, events, rounds } = rawStats();
  const batch = writeBatch(db);
  const dailyJson = JSON.stringify(daily);
  const eventsJson = JSON.stringify(events);
  const { hashOf } = await import("./model");
  const dh = hashOf(dailyJson);
  const eh = hashOf(eventsJson);
  if (dh !== m.up.daily) batch.set(dataRef(uid, dev, "daily"), { json: dailyJson });
  if (eh !== m.up.events) batch.set(dataRef(uid, dev, "events"), { json: eventsJson });
  const days: Record<string, string> = {};
  for (const [day, rows] of Object.entries(rounds)) {
    const j = JSON.stringify(rows);
    const h = hashOf(j);
    days[day] = h;
    if (m.up.days[day] !== h) batch.set(roundRef(uid, dev, day), { json: j });
  }
  for (const day of Object.keys(m.up.days)) if (!(day in days)) batch.delete(roundRef(uid, dev, day));
  batch.set(devRef(uid, dev), { label: deviceLabel(), at: Date.now(), play: playInfo(), dh, eh, days, app: APP_VERSION });
  await batch.commit();
  setMeta((x) => {
    x.up = { daily: dh, events: eh, days };
  });

  // 다른 폰
  const snap = await getDocs(devCol(uid));
  const old = getPeers();
  const next: Record<string, Peer> = {};
  await Promise.all(
    snap.docs
      .filter((d) => d.id !== dev)
      .map(async (d) => {
        const info = d.data();
        const prev = old[d.id];
        const pDays: Record<string, string> =
          info.days && typeof info.days === "object" ? (info.days as Record<string, string>) : {};
        const peer: Peer = {
          label: typeof info.label === "string" ? info.label : "다른 기기",
          at: Number(info.at) || 0,
          play: info.play && typeof info.play === "object" ? (info.play as Peer["play"]) : null,
          dh: prev?.dh ?? null,
          eh: prev?.eh ?? null,
          days: { ...(prev?.days ?? {}) },
          daily: prev?.daily ?? {},
          events: prev?.events ?? [],
          rounds: { ...(prev?.rounds ?? {}) },
        };
        const jobs: Promise<void>[] = [];
        if (info.dh && info.dh !== peer.dh) {
          jobs.push(
            getDoc(dataRef(uid, d.id, "daily")).then((x) => {
              peer.daily = parseJson<Record<string, DailyRow>>(x.data(), {});
              peer.dh = String(info.dh);
            }),
          );
        }
        if (info.eh && info.eh !== peer.eh) {
          jobs.push(
            getDoc(dataRef(uid, d.id, "events")).then((x) => {
              const ev = parseJson<StatEvent[]>(x.data(), []);
              peer.events = Array.isArray(ev) ? ev : [];
              peer.eh = String(info.eh);
            }),
          );
        }
        for (const [day, h] of Object.entries(pDays)) {
          if (peer.days[day] === h && peer.rounds[day]) continue;
          jobs.push(
            getDoc(roundRef(uid, d.id, day)).then((x) => {
              const rows = parseJson<RoundRow[]>(x.data(), []);
              peer.rounds[day] = Array.isArray(rows) ? rows : [];
              peer.days[day] = h;
            }),
          );
        }
        await Promise.all(jobs);
        for (const day of Object.keys(peer.rounds)) {
          if (!(day in pDays)) {
            delete peer.rounds[day];
            delete peer.days[day];
          }
        }
        next[d.id] = peer;
      }),
  );
  savePeers(next);
}

/** 한 번 맞춘다 (sync/state.ts 의 syncNow 가 부른다) */
export async function syncOnce(): Promise<void> {
  const user = await currentUser();
  const m = getMeta();
  if (!user) {
    if (m.account) forgetAccount();
    setPhase("signedOut");
    return;
  }
  if (!m.account || m.account.uid !== user.uid) {
    signedIn(user, m.account?.method ?? "email");
    return;
  }
  if (!navigator.onLine) {
    setPhase("offline");
    return;
  }
  setPhase("busy");
  try {
    await syncProgress(user.uid);
    await syncStats(user.uid);
    setMeta((x) => {
      x.lastSync = Date.now();
    });
    setPhase("idle");
  } catch (e) {
    setPhase(offlineError(e) ? "offline" : "error", offlineError(e) ? null : messageOf(e));
  }
}
