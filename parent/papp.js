/* Edlyn — Laporan Orang Tua (PWA) */
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmtIDR = n => "Rp" + Math.round(+n || 0).toLocaleString("id-ID");
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
const todayKey = () => new Date().toISOString().slice(0, 10);
function ls(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }

const DKEY = "edlyn_diary_v1", NKEY = "edlyn_diary_notes_v1", NAMEKEY = "edlyn_name_v1";
let SRC = "device";

function childName() { return ls(NAMEKEY, "") || "Anak"; }
function diary() { return ls(DKEY, {}); }
function notesAll() { return ls(NKEY, {}); }
function daysSorted() { const D = diary(); return Object.keys(D).sort().reverse().map(k => ({ d: k, ...D[k] })); }
function notesFor(d) { return (notesAll()[d] || []); }
function moodOf(day) {
  if (!day || !day.moodN) return 0;
  return (day.moodSum || 0) / day.moodN;
}
function moodLabel(m) { return m >= 1.5 ? "positif" : m <= -1.5 ? "negatif" : "netral"; }
function rangeDays(p) {
  const all = daysSorted();
  if (p === "day") return all.slice(0, 1);
  if (p === "week") return all.slice(0, 7);
  return all.slice(0, 30);
}
function stats(p) {
  const days = rangeDays(p);
  let msgs = 0, moodSum = 0, moodN = 0, jokes = 0, lessons = new Set(), topics = {};
  days.forEach(d => {
    msgs += d.userMsgs || 0; moodSum += d.moodSum || 0; moodN += d.moodN || 0; jokes += d.jokes || 0;
    (d.lessons || []).forEach(x => lessons.add(x));
    Object.entries(d.topics || {}).forEach(([k, v]) => topics[k] = (topics[k] || 0) + v);
  });
  const avg = moodN ? moodSum / moodN : 0;
  return { days, msgs, avg, mood: moodLabel(avg), jokes, lessons: [...lessons], topics };
}

