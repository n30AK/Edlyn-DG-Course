/* ============================================================
   Edlyn DG Course — COMPANION CAMERA (face-api.js, ML penuh)
   Analisa wajah/ekspresi/kelelahan SEJENAK di perangkat:
   - video TIDAK direkam & TIDAK disimpan (hanya frame deteksi)
   - model diunduh sekali saat fitur dinyalakan (butuh internet
     sekali; setelah cache browser, bisa jalan lagi)
   - hasil: skor kelelahan → saran istirahat (Agen Perawat),
     kontribusi emosi realtime ke mood harian
   ============================================================ */
window.CompanionCamera = (function () {
  "use strict";
  const CDN = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
  const MODELS = "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights";
  const TICK_MS = 2500;

  let stream = null, video = null, timer = null, running = false;
  let modelsReady = false, loading = null;
  let sessStart = 0, lastFatigue = 0, lastEmotion = 0;
  const st = { frames: 0, faces: 0, blinks: 0, yawns: 0, earSum: 0, earN: 0, sad: 0, happy: 0, fatigue: 0 };

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("gagal memuat " + src));
      document.head.appendChild(s);
    });
  }
  async function ensureModels() {
    if (modelsReady) return true;
    if (loading) return loading;
    loading = (async () => {
      if (!window.faceapi) await loadScript(CDN);
      if (!window.faceapi) throw new Error("face-api tidak tersedia");
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODELS),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODELS),
        faceapi.nets.faceExpressionNet.loadFromUri(MODELS)
      ]);
      modelsReady = true;
      return true;
    })().catch(e => { loading = null; throw e; });
    return loading;
  }

  /* Eye Aspect Ratio — indikator kantuk (mata menutup = EAR rendah) */
  function earOf(lp) {
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const v1 = d(lp[1], lp[5]), v2 = d(lp[2], lp[4]), h = d(lp[0], lp[3]);
    return h ? (v1 + v2) / (2 * h) : 0;
  }
  function mouthOpen(mp) {
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const vert = d(mp[61], mp[67]), width = d(mp[60], mp[64] || mp[60]);
    return width ? vert / width : 0;
  }

  async function tick() {
    if (!running || !video || video.readyState < 2) return;
    st.frames++;
    let det = null;
    try {
      det = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceExpressions();
    } catch (e) { return; }
    if (!det || !det.length) { setStatus("🤔 Wajah belum terdeteksi — hadap ke kamera, cukup cahaya"); return; }
    st.faces++;
    const r = det[0];
    const lm = r.landmarks;
    const le = lm.getLeftEye(), re = lm.getRightEye();
    const ear = (earOf(le) + earOf(re)) / 2;
    st.earSum += ear; st.earN++;
    /* kedipan */
    if (ear < 0.20) st._blinkArm = true;
    else if (st._blinkArm && ear > 0.24) { st.blinks++; st._blinkArm = false; }
    /* yawn */
    const mo = mouthOpen(lm.getMouth());
    if (mo > 0.55) { if (!st._yawnArm) { st.yawns++; st._yawnArm = true; } } else if (mo < 0.4) st._yawnArm = false;
    /* emosi */
    const ex = r.expressions || {};
    st.happy += ex.happy || 0;
    st.sad += (ex.sad || 0) + (ex.angry || 0) + (ex.fearful || 0) + (ex.disgusted || 0);

    /* --- skor kelelahan0..100 --- */
    const earAvg = st.earSum / Math.max(1, st.earN);
    const mins = (Date.now() - sessStart) / 60000;
    const drowsy = Math.max(0, Math.min(1, (0.25 - earAvg) / 0.10));
    const yawnF = Math.max(0, Math.min(1, st.yawns / Math.max(4, mins * 1.5)));
    const timeF = Math.min(1, mins / 45);
    const sadF = Math.max(0, Math.min(1, (st.sad / st.frames) * 2));
    st.fatigue = Math.round(Math.min(100, drowsy * 45 + yawnF * 30 + timeF * 15 + sadF * 10));
    setStatus(`👁️ Deteksi OK · mata ${Math.round(earAvg * 100)}% · kelelahan ${st.fatigue}%`);

    const now = Date.now();
    /* emosi → mood (dibatasi1x/15 detik) */
    if (now - lastEmotion > 15000) {
      lastEmotion = now;
      const happyRate = st.happy / st.frames, sadRate = st.sad / st.frames;
      if (window.Companion) {
        if (happyRate > 0.45) window.Companion.setVoiceMood("semangat");
        else if (sadRate > 0.40) window.Companion.setVoiceMood("negatif");
      }
      if (window.onCameraEmotion) { try { window.onCameraEmotion(happyRate > 0.45 ? "positif" : sadRate > 0.40 ? "negatif" : "netral"); } catch (e) {} }
    }
    /* kelelahan → saran istirahat (cooldown45 menit) */
    if (st.fatigue >= 65 && now - lastFatigue > 45 * 60000) {
      lastFatigue = now;
      if (window.onCameraFatigue) { try { window.onCameraFatigue(st.fatigue); } catch (e) {} }
    }
  }

  function setStatus(t) { const el = document.getElementById("faceStatus"); if (el) el.textContent = t; }

  async function start() {
    if (running) return { ok: true };
    setStatus("⏳ Menyiapkan model wajah (unduh sekali ±2 MB)…");
    try { await ensureModels(); }
    catch (e) { setStatus("❌ Model gagal dimuat — butuh internet untuk unduhan pertama"); return { ok: false, err: String(e.message || e) }; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: "user" }, audio: false });
    } catch (e) {
      setStatus("❌ Izin kamera ditolak — aktifkan di pengaturan browser");
      return { ok: false, err: "permission" };
    }
    video = document.getElementById("faceVideo");
    if (!video) return { ok: false, err: "no-video-el" };
    video.srcObject = stream;
    try { await video.play(); } catch (e) {}
    const wrap = document.getElementById("faceWrap");
    if (wrap) wrap.hidden = false;
    running = true; sessStart = Date.now();
    Object.assign(st, { frames: 0, faces: 0, blinks: 0, yawns: 0, earSum: 0, earN: 0, sad: 0, happy: 0, fatigue: 0 });
    setStatus("👁️ Menganalisa… (video tidak direkam/disimpan)");
    timer = setInterval(tick, TICK_MS);
    tick();
    return { ok: true };
  }
  function stop() {
    running = false;
    if (timer) { clearInterval(timer); timer = null; }
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    const wrap = document.getElementById("faceWrap");
    if (wrap) wrap.hidden = true;
  }
  return {
    start, stop,
    isRunning: () => running,
    stats: () => Object.assign({}, st),
    fatigue: () => st.fatigue
  };
})();
