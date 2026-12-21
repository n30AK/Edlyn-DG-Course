/* ============================================================
   Edlyn DG Course — Logika Aplikasi Utama
   ============================================================ */
(function () {
"use strict";
const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const D  = window.EDLYN;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
const pct = (c, t) => t ? Math.round((c / t) * 100) : 0;
const fmtDate = ts => new Date(ts).toLocaleDateString("id-ID", { day:"2-digit", month:"short", year:"numeric" });
const ic = (n, s) => window.EdlynIcons.svg(n, s || 18);
const TECHNAME = { analogi:"Analogi & Penggambaran", langkah:"Uraian Langkah Logis", visual:"Ringkas Visual", sederhana:"Bahasa Sederhana" };
const EMOJI_IC = { "📝":"file","🎯":"target","🔁":"rotate","🏆":"award","🩺":"activity","📊":"chart","🧠":"brain","🗂️":"layers","🤖":"sparkle","🗓️":"calendar","📴":"shield","📈":"chart","🌍":"globe","📜":"file","📐":"gauge","💰":"chart","👥":"users","🏫":"grad","🎓":"grad","🏅":"award","🤝":"users","📚":"book","📖":"layers","✍️":"file","🌐":"globe","➗":"gauge","⚖️":"target","🧮":"gauge" };
const thumbIco = e => EMOJI_IC[e] || "dot";

/* ================= VOICE (TTS) & MIC (STT) ================= */
const Voice = {
  ok: typeof window !== "undefined" && ("speechSynthesis" in window || !!window.EdlynTTS),
  auto: localStorage.getItem("edlyn_voice_auto") !== "0",
  rate: +(localStorage.getItem("edlyn_voice_rate") || 1),
  mood: { rate: 0, pitch: 0 },   /* offset emosi dari Companion */
  active: false,
  _v: null,
  _chain: 0,
  init() {
    if (!this.ok) return;
    const load = () => {
      const vs = speechSynthesis.getVoices();
      /* Persona Edlyn: suara remaja wanita — periang, ramah, percaya diri.
         Skor: suara Indonesia perempuan nomor satu, suara pria dijauhkan. */
      const score = v => {
        const n = String(v.name || "").toLowerCase();
        let s = 0;
        if (/gadis|damayanti|siti|putri|perempuan|wanita|female|nadia|diana|sarah|sinta|gadis/.test(n)) s += 14;
        if (/andika|ardi|rizwan|bima|ardi|mahdi|male|pria|laki/.test(n)) s -= 12;
        if (/google/.test(n)) s += 8;
        if (/natural|premium|enhanced/.test(n)) s += 6;
        if (/^id/i.test(v.lang || "")) s += 3;
        if (/compact/.test(n)) s -= 4;
        return s;
      };
      const byScore = (a, b) => score(b) - score(a);
      const idl = vs.filter(v => /^id/i.test(v.lang || "")).sort(byScore);
      this._v = idl[0]
        || vs.filter(v => /^en[-_]GB/i.test(v.lang || "")).sort(byScore)[0]
        || vs.filter(v => /^en[-_]US/i.test(v.lang || "")).sort(byScore)[0]
        || vs.slice().sort(byScore)[0] || null;
    };
    load();
    speechSynthesis.onvoiceschanged = load;
    /* Chrome Android/iOS: speak() tanpa gestur user sering DIAM — kunci sekali di gestur pertama */
    const unlock = () => {
      try {
        const u = new SpeechSynthesisUtterance(" "); u.volume = 0;
        speechSynthesis.speak(u);
        setTimeout(() => { try { speechSynthesis.cancel(); } catch (e) {} }, 40);
      } catch (e) {}
      ["pointerdown", "keydown", "touchend"].forEach(ev => window.removeEventListener(ev, unlock));
    };
    ["pointerdown", "keydown", "touchend"].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
  },
  /* Prosodi suara remaja wanita — DIPAKAI jalur web & jalur native (APK) */
  prosody(txt) {
    const isQ = /\?\s*$/.test(txt), isEx = /!\s*$/.test(txt);
    const mo = this.mood || { rate: 0, pitch: 0 };
    return {
      rate: Math.min(1.4, Math.max(0.6, this.rate * (isQ ? 1.05 : txt.length > 150 ? 0.97 : 1.02) + (mo.rate || 0))),
      pitch: Math.min(1.7, Math.max(0.5, 1.18 + (isQ ? 0.16 : isEx ? 0.10 : 0.01) + (mo.pitch || 0)))
    };
  },
  clean(t) {
    const base = (window.EdlynAI && window.EdlynAI.normalizeSpeech)
      ? window.EdlynAI.normalizeSpeech(t) : String(t || "");
    return base
      .replace(/<[^>]+>/g, " ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu, " ")
      .replace(/[*#`_>]/g, "")
      .replace(/\s+/g, " ").trim();
  },
  speak(t, onend) {
    const txt = this.clean(t);
    if (!txt) { onend && onend(); return false; }
    const chain = ++this._chain;
    /* ── Jembatan TTS native Android (APK): WebView tidak mengeluarkan suara ── */
    if (window.EdlynTTS) {
      try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
      document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
      this.active = true; syncVoiceFab();
      window.EdlynMusic && EdlynMusic.duck(true);
      let done = false;
      const finish = () => {
        if (done || chain !== this._chain) return; done = true;
        window.__edlynTtsEnd = null;
        this.active = false; syncVoiceFab();
        window.EdlynMusic && EdlynMusic.duck(false);
        document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
        onend && onend();
      };
      window.__edlynTtsEnd = finish;
      setTimeout(finish, Math.min(45000, 5000 + txt.length * 80)); /* jaga-jawa bila callback hilang */
      /* rate & pitch dari prosodi (mood companion + pengaturan pengguna) ikut ke native */
      const pr = this.prosody(txt);
      try { window.EdlynTTS.speak(txt, pr.rate, pr.pitch); }
      catch (e1) { try { window.EdlynTTS.speak(txt); } catch (e2) { finish(); return false; } }
      return true;
    }
    if (!this.ok) return false;
    speechSynthesis.cancel();
    document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
    this.active = true; syncVoiceFab();
    window.EdlynMusic && EdlynMusic.duck(true); /* musik mengecil saat Edlyn bicara */
    const chunks = splitSpeech(txt);
    let i = 0;
    const finish = () => {
      if (chain !== this._chain) return;
      this.active = false; syncVoiceFab();
      window.EdlynMusic && EdlynMusic.duck(false); /* volume musik pulih */
      document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
      onend && onend();
    };
    const next = () => {
      if (chain !== this._chain) return;
      if (i >= chunks.length) { finish(); return; }
      const c = chunks[i++];
      try {
        const u = new SpeechSynthesisUtterance(c);
        if (this._v) u.voice = this._v;
        u.lang = (this._v && /^id/i.test(this._v.lang || "") && this._v.lang) || "id-ID";
        /* Suara remaja wanita — prosodi bersama (web & native) */
        const pr = this.prosody(c);
        u.rate = pr.rate;
        u.pitch = pr.pitch;
        u.onend = () => { if (chain !== this._chain) return; setTimeout(next, i < chunks.length ? 70 : 0); };
        u.onerror = () => { if (chain !== this._chain) return; setTimeout(next, 50); };
        try { speechSynthesis.resume(); } catch (e) {}   /* Chrome: status paused macet */
        speechSynthesis.speak(u);
      } catch (e) { setTimeout(next, 60); }
    };
    /* Android Chrome: speak() ~sesaat setelah cancel sering diam — jeda dulu */
    setTimeout(() => { if (chain === this._chain) next(); }, 55);
    return true;
  },
  stop() {
    this._chain++;
    this.active = false; syncVoiceFab();
    window.EdlynMusic && EdlynMusic.duck(false);
    window.__edlynTtsEnd = null;
    if (window.EdlynTTS) { try { window.EdlynTTS.stop(); } catch (e) {} }
    try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
  },
  toggleAuto() {
    this.auto = !this.auto;
    localStorage.setItem("edlyn_voice_auto", this.auto ? "1" : "0");
    if (!this.auto) this.stop();
    return this.auto;
  }
};
function splitSpeech(txt) {
  const DEC = "\u0001";
  const src = String(txt).replace(/(\d)\.(\d)/g, "$1" + DEC + "$2");
  const parts = src.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [src];
  const out = [];
  parts.forEach(p => {
    p = p.split(DEC).join(".").trim();
    if (!p) return;
    if (p.length <= 180) { out.push(p); return; }
    let s = p;
    while (s.length > 200) {
      let cut = -1;
      for (const sep of [". ", ", ", "; ", " — ", " "]) {
        const idx = s.lastIndexOf(sep, 165);
        if (idx > 50) { cut = idx + sep.length; break; }
      }
      if (cut < 0) cut = 165;
      out.push(s.slice(0, cut).trim());
      s = s.slice(cut).trim();
    }
    if (s) out.push(s);
  });
  return out.filter(Boolean);
}
function syncVoiceFab() {
  const f = document.getElementById("voiceStopFab");
  if (f) f.hidden = !(typeof Voice !== "undefined" && Voice.active && Voice.ok);
}
(function bindVoiceStop() {
  const f = document.getElementById("voiceStopFab");
  if (f) f.addEventListener("click", () => { Voice.stop(); });
})();
document.addEventListener("visibilitychange", () => {
  if (document.hidden && typeof Voice !== "undefined" && Voice.active) Voice.stop();
});
const Ear = {
  ok: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  _r: null, active: false,
  start(onText) {
    if (!this.ok) { toast("Pengenalan suara tidak didukung browser ini — ketik saja ya."); return; }
    if (this.active) { this.stop(); return; }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new R();
    r.lang = "id-ID"; r.interimResults = false; r.maxAlternatives = 1;
    this._r = r; this.active = true;
    document.querySelectorAll(".icon-btn.mic").forEach(b => b.classList.add("listening"));
    r.onresult = e => { const t = e.results[0][0].transcript; onText && onText(t); };
    r.onend = r.onerror = () => this.stop();
    try { r.start(); } catch (e) { this.stop(); }
  },
  stop() {
    this.active = false;
    try { this._r && this._r.stop(); } catch (e) {}
    document.querySelectorAll(".icon-btn.mic").forEach(b => b.classList.remove("listening"));
  }
};

/* ================= STATE ================= */
const KEY = "edlyn_state_v1";
const def = () => ({
  xp: 0, streak: 0, lastDay: null,
  attempts: { n: 0, correct: 0 },
  answered: {},
  subjectStats: {}, topicStats: {},
  tryouts: [], srs: {}, books: {},
  diagnostic: null,
  calc: { score: 620, cons: 2, days: 120, acc: 70 },
  grades: {},
  profile: {
    style: null, lastTechnique: null, lastTopic: null,
    techniques: {}, techniqueWins: {}, triedForTopic: {},
    confusion: 0, confusionByTopic: {}, resp: [], sessions: 0
  },
  chatSeen: false, lastAction: null
});
let S;
try { S = Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
catch (e) { S = def(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
if (!S.profile) S.profile = def().profile;

/* ---------- Profil Belajar (dianalisis AI) ---------- */
function renderLearner() {
  const p = S.profile || {}, st = styleName();
  const resp = p.resp || [];
  const avg = resp.length ? (resp.reduce((x, y) => x + y, 0) / resp.length / 1000).toFixed(1) : "—";
  const conf = Object.entries(p.confusionByTopic || {}).sort((a, b) => b[1] - a[1])[0];
  const used = Object.keys(p.techniques || {});
  const cards = [
    { i:"brain", b: st || "Belum terdeteksi", s: st ? "Penjelasan Edlyn disesuaikan ke gaya ini" : "AI menganalisis gaya setelah beberapa interaksi" },
    { i:"clock", b: avg + " dtk", s: `Rata-rata waktu menjawab · ${(p.sessions || 0)} sesi tercatat` },
    { i:"activity", b: (p.confusion || 0) + "×", s: conf ? `Tandai "belum paham" terbanyak: ${conf[0]} (${conf[1]}×)` : "Belum ada penanda kebingungan" },
    { i:"sparkle", b: used.length + " teknik", s: used.length ? used.map(k => TECHNAME[k]).join(" · ") : "Analogi · Langkah · Visual · Sederhana" }
  ];
  const box = $("#learnerBody");
  if (box) box.innerHTML = cards.map((c, i) =>
    `<div class="ln-card ${i === 0 ? "ln-style" : ""}"><div class="ln-ico">${ic(c.i, 17)}</div><b>${c.b}</b><span>${c.s}</span></div>`).join("");
}
function styleName() {
  const p = S.profile, w = p.techniqueWins || {};
  let best = Object.entries(w).sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) return TECHNAME[best[0]] || best[0];
  const u = p.techniques || {};
  best = Object.entries(u).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 0 ? (TECHNAME[best[0]] || best[0]) : null;
}
function noteResponse(ms, ok, topic) {
  const p = S.profile;
  p.resp = (p.resp || []).concat([Math.min(ms || 0, 120000)]).slice(-20);
  if (p.lastTechnique) {
    p.techniques[p.lastTechnique] = (p.techniques[p.lastTechnique] || 0) + 1;
    if (ok) p.techniqueWins[p.lastTechnique] = (p.techniqueWins[p.lastTechnique] || 0) + 1;
  }
  if (topic) p.lastTopic = topic;
  p.style = styleName();
  save();
  try { const j = window.Companion && window.Companion.jarvisEvent(ok ? "right" : "wrong", topic); if (j) jarvisPush(j); } catch (e) {}
}
function noteConfusion(topic) {
  const p = S.profile;
  p.confusion = (p.confusion || 0) + 1;
  if (topic) {
    p.confusionByTopic[topic] = (p.confusionByTopic[topic] || 0) + 1;
    if (p.confusionByTopic[topic] === 3) {
      window.EdlynAI.grow(topic, `Anda menandai belum paham 3× pada topik ini, sehingga Edlyn menyusun jalur penjelasan alternatif khusus.`);
      toast("🧠 Edlyn menyesuaikan cara menjelaskan topik ini secara mandiri");
    }
  }
  save(); updateStyleChip();
  try { const j = window.Companion && window.Companion.jarvisEvent("confusion", topic); if (j) jarvisPush(j); } catch (e) {}
}
function updateStyleChip() {
  const el = $("#chatStyleChip");
  if (el) {
    const st = styleName();
    el.innerHTML = ic("brain", 12) + " Gaya: " + (st || "belum terdeteksi");
  }
}

function touchStreak() {
  const today = new Date().toDateString();
  if (S.lastDay === today) return;
  const yest = new Date(Date.now() - 864e5).toDateString();
  S.streak = (S.lastDay === yest) ? S.streak + 1 : 1;
  S.lastDay = today;
}
function addXp(n) { S.xp += n; }
function updateTopbar() {
  $("#streakVal").textContent = S.streak;
  $("#xpVal").textContent = S.xp;
}

/* ================= TOAST ================= */
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

/* ================= NAVIGASI ================= */
/* ===== Jurusan tujuan — daftar gabungan IPS+IPA, umum untuk semua jurusan ===== */
const MAJORS_IPS = ["Psikologi","Ekonomi","Manajemen","Akuntansi","Hukum","Ilmu Komunikasi","Ilmu Politik","Sosiologi","Hubungan Internasional","Pendidikan","Kesehatan Masyarakat","Antropologi"];
const MAJORS_IPA = ["Kedokteran","Kedokteran Gigi","Farmasi","Teknik Lingkungan","Arsitektur","Biologi","Kimia","Fisika","Pendidikan IPA","Keperawatan","Teknik Industri","Statistika"];
const MAJORS = [...MAJORS_IPS, ...MAJORS_IPA];
const IPS_SUBJ = new Set(["Ekonomi","Sosiologi","Geografi","Sejarah"]);
const IPA_SUBJ = new Set(["Fisika","Kimia","Biologi","IPAS"]);
function trackName(){ try{ return localStorage.getItem("edlyn_track") === "IPA" ? "IPA" : "IPS"; }catch(e){ return "IPS"; } }
function subjTrackOK(name){ return trackName() === "IPA" ? !IPS_SUBJ.has(name) : !IPA_SUBJ.has(name); }
function catTrackOK(cat){ return trackName() === "IPA" ? !IPS_SUBJ.has(cat) : !IPA_SUBJ.has(cat); }
/* ===== Relevansi e-book: jalur aktif + fakultas/jurusan tujuan ===== */
const SHARED_CATS = ["Bahasa Indonesia","Bahasa Inggris","Matematika","Pendidikan Kewarganegaraan","Strategi UTBK"];
const MAJOR_CATS = {
  "Psikologi":["Pengantar Psikologi","Statistika"],
  "Ekonomi":["Ekonomi","Statistika"],"Manajemen":["Ekonomi","Statistika"],"Akuntansi":["Ekonomi","Statistika"],
  "Hukum":["Pendidikan Kewarganegaraan","Ekonomi","Sejarah"],
  "Ilmu Komunikasi":["Bahasa Indonesia","Sosiologi"],"Ilmu Politik":["Pendidikan Kewarganegaraan","Sosiologi","Sejarah"],
  "Sosiologi":["Sosiologi","Geografi"],"Hubungan Internasional":["Geografi","Sejarah","Bahasa Inggris"],
  "Pendidikan":["Bahasa Indonesia","Pendidikan Kewarganegaraan","Matematika"],
  "Kesehatan Masyarakat":["Biologi","IPAS","Statistika"],"Antropologi":["Sosiologi","Geografi","Sejarah"],
  "Kedokteran":["Biologi","IPAS","Kimia"],"Kedokteran Gigi":["Biologi","Kimia","IPAS"],"Farmasi":["Kimia","Biologi"],
  "Teknik Lingkungan":["Fisika","Kimia","Matematika"],"Arsitektur":["Fisika","Matematika"],
  "Biologi":["Biologi","IPAS"],"Kimia":["Kimia","Biologi"],"Fisika":["Fisika","Matematika"],
  "Pendidikan IPA":["IPAS","Biologi","Kimia","Fisika"],"Keperawatan":["Biologi","IPAS","Kimia"],
  "Teknik Industri":["Fisika","Matematika"],"Statistika":["Statistika","Matematika"]
};
function majorCats(){ return MAJOR_CATS[majorName()] || []; }
function bookRelevant(b){ const c = majorCats(); return c.includes(b.cat) ? 2 : (SHARED_CATS.includes(b.cat) ? 1 : 0); }
function bookOK(b){
  if (b.customPdf) return true;            /* e-book hasil persetujuan admin selalu tampil */
  if (!catTrackOK(b.cat)) return false;
  if (trackName() === "IPA" && majorName() !== "Psikologi"){
    if (b.cat === "Pengantar Psikologi") return false;
    if (b.id === "BK-02" || /Metode Penelitian Psikologi/i.test(b.title || "")) return false;
  }
  return true;
}
function bookSort(a, b){ return (bookRelevant(b) - bookRelevant(a)) || ((b.pop || 0) - (a.pop || 0)); }
function rebuildMajorOptions(){
  const cur = majorName();
  const opt = x => `<option ${x===cur?"selected":""}>${x}</option>`;
  const html = `<optgroup label="Jalur IPS — Sosial & Humaniora">${MAJORS_IPS.map(opt).join("")}</optgroup><optgroup label="Jalur IPA — Sains, Kesehatan & Teknik">${MAJORS_IPA.map(opt).join("")}</optgroup>`;
  ["fMajor","heroMajor"].forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    el.innerHTML = html;
    if (MAJORS.includes(cur)) el.value = cur;
  });
}
function applyTrack(){
  const t = trackName();
  const ft = document.getElementById("fTrack"); if (ft && ft.value !== t) ft.value = t;
  rebuildMajorOptions();
  bankF.subject = "Semua"; bookCat = "Semua"; bookPage = 1; bankPage = 1;
  try { renderBank(); } catch(e){}
  try { renderFacetSelects(); } catch(e){}
  try { renderEbooks(); } catch(e){}
  try { renderKelas(); } catch(e){}
  try { renderTryouts(); } catch(e){}
  applyMajor();
  applyTrackLabels();
}
function applyTrackLabels(){
  const t = trackName();
  document.querySelectorAll("#heroTrackChips .track-chip").forEach(c => c.classList.toggle("active", c.dataset.track === t));
  const nk = document.getElementById("navKelasLabel"); if (nk) nk.textContent = `Kelas X–XII ${t}`;
  const av = document.getElementById("avatarTrack"); if (av) { av.textContent = t; av.title = `Siswa Jalur ${t}`; }
  const kh = document.getElementById("kelasHeading"); if (kh) kh.textContent = `Pelajaran ${t} Kelas X, XI & XII`;
  const rh = document.getElementById("roadmapHead"); if (rh) rh.textContent = `Roadmap 16 Minggu — ${t} menuju ${majorName()}`;
}
function majorName(){ try { return localStorage.getItem("edlyn_major") || "Psikologi"; } catch(e){ return "Psikologi"; } }
function mj(s){ const m = majorName(); return m === "Psikologi" ? s : String(s).replace(/Psikologi/g, m); }
function applyMajor(){
  const m = majorName();
  const hb = document.getElementById("heroBadge");
  if (hb) hb.innerHTML = `Program Lolos — Jalur S1 <b>${m}</b> · Jalur ${trackName()} · Selaras Kurikulum Merdeka TP 2026/2027`;
  const ht = document.getElementById("heroTitleMaj");
  if (ht) ht.textContent = `${trackName()} → ${m}`;
  const gm = document.getElementById("gaugeMajor");
  if (gm) gm.textContent = m;
  const fm = document.getElementById("fMajor");
  if (fm && fm.value !== m) fm.value = m;
  const hm = document.getElementById("heroMajor");
  if (hm && hm.value !== m) hm.value = m;
  const rh = document.getElementById("roadmapHead");
  if (rh) rh.textContent = `Roadmap 16 Minggu — ${trackName()} menuju ${m}`;
}
window.EDLYN = window.EDLYN || {};
window.EDLYN.majorName = majorName;

/* ===== Gambar kategori ( SkillRise — banner kartu ) ===== */
const CAT_IMG = {
  "Ekonomi":"cat-ekonomi","Sosiologi":"cat-sosiologi","Geografi":"cat-geografi","Sejarah":"cat-sejarah",
  "Bahasa Indonesia":"cat-bahasa-indonesia","Bahasa Inggris":"cat-bahasa-inggris","Matematika":"cat-matematika",
  "Pendidikan Kewarganegaraan":"cat-pendidikan-kewarganegaraan","Pengantar Psikologi":"cat-pengantar-psikologi",
  "Statistika":"cat-statistika","Strategi UTBK":"cat-strategi-utbk",
  ekonomi:"cat-ekonomi",sosiologi:"cat-sosiologi",geografi:"cat-geografi",sejarah:"cat-sejarah",
  matematika:"cat-matematika","bahasa-indonesia":"cat-bahasa-indonesia","bahasa-inggris":"cat-bahasa-inggris",
  "Fisika":"cat-fisika","Kimia":"cat-kimia","Biologi":"cat-biologi","IPAS":"cat-ipas",
  fisika:"cat-fisika",kimia:"cat-kimia",biologi:"cat-biologi",ipas:"cat-ipas"
};
function imgTag(cat, eager){
  const sl = CAT_IMG[cat];
  return sl ? `<img class="b-img" src="img/${sl}.jpg" alt=""${eager ? "" : ` loading="lazy"`} onerror="this.remove()">` : "";
}

/* ===== Tautan video ringan (link saja — aplikasi tetap ringan & offline-ready) ===== */
function videoBoxHTML(q){
  const y = "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
  const t = "https://www.tiktok.com/search?q=" + encodeURIComponent(q);
  const g = "https://www.google.com/search?q=" + encodeURIComponent(q + " pembahasan video");
  const sh = q.length > 46 ? q.slice(0, 46) + "…" : q;
  return `<div class="video-box">🎬 <b>Video dari internet</b> — tautan ringan ke sumber eksternal (tab baru; aplikasi tetap berjalan offline)
    <div class="video-links">
      <a class="v-link" href="${y}" target="_blank" rel="noopener">▶️ YouTube — ${sh}</a>
      <a class="v-link" href="${t}" target="_blank" rel="noopener">🎵 TikTok — ${sh}</a>
      <a class="v-link" href="${g}" target="_blank" rel="noopener">🔎 Google Video</a>
    </div></div>`;
}

/* ===== Flashcard rotator — pilihan e-book & literasi ===== */
let flashI = 0, flashTimer = null, flashPause = false;
function flashPicks(){
  const bs = allBooks().filter(bookOK);
  const want = Array.from(new Set([...majorCats(), ...SHARED_CATS,
    ...(trackName() === "IPA" ? ["Fisika","Kimia","Biologi","IPAS"] : ["Ekonomi","Sosiologi","Geografi","Sejarah"])]));
  const out = [];
  want.forEach(cat => {
    const c = bs.filter(b => b.cat === cat);
    if (c.length) { c.sort((a,b) => (b.pop||0)-(a.pop||0)); out.push(c[0]); }
  });
  bs.slice().sort((a,b)=>(b.pop||0)-(a.pop||0)).forEach(b => { if (out.length < 6 && out.indexOf(b) < 0) out.push(b); });
  return out;
}
function renderFlashRot(){
  const el = document.getElementById("flashRot"); if (!el) return;
  const picks = flashPicks(); if (!picks.length) return;
  el.innerHTML = picks.map((b,i) => `
    <div class="flash-slide${i===0?" on":""}">
      <div class="flash-img book-thumb ${b.theme||"t1"}">${imgTag(b.cat, true)}<div class="b-emoji">${b.icon||"📖"}</div></div>
      <div class="flash-body">
        <span class="flash-tag">⭐ Pilihan Literasi · ${b.cat}</span>
        <div class="flash-title">${b.title}</div>
        <div class="flash-desc">${b.desc}</div>
        <div style="margin-top:6px"><button class="btn btn-sm btn-primary" data-open="${b.id}">Buka sekarang →</button></div>
      </div>
    </div>`).join("") + `<div class="flash-dots">${picks.map((_,i)=>`<i class="${i===0?"on":""}" data-i="${i}"></i>`).join("")}</div>`;
  el.querySelectorAll("[data-open]").forEach(btn => btn.addEventListener("click", e => { e.stopPropagation(); openBook(btn.dataset.open); }));
  el.querySelectorAll(".flash-dots i").forEach(d => d.addEventListener("click", () => flashShow(+d.dataset.i)));
  el.onmouseenter = () => flashPause = true;
  el.onmouseleave = () => flashPause = false;
  if (!flashTimer) flashTimer = setInterval(() => {
    const v = document.getElementById("view-ebook");
    const n = el.querySelectorAll(".flash-slide").length;
    if (flashPause || !n || !v || !v.classList.contains("active")) return;
    flashShow((flashI + 1) % n);
  }, 4500);
}
function flashShow(i){
  const el = document.getElementById("flashRot"); if (!el) return;
  const slides = el.querySelectorAll(".flash-slide"); if (!slides.length) return;
  flashI = ((i % slides.length) + slides.length) % slides.length;
  slides.forEach((s,j) => s.classList.toggle("on", j === flashI));
  el.querySelectorAll(".flash-dots i").forEach((d,j) => d.classList.toggle("on", j === flashI));
}

function go(view) {
  if (typeof Voice !== "undefined" && Voice.active) Voice.stop();   /* keluar/tukar menu → suara Edlyn berhenti */
  /* tinggalkan view yang punya overlay terbuka → tutup rapi */
  if (view !== "ebook" && !$("#readerWrap").hidden) {
    $("#readerWrap").hidden = true;
    $("#ebookGrid").hidden = false;
    $("#bookCount").hidden = false;
  }
  if (view !== "kelas" && !$("#gradeReader").hidden) {
    $("#gradeReader").hidden = true;
    $("#gradeGrid").hidden = false;
  }
  $$(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + view));
  $$(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === view));
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0 });
  if (view === "analytics") renderAnalytics();
  if (view === "diary") { try { window.renderDiary(); } catch (e) {} }
  if (view === "target") { renderUnis(); }
  if (view === "chat") { renderChat(); setTimeout(() => $("#chatInput").focus(), 80); }
}
$("#mainNav").addEventListener("click", e => {
  const it = e.target.closest(".nav-item"); if (it) go(it.dataset.view);
});
document.addEventListener("click", e => {
  const g = e.target.closest("[data-goto]"); if (g) go(g.dataset.goto);
});
$("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

/* ================= PROBABILITAS ================= */
function probFor(uni) {
  const c = S.calc, last = S.tryouts[0];
  const score = last ? Math.round(last.score * 0.6 + c.score * 0.4) : c.score;
  let p = 1 / (1 + Math.exp(-(score - uni.base) / 70));
  p += (c.cons - 2) * 0.06 + Math.min(c.days, 300) / 300 * 0.08 + (c.acc - 65) / 100 * 0.30 - 0.02;
  return clamp(Math.round(p * 100), 3, 97);
}
function overallProb() {
  const avg = D.UNIVERSITIES.reduce((s, u) => s + probFor(u), 0) / D.UNIVERSITIES.length;
  return Math.round(avg);
}
function renderGauge() {
  const p = overallProb();
  const circle = $("#gaugeCircle");
  if (circle) {
    const circ = 2 * Math.PI * 52;
    circle.style.strokeDasharray = circ;
    circle.style.strokeDashoffset = circ * (1 - p / 100);
    circle.style.stroke = p >= 60 ? "#34d399" : p >= 35 ? "#fbbf24" : "#8ea6ff";
  }
  $("#gaugeVal").textContent = p + "%";
  $("#hsProb").textContent = p + "%";
  const note = $("#gaugeNote");
  if (note) {
    note.textContent = p >= 70 ? "Peluang sangat kuat — jaga konsistensi tryout!"
      : p >= 45 ? "Peluang realistis — perkuat topik lemah via SRS."
      : "Peluang masih tipis — fokus latihan soal lemah & 2 tryout/minggu.";
  }
}

/* ================= RECORD JAWABAN & SRS ================= */
function advanceSrs(id) {
  const c = S.srs[id]; if (!c) return;
  c.stage++;
  const iv = [1, 3, 7, 14][c.stage];
  if (iv === undefined) delete S.srs[id];
  else c.due = Date.now() + iv * 864e5;
}
function recordAnswer(q, correct) {
  S.attempts.n++;
  if (correct) S.attempts.correct++;
  const ss = S.subjectStats[q.subject] || (S.subjectStats[q.subject] = { c: 0, t: 0 });
  ss.t++; if (correct) ss.c++;
  const ts = S.topicStats[q.topic] || (S.topicStats[q.topic] = { c: 0, t: 0, subject: q.subject });
  ts.t++; if (correct) ts.c++;
  if (!(q.id in S.answered)) S.answered[q.id] = correct;
  if (correct) {
    S.profile.topicLevel = S.profile.topicLevel || {};
    const order = { "Dasar": 0, "Menengah": 1, "Lanjutan": 2 };
    const lvl = q.level || "Dasar";
    const cur = S.profile.topicLevel[q.topic];
    if (cur == null || (order[lvl] || 0) > (order[cur] || 0)) S.profile.topicLevel[q.topic] = lvl;
  }
  if (!correct) {
    const c = S.srs[q.id];
    if (c) c.due = Date.now() + 864e5;           // salah ulang → jadwal digeser besok, tahap dipertahankan
    else S.srs[q.id] = { due: Date.now() + 864e5, stage: 0 };
  } else advanceSrs(q.id);
  touchStreak(); addXp(correct ? 10 : 2); save(); updateTopbar();
}
function checkUpgrades() {
  if (!window.EdlynGen) return;
  const recs = window.EdlynGen.upgradePlan(S.profile);
  S.profile.upgraded = S.profile.upgraded || {};
  let added = 0;
  recs.forEach(r => {
    const key = r.topic + "→" + r.to;
    if (S.profile.upgraded[key]) return;
    S.profile.upgraded[key] = true; added++;
    CHAT.push({
      role: "ai",
      text: `🎯 Naik level! Topik "${r.topic}" sudah kamu kuasai di level ${r.from}. Edlyn menyiapkan soal level ${r.to} yang lebih tinggi untuk memperdalam — kerjakan sekarang agar pemahamanmu naik otomatis.`,
      ts: Date.now(),
      upgrade: { topic: r.topic, level: r.to }
    });
  });
  if (added) { save(); renderChat(); toast("Edlyn menyiapkan soal level lebih tinggi — cek chat 🎯"); }
}
function dueSrs() {
  const now = Date.now();
  return Object.entries(S.srs).filter(([, v]) => v.due <= now).map(([id]) => allQ().find(q => q.id === id)).filter(Boolean);
}
function weakTopics(limit) {
  return Object.entries(S.topicStats)
    .filter(([, v]) => v.t >= 2)
    .map(([k, v]) => ({ name: k, subject: v.subject, acc: pct(v.c, v.t), t: v.t }))
    .sort((a, b) => a.acc - b.acc || b.t - a.t)
    .slice(0, limit || 5);
}

/* ================= BERANDA ================= */
function renderHome() {
  const a = S.attempts;
  $("#hsQuestions").textContent = a.n;
  $("#hsAcc").textContent = pct(a.correct, a.n) + "%";
  renderGauge();

  const stats = [
    { ico:"file", val:a.n, lab:"Soal dijawab", sub:`${a.correct} benar` },
    { ico:"target", val:pct(a.correct, a.n) + "%", lab:"Akurasi rata-rata", sub:a.n ? "terus berlatih → naik" : "kerjakan diagnostik dulu" },
    { ico:"rotate", val:dueSrs().length, lab:"Kartu SRS jatuh tempo", sub:"10 menit/hari anti lupa" },
    { ico:"award", val:S.tryouts[0] ? S.tryouts[0].score : "—", lab:"Skor tryout terakhir", sub:`${S.tryouts.length} tryout selesai` }
  ];
  $("#statGrid").innerHTML = stats.map(s => `
    <div class="stat-card"><div class="s-ico">${ic(s.ico, 20)}</div>
    <div class="s-val">${s.val}</div><div class="s-lab">${s.lab}</div><div class="s-sub">${s.sub}</div></div>`).join("");

  // Lanjutkan belajar — hanya buku relevan dengan jalur & jurusan tujuan
  const cont = [];
  const bks = allBooks().filter(bookOK);
  bks.filter(b => { const p = S.books[b.id]; const d = p && p.done ? p.done.length : 0; return d > 0 && d < (b.chapters || []).length; })
     .sort(bookSort).forEach(b => {
    const p = S.books[b.id]; const done = p.done.length;
    cont.push({ icon:b.icon, title:b.title, sub:`Bab ${done + 1} dari ${b.chapters.length}`, pct:Math.round(done / b.chapters.length * 100), goto:() => openBook(b.id) });
  });
  bks.filter(b => !S.books[b.id]).sort(bookSort).slice(0, 5).forEach(b => {
    cont.push({ icon:b.icon, title:b.title, sub:"Belum dibaca", pct:0, goto:() => openBook(b.id) });
  });
  const due = dueSrs();
  if (due.length) cont.unshift({ icon:"rotate", title:`Ulangi ${due.length} kartu SRS jatuh tempo`, sub:"Soal yang pernah salah", pct:50, goto:() => startSrsQuiz() });
  $("#continueList").innerHTML = cont.slice(0, 5).map((c, i) => `
    <div class="continue-row" data-ci="${i}">
      <div class="cr-thumb">${ic(thumbIco(c.icon), 18)}</div>
      <div class="cr-main"><div class="cr-title">${c.title}</div><div class="cr-sub">${c.sub}</div>
      <div class="progress"><i style="width:${c.pct}%"></i></div></div>
      <div class="cr-pct">${c.pct}%</div>
    </div>`).join("") || `<div class="empty-note">Mulai dari Diagnostik untuk rekomendasi personal.</div>`;
  $$("#continueList .continue-row").forEach(r => r.addEventListener("click", () => cont[+r.dataset.ci].goto()));

  // Populer minggu ini — selaras jalur & jurusan tujuan
  const pop = allBooks().filter(bookOK).sort(bookSort).slice(0, 5);
  $("#popularList").innerHTML = pop.map((b, i) => `
    <li class="rank-item" data-bid="${b.id}">
      <div class="rank-num">${i + 1}</div>
      <div class="rank-main"><div class="rank-title">${ic(thumbIco(b.icon), 14)} ${b.title}</div>
      <div class="rank-meta">${(b.chapters || []).length} bab · ${b.tries || b.pop || 0} pembaca</div></div>
      <div class="rank-rate">${b.rating != null ? "★ " + b.rating : "🔥 " + (b.pop || 0)}</div>
    </li>`).join("");
  $$("#popularList .rank-item").forEach(r => r.addEventListener("click", () => openBook(r.dataset.bid)));

  // Fitur pembeda
  const feats = [
    { ico:"activity", tag:"Adaptif", t:"Diagnostik Cepat", d:"6 soal lintas domain → 3 lubang nilai Anda terdeteksi, latihan langsung menyasar kelemahan." },
    { ico:"chart", tag:"Baru", t:"Probabilitas Lolos", d:`Simulasi peluang per kampus ${majorName()} dari skor, konsistensi, waktu & akurasi — diperbarui tiap tryout.` },
    { ico:"rotate", tag:"Sains", t:"SRS Anti-Lupa", d:"Soal yang salah otomatis kembali pada interval 1 → 3 → 7 → 14 hari berdasarkan kurva lupa Ebbinghaus." },
    { ico:"sparkle", tag:"AI + Suara", t:"5 Agen AI & Voice", d:"Router → Tutor, Pustakawan, Pelatih, Penguji, Konselor → Pemeriksa. Membacakan jawaban, mengganti teknik saat Anda belum paham, dan menganalisis gaya belajar Anda — offline." },
    { ico:"layers", tag:"Lengkap", t:"Bank Soal 7 Tahun", d:"2019–2025 bergaya UMPTN/UTBK, UNAS, hingga soal Kelas X–XII — setiap butir berpembahasan langkah demi langkah." },
    { ico:"target", tag:"Cerdas", t:"Latihan Soal Lemah", d:"Akurasi per mapel & topik terekam; satu klik menghasilkan set soal yang paling Anda butuhkan." },
    { ico:"calendar", tag:"Terstruktur", t:"Roadmap 16 Minggu", d:`Peta mingguan IPS → ${majorName()}: fondasi, penalaran, literasi, IPS, dasar jurusan, tryout, simulasi akhir.` },
    { ico:"shield", tag:"Privasi", t:"Offline-First", d:"Pengetahuan ditanam lokal di perangkat — tetap berfungsi tanpa internet & data tidak dikirim ke mana pun." }
  ];
  $("#featureGrid").innerHTML = feats.map(f => `
    <div class="feature-card"><div class="f-tag">${f.tag}</div>
    <div class="f-ico">${ic(f.ico, 20)}</div><h4>${f.t}</h4><p>${f.d}</p></div>`).join("");

  // Week strip
  $("#weekStrip").innerHTML = D.ROADMAP.map((r, i) => `
    <div class="week-chip ${S.diagnostic && i === 0 ? "done" : ""}" data-w="${i}">
      <b>${r.w}</b><span>${mj(r.t)}</span>
    </div>`).join("");
  $$("#weekStrip .week-chip").forEach(c => c.addEventListener("click", () => go("target")));
}

/* ================= BANK SOAL ================= */
let bankF = { exam:"Semua", level:"Semua", year:"Semua", subject:"Semua", search:"" };
let bankPage = 1;
const BANK_PAGE = 9;
let _allQ = null;
function allQ() { if (!_allQ) _allQ = window.EdlynAI.allQs(); return _allQ; }
window.EdlynAppInvalidate = () => {
  _allQ = null; window.EdlynAI.invalidateQs();
  try { renderBank(); renderEbooks(); renderKelas(); } catch (e) {}
};
let quiz = null, quizInt = null;

function facets() {
  const exams = ["Semua", ...new Set(allQ().map(q => q.exam))];
  const levels = ["Semua", "Dasar", "Menengah", "Lanjutan"];
  const years = ["Semua", ...Array.from(new Set(allQ().map(q => String(q.year)))).sort()];
  const subs = ["Semua", ...new Set(allQ().map(q => q.subject).filter(subjTrackOK))];
  return { exam:exams, level:levels, year:years, subject:subs };
}
/* Toolbar dropdown satu baris */
function fillSelect(el, values, current) {
  el.innerHTML = values.map(v => `<option value="${v}" ${String(v) === String(current) ? "selected" : ""}>${v}</option>`).join("");
}
function renderFacetSelects() {
  const f = facets();
  fillSelect($("#fExam"), f.exam, bankF.exam);
  fillSelect($("#fLevel"), f.level, bankF.level);
  fillSelect($("#fYear"), f.year, bankF.year);
  fillSelect($("#fSubject"), f.subject, bankF.subject);
  $("#fSearch").value = bankF.search || "";
}
function syncToolbar() { renderFacetSelects(); }
function bindToolbar() {
  $("#fExam").addEventListener("change", e => { bankF.exam = e.target.value; bankPage = 1; renderBank(); });
  $("#fLevel").addEventListener("change", e => { bankF.level = e.target.value; bankPage = 1; renderBank(); });
  $("#fYear").addEventListener("change", e => { bankF.year = e.target.value; bankPage = 1; renderBank(); });
  $("#fSubject").addEventListener("change", e => { bankF.subject = e.target.value; bankPage = 1; renderBank(); });
  $("#fSearch").addEventListener("input", e => { bankF.search = e.target.value.trim(); bankPage = 1; renderBank(); });
  $("#fReset").addEventListener("click", () => {
    bankF = { exam:"Semua", level:"Semua", year:"Semua", subject:"Semua", search:"" };
    bankPage = 1; renderFacetSelects(); renderBank();
  });
  const fPop = $("#filterPop"), fTgl = $("#filterToggle");
  fTgl.addEventListener("click", e => { e.stopPropagation(); fPop.hidden = !fPop.hidden; });
  document.addEventListener("click", e => { if (!fPop.hidden && !e.target.closest("#filterDrop")) fPop.hidden = true; });
  const fApply = $("#fApply"); if (fApply) fApply.addEventListener("click", () => { fPop.hidden = true; });
}
function filtered() {
  return allQ().filter(q =>
    (bankF.exam === "Semua" || q.exam === bankF.exam) &&
    (bankF.level === "Semua" || q.level === bankF.level) &&
    (bankF.year === "Semua" || String(q.year) === String(bankF.year)) &&
    (bankF.subject === "Semua" || q.subject === bankF.subject) && subjTrackOK(q.subject) &&
    (!bankF.search || (q.id + " " + q.q + " " + q.topic + " " + q.subject + " " + q.exam).toLowerCase().includes(bankF.search.toLowerCase()))
  );
}
function badgesFor(q) {
  const b = [];
  if (q.year >= 2025) b.push(`<span class="q-badge b-new">Baru</span>`);
  if (q.tries >= 2000) b.push(`<span class="q-badge b-pop">Populer</span>`);
  if (q.level === "Dasar") b.push(`<span class="q-badge b-easy">Pemula</span>`);
  b.push(`<span class="q-badge">${q.exam}</span>`);
  return b.join("");
}
function renderBank() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / BANK_PAGE));
  bankPage = clamp(bankPage, 1, pages);
  const slice = list.slice((bankPage - 1) * BANK_PAGE, bankPage * BANK_PAGE);
  $("#bankCount").textContent = (bankF.search
    ? `Hasil pencarian "${bankF.search}" — ${list.length} dari ${allQ().length} soal`
     : `Menampilkan ${list.length} dari ${allQ().length} soal`)
    + (list.length > BANK_PAGE ? ` · halaman ${bankPage}/${pages}` : "");
  $("#bankGrid").innerHTML = slice.map(q => `
    <div class="q-card" data-qid="${q.id}">
      <div class="q-badges">${badgesFor(q)}</div>
      <div class="q-title">${q.q}</div>
      <div class="q-sub">${q.grade ? "Kelas " + q.grade + " • " : ""}${q.subject} • ${q.topic} • ${q.year}</div>
      <div class="q-meta"><span>${ic("clock", 12)} ${q.mins} mnt · ${ic("users", 12)} ${q.tries.toLocaleString("id-ID")}</span><b>${ic("star", 12)} ${q.rating}</b></div>
    </div>`).join("") || `<div class="empty-note" style="grid-column:1/-1">Tidak ada soal yang cocok. Longgarkan filter atau kosongkan pencarian.</div>`;
  $$("#bankGrid .q-card").forEach(c => c.addEventListener("click", () => {
    const first = allQ().find(q => q.id === c.dataset.qid);
    const same = filtered().filter(q => q.subject === first.subject);
    const set = [first, ...shuffle(same.filter(q => q.id !== first.id)).slice(0, 7)];
    openSoalPage(first, { bankSet: set, from: "bank" });
  }));
  const fd = $("#filterDot"); if (fd) fd.hidden = !(bankF.exam !== "Semua" || bankF.level !== "Semua" || bankF.year !== "Semua" || bankF.subject !== "Semua" || bankF.search);
  renderPager(pages);
}
function renderPager(pages) {
  const el = $("#bankPager");
  if (pages <= 1) { el.innerHTML = ""; return; }
  let btns = "";
  const from = Math.max(1, bankPage - 2), to = Math.min(pages, bankPage + 2);
  btns += `<button class="pg-btn" data-p="${bankPage - 1}" ${bankPage === 1 ? "disabled" : ""}>${ic("chevronLeft", 15)}</button>`;
  if (from > 1) btns += `<button class="pg-btn" data-p="1">1</button>${from > 2 ? `<span class="pg-info">…</span>` : ""}`;
  for (let i = from; i <= to; i++) btns += `<button class="pg-btn ${i === bankPage ? "on" : ""}" data-p="${i}">${i}</button>`;
  if (to < pages) btns += `${to < pages - 1 ? `<span class="pg-info">…</span>` : ""}<button class="pg-btn" data-p="${pages}">${pages}</button>`;
  btns += `<button class="pg-btn" data-p="${bankPage + 1}" ${bankPage === pages ? "disabled" : ""}>${ic("chevronRight", 15)}</button>`;
  el.innerHTML = `<span class="pg-info">Halaman</span>` + btns;
  $$("#bankPager .pg-btn").forEach(b => b.addEventListener("click", () => {
    if (b.disabled) return;
    bankPage = +b.dataset.p; renderBank();
    $("#bankGrid").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}
$("#globalSearch").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const q = e.target.value.trim(); if (!q) return;
  const res = window.EdlynAI.search(q);
  if (res.questions.length) {
    bankF = { exam:"Semua", level:"Semua", year:"Semua", subject:"Semua", search:q };
    bankPage = 1; syncToolbar(); renderBank(); go("bank");
    toast(`${res.questions.length} soal cocok dengan "${q}"`);
  } else if (res.books.length) {
    openBook(res.books[0].id); toast(`Membuka: ${res.books[0].title}`);
  } else if (res.gradeHits && res.gradeHits.length) {
    const h = res.gradeHits[0];
    gradeTab = h.grade; renderKelas(); openGradeSubject(h.subject.id);
    curGCh = h.chapterIndex; renderGradeChapters(); renderGradeChapter();
    toast(`Membuka materi: ${h.chapter.title}`);
  } else {
    go("chat"); sendChat(q); e.target.value = "";
  }
});
$("#btnRandom").addEventListener("click", () => startQuiz(shuffle(D.QUESTIONS).slice(0, 10), "Latihan Acak 10 Soal"));
$("#btnWeak").addEventListener("click", () => startWeak());

function weakSet() {
  const weak = weakTopics(4);
  if (weak.length) {
    const names = weak.map(w => w.name);
    let set = D.QUESTIONS.filter(q => names.includes(q.topic));
    if (set.length >= 4) return shuffle(set).slice(0, 10);
  }
  const weakSubs = Object.entries(S.subjectStats)
    .filter(([, v]) => v.t >= 2).sort((a, b) => (a[1].c / a[1].t) - (b[1].c / b[1].t)).slice(0, 2).map(([k]) => k);
  if (weakSubs.length) {
    let set = D.QUESTIONS.filter(q => weakSubs.includes(q.subject));
    if (set.length) return shuffle(set).slice(0, 10);
  }
  return shuffle(D.QUESTIONS).slice(0, 10);
}
function startWeak() {
  const set = weakSet();
  startQuiz(set, "Latihan Soal Lemah (otomatis)");
}
function startSrsQuiz() {
  const due = dueSrs();
  if (!due.length) { toast("Belum ada kartu jatuh tempo — kerjakan latihan dulu 🎉"); return; }
  startQuiz(due.slice(0, 10), "Ulangi SRS — kartu jatuh tempo", true);
}

/* ---------- Mesin kuis ---------- */
function startQuiz(list, title, isSrs) {
  if (!list.length) { toast("Tidak ada soal untuk mode ini."); return; }
  go("bank");
  $("#resultWrap").hidden = true;
  $("#quizWrap").hidden = false;
  quiz = { list, idx: 0, sel: null, checked: false, correct: 0, title, isSrs: !!isSrs, t0: Date.now(), answered: 0 };
  clearInterval(quizInt);
  quizInt = setInterval(() => {
    if (!quiz) return;
    const s = Math.floor((Date.now() - quiz.t0) / 1000);
    $("#quizTimer").textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }, 1000);
  renderQuizQ();
}
function renderQuizQ() {
  const q = quiz.list[quiz.idx];
  $("#quizTag").textContent = `${quiz.title}`;
  $("#quizProgress").textContent = `Soal ${quiz.idx + 1}/${quiz.list.length}`;
  $("#quizBar").style.width = (quiz.idx / quiz.list.length * 100) + "%";
  $("#quizStem").textContent = `${q.id} — ${q.q}`;
  $("#quizOpts").innerHTML = q.opts.map((o, i) =>
    `<button class="opt" data-i="${i}"><span class="opt-key">${"ABCDE"[i]}</span><span>${o.replace(/^[A-E]\.\s*/, "")}</span></button>`).join("");
  $("#quizExplain").hidden = true; $("#quizExplain").innerHTML = "";
  $("#quizAsk").hidden = true;
  quiz.sel = null; quiz.checked = false; quiz.qT0 = Date.now();
  $("#quizNext").textContent = "Periksa Jawaban";
  $("#quizSkip").style.visibility = "visible";
  $$("#quizOpts .opt").forEach(b => b.addEventListener("click", () => {
    if (quiz.checked) return;
    $$("#quizOpts .opt").forEach(x => x.classList.remove("selected"));
    b.classList.add("selected");
    quiz.sel = +b.dataset.i;
  }));
  if (Voice.auto) Voice.speak(currentQuizText());
}
function currentQuizText() {
  const q = quiz.list[quiz.idx];
  return `Soal ${quiz.idx + 1}. ${q.q} ` + q.opts.map((o, i) => `${"ABCDE"[i]}. ${o.replace(/^[A-E]\.\s*/, "")}`).join("  ");
}
function checkQuiz() {
  const q = quiz.list[quiz.idx];
  const ok = quiz.sel === q.ans;
  quiz.checked = true; quiz.answered++;
  if (ok) quiz.correct++;
  $$("#quizOpts .opt").forEach((b, i) => {
    b.disabled = true;
    if (i === q.ans) b.classList.add("correct");
    else if (i === quiz.sel) b.classList.add("wrong");
  });
  recordAnswer(q, ok);
  noteResponse(Date.now() - (quiz.qT0 || Date.now()), ok, q.topic);
  const ex = $("#quizExplain");
  const expText = `Kunci: ${"ABCDE"[q.ans]}. ${q.opts[q.ans].replace(/^[A-E]\.\s*/, "")}. ${q.exp || q.sol}` + (q.trik ? ` Trik ujian: ${q.trik}` : "");
  ex.hidden = false;
  ex.innerHTML = `<h4>${ok ? ic("checkCircle", 15) + " Benar!" : ic("x", 15) + " Belum tepat"}</h4>
    <div class="ans">Kunci: ${"ABCDE"[q.ans]}. ${q.opts[q.ans].replace(/^[A-E]\.\s*/, "")}</div>
    <div>${q.exp || q.sol}</div>
    ${q.trik ? `<div class="trik-box">⚡ <b>Trik ujian:</b> ${q.trik}</div>` : ""}
    ${videoBoxHTML(`Trik cepat soal ${q.topic} — ${q.subject} SMA`)}
    <div style="margin-top:10px;font-size:12.5px;color:#667085">${ic("book", 12)} ${q.exam} ${q.year} • ${q.subject} • Topik: ${q.topic}</div>
    <div class="m-actions">
      <button class="m-act" id="explainSpeak">${ic("volume", 12)} Bacakan pembahasan</button>
      <button class="m-act hot" id="explainRephrase">${ic("rotate", 12)} Belum paham — jelaskan cara lain</button>
    </div>`;
  $("#explainSpeak").addEventListener("click", e => {
    e.currentTarget.classList.add("speaking");
    Voice.speak(expText, () => e.currentTarget.classList.remove("speaking"));
  });
  $("#explainRephrase").addEventListener("click", () => {
    noteConfusion(q.topic);
    openDock();
    sendChat("belum paham", { rephrase:true, prev:expText, prevTechnique:S.profile.lastTechnique, topic:q.topic, question:q });
  });
  S.profile.lastTechnique = S.profile.lastTechnique || "langkah";
  if (Voice.auto) { ex.classList.add("speaking"); Voice.speak(expText, () => ex.classList.remove("speaking")); }
  $("#quizAsk").hidden = false;
  $("#quizNext").textContent = quiz.idx === quiz.list.length - 1 ? "Lihat Hasil ▶" : "Soal Berikutnya ▶";
  $("#quizSkip").style.visibility = "hidden";
  $("#quizBar").style.width = ((quiz.idx + 1) / quiz.list.length * 100) + "%";
}
function nextQuiz() {
  if (!quiz.checked) {
    if (quiz.sel == null) { toast("Pilih salah satu jawaban dulu."); return; }
    checkQuiz(); return;
  }
  if (quiz.idx === quiz.list.length - 1) return finishQuiz();
  quiz.idx++; renderQuizQ();
}
$("#quizNext").addEventListener("click", nextQuiz);
$("#quizSkip").addEventListener("click", () => {
  if (!quiz) return;
  if (quiz.idx === quiz.list.length - 1) return finishQuiz();
  quiz.idx++; renderQuizQ();
});
$("#quizAsk").addEventListener("click", () => {
  const q = quiz.list[quiz.idx];
  openDock();
  sendChat(`Pembahasan ${q.id}`, { question: q });
});
function finishQuiz() {
  clearInterval(quizInt);
  const { list, correct, title } = quiz;
  const total = list.length;
  const p = pct(correct, total);
  const secs = Math.floor((Date.now() - quiz.t0) / 1000);
  addXp(correct >= total ? 50 : 25); touchStreak(); save(); updateTopbar();

  // rekap per mapel dalam sesi ini
  const sessionSub = {};
  list.forEach(q => {
    const s = sessionSub[q.subject] || (sessionSub[q.subject] = { c: 0, t: 0 });
    s.t++;
  });
  const msg = p >= 90 ? "Luar biasa — level siap ujian! 🚀"
    : p >= 75 ? "Sangat baik — pertahankan ritme ini."
    : p >= 60 ? "Bagus — rapikan 2–3 topik yang masih bocor."
    : "Jangan khawatir — inilah peta kelemahan Anda. Ulangi via SRS.";

  Voice.stop();
  $("#resultWrap").hidden = false;
  $("#quizWrap").hidden = true;
  $("#resultCard").innerHTML = `
    <div class="result-label">${title}</div>
    <div class="result-score">${p}</div>
    <div class="result-label">dari 100 · ${correct}/${total} benar</div>
    <div class="result-msg">${msg}</div>
    <div class="result-sub">⏱ Waktu ${Math.floor(secs / 60)}m ${secs % 60}s · +${correct >= total ? 50 : 25} XP</div>
    <div class="breakdown">
      <div class="bd-item"><b>${correct}</b><span>Benar</span></div>
      <div class="bd-item"><b>${total - correct}</b><span>Salah / kosong</span></div>
      <div class="bd-item"><b>${dueSrs().length}</b><span>Kartu SRS menunggu</span></div>
    </div>
    <div class="result-actions">
      <button class="btn btn-primary" id="resWeak">${ic("shield", 15)} Latihan Soal Lemah</button>
      <button class="btn btn-ghost" id="resRetry">${ic("rotate", 15)} Ulangi Set</button>
      <button class="btn btn-ghost" id="resClose">Selesai</button>
    </div>`;
  $("#resWeak").addEventListener("click", () => { $("#resultWrap").hidden = true; startWeak(); });
  $("#resRetry").addEventListener("click", () => { $("#resultWrap").hidden = true; startQuiz(shuffle(list), title, quiz && quiz.isSrs); });
  $("#resClose").addEventListener("click", () => { $("#resultWrap").hidden = true; quiz = null; });
  checkUpgrades();
  renderHome();
}

/* ================= TRYOUT ================= */
let to = null, toInt = null;
/* ===== JARVIS — dorongan inisiatif companion (offline, agresif) ===== */
function jarvisPush(res) {
  if (!res || !res.text) return false;
  try {
    CHAT.push({ role: "ai", text: res.text, speak: res.speak || res.text, meta: { icon: res.icon || "sparkle", name: res.name || "Agen Teman" } });
    renderChat(); openDock();
    if (Voice.auto) Voice.speak(String(res.speak || res.text).replace(/<[^>]+>/g, " "));
    return true;
  } catch (e) { return false; }
}

/* ===== JENDELA SOAL LEBAR — Bank Soal & Tryout (ruang luas utk pembahasan+trik) ===== */
let soalModalCtx = null;
/* ===== HALAMAN SOAL — sub-modul per soal (tanpa scroll, ruang lebar untuk pembahasan+trik) ===== */
let soalPageCtx = null;
function openSoalPage(q, opts) {
  opts = opts || {};
  if (!q || !$("#view-soal")) return;
  soalPageCtx = { q, opts, sel: opts.selected != null ? opts.selected : null, checked: !!opts.checked };
  if (opts.from === "review") {
    const r = $("#toReview"); if (r && !r.hidden) { r.hidden = true; document.body.classList.remove("modal-open"); }
  }
  go("soal");
  const asal = opts.from === "review" ? "tryout" : "bank";
  $$(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === asal));
  $("#spCrumb").textContent = (opts.from === "review" ? "Tryout · Periksa Jawaban" : "Bank Soal") + " → " + (q.subject || "Soal") + " · " + (q.topic || "");
  $("#spMeta").innerHTML = badgesFor(q);
  $("#spStem").textContent = q.id + " — " + q.q;
  $("#spOpts").innerHTML = q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-key">${"ABCDE"[i]}</span><span>${o.replace(/^[A-E]\.\s*/, "")}</span></button>`).join("");
  const vd = $("#spVerdict"); if (vd) { vd.hidden = true; vd.textContent = ""; }
  $("#spSide").innerHTML = `<div class="sp-locked">🔒 Pilih jawaban lalu klik <b>Periksa Jawaban</b> — kunci, pembahasan runtut, dan trik ujian akan terbuka di ruang lebar ini.</div>`;
  $("#spInfo").innerHTML = `
    <div class="side-row"><span>Mapel</span><b>${esc(q.subject || "—")}</b></div>
    <div class="side-row"><span>Topik</span><b>${esc(q.topic || "—")}</b></div>
    <div class="side-row"><span>Ujian</span><b>${esc(q.exam || "—")} ${q.year || ""}</b></div>
    <div class="side-row"><span>Kelas</span><b>${q.grade || "—"}</b></div>
    <div class="side-row"><span>Level</span><b>${esc(q.level || "—")}</b></div>
    <div class="side-row"><span>Perkiraan</span><b>${q.mins || "?"} menit</b></div>`;
  const markSel = i => { soalPageCtx.sel = i; $$("#spOpts .opt").forEach(x => x.classList.toggle("selected", +x.dataset.i === i)); };
  $$("#spOpts .opt").forEach(b => b.addEventListener("click", () => { if (soalPageCtx.checked) return; markSel(+b.dataset.i); }));
  const ck = $("#spCheck");
  if (opts.checked) {
    if (ck) ck.hidden = true;
    $$("#spOpts .opt").forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("correct");
      else if (opts.selected != null && i === opts.selected) b.classList.add("wrong");
    });
    renderSpExplain(q, opts.selected != null ? opts.selected : null, true);
  } else {
    if (ck) { ck.hidden = false; ck.onclick = () => {
      if (soalPageCtx.sel == null) { toast("Pilih salah satu jawaban dulu."); return; }
      if (soalPageCtx.checked) return;
      soalPageCtx.checked = true;
      $$("#spOpts .opt").forEach((b, i) => {
        b.disabled = true;
        if (i === q.ans) b.classList.add("correct");
        else if (i === soalPageCtx.sel) b.classList.add("wrong");
      });
      renderSpExplain(q, soalPageCtx.sel, false);
    }; }
  }
  const dr = $("#spDrill");
  if (dr) {
    if (opts.bankSet) {
      dr.hidden = false;
      dr.textContent = `📝 Latihan ${opts.bankSet.length} soal serupa`;
      dr.onclick = () => { closeSoalPage(); startQuiz(opts.bankSet, `${q.subject} — ${q.topic}`); };
    } else dr.hidden = true;
  }
  const ak = $("#spAsk");
  if (ak) ak.onclick = () => { closeSoalPage(); openDock(); sendChat(`Pembahasan ${q.id}`, { question: q }); };
  const bk = $("#spBack");
  if (bk) bk.onclick = closeSoalPage;
}
function renderSpExplain(q, sel, pre) {
  const unanswered = sel == null;
  const ok = sel === q.ans;
  const vd = $("#spVerdict");
  if (vd) {
    vd.hidden = false;
    vd.className = "sp-verdict " + (unanswered ? "skip" : ok ? "ok" : "no");
    vd.textContent = unanswered ? "⬜ Belum dijawab — kunci tetap dibuka untuk belajar"
      : ok ? "✅ Benar! Mantap." : "❌ Belum tepat — baca pembahasannya pelan-pelan.";
  }
  const expText = `Kunci: ${"ABCDE"[q.ans]}. ${q.opts[q.ans].replace(/^[A-E]\.\s*/, "")}. ${q.exp || q.sol}` + (q.trik ? ` Trik ujian: ${q.trik}` : "");
  const side = $("#spSide");
  if (side) side.innerHTML = `
    <div class="ans">🔑 Kunci: ${"ABCDE"[q.ans]}. ${esc(String(q.opts[q.ans] || "").replace(/^[A-E]\.\s*/, ""))}</div>
    <div class="sp-exp">${q.exp || q.sol}</div>
    ${q.trik ? `<div class="trik-box">⚡ <b>Trik ujian:</b> ${q.trik}</div>` : ""}
    <div class="m-actions">
      <button class="m-act" id="spSpeak">${ic("volume", 12)} Bacakan pembahasan</button>
      <button class="m-act hot" id="spRephrase">${ic("rotate", 12)} Belum paham — cara lain</button>
    </div>`;
  const sp = $("#spSpeak");
  if (sp) sp.addEventListener("click", e => { e.currentTarget.classList.add("speaking"); Voice.speak(expText, () => e.currentTarget.classList.remove("speaking")); });
  const rp = $("#spRephrase");
  if (rp) rp.addEventListener("click", () => { noteConfusion(q.topic); closeSoalPage(); openDock(); sendChat("belum paham", { rephrase: true, prev: expText, topic: q.topic, question: q }); });
  if (Voice.auto) Voice.speak(expText);
  if (!pre) recordAnswer(q, ok);
}
function closeSoalPage() {
  const from = (soalPageCtx && soalPageCtx.opts && soalPageCtx.opts.from) || "bank";
  soalPageCtx = null;
  if (from === "review") { go("tryout"); try { openTryoutReview(); } catch (e) {} }
  else go("bank");
}
function openSoalModal(q, opts) {
  opts = opts || {};
  const body = $("#soalBody");
  if (!body || !q) return;
  soalModalCtx = { q, opts, sel: opts.selected != null ? opts.selected : null, checked: !!opts.checked };
  const live = opts.mode === "tryout-live";
  const optsHTML = q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="opt-key">${"ABCDE"[i]}</span><span>${o.replace(/^[A-E]\.\s*/, "")}</span></button>`).join("");
  body.innerHTML = `
    <div class="q-badges" style="margin-bottom:10px">${badgesFor(q)}</div>
    <div class="soal-grid">
      <div class="soal-left">
        <div class="quiz-stem">${q.id} — ${q.q}</div>
        <div class="quiz-opts" id="smOpts">${optsHTML}</div>
        <div class="soal-actions">
          ${live ? `<span class="muted" style="font-size:12.5px">🔍 Mode perbesar — pilihanmu tersinkron ke sesi tryout</span>`
                 : `<button class="btn btn-primary" id="smCheck">✅ Periksa Jawaban</button>`}
          ${opts.bankSet ? `<button class="btn btn-ghost" id="smDrill">📝 Latihan ${opts.bankSet.length} soal serupa</button>` : ""}
          <button class="btn btn-ghost" id="smAsk">🩵 Tanya Edlyn</button>
        </div>
        <div id="smExplain"></div>
      </div>
      <aside class="soal-side">
        <div class="side-title">📋 Rincian soal</div>
        <div class="side-row"><span>Mapel</span><b>${esc(q.subject || "—")}</b></div>
        <div class="side-row"><span>Topik</span><b>${esc(q.topic || "—")}</b></div>
        <div class="side-row"><span>Ujian</span><b>${esc(q.exam || "—")} ${q.year || ""}</b></div>
        <div class="side-row"><span>Kelas</span><b>${q.grade || "—"}</b></div>
        <div class="side-row"><span>Level</span><b>${esc(q.level || "—")}</b></div>
        <div class="side-row"><span>Perkiraan</span><b>${q.mins || "?"} menit</b></div>
        ${videoBoxHTML(`Trik cepat soal ${q.topic} — ${q.subject} SMA`)}
      </aside>
    </div>`;
  const markSel = (i) => {
    soalModalCtx.sel = i;
    $$("#smOpts .opt").forEach(x => x.classList.toggle("selected", +x.dataset.i === i));
    if (live && opts.onSel) opts.onSel(i);
  };
  $$("#smOpts .opt").forEach(b => b.addEventListener("click", () => {
    if (soalModalCtx.checked && !live) return;
    markSel(+b.dataset.i);
  }));
  if (opts.checked && opts.selected != null) {
    soalModalCtx.checked = true;
    $$("#smOpts .opt").forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("correct");
      else if (i === opts.selected) b.classList.add("wrong");
    });
    renderSmExplain(q, opts.selected, true);
  } else if (opts.selected != null) {
    markSel(opts.selected);
  }
  const ck = $("#smCheck");
  if (ck) ck.addEventListener("click", () => {
    if (soalModalCtx.sel == null) { toast("Pilih salah satu jawaban dulu."); return; }
    if (soalModalCtx.checked) return;
    soalModalCtx.checked = true;
    $$("#smOpts .opt").forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("correct");
      else if (i === soalModalCtx.sel) b.classList.add("wrong");
    });
    renderSmExplain(q, soalModalCtx.sel, false);
  });
  const dr = $("#smDrill");
  if (dr) dr.addEventListener("click", () => { closeSoalModal(); startQuiz(opts.bankSet, `${q.subject} — ${q.topic}`); });
  const ak = $("#smAsk");
  if (ak) ak.addEventListener("click", () => { closeSoalModal(); openDock(); sendChat(`Pembahasan ${q.id}`, { question: q }); });
  $("#soalModal").hidden = false;
  document.body.classList.add("modal-open");
}
function renderSmExplain(q, sel, pre) {
  const ok = sel === q.ans;
  const expText = `Kunci: ${"ABCDE"[q.ans]}. ${q.opts[q.ans].replace(/^[A-E]\.\s*/, "")}. ${q.exp || q.sol}` + (q.trik ? ` Trik ujian: ${q.trik}` : "");
  const ex = $("#smExplain");
  if (!ex) return;
  ex.innerHTML = `<div class="sm-verdict ${ok ? "ok" : "no"}">${ok ? "✅ Benar!" : "❌ Belum tepat"}</div>
    <div class="ans">Kunci: ${"ABCDE"[q.ans]}. ${q.opts[q.ans].replace(/^[A-E]\.\s*/, "")}</div>
    <div>${q.exp || q.sol}</div>
    ${q.trik ? `<div class="trik-box">⚡ <b>Trik ujian:</b> ${q.trik}</div>` : ""}
    <div class="m-actions">
      <button class="m-act" id="smSpeak">${ic("volume", 12)} Bacakan pembahasan</button>
      <button class="m-act hot" id="smRephrase">${ic("rotate", 12)} Belum paham — cara lain</button>
    </div>`;
  $("#smSpeak").addEventListener("click", e => { e.currentTarget.classList.add("speaking"); Voice.speak(expText, () => e.currentTarget.classList.remove("speaking")); });
  $("#smRephrase").addEventListener("click", () => { noteConfusion(q.topic); closeSoalModal(); openDock(); sendChat("belum paham", { rephrase: true, prev: expText, topic: q.topic, question: q }); });
  if (Voice.auto) Voice.speak(expText);
  if (!pre) recordAnswer(q, ok);
}
function closeSoalModal() {
  const m = $("#soalModal"); if (m) m.hidden = true;
  document.body.classList.remove("modal-open");
  soalModalCtx = null;
}
$("#soalClose").addEventListener("click", closeSoalModal);
$("#soalModal").addEventListener("click", e => { if (e.target.id === "soalModal") closeSoalModal(); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  closeSoalModal();
  if ($("#view-soal") && $("#view-soal").classList.contains("active")) closeSoalPage();
  const r = $("#toReview"); if (r && !r.hidden) { r.hidden = true; document.body.classList.remove("modal-open"); }
});

/* ===== PERIKSA JAWABAN TRYOUT — jendela review lebar (kunci+pembahasan+trik) ===== */
function openTryoutReview() {
  if (!to) return;
  const rows = to.list.map((q, i) => {
    const sel = to.ans[i], ok = sel === q.ans;
    return `<div class="rev-item ${ok ? "ok" : "no"}">
      <div class="rev-head">
        <span class="rev-no">Soal ${i + 1}</span>
        <span class="rev-badge">${ok ? "✅ Benar" : sel == null ? "⬜ Tidak dijawab" : "❌ Salah"}</span>
        <button class="btn btn-ghost btn-sm" data-rev="${i}">🔍 Buka rincian</button>
      </div>
      <div class="rev-q">${esc(q.q)}</div>
      <div class="rev-pick">Jawabanmu: <b>${sel == null ? "—" : "ABCDE"[sel] + ". " + esc(String(q.opts[sel] || "").replace(/^[A-E]\.\s*/, ""))}</b></div>
      <div class="ans">Kunci: ${"ABCDE"[q.ans]}. ${esc(String(q.opts[q.ans] || "").replace(/^[A-E]\.\s*/, ""))}</div>
      <div class="rev-exp">${q.exp || q.sol}</div>
      ${q.trik ? `<div class="trik-box">⚡ <b>Trik ujian:</b> ${q.trik}</div>` : ""}
    </div>`;
  }).join("");
  $("#toReviewBody").innerHTML = `<h3 class="rev-title">📖 Periksa Jawaban — ${esc(to.pkg.title)}</h3>
    <p class="muted" style="font-size:13px;margin-bottom:12px">${to.list.length} soal · pembahasan langkah demi langkah &amp; trik ujian di setiap butir. Klik <b>Buka rincian</b> untuk jendela lebar soal tersebut.</p>
    ${rows}`;
  $$("#toReviewBody [data-rev]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.rev;
    openSoalPage(to.list[i], { checked: true, selected: to.ans[i], from: "review" });
  }));
  $("#toReview").hidden = false;
  document.body.classList.add("modal-open");
}
$("#toReviewClose").addEventListener("click", () => { $("#toReview").hidden = true; document.body.classList.remove("modal-open"); });
$("#toReview").addEventListener("click", e => { if (e.target.id === "toReview") { $("#toReview").hidden = true; document.body.classList.remove("modal-open"); } });

function renderTryouts() {
  $("#tryoutGrid").innerHTML = D.TRYOUTS.filter(t => !t.track || t.track === trackName()).map(t => `
    <div class="tryout-card" data-tid="${t.id}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div class="t-ico">${ic(thumbIco(t.icon), 22)}</div><span class="q-badge accent">${t.badge}</span>
      </div>
      <h4>${t.title}</h4><p>${t.desc}</p>
      <div class="t-specs">
        <span class="t-spec">📝 ${(t.n || 0).toLocaleString("id-ID")} soal · sesi ${t.sesi || 50} acak</span>
        <span class="t-spec">⏱ ${t.minutes} menit</span>
        <span class="t-spec">📊 skala 1000</span>
      </div>
      <button class="btn btn-primary" style="justify-content:center">Mulai Tryout</button>
    </div>`).join("");
  $$("#tryoutGrid .tryout-card").forEach(c => c.addEventListener("click", () => {
    const pkg = D.TRYOUTS.find(t => t.id === c.dataset.tid); startTryout(pkg);
  }));
}
function startTryout(pkg) {
  let list = [];
  if (window.EdlynGen && pkg.id) {
    try { list = window.EdlynGen.tryoutSession(pkg.id, pkg.sesi || 50); } catch (e) { list = []; }
  }
  if (!list.length) {
    const pool = D.QUESTIONS.filter(q => pkg.subjects.includes(q.subject));
    list = shuffle(pool).slice(0, pkg.n);
  }
  if (list.length < 5) { toast("Paket tidak tersedia."); return; }
  go("tryout");
  $("#tryoutResult").hidden = true;
  $("#tryoutWrap").hidden = false;
  to = { pkg, list, idx: 0, ans: new Array(list.length).fill(null), left: pkg.minutes * 60 };
  $("#tryoutTag").textContent = pkg.title;
  $("#tryoutTimer").textContent = `⏱ ${String(pkg.minutes).padStart(2, "0")}:00`;
  clearInterval(toInt);
  toInt = setInterval(() => {
    if (!to) return;
    to.left--;
    const m = Math.floor(to.left / 60), s = to.left % 60;
    const el = $("#tryoutTimer");
    el.textContent = `⏱ ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    el.classList.toggle("warning", to.left <= 600 && to.left > 300);
    el.classList.toggle("danger", to.left <= 300);
    if (to.left <= 0) { toast("Waktu habis — jawaban dikumpulkan otomatis."); submitTryout(); }
  }, 1000);
  renderToQ();
}
function renderToQ() {
  const q = to.list[to.idx];
  $("#tryoutProgress").textContent = `Soal ${to.idx + 1}/${to.list.length}`;
  $("#tryoutBar").style.width = ((to.idx + 1) / to.list.length * 100) + "%";
  $("#tryoutStem").textContent = `${q.id} — ${q.q}`;
  $("#tryoutOpts").innerHTML = q.opts.map((o, i) =>
    `<button class="opt ${to.ans[to.idx] === i ? "selected" : ""}" data-i="${i}"><span class="opt-key">${"ABCDE"[i]}</span><span>${o.replace(/^[A-E]\.\s*/, "")}</span></button>`).join("");
  $$("#tryoutOpts .opt").forEach(b => b.addEventListener("click", () => {
    to.ans[to.idx] = +b.dataset.i;
    $$("#tryoutOpts .opt").forEach(x => x.classList.remove("selected"));
    b.classList.add("selected");
  }));
  if (Voice.auto) Voice.speak(`Soal ${to.idx + 1}. ${q.q} ` + q.opts.map((o, i) => `${"ABCDE"[i]}. ${o.replace(/^[A-E]\.\s*/, "")}`).join("  "));
  const answered = to.ans.filter(a => a !== null).length;
  $("#tryoutNavInfo").textContent = `${answered}/${to.list.length} terjawab`;
  $("#tryoutPrev").disabled = to.idx === 0;
  $("#tryoutNext").textContent = to.idx === to.list.length - 1 ? "Selesai & Kirim ▶" : "Berikutnya ▶";
}
$("#toEnlarge").addEventListener("click", () => {
  if (!to) return;
  const q = to.list[to.idx];
  openSoalModal(q, { mode: "tryout-live", selected: to.ans[to.idx], onSel: i => { to.ans[to.idx] = i; renderToQ(); } });
});
$("#tryoutPrev").addEventListener("click", () => { if (to && to.idx > 0) { to.idx--; renderToQ(); } });
$("#tryoutNext").addEventListener("click", () => {
  if (!to) return;
  if (to.idx === to.list.length - 1) submitTryout();
  else { to.idx++; renderToQ(); }
});
function submitTryout() {
  clearInterval(toInt);
  const { pkg, list, ans } = to;
  let correct = 0;
  const bySub = {};
  list.forEach((q, i) => {
    const ok = ans[i] === q.ans;
    if (ok) correct++;
    const s = bySub[q.subject] || (bySub[q.subject] = { c: 0, t: 0 });
    s.t++; if (ok) s.c++;
    recordAnswer(q, ok);
  });
  const score = Math.round((correct / list.length) * 1000 / 10) * 10;
  const weak = Object.entries(bySub).filter(([, v]) => v.c / v.t < 0.6).map(([k]) => k);
  S.tryouts.unshift({ id:pkg.id, title:pkg.title, date:Date.now(), score, correct, total:list.length, weak });
  S.calc.score = Math.round((S.calc.score * 0.5 + score * 0.5));
  addXp(100); save(); updateTopbar();

  const p = pct(correct, list.length);
  const msg = p >= 85 ? "Simulasi sangat kuat — pertahankan! 🚀"
    : p >= 70 ? "Baik — target kampus kompetitif mulai terjangkau."
    : p >= 55 ? "Cukup — fokuskan 2 minggu ke topik merah di bawah."
    : "Masih jauh — tapi setiap tryout menaikkan peluang. Mulai dari soal lemah.";

  $("#tryoutWrap").hidden = true;
  $("#tryoutResult").hidden = false;
  $("#tryoutResultCard").innerHTML = `
    <div class="result-label">${pkg.title} · ${fmtDate(Date.now())}</div>
    <div class="result-score">${score}</div>
    <div class="result-label">skor simulasi 0–1000 · ${correct}/${list.length} benar</div>
    <div class="result-msg">${msg}</div>
    <div class="result-sub">Probabilitas lolos Anda telah diperbarui → ${overallProb()}%</div>
    <div class="breakdown" style="grid-template-columns:repeat(2,1fr)">
      ${Object.entries(bySub).map(([k, v]) => `
        <div class="bd-item"><b style="color:${v.c / v.t < 0.6 ? "#dc2626" : v.c / v.t < 0.8 ? "#d97706" : "#16a34a"}">${pct(v.c, v.t)}%</b>
        <span>${k} (${v.c}/${v.t})</span></div>`).join("")}
    </div>
    ${weak.length ? `<div class="uni-tip" style="margin-top:14px;text-align:left">🩹 Topik perlu diperbaiki: <b>${weak.join(", ")}</b> — klik "Latihan Soal Lemah" setelah ini.</div>` : ""}
    <div class="result-actions">
      <button class="btn btn-primary" id="toCheck">📖 Periksa Jawaban &amp; Pembahasan</button>
      <button class="btn btn-ghost" id="toWeak">${ic("shield", 15)} Latihan Soal Lemah</button>
      <button class="btn btn-ghost" id="toAna">${ic("chart", 15)} Buka Analitik</button>
      <button class="btn btn-ghost" id="toClose">Selesai</button>
    </div>`;
  $("#toCheck").addEventListener("click", () => openTryoutReview());
  $("#toWeak").addEventListener("click", () => { $("#tryoutResult").hidden = true; go("bank"); startWeak(); });
  $("#toAna").addEventListener("click", () => { $("#tryoutResult").hidden = true; go("analytics"); });
  $("#toClose").addEventListener("click", () => { $("#tryoutResult").hidden = true; to = null; });
  checkUpgrades();
  renderGauge();
}

