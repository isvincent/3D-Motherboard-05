# 電腦主機板 3D 互動拆解與原理實驗室

> 主機板 3D 原理實驗室：POST 除錯燈號、DDR5 通道組態、負載時脈與熱像儀、X-Ray 透視、三種資料流示範動畫與隨堂測驗。

![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8?logo=pwa&logoColor=white)
![RWD](https://img.shields.io/badge/RWD-mobile%20%7C%20tablet%20%7C%20desktop-0ea5e9)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=three.js&logoColor=white)
![No build](https://img.shields.io/badge/build-none-22c55e)

純前端、免安裝、免建置的 **3D 互動教材**。上傳到 GitHub 並開啟 GitHub Pages 後即可在電腦、平板、手機上使用，也能「安裝」成 App 並離線開啟。

## ✨ 功能特色

- ⚡ **開機與 POST 除錯**：電源開關、重跑 POST、Debug LED 燈號
- 🧠 **DDR5 插槽組態實驗**：雙通道 (A2+B2)、單通道、拔除測試
- 📈 **負載時脈與熱像儀**：待機／文書／遊戲／壓測與手動時脈 1.8–5.6 GHz
- 🩻 **立體拆解與 X-Ray 透視**
- 🎬 **三種核心流程示範動畫**：開機 POST、遊戲載入與圖形運算、周邊輸入與南橋溝通
- 🖥️ **三座 3D 監控螢幕**：即時溫度曲線、示波器時脈、匯流排狀態
- 🗣️ **語音導覽／音效／3D 標籤開關**
- 📝 **5 題隨堂測驗**：答題後可一鍵聚焦對應 3D 零件

## 🖱️ 操作方式

| 裝置 | 旋轉 | 縮放 | 平移 | 選取 |
|------|------|------|------|------|
| 桌機 | 左鍵拖曳 | 滾輪 | 右鍵拖曳 | 點擊零件 |
| 手機／平板 | 單指拖曳 | 雙指捏合 | 雙指拖曳 | 輕觸零件 |

## 📁 專案結構

```
03-motherboard-principle-lab/
├── index.html              # 首頁（3D 教材主程式）
├── manifest.webmanifest    # PWA 應用程式資訊（名稱、圖示、主題色）
├── sw.js                   # Service Worker（離線快取）
├── css/
│   └── enhance.css         # RWD 與 PWA 增強樣式（安全區域、橫向、觸控、無障礙）
├── js/
│   └── pwa.js              # SW 註冊、安裝按鈕、離線／更新提示、WebGL 檢查
├── icons/
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-maskable-512.png
│   └── apple-touch-icon.png
├── .nojekyll               # 讓 GitHub Pages 直接提供靜態檔
└── README.md
```

## 🚀 部署到 GitHub Pages

1. 在 GitHub 建立新的儲存庫（例如 `03-motherboard-principle-lab`）。
2. 將本資料夾**內的所有檔案**上傳到儲存庫根目錄（可直接拖曳上傳，或使用下列指令）：
   ```bash
   cd 03-motherboard-principle-lab
   git init
   git add .
   git commit -m "Initial commit: 主機板原理實驗室 PWA"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/03-motherboard-principle-lab.git
   git push -u origin main
   ```
3. 到儲存庫 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`／`/(root)`，按 **Save**。
4. 約 1 分鐘後即可透過 `https://<你的帳號>.github.io/03-motherboard-principle-lab/` 開啟。

> ⚠️ Service Worker 只能在 **HTTPS** 或 `localhost` 下運作；直接雙擊開啟 `index.html`（`file://`）時 3D 教材仍可使用，但不會啟用離線功能。

## 💻 本機預覽

```bash
# 任選一種
python -m http.server 8080
npx serve .
```

再以瀏覽器開啟 <http://localhost:8080/>。

## 📱 PWA 說明

- **安裝**：Chrome／Edge 網址列右側的安裝圖示，或頁面上方的「📲 安裝 App」按鈕；iPhone／iPad 請用 Safari「分享 → 加入主畫面」。
- **離線使用**：第一次連線開啟後，頁面、圖示與 CDN 函式庫（Three.js、GSAP、Tone.js、Tailwind、字型）都會被快取，之後離線也能開啟。
- **更新版本**：修改 `index.html` 後，請同步把 `sw.js` 中的 `CACHE_VERSION` 改成新版本號（例如 `v1.0.0` → `v1.0.1`），使用者重新整理即會取得新版。

## 📐 RWD 響應式設計

| 斷點 | 版面 |
|------|------|
| < 640px（手機直向） | 控制面板改為可收合抽屜／底部面板，資訊卡與動畫橫幅避開重疊，觸控按鈕加大至 40px |
| 640–1023px（平板） | 面板與資訊卡分列左右，自動縮窄避免遮擋 |
| ≥ 1024px（桌機） | 控制台常駐，完整 HUD 與說明卡 |
| 高度 ≤ 540px 橫向 | 隱藏操作提示、壓縮面板高度，讓 3D 畫面最大化 |

另支援：iPhone 瀏海／Home 指示條安全區域 (`env(safe-area-inset-*)`)、動態視窗高度 `100dvh`、`prefers-reduced-motion` 減少動態效果、鍵盤焦點外框、手機降低渲染像素比以提升 FPS。

## 🧰 使用技術

Three.js 0.160 (ES Module + import map) · OrbitControls · GSAP 3.12.5 · Tone.js 14.8.49 · Tailwind CSS 3.4 (Play CDN)

## 🌐 瀏覽器支援

最新版 Chrome、Edge、Firefox、Safari（iOS 15+）。需支援 WebGL。

## 📄 授權

本教材供教學使用。若要公開分享，請自行加入合適的授權條款（例如 MIT 或 CC BY-NC-SA 4.0）。
