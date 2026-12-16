import { useSyncExternalStore } from "react";
import type { Progress } from "../hooks/useProgress";
import type { RoundRow, DailyRow, StatEvent } from "../lib/stats";
import { FIREBASE_CONFIG } from "./config";
import { changedPaths, flatten, type Flat, type Stamps } from "./model";

/**
 * 부모님 계정으로 기록을 맞추는 일 가운데 앱에 늘 들어 있는 작은 부분:
 * 이 폰의 번호, 맞춘 상태, 다른 폰의 기록 사본, 언제 맞출지.
 * Firebase 를 쓰는 큰 부분(cloud.ts)은 로그인한 폰에서만 따로 불러온다.
 */

const META_KEY = "sutja-nori-sync-v1";
const PEERS_KEY = "sutja-nori-peer-v1";

export type SignInMethod = "google" | "email";

export interface Account {
  uid: string;
  email: string | null;
  method: SignInMethod;
}

/** 이 폰이 기억하는 맞춘 상태 */
export interface Meta {
  /** 이 폰의 번호 (이름 없는 무작위 글자) */
  device: string;
  /** 칸마다 이 폰에서 마지막으로 바뀐 때 */
  stamps: Stamps;
  account: Account | null;
  /** 계정 기록의 세대 (계정 전체를 지우면 바뀐다) */
  epoch: string | null;
  /** 마지막으로 맞춘 계정 기록의 판 번호 */
  rev: number;
  /** 마지막으로 맞춘 계정 기록 (세 갈래 합치기의 base) */
  base: Flat | null;
  /** 마지막으로 다 맞춘 때 (ms) */
  lastSync: number;
  /** 올려 둔 기록 탭 재료의 해시 (같으면 다시 올리지 않는다) */
  up: { daily?: string; events?: string; days: Record<string, string> };
}

/** 다른 폰이 이 폰에서 하루 논 시간 (함께 세는 놀이 시간) */
export interface PlayInfo {
  day: string;
  ms: number;
  /** 이 시간이 어느 잠금 풀기(playReset) 뒤부터인지 */
  from: number;
}

/** 다른 폰의 기록 사본 (기록 탭과 함께 세는 놀이 시간에 쓴다) */
export interface Peer {
  label: string;
  /** 그 폰이 마지막으로 맞춘 때 (ms) */
  at: number;
  play: PlayInfo | null;
  dh: string | null;
  eh: string | null;
  days: Record<string, string>;
  daily: Record<string, DailyRow>;
  events: StatEvent[];
  rounds: Record<string, RoundRow[]>;
}

function randomId(n: number): string {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

export function newEpoch(): string {
  return randomId(10);
}

function freshMeta(device = randomId(8)): Meta {
  return { device, stamps: {}, account: null, epoch: null, rev: 0, base: null, lastSync: 0, up: { days: {} } };
}

function loadMeta(): Meta {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const m = JSON.parse(raw) as Partial<Meta>;
      if (typeof m.device === "string" && m.device) {
        return {
          ...freshMeta(m.device),
          ...m,
          stamps: m.stamps && typeof m.stamps === "object" ? m.stamps : {},
          up: m.up && typeof m.up === "object" ? { ...m.up, days: m.up.days ?? {} } : { days: {} },
        } as Meta;
      }
    }
  } catch {
    /* ignore */
  }
  const m = freshMeta();
  saveMetaNow(m);
  return m;
}

function saveMetaNow(m: Meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
}

let meta: Meta | null = null;

export function getMeta(): Meta {
  if (!meta) meta = loadMeta();
  return meta;
}

export function setMeta(edit: (m: Meta) => void) {
  const m = getMeta();
  edit(m);
  saveMetaNow(m);
  emit();
}

/** 계정과 맞춘 것을 잊는다 (로그아웃 · 계정 지우기). 이 폰의 놀이 기록은 그대로 둔다 */
export function forgetAccount() {
  setMeta((m) => {
    m.account = null;
    m.epoch = null;
    m.rev = 0;
    m.base = null;
    m.lastSync = 0;
    m.up = { days: {} };
  });
  savePeers({});
}