/* ================= E-BOOK ================= */
let bookCat = "Semua", curBook = null, curCh = 0;
const BOOK_PAGE = 12; let bookPage = 1, bookSearch = "";
let _books = null;
function allBooks() {
  if (!_books) _books = D.EBOOKS.concat(window.EdlynGen ? window.EdlynGen.genBooks() : []);
  return _books.concat(customBooks());
}
/* E-Book dari persetujuan admin (upload PDF → multi-agen → disetujui) — origin sama, LS bersama */
function customBooks() {
  try {
    const list = JSON.parse(localStorage.getItem("edlyn_ebook_custom") || "[]");
    return list.filter(b => b && b.status === "terbit").map(b => ({
      id: b.id, title: b.judul || b.id, desc: String(b.ringkasan || "").slice(0, 150),
      cat: b.kategori || "Lainnya", icon: "book", theme: "t2", pop: 85,
      penulis: b.penulis || "Multi-Agen AI", customPdf: true, tujuan: b.tujuan || [],
      chapters: (b.bab && b.bab.length ? b.bab : ["Isi E-Book"]).map(x => ({ title: x, body: b.ringkasan || "" }))
    }));
  } catch (e) { return []; }
}
function idbEbk(key) {
  return new Promise((res, rej) => {
    const r = indexedDB.open("edlyn_ebk", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("pdf");
    r.onsuccess = () => { try { const tx = r.result.transaction("pdf", "readonly"); const rq = tx.objectStore("pdf").get(key); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); } catch (e) { rej(e); } };
    r.onerror = () => rej(r.error);
  });
}
let _pbUrl = null;
function openPdfBook(b) {
  go("ebook");
  const m = document.getElementById("pdfBookModal"); if (!m) return;
  m.hidden = false;
  document.getElementById("pbTitle").textContent = "📕 " + b.title;
  document.getElementById("pbMeta").textContent = `${b.cat} · ${b.penulis} · e-book PDF disetujui admin`;
  document.getElementById("pbTujuan").innerHTML = (b.tujuan || []).map(x => `<li>${String(x).replace(/</g, "&lt;")}</li>`).join("");
  const fr = document.getElementById("pbFrame"), err = document.getElementById("pbErr");
  err.hidden = true; fr.removeAttribute("src");
  if (_pbUrl) { URL.revokeObjectURL(_pbUrl); _pbUrl = null; }
  idbEbk(b.id).then(blob => {
    if (!blob) { err.hidden = false; return; }
    _pbUrl = URL.createObjectURL(blob);
    fr.src = _pbUrl;
  }).catch(() => { err.hidden = false; });
}
document.getElementById("pbClose") && document.getElementById("pbClose").addEventListener("click", () => {
  const m = document.getElementById("pdfBookModal"); if (m) m.hidden = true;
  const fr = document.getElementById("pbFrame"); if (fr) fr.removeAttribute("src");
  if (_pbUrl) { URL.revokeObjectURL(_pbUrl); _pbUrl = null; }
});
function renderEbooks() {
  const books = allBooks();
  const cats = ["Semua", ...new Set(books.filter(bookOK).map(b => b.cat))];
  if (!cats.includes(bookCat)) bookCat = "Semua";
  fillSelect($("#fBookCat"), cats, bookCat);
  const list = books.filter(b =>
    bookOK(b) &&
    (bookCat === "Semua" || b.cat === bookCat) &&
    (!bookSearch || (b.title + " " + b.desc).toLowerCase().includes(bookSearch)))
    .sort(bookSort);
  const pages = Math.max(1, Math.ceil(list.length / BOOK_PAGE));
  bookPage = clamp(bookPage, 1, pages);
  const slice = list.slice((bookPage - 1) * BOOK_PAGE, bookPage * BOOK_PAGE);
  $("#bookCount").textContent = `Menampilkan ${slice.length} judul halaman ini — ${list.length} dari ${books.length} total e-book · fokus ${majorName()}`
    + (pages > 1 ? ` · halaman ${bookPage}/${pages}` : "");
  $("#ebookGrid").innerHTML = slice.map(b => {
    const p = S.books[b.id];
    const done = p && p.done ? p.done.length : 0;
    const total = b.chapters.length;
    const prog = total ? Math.round(done / total * 100) : 0;
    const badges = [];
    if (b.customPdf) badges.push(`<span class="q-badge b-new">📄 PDF</span>`);
    if (b.pop >= 90) badges.push(`<span class="q-badge b-pop">Populer</span>`);
    if (done === total && total > 0) badges.push(`<span class="q-badge b-new">Selesai ✓</span>`);
    else if (done > 0) badges.push(`<span class="q-badge">${prog}%</span>`);
    return `<div class="book-card" data-bid="${b.id}">
      <div class="book-thumb ${b.theme || "t1"}">${imgTag(b.cat)}<div class="b-badges">${badges.join("")}</div>${ic(thumbIco(b.icon), 40)}</div>
      <div class="book-body">
        <div class="book-title">${b.title}</div>
        <div class="book-desc">${b.desc}</div>
        <div class="progress"><i style="width:${prog}%"></i></div>
        <div class="book-meta"><span>${b.cat} · ${total} bab</span><b>${prog}%</b></div>
      </div></div>`;
  }).join("") || `<div class="empty-note" style="grid-column:1/-1">Tidak ada judul cocok. Coba kata kunci lain.</div>`;
  $$("#ebookGrid .book-card").forEach(c => c.addEventListener("click", () => openBook(c.dataset.bid)));
  // pager
  const pg = $("#bookPager");
  if (!pg) {} else if (pages <= 1) pg.innerHTML = "";
  else {
    let btns = `<span class="pg-info">Halaman</span>
      <button class="pg-btn" data-p="${bookPage - 1}" ${bookPage === 1 ? "disabled" : ""}>${ic("chevronLeft", 15)}</button>`;
    for (let i = 1; i <= pages; i++) {
      if (pages > 8 && i > 2 && i < pages - 1 && Math.abs(i - bookPage) > 1) { if (i === 3 || i === pages - 2) btns += `<span class="pg-info">…</span>`; continue; }
      btns += `<button class="pg-btn ${i === bookPage ? "on" : ""}" data-p="${i}">${i}</button>`;
    }
    btns += `<button class="pg-btn" data-p="${bookPage + 1}" ${bookPage === pages ? "disabled" : ""}>${ic("chevronRight", 15)}</button>`;
    pg.innerHTML = btns;
    $$("#bookPager .pg-btn").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      bookPage = +b.dataset.p; renderEbooks();
      $("#ebookGrid").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }
}
$("#fBookCat").addEventListener("change", e => { bookCat = e.target.value; bookPage = 1; renderEbooks(); });
$("#bookSearch").addEventListener("input", e => { bookSearch = e.target.value.trim().toLowerCase(); bookPage = 1; renderEbooks(); });
function openBook(id) {
  curBook = allBooks().find(b => b.id === id); if (!curBook) return;
  if (curBook.customPdf) return openPdfBook(curBook);
  go("ebook");
  $("#readerWrap").hidden = false;
  $("#ebookGrid").hidden = true;
  $("#bookCount").hidden = true;
  $("#bookPager").hidden = true;
  $('#view-ebook .filter-bar').hidden = true;
  const p = S.books[curBook.id];
  curCh = p && p.last != null ? p.last : 0;
  $("#readerTitle").textContent = `${curBook.icon} ${curBook.title}`;
  renderChapters(); renderChapter();
}
function closeReader() {
  Voice.stop();
  $("#readerWrap").hidden = true;
  $("#ebookGrid").hidden = false;
  $("#bookCount").hidden = false;
  $("#bookPager").hidden = false;
  $('#view-ebook .filter-bar').hidden = false;
  renderEbooks(); renderHome();
}
$("#readerBack").addEventListener("click", closeReader);
function markRead() {
  const p = S.books[curBook.id] || (S.books[curBook.id] = { done: [], last: 0 });
  if (!p.done.includes(curCh)) { p.done.push(curCh); addXp(15); }
  p.last = curCh; save(); updateTopbar();
}
function renderChapters() {
  $("#chapterList").innerHTML = curBook.chapters.map((c, i) => `
    <div class="chapter-item ${i === curCh ? "active" : ""}" data-i="${i}">
      Bab ${i + 1} — ${c.title}<small>±${c.minutes} menit</small>
    </div>`).join("");
  $$("#chapterList .chapter-item").forEach(el => el.addEventListener("click", () => {
    curCh = +el.dataset.i; renderChapters(); renderChapter(); markRead();
  }));
}
function renderChapter() {
  const c = curBook.chapters[curCh];
  markRead();
  $("#chapterContent").innerHTML = `
    <div class="q-badges" style="margin-bottom:10px">
      <span class="q-badge">Bab ${curCh + 1}/${curBook.chapters.length}</span>
      <span class="q-badge">⏱ ${c.minutes} menit</span>
      <span class="q-badge">${curBook.cat}</span>
    </div>
    <h2>${c.title}</h2>
    ${c.body}
    ${videoBoxHTML(`Pembahasan ${c.title} — ${curBook.title} (${curBook.cat})`)}
    <div class="chapter-foot">
      ${curCh > 0 ? `<button class="btn btn-sm btn-ghost" id="chPrev">← Bab sebelumnya</button>` : ""}
      ${curCh < curBook.chapters.length - 1 ? `<button class="btn btn-sm btn-primary" id="chNext">Bab berikutnya →</button>` : `<span class="q-badge b-new">✓ Bab terakhir selesai — bagus!</span>`}
      <button class="btn btn-sm btn-ghost" id="chAsk">🩵 Tanya bab ini</button>
    </div>`;
  const cc = $("#chapterContent");
  if (cc && !cc.querySelector(".ch-fig") && window.EdlynDiagrams) {
    const fig = document.createElement("figure");
    fig.className = "ch-fig";
    fig.innerHTML = window.EdlynDiagrams.svgFor(curBook.key || "", curBook.title) +
      `<figcaption>Gambar — peta visual bab "${c.title}" pada ${curBook.title}.</figcaption>`;
    /* rujukan = anak langsung #chapterContent (body lama bisa membungkus <b> tak tertutup) */
    let ref = cc.querySelector(".chapter-foot");
    while (ref && ref.parentElement && ref.parentElement !== cc) ref = ref.parentElement;
    if (!ref) ref = null;
    if (ref) cc.insertBefore(fig, ref); else cc.appendChild(fig);
    if (!cc.querySelector(".callout")) {
      const cat = window.EdlynContent && window.EdlynContent.CAT && window.EdlynContent.CAT[curBook.cat];
      if (cat && cat.kiat) {
        const d = document.createElement("div");
        d.className = "callout";
        d.innerHTML = `💡 <b>Kiat ujian:</b> ${cat.kiat}`;
        if (ref) cc.insertBefore(d, ref); else cc.appendChild(d);
      }
    }
  }
  if (Voice.auto) Voice.speak(c.title + ". " + c.body.replace(/<[^>]+>/g, " "));
  const np = $("#chPrev"), nn = $("#chNext"), na = $("#chAsk");
  if (np) np.addEventListener("click", () => { curCh--; renderChapters(); renderChapter(); });
  if (nn) nn.addEventListener("click", () => { curCh++; renderChapters(); renderChapter(); });
  if (na) na.addEventListener("click", () => {
    openDock();
    sendChat(`Jelaskan bab "${c.title}" dari ${curBook.title}`, { book: curBook, chapter: c });
  });
}
$("#readerAsk").addEventListener("click", () => {
  const c = curBook.chapters[curCh];
  openDock();
  sendChat(`Jelaskan bab "${c.title}"`, { book: curBook, chapter: c });
});

