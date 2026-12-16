import type { FirebaseOptions } from "firebase/app";

/**
 * 부모님 계정(다른 폰에서 기록 이어보기)에 쓰는 Firebase 프로젝트.
 * 이 값은 앱과 함께 공개돼도 되는 값이다 (누가 무엇을 읽고 쓸 수 있는지는 Firestore 규칙이 정한다).
 * null 이면 계정 탭이 "준비 중" 으로 나온다.
 */
const PROJECT: FirebaseOptions | null = {
  apiKey: "AIzaSyDKMOFY0RCSPV-gqUXyGMo0SCp5NfnfzOI",
  authDomain: "sutja-nori.firebaseapp.com",
  projectId: "sutja-nori",
  storageBucket: "sutja-nori.firebasestorage.app",
  messagingSenderId: "900527664600",
  appId: "1:900527664600:web:988751b72cc8316b3896ad",
};

/**
 * 시험용: VITE_FIREBASE_EMULATOR=1 로 빌드하면 이 컴퓨터의 Firebase 에뮬레이터(연습용 서버)를 쓴다
 * (Auth 9099, Firestore 8080, 프로젝트 demo-sutja-nori)
 */
export const EMULATOR = import.meta.env.VITE_FIREBASE_EMULATOR === "1";

export const FIREBASE_CONFIG: FirebaseOptions | null = EMULATOR
  ? { apiKey: "demo-key", authDomain: "demo-sutja-nori.firebaseapp.com", projectId: "demo-sutja-nori", appId: "demo" }
  : PROJECT;

export const EMULATOR_HOST = (import.meta.env.VITE_FIREBASE_EMULATOR_HOST as string | undefined) ?? "127.0.0.1";