/* ---------- 다른 폰의 기록 사본 ---------- */

let peers: Record<string, Peer> | null = null;

export function getPeers(): Record<string, Peer> {
  if (peers) return peers;
  try {
    const raw = localStorage.getItem(PEERS_KEY);
    const p = raw ? (JSON.parse(raw) as Record<string, Peer>) : {};
    peers = p && typeof p === "object" && !Array.isArray(p) ? p : {};
  } catch {
    peers = {};
  }
  return peers;
}

export function savePeers(next: Record<string, Peer>) {
  peers = next;
  try {
    if (Object.keys(next).length === 0) localStorage.removeItem(PEERS_KEY);
    else localStorage.setItem(PEERS_KEY, JSON.stringify(next));
  } catch {
    /* 저장 공간이 모자라면 사본은 이번 실행 동안만 쓴다 */
  }
  emit();
}

/** 다른 폰들에서 day 날 논 시간 (잠금을 푼 뒤부터, from 이 같은 것만) */
export function peerPlayMs(day: string, from: number): number {
  if (!getMeta().account) return 0;
  let ms = 0;
  for (const p of Object.values(getPeers())) {
    if (p.play && p.play.day === day && p.play.from === from && p.play.ms > 0) ms += p.play.ms;
  }
  return ms;
}

/* ---------- 상태 (계정 탭에 보여 줄 것) ---------- */

export type Phase =
  /** Firebase 설정이 아직 없다 */
  | "unconfigured"
  | "signedOut"
  | "busy"
  | "idle"
  | "offline"
  | "error";

export interface SyncStatus {
  phase: Phase;
  account: Account | null;
  lastSync: number;
  /** 다른 폰들 (이름, 마지막으로 맞춘 때) */
  peers: { device: string; label: string; at: number }[];
  device: string;
  /** 마지막 오류 (한국어 문장) */
  error: string | null;
  /** 놀이 중이라 홈 화면에서 합칠 것이 남아 있다 */
  pending: boolean;
}

let phase: Phase = FIREBASE_CONFIG ? "idle" : "unconfigured";
let lastError: string | null = null;
let pending = false;
let snapshot: SyncStatus | null = null;
const listeners = new Set<() => void>();

function emit() {
  snapshot = null;
  listeners.forEach((l) => l());
}

export function setPhase(p: Phase, error: string | null = null) {
  phase = p;
  lastError = error;
  emit();
}

export function setPending(p: boolean) {
  if (pending === p) return;
  pending = p;
  emit();
}

export function getStatus(): SyncStatus {
  if (snapshot) return snapshot;
  const m = getMeta();
  const ps = getPeers();
  snapshot = {
    phase: !FIREBASE_CONFIG ? "unconfigured" : !m.account ? (phase === "busy" ? "busy" : "signedOut") : phase,
    account: m.account,
    lastSync: m.lastSync,
    peers: Object.entries(ps)
      .map(([device, p]) => ({ device, label: p.label, at: p.at }))
      .sort((a, b) => b.at - a.at),
    device: m.device,
    error: lastError,
    pending,
  };
  return snapshot;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, getStatus, getStatus);
}

/** 이 폰의 이름 (다른 폰의 기록 탭 · 계정 탭에 보인다) */
export function deviceLabel(): string {
  const ua = navigator.userAgent;
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "아이패드";
  if (/iPhone|iPod/.test(ua)) return "아이폰";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "안드로이드 폰" : "안드로이드 태블릿";
  return "컴퓨터";
}

/* ---------- 진행 기록과 이어지는 곳 ---------- */

/** useProgress 가 건네주는 것 */
export interface ProgressSink {
  get(): Progress;
  /** 합친 기록을 이 폰에 넣는다 (이 폰에서 바꾼 것으로 치지 않는다) */
  apply(next: Partial<Progress>): void;
  /** 계정 전체를 지운 것을 따라 이 폰의 기록도 지운다 (설정은 남긴다) */
  wipe(): void;
  /** 처음 상태 (처음 맞출 때의 base) */
  defaults: Progress;
}

let sink: ProgressSink | null = null;