/* ================= KELAS X–XII (IPS & IPA) ================= */
let gradeTab = "X", curGS = null, curGCh = 0;
function gradeKey(g, s) { return g + "-" + s; }
function gradeProgress(g, s) {
  const p = S.grades[gradeKey(g, s)];
  return p && p.done ? p.done.length : 0;
}
function gradeQCount(g, sid) {
  const G = D.GRADES[g]; const sub = sid ? G.subjects.find(x => x.id === sid) : null;
  let n = 0;
  if (window.EdlynGen && sid) n += window.EdlynGen.gradeQuestions(g, sid).length;
  if (sub) n += D.QUESTIONS.filter(q => q.grade === g && q.subject === sub.name).length;
  return n;
}
function gradeTotalQ(g, subs) {
  const list = subs || D.GRADES[g].subjects;
  return list.reduce((sum, x) => sum + gradeQCount(g, x.id), 0);
}
function renderKelas() {
  const grades = ["X", "XI", "XII"];
  $("#gradeChips").innerHTML = grades.map(g =>
    `<span class="chip ${gradeTab === g ? "active" : ""}" data-g="${g}">Kelas ${g}</span>`).join("");
  const G = D.GRADES[gradeTab];
  const subs = G.subjects.filter(s => subjTrackOK(s.name));
  const totalCh = subs.reduce((n, s2) => n + s2.chapters.length, 0);
  $("#gradeCount").textContent = `${G.label} — ${G.tagline} · ${subs.length} mapel × 2 semester (${totalCh} bab) · ${gradeTotalQ(gradeTab, subs)} soal latihan tersedia`;
  $("#gradeGrid").innerHTML = subs.map(s => {
    const done = gradeProgress(gradeTab, s.id);
    const prog = Math.round(done / s.chapters.length * 100);
    const nQ = gradeQCount(gradeTab, s.id);
    return `<div class="book-card" data-sid="${s.id}">
      <div class="book-thumb ${s.theme}">${imgTag(s.name)}
        <div class="b-badges">
          ${prog > 0 && prog < 100 ? `<span class="q-badge">${prog}%</span>` : ""}
          ${prog === 100 ? `<span class="q-badge b-new">Selesai ✓</span>` : ""}
          ${nQ ? `<span class="q-badge b-pop">${nQ} soal</span>` : ""}
        </div>${ic(thumbIco(s.icon), 40)}</div>
      <div class="book-body">
        <div class="book-title">${s.name} — ${G.label}</div>
        <div class="book-desc">${s.chapters.length} bab materi: ${s.chapters.map(c => c.title).slice(0, 2).join("; ")}…</div>
        <div class="progress"><i style="width:${prog}%"></i></div>
        <div class="book-meta"><span>${s.chapters.length} bab · ${nQ} soal</span><b>${prog}%</b></div>
      </div></div>`;
  }).join("");
  $$("#gradeGrid .book-card").forEach(c => c.addEventListener("click", () => openGradeSubject(c.dataset.sid)));
}
$("#gradeChips").addEventListener("click", e => {
  const c = e.target.closest(".chip"); if (!c) return;
  gradeTab = c.dataset.g; curGS = null;
  $("#gradeReader").hidden = true; $("#gradeGrid").hidden = false; $("#gradeCount").hidden = false;
  $('#view-kelas .filter-bar').hidden = false;
  renderKelas();
});
function openGradeSubject(sid) {
  curGS = D.GRADES[gradeTab].subjects.find(s => s.id === sid); if (!curGS) return;
  const p = S.grades[gradeKey(gradeTab, sid)];
  curGCh = p && p.last != null ? p.last : 0;
  $("#gradeReader").hidden = false;
  $("#gradeGrid").hidden = true;
  $("#gradeCount").hidden = true;
  $('#view-kelas .filter-bar').hidden = true;
  $("#gradeTitle").textContent = `${curGS.icon} ${curGS.name} — ${D.GRADES[gradeTab].label}`;
  renderGradeChapters(); renderGradeChapter();
}
function closeGradeReader() {
  Voice.stop();
  $("#gradeReader").hidden = true;
  $("#gradeGrid").hidden = false;
  $("#gradeCount").hidden = false;
  $('#view-kelas .filter-bar').hidden = false;
  renderKelas(); renderHome();
}
$("#gradeBack").addEventListener("click", closeGradeReader);
function markGradeRead() {
  const key = gradeKey(gradeTab, curGS.id);
  const p = S.grades[key] || (S.grades[key] = { done: [], last: 0 });
  if (!p.done.includes(curGCh)) { p.done.push(curGCh); addXp(15); }
  p.last = curGCh; save(); updateTopbar();
}
function renderGradeChapters() {
  let lastSem = 0, html = "";
  curGS.chapters.forEach((c, i) => {
    const sem = c.sem || 1;
    if (sem !== lastSem) {
      html += `<div class="sem-head">📚 Semester ${sem} — ${sem === 1 ? "Ganjil (Juli–Desember)" : "Genap (Januari–Juni)"}</div>`;
      lastSem = sem;
    }
    html += `
    <div class="chapter-item ${i === curGCh ? "active" : ""}" data-i="${i}">
      Bab ${i + 1} — ${c.title}<small>±${c.minutes} menit</small>
    </div>`;
  });
  $("#gradeChapterList").innerHTML = html;
  $$("#gradeChapterList .chapter-item").forEach(el => el.addEventListener("click", () => {
    curGCh = +el.dataset.i; renderGradeChapters(); renderGradeChapter();
  }));
}
function renderGradeChapter() {
  const c = curGS.chapters[curGCh];
  markGradeRead();
  const nQ = gradeQCount(gradeTab, curGS.id);
  $("#gradeChapterContent").innerHTML = `
    <div class="q-badges" style="margin-bottom:10px">
      <span class="q-badge accent">${D.GRADES[gradeTab].label}</span>
      <span class="q-badge">Semester ${(c.sem || 1) === 1 ? "1 · Ganjil" : "2 · Genap"}</span>
      <span class="q-badge">Bab ${curGCh + 1}/${curGS.chapters.length}</span>
      <span class="q-badge">⏱ ${c.minutes} menit</span>
    </div>
    <h2>${c.title}</h2>
    ${c.body}
    ${videoBoxHTML(`Pembahasan ${c.title} — ${curGS.name} kelas ${gradeTab}`)}
    <div class="chapter-foot">
      ${curGCh > 0 ? `<button class="btn btn-sm btn-ghost" id="gchPrev">← Bab sebelumnya</button>` : ""}
      ${curGCh < curGS.chapters.length - 1 ? `<button class="btn btn-sm btn-primary" id="gchNext">Bab berikutnya →</button>` : `<span class="q-badge b-new">✓ Bab terakhir selesai — bagus!</span>`}
      <button class="btn btn-sm btn-ghost" id="gchQuiz">📝 Latihan soal ${curGS.name} kelas ${gradeTab}</button>
      <button class="btn btn-sm btn-ghost" id="gchAsk">🩵 Tanya bab ini</button>
    </div>
    <div class="fact" style="margin-top:16px">📌 Soal latihan ${curGS.name} ${D.GRADES[gradeTab].label}: <b>${nQ} butir</b> tersedia — klik tombol "Latihan soal" di bawah untuk memulai sesi, atau minta Edlyn menjelaskan bab ini dengan suara.</div>`;
  if (Voice.auto) Voice.speak(c.title + ". " + c.body.replace(/<[^>]+>/g, " "));
  const np = $("#gchPrev"), nn = $("#gchNext"), nq = $("#gchQuiz"), na = $("#gchAsk");
  if (np) np.addEventListener("click", () => { curGCh--; renderGradeChapters(); renderGradeChapter(); });
  if (nn) nn.addEventListener("click", () => { curGCh++; renderGradeChapters(); renderGradeChapter(); });
  if (nq) nq.addEventListener("click", () => gradeQuiz());
  if (na) na.addEventListener("click", () => {
    openDock();
    sendChat(`Jelaskan materi ${curGS.name} kelas ${gradeTab} bab "${c.title}"`,
      { gradeChapter: { grade: gradeTab, subject: curGS, chapter: c } });
  });
}
$("#gradeAsk").addEventListener("click", () => {
  const c = curGS.chapters[curGCh];
  openDock();
  sendChat(`Jelaskan materi ${curGS.name} kelas ${gradeTab} bab "${c.title}"`,
    { gradeChapter: { grade: gradeTab, subject: curGS, chapter: c } });
});
function gradeQuiz() {
  let pool = [];
  if (window.EdlynGen && curGS) pool = window.EdlynGen.gradeQuestions(gradeTab, curGS.id);
  if (!pool.length) pool = allQ().filter(q => q.grade === gradeTab && (!curGS || q.subject === curGS.name));
  if (!pool.length) { toast("Soal kelas ini belum tersedia."); return; }
  go("bank");
  startQuiz(shuffle(pool).slice(0, Math.min(10, pool.length)),
    `Kelas ${gradeTab} — ${curGS ? curGS.name : trackName()} · ${pool.length} soal`);
}
$("#gradeQuizBtn").addEventListener("click", () => gradeQuiz());

