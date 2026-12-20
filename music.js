/* ═══════════════════════════════════════════════════════════════
   EDLYN MUSIC LAB — pemutar musik belajar aplikasi siswa
   •12 template instrumental ORISINAL (sintesis Web Audio → nol copyright)
   • Gelombang samar tertanam: Alpha (8–12 Hz), Theta (5–6 Hz), Delta (2–3 Hz)
     — binaural halus (kuping) + amplitudo-modulasi samar (speaker)
   • Auto-DUCK: volume musik turun otomatis saat AI Companion / TTS bicara
   • Volume default nyaman (30%) — bukan maximal
   • Tombol matikan (🔇) + play/pause, preferensi tersimpan lokal
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ── Preferensi ── */
  const KEY = "edlyn_music";
  const DEF = { on: false, vol: 0.30, tpl: "fokus5", muted: false };
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let st = Object.assign({}, DEF, LS.get(KEY, {}));
  const save = () => LS.set(KEY, st);

  /* ──12 TEMPLATE — mood → gelombang (orangan progresif tiap lagu) ──
     Progressi (semiton relatif): warm = I–V–vi–IV, calm, up, dream       */
  const PROG = {
    warm: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
    calm: [[0, 3, 7], [8, 12, 15], [5, 9, 12], [7, 10, 14]],
    up:   [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]],
    dream:[[0, 3, 7, 10], [5, 8, 12], [0, 3, 7], [7, 10, 14]]
  };
  const TPL = [
    /* ── BELAJAR — Alpha ── */
    { id: "belajar1", nama: "Hujan Lembut Pagi",  mood: "Belajar", wave: "Alpha", hz: 8,  bpm: 64, root: 110.0, prog: "calm",  bright: 900,  noise: 0.045, arp: [0,4,0,7,0,4,9,0,0,4,0,7,12,0,7,0], hats: 0, kick: 0, pad: "triangle" },
    { id: "belajar2", nama: "Kafe Tenang",        mood: "Belajar", wave: "Alpha", hz: 9,  bpm: 68, root: 130.8, prog: "warm",  bright: 1100, noise: 0.03,  arp: [4,0,7,0,4,0,9,0,4,0,7,0,11,0,7,0], hats: 1, kick: 0, pad: "triangle" },
    { id: "belajar3", nama: "Piano Sejuk",        mood: "Belajar", wave: "Alpha", hz: 10, bpm: 60, root: 98.0,  prog: "dream", bright: 800,  noise: 0.02,  arp: [0,0,7,0,3,0,0,10,0,0,7,0,5,0,0,0], hats: 0, kick: 0, pad: "sine" },
    /* ── FOKUS — Alpha / Theta ── */
    { id: "fokus1",   nama: "Kabut Konsentrasi",  mood: "Fokus",   wave: "Alpha", hz: 10, bpm: 56, root: 87.3,  prog: "calm",  bright: 700,  noise: 0.05,  arp: [0,0,0,7,0,0,0,4,0,0,0,10,0,0,0,7], hats: 0, kick: 0, pad: "sine" },
    { id: "fokus2",   nama: "Dalam Alfa",         mood: "Fokus",   wave: "Alpha", hz: 12, bpm: 70, root: 110.0, prog: "up",    bright: 1300, noise: 0.02,  arp: [7,0,4,0,9,0,4,0,7,0,11,0,4,0,7,0], hats: 1, kick: 0, pad: "triangle" },
    { id: "fokus3",   nama: "Meditasi Fokus",     mood: "Fokus",   wave: "Theta", hz: 6,  bpm: 52, root: 73.4,  prog: "dream", bright: 620,  noise: 0.04,  arp: [0,0,0,0,7,0,0,0,0,0,0,0,5,0,0,0], hats: 0, kick: 0, pad: "sine" },
    /* ── SEMANGAT — Alpha ── */
    { id: "semangat1", nama: "Sunrise Energi",    mood: "Semangat", wave: "Alpha", hz: 12, bpm: 84, root: 130.8, prog: "up",   bright: 1600, noise: 0.02,  arp: [0,4,7,4,9,7,4,7,0,4,7,11,9,7,4,0], hats: 1, kick: 1, pad: "triangle" },
    { id: "semangat2", nama: "Gitar Bersemangat", mood: "Semangat", wave: "Alpha", hz: 11, bpm: 78, root: 146.8, prog: "warm",  bright: 1500, noise: 0.015, arp: [0,0,4,0,7,0,4,0,9,0,7,0,4,0,7,0], hats: 1, kick: 1, pad: "triangle" },
    { id: "semangat3", nama: "Ritme Pagi",        mood: "Semangat", wave: "Alpha", hz: 10, bpm: 88, root: 110.0, prog: "up",    bright: 1700, noise: 0.02,  arp: [7,4,0,4,7,9,7,4,11,9,7,4,7,4,0,4], hats: 1, kick: 1, pad: "triangle" },
    /* ── NYAMAN — Theta / Delta ── */
    { id: "nyaman1",  nama: "Senja Hangat",       mood: "Nyaman",  wave: "Theta", hz: 6,  bpm: 58, root: 98.0,  prog: "warm",  bright: 750,  noise: 0.035, arp: [0,0,4,0,0,0,7,0,0,0,4,0,0,0,7,0], hats: 0, kick: 0, pad: "sine" },
    { id: "nyaman2",  nama: "Selimut Awan",       mood: "Nyaman",  wave: "Delta", hz: 3,  bpm: 48, root: 82.4,  prog: "dream", bright: 560,  noise: 0.05,  arp: [0,0,0,0,0,0,7,0,0,0,0,0,0,0,5,0], hats: 0, kick: 0, pad: "sine" },
    { id: "nyaman3",  nama: "Mimpi Delta",        mood: "Nyaman",  wave: "Delta", hz: 2,  bpm: 44, root: 73.4,  prog: "calm",  bright: 500,  noise: 0.055, arp: [0,0,0,0,0,0,0,0,7,0,0,0,0,0,0,0], hats: 0, kick: 0, pad: "sine" },
    /* ══ BATCH INSTRUMEN — semangat & fokus belajar (bukan meditasi) ══ */
    /* ── SEMANGAT ── */
    { id: "semangat4", nama: "Rimba Bersemangat",  mood: "Semangat", wave: "Alpha", hz: 11, bpm: 84, root: 123.5, prog: "up",    bright: 1600, noise: 0.035, arp: [0,4,7,4,9,7,4,0,7,4,9,4,11,9,7,4], hats: 1, kick: 1, pad: "triangle", color: "guitar", birds: 1 },
    { id: "semangat5", nama: "Derap Sungai",       mood: "Semangat", wave: "Alpha", hz: 10, bpm: 80, root: 110.0, prog: "warm",  bright: 1500, noise: 0.05,  arp: [0,4,7,12,7,4,9,7,0,4,7,12,11,9,7,4], hats: 1, kick: 1, pad: "triangle", color: "harp", flow: 1 },
    { id: "semangat6", nama: "Puncak Pegunungan",  mood: "Semangat", wave: "Alpha", hz: 12, bpm: 82, root: 146.8, prog: "up",    bright: 1750, noise: 0.03,  arp: [7,0,4,0,9,0,7,0,12,0,9,0,7,4,0,7], hats: 1, kick: 1, pad: "triangle", color: "flute", wind: 1 },
    { id: "semangat7", nama: "Biola Menanjak",     mood: "Semangat", wave: "Alpha", hz: 12, bpm: 88, root: 130.8, prog: "up",    bright: 1900, noise: 0.015, arp: [0,4,7,9,7,4,7,11,9,7,4,0,4,7,9,12], hats: 1, kick: 1, pad: "triangle", color: "violin" },
    { id: "semangat8", nama: "Grand Piano Energi", mood: "Semangat", wave: "Alpha", hz: 10, bpm: 86, root: 130.8, prog: "warm",  bright: 2100, noise: 0.012, arp: [0,7,4,7,9,7,4,0,5,9,7,5,4,7,0,4], hats: 1, kick: 1, pad: "triangle", color: "piano" },
    /* ── FOKUS ── */
    { id: "fokus4",   nama: "Harp Harmoni",        mood: "Fokus",   wave: "Alpha", hz: 10, bpm: 66, root: 98.0,  prog: "calm",  bright: 1400, noise: 0.018, arp: [0,7,4,12,7,4,0,9,5,9,7,4,0,7,4,0], hats: 0, kick: 0, pad: "triangle", color: "harp" },
    { id: "fokus5",   nama: "Piano Klar",          mood: "Fokus",   wave: "Alpha", hz: 10, bpm: 70, root: 110.0, prog: "warm",  bright: 2000, noise: 0.015, arp: [0,0,7,0,4,0,9,0,7,0,4,0,11,0,7,0], hats: 0, kick: 0, pad: "triangle", color: "piano" },
    { id: "fokus6",   nama: "Biola Alfa",          mood: "Fokus",   wave: "Alpha", hz: 12, bpm: 72, root: 123.5, prog: "calm",  bright: 1700, noise: 0.012, arp: [4,0,7,0,9,0,7,0,4,0,11,0,9,0,7,0], hats: 0, kick: 0, pad: "triangle", color: "violin" },
    { id: "fokus7",   nama: "Kabut Pegunungan",    mood: "Fokus",   wave: "Alpha", hz: 9,  bpm: 64, root: 87.3,  prog: "calm",  bright: 1300, noise: 0.03,  arp: [0,0,7,0,0,0,4,0,0,0,9,0,0,0,7,0], hats: 0, kick: 0, pad: "sine", color: "flute", wind: 1 },
    /* ── BELAJAR ── */
    { id: "belajar4", nama: "Aliran Sungai Belajar", mood: "Belajar", wave: "Alpha", hz: 8, bpm: 62, root: 98.0,  prog: "calm",  bright: 1600, noise: 0.045, arp: [0,0,4,0,7,0,4,0,0,0,9,0,7,0,4,0], hats: 0, kick: 0, pad: "triangle", color: "piano", flow: 1 },
    { id: "belajar5", nama: "Rimba Klasik",        mood: "Belajar", wave: "Alpha", hz: 9,  bpm: 60, root: 110.0, prog: "warm",  bright: 1500, noise: 0.035, arp: [0,4,0,7,0,9,0,7,0,4,0,12,0,7,0,4], hats: 0, kick: 0, pad: "triangle", color: "harp", birds: 1 },
    { id: "belajar6", nama: "Lembah Harpa",        mood: "Belajar", wave: "Alpha", hz: 8,  bpm: 56, root: 82.4,  prog: "dream", bright: 1350, noise: 0.02,  arp: [0,7,0,4,0,12,0,7,0,5,0,9,0,7,0,4], hats: 0, kick: 0, pad: "triangle", color: "harp" }
  ];
  const tplOf = id => TPL.find(t => t.id === id) || TPL[0];
  const WAVE_GLYPH = { Alpha: "α", Theta: "θ", Delta: "δ" };

  /* ── Audio engine ── */
  let ctx = null, bus = null, duckG = null, comp = null;
  let noiseBuf = null, noiseSrc = null, amGain = null, lfo = null;
  let waveL = null, waveR = null, waveGL = null, waveGR = null;
  let timer = null, nextT = 0, step = 0, playing = false, cur = null;
  let stopping = false;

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
    const n = Math.floor(ctx.sampleRate * 2);
    noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  /* Lapisan gelombang SAMBAR: binaural kiri/kanan + AM pada lapisan udara */
  function startWave(t) {
    if (!ctx || waveL) return;
    const car = 200;
    const mk = (freq, pan) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq;
      const g = ctx.createGain(); g.gain.value = 0.005; /* sangat samar di balik musik */
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o.connect(g);
      if (p) { p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
      o.start(); return o;
    };
    waveL = mk(car, -1); waveR = mk(car + t.hz, 1);
    /* AM halus pada derau udara — terdengar di speaker biasa */
    amGain = ctx.createGain(); amGain.gain.value = 0.011;
    const air = ctx.createOscillator(); air.type = "sine"; air.frequency.value = 432;
    air.connect(amGain); amGain.connect(bus);
    lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = t.hz;
    const lg = ctx.createGain(); lg.gain.value = 0.0035; /* kedalaman ekstra samar */
    lfo.connect(lg); lg.connect(amGain.gain);
    air.start(); lfo.start();
    waveL._air = air; waveL._lfo = lfo;
  }
  function stopWave() {
    [waveL, waveR].forEach(o => { if (o) { try { o.stop(); } catch (e) {} } });
    if (waveL) { [waveL._air, waveL._lfo].forEach(o => { if (o) { try { o.stop(); } catch (e) {} } }); }
    waveL = waveR = amGain = lfo = null;
  }

  function startNoise(t) {
    if (!ctx || noiseSrc) return;
    noiseSrc = ctx.createBufferSource(); noiseSrc.buffer = noiseBuf; noiseSrc.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = t.noise;
    if (t.flow) {
      /* Sungai — air mengalir: sapuan frekuensi lambat */
      bp.frequency.value = 750; bp.Q.value = 0.9;
      const nl = ctx.createOscillator(); nl.type = "sine"; nl.frequency.value = 0.13;
      const ng = ctx.createGain(); ng.gain.value = 480;
      nl.connect(ng); ng.connect(bp.frequency); nl.start();
      noiseSrc._nl = nl;
    } else if (t.wind) {
      /* Angin pegunungan — napas panjang pada volume */
      bp.frequency.value = 540; bp.Q.value = 0.35;
      const wl = ctx.createOscillator(); wl.type = "sine"; wl.frequency.value = 0.07;
      const wg = ctx.createGain(); wg.gain.value = t.noise * 0.55;
      wl.connect(wg); wg.connect(g.gain); wl.start();
      noiseSrc._wl = wl;
    } else { bp.frequency.value = 900; }
    noiseSrc.connect(bp); bp.connect(g); g.connect(bus); noiseSrc.start();
    noiseSrc._g = g;
  }
  function stopNoise() {
    if (!noiseSrc) return;
    [noiseSrc._nl, noiseSrc._wl].forEach(o => { if (o) { try { o.stop(); } catch (e) {} } });
    try { noiseSrc.stop(); } catch (e) {}
    noiseSrc = null;
  }

  /* Catatan satu-shot */
  function pluck(freq, at, dur, vol, type, cut, opt) {
    opt = opt || {};
    const o = ctx.createOscillator(); o.type = type || "triangle"; o.frequency.value = freq;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cut || 2400;
    const g = ctx.createGain();
    const atk = opt.attack || 0.02, dec = opt.decay || dur;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dec);
    o.connect(f); f.connect(g); g.connect(bus);
    o.start(at); o.stop(at + Math.max(dec, dur) + 0.05);
    /* partial piano (inharmonis lembut) */
    if (opt.part) {
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = freq * opt.part;
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, at); g2.gain.exponentialRampToValueAtTime(vol * 0.35, at + 0.015);
      g2.gain.exponentialRampToValueAtTime(0.0001, at + dec * 0.6);
      o2.connect(f); o2.connect(g2); g2.connect(f);
      o2.start(at); o2.stop(at + dec + 0.05);
    }
  }
  /* Melodi bernapas — biola (saw+getar) & suling (sine+getar) */
  function lead(freq, at, dur, vol, type, cut, vibHz, vibC) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    const vib = ctx.createOscillator(); vib.type = "sine"; vib.frequency.value = vibHz || 5.4;
    const vg = ctx.createGain(); vg.gain.value = vibC == null ? 4.5 : vibC; /* cents */
    vib.connect(vg); vg.connect(o.detune);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cut || 2800; f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.10);
    g.gain.setValueAtTime(vol, at + dur * 0.68);
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    o.connect(f); f.connect(g); g.connect(bus);
    o.start(at); o.stop(at + dur + 0.06); vib.start(at); vib.stop(at + dur + 0.06);
  }
  /* Kicau burung — hutan */
  function chirp(at) {
    const o = ctx.createOscillator(); o.type = "sine";
    const f0 = 950 + Math.random() * 950;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.7, at + 0.06);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.15, at + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.016, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + 0.17);
  }
  function kick(at) {
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(46, at + 0.10);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.14, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + 0.2);
  }
  function hat(at) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.03, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    s.connect(f); f.connect(g); g.connect(bus); s.start(at); s.stop(at + 0.06);
  }

  /* Pad akor —1 suara tiap nada, serang lembut */
  function padChord(chord, root, at, dur, t) {
    chord.forEach(semi => {
      const freq = root * Math.pow(2, semi / 12);
      const o = ctx.createOscillator(); o.type = t.pad; o.frequency.value = freq; o.detune.value = (Math.random() * 8 - 4);
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = freq / 2;
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = t.bright; f.Q.value = 0.5;
      const g = ctx.createGain();
      const peak = 0.045;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + Math.min(1.4, dur * 0.35));
      g.gain.setValueAtTime(peak, at + dur * 0.72);
      g.gain.linearRampToValueAtTime(0.0001, at + dur + 1.2);
      const g2 = ctx.createGain(); g2.gain.value = 0.6;
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(bus);
      o.start(at); o.stop(at + dur + 1.3); o2.start(at); o2.stop(at + dur + 1.3);
    });
  }

  /* ── Scheduler ── */
  function tick() {
    if (!ctx || !playing || stopping) return;
    const t = cur;
    const stepDur = 60 / t.bpm / 2; /* nada seperdelapan */
    const chordLen = 16;
    const horizon = ctx.currentTime + 0.35;
    while (nextT < horizon) {
      const s = step % chordLen;
      if (s === 0) {
        const chord = PROG[t.prog][(Math.floor(step / chordLen)) % PROG[t.prog].length];
        const dur = chordLen * stepDur;
        padChord(chord, t.root, nextT, dur, t);
        pluck(t.root / 2, nextT, Math.min(1.8, dur), 0.085, "sine", 400); /* bass */
        if (t.hats && step % (chordLen * 2) === 0) { /* napas ti2 bar */ }
      }
      const chordNow = PROG[t.prog][(Math.floor(step / chordLen)) % PROG[t.prog].length];
      /* arpeggio / melodi */
      const a = t.arp[s];
      if (a) {
        const semi = chordNow.includes(a) ? a : chordNow[s % chordNow.length];
        const f = t.root * 2 * Math.pow(2, semi / 12);
        const c = t.color;
        if (c === "violin") lead(f, nextT, stepDur * 2.4, 0.05, "sawtooth", 2300, 5.4, 5);
        else if (c === "flute") lead(f, nextT, stepDur * 2.2, 0.055, "sine", 2000, 5.0, 3.5);
        else if (c === "piano") pluck(f, nextT, 0.7, 0.065, "triangle", 3000, { decay: 0.9, part: 2.01 });
        else if (c === "harp") pluck(f, nextT, 1.1, 0.055, "triangle", 2700, { decay: 1.3 });
        else if (c === "guitar") pluck(f, nextT, 0.6, 0.06, "triangle", 2500, { decay: 0.65 });
        else pluck(f, nextT, 0.55, 0.06, "triangle", 2600);
      }
      if (t.birds && Math.random() < 0.014) chirp(nextT + Math.random() * stepDur * 5);
      if (t.hats && s % 4 === 2) hat(nextT);
      if (t.kick && (s === 0 || s === 8)) kick(nextT);
      nextT += stepDur; step++;
    }
  }

  function startLoop() {
    if (timer) return;
    nextT = ctx.currentTime + 0.08; step = 0;
    timer = setInterval(tick, 90); tick();
  }
  function stopLoop() { if (timer) { clearInterval(timer); timer = null; } }

  /* ── Kontrol publik ── */
  function start() {
    ensure(); if (!ctx) return false;
    cur = tplOf(st.tpl);
    if (ctx.state === "suspended") ctx.resume();
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(st.muted ? 0 : st.vol, ctx.currentTime + 0.4);
    startNoise(cur); startWave(cur); startLoop();
    playing = true; st.on = true; save(); uiSync(); return true;
  }
  function stop() {
    if (!ctx) { playing = false; st.on = false; save(); uiSync(); return; }
    stopping = true;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    setTimeout(() => {
      stopLoop(); stopNoise(); stopWave();
      if (ctx && ctx.state === "running") { /* biarkan envelope sisa habis */ }
      stopping = false;
    }, 340);
    playing = false; st.on = false; save(); uiSync();
  }
  function toggle() { playing ? stop() : start(); }

  function setVol(v) {
    st.vol = Math.max(0, Math.min(1, v)); save();
    if (ctx && bus && !stopping) bus.gain.setTargetAtTime(st.muted ? 0 : st.vol, ctx.currentTime, 0.05);
    const sl = document.getElementById("musicVol"); if (sl && +sl.value !== Math.round(st.vol * 100)) sl.value = Math.round(st.vol * 100);
    const lb = document.getElementById("musicVolLbl"); if (lb) lb.textContent = Math.round(st.vol * 100) + "%";
  }
  function setMuted(m) {
    st.muted = !!m; save();
    if (ctx && bus && !stopping) bus.gain.setTargetAtTime(st.muted ? 0 : st.vol, ctx.currentTime, 0.05);
    uiSync();
  }
  function select(id) {
    if (!tplOf(id)) return;
    st.tpl = id; save();
    if (playing) { stop(); setTimeout(() => { if (st.on === false) { st.on = true; start(); } }, 400); }
    else uiSync();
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
    duckG.gain.setTargetAtTime(on ? 0.22 : 1, now, 0.12); /* turun ke22% saat bicara */
  }

  /* ── UI widget ── */
  const CSS = `
#musicFab{position:fixed;left:18px;bottom:18px;width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#2a9bd8,#4fb3e0);color:#fff;border:none;font-size:20px;cursor:pointer;box-shadow:0 8px22px rgba(42,155,216,.4);z-index:70;display:grid;place-items:center;transition:.2s}
#musicFab:hover{transform:scale(1.06)}
#musicFab.playing::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(42,155,216,.55);animation:musPulse1.6s ease-out infinite}
@keyframes musPulse{0%{transform:scale(.9);opacity:.8}100%{transform:scale(1.35);opacity:0}}
#musicPanel{position:fixed;left:18px;bottom:76px;width:272px;max-height:66vh;overflow:auto;background:#fff;border:1px solid #e4edf6;border-radius:16px;box-shadow:018px44px rgba(30,64,110,.22);z-index:71;padding:14px;display:none}
#musicPanel.open{display:block}
#musicPanel h4{font-size:13.5px;font-weight:800;color:#1e2a3f;margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center}
.mus-mood{font-size:11px;font-weight:800;color:#64748f;text-transform:uppercase;letter-spacing:.6px;margin:10px 0 5px}
.mtpl{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:#fbfdff;border:1px solid #e4edf6;border-radius:11px;padding:8px 10px;margin-bottom:6px;cursor:pointer;font-family:inherit;transition:.15s}
.mtpl:hover{border-color:#A8D9F2}
.mtpl.on{border-color:#2a9bd8;background:#eaf6fd;box-shadow:0 4px12px rgba(42,155,216,.18)}
.mtpl .mn{font-size:13px;font-weight:700;color:#1e2a3f;flex:1}
.mtpl .mw{font-size:10.5px;font-weight:800;color:#1e7fb8;background:#eaf6fd;border:1px solid #cfe7f6;border-radius:999px;padding:2px 8px;white-space:nowrap}
.mus-row{display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed #e4edf6}
.mus-row button{border:none;background:#f1f7fc;border-radius:10px;width:36px;height:34px;font-size:15px;cursor:pointer}
.mus-row button:hover{background:#e3f0fa}
#musicVol{flex:1;accent-color:#2a9bd8}
.mus-vol{font-size:11px;font-weight:800;color:#64748f;min-width:34px;text-align:right}
.mus-note{font-size:10.5px;color:#64748f;margin-top:8px;line-height:1.5;background:#f4f9fe;border-radius:9px;padding:7px 9px}
.mus-off{filter:grayscale(1);opacity:.6}
@media(max-width:640px){#musicPanel{width:calc(100vw -36px)}}`;

  function buildUI() {
    if (document.getElementById("musicFab")) return;
    const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
    const fab = document.createElement("button");
    fab.id = "musicFab"; fab.title = "Musik belajar"; fab.setAttribute("aria-label", "Musik belajar");
    fab.textContent = "🎵";
    document.body.appendChild(fab);
    const panel = document.createElement("div");
    panel.id = "musicPanel";
    let html = `<h4>🎵 Musik Belajar <button id="musicClose" style="border:none;background:none;font-size:16px;cursor:pointer">×</button></h4>`;
    ["Belajar", "Fokus", "Semangat", "Nyaman"].forEach(mood => {
      html += `<div class="mus-mood">${mood}</div>`;
      TPL.filter(t => t.mood === mood).forEach(t => {
        html += `<button class="mtpl" data-tpl="${t.id}"><span class="mn">${t.nama}</span><span class="mw">${WAVE_GLYPH[t.wave]} ${t.hz} Hz</span></button>`;
      });
    });
    html += `<div class="mus-row">
      <button id="musicPlay" title="Putar/Jeda">▶</button>
      <input type="range" id="musicVol" min="0" max="100" value="${Math.round(st.vol * 100)}" title="Volume">
      <span class="mus-vol" id="musicVolLbl">${Math.round(st.vol * 100)}%</span>
      <button id="musicMute" title="Matikan musik">🔊</button>
    </div>
    <div class="mus-note">Volume default nyaman30%. Gelombang samar (α/θ/δ) menemani di balik musik; saat Edlyn bicara volume otomatis turun. Klik 🔇 bila tak ingin musik.</div>`;
    panel.innerHTML = html;
    document.body.appendChild(panel);

    fab.addEventListener("click", () => { panel.classList.toggle("open"); uiSync(); });
    document.getElementById("musicClose").addEventListener("click", () => panel.classList.remove("open"));
    document.getElementById("musicPlay").addEventListener("click", toggle);
    document.getElementById("musicMute").addEventListener("click", () => setMuted(!st.muted));
    document.getElementById("musicVol").addEventListener("input", e => setVol(+e.target.value / 100));
    panel.querySelectorAll(".mtpl").forEach(b => b.addEventListener("click", () => { select(b.dataset.tpl); if (!playing) start(); }));
    uiSync();
    /* Kebijakan autoplay: mulai setelah gesture pertama bila sebelumnya menyala */
    const kick0 = () => { if (st.on && !playing) start(); else document.removeEventListener("pointerdown", kick0); };
    document.addEventListener("pointerdown", kick0);
  }
  function uiSync() {
    const fab = document.getElementById("musicFab"); if (!fab) return;
    fab.classList.toggle("playing", playing);
    fab.classList.toggle("mus-off", st.muted && !playing);
    const pb = document.getElementById("musicPlay"); if (pb) pb.textContent = playing ? "⏸" : "▶";
    const mb = document.getElementById("musicMute"); if (mb) { mb.textContent = st.muted ? "🔇" : "🔊"; mb.title = st.muted ? "Nyalakan musik" : "Matikan musik"; }
    document.querySelectorAll(".mtpl").forEach(b => b.classList.toggle("on", b.dataset.tpl === st.tpl));
    const sl = document.getElementById("musicVol"); if (sl && +sl.value !== Math.round(st.vol * 100)) sl.value = Math.round(st.vol * 100);
    const lb = document.getElementById("musicVolLbl"); if (lb) lb.textContent = Math.round(st.vol * 100) + "%";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildUI);
  else buildUI();

  window.EdlynMusic = {
    duck, start, stop, toggle, setVol, setMuted, select,
    state: () => Object.assign({}, st, { playing, ducked, waveVol: 0.005, waveCount: TPL.length }),
    templates: () => TPL.slice()
  };
})();