/* ===== LAPORAN (harian/mingguan/bulanan) ===== */
function buildReport(p) {
  const s = stats(p);
  const label = p === "day" ? "Harian" : p === "week" ? "Mingguan" : "Bulanan";
  const range = s.days.length ? `${s.days[s.days.length - 1].d} s/d ${s.days[0].d}` : "—";
  const top = Object.entries(s.topics).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const name = childName();
  const activeHours = {};
  s.days.forEach(d => Object.entries(d.hours || {}).forEach(([h, v]) => activeHours[h] = (activeHours[h] || 0) + v));
  const ah = Object.entries(activeHours).sort((a, b) => b[1] - a[1])[0];
  const manual = [];
  s.days.forEach(d => notesFor(d.d).forEach(n => { if (n.src === "manual") manual.push({ d: d.d, t: n.text }); }));
  const lines = [
    `LAPORAN PENDAMPINGAN — ${label}`,
    `Periode: ${range}`,
    `Anak: ${name}`,
    `Hari aktif: ${s.days.length} · Percakapan: ${s.msgs} pesan`,
    `Suasana hati rata-rata: ${s.mood} (${s.avg.toFixed(1)})`,
    `Hiburan sehat: ${s.jokes} joke`,
    `Topik: ${top.length ? top.map(t => t[0]).join(", ") : "—"}`,
    `Pelajaran yang muncul: ${s.lessons.length ? s.lessons.join("; ") : "belum ada"}`,
    `Jam paling ramai: ${ah ? String(ah[0]).padStart(2, "0") + ":00" : "—"}`,
    "",
    "CATATAN ORANG TUA:",
    manual.length ? manual.map(m => `- [${m.d}] ${m.t}`).join("\n") : "- (belum ada catatan manual)",
    "",
    `Dicetak dari Edlyn Laporan Orang Tua · ${new Date().toLocaleString("id-ID")}`
  ];
  const html = `
    <h1 class="rp-t">📋 Laporan Pendampingan — ${label}</h1>
    <div class="rp-meta">Periode <b>${range}</b> · Anak: <b>${esc(name)}</b></div>
    <div class="rp-grid">
      <div class="rp-cell"><span>Percakapan</span><b>${s.msgs} pesan</b></div>
      <div class="rp-cell"><span>Mood</span><b>${s.mood} (${s.avg.toFixed(1)})</b></div>
      <div class="rp-cell"><span>Hari aktif</span><b>${s.days.length}</b></div>
      <div class="rp-cell"><span>Joke sehat</span><b>${s.jokes}</b></div>
    </div>
    <h4>Topik utama</h4><div class="chips">${top.map(t => `<span class="chip">#${esc(t[0])} · ${t[1]}×</span>`).join("") || "—"}</div>
    <h4>Pelajaran yang menempel lewat obrolan</h4>
    <ul>${s.lessons.map(l => `<li>${esc(l)}</li>`).join("") || "<li>belum ada</li>"}</ul>
    <h4>Catatan dari anak (tulisan manual)</h4>
    ${manual.map(m => `<div class="note">✍️ <small>${m.d}</small> — ${esc(m.t)}</div>`).join("") || "<p class='muted'>Belum ada.</p>"}
    <h4>Ringkasan orang tua</h4>
    <p>Secara keseluruhan, kegiatan pendampingan berjalan ${s.msgs > 10 ? "sangat aktif" : s.msgs > 3 ? "cukup aktif" : "masih ringan"} dengan suasana hati cenderung <b>${s.mood}</b>. Topik sehari-hari yang dibahas: ${top.length ? top.map(t => t[0]).join(", ") : "—"}. Data seluruhnya tersimpan lokal di perangkat keluarga.</p>`;
  return { label, text: lines.join("\n"), html };
}

/* ===== ANALISA ===== */
function renderAnalisa() {
  const all = daysSorted();
  const last7 = all.slice(0, 7);
  const avgAll = all.length ? all.reduce((a, d) => a + moodOf(d), 0) / all.length : 0;
  const aktif = all.length;
  const streak = (() => { let n = 0; const t = new Date(); for (;;) { const k = t.toISOString().slice(0, 10); if (all.find(d => d.d === k)) { n++; t.setDate(t.getDate() - 1); } else break; if (n > 365) break; } return n; })();
  const manualCount = Object.values(notesAll()).flat().filter(n => n.src === "manual").length;
  const autoCount = Object.values(notesAll()).flat().filter(n => n.src === "auto").length;

  const mental = [
    ["Suasana hati rata-rata", `${moodLabel(avgAll)} (${avgAll.toFixed(1)})`, avgAll >= 0.5 ? "ok" : avgAll <= -0.5 ? "risk" : "mid"],
    ["Hari dengan data", `${aktif} hari`, "ok"],
    ["Mood7 hari terakhir", last7.length ? moodLabel(last7.reduce((a, d) => a + moodOf(d), 0) / last7.length) : "—", last7.length && last7.reduce((a, d) => a + moodOf(d), 0) / last7.length >= 0 ? "ok" : "mid"],
    ["Tanda kelelahan", "pantau lewat sapaan Edlyn (lelah/capek)", "mid"]
  ];
  const moral = [
    ["Konsistensi belajar", `${streak} hari beruntun`, streak >= 3 ? "ok" : "mid"],
    ["Refleksi & jujur menulis", `${manualCount} catatan manual`, manualCount >= 3 ? "ok" : "mid"],
    ["Catatan otomatis dari obrolan", `${autoCount} entri`, "ok"],
    ["Pembiasaan sopan santun", "dilatih lewat sapaan & afir­masi harian Edlyn", "ok"]
  ];
  const karakter = [
    ["Tanggung jawab (menulis sendiri)", manualCount >= 3 ? "mulai terbentuk" : "perlu dibiasakan", manualCount >= 3 ? "ok" : "mid"],
    ["Ketekunan (hari aktif)", aktif >= 7 ? "baik" : "mulai dibangun", aktif >= 7 ? "ok" : "mid"],
    ["Keseimbangan sosial–akademik", "joke sehat & topik sehari-hari seimbang dengan pelajaran", "ok"],
    ["Kemampuan menerima koreksi", "latihan lewat pembahasan & trik saat salah", "ok"]
  ];
  const top = Object.entries(stats("month").topics).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pikir = [
    ["Topik kreatif/visual (otak kanan)", top.filter(t => /seni|desain|imajin|gaya|musik/.test(t[0])).length ? "ada" : "lihat diagram & tantangan harian", "mid"],
    ["Topik logis/analitis (otak kiri)", top.filter(t => /matematika|fisika|statistik|logika/.test(t[0])).length ? "menonjol" : "terlatih lewat bank soal", "ok"],
    ["Wawasan Nusantara", "materi sejarah & budaya dibahas dalam e-book", "ok"],
    ["Pola pikir bertumbuh", "Edlyn menanam pertanyaan “kenapa” lewat percakapan", "ok"]
  ];
  const put = (id, rows) => {
    $(id).innerHTML = rows.map(([k, v, s]) => `<div class="ana-row ${s}"><span>${k}</span><b>${v}</b></div>`).join("");
  };
  put("#anaMental", mental); put("#anaMoral", moral); put("#anaKarakter", karakter); put("#anaPikir", pikir);
}

/* ===== GRAFIK MOOD (SVG) ===== */
function moodChart() {
  const days = daysSorted().slice(0, 7).reverse();
  const el = $("#moodChart");
  if (!days.length) { el.innerHTML = "<p class='muted'>Belum ada data.</p>"; return; }
  const W = 560, H = 170, pad = 30;
  const xs = i => pad + i * ((W - pad * 2) / Math.max(1, days.length - 1));
  const ys = v => H / 2 - (v / 4) * (H / 2 - pad);
  const pts = days.map((d, i) => `${xs(i)},${ys(moodOf(d))}`).join(" ");
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:640px">
    <line x1="${pad}" y1="${ys(0)}" x2="${W - pad}" y2="${ys(0)}" stroke="#334155" stroke-dasharray="4 4"/>
    <polyline fill="none" stroke="#4f8cff" stroke-width="3" points="${pts}"/>
    ${days.map((d, i) => `<circle cx="${xs(i)}" cy="${ys(moodOf(d))}" r="5" fill="#22c55e"/><text x="${xs(i)}" y="${H - 6}" fill="#8fa1c4" font-size="11" text-anchor="middle">${d.d.slice(8)}/${d.d.slice(5, 7)}</text>`).join("")}
  </svg>`;
}