/* ================= TARGET PSIKOLOGI ================= */
function renderCalcLabels() {
  $("#calcScoreVal").textContent = S.calc.score;
  $("#calcConsVal").textContent = ["Rendah", "Sedang", "Konsisten"][S.calc.cons - 1];
  $("#calcDaysVal").textContent = S.calc.days + " hari";
  $("#calcAccVal").textContent = S.calc.acc + "%";
}
function renderUnis() {
  renderCalcLabels();
  $("#uniGrid").innerHTML = D.UNIVERSITIES.map(u => {
    const p = probFor(u);
    const cls = p >= 65 ? "hi" : p >= 40 ? "mid" : "lo";
    return `<div class="uni-card">
      <div class="uni-head">
        <div class="uni-logo">${u.code}</div>
        <div><div class="uni-name">${u.name}</div>
        <div class="uni-city">${u.city} · ${u.faculty}</div></div>
      </div>
      <div class="prob-row"><span>Probabilitas lolos (simulasi)</span><span class="${cls}">${p}%</span></div>
      <div class="prob-bar"><i style="width:${p}%"></i></div>
      <div class="uni-facts">Kelas: <b>${u.tier}</b> · Estimasi skor kompetitif internal: <b>≥ ${u.base}</b><br>${u.note}</div>
      <div class="uni-tip">🎯 Fokus: literasi & penalaran + 2 tryout/minggu untuk menaikkan ${p < 65 ? "peluang Anda ke kampus ini" : "stabilitas skor Anda"}.</div>
    </div>`;
  }).join("");
}
[["calcScore","score"],["calcCons","cons"],["calcDays","days"],["calcAcc","acc"]].forEach(([id, key]) => {
  const el = $("#" + id);
  el.addEventListener("input", () => {
    S.calc[key] = +el.value; save();
    renderUnis(); renderGauge();
  });
});
function renderPaths() {
  $("#pathGrid").innerHTML = D.PATHS.map(p => `
    <div class="path-card"><div class="p-ico">${ic(thumbIco(p.icon), 18)}</div><h4>${p.title}</h4><p>${mj(p.desc)}</p></div>`).join("");
  $("#roadmap").innerHTML = D.ROADMAP.map(r => `
    <div class="rm-item"><div class="rm-week">${r.w}</div>
    <div class="rm-main"><b>${mj(r.t)}</b><span>${mj(r.d)}</span></div></div>`).join("");
}

