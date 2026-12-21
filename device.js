/* ═══════════════════════════════════════════════════════════════
   EDLYN DEVICE — sidik jari perangkat untuk IKATAN LISENSI
   • APK (Android): memakai jembatan native EdlynHW (SSAID + model)
     → stabil per perangkat, tahan hapus localStorage.
   • Browser/Windows: atribut deterministik (UA, layar, zona waktu,
     bahasa, inti CPU, dll) → stabil selama perangkat sama.
   • Dipakai lickey.js: aktivasi terikat ke1 sidik jari;
     perangkat lain dengan kunci sama = pelanggaran batas (server).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  function syncHash(str) {           /* fallback bila crypto.subtle tak ada */
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0;
      h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
    }
    return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0"));
  }

  function parts() {
    const hw = window.EdlynHW || null;
    /* Di APK: cukup SSAID + model — stabil walau resolusi/monitor berubah.
       Di browser: atribut lengkap (tanpa SSAID). */
    if (hw && hw.id && String(hw.id())) return "ANDROID|" + String(hw.id()) + "|" + String(hw.model ? hw.model() : "");
    const p = [
      hw && hw.id ? String(hw.id()) : "",                 /* SSAID Android — inti binding */
      hw && hw.model ? String(hw.model()) : "",
      navigator.userAgent || "",
      navigator.platform || "",
      (screen.width || 0) + "x" + (screen.height || 0) + "x" + (window.devicePixelRatio || 1),
      screen.colorDepth || 0,
      Intl.DateTimeFormat().resolvedOptions().timeZone || "",
      navigator.language || "",
      navigator.hardwareConcurrency || 0,
      navigator.deviceMemory || 0,
      (navigator.maxTouchPoints || 0),
      String(navigator.vendor || "")
    ];
    return p.join("|");
  }

  async function fp() {
    const s = "EDLYN-FP1|" + parts();
    try {
      if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
      }
    } catch (e) {}
    return syncHash(s);
  }

  function info() {
    const hw = window.EdlynHW || null;
    let akar = "-";
    try { if (hw && hw.tags && /test-keys|dev-keys/.test(String(hw.tags()))) akar = "root/emulator-terdeteksi"; } catch (e) {}
    return {
      nama: (hw && hw.model ? String(hw.model()) : (navigator.platform || "perangkat") + " · " + (navigator.userAgent || "").slice(0, 46)),
      akar: akar
    };
  }

  window.EdlynDevice = { fp, info, syncHash };
})();
