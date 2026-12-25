import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// GitHub Pages 프로젝트 사이트는 /<repo>/ 아래에 배포된다.
const base = process.env.BASE_PATH ?? "/toddler-counting-game/";

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 새 버전은 받아 두기만 하고, 놀이 중이 아닐 때(홈 화면) 앱이 직접 바꾼다 (src/hooks/useAppUpdate.ts)
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["apple-touch-icon.png", "favicon.png"],
      manifest: {
        name: "숫자 놀이터 - 아기와 함께 수 세기",
        short_name: "숫자 놀이터",
        description: "두세 살 아이와 함께하는 한국어 수 세기 놀이",
        lang: "ko",
        display: "fullscreen",
        orientation: "any",
        background_color: "#e0f2fe",
        theme_color: "#bae6fd",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // 처음 설치한 탭도 새로고침 없이 저장된 놀이를 꺼내 쓴다. 업데이트는 기존처럼 홈에서만 승인한다.
        clientsClaim: true,
        // 자주 나오는 짧은 음성(c-*)은 앱과 함께 미리 받는다. 나머지(x-*)는 한 번 들으면 캐시
        globPatterns: ["**/*.{js,css,html,png,svg,ico,webmanifest}", "voice/c-*.mp3"],
        // 관리자 화면(admin.html)과 개인정보 처리방침은 놀이 앱과 함께 미리 받지 않는다
        globIgnores: ["admin.html", "privacy.html", "assets/admin-*", "assets/demo-*", "assets/firebase-*"],
        // 앱이 설치돼 있어도 이 두 주소는 놀이 화면 대신 제 페이지가 열리게 한다
        navigateFallbackDenylist: [/\/admin\.html/, /\/privacy\.html/],
        runtimeCaching: [
          {
            urlPattern: /\/voice\/x-[^/]+\.mp3$/,
            handler: "CacheFirst",
            options: {
              // 이미 받은 음성 파일의 내용을 바꾸면 번호를 올린다 (이름이 같아서 기기에 옛 파일이 남는다). main.tsx 가 옛 저장소를 지운다
              cacheName: "voice-2",
              expiration: { maxEntries: 3000, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // 폰트는 한 번 받으면 오프라인에서도 쓰이도록 런타임 캐시
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      // 놀이 앱과 관리자 화면, 두 페이지
      input: {
        main: path.resolve(__dirname, "index.html"),
        admin: path.resolve(__dirname, "admin.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