/* ================= ANALITIK & SRS ================= */
function renderAnalytics() {
  const a = S.attempts;
  renderLearner();
  const best = S.tryouts.length ? Math.max(...S.tryouts.map(t => t.score)) : "—";
  const cards = [
    { ico:"📝", val:a.n, lab:"Total soal dijawab", sub:`${a.correct} benar` },
    { ico:"🎯", val:pct(a.correct, a.n) + "%", lab:"Akurasi global", sub:weakTopics(1)[0] ? `lemah: ${weakTopics(1)[0].name}` : "belum ada data lemah" },
    { ico:"🔁", val:dueSrs().length, lab:"Kartu jatuh tempo", sub:`${Object.keys(S.srs).length} kartu aktif` },
    { ico:"🏆", val:best, lab:"Skor tryout terbaik", sub:`${S.tryouts.length} tryout tercatat` }
  ];
  $("#anaStats").innerHTML = cards.map(s => `
    <div class="stat-card"><div class="s-ico">${s.ico}</div>
    <div class="s-val">${s.val}</div><div class="s-lab">${s.lab}</div><div class="s-sub">${s.sub}</div></div>`).join("");

  const subs = Object.entries(S.subjectStats).sort((a, b) => b[1].t - a[1].t);
  $("#subjectChart").innerHTML = subs.length ? subs.map(([k, v]) => {
    const p = pct(v.c, v.t);
    const cls = p < 60 ? "low" : p < 80 ? "mid" : "";
    return `<div class="chart-row"><div class="chart-label" title="${k}">${k}</div>
      <div class="chart-track"><div class="chart-fill ${cls}" style="width:${p}%"></div></div>
      <div class="chart-val">${p}%</div></div>`;
  }).join("") : `<div class="empty-note">Belum ada data. Kerjakan diagnostik atau latihan untuk melihat grafik.</div>`;

  const weak = weakTopics(5);
  $("#weakList").innerHTML = weak.length ? weak.map(w => `
    <div class="weak-row">
      <div class="w-main"><b>${w.name}</b><span>${w.subject} · ${w.t} soal dikerjakan</span></div>
      <div class="w-acc">${w.acc}%</div>
    </div>`).join("") + `<button class="btn btn-primary" id="weakDrill" style="margin-top:6px">🩹 Latihan 10 soal topik lemah</button>`
    : `<div class="empty-note">Belum cukup data — kerjakan minimal 2 soal per topik.</div>`;
  const wd = $("#weakDrill"); if (wd) wd.addEventListener("click", () => { go("bank"); startWeak(); });

  $("#tryoutHistory").innerHTML = S.tryouts.length
    ? `<div class="ht-row head"><span>Tryout</span><span>Tanggal</span><span>Skor</span><span>Benar</span><span>Kelemahan</span></div>` +
      S.tryouts.map(t => `<div class="ht-row"><span>${t.title}</span><span>${fmtDate(t.date)}</span>
      <span class="ht-score">${t.score}</span><span>${t.correct}/${t.total}</span>
      <span>${t.weak.length ? t.weak.join(", ") : "—"}</span></div>`).join("")
    : `<div class="empty-note">Belum ada tryout. Mulai dari menu Tryout & Simulasi.</div>`;

  const due = dueSrs();
  $("#startSRS").innerHTML = ic("rotate", 15) + ` Mulai Ulangi (${due.length} kartu)`;
  $("#srsList").innerHTML = Object.keys(S.srs).length
    ? Object.entries(S.srs).map(([id, c]) => {
        const q = D.QUESTIONS.find(x => x.id === id); if (!q) return "";
        const isDue = c.due <= Date.now();
        const inDays = Math.max(0, Math.ceil((c.due - Date.now()) / 864e5));
        return `<div class="srs-card">
          <div class="srs-q">${q.id} — ${q.q.slice(0, 110)}${q.q.length > 110 ? "…" : ""}</div>
          <div class="srs-due" style="color:${isDue ? "#dc2626" : "#667085"}">${isDue ? "JATUH TEMPO" : inDays + " hari lagi"} · tahap ${c.stage + 1}/4</div>
          <button class="btn btn-sm ${isDue ? "btn-primary" : "btn-ghost"}" data-srs="${id}">${isDue ? "Ulangi" : "Tandai hafal"}</button>
        </div>`;
      }).join("")
    : `<div class="empty-note">Belum ada kartu. Setiap jawaban salah otomatis menjadi kartu SRS.</div>`;
  $$("#srsList [data-srs]").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.srs;
    if (S.srs[id].due <= Date.now()) {
      const q = D.QUESTIONS.find(x => x.id === id);
      go("bank"); startQuiz([q], "Ulangi SRS", true);
    } else { advanceSrs(id); save(); renderAnalytics(); toast("Ditandai hafal — jadwal diulang digeser ✓"); }
  }));
}
$("#startSRS").addEventListener("click", () => { go("bank"); startSrsQuiz(); });

