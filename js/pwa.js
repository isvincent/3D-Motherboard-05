/* =========================================================================
   PWA 啟用腳本：Service Worker 註冊、安裝按鈕、離線／更新提示、WebGL 檢查
   ========================================================================= */
(() => {
  'use strict';
  const scriptEl = document.currentScript;
  const installBefore = scriptEl ? scriptEl.dataset.installBefore : '';

  // ---------- 提示訊息 ----------
  let toastEl = null, toastTimer = 0;
  function showToast(msg, { duration = 3200, actionText = '', onAction = null } = {}) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pwa-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = msg;
    toastEl.appendChild(span);
    if (actionText && onAction) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionText;
      b.addEventListener('click', onAction);
      toastEl.appendChild(b);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'pwa-toast-close';
    close.setAttribute('aria-label', '關閉提示');
    close.textContent = '✕';
    close.addEventListener('click', () => toastEl.classList.remove('show'));
    toastEl.appendChild(close);
    requestAnimationFrame(() => toastEl.classList.add('show'));
    clearTimeout(toastTimer);
    if (duration > 0) toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  // ---------- WebGL 支援檢查 ----------
  try {
    const c = document.createElement('canvas');
    const ok = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    if (!ok) showToast('⚠️ 此瀏覽器不支援 WebGL，3D 場景無法顯示，請改用最新版 Chrome／Edge／Safari。', { duration: 0 });
  } catch (e) { /* ignore */ }

  // ---------- Service Worker ----------
  const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if ('serviceWorker' in navigator && secure) {
    // 只有「原本已由舊版 SW 控制」時才提示更新，首次安裝不提示
    const hadController = !!navigator.serviceWorker.controller;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'activated' && hadController) {
              showToast('🔄 教材已更新到新版本', { duration: 8000, actionText: '重新整理', onAction: () => location.reload() });
            }
          });
        });
      }).catch((err) => console.warn('[PWA] Service Worker 註冊失敗：', err));
    });
  }

  // ---------- 安裝按鈕 (Chrome / Edge / Android) ----------
  let deferredPrompt = null;
  const installBtn = document.createElement('button');
  installBtn.type = 'button';
  installBtn.className = 'pwa-install-btn';
  installBtn.hidden = true;
  installBtn.title = '安裝為 App，可離線開啟';
  installBtn.innerHTML = '<span aria-hidden="true">📲</span><span>安裝 App</span>';
  const ref = installBefore ? document.querySelector(installBefore) : null;
  if (ref && ref.parentNode) ref.parentNode.insertBefore(installBtn, ref);
  else { installBtn.style.cssText = 'position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:60'; document.body.appendChild(installBtn); }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) { /* ignore */ }
    deferredPrompt = null;
    installBtn.hidden = true;
  });
  window.addEventListener('appinstalled', () => {
    installBtn.hidden = true;
    showToast('✅ 已安裝到裝置，之後可從主畫面離線開啟');
  });

  // ---------- iOS Safari：提示「加入主畫面」 ----------
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (isIOS && !standalone) {
    let shown = false;
    try { shown = sessionStorage.getItem('pwa-ios-hint') === '1'; } catch (e) { /* ignore */ }
    if (!shown) {
      setTimeout(() => showToast('📲 iPhone／iPad：點 Safari「分享」→「加入主畫面」即可安裝離線使用', { duration: 7000 }), 4000);
      try { sessionStorage.setItem('pwa-ios-hint', '1'); } catch (e) { /* ignore */ }
    }
  }

  // ---------- RWD：量測標頭實際高度（手機上按鈕可能換行），供 CSS 定位面板 ----------
  const header = document.querySelector('header');
  if (header) {
    const syncHeader = () => document.documentElement.style.setProperty(
      '--header-bottom', Math.ceil(header.getBoundingClientRect().bottom) + 'px');
    syncHeader();
    if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(header);
    window.addEventListener('resize', syncHeader);
  }

  // ---------- 網路狀態 ----------
  window.addEventListener('offline', () => showToast('📴 目前離線：已快取的教材內容仍可使用'));
  window.addEventListener('online', () => showToast('🌐 網路已恢復連線'));
})();