/* ===== RENDER RINGKASAN ===== */
function renderRing() {
  const s = stats("month");
  const top = Object.entries(s.topics).sort((a, b) => b[1] - a[1]).slice(0, 8);
  $("#ringKpis").innerHTML = `
    <div class="kpi"><span>Nama Anak</span><b>${esc(childName())}</b></div>
    <div class="kpi"><span>Hari Aktif (30 hari)</span><b>${s.days.length}</b></div>
    <div class="kpi"><span>Percakapan</span><b>${s.msgs}</b></div>
    <div class="kpi"><span>Mood</span><b>${s.mood}</b></div>`;
  moodChart();
  $("#topTopics").innerHTML = top.map(t => `<span class="chip">#${esc(t[0])} · ${t[1]}×</span>`).join("") || "—";
  const last = [];
  daysSorted().slice(0, 5).forEach(d => notesFor(d.d).slice(-2).forEach(n => last.push({ d: d.d, ...n })));
  $("#lastNotes").innerHTML = last.slice(-5).reverse().map(n =>
    `<div class="note ${n.src}"><small>${n.d} · ${n.src === "manual" ? "✍️ anak" : "🌸 Edlyn"}</small><br>${esc(n.text)}</div>`).join("")
    || "<p class='muted'>Belum ada catatan.</p>";
}

/* ===== LAPORAN VIEW ===== */
let lapP = "day";
function renderLap() {
  const r = buildReport(lapP);
  $("#lapBody").innerHTML = r.html;
}

/* ===== EKSPOR TEKS ===== */
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

/* ===== NAV & WIRING ===== */
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button[data-v]"); if (!b) return;
  $$("#tabs button").forEach(x => x.classList.toggle("on", x === b));
  $$(".view").forEach(v => v.hidden = v.id !== "v-" + b.dataset.v);
  if (b.dataset.v === "ana") renderAnalisa();
  if (b.dataset.v === "lap") renderLap();
  if (b.dataset.v === "siswa") renderSiswa();
  if (b.dataset.v === "data") renderData();
});
$("#lapSeg").addEventListener("click", e => {
  const b = e.target.closest("button[data-p]"); if (!b) return;
  lapP = b.dataset.p;
  $$("#lapSeg button").forEach(x => x.classList.toggle("on", x === b));
  renderLap();
});
$("#btnPrint").addEventListener("click", () => window.print());
$("#lapPrint").addEventListener("click", () => window.print());
$("#btnExport").addEventListener("click", () => download(`laporan-orangtua-${todayKey()}.txt`, buildReport("week").text));
$("#lapExport").addEventListener("click", () => download(`laporan-orangtua-${lapP}-${todayKey()}.txt`, buildReport(lapP).text));
$("#btnRefresh").addEventListener("click", () => { renderRing(); renderData(); toastLocal("Data dimuat ulang ✓"); });
$("#btnRead").addEventListener("click", () => { renderRing(); renderData(); toastLocal("Membaca data perangkat ini ✓"); });
$("#btnImport").addEventListener("click", () => $("#fileIn").click());
$("#fileIn").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (d.diary) localStorage.setItem(DKEY, JSON.stringify(d.diary));
      if (d.notes) localStorage.setItem(NKEY, JSON.stringify(d.notes));
      if (d.name) localStorage.setItem(NAMEKEY, JSON.stringify(d.name));
      SRC = "impor"; renderRing(); renderData(); toastLocal("Data anak terimpor ✓");
    } catch (err) {
      /* format teks ekspor aplikasi anak — tampilkan sebagai catatan */
      toastLocal("Berkas teks dibaca (format laporan) — simpan sebagai .json untuk data terstruktur");
    }
  };
  rd.readAsText(f);
});
function toastLocal(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
}
function renderData() {
  const nD = Object.keys(diary()).length, nN = Object.values(notesAll()).flat().length;
  $("#srcInfo").innerHTML = `<b>Sumber:</b> ${SRC === "device" ? "localStorage perangkat ini (aplikasi anak dibuka di perangkat yang sama)" : "berkas impor"} ·
    <b>Nama:</b> ${esc(childName())} · <b>Hari tercatat:</b> ${nD} · <b>Total catatan:</b> ${nN}`;
  $("#rawStats").innerHTML = `
    <table class="tbl"><tr><th>Kunci data</th><th>Isi</th></tr>
    <tr><td>${DKEY}</td><td>${nD} hari diary</td></tr>
    <tr><td>${NKEY}</td><td>${nN} catatan (otomatis + manual)</td></tr>
    <tr><td>${NAMEKEY}</td><td>${esc(childName())}</td></tr></table>
    <p class="muted" style="margin-top:10px">Semua data tidak pernah dikirim ke server — hanya dibaca lokal untuk laporan ini.</p>`;
}