export function registerProgress(s: ProgressSink) {
  sink = s;
  if (getMeta().account) scheduleSync(1500);
}

export function progressSink(): ProgressSink | null {
  return sink;
}

/**
 * 진행 기록이 바뀌었다 (useProgress 가 저장할 때마다): 바뀐 칸에 지금 시각을 적는다.
 * 계정에서 합쳐 넣은 것(fromRemote)은 이 폰에서 바꾼 것으로 치지 않는다
 */
export function noteLocal(prev: Progress, next: Progress, fromRemote: boolean) {
  if (prev === next) return;
  const changed = changedPaths(flatten(prev), flatten(next));
  if (changed.length === 0) return;
  const m = getMeta();
  if (!fromRemote) {
    const now = Date.now();
    for (const k of changed) m.stamps[k] = now;
    saveMetaNow(m);
    if (m.account) scheduleSync(SOON_MS);
  }
}

/* ---------- 언제 맞출지 ---------- */

/** 무언가 바뀐 뒤 이만큼 지나면 맞춘다 */
const SOON_MS = 20_000;
/** 켜 두는 동안 이만큼마다 맞춘다 (다른 폰의 놀이 시간 · 잠금을 알려고) */
const EVERY_MS = 60_000;

let canApply = false;
let timer: number | null = null;
let running = false;
let again = false;

type Cloud = typeof import("./cloud");
let cloudMod: Cloud | null = null;
let cloudLoading: Promise<Cloud> | null = null;

/** Firebase 부분을 불러온다 (계정 탭을 열 때 미리 불러 두면 로그인 창이 바로 뜬다) */
export function loadCloud(): Promise<Cloud> {
  if (cloudMod) return Promise.resolve(cloudMod);
  cloudLoading ??= import("./cloud").then((m) => {
    cloudMod = m;
    return m;
  });
  return cloudLoading;
}

export function loadedCloud(): Cloud | null {
  return cloudMod;
}

/** 홈 화면처럼 합친 기록을 넣어도 아이가 헷갈리지 않는 때인지 (App 이 알려 준다) */
export function setCanApply(v: boolean) {
  const rising = v && !canApply;
  canApply = v;
  if (rising && getMeta().account && (pending || Date.now() - getMeta().lastSync > 15_000)) scheduleSync(800);
}

export function applyAllowed(): boolean {
  return canApply;
}

export function scheduleSync(ms: number) {
  if (!FIREBASE_CONFIG || !getMeta().account) return;
  if (timer !== null) {
    window.clearTimeout(timer);
  }
  timer = window.setTimeout(() => {
    timer = null;
    void syncNow();
  }, ms);
}

/** 지금 맞춘다 (이미 맞추는 중이면 끝난 뒤 한 번 더) */
export async function syncNow(): Promise<void> {
  if (!FIREBASE_CONFIG || !getMeta().account) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    const cloud = await loadCloud();
    await cloud.syncOnce();
  } finally {
    running = false;
    if (again) {
      again = false;
      scheduleSync(500);
    } else if (getMeta().account) {
      scheduleSync(EVERY_MS);
    }
  }
}

/* ---------- 다른 폰에서 온 소식 ---------- */

type RemoteEvent = { kind: "bye" };
const remoteListeners = new Set<(e: RemoteEvent) => void>();

/** 다른 폰에서 "오늘은 여기까지" 가 나왔다 (놀이 중이라 아직 합치지 못했을 때) */
export function onRemote(l: (e: RemoteEvent) => void) {
  remoteListeners.add(l);
  return () => {
    remoteListeners.delete(l);
  };
}

export function emitRemote(e: RemoteEvent) {
  remoteListeners.forEach((l) => l(e));
}

if (typeof window !== "undefined") {
  // 화면이 꺼질 때 · 다시 켜질 때 · 인터넷이 돌아올 때
  document.addEventListener("visibilitychange", () => {
    if (!getMeta().account) return;
    if (document.visibilityState === "hidden") void syncNow();
    else scheduleSync(1000);
  });
  window.addEventListener("online", () => {
    if (getMeta().account) scheduleSync(1000);
  });
}