/* ================= DIAGNOSTIK ================= */
let diag = null;
function openDiag() {
  diag = { idx: 0, correct: 0, weak: [] };
  $("#diagModal").hidden = false; renderDiag();
}
function renderDiag() {
  const m = $("#diagModal");
  if (diag.idx < D.DIAGNOSTIC.length) {
    const q = D.DIAGNOSTIC[diag.idx];
    $("#diagCard").innerHTML = `
      <h3>🩺 Diagnostik Cepat</h3>
      <div class="m-sub">6 soal singkat untuk menemukan 3 lubang nilai Anda. Tidak perlu sempurna — jawab sejujur-jujurnya.</div>
      <div class="diag-progress">Soal ${diag.idx + 1}/6 • ${q.domain}</div>
      <div class="diag-q" style="margin-top:12px">${q.q}</div>
      <div class="diag-opts">${q.opts.map((o, i) =>
        `<button class="opt" data-i="${i}"><span class="opt-key">${"ABCD"[i]}</span><span>${o}</span></button>`).join("")}</div>
      <div class="diag-foot"><span class="muted">Progres disimpan otomatis di perangkat Anda</span></div>`;
    $$("#diagCard .opt").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (i === q.ans) diag.correct++;
      else diag.weak.push(q.domain);
      diag.idx++; renderDiag();
    }));
  } else {
    const p = pct(diag.correct, D.DIAGNOSTIC.length);
    const weakUnique = [...new Set(diag.weak)];
    S.diagnostic = { date: Date.now(), score: diag.correct, weak: weakUnique };
    addXp(30); touchStreak(); save(); updateTopbar();
    $("#diagCard").innerHTML = `
      <div class="diag-result">
        <div class="big">${p}%</div>
        <div class="result-label">Kesiapan awal Anda</div>
        <div class="diag-tags">${weakUnique.length
          ? weakUnique.map(w => `<span class="q-badge b-pop">🩹 ${w}</span>`).join("")
          : `<span class="q-badge b-new">🎉 Tidak ada lubang besar!</span>`}</div>
        <p class="m-sub">${weakUnique.length
          ? `Kami tandai <b>${weakUnique.join(", ")}</b> sebagai prioritas. Mulai dari latihan menyasar topik tersebut + baca bab e-book terkait.`
          : "Fondasi Anda kuat. Naikkan ke tryout penuh untuk mengukur probabilitas lolos."}</p>
        <div class="result-actions">
          <button class="btn btn-primary" id="diagGo">🩹 Mulai Latihan Prioritas</button>
          <button class="btn btn-ghost" id="diagClose">Tutup</button>
        </div>
      </div>`;
    $("#diagGo").addEventListener("click", () => { m.hidden = true; go("bank"); startWeak(); });
    $("#diagClose").addEventListener("click", () => { m.hidden = true; renderHome(); });
  }
}
$("#heroDiagnostik").addEventListener("click", openDiag);
$("#diagModal").addEventListener("click", e => { if (e.target.id === "diagModal") $("#diagModal").hidden = true; });

