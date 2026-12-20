/* ============================================================
   Edlyn DG Course — COMPANION CORE
   Bukan sekadar tutor: pendamping harian yang ngobrol, menanam
   pelajaran lewat percakapan, melucu sesuai karakter, mencatat
   diary, menganalisa emosi, menyapa inisiatif, dan menyusun
   laporan untuk orang tua. Semua lokal (offline-first).
   ============================================================ */
window.Companion = (function () {
  "use strict";
  const DKEY = "edlyn_diary_v1", PKEY = "edlyn_persona_v1",
        TKEY = "edlyn_diary_tpl_v1", GKEY = "edlyn_greet_v1", NKEY = "edlyn_name_v1";

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ================= NAMA USER ================= */
  function getName() { try { return localStorage.getItem(NKEY) || ""; } catch (e) { return ""; } }
  function setName(n) { try { localStorage.setItem(NKEY, String(n || "").slice(0, 24)); } catch (e) {} }

  /* ================= LEXIKON EMOSI (teks) ================= */
  const POS = ["senang","seneng","bagus","baik","semangat","suka","seru","happy","mantap","keren","lancar","juara","optimis","bangga","tenang","puas","asyik","hebat","sukses","untung","berhasil","semangat","gembira","aduhai","wah","asyik","top","oke","siap","fit","sehat"];
  const NEG = ["sedih","capek","lelah","stres","stress","galau","takut","bingung","malas","bosan","bosen","sakit","pusing","gagal","susah","ribet","sebel","marah","kecewa","cemas","gugup","berat","payah","horror","nyebelin","nyesek","murung","letih","ngantuk"];
  const BOOST = ["sangat","banget","sekali","paling","betul","am","super","really"];
  function scoreText(t) {
    t = String(t || "").toLowerCase();
    let s = 0;
    POS.forEach(w => { if (t.includes(w)) s += 1; });
    NEG.forEach(w => { if (t.includes(w)) s -= 1; });
    BOOST.forEach(w => { if (t.includes(w)) s = s * 1.4; });
    if (/[!]{2,}/.test(t)) s += 0.5;
    if (/\?{2,}/.test(t)) s -= 0.3;
    return Math.max(-4, Math.min(4, Math.round(s * 10) / 10));
  }
  const moodLabel = s => s >= 1.5 ? "positif" : s <= -1.5 ? "negatif" : "netral";
  const VOICE_MOOD = {
    semangat: { rate: 0.08, pitch: 0.14 },
    positif:  { rate: 0.05, pitch: 0.08 },
    netral:   { rate: 0,    pitch: 0 },
    negatif:  { rate: -0.07, pitch: -0.10 },
    lelah:    { rate: -0.09, pitch: -0.06 }
  };
  let curMood = "netral";
  function setVoiceMood(label) {
    curMood = VOICE_MOOD[label] ? label : "netral";
    try {
      if (window.EdlynApp && window.EdlynApp.voiceMood) window.EdlynApp.voiceMood(VOICE_MOOD[curMood]);
    } catch (e) {}
    return curMood;
  }

  /* ================= TOPIK PELAJARAN (sentilan) ================= */
  /* tiap topik harian → mata pelajaran per jalur + guyonan satu-baris */
  const LESSON_MAP = [
    { k: ["kemiskinan","miskin","pengangguran","daya beli","bansos"],
      IPS: ["Ekonomi — distribusi pendapatan & kemiskinan struktural", "Sosiologi — stratifikasi sosial & mobilitas", "Geografi — kesenjangan antarwilayah"],
      IPA: ["IPAS — membaca data kemiskinan (statistik)", "Matematika — persentase & proporsi data"],
      gist: "kemiskinan" },
    { k: ["cuaca","hujan","panas","gerimis","badai","musim"],
      IPS: ["Geografi — iklim, sirkulasi atmosfer, musim"],
      IPA: ["IPAS — siklus air & pemanasan global", "Fisika — perubahan wujud & energi"],
      gist: "cuaca" },
    { k: ["polusi","sampah","lingkungan","hutan","deforestasi","pencemaran"],
      IPS: ["Geografi — ekologi & lingkungan hidup", "Sosiologi — konflik lingkungan sosial"],
      IPA: ["Biologi — ekosistem & rantai makanan", "IPAS — kualitas lingkungan & kesehatan"],
      gist: "lingkungan" },
    { k: ["makanan","gizi","sehat","virus","vaksin","sakit","kesehatan"],
      IPS: ["Kesehatan Masyarakat — gizi & pencegahan penyakit"],
      IPA: ["Biologi — sistem imun & metabolisme", "IPAS — HSE & gizi seimbang"],
      gist: "kesehatan" },
    { k: ["sekolah","guru","ulangan","pr ","tugas","belajar","osn"],
      IPS: ["Pendidikan — hak & kualitas pendidikan", "Psikologi — motivasi belajar & perkembangan"],
      IPA: ["Matematika — latihan & pola soal", "IPAS — metode belajar ilmiah"],
      gist: "pendidikan" },
    { k: ["teknologi","internet","gawai","game","aplikasi","ai ","robot"],
      IPS: ["Ilmu Komunikasi — dampak media digital", "Sosiologi — interaksi sosial digital"],
      IPA: ["Fisika — cara kerja & sinyal teknologi", "Matematika — logika algoritma"],
      gist: "teknologi" },
    { k: ["olahraga","lari","bola","sepeda","gym","fit"],
      IPS: ["Psikologi — motivasi & disiplin latihan"],
      IPA: ["Biologi — sistem gerak & energi tubuh", "Fisika — gaya & gerak"],
      gist: "olahraga" },
    { k: ["kemerdekaan","proklamasi","sejarah","belanda","jepang","reformasi","pahlawan"],
      IPS: ["Sejarah — perjuangan & perubahan sosial", "PPKn — nilai pancasila & kewarganegaraan"],
      IPA: ["IPAS — peran sains dalam kemerdekaan"],
      gist: "sejarah" },
    { k: ["harga","inflasi","bbm","ekonomi","rekening","tabungan","saham","dagang"],
      IPS: ["Ekonomi — inflasi, uang & kebijakan", "Matematika — bunga & perhitungan harga"],
      IPA: ["Matematika — pertumbuhan & persentase"],
      gist: "ekonomi" },
    { k: ["pemilu","demokrasi","presiden","politik","korupsi","hukum"],
      IPS: ["PPKn — demokrasi & lembaga negara", "Sejarah — perjalanan demokrasi"],
      IPA: ["IPAS — etika & tanggung jawab sosial"],
      gist: "demokrasi" },
    { k: ["cuaca kota","kota","desa","transmigrasi","urban"],
      IPS: ["Geografi — urbanisasi & persebaran penduduk", "Sosiologi — masyarakat urban"],
      IPA: ["IPAS — kajian lingkungan permukiman"],
      gist: "kota" },
    { k: ["air","banjir","kekeringan","tanah","longsor"],
      IPS: ["Geografi — hidrologi & mitigasi bencana"],
      IPA: ["IPAS — siklus air & erosi", "Geologi — jenis tanah (IPA)"],
      gist: "bencana" }
  ];
  function detectLesson(text) {
    const t = " " + String(text || "").toLowerCase() + " ";
    for (const m of LESSON_MAP) if (m.k.some(k => t.includes(k))) return m;
    return null;
  }
  function sentilan(text) {
    const m = detectLesson(text); if (!m) return null;
    const track = (window.EDLYN && window.EDLYN.trackName) ? window.EDLYN.trackName() : "IPS";
    const list = (m[track] && m[track].length ? m[track] : (m.IPS || m.IPA)).slice(0, 3);
    const head = `📎 <b>Sentilan pelajaran — jalur ${track}</b>: obrolan soal <b>${esc(m.gist)}</b> ini nyambung ke pelajaranmu:`;
    const body = list.map(x => `• ${esc(x)}`).join("<br>");
    return head + "<br>" + body +
      `<br><i>Pelajaran dipancing lewat percakapan sehari-hari biar nempel sampai tua — ingat ya!</i>`;
  }

  /* ================= JOKES SEGAR (dipilih sesuai karakter) ================= */
  const JOKES = [
    { c: "logika", j: "Kenapa matematika tidak pernah sedih? Karena selalu ada jalan keluar dari setiap masalah — asal ingat rumusnya." },
    { c: "logika", j: "Guru: 'Berapa8÷2?' Murid: 'Tergantung, Pak.8 dibagi dua atau8 dikurangi2?' — hati-hati baca soal!" },
    { c: "logika", j: "Statistika bilang: kemungkinan kamu membaca joke ini adalah100%. Faktanya… kamu tetap membacanya." },
    { c: "logika", j: "Kalau x =8, siapa yang pacaran dengan8? Jawab: orang yang paham aljabar — dia tahu nilai x itu penting." },
    { c: "sekolah", j: "Kenapa buku sejarah tidak pernah bohong? Karena ceritanya sudah terlalu tua untuk diubah… beda dengan alasan telat masuk kelas." },
    { c: "sekolah", j: "PR bukan tugas, PR adalah latihan karakter: sabar, tekun, dan pintar mencari alasan." },
    { c: "sekolah", j: "Guru: 'Kalau5 menit lagi ujian, kamu mau apa?' Murid: 'Memperpanjang waktu5 menit lagi, Bu.'" },
    { c: "sekolah", j: "Rumus sukses sekolah: hadir + dengerin + latihan. Tidak ada rumus 'belajar semalam sebelum ujian', itu mitos." },
    { c: "sains", j: "Kenapa fisika selalu tenang? Karena dia tahu semua gaya punya pasangan — Newton3, jadi tidak pernah sendirian." },
    { c: "sains", j: "Biologi: sel punya membran, kamu juga punya batas — kalau capek, boleh bilang 'cukup dulu'." },
    { c: "sains", j: "Kimia menyebut perubahan wujud. Kamu juga boleh berubah: dari ngantuk jadi semangat, asal minum air dulu." },
    { c: "sains", j: "IPAS bilang: hipotesis itu tebakan yang sopan. Jadi menebak jawaban ujian… tetap harus dibuktikan." },
    { c: "ips", j: "Ekonomi bilang permintaan naik kalau harga turun. Makanya tawaran 'beli1 gratis1' selalu berhasil di hati pelajar." },
    { c: "ips", j: "Sosiologi: kelompokmu adalah cerminmu. Kalau cerminmu pecah… berarti grup PR-nya terlalu ramai." },
    { c: "ips", j: "Geografi: bumi itu bulat, jadi kalau gagal hari ini, ketemu lagi di sisi lain — kesempatan baru." },
    { c: "motivasi", j: "Kegagalan itu data, bukan vonis. Seperti soal salah: catat penyebabnya, besok ulangi — naik nilainya." },
    { c: "motivasi", j: "Otak kamu bukan gelas, tapi tanaman — disiram sedikit tiap hari lebih ampuh daripada dituang sekaligus semalam sebelum ujian." },
    { c: "motivasi", j: "Hari berat bukan akhir cerita. Bab ini belum selesai — dan kamu penulisnya." },
    { c: "absurd", j: "Kenapa kalau belajar tiba-tiba lapar? Otak protes: 'kerja tanpa snack?'" },
    { c: "absurd", j: "Jam belajar berjalan lambat, jam main berjalan cepat — relativitas Einstein versi pelajar." },
    { c: "absurd", j: "Ketiduran di buku = otak menyimpan pengetahuan langsung ke kepala. Metode ini tidak direkomendasikan, tapi lucu." }
  ];
  function getPersona() { return load(PKEY, { stress: 0, curiosity: 0, jokes: 0, msgs: 0, topics: {}, hours: {}, moodSum: 0, moodN: 0 }); }
  function observe(text, moodScore) {
    const p = getPersona();
    const t = String(text || "").toLowerCase();
    p.msgs = (p.msgs || 0) + 1;
    if (scoreText(t) < 0) p.stress = (p.stress || 0) + 1;
    if (/\?/.test(t) || /(kenapa|bagaimana|mengapa|gimana|kok|kapan)/.test(t)) p.curiosity = (p.curiosity || 0) + 1;
    const m = detectLesson(t); if (m) p.topics[m.gist] = (p.topics[m.gist] || 0) + 1;
    const h = new Date().getHours(); p.hours[h] = (p.hours[h] || 0) + 1;
    if (typeof moodScore === "number") { p.moodSum = (p.moodSum || 0) + moodScore; p.moodN = (p.moodN || 0) + 1; }
    save(PKEY, p);
    return p;
  }
  function personaType(p) {
    if ((p.stress || 0) >= Math.max(3, (p.msgs || 0) * 0.25)) return "penyemangat";
    if ((p.curiosity || 0) >= Math.max(2, (p.msgs || 0) * 0.2)) return "logis";
    return "santai";
  }
  function jokeFor(mood) {
    const p = getPersona();
    let pool;
    if (mood === "negatif" || (p.stress || 0) > (p.msgs || 0) * 0.3) pool = JOKES.filter(x => x.c === "motivasi" || x.c === "absurd");
    else if (personaType(p) === "logis") pool = JOKES.filter(x => x.c === "logika" || x.c === "sains");
    else pool = JOKES.filter(x => x.c !== "motivasi");
    if (!pool.length) pool = JOKES;
    const j = pool[Math.floor(Math.random() * pool.length)];
    p.jokes = (p.jokes || 0) + 1; save(PKEY, p);
    return j.j;
  }

  /* ================= DIARY ================= */
  const dayKey = (d) => { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  function diary() { return load(DKEY, {}); }
  function ensureDay(k) {
    const D = diary(); k = k || dayKey();
    if (!D[k]) D[k] = { d: k, msgs: 0, userMsgs: 0, moodSum: 0, moodN: 0, topics: {}, lessons: [], jokes: 0, hours: {}, exchanges: [], note: "", emotion: [] };
    save(DKEY, D);
    return D[k];
  }
  function noteExchange(text, isUser, moodScore) {
    const day = ensureDay();
    day.msgs += 1;
    if (isUser) {
      day.userMsgs += 1;
      const h = new Date().getHours(); day.hours[h] = (day.hours[h] || 0) + 1;
      if (typeof moodScore === "number") { day.moodSum += moodScore; day.moodN += 1; day.emotion.push({ t: Date.now(), s: moodScore }); }
      const m = detectLesson(text);
      if (m) {
        day.topics[m.gist] = (day.topics[m.gist] || 0) + 1;
        if (!day.lessons.includes(m.gist)) day.lessons.push(m.gist);
      }
      const s = String(text || "").trim();
      if (s) day.exchanges.push({ t: Date.now(), u: s.slice(0, 160) });
      if (day.exchanges.length > 40) day.exchanges = day.exchanges.slice(-40);
    }
    const D = diary(); D[day.d] = day; save(DKEY, D);
    return day;
  }
  function logJoke() { const day = ensureDay(); day.jokes += 1; const D = diary(); D[day.d] = day; save(DKEY, D); }
  function addNote(txt) { pushDiaryNote(txt, "manual"); }
  function daySummary(day) {
    if (!day) return "Belum ada catatan.";
    const mood = day.moodN ? moodLabel(day.moodSum / day.moodN) : "netral";
    const topics = Object.keys(day.topics || {});
    const parts = [];
    parts.push(`Hari ini kamu mengobrol ${day.userMsgs || 0} pesan dengan Edlyn (mood: ${mood}).`);
    if (topics.length) parts.push(`Topik hari ini: ${topics.join(", ")}.`);
    if ((day.lessons || []).length) parts.push(`Pelajaran diperkuat: ${day.lessons.length} topik lewat percakapan.`);
    if (day.jokes) parts.push(`Tawa hari ini: ${day.jokes} joke.`);
    if (day.note) parts.push(`Catatan kamu: “${day.note}”`);
    return parts.join(" ");
  }
  function daysSorted() { const D = diary(); return Object.keys(D).sort().reverse().map(k => D[k]); }
  function rangeDays(period) {
    const all = daysSorted();
    if (period === "day") return all.slice(0, 1);
    const now = Date.now();
    const span = period === "week" ? 7 : 30;
    const from = now - span * 864e5;
    return all.filter(d => { const ts = new Date(d.d + "T12:00:00").getTime(); return ts >= from; });
  }

  /* ================= TEMPLATES DIARY ================= */
  const TEMPLATES = [
    { id: "kertas", name: "Klasik Kertas", ico: "📜", desc: "Kertas krem bergaris, nuansa buku harian klasik" },
    { id: "minimal", name: "Minimalis", ico: "🤍", desc: "Bersih, modern, lega — fokus pada tulisan" },
    { id: "scrap", name: "Scrapbook Warna", ico: "🎨", desc: "Kartu warna-warni seperti tempelan buku kenangan" },
    { id: "timeline", name: "Timeline", ico: "🧭", desc: "Rail waktu vertikal — memori berjalan sepanjang hari" }
  ];
  function getTemplate() { try { return localStorage.getItem(TKEY) || "kertas"; } catch (e) { return "kertas"; } }
  function setTemplate(id) { try { localStorage.setItem(TKEY, TEMPLATES.some(t => t.id === id) ? id : "kertas"); } catch (e) {} }

  function buildDiaryHTML() {
    const tpl = getTemplate();
    const days = daysSorted().slice(0, 14);
    const chips = TEMPLATES.map(t => `<button class="tpl-chip ${t.id === tpl ? "on" : ""}" data-tpl="${t.id}" title="${esc(t.desc)}">${t.ico} ${t.name}</button>`).join("");
    const title = `
      <div class="diary-title">📔 Diary Edlyn <span class="dt-sub">— ${getName() ? esc(getName()) : "Teman Belajar"}</span>
        <span class="diary-date-badge">${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>`;
    const compose = `
      <div class="diary-compose">
        <textarea id="diaryNote" rows="3" maxlength="700" placeholder="Tulis ceritamu hari ini… bebas, ini diary kamu ✍️"></textarea>
        <div class="dc-row">
          <span class="dc-hint">🌸 Cerita dari obrolan bersama Edlyn masuk otomatis — kotak ini ruangmu menulis sendiri.</span>
          <button class="btn btn-primary btn-sm" id="diaryNoteSave">✍️ Simpan ke diary</button>
        </div>
      </div>`;
    if (!days.length) {
      return `
      <div class="diary-toolbar"><span class="dt-label">Tempel stiker template:</span>${chips}</div>
      <div class="diary-paper tpl-${tpl}">
        ${title}
        <div class="diary-empty">🪺 Belum ada cerita hari ini… ngobrol sedikit dengan Edlyn, lalu tulis juga catatanmu sendiri.</div>
        ${compose}
      </div>`;
    }
    const cards = days.map(day => {
      const mood = day.moodN ? moodLabel(day.moodSum / day.moodN) : "netral";
      const moodIco = mood === "positif" ? "😊" : mood === "negatif" ? "🌧️" : "😐";
      const topics = Object.keys(day.topics || {});
      const hrs = Object.entries(day.hours || {}).sort((a, b) => b[1] - a[1])[0];
      const notes = getDiaryNotes(day.d);
      if (!notes.length && day.note) notes.push({ t: "", src: "manual", text: day.note });
      const stamp = new Date(day.d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
      const noteHTML = notes.length ? `<div class="dd-notes">${notes.map(n => `
        <div class="dd-note-card ${n.src === "manual" ? "mine" : "auto"}">
          <span class="dnc-tag">${n.src === "manual" ? "✍️ tulisanku" : "🌸 cerita bersama Edlyn"}${n.t ? " · " + n.t : ""}</span>
          <p>${esc(n.text)}</p>
        </div>`).join("")}</div>`
        : `<p class="dd-summary">${esc(daySummary(day))}</p>`;
      return `
      <article class="diary-day">
        <header class="dd-head">
          <span class="dd-date">📅 ${stamp}</span>
          <span class="dd-mood">${moodIco} ${mood}</span>
        </header>
        ${noteHTML}
        ${topics.length ? `<div class="dd-topics">${topics.map(t => `<span class="dd-chip">#${esc(t)}</span>`).join("")}</div>` : ""}
        ${(day.exchanges || []).length ? `<ul class="dd-quotes">${day.exchanges.slice(-2).map(x => `<li>“${esc(x.u)}…”</li>`).join("")}</ul>` : ""}
        ${hrs ? `<div class="dd-meta">🕓 obrolan ramai jam ${String(hrs[0]).padStart(2, "0")}:00 · ${day.userMsgs} pesan hari itu</div>` : ""}
      </article>`;
    }).join("");
    return `
    <div class="diary-toolbar"><span class="dt-label">Tempel stiker template:</span>${chips}</div>
    <div class="diary-paper tpl-${tpl}">
      ${title}
      ${compose}
      ${cards}
    </div>`;
  }

  /* ================= LAPORAN (cetak + ekspor) ================= */
  function buildReport(period) {
    const days = rangeDays(period);
    const label = period === "day" ? "Harian" : period === "week" ? "Mingguan" : "Bulanan";
    const range = days.length ? `${days[days.length - 1].d} s/d ${days[0].d}` : "—";
    let userMsgs = 0, moodSum = 0, moodN = 0, jokes = 0, topics = {}, lessons = new Set(), hours = {};
    days.forEach(d => {
      userMsgs += d.userMsgs || 0; moodSum += d.moodSum || 0; moodN += d.moodN || 0; jokes += d.jokes || 0;
      Object.entries(d.topics || {}).forEach(([k, v]) => topics[k] = (topics[k] || 0) + v);
      (d.lessons || []).forEach(x => lessons.add(x));
      Object.entries(d.hours || {}).forEach(([k, v]) => hours[k] = (hours[k] || 0) + v);
    });
    const avg = moodN ? moodSum / moodN : 0;
    const mood = moodLabel(avg);
    const topTopics = Object.entries(topics).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const activeHour = Object.entries(hours).sort((a, b) => b[1] - a[1])[0];
    const S = (window.EDLYN_STATE && window.EDLYN_STATE()) || {};
    const name = getName() || "Peserta";
    const track = (window.EDLYN && window.EDLYN.trackName) ? window.EDLYN.trackName() : "IPS";
    const major = (window.EDLYN && window.EDLYN.majorName) ? window.EDLYN.majorName() : "—";
    const tryouts = (S.tryouts || []).length;
    const streak = S.streak || 0;
    const lines = [
      `LAPORAN PENDAMPINGAN EDLYN DG COURSE — ${label}`,
      `Periode: ${range}`,
      `Nama: ${name} · Jalur ${track} · Target S1 ${major}`,
      `Streak belajar: ${streak} hari · Tryout tersimpan: ${tryouts}`,
      "",
      `1. PERCAKAPAN: ${userMsgs} pesan selama ${days.length} hari aktif. ${activeHour ? `Jam paling aktif ${String(activeHour[0]).padStart(2, "0")}:00.` : ""}`,
      `2. SUASANA HATI RATA-RATA: ${mood} (${avg.toFixed(1)} skala -4..+4).`,
      `3. PELAJARAN DIPERKUAT LEWAT NGOBROL: ${lessons.size ? Array.from(lessons).join(", ") : "belum ada"}.`,
      `4. TOPIK SEHARI-HARI YANG DISAMBUNGKAN: ${topTopics.length ? topTopics.map(t => `${t[0]} (${t[1]}×)`).join(", ") : "—"}.`,
      `5. HIBURAN SEHAT: ${jokes} joke ditangani — humor dipakai untuk menjaga mood belajar.`,
      "",
      "CATATAN UNTUK ORANG TUA:",
      `Anak Bapak/Ibu menunjukkan keterlibatan rutin dengan pendamping belajar AI. Suasana hati cenderung ${mood}; ` +
      `pembiasaan menyambungkan percakapan sehari-hari ke mata pelajaran (${lessons.size || 0} topik) membantu penguatan memori jangka panjang. ` +
      `Semua data tersimpan lokal di perangkat keluarga (tidak dikirim ke server).`,
      "",
      `Dicetak dari Edlyn DG Course · ${new Date().toLocaleString("id-ID")}`
    ];
    return { label, range, text: lines.join("\n"), html:
      `<div class="report-paper" id="reportPaper">
        <h1 class="rp-title">📋 Laporan Pendampingan — ${label}</h1>
        <div class="rp-meta">Periode <b>${range}</b> · <b>${esc(name)}</b> · Jalur ${track} → ${esc(major)}</div>
        <div class="rp-grid">
          <div class="rp-card"><b>${userMsgs}</b><span>pesan obrolan</span></div>
          <div class="rp-card"><b>${days.length}</b><span>hari aktif</span></div>
          <div class="rp-card"><b>${mood}</b><span>suasana hati</span></div>
          <div class="rp-card"><b>${lessons.size}</b><span>topik pelajaran</span></div>
          <div class="rp-card"><b>${jokes}</b><span>tawa sehat</span></div>
          <div class="rp-card"><b>${streak}🔥</b><span>streak belajar</span></div>
        </div>
        <h3>Yang diperkuat lewat percakapan</h3>
        <p>${lessons.size ? Array.from(lessons).map(esc).join(" · ") : "Belum ada — mulai ngobrol tentang kejadian sehari-hari bersama Edlyn."}</p>
        <h3>Topik harian tersambung ke pelajaran</h3>
        <p>${topTopics.length ? topTopics.map(t => `#${esc(t[0])} (${t[1]}×)`).join("　") : "—"}</p>
        <h3>Catatan untuk orang tua</h3>
        <p class="rp-parent">Anak Bapak/Ibu menunjukkan keterlibatan rutin dengan pendamping belajar AI. Suasana hati cenderung <b>${mood}</b>; pembiasaan menyambungkan percakapan sehari-hari ke mata pelajaran (${lessons.size || 0} topik) membantu penguatan memori jangka panjang. Semua data tersimpan <b>lokal di perangkat keluarga</b> — tidak dikirim ke server mana pun.</p>
        <p class="rp-foot">Dicetak dari Edlyn DG Course · ${new Date().toLocaleString("id-ID")}</p>
      </div>` };
  }

  /* ================= JARVIS — inisiatif agresif (offline, cepat tanggap) ================= */
  const JC_KEY = "edlyn_jarvis_v1";
  let wrongStreak = 0;
  function jc() { return load(JC_KEY, {}); }
  function jcGate(k, minMs) {
    const c = jc(), now = Date.now();
    if (c[k] && now - c[k] < minMs) return false;
    c[k] = now; save(JC_KEY, c); return true;
  }
  const JARVIS_IDLE = [
    "Hening banget… kamu sedang mikir dalam, atau mulai jenuh? 😌 Kalau jenuh: jeda 5 menit — minum, gerak badan, pandang jauh. Kalau buntu: tanya aku apa saja. Ada juga **Tantangan Otak Kiri-Kanan** di menu Diary — seru, cuma 2 menit.",
    "Aku perhatikan layarnya diam… belum bosan, kan? 👀 Bosan itu sinyal otak butuh variasi. Mau joke segar, wawasan baru, atau lanjut topik tadi?",
    "Sudah lama tidak ada aktivitas. Ingat:45 menit fokus +10 menit jeda mengalahkan 3 jam tanpa henti. Aku tunggu di sini — bilang saja 'lanjut'."
  ];
  const JARVIS_LONG = "Fokus kamu sudah jalan cukup lama 🧠 Ambil 90 detik: berdiri, minum air, pandang jauh. Otak kanan & kiri sama-sama butuh istirahat supaya tumbuh seimbang.";
  const JARVIS_WRONG = [
    "Dua kali belum tepat berturut-turut — jangan dipaksakan. Tarik napas, baca ulang kata kunci di soal, lalu coba lagi. Ini bukan tanda kamu tidak bisa; ini tanda kamu perlu cara lain.",
    "Salah beruntun lagi? Justru di sinilah pembelajaran terjadi. Ganti sudut: bayangkan soal ini sebagai cerita/citra dulu, baru hitung. Aku bisa jelaskan pakai analogi kalau mau.",
    "Tiga kali? Oke, kita hentikan tebakan. Buka pembahasan, pahami satu triknya benar-benar, baru lanjut. Kualitas > kecepatan. 💪"
  ];
  const JARVIS_CONF = "Kelihatan kamu buntu di topik ini. Daripada dipaksakan: ganti teknik — aku bisa jelaskan pakai analogi visual, langkah pendek, atau bahasa sederhana. Bilang 'belum paham' dan aku atur.";
  const JARVIS_EMOTION = {
    sad: "Aku lihat ekspresimu sedang murung… ada yang bikin berat hari ini? Cerita saja, tidak harus soal pelajaran. Aku di sini untuk mendengar. 🫶",
    happy: "Wajahmu cerah — senang lihat kamu enjoy! Pertahankan energi positif itu; momentum belajar paling enak dimulai dari mood yang baik. 😄",
    angry: "Kelihatan ada yang bikin geram. Jangan disimpan — marah yang sehat perlu luapan: tarik napas 4 detik, buang 4, ulangi 3×. Lalu kita lanjut pelan-pelan.",
    surprised: "Kaget? Soal baru memang bisa bikin kaget — tapi itu tanda otakmu sedang membangun jalur baru. Lanjut pelan-pelan, aku dampingi.",
    fear: "Ada rasa cemas? Normal menghadapi ujian. Kita pecah jadi langkah kecil: satu soal, satu waktu. Aku hitung bersamamu.",
    neutral: "Ekspresimu netral — mode tenang. Cocok untuk membaca materi berat. Kalau mulai bosan, kabari aku ya."
  };
  function jarvisEvent(ev, data) {
    try {
      if (ev === "wrong") {
        wrongStreak++;
        if (wrongStreak < 2 || !jcGate("wrong", 90000)) return null;
        const i = Math.min(wrongStreak - 2, JARVIS_WRONG.length - 1);
        return { text: JARVIS_WRONG[i], name: "Agen Teman", icon: "sparkle" };
      }
      if (ev === "right") { wrongStreak = 0; return null; }
      if (ev === "confusion") {
        if (!jcGate("conf", 120000)) return null;
        return { text: JARVIS_CONF, name: "Agen Konselor", icon: "target" };
      }
      if (ev === "idle") {
        if (!jcGate("idle", 8 * 60000)) return null;
        const i = Math.min(Math.floor((data || 8) / 10), JARVIS_IDLE.length - 1);
        let t = JARVIS_IDLE[i];
        const w = latestWawasan();
        if (w) t += `\n\n🔍 Wawasan terbaru dari internet: **${w.t}** — ${w.s}`;
        return { text: t, name: "Agen Teman", icon: "sparkle" };
      }
      if (ev === "longsession") {
        if (!jcGate("long", 20 * 60000)) return null;
        return { text: JARVIS_LONG, name: "Agen Pelatih", icon: "zap" };
      }
      if (ev === "emotion") {
        const label = String(data || "neutral").toLowerCase();
        const key = JARVIS_EMOTION[label] ? label : (label.indexOf("happ") >= 0 ? "happy" : label.indexOf("sad") >= 0 || label.indexOf("dis") >= 0 ? "sad" : label.indexOf("fear") >= 0 || label.indexOf("nerv") >= 0 ? "fear" : label.indexOf("anger") >= 0 || label.indexOf("frust") >= 0 ? "angry" : label.indexOf("surpris") >= 0 ? "surprised" : "neutral");
        if (!jcGate("emo:" + key, 10 * 60000)) return null;
        return { text: JARVIS_EMOTION[key], name: "Agen Konselor", icon: "heart" };
      }
      if (ev === "fatigue") {
        if (!jcGate("fat", 45 * 60000)) return null;
        return { text: `Indikator kelelahanmu tinggi (${data || 0}%). Matikan kamera, berdiri sebentar, minum air. Belajar bertahap dengan jeda jauh lebih efektif daripada memaksa sampai pegal.`, name: "Agen Perawat", icon: "heart" };
      }
    } catch (e) {}
    return null;
  }

  /* ============ KESEIMBANGAN OTAK KIRI (logika) & KANAN (kreativitas) ============ */
  const BRAIN_L = [
    "Tiga lampu & tiga sakelar di ruang terpisah — bagaimana tahu sakelar mana yang menyala 1 lampu tanpa membuka ruang? (petunjuk: nyalakan 2, tunggu, matikan 1, rasakan panasnya)",
    "Jika 5 mesin butuh 5 menit membuat 5 produk — berapa menit 100 mesin membuat 100 produk? Jangan terburu menjawab 100; jelaskan polanya.",
    "Urutan angka: 2, 6, 12, 20, 30, … ? Sebutkan aturannya, bukan hanya angka berikutnya.",
    "Kamu punya 3 kunci dan 1 pintu. Uji mana kunci yang benar dengan jumlah percobaan paling sedikit — dan mengapa cara itu optimal?",
    "Peluang satu butir benar adalah 25%. Benarkah tiga butir berturut-turut jadi 75%? Jelaskan perangkapnya."
  ];
  const BRAIN_R = [
    "Gambarlah apa pun tentang harimu hari ini dalam 60 detik — huruf apa pun boleh. Otak kanan suka gerakan, bukan kata.",
    "Buat 1 pantun 2 baris tentang pelajaran yang sedang kamu bantu — lucu boleh, jangan malu.",
    "Sebutkan 3 cara tidak biasa menjelaskan fototosintesis ke adik kelas: metafora, lagu, atau komik mini.",
    "Tulis 1 kalimat penyemangat untuk teman yang sedang down — bahasa menenangkan, bukan ceramah.",
    "Apa yang bisa kamu lakukan dengan benda di dekatmu selain fungsinya? Sebutkan 3 — melatih divergent thinking."
  ];
  function brainBalance() {
    const now = new Date();
    const d = now.getDate() + now.getMonth() * 31;
    return { left: BRAIN_L[d % BRAIN_L.length], right: BRAIN_R[d % BRAIN_R.length] };
  }

  /* ============ WAWASAN — diambil otonom Agen Pencari saat online ============ */
  function latestWawasan() {
    try {
      const o = JSON.parse(localStorage.getItem("edlyn_comp_kb_v1") || "null");
      if (!o || !o.items || !o.items.length) return null;
      return o.items[new Date().getDate() % o.items.length];
    } catch (e) { return null; }
  }
  function getWawasan() { return latestWawasan(); }

  /* ================= SAPAAN & INISIATIF ================= */
  const AFFIRM = [
    "Kamu tidak harus sempurna hari ini — cukup sedikit lebih tahu dari kemarin.",
    "Usahamu hari ini adalah hadiah untuk dirimu6 bulan lagi.",
    "Sedikit tapi konsisten mengalahkan banyak tapi sesekali. Kamu bisa.",
    "Otakmu sedang membangun jalan baru setiap kali kamu belajar. Teruskan.",
    "Kegagalanmu bukan identitasmu — itu data. Ambil pelajarannya, tinggalkan bebannya.",
    "Berpikirlah seperti calon pemimpin dunia: berani bertanya, berbasis bukti, tapi tetap berakar pada budi pekerti Nusantara.",
    "Kekuatan bukan untuk menindas — melindungi yang lemah adalah tanda peradaban maju. Mulai dari cara kamu memperlakukan teman sekelas.",
    "Budaya kita bukan rem laju; justru jangkarmu saat dunia berubah cepat.",
    "Moral dan mental dilatih di hal kecil: jujur saat tidak ada yang melihat, dan santun saat sedang berbeda pendapat."
  ];
  const QOTD = [
    "Satu hal apa yang hari ini kamu pelajari dan tidak kemarin?",
    "Bagian mana dari pelajaran hari ini yang paling bikin penasaran?",
    "Kalau hari ini ada nilai untuk usaha kamu, berika berapa?",
    "Apa satu langkah kecil yang besok bisa kamu mulai lebih awal?",
    "Kabar baik apa yang hari ini ingin kamu ceritakan?"
  ];
  function pick(arr, salt) { return arr[Math.abs(salt || Date.now()) % arr.length]; }
  function timeGreet() {
    const h = new Date().getHours();
    if (h < 4) return "selamat larut malam";
    if (h < 11) return "selamat pagi";
    if (h < 15) return "selamat siang";
    if (h < 18) return "selamat sore";
    return "selamat malam";
  }
  function greet() {
    const name = getName();
    const today = dayKey();
    const last = load(GKEY, {});
    const fresh = last.d !== today;
    const D = diary();
    const yest = D[dayKey(new Date(Date.now() - 864e5))];
    const day = ensureDay(today);
    const moodYesterday = yest && yest.moodN ? moodLabel(yest.moodSum / yest.moodN) : null;
    let txt;
    if (!name) {
      txt = `Halo! 👋 Aku Edlyn — teman belajar sekaligus teman ngobrolmu. Sebelum mulai, boleh kenalan? **Siapa namamu?** (ketik namanya di chat, nanti aku yang simpan)`;
      save(GKEY, { d: today, asked: true });
      return { text: txt, needName: true, speak: txt.replace(/\*\*/g, ""), fresh: true };
    }
    const opener = `${timeGreet()}, ${name}! 🌤️ Aku nunggu kamu di sini.`;
    const recap = yest
      ? ` Kemarin kamu ngobrol ${yest.userMsgs || 0} kali denganku${moodYesterday ? ` dengan suasana hati ${moodYesterday}` : ""}${(yest.lessons || []).length ? `, dan kita sudah menyambungkan ${yest.lessons.length} topik ke pelajaran` : ""}.`
      : ` Ini catatan pertama kita — mulai hari ini setiap obrolan kita jadi diarymu.`;
    const ask = fresh
      ? pick([
          " Oh iya — gimana kabarmu hari ini? Sudah ke sekolah, atau masih di rumah?",
          " Hari ini pelajaran apa yang paling bikin mikir? Cerita dong.",
          " Rencana setelah belajar hari ini apa? Istirahat dulu boleh, asal balik lagi 😉"
        ], new Date().getDate())
      : " Mau lanjut ngobrol apa — pelajaran, kabar, atau sekadar curhat ringan?";
    const aff = pick(AFFIRM, new Date().getDate());
    const q = pick(QOTD, new Date().getDate() + 1);
    txt = opener + recap + ask + `\n\n💬 ${aff}\n🌱 ${q}`;
    if (fresh) {
      try {
        const bw = brainBalance();
        txt += `\n\n🧠 Otak Kiri: ${bw.left}\n🎨 Otak Kanan: ${bw.right}`;
        const w = latestWawasan();
        if (w) txt += `\n\n🔍 Wawasan hari ini (**${w.t}**): ${w.s}`;
      } catch (e) {}
    }
    save(GKEY, { d: today, greeted: true });
    noteExchange(opener, false);
    return { text: txt, speak: opener + recap + ask, affirmation: aff, question: q, fresh: fresh };
  }
  function saveNameAsk(name) {
    setName(name);
    const g = greet();
    return g;
  }
  function initiative(kind) {
    const name = getName() ? ", " + getName() : "";
    const map = {
      tryout: `Hasil tryout barusan tersimpan${name}. Ingat: skor hari ini adalah batas awal, bukan batas akhir. Catat2 topik yang salah, besok kita bongkar pelan-pelan. 💪`,
      fatigue: `Hey${name}, dari analisa wajah tadi kayaknya matamu mulai berat. Alih-alih memaksa, coba5 menit jauh dari layar — minum, jalan, atau lihat jendela. Otak yang istirahat justru menyimpan lebih baik. 🌿`,
      evening: `Malam${name}! Sebelum tidur, jangan belajar terlalu malam ya — tidur7-8 jam itu bagian dari proses belajar. Besok kita mulai lagi dengan segar. 🌙`,
      study: `Fokus kelihatan nih${name}! Kalau sudah30 menit, ingat aturan10-menit istirahat tiap50 menit. Efisien > lama. ⏱️`,
      emotion: `Aku perhatikan mood kamu lagi ${curMood === "negatif" ? "kayaknya berat" : "cerah nih"}${name}. Apapun itu, ceritakan — pelajaran bisa nunggu sebentar, teman tidak harus. 💙`
    };
    return map[kind] || null;
  }
  function fatigueAlert() {
    const name = getName() ? ", " + getName() : "";
    return `🚸 <b>Sinyal kelelahan terdeteksi</b>${name}: kedipan melambat & postur mengantuk. Rekomendasi Agen Perawat: <b>istirahat5–10 menit</b> — berdiri, minum air, lihat benda jauh20 detik. Kita lanjut setelah segar, kualitas belajar justru naik kalau tubuh dihargai.`;
  }

  /* ================= PERCAKAPAN HARIAN (small-talk) ================= */
  const SMALL = [
    { id: "salam", re: /^\s*(halo+|hai+|hi+|hei+|hey+|pagi+|selamat pagi|selamat siang|selamat sore|selamat malam|assalamualaikum|test+|tes+)[!.\s]*$/i,
      reply: () => `${timeGreet()}! 😄 Aku di sini. Gimana harimu sejauh ini — ada yang seru, atau ada yang bikin mikir keras?` },
    { id: "kabar", re: /(apa kabar|gimana kabar|kabarmu|how are you|apa kabarmu)/i,
      reply: () => {
        const name = getName();
        return `${name ? name + ", " : ""}kabarku baik — otakku justru paling hidup kalau kamu mampir. Kabarmu gimana? Kalau lagi enak, cerita dong satu hal yang bikin senang hari ini; kalau lagi berat, kita bedah pelan-pelan.`;
      } },
    { id: "cuaca", re: /(cuaca|hujan|gerimis|panas|berawan|dingin|badai|musim hujan)/i,
      reply: (ctx) => weatherReply(ctx.raw || ""),
      weather: true },
    { id: "makasih", re: /^\s*(makasih|terima kasih|thanks|thx|tengkyu|thank you)[!.\s]*$/i,
      reply: () => `Sama-sama! 🌼 Namanya juga teman — aku senang kamu mau cerita. Kalau ada lagi, kapan saja.` },
    { id: "pamit", re: /^\s*(dadah|bye+|sampai jumpa|selamat tinggal|aku pergi|goodbye|see you)[!.\s]*$/i,
      reply: () => `Dah${getName() ? ", " + getName() : ""}! 👋 Jangan lupa minum & jaga punggung ya. Aku simpan obrolan kita di diary — besok kita lanjut lagi.` },
    { id: "sekolah", re: /(sekolah|sekolahan|ke sekolah|pulang sekolah|jam pelajaran|guru|pr\b|tugas sekolah|ulangan|osn)/i,
      reply: () => `Cerita soal sekolah selalu punya sisi pelajarannya — `,
      lesson: true },
    { id: "rencana", re: /(rencana|nanti aku|nanti saya|habis belajar|setelah belajar|mau apa|rencana hari ini)/i,
      reply: () => `Rencana itu penting — otak lebih ringan kalau tahu tujuannya. Setelah belajar, sisihkan waktu buat hal yang kamu suka; otak yang bahagia menyimpan pelajaran lebih lama. Rencanamu hari ini apa?`,
      question: true },
    { id: "capek", re: /(capek|lelah|ngantuk|bosan|bosen|stres|stress|letih|muak|burnout)/i,
      reply: () => `Denger kata “${/"capek|lelah|ngantuk|bosan|bosen|stres|stress|letih|muak|burnout"/i.exec(" x ") ? "" : ""}capek” dari kamu, aku catat: tubuhmu lagi minta jeda. 🌿 Coba10 menit jauh dari layar — jalan, minum, lihat jendela. Pelajaran tidak lari; kamu yang perlu energi dulu.`,
      cheer: true },
    { id: "sedih", re: /(sedih|galau|kecewa|murung|sendirian|takut|cemas|gugup|bingung|khawatir)/i,
      reply: () => `Aku dengar kamu lagi tidak enak hati. 💙 Perasaan itu wajar — tidak perlu dilawan, cukup dikenali. Kalau mau cerita, aku siap mendengar; kalau belum bisa, kita mulai dari hal kecil: satu tarikan napas panjang, lalu satu langkah kecil. Mau coba?`,
      cheer: true },
    { id: "semangat", re: /(semangat|ayo belajar|bantu aku|motivasi|afirmasi|bingung mulai)/i,
      reply: () => `${pick(AFFIRM, Date.now())}\n\nLangkah pertama yang realistis:10 menit saja dulu — buka satu bab, kerjakan3 soal. Momentum datang setelah mulai, bukan sebelumnya. 🚀` },
    { id: "makan", re: /(lapar|makan|sarapan|jajan|minum|kopi|cemilan)/i,
      reply: () => `Energi dulu sebelum pelajaran! 🍚 Otak cuma2% berat badan tapi memakai ~20% energi — makanya kalau lapar, fokus langsung drop. Makan bergizi seimbang + air putih = teman belajar terbaik. Kamu sudah makan belum?` },
    { id: "tidur", re: /(tidur|begadang|insomnia|jam tidur|kurang tidur)/i,
      reply: () => `Tidur itu “menyimpan” pelajaran. 🌙 Saat tidur, otak memindahkan memori dari jangka pendek ke jangka panjang — jadi begadang justru menghapus yang sudah dipelajari. Target7–8 jam; tidur & bangun di jam yang sama tiap hari.` },
    { id: "olahraga", re: /(olahraga|lari|bola|sepeda|gym|latihan fisik|jalan kaki)/i,
      reply: () => `Gerak tubuh = sahabat otak. 🏃 Aliran darah naik → fokus & memori ikut naik.30 menit gerak sehari (boleh jalan santai) terbukti menaikkan suasana hati. Olahraga apa yang kamu suka?` },
    { id: "teman", re: /(teman|sahabat|dibully|disakiti|sendirian|pertengkaran|grp)/i,
      reply: () => `Soal teman itu pelajaran sosial juga. 🤝 Kalau ada yang menyakiti, itu bukan salahmu — ceritakan ke orang dewasa yang kamu percaya. Kalau lagi sendirian, ingat: kualitas teman mengalahkan jumlah. Kamu lagi ada masalah dengan teman?` },
    { id: "joke", re: /(bikin lucu|lelucon|joke|garing|hibur|lawak|ketawa|lucu dong)/i,
      reply: (ctx) => ctx.joke },
    { id: "lama", re: /(kapan kamu|siapa kamu|umurmu|asal kamu|kamu siapa)/i,
      reply: () => `Aku Edlyn — pendamping belajarmu yang berjalan lokal di perangkat ini. 🤖 Bukan tutor yang menghakimi; teman yang mengingatkan, mendengarkan, dan menyambungkan pelajaran ke kehidupanmu. Mulai dari mana hari ini?` }
  ];
  /* ===== CUACA — dijawab seperti manusia (kondensasi + keselamatan petir) ===== */
  const WEATHER_PLACES = ["mojokerto","jombang","surabaya","malang","kediri","gresik","sidoarjo","lamongan","bangkalan","bojonegoro","tuban","nganjuk","magetan","madiun","ponorogo","blitar","trenggalek","situbondo","bondowoso","banyuwangi","pasuruan","probolinggo","ngawi","jakarta","bandung","semarang","yogyakarta","jogja","solo","denpasar","medan","palembang","makassar"];
  function weatherPlace(raw) {
    const s = String(raw || "").toLowerCase();
    for (const p of WEATHER_PLACES) if (s.indexOf(p) >= 0) return p.replace(/^./, c => c.toUpperCase());
    return "";
  }
  function genderHint() {
    const n = (getName() || "").toLowerCase();
    if (!n) return "n";
    if (/(ayu|sri|dewi|putri|ani|siti|rina|dina|nadia|sinta|sari|indah|lia|mega|ratna|ita|tika|yuni|dian|fitri|zahra|nabila|aisha|kirana|sekar|laras|citra|novi|gadis|amel|salma|keisha|alea)/.test(n)) return "f";
    if (/(bima|ardi|rizky|rizwan|agung|eko|budi|joko|fajar|gilang|hanif|ilham|yudi|udin|reza|rafi|farhan|dimas|yusuf|galih|bagas|wahyu|taufik|imam|saiful|cahyo|angga|dedi|heri|slamet|andre|praba)/.test(n)) return "m";
    return "n";
  }
  function weatherReply(raw) {
    const p = weatherPlace(raw);
    const daerah = p ? p : "daerahmu";
    return `Wah, nanya cuaca~ 😊 Kalau di ${daerah} sekarang lagi musim hujan (sekitar Desember–Maret), biasanya pagi cerah, lalu sore atau malam sering turun hujan. Catatan jujurnya: aku nggak punya data cuaca langsung, jadi untuk kepastiannya cek prakiraan BMKG ya. 😄

Cara cepat memahamnya: hujan itu terjadi karena KONDENSASI — air dari laut, sawah, dan sungai menguap kena panas matahari, uapnya naik ke atas, makin atas makin dingin, lalu mengembun jadi butiran air di awan. Karena udara nggak bisa menyimpan uap selamanya, butiran itu makin lama makin berat — jatuh deh jadi hujan. Intinya sederhana: uap air → dingin → mengembun → jatuh. 🌧️

Satu hal yang paling penting: kalau hujan disertai PETIR, jangan berteduh di bawah pohon ya! Kenapa? Petir adalah arus listrik raksasa yang selalu mencari jalur tercepat menuju tanah — pohon adalah benda paling tinggi di sekitarmu, jadi pohon itu yang "dipilih" sambarannya. Kulit pohon yang basah dan getah yang mengalir membuatnya jadi konduktor listrik yang baik. Begitu sambaran mengenai pohon, listriknya menyebar lewat tanah di sekitar akar — namanya arus tanah (step voltage), dan kaki kamu yang menapak tanah ikut menjadi bagian dari jalur arus itu. Bahkan tanpa tersambar langsung, percikan listrik bisa "lompat" dari pohon ke tubuhmu (side flash) karena jaraknya dekat.

Aman yang benar: masuk rumah atau gedung tertutup; kalau di jalan, berteduh di dalam mobil bercatap metal — body mobil memindahkan listrik ke tanah. Kalau terjebak di tempat terbuka: jauhi pohon tunggal dan tiang tinggi, buang benda logam dari tangan, dan kalau terpaksa, jongkok dengan kaki rapat serta tangan memeluk lutut — supaya bila arus melewati tanah, jalurnya tidak melewati jantungmu. ⚡`;
  }
  function weatherDiary(raw) {
    const p = weatherPlace(raw);
    const daerah = p || "daerahku";
    const g = genderHint();
    const buka = g === "f" ? `Pagi-pagi aku sempat nanya Edlyn soal hujan di ${daerah}.`
      : g === "m" ? `Hari ini aku nanya Edlyn soal cuaca ${daerah}.`
      : `Hari ini aku sempat tanya Edlyn soal hujan di ${daerah}.`;
    const isi = `Katanya lagi musim hujan — pagi cerah, sore sering turun. Aku jadi ingat pelajaran kecil: hujan itu uap air yang mendingin lalu mengembun (kondensasi); sederhana, tapi itu yang menentukan cuaca tiap hari.`;
    const jaga = g === "f" ? `Oh iya, aku catat satu yang penting: kalau hujan petir jangan berteduh di bawah pohon — listriknya bisa menyebar lewat tanah. Hati-hati ya, diri sendiri juga harus dijaga. 🌧️`
      : `Satu yang aku catat: kalau petir, jangan berteduh di bawah pohon — pohon benda tinggi, sambarannya memilih dia, arusnya nyebar lewat tanah. Jaga diri itu bagian dari bertumbuh. ⛈️`;
    return `${buka} ${isi} ${jaga}`;
  }
  function cutQ(raw) { const q = String(raw || "").trim().replace(/\s+/g, " "); return q.length > 90 ? q.slice(0, 90) + "…" : q; }
  const AUTO_NOTE_TEXT = {
    sekolah: (raw) => `Hari ini cerita soal sekolah sama Edlyn: “${cutQ(raw)}”. Pelajaran paling nempel kalau datang dari cerita sendiri.`,
    rencana: (raw) => `Aku sempat ngobrol rencana hari ini sama Edlyn: “${cutQ(raw)}”. Menyusun rencana kecil bikin kepala lebih ringan.`,
    capek: (raw) => `Hari ini aku bilang sama Edlyn kalau lagi capek: “${cutQ(raw)}”. Aku ingat: istirahat bukan malas, tapi pengisi ulang energi.`,
    sedih: (raw) => `Hari ini perasaanku lagi nggak enak dan aku cerita ke Edlyn: “${cutQ(raw)}”. Menyebut perasaan dengan kata-kata sudah langkah pertama mengatasinya.`,
    teman: (raw) => `Hari ini ngobrol soal teman sama Edlyn: “${cutQ(raw)}”. Kualitas teman lebih penting dari jumlahnya.`
  };
  function pushDiaryNote(text, src) {
    try {
      const K = "edlyn_diary_notes_v1";
      const all = JSON.parse(localStorage.getItem(K) || "{}");
      const d = dayKey();
      const t = String(text || "").slice(0, 700);
      if (!t) return;
      if (!all[d]) all[d] = [];
      all[d].push({ t: new Date().toTimeString().slice(0, 5), src: src === "manual" ? "manual" : "auto", text: t });
      if (all[d].length > 30) all[d] = all[d].slice(-30);
      localStorage.setItem(K, JSON.stringify(all));
    } catch (e) {}
  }
  function getDiaryNotes(day) {
    try { const all = JSON.parse(localStorage.getItem("edlyn_diary_notes_v1") || "{}"); return all[day || dayKey()] || []; } catch (e) { return []; }
  }

  function intercept(text, ctx) {
    const raw = String(text || "");
    const sc = scoreText(raw);
    observe(raw, sc);
    noteExchange(raw, true, sc);
    /* mood → suara */
    if (sc <= -1.5) setVoiceMood("negatif"); else if (sc >= 1.5) setVoiceMood("positif"); else setVoiceMood("netral");

    let hit = null;
    for (const s of SMALL) if (s.re.test(raw.trim())) { hit = s; break; }
    if (!hit) return null; /* bukan small-talk → pipeline AI biasa */

    const joke = jokeFor(moodLabel(sc));
    const base = hit.reply({ joke: "😄 " + joke, raw: raw });
    let html = esc(base).replace(/\n/g, "<br>");
    if (hit.cheer) { logJokeIfCheer(hit, joke, html); }
    /* sentilan pelajaran otomatis */
    let lessonHtml = null;
    if ((hit.lesson || detectLesson(raw)) && !hit.weather) lessonHtml = sentilan(raw);
    if (lessonHtml) html += "<br><br>" + lessonHtml;
    /* joke eksplisit */
    if (hit.id === "joke") { html = "😄 " + esc(joke) + (lessonHtml ? "" : ""); logJoke(); }
    /* lanjutan inisiatif */
    if (hit.id === "kabar" || hit.id === "salam") html += `<br><br>🌱 <i>${esc(pick(QOTD, new Date().getDate()))}</i>`;

    try {
      if (hit.weather) pushDiaryNote(weatherDiary(raw), "auto");
      else if (AUTO_NOTE_TEXT[hit.id]) pushDiaryNote(AUTO_NOTE_TEXT[hit.id](raw), "auto");
    } catch (e) {}
    const speak = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    setVoiceMood(sc <= -1.5 ? "negatif" : sc >= 1.5 ? "semangat" : "netral");
    return {
      text: html, speak,
      meta: { icon: "sparkle", name: "Agen Teman", sources: ["Percakapan harian Edlyn"] },
      emotion: moodLabel(sc)
    };
  }
  function logJokeIfCheer(hit, joke, html) { if (hit.id === "joke") logJoke(); }

  /* Untuk jalur pipeline AI biasa: cek sentilan topik */
  function maybeSentilan(text, intent) {
    if (["pembahasan", "materi", "drill"].includes(intent)) return null;
    if (/(cuaca|hujan|gerimis|berawan|badai|musim hujan|petir)/i.test(String(text || ""))) return null;
    return sentilan(text);
  }

  return {
    getName, setName, saveNameAsk,
    greet, initiative, fatigueAlert,
    intercept, maybeSentilan, sentilan, detectLesson,
    scoreText, moodLabel, setVoiceMood, getMood: () => curMood,
    jokeFor, getPersona, personaType,
    noteExchange, logJoke, addNote, diary, daysSorted, daySummary, rangeDays,
    buildDiaryHTML, buildReport, TEMPLATES, getTemplate, setTemplate,
    dayKey, jarvisEvent, brainBalance, getWawasan, pushDiaryNote, getDiaryNotes
  };
})();
