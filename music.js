/* ═══════════════════════════════════════════════════════════════
   EDLYN MUSIC LAB v3 — pemutar MUSIK INSTRUMEN ASLI pengiring belajar
   •12 trek rekaman asli (piano kafe, biola, harpa, sungai, folk, swing…)
     lisensi CC BY / CC BY-SA / PD — nol copyright (lihat kredit di panel)
   • Gelombang samar (Alpha/Theta/Delta) ditumpuk DI BAWAH rekaman:
     binaural + modulasi amp paling halus — "tertangkap telinga nggak sengaja"
   • Auto-DUCK saat AI Companion/Edlyn bicara → volume turun, lalu pulih
   • Volume default nyaman30% · tombol matikan 🔇 · preferensi tersimpan
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const KEY = "edlyn_music";
  const DEF = { on: false, vol: 0.30, tpl: "belajar1", muted: false };
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let st = Object.assign({}, DEF, LS.get(KEY, {}));
  const save = () => LS.set(KEY, st);

  /* ──12 TREK — judul = musiknya, mood = kegunaan belajar ── */
  const TPL = [
    /* BELAJAR — piano kafe & folk */
    { id: "belajar1", nama: "Italian Afternoon",       art: "Twin Musicom",       mood: "Belajar", wave: "Alpha", hz: 8,  file: "music/cafe-italian-afternoon.mp3", lic: "CC BY4.0" },
    { id: "belajar2", nama: "Italian Morning",         art: "Twin Musicom",       mood: "Belajar", wave: "Alpha", hz: 9,  file: "music/piano-italian-morning.mp3",   lic: "CC BY4.0" },
    { id: "belajar3", nama: "Stopping By The Inn",     art: "Twin Musicom",       mood: "Belajar", wave: "Alpha", hz: 10, file: "music/folk-inn.mp3",                lic: "CC BY4.0" },
    { id: "belajar4", nama: "Classical Carnivale",     art: "Twin Musicom",       mood: "Belajar", wave: "Alpha", hz: 10, file: "music/classical-carnivale.mp3",     lic: "CC BY4.0" },
    /* FOKUS — harpa & biola asli */
    { id: "fokus1",   nama: "Deep Focus Harp",         art: "KonstantinPazuzu",   mood: "Fokus",   wave: "Alpha", hz: 10, file: "music/deep-focus-harp.mp3",         lic: "CC BY3.0" },
    { id: "fokus2",   nama: "Meditation from Thaïs",   art: "Bomsori Kim · biola", mood: "Fokus",  wave: "Alpha", hz: 12, file: "music/violin-thais-bomsori.opus",   lic: "CC BY3.0" },
    { id: "fokus3",   nama: "Soft Mindfulness Harp",   art: "KonstantinPazuzu",   mood: "Fokus",   wave: "Theta", hz: 6,  file: "music/soft-harp.mp3",               lic: "CC BY3.0" },
    /* SEMANGAT — ceria, swing, orkestra cepat */
    { id: "semangat1", nama: "Carefree Melody",        art: "Twin Musicom",       mood: "Semangat", wave: "Alpha", hz: 12, file: "music/carefree-melody.mp3",        lic: "CC BY4.0" },
    { id: "semangat2", nama: "Night At The Dance Hall", art: "Twin Musicom",      mood: "Semangat", wave: "Alpha", hz: 11, file: "music/dance-hall.mp3",             lic: "CC BY4.0" },
    { id: "semangat3", nama: "Elvish Presto",          art: "Twin Musicom",       mood: "Semangat", wave: "Alpha", hz: 11, file: "music/elvish-presto.mp3",           lic: "CC BY4.0" },
    /* NYAMAN — aliran sungai & pelan */
    { id: "nyaman1",  nama: "Autumn River",            art: "Jugendfreund",       mood: "Nyaman",  wave: "Theta", hz: 5,  file: "music/autumn-river.mp3",            lic: "CC BY-SA3.0" },
    { id: "nyaman2",  nama: "Come Play With Me",       art: "Kevin MacLeod",      mood: "Nyaman",  wave: "Delta", hz: 2,  file: "music/calm-play-with-me.mp3",       lic: "CC BY4.0" }
  ];
  const tplOf = id => TPL.find(t => t.id === id) || TPL[0];
  const WAVE_GLYPH = { Alpha: "α", Theta: "θ", Delta: "δ" };

  /* ── Audio engine ── */
  let ctx = null, bus = null, duckG = null, comp = null;
  let waveL = null, waveR = null;
  let src = null, playing = false, loading = false, cur = null;
  let offset = 0, startedAt = 0;
  const bufCache = new Map();

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.01; comp.release.value = 0.25;
    duckG = ctx.createGain(); duckG.gain.value = 1;
    bus = ctx.createGain(); bus.gain.value = st.muted ? 0 : st.vol;
    bus.connect(duckG); duckG.connect(comp); comp.connect(ctx.destination);
  }

  /* ── Lapisan gelombang DI BAWAH rekaman (sangat samar) ── */
  function startWave(t) {
    if (!ctx || waveL) return;
    const car = 200;
    const mk = (freq, pan) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq;
      const g = ctx.createGain(); g.gain.value = 0.005; /* samar sekali di balik musik */
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o.connect(g);
      if (p) { p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
      o.start(); return o;
    };
    waveL = mk(car, -1); waveR = mk(car + t.hz, 1);
    /* modulasi amp sangat halus pada nada udara — "nggak sengaja" terdengar */
    const air = ctx.createOscillator(); air.type = "sine"; air.frequency.value = 432;
    const am = ctx.createGain(); am.gain.value = 0.011;
    air.connect(am); am.connect(bus);
    const lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = t.hz;
    const lg = ctx.createGain(); lg.gain.value = 0.0035;
    lfo.connect(lg); lg.connect(am.gain);
    air.start(); lfo.start();
    waveL._air = air; waveL._lfo = lfo;
  }
  function stopWave() {
    [waveL, waveR].forEach(o => { if (o) { try { o.stop(); } catch (e) {} } });
    if (waveL) [waveL._air, waveL._lfo].forEach(o => { if (o) { try { o.stop(); } catch (e) {} } });
    waveL = waveR = null;
  }

  /* Baca byte trek: WebView (APK file://) TIDAK mendukung fetch() → pakai XHR.
     http(s) tetap fetch; file:// langsung XHR (didukung WebView + setAllowUniversalAccessFromFileURLs). */
  function readBytes(url) {
    if (location.protocol === "file:") {
      return new Promise((res, rej) => {
        try {
          const x = new XMLHttpRequest();
          x.open("GET", url, true);
          x.responseType = "arraybuffer";
          x.onload = () => {
            if (x.status === 0 || (x.status >= 200 && x.status < 300)) res(x.response);
            else rej(new Error("HTTP " + x.status));
          };
          x.onerror = () => rej(new Error("XHR file:// gagal"));
          x.send();
        } catch (e) { rej(e); }
      });
    }
    return fetch(url).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); });
  }

  async function getBuf(t) {
    if (bufCache.has(t.id)) return bufCache.get(t.id);
    const p = readBytes(t.file)
      .then(ab => new Promise((res, rej) => {
        try {
          const r = ctx.decodeAudioData(ab, res, rej);
          if (r && typeof r.then === "function") r.then(res, rej);   /* promise-style engine */
        } catch (e) { rej(e); }
      }));
    bufCache.set(t.id, p);
    try { return await p; } catch (e) { bufCache.delete(t.id); throw e; }
  }

  function killSrc() {
    if (src) { try { src.stop(); } catch (e) {} try { src.disconnect(); } catch (e) {} src = null; }
  }

  async function start() {
    ensure(); if (!ctx) return false;
    if (playing || loading) return true;
    cur = tplOf(st.tpl);
    loading = true; uiSync();
    if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) {} }
    let buf;
    try { buf = await getBuf(cur); }
    catch (e) { loading = false; uiSync(); toast("Gagal memuat trek: " + cur.nama); return false; }
    if (st.on === false && !playing) { /* dibatalkan saat memuat */ }
    src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    src.connect(bus);
    const off = offset % buf.duration;
    src.start(0, off);
    startedAt = ctx.currentTime;
    loading = false; playing = true; st.on = true; save();
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(st.muted ? 0 : st.vol, ctx.currentTime + 0.4);
    startWave(cur);
    uiSync(); return true;
  }
  function pause() {
    if (!playing) return;
    const bufDur = src && src.buffer ? src.buffer.duration : 0;
    offset = bufDur ? (offset + (ctx.currentTime - startedAt)) % bufDur : 0;
    killSrc(); stopWave();
    playing = false; st.on = false; save(); uiSync();
  }
  function stopFull() { offset = 0; pause(); }
  function toggle() { playing ? pause() : start(); }

  async function select(id) {
    if (!TPL.find(x => x.id === id)) return;
    st.tpl = id; offset = 0; save();
    /* memilih trek = niat memutar: hentikan (bila sedang jalan) lalu putar trek baru */
    if (playing) pause();
    await start();
  }

  function setVol(v) {
    st.vol = Math.max(0, Math.min(1, v)); save();
    if (ctx && bus) bus.gain.setTargetAtTime(st.muted ? 0 : st.vol, ctx.currentTime, 0.05);
    const sl = document.getElementById("musicVol"); if (sl && +sl.value !== Math.round(st.vol * 100)) sl.value = Math.round(st.vol * 100);
    const lb = document.getElementById("musicVolLbl"); if (lb) lb.textContent = Math.round(st.vol * 100) + "%";
  }
  function setMuted(m) {
    st.muted = !!m; save();
    if (ctx && bus) bus.gain.setTargetAtTime(st.muted ? 0 : st.vol, ctx.currentTime, 0.05);
    uiSync();
  }

  /* Auto-duck saat AI Companion / TTS bicara */
  let ducked = false;
  function duck(on) {
    on = !!on;
    if (on === ducked) return;
    ducked = on;
    if (!ctx || !duckG) return;
    const now = ctx.currentTime;
    duckG.gain.cancelScheduledValues(now);
    duckG.gain.setTargetAtTime(on ? 0.22 : 1, now, 0.12);
  }

  function toast(msg) {
    let el = document.getElementById("musToast");
    if (!el) { el = document.createElement("div"); el.id = "musToast";
      el.style.cssText = "position:fixed;left:18px;bottom:132px;background:#0d1630;color:#fff;font-size:12.5px;font-weight:700;padding:9px 14px;border-radius:10px;z-index:75;box-shadow:010px26px rgba(0,0,0,.3)";
      document.body.appendChild(el); }
    el.textContent = msg; el.style.display = "block";
    clearTimeout(el._t); el._t = setTimeout(() => el.style.display = "none", 2600);
  }

  /* ── UI widget ── */
  const CSS = `
#musicFab{position:relative;width:100%;border-radius:12px;background:linear-gradient(135deg,#2a9bd8,#4fb3e0);color:#fff;border:none;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 6px16px rgba(42,155,216,.35);z-index:5;display:flex;align-items:center;gap:9px;padding:10px 12px;margin-top:7px;transition:.2s;font-family:inherit;letter-spacing:.2px}
#musicFab:hover{transform:scale(1.06)}
#musicFab.playing::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(42,155,216,.55);animation:musPulse1.6s ease-out infinite}
@keyframes musPulse{0%{transform:scale(.9);opacity:.8}100%{transform:scale(1.35);opacity:0}}
#musicPanel{position:fixed;left:18px;bottom:22px;width:284px;max-height:70vh;overflow:auto;background:#fff;border:1px solid #e4edf6;border-radius:16px;box-shadow:0 18px 44px rgba(30,64,110,.22);z-index:95;padding:14px;display:none}
#musicPanel.open{display:block}
#musicPanel h4{font-size:13.5px;font-weight:800;color:#1e2a3f;margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center}
.mus-mood{font-size:11px;font-weight:800;color:#64748f;text-transform:uppercase;letter-spacing:.6px;margin:10px 0 5px}
.mtpl{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:#fbfdff;border:1px solid #e4edf6;border-radius:11px;padding:8px 10px;margin-bottom:6px;cursor:pointer;font-family:inherit;transition:.15s}
.mtpl:hover{border-color:#A8D9F2}
.mtpl.on{border-color:#2a9bd8;background:#eaf6fd;box-shadow:0 4px 12px rgba(42,155,216,.18)}
.mtpl .mn{font-size:13px;font-weight:700;color:#1e2a3f;flex:1;line-height:1.3}
.mtpl .mn small{display:block;font-size:10.5px;font-weight:600;color:#64748f}
.mtpl .mw{font-size:10.5px;font-weight:800;color:#1e7fb8;background:#eaf6fd;border:1px solid #cfe7f6;border-radius:999px;padding:2px 8px;white-space:nowrap}
.mus-row{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed #e4edf6}
.mus-row button{border:none;background:#f1f7fc;border-radius:10px;width:36px;height:34px;font-size:15px;cursor:pointer}
.mus-row button:hover{background:#e3f0fa}
#musicVol{flex:1;accent-color:#2a9bd8}
.mus-vol{font-size:11px;font-weight:800;color:#64748f;min-width:34px;text-align:right}
.mus-note{font-size:10.5px;color:#64748f;margin-top:8px;line-height:1.5;background:#f4f9fe;border-radius:9px;padding:7px 9px}
.mus-cr{font-size:9.5px;color:#8a99b5;margin-top:7px;line-height:1.55}
.mus-off{filter:grayscale(1);opacity:.6}
@media(max-width:640px){#musicPanel{width:calc(100vw -36px)}}`;

  function buildUI() {
    if (document.getElementById("musicFab")) return;
    const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
    const fab = document.createElement("button");
    fab.id = "musicFab"; fab.title = "Musik belajar"; fab.setAttribute("aria-label", "Musik belajar");
    fab.textContent = "🎵 Musik Belajar";
    const diary = document.querySelector('.nav-item[data-view="diary"]');
    if (diary && diary.parentNode) diary.insertAdjacentElement("afterend", fab);
    else document.body.appendChild(fab);
    const panel = document.createElement("div");
    panel.id = "musicPanel";
    let html = `<h4>🎵 Musik Belajar <button id="musicClose" style="border:none;background:none;font-size:16px;cursor:pointer">×</button></h4>`;
    ["Belajar", "Fokus", "Semangat", "Nyaman"].forEach(mood => {
      html += `<div class="mus-mood">${mood}</div>`;
      TPL.filter(t => t.mood === mood).forEach(t => {
        html += `<button class="mtpl" data-tpl="${t.id}"><span class="mn">${t.nama}<small>${t.art}</small></span><span class="mw">${WAVE_GLYPH[t.wave]} ${t.hz} Hz</span></button>`;
      });
    });
    html += `<div class="mus-row">
      <button id="musicPlay" title="Putar/Jeda">▶</button>
      <input type="range" id="musicVol" min="0" max="100" value="${Math.round(st.vol * 100)}" title="Volume">
      <span class="mus-vol" id="musicVolLbl">${Math.round(st.vol * 100)}%</span>
      <button id="musicMute" title="Matikan musik">🔊</button>
    </div>
    <div class="mus-note">Volume default nyaman30%. Trek instrumen asli mengiringi belajarmu; gelombang α/θ/δ sangat samar di bawah musik. Saat Edlyn bicara volume otomatis turun. Tekan 🔇 bila tak ingin musik.</div>
    <div class="mus-cr">Kredit musik (CC): Twin Musicom · Kevin MacLeod · KonstantinPazuzuStudio (Jamendo) · Jugendfreund · Bomsori Kim (Wikimedia) — via Internet Archive. Lihat README untuk detail lisensi.</div>`;
    panel.innerHTML = html;
    document.body.appendChild(panel);

    fab.addEventListener("click", () => { panel.classList.toggle("open"); uiSync(); });
    document.getElementById("musicClose").addEventListener("click", () => panel.classList.remove("open"));
    document.getElementById("musicPlay").addEventListener("click", toggle);
    document.getElementById("musicMute").addEventListener("click", () => setMuted(!st.muted));
    document.getElementById("musicVol").addEventListener("input", e => setVol(+e.target.value / 100));
    panel.querySelectorAll(".mtpl").forEach(b => b.addEventListener("click", () => select(b.dataset.tpl)));
    uiSync();
    const kick0 = () => { if (st.on && !playing && !loading) start(); else document.removeEventListener("pointerdown", kick0); };
    document.addEventListener("pointerdown", kick0);
  }
  function uiSync() {
    const fab = document.getElementById("musicFab"); if (!fab) return;
    fab.classList.toggle("playing", playing);
    fab.classList.toggle("mus-off", st.muted && !playing);
    const pb = document.getElementById("musicPlay"); if (pb) pb.textContent = loading ? "…" : playing ? "⏸" : "▶";
    const mb = document.getElementById("musicMute"); if (mb) { mb.textContent = st.muted ? "🔇" : "🔊"; mb.title = st.muted ? "Nyalakan musik" : "Matikan musik"; }
    document.querySelectorAll(".mtpl").forEach(b => b.classList.toggle("on", b.dataset.tpl === st.tpl));
    const sl = document.getElementById("musicVol"); if (sl && +sl.value !== Math.round(st.vol * 100)) sl.value = Math.round(st.vol * 100);
    const lb = document.getElementById("musicVolLbl"); if (lb) lb.textContent = Math.round(st.vol * 100) + "%";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildUI);
  else buildUI();

  window.EdlynMusic = {
    duck, start, stop: pause, toggle, setVol, setMuted, select,
    state: () => Object.assign({}, st, { playing, loading, ducked, waveVol: 0.005, waveCount: TPL.length }),
    templates: () => TPL.slice()
  };
})();