/* ================= CHAT (dock + halaman penuh) ================= */
const CHAT = [];
let chatCtx = null, chatBusy = false;
const QUICK = [
  "Apa itu SNBT dan bedanya dengan UNAS?",
  "Buatkan 3 soal latihan",
  "Cara supaya tidak malas belajar?",
  "Bagaimana cara lolos Psikologi UI?",
  "Jelaskan korelasi vs sebab-akibat"
];
function openDock() { $("#chatDock").hidden = false; renderChat(); }
function closeDock() { $("#chatDock").hidden = true; }
$("#chatFab").addEventListener("click", () => $("#chatDock").hidden ? openDock() : closeDock());
$("#dockClose").addEventListener("click", closeDock);
$("#dockExpand").addEventListener("click", () => { closeDock(); go("chat"); });
function esc(s) { return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function msgHtml(m, i) {
  const verifyChip = m.meta && m.meta.searching
    ? `<span class="agent-chip wait">${ic("refresh", 11)} mencari di internet…</span>`
    : m.meta && m.meta.regen
      ? (m.meta.pending
        ? `<span class="agent-chip wait">${ic("refresh", 11)} diantrekan — menyusul saat online</span>`
        : `<span class="agent-chip live">${ic("globe", 11)} dari internet — tersimpan di memori</span>`)
      : `<span class="agent-chip verify">${ic("checkCircle", 11)} diverifikasi lokal</span>`;
  const meta = m.meta ? `<div class="m-meta">
      <span class="agent-chip">${ic(m.meta.icon || "sparkle", 12)} ${m.meta.name}</span>
      ${verifyChip}
      ${m.meta.techniqueName ? `<span class="tech-badge">${ic("brain", 11)} Teknik: ${m.meta.techniqueName}</span>` : ""}
      ${m.meta.sources && m.meta.sources.length ? `<span>${ic("link", 11)} ${m.meta.sources.slice(0, 2).join(" · ")}</span>` : ""}
    </div>` : "";
  const img = m.img ? `<img class="m-img" src="${esc(m.img)}" alt="Ilustrasi topik" loading="lazy" onerror="this.remove()">` : "";
  const rel = (m.related && m.related.length)
    ? `<div class="rel-row">${m.related.map((r, j) => `<button class="rel-chip" data-rel="${i}|${j}">${ic("book", 11)} ${esc(r.label)}</button>`).join("")}</div>` : "";
  const actions = m.role === "ai" ? `<div class="m-actions">
      <button class="m-act" data-speak="${i}">${ic("volume", 12)} Dengarkan</button>
      <button class="m-act hot" data-rephrase="${i}">${ic("rotate", 12)} Belum paham — cara lain</button>
      ${m.upgrade ? `<button class="m-act up" data-upgrade="${esc(m.upgrade.topic)}|${m.upgrade.level}">${ic("zap", 12)} Kerjakan soal ${m.upgrade.level}</button>` : ""}
    </div>` : "";
  return `<div class="chat-msg ${m.role}">
    <div class="m-avatar">${m.role === "ai" ? "E" : trackName()}</div>
    <div><div class="m-bubble">${esc(m.text)}${img}</div>${rel}${meta}${actions}</div></div>`;
}
function renderChat() {
  const html = CHAT.length
    ? CHAT.map((m, i) => msgHtml(m, i)).join("")
    : `<div class="chat-msg ai"><div class="m-avatar">E</div><div><div class="m-bubble">Halo! Saya Edlyn — AI Companion Edlyn DG Course. Saya bisa menjelaskan materi dengan suara, mendampingi pengerjaan soal, dan menyesuaikan gaya penjelasan dengan cara belajarmu. Tandai "belum paham" kapan saja, saya akan ganti sudut penjelasan.</div></div></div>`;
  ["#chatMessages", "#dockMessages"].forEach(sel => {
    const el = $(sel); if (!el) return;
    el.innerHTML = html; el.scrollTop = el.scrollHeight;
  });
  ["#quickChips", "#dockChips"].forEach(sel => {
    const el = $(sel); if (!el) return;
    el.innerHTML = QUICK.map(q => `<button class="quick-chip" data-q="${esc(q)}">${q}</button>`).join("");
  });
  updateStyleChip();
}
/* Aksi pada gelembung AI: dengarkan / cara lain */
document.addEventListener("click", e => {
  const sp = e.target.closest("[data-speak]");
  if (sp) {
    const m = CHAT[+sp.dataset.speak];
    if (m) { sp.classList.add("speaking"); Voice.speak(m.speak || m.text, () => sp.classList.remove("speaking")); }
    return;
  }
  const rp = e.target.closest("[data-rephrase]");
  if (rp) {
    const i = +rp.dataset.rephrase, m = CHAT[i];
    if (!m) return;
    noteConfusion(S.profile.lastTopic);
    sendChat("belum paham", { rephrase:true, prev:m.text, prevTechnique:m.meta && m.meta.technique, topic:S.profile.lastTopic });
    return;
  }
  const rc = e.target.closest("[data-rel]");
  if (rc) {
    const pr = String(rc.dataset.rel).split("|");
    const mm = CHAT[+pr[0]];
    const r = mm && mm.related && mm.related[+pr[1]];
    if (r) {
      if (r.view === "ebook") {
        go("ebook"); openBook(r.id);
        if (r.ch != null) { curCh = r.ch; renderChapters(); renderChapter(); }
      } else {
        go("kelas"); gradeTab = r.grade || gradeTab; renderKelas();
        openGradeSubject(r.subj); curGCh = r.ch || 0; renderGradeChapters(); renderGradeChapter();
      }
      toast("Materi terkait dibuka ✓");
    }
    return;
  }
  const up = e.target.closest("[data-upgrade]");
  if (up) {
    const parts = up.dataset.upgrade.split("|");
    bankF = { exam:"Semua", level: parts[1] || "Semua", year:"Semua", subject:"Semua", search: parts[0] || "" };
    bankPage = 1; syncToolbar(); renderBank(); go("bank");
    toast(`Filter soal: topik "${parts[0]}" · level ${parts[1]}`);
  }
});
document.addEventListener("click", e => {
  const c = e.target.closest(".quick-chip"); if (!c) return;
  sendChat(c.dataset.q);
});
function pipelineHtml(steps) {
  return `<div class="pipeline">${steps.map((s, i) =>
    `${i ? `<span class="arrow">→</span>` : ""}<span class="step ${s.on ? "on" : ""}">${ic(s.icon, 14)} ${s.name}</span>`).join("")}</div>`;
}
async function sendChat(text, ctx) {
  if (chatBusy) return;
  text = (text || "").trim(); if (!text) return;
  chatBusy = true;
  const input1 = $("#chatInput"), input2 = $("#dockInput");
  if (input1) input1.value = "";
  if (input2) input2.value = "";
  CHAT.push({ role: "user", text });
  if (window.EdlynAI.isConfusion(text)) noteConfusion((ctx && ctx.topic) || S.profile.lastTopic);
  /* COMPANION — Agen Teman: small-talk harian, emosi, sentilan pelajaran, diary */
  try {
    const ci = window.Companion && window.Companion.intercept(text, ctx);
    if (ci) {
      CHAT.push({ role: "ai", text: ci.text, speak: ci.speak, meta: ci.meta });
      if (!S.chatSeen) { S.chatSeen = true; save(); }
      renderChat();
      if (Voice.auto && ci.speak) Voice.speak(ci.speak);
      chatBusy = false;
      return;
    }
  } catch (e) {}
  renderChat();

  const steps = [
    { icon:"compass", name:"Perute", on:true },
    { icon:"sparkle", name:"menyiapkan agen…", on:false },
    { icon:"checkCircle", name:"Pemeriksa", on:false }
  ];
  ["#chatMessages", "#dockMessages"].forEach(sel => {
    const el = $(sel); if (!el) return;
    el.insertAdjacentHTML("beforeend", `<div class="pipe-slot">${pipelineHtml(steps)}</div>`);
    el.scrollTop = el.scrollHeight;
  });
  const bump = i => { steps[i].on = true; $$(".pipe-slot .pipeline").forEach(p => p.outerHTML = pipelineHtml(steps)); };

  await wait(320); bump(1);
  const profileCtx = {
    profile: S.profile,
    styleName: styleName(),
    prevTechnique: S.profile.lastTechnique,
    topic: (ctx && ctx.topic) || S.profile.lastTopic
  };
  const askCtx = Object.assign({}, ctx || chatCtx || {}, profileCtx);
  const res = window.EdlynAI.ask(text, askCtx);
  chatCtx = null;
  if (res.technique) {
    S.profile.lastTechnique = res.technique;
    const tp = profileCtx.topic;
    if (tp) {
      S.profile.triedForTopic = S.profile.triedForTopic || {};
      S.profile.triedForTopic[tp] = S.profile.triedForTopic[tp] || {};
      S.profile.triedForTopic[tp][res.technique] = true;
    }
    save();
  }
  steps[1] = { icon: res.agent.icon, name: res.agent.name, on: true };
  $$(".pipe-slot .pipeline").forEach(p => p.outerHTML = pipelineHtml(steps));
  await wait(340); bump(2);
  await wait(240);
  $$(".pipe-slot").forEach(p => p.remove());
  /* Memori kontinyu: setiap hasil percakapan langsung menjadi pengetahuan lokal */
  try { window.EdlynAI.rememberExchange(text, res.text); } catch (e) {}

  if (res.regen) {
    /* Pengetahuan tak ada di lokal → regenerasi daring (multi-agent: pencari → pemeriksa → memori) */
    CHAT.push({ role: "ai", text: "🔍 Pengetahuan ini belum ada di memori lokal — saya sedang carikan dari internet…", meta: { icon: "sparkle", name: "Agen Pencari", searching: true } });
    renderChat();
    let rr = null;
    try { rr = await window.EdlynAI.regen(text, askCtx, res.intent); } catch (e) { rr = { pending: true }; }
    if (CHAT.length && CHAT[CHAT.length - 1].meta && CHAT[CHAT.length - 1].meta.searching) CHAT.pop();
    if (rr && rr.text) {
      let rgText = rr.text, rgSpeak = rr.speak || rr.text;
      try {
        const snt2 = window.Companion && window.Companion.maybeSentilan(text, res.intent);
        if (snt2) { rgText += "<br><br>" + snt2; rgSpeak += " " + snt2.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); }
      } catch (e) {}
      CHAT.push({ role: "ai", text: rgText, speak: rgSpeak, img: rr.img, url: rr.url, related: rr.related,
        meta: { icon: "globe", name: "Agen Pencari", sources: [rr.source], regen: true } });
      toast("🧠 Pengetahuan baru tersimpan ke memori lokal Edlyn");
    } else {
      try { window.EdlynAI.queuePending(text); } catch (e) {}
      CHAT.push({ role: "ai", text: "📡 Jawaban untuk ini belum ada di memori lokal dan sumber daring belum terjangkau (offline). Pertanyaanmu saya antrekan — begitu internet tersedia, pengetahuan langsung dicari, disimpan ke memori, dan saya kabari di sini.",
        speak: "Jawaban untuk ini belum ada di memori lokal dan sumber daring belum terjangkau. Pertanyaanmu saya antrekan; begitu internet tersedia, pengetahuan langsung dicari dan disimpan ke memori, lalu saya kabari di sini.",
        meta: { icon: "refresh", name: "Agen Pencari", sources: ["antrean regenerasi offline"], regen: true, pending: true } });
    }
    if (!S.chatSeen) { S.chatSeen = true; save(); }
    renderChat();
    const last = CHAT[CHAT.length - 1];
    if (Voice.auto && last && last.speak) Voice.speak(last.speak);
    chatBusy = false;
    return;
  }

  let outText = res.text, outSpeak = res.speak || res.text;
  try {
    const snt = window.Companion && window.Companion.maybeSentilan(text, res.intent);
    if (snt) { outText += "<br><br>" + snt; outSpeak += " " + snt.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); }
    window.Companion.noteExchange(String(outText).slice(0, 160), false);
  } catch (e) {}
  CHAT.push({
    role: "ai", text: outText, speak: outSpeak,
    meta: { icon: res.agent.icon, name: res.agent.name, sources: res.sources, technique: res.technique, techniqueName: res.techniqueName }
  });
  if (!S.chatSeen) { S.chatSeen = true; save(); }
  renderChat();
  if (Voice.auto && res.speak) Voice.speak(res.speak);
  chatBusy = false;
}
$("#chatSend").addEventListener("click", () => sendChat($("#chatInput").value));
$("#dockSend").addEventListener("click", () => sendChat($("#dockInput").value));
[$("#chatInput"), $("#dockInput")].forEach(inp => inp.addEventListener("keydown", e => {
  if (e.key === "Enter") sendChat(e.target.value);
}));

