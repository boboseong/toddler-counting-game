import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// ?gallery : 자체 제작 그림 모음 (따로 받는 조각이라 놀이 화면에는 영향 없음)
const Gallery = lazy(() => import("./dev/Gallery"));
const showGallery = new URLSearchParams(window.location.search).has("gallery");

// 음성 파일의 긴 쉼을 줄이면서(1.38.1) 저장소 이름을 voice-2 로 바꿨다. 기기에 남은 옛 저장소를 지운다
if ("caches" in window) void caches.delete("voice").catch(() => undefined);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {showGallery ? (
      <Suspense fallback={null}>
        <Gallery />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
);