/* ===== LAPORAN SISWA — tarik dari Dashboard Admin (Supabase laporan_ortu) ===== */
const SB_URL = "https://qqznhuykohbcstbwhdof.supabase.co", SB_KEY = "sb_publishable_0x3H6nc2yI5Rjdcnho6BHA_rIhOPpOq";
const LAPC = "edlyn_lap_cache_v1", MAILEM = "edlyn_lap_email_v1";
function renderSiswa() {
  const inp = $("#siswaEmail"); if (inp && !inp.value) inp.value = ls(MAILEM, "");
  const email = (inp && inp.value.trim()) || ls(MAILEM, "");
  const cache = ls(LAPC, { email: "", rows: [] });
  const rows = cache.email === email ? cache.rows : [];
  $("#siswaStat").innerHTML = email
    ? `Menampilkan laporan untuk <b>${esc(email)}</b> · ${rows.length} laporan tersimpan${navigator.onLine ? "" : " · <i>offline — memakai cache</i>"}`
    : `Masukkan email siswa yang terdaftar di aplikasi — laporan Multi-Agen AI akan ditarik dari dashboard admin.`;
  $("#siswaList").innerHTML = rows.length ? rows.map(renderLapItem).join("") :
    `<div class="card hint">Belum ada laporan untuk email ini. Laporan muncul otomatis setelah dashboard admin mengirimkannya (jadwal1/2/4 minggu).</div>`;
}
function renderLapItem(l) {
  const isi = l.isi || {};
  const ag = (isi.agents || []).map(a => `<div class="agent"><i>${a.ico || "🤖"}</i><div><b>${esc(a.nama || "")}</b><span>${esc(a.isi || "")}</span></div></div>`).join("");
  return `<div class="lap-item">
    <h4>📈 ${esc(l.judul || "Laporan Perkembangan")} <span class="lap-badge">${esc(l.periode || "")}</span>${isi.skor ? `<span class="lap-skor">Skor ${isi.skor}/100</span>` : ""}</h4>
    <div class="lap-meta">Dikirim  ${new Date(l.dibuat || Date.now()).toLocaleString("id-ID")} · Multi-Agen AI (${(isi.agents || []).length} agen)</div>
    ${isi.ringkasan ? `<div class="lap-ring">💬 ${esc(isi.ringkasan)}</div>` : ""}
    ${ag}
  </div>`;
}
async function tarikLaporan() {
  const email = ($("#siswaEmail").value || "").trim();
  if (!email) return toastLocal("Masukkan email siswa dulu");
  ls(MAILEM, email); try { localStorage.setItem(MAILEM, JSON.stringify(email)); } catch (e) {}
  $("#siswaStat").textContent = "⏳ Menarik laporan dari dashboard admin…";
  try {
    const r = await fetch(`${SB_URL}/rest/v1/laporan_ortu?email=eq.${encodeURIComponent(email)}&order=dibuat.desc&limit=12`, {
      headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY }
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = await r.json();
    try { localStorage.setItem(LAPC, JSON.stringify({ email, rows })); } catch (e) {}
    renderSiswa();
    toastLocal(rows.length ? rows.length + " laporan ditarik ✓" : "Belum ada laporan untuk email ini");
  } catch (e) {
    renderSiswa();
    toastLocal("Gagal menarik (jaringan?) — menampilkan cache bila ada");
  }
}
$("#siswaTarik").addEventListener("click", tarikLaporan);
$("#siswaEmail").addEventListener("keydown", e => { if (e.key === "Enter") tarikLaporan(); });
renderSiswa();

/* ===== SW + BOOT ===== */
if ("serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js").catch(() => {}); }
renderRing(); renderData();
