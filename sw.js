/* =========================================================================
   Service Worker — 電腦主機板 3D 互動拆解與原理實驗室
   策略：
   - 頁面 (HTML)：Network First，離線時改用快取
   - 本站靜態檔：Cache First，背景更新
   - CDN（Three.js / GSAP / Tone.js / Tailwind / Google Fonts）：Stale-While-Revalidate
   更新教材時，請修改 CACHE_VERSION 讓使用者取得新版。
   ========================================================================= */
const CACHE_PREFIX = '03-motherboard-principle-lab-';
const CACHE_VERSION = `${CACHE_PREFIX}v1.0.0`;
const PRECACHE = `${CACHE_VERSION}-precache`;
const RUNTIME = `${CACHE_VERSION}-runtime`;

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/enhance.css",
  "./js/pwa.js",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

const CDN_ASSETS = [
  "https://cdn.tailwindcss.com/3.4.16",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js",
  "https://unpkg.com/three@0.160.0/build/three.module.js",
  "https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js",
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap"
];

const CDN_HOSTS = [
  'cdn.tailwindcss.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com',
  'fonts.googleapis.com', 'fonts.gstatic.com'
];

// 先嘗試 CORS 抓取；若 CDN 未提供 CORS 標頭（如 Tailwind Play CDN）則改存 opaque 回應
async function cacheCdn(cache, url) {
  try {
    const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (res.ok) return cache.put(url, res);
  } catch (e) { /* fall through */ }
  try {
    const res = await fetch(url, { mode: 'no-cors' });
    return cache.put(url, res);
  } catch (e) { /* 離線安裝時略過 */ }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PRECACHE);
    await cache.addAll(APP_SHELL);
    await Promise.allSettled(CDN_ASSETS.map((u) => cacheCdn(cache, u)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // 只清除「本 App」的舊版快取；同一個 github.io 網域下其他教材的快取不受影響
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME);
  try {
    const res = await fetch(request);
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  } catch (e) {
    return (await caches.match(request, { ignoreSearch: true })) ||
           (await caches.match('./index.html')) ||
           new Response('<h1>目前離線</h1><p>請連線後重新整理。</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) (await caches.open(RUNTIME)).put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(RUNTIME);
  const cached = await caches.match(request);
  const network = fetch(request).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
    return res;
  }).catch(() => cached);
  if (cached) {
    event.waitUntil(network.then(() => undefined));
    return cached;
  }
  return network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(event));
  }
});
