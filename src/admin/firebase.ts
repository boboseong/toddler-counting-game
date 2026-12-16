import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from "firebase/firestore/lite";
import { parsePulse } from "../lib/pulseModel";
import { shiftDay, statsDay } from "../lib/stats";
import { EMULATOR, EMULATOR_HOST, FIREBASE_CONFIG } from "../sync/config";
import { cacheClear, cacheGet, cacheSet } from "./cache";
import type { Backend, FeedbackDoc, PulseDoc } from "./types";

/**
 * 관리자 화면의 서버 연결. 놀이 앱과 로그인이 섞이지 않게 Firebase 앱 이름을 따로 쓴다 ("admin").
 * 읽을 수 있는지는 서버 규칙(firebase/firestore.rules 의 isAdmin)이 정한다.
 */

const app = initializeApp(FIREBASE_CONFIG!, "admin");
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

export type AdminUser = Pick<User, "uid" | "email">;

export function watchUser(cb: (user: AdminUser | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email } : null));
}

export async function signInGoogle(): Promise<void> {
  await signInWithPopup(auth, new GoogleAuthProvider());
}

export async function signInEmail(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export function signOutAdmin(): Promise<void> {
  return signOut(auth);
}

function isDenied(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "permission-denied";
}

/** 지금 로그인한 사람이 관리자인지 (규칙이 읽기를 허락하는지) */
export async function checkAdmin(): Promise<boolean> {
  try {
    await getDocs(query(collection(db, "feedback"), limit(1)));
    return true;
  } catch (e) {
    if (isDenied(e)) return false;
    throw e;
  }
}

const PAGE = 1000;

async function readAll(name: string, constraints: QueryConstraint[]): Promise<QueryDocumentSnapshot[]> {
  const out: QueryDocumentSnapshot[] = [];
  let last: QueryDocumentSnapshot | null = null;
  for (;;) {
    const more: QueryConstraint[] = last ? [startAfter(last)] : [];
    const docs: QueryDocumentSnapshot[] = (await getDocs(query(collection(db, name), ...constraints, ...more, limit(PAGE)))).docs;
    out.push(...docs);
    if (docs.length < PAGE) return out;
    last = docs[docs.length - 1];
  }
}

function toPulse(snap: QueryDocumentSnapshot): PulseDoc | null {
  const d = snap.data() as { i?: unknown; d?: unknown; v?: unknown; j?: unknown };
  const p = parsePulse(d.j);
  if (!p || typeof d.i !== "string" || typeof d.d !== "string") return null;
  return { id: d.i, day: d.d, v: typeof d.v === "string" ? d.v : "", p };
}

/** 넣어 둔 것: from 부터 through 까지의 날은 다 받아 두었다 (기기는 지난 7일 치까지만 고쳐 올린다) */
interface PulseCache {
  from: string;
  through: string;
  docs: PulseDoc[];
}
const CACHE_KEY = `pulse:${FIREBASE_CONFIG?.projectId ?? ""}`;
/** 이보다 지난 날은 더 바뀌지 않는다고 보고 넣어 둔다 */
const SETTLED_DAYS = 8;

export const backend: Backend = {
  demo: false,

  async loadPulse(fromDay, fresh) {
    if (fresh) await cacheClear();
    const cached = fresh ? null : await cacheGet<PulseCache>(CACHE_KEY);
    const usable = cached && cached.from <= fromDay && cached.through >= fromDay ? cached : null;
    const since = usable ? usable.through : null;
    const snaps = await readAll("pulse", [
      since ? where("d", ">", since) : where("d", ">=", fromDay),
      orderBy("d"),
    ]);
    const got = snaps.map(toPulse).filter((x): x is PulseDoc => x !== null);
    const all = usable ? [...usable.docs, ...got] : got;
    const settled = shiftDay(statsDay(), SETTLED_DAYS);
    const from = usable ? usable.from : fromDay;
    if (settled >= from) {
      void cacheSet(CACHE_KEY, {
        from,
        through: settled,
        docs: all.filter((x) => x.day <= settled),
      } satisfies PulseCache);
    }
    return all.filter((x) => x.day >= fromDay);
  },

  async loadFeedback() {
    const snaps = await readAll("feedback", [orderBy("t", "desc")]);
    return snaps.map((s) => ({ ...(s.data() as Omit<FeedbackDoc, "id">), id: s.id }));
  },

  async markFeedback(id, patch) {
    await updateDoc(doc(db, "feedback", id), patch);
  },

  async removeFeedback(id) {
    await deleteDoc(doc(db, "feedback", id));
  },

  async removeOld(beforeDay) {
    const [pulse, feedback] = await Promise.all([
      readAll("pulse", [where("d", "<", beforeDay), orderBy("d")]),
      readAll("feedback", [where("d", "<", beforeDay), orderBy("d")]),
    ]);
    const snaps = [...pulse, ...feedback];
    for (let i = 0; i < snaps.length; i += 400) {
      const batch = writeBatch(db);
      for (const s of snaps.slice(i, i + 400)) batch.delete(s.ref);
      await batch.commit();
    }
    await cacheClear();
    return { pulse: pulse.length, feedback: feedback.length };
  },
};