/* ================= UPDATE KEKERDASAN (ONLINE) ================= */
async function intelUpdate() {
  const btn = $("#intelUpdate");
  if (!navigator.onLine) { toast("Offline — adaptasi kecerdasan lokal tetap berjalan otomatis"); return; }
  let url = localStorage.getItem("edlyn_feed_url") || "";
  if (!url) {
    url = (prompt('Masukkan URL feed pengetahuan JSON.\nFormat: {"source":"nama","kb":[{"id","title","tags","body"}]}\n(Kosongkan untuk batal)') || "").trim();
    if (!url) return;
    localStorage.setItem("edlyn_feed_url", url);
  }
  if (btn) btn.disabled = true;
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const entries = j.kb || j.entries || (Array.isArray(j) ? j : []);
    const n = window.EdlynAI.mergeKB(entries);
    let nq = 0;
    if (j.questions && j.questions.length && window.EdlynGen) nq = window.EdlynGen.addExtraQuestions(j.questions);
    if (nq && window.EdlynAppInvalidate) window.EdlynAppInvalidate();
    toast((n || nq) ? `${n} entri KB + ${nq} soal baru diperbarui (sumber: ${j.source || "feed"}) — total KB ${window.EdlynAI.kbVersion()}` : "Feed tidak berisi entri baru");
  } catch (err) {
    toast("Feed gagal diambil — basis lokal tetap dipakai. Periksa URL atau CORS feed.");
  } finally { if (btn) btn.disabled = false; }
}

/* ================= REGENERATIF: ANTREAN ONLINE ================= */
async function flushPendingKnowledge() {
  if (!navigator.onLine || !window.EdlynAI) return;
  let items = [];
  try { items = await window.EdlynAI.processPending(); } catch (e) { return; }
  if (!items.length) return;
  items.forEach(it => {
    CHAT.push({ role: "ai",
      text: "🧠 Baru masuk dari internet (pertanyaanmu sebelumnya):\n\n" + it.result.text,
      speak: it.result.speak || it.result.text, img: it.result.img, related: it.result.related,
      meta: { icon: "globe", name: "Agen Pencari", sources: [it.result.source], regen: true } });
  });
  renderChat();
  toast("🌐 Pengetahuan antrean online sudah masuk ke memori Edlyn");
  if (Voice.auto) { const last = CHAT[CHAT.length - 1]; Voice.speak(last.speak || last.text); }
}
window.addEventListener("online", () => { toast("🌐 Kembali online — regenerasi pengetahuan aktif"); flushPendingKnowledge(); });
window.addEventListener("offline", () => toast("📡 Offline — jawaban tetap dari memori lokal; pertanyaan baru diantrekan"));

/* ================= AI ONLINE (endpoint opsional + Wikipedia) ================= */
(function bindAiCfg() {
  const btn = $("#aiCfgBtn"), pop = $("#aiCfg");
  if (!btn || !pop) return;
  const sync = () => {
    const cfg = window.EdlynAI && window.EdlynAI.aiCfg ? window.EdlynAI.aiCfg() : {};
    const ep = $("#aiEndpoint"), k = $("#aiKey"), mo = $("#aiModel"), st = $("#aiCfgState");
    if (ep) ep.value = cfg.endpoint || "";
    if (k) k.value = cfg.key || "";
    if (mo) mo.value = cfg.model || "";
    if (st) st.textContent = navigator.onLine
      ? (cfg.endpoint ? "● aktif — AI endpoint + Wikipedia" : "● aktif — Wikipedia Indonesia")
      : "○ offline — antrean lokal menyala";
  };
  btn.addEventListener("click", () => { pop.hidden = !pop.hidden; sync(); });
  document.addEventListener("click", e => {
    if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) pop.hidden = true;
  });
  const saveB = $("#aiCfgSave"), clearB = $("#aiCfgClear");
  if (saveB) saveB.addEventListener("click", () => {
    const c = { endpoint: ($("#aiEndpoint") || {}).value ? $("#aiEndpoint").value.trim() : "", key: ($("#aiKey") || {}).value ? $("#aiKey").value.trim() : "", model: ($("#aiModel") || {}).value ? $("#aiModel").value.trim() : "" };
    localStorage.setItem("edlyn_ai_cfg", JSON.stringify(c));
    pop.hidden = true;
    toast(c.endpoint ? "AI daring aktif — regenerasi memakai endpoint kamu + cadangan Wikipedia" : "Regenerasi memakai Wikipedia Indonesia (tanpa kunci API)");
  });
  if (clearB) clearB.addEventListener("click", () => {
    localStorage.removeItem("edlyn_ai_cfg");
    if ($("#aiEndpoint")) $("#aiEndpoint").value = "";
    if ($("#aiKey")) $("#aiKey").value = "";
    if ($("#aiModel")) $("#aiModel").value = "";
    toast("Endpoint dihapus — kembali ke Wikipedia Indonesia");
  });
  window.addEventListener("online", sync); window.addEventListener("offline", sync);
})();

/* ================= INIT ================= */
function init() {
  touchStreak(); save(); updateTopbar();
  window.EdlynIcons.hydrate(document);
  Voice.init();
  renderFacetSelects(); bindToolbar();
  renderBank();
  renderTryouts();
  renderEbooks();
  renderKelas();
  renderCalcLabels(); renderUnis(); renderPaths();
  renderHome();
  renderChat();
  updateStyleChip();
  /* SAPAAN INISIATIF — Edlyn menyapa nama user saat aplikasi dibuka */
  try {
    const g = window.Companion.greet();
    if (g && g.needName) {
      CHAT.push({ role: "ai", text: g.text, speak: g.speak, meta: { icon: "sparkle", name: "Agen Teman" } });
      renderChat();
      const nm = document.getElementById("nameModal"); if (nm) nm.hidden = false;
      const ni = document.getElementById("nameInput"); if (ni) setTimeout(() => ni.focus(), 150);
    } else if (g) {
      CHAT.push({ role: "ai", text: g.text, speak: g.speak, meta: { icon: "sparkle", name: "Agen Teman" } });
      renderChat();
      if (g.fresh) { if (window.innerWidth > 720) openDock(); if (Voice.auto && g.speak) Voice.speak(g.speak); toast("🌸 Edlyn Companion aktif — Diary harian ada di menu kiri"); }
    }
  } catch (e) {}
  try {
    let jarvisIdleAt = Date.now();
    const jarvisAct = () => { jarvisIdleAt = Date.now(); };
    ["click", "keydown", "pointerdown", "scroll"].forEach(ev => window.addEventListener(ev, jarvisAct, { passive: true, capture: true }));
    setInterval(() => {
      try {
        const idleMin = (Date.now() - jarvisIdleAt) / 60000;
        if (idleMin >= 8) { jarvisIdleAt = Date.now(); jarvisPush(window.Companion.jarvisEvent("idle", idleMin)); }
      } catch (e) {}
    }, 60000);
    const jarvisSessT0 = Date.now();
    setInterval(() => {
      try {
        if ((Date.now() - jarvisSessT0) / 60000 >= 25) jarvisPush(window.Companion.jarvisEvent("longsession", 0));
      } catch (e) {}
    }, 5 * 60000);
    window.addEventListener("online", () => { try { window.EdlynAI.flushWawasan(); } catch (e) {} });
    setTimeout(() => { try { window.EdlynAI.flushWawasan(); } catch (e) {} }, 5000);
  } catch (e) {}
  setTimeout(flushPendingKnowledge, 1200);
  S.profile.sessions = (S.profile.sessions || 0) + 1; save();

  const va = $("#voiceAuto");
  if (va) {
    va.classList.toggle("active", Voice.auto);
    va.addEventListener("click", () => {
      const on = Voice.toggleAuto();
      va.classList.toggle("active", on);
      toast(on ? "Suara aktif — jawaban & pembahasan akan dibacakan" : "Suara dimatikan");
      if (!on) Voice.stop();
    });
  }
  $("#quizSpeakQ").addEventListener("click", e => {
    if (!quiz) return;
    e.currentTarget.classList.add("speaking");
    Voice.speak(currentQuizText(), () => e.currentTarget.classList.remove("speaking"));
  });
  $("#tryoutSpeakQ").addEventListener("click", e => {
    if (!to) return;
    const q = to.list[to.idx];
    e.currentTarget.classList.add("speaking");
    Voice.speak(`Soal ${to.idx + 1}. ${q.q} ` + q.opts.map((o, i) => `${"ABCDE"[i]}. ${o.replace(/^[A-E]\.\s*/, "")}`).join("  "),
      () => e.currentTarget.classList.remove("speaking"));
  });
  $("#readerSpeak").addEventListener("click", e => {
    e.currentTarget.classList.add("speaking");
    Voice.speak($("#chapterContent").innerText, () => e.currentTarget.classList.remove("speaking"));
  });
  $("#gradeSpeak").addEventListener("click", e => {
    e.currentTarget.classList.add("speaking");
    Voice.speak($("#gradeChapterContent").innerText, () => e.currentTarget.classList.remove("speaking"));
  });
  ["#chatMic", "#dockMic"].forEach(sel => $(sel).addEventListener("click", () => {
    Ear.start(t => { const inp = sel === "#chatMic" ? $("#chatInput") : $("#dockInput"); inp.value = t; sendChat(t); });
  }));
  $("#intelUpdate").addEventListener("click", intelUpdate);

  if (!S.chatSeen) { /* sapaan tampil saat pertama buka chat */ }
  const qs = new URLSearchParams(location.search);
  if (qs.get("view")) go(qs.get("view"));
}
rebuildMajorOptions();
applyMajor();
applyTrackLabels();
renderFlashRot();
window.EDLYN.trackName = trackName;
function setTrack(t, announce){
  t = (t === "IPA") ? "IPA" : "IPS";
  try { localStorage.setItem("edlyn_track", t); } catch(e){}
  const ft = document.getElementById("fTrack"); if (ft) ft.value = t;
  applyTrack(); renderHome(); renderPaths(); renderFlashRot();
  if (announce !== false) toast(`Jalur ${t} aktif — bank soal, e-book, kelas & tryout menyesuaikan`);
}
function setMajor(m, announce){
  if (!m) return;
  try { localStorage.setItem("edlyn_major", m); } catch(e){}
  applyMajor(); renderHome(); renderPaths(); renderFlashRot();
  try { renderEbooks(); } catch(e){}
  if (announce !== false) toast(`Jurusan tujuan: ${m} — roadmap, saran konselor & label menyesuaikan`);
}
(function wireTrack(){
  const ft = document.getElementById("fTrack");
  if (ft){ ft.value = trackName(); ft.addEventListener("change", () => setTrack(ft.value)); }
  document.querySelectorAll("#heroTrackChips .track-chip").forEach(c =>
    c.addEventListener("click", () => setTrack(c.dataset.track)));
})();
(function wireMajor(){
  const fm = document.getElementById("fMajor");
  if (fm){ fm.value = majorName(); fm.addEventListener("change", () => setMajor(fm.value)); }
  const hm = document.getElementById("heroMajor");
  if (hm) hm.addEventListener("change", () => setMajor(hm.value));
})();

/* ================= COMPANION WIRING (Diary, Kamera, Nama, Inisiatif) ================= */
window.EDLYN_STATE = () => S;
window.EdlynApp = window.EdlynApp || {};
window.EdlynApp.voiceMood = m => { Voice.mood = m || { rate: 0, pitch: 0 }; };
window.EdlynApp.voiceState = () => Voice.mood;
(function wireName(){
  const fn = document.getElementById("fName");
  if (fn) {
    fn.value = window.Companion.getName();
    fn.addEventListener("change", () => {
      window.Companion.setName(fn.value.trim());
      toast(fn.value.trim() ? `Halo, ${fn.value.trim()}! Edlyn akan menyapa dengan namamu` : "Nama dihapus");
    });
  }
  const modal = document.getElementById("nameModal"), input = document.getElementById("nameInput"), saveBtn = document.getElementById("nameSave");
  if (saveBtn) saveBtn.addEventListener("click", () => {
    const v = (input && input.value || "").trim();
    if (!v) { if (input) input.focus(); return; }
    const g = window.Companion.saveNameAsk(v);
    if (modal) modal.hidden = true;
    if (fn) fn.value = v;
    CHAT.push({ role: "ai", text: g.text, speak: g.speak, meta: { icon: "sparkle", name: "Agen Teman" } });
    renderChat(); if (window.innerWidth > 720) openDock();   /* HP: jangan tutupi layar */
    if (Voice.auto && g.speak) Voice.speak(g.speak);
    toast(`Kenalan, ${v}! 👋`);
  });
  if (input) input.addEventListener("keydown", e => { if (e.key === "Enter" && saveBtn) saveBtn.click(); });
})();
(function wireDiary(){
  window.renderDiary = function(){
    const p = document.getElementById("diaryPane"); if (!p) return;
    p.innerHTML = window.Companion.buildDiaryHTML();
    p.querySelectorAll(".tpl-chip").forEach(b => b.addEventListener("click", () => { window.Companion.setTemplate(b.dataset.tpl); window.renderDiary(); }));
    const ns = p.querySelector("#diaryNoteSave"), ni = p.querySelector("#diaryNote");
    if (ns) ns.addEventListener("click", () => {
      if (ni && ni.value.trim()) { window.Companion.addNote(ni.value.trim()); window.renderDiary(); toast("Catatan tersimpan ke diary ✓"); }
    });
  };
})();
(function wireCamera(){
  const btn = document.getElementById("camBtn"), closeBtn = document.getElementById("faceClose");
  if (btn) btn.addEventListener("click", async () => {
    if (window.CompanionCamera.isRunning()) { window.CompanionCamera.stop(); btn.classList.remove("active"); toast("Kamera analisis dimatikan"); return; }
    btn.classList.add("active");
    const r = await window.CompanionCamera.start();
    if (!r || !r.ok) btn.classList.remove("active");
    else toast("📹 Analisa wajah aktif — video tidak direkam, hanya metrik lokal");
  });
  if (closeBtn) closeBtn.addEventListener("click", () => { window.CompanionCamera.stop(); if (btn) btn.classList.remove("active"); });
  window.onCameraFatigue = function () {
    try {
      const t = window.Companion.fatigueAlert();
      CHAT.push({ role: "ai", text: t, speak: t.replace(/<[^>]+>/g, " "), meta: { icon: "sparkle", name: "Agen Perawat", sources: ["Analisa kamera (lokal)"] } });
      renderChat(); if (window.innerWidth > 720) openDock();  /* HP: toast saja */
      if (Voice.auto) Voice.speak(t.replace(/<[^>]+>/g, " "));
      toast("🚸 Edlyn menyarankan istirahat sejenak");
    } catch (e) {}
  };
  window.onCameraEmotion = function (label) {
    try {
      window.Companion.noteExchange("emosi-wajah:" + label, true);
      jarvisPush(window.Companion.jarvisEvent("emotion", label));
    } catch (e) {}
  };
})();
(function wireEvening(){
  let lastN = "";
  setInterval(() => {
    try {
      const h = new Date().getHours(), k = window.Companion.dayKey() + ":" + h;
      if ((h === 19 || h === 20 || h === 21) && lastN !== k) {
        lastN = k;
        const t = window.Companion.initiative("evening");
        if (t) {
          CHAT.push({ role: "ai", text: t, speak: t.replace(/<[^>]+>/g, " "), meta: { icon: "sparkle", name: "Agen Pelatih" } });
          renderChat(); toast("🌙 Pesan malam dari Edlyn");
        }
      }
    } catch (e) {}
  }, 60 * 60 * 1000);
})();
init();
})();
