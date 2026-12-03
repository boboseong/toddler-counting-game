import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";

/*
 * 새 버전 바꾸기.
 * 폰에 깔아 둔 앱은 뒤로 갔다가 돌아와도 페이지를 다시 열지 않아서, 브라우저가 새 버전을 확인하지 않는다.
 * 그래서 앱이 다시 화면에 나올 때(그리고 켜 둔 동안 30분마다) 새 버전이 있는지 직접 물어본다.
 * 새 버전을 다 받으면 바로 바꾸지 않고 기다렸다가, 홈 화면에 있을 때(놀이 중이 아닐 때) 다시 열어 바꾼다.
 * 바꾼 뒤에는 홈 위에 "새 버전" 표시를 잠깐 띄운다.
 */

/** 새 버전으로 바꾸려고 다시 열었다는 표시 (다시 연 뒤에 "새 버전" 알림을 띄운다) */
const UPDATED_KEY = "sutja-nori-updated";
/** 켜 둔 채로 있을 때 새 버전을 확인하는 간격 */
const CHECK_EVERY_MS = 30 * 60_000;

let applyUpdate: ((reload?: boolean) => Promise<void>) | null = null;
let registration: ServiceWorkerRegistration | undefined;
const readyListeners = new Set<() => void>();
let updateReady = false;

function checkForUpdate() {
  if (document.hidden || !navigator.onLine || !registration) return;
  registration.update().catch(() => {
    /* 네트워크가 안 되면 다음에 다시 */
  });
}

/** 한 번만 등록한다 (StrictMode 에서 effect 가 두 번 돌아도) */
function ensureRegistered() {
  if (applyUpdate) return;
  applyUpdate = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateReady = true;
      readyListeners.forEach((f) => f());
    },
    onRegisteredSW(_url, r) {
      registration = r;
    },
  });
  document.addEventListener("visibilitychange", checkForUpdate);
  window.addEventListener("online", checkForUpdate);
  window.setInterval(checkForUpdate, CHECK_EVERY_MS);
}

function takeUpdatedFlag(): boolean {
  try {
    const v = sessionStorage.getItem(UPDATED_KEY);
    sessionStorage.removeItem(UPDATED_KEY);
    return v === "1";
  } catch {
    return false;
  }
}

/**
 * safe: 지금 바꿔도 되는지 (홈 화면이고, 창이나 놀이 전환 화면이 떠 있지 않을 때).
 * 돌려주는 값: 방금 새 버전으로 바꾸고 다시 열렸는지 (알림을 띄울지)
 */
export function useAppUpdate(safe: boolean): boolean {
  const [ready, setReady] = useState(updateReady);
  const [justUpdated] = useState(takeUpdatedFlag);
  const applying = useRef(false);

  useEffect(() => {
    ensureRegistered();
    const onReady = () => setReady(true);
    readyListeners.add(onReady);
    if (updateReady) setReady(true);
    return () => {
      readyListeners.delete(onReady);
    };
  }, []);

  useEffect(() => {
    if (!ready || !safe || applying.current) return;
    // 홈에 막 돌아온 순간에는 조금 기다린다 (그 사이 다른 놀이를 누르면 다음 기회에)
    const t = window.setTimeout(() => {
      applying.current = true;
      try {
        sessionStorage.setItem(UPDATED_KEY, "1");
      } catch {
        /* 알림만 못 띄울 뿐 */
      }
      // 기다리던 새 버전을 켜고, 새 버전이 화면을 맡으면 저절로 다시 열린다
      void applyUpdate?.(true);
      // 혹시 다시 열리지 않으면 표시를 지우고 다음 기회에 다시 해 본다
      window.setTimeout(() => {
        applying.current = false;
        takeUpdatedFlag();
      }, 10_000);
    }, 800);
    return () => window.clearTimeout(t);
  }, [ready, safe]);

  return justUpdated;
}
