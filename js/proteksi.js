// Proteksi dasar: mempersulit pengguna awam membuka Inspect / DevTools / View Source.
// CATATAN: ini hanya penghalang (deterrent). Kode & data di browser tetap bisa diakses
// oleh orang yang berpengalaman. Jangan simpan rahasia (password, token) di sisi klien.
(function () {
  'use strict';

  // Matikan sementara dengan menambah ?dev=1 pada URL (untuk Anda sendiri saat debugging)
  try { if (/[?&]dev=1\b/.test(location.search)) return; } catch (e) {}

  // 1. Blok klik kanan
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); }, true);

  // 2. Blok drag gambar/teks
  document.addEventListener('dragstart', function (e) { e.preventDefault(); }, true);

  // 3. Blok shortcut keyboard
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var ctrl = e.ctrlKey || e.metaKey;
    var block =
      e.keyCode === 123 || k === 'f12' ||                                   // F12
      (ctrl && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) > -1) ||       // Ctrl+Shift+I/J/C/K
      (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) > -1) ||    // Cmd+Opt+I/J/C/U (Mac)
      (ctrl && ['u', 's'].indexOf(k) > -1);                                 // Ctrl+U (source), Ctrl+S
    if (block) { e.preventDefault(); e.stopPropagation(); return false; }
  }, true);

  // 4. Deteksi DevTools terbuka (khusus desktop) lalu tutup tampilan dengan overlay
  var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  var overlay = null;

  function showOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111;' +
      'display:flex;align-items:center;justify-content:center;text-align:center;' +
      'font:600 18px/1.5 system-ui,sans-serif;padding:24px';
    overlay.textContent = 'Tutup Developer Tools untuk melanjutkan.';
    document.documentElement.appendChild(overlay);
  }
  function hideOverlay() {
    if (overlay) { overlay.remove(); overlay = null; }
  }

  function devtoolsOpen() {
    var wGap = window.outerWidth - window.innerWidth > 200;
    var hGap = window.outerHeight - window.innerHeight > 200;
    return wGap || hGap;
  }

  if (!isTouch) {
    setInterval(function () {
      if (devtoolsOpen()) showOverlay(); else hideOverlay();
    }, 700);
  }
})();
