import { EMULATOR, EMULATOR_HOST, FIREBASE_CONFIG } from "../sync/config";

/**
 * 로그인 없이 서버(Firestore)에 한 장 적는 작은 길. 이름 없는 하루 요약(lib/pulse.ts)과
 * 의견 보내기(lib/feedback.ts)가 쓴다. Firebase 프로그램을 불러오지 않고 요청 하나만 보낸다.
 * 누가 무엇을 쓸 수 있는지는 서버 규칙(firebase/firestore.rules)이 정한다: 쓰기만 되고 읽기는 관리자만.
 */

/** 개발 서버(npm run dev)에서는 진짜 서버에 올리지 않는다 (연습용 서버를 쓸 때는 올린다) */
export const REMOTE_READY = FIREBASE_CONFIG !== null && (EMULATOR || !import.meta.env.DEV);

function base(): string {
  const project = FIREBASE_CONFIG?.projectId ?? "";
  const host = EMULATOR ? `http://${EMULATOR_HOST}:8080` : "https://firestore.googleapis.com";
  return `${host}/v1/projects/${project}/databases/(default)/documents`;
}

function withKey(url: string): string {
  const key = FIREBASE_CONFIG?.apiKey;
  return !EMULATOR && key ? `${url}${url.includes("?") ? "&" : "?"}key=${encodeURIComponent(key)}` : url;
}

type Plain = string | number | boolean;

function fields(data: Record<string, Plain>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] =
      typeof v === "string"
        ? { stringValue: v }
        : typeof v === "boolean"
          ? { booleanValue: v }
          : Number.isInteger(v)
            ? { integerValue: String(v) }
            : { doubleValue: v };
  }
  return { fields: out };
}

export type SendResult = "ok" | "exists" | "denied" | "offline";

async function send(url: string, init: RequestInit): Promise<SendResult> {
  if (!REMOTE_READY) return "offline";
  try {
    const res = await fetch(withKey(url), init);
    if (res.ok) return "ok";
    if (res.status === 409) return "exists";
    if (res.status === 400 || res.status === 403) return "denied";
    return "offline";
  } catch {
    return "offline";
  }
}

const JSON_HEADERS = { "Content-Type": "application/json" };

/** 문서를 통째로 적는다 (있으면 바꾼다). keepalive: 화면이 꺼지는 중에도 끝까지 보낸다 */
export function putDoc(path: string, data: Record<string, Plain>, keepalive = false): Promise<SendResult> {
  return send(`${base()}/${path}`, { method: "PATCH", headers: JSON_HEADERS, body: JSON.stringify(fields(data)), keepalive });
}

/** 새 문서를 만든다. 같은 번호가 이미 있으면 "exists" */
export function createDoc(collection: string, id: string, data: Record<string, Plain>): Promise<SendResult> {
  return send(`${base()}/${collection}?documentId=${encodeURIComponent(id)}`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(fields(data)),
  });
}

export function deleteDoc(path: string): Promise<SendResult> {
  return send(`${base()}/${path}`, { method: "DELETE" });
}

/** 추측할 수 없는 번호 (글자 22개, 128비트) */
export function secretId(): string {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const bytes = new Uint8Array(22);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => abc[b & 63]).join("");
}
