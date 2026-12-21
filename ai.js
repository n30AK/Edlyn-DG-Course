/* ============================================================
   Edlyn DG Course — Mesin Multi-Agent AI (100% LOKAL)
   Pipeline: 🧭 Agen Perute → 🎓 Tutor / 📚 Pustakawan / 💪 Pelatih
             / ✍️ Penguji / 🎯 Konselor Psikologi → ✅ Pemeriksa
   Tidak ada panggilan jaringan — pencarian pada basis pengetahuan lokal.
   ============================================================ */

window.EdlynAI = (function () {
  const KB = window.EDLYN.KB;
  let _qs = null;
  function QS() {
    if (_qs) return _qs;
    let q = window.EDLYN.QUESTIONS.slice();
    const G = window.EdlynGen;
    if (G) {
      q = q.concat(G.buildBank());
      ["X","XI","XII"].forEach(g => Object.keys(G.GRADE_SUBJECTS).forEach(sid => { q = q.concat(G.gradeQuestions(g, sid)); }));
    }
    return (_qs = q);
  }
  const UNIS = window.EDLYN.UNIVERSITIES;

  const AGENTS = {
    router:     { key:"router",     name:"Agen Perute",              icon:"compass" },
    tutor:      { key:"tutor",      name:"Agen Tutor",               icon:"grad" },
    librarian:  { key:"librarian",  name:"Agen Pustakawan",          icon:"book" },
    coach:      { key:"coach",      name:"Agen Pelatih",             icon:"zap" },
    examiner:   { key:"examiner",   name:"Agen Penguji",             icon:"file" },
    counselor:  { key:"counselor",  name:"Agen Konselor Psikologi",  icon:"target" },
    verifier:   { key:"verifier",   name:"Agen Pemeriksa",           icon:"checkCircle" }
  };

  const STOP = new Set(["yang","dan","di","ke","dari","apa","itu","adalah","untuk","dengan","atau","bagaimana","cara","tolong","aku","saya","kamu","ini","ya","kah","nya","pada","dalam","juga","bisa","gimana","dong","sih","tolong","mohon","ka","ku","my","the","of","to","and"]);
  const norm = s => (s || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ");
  const toks = s => norm(s).split(/\s+/).filter(w => w && w.length > 1 && !STOP.has(w));

  /* ---------- Pencarian basis pengetahuan (skor tumpang-tindih) ---------- */
  function retrieve(query, k = 3) {
    const qt = toks(query);
    if (!qt.length) return [];
    return KB.map(e => {
      const hay = (e.title + " " + e.tags.join(" ")).toLowerCase();
      let s = 0;
      qt.forEach(t => {
        if (hay.includes(t)) s += 3;
        else if (e.body.toLowerCase().includes(t)) s += 1;
      });
      return { e, s };
    }).filter(x => x.s > 1)
      .sort((a, b) => b.s - a.s)
      .slice(0, k)
      .map(x => x.e);
  }

  /* ---------- Pencarian menyeluruh (untuk kotak pencarian global) ---------- */
  function search(query) {
    const q = norm(query);
    const words = toks(query);
    const questions = QS().filter(x => {
      const hay = norm(x.id + " " + x.q + " " + x.topic + " " + x.subject + " " + x.exam + " " + x.year + " " + (x.grade || ""));
      return q && (hay.includes(q) || words.some(w => w.length > 2 && hay.includes(w)));
    }).slice(0, 20);
    const books = window.EDLYN.EBOOKS.filter(b => {
      const hay = norm(b.title + " " + b.desc + " " + b.cat);
      return q && (hay.includes(q) || words.some(w => w.length > 2 && hay.includes(w)));
    });
    // materi kelas X–XII (diurutkan relevansi)
    const gradeHits = [];
    Object.entries(window.EDLYN.GRADES || {}).forEach(([g, G]) => {
      G.subjects.forEach(s => s.chapters.forEach((ch, i) => {
        const plain = ch.body.replace(/<[^>]+>/g, " ");
        const hay = norm(G.label + " " + s.name + " " + ch.title + " " + plain);
        let score = 0;
        if (q && hay.includes(q)) score += 10;
        words.forEach(w => {
          if (w.length > 2 && hay.includes(w)) score += 2;
          if (w.length > 2 && norm(ch.title + " " + s.name).includes(w)) score += 4;
        });
        if (score > 0) gradeHits.push({ grade: g, subject: s, chapter: ch, chapterIndex: i, score });
      }));
    });
    gradeHits.sort((a, b) => b.score - a.score);
    const kb = retrieve(query, 3);
    return { questions, books, gradeHits: gradeHits.slice(0, 6), kb };
  }

  /* ---------- Deteksi ID soal: UT-21-01, UN-19-03, dst. ---------- */
  function findQuestion(text) {
    const m = (text || "").match(/\b(ut|un|hd|ps)-\d{2}-\d{2}\b/i);
    if (m) {
      const id = m[0].toUpperCase();
      return QS().find(q => q.id === id) || null;
    }
    return null;
  }

  /* ---------- Router: klasifikasi maksud pengguna ---------- */
  function route(text, ctx) {
    if (ctx && ctx.rephrase) return "rephrase";
    if (isConfusion(text)) return "rephrase";
    if (ctx && ctx.question) return "qid";
    if (ctx && ctx.chapter) return "chapter";
    if (ctx && ctx.gradeChapter) return "gradechapter";
    const t = norm(text);
    if (findQuestion(text)) return "qid";
    if (/^(halo|hai|hello|hi|pagi|siang|sore|malam|siapa kamu|kenalan|assalamualaikum)\b/.test(t) && t.split(" ").length <= 7) return "greet";
    if (/(buatkan? soal|soal tambahan|soal latihan|soal baru|latihan tambahan|kuis tambahan|quiz|generate soal|praktikkan|drill)/.test(t)) return "makeq";
    if (/(kampus|universitas|fakultas|snbt|utbk|sbmptn|umptn|masuk s1|jalur masuk|pendaftaran|seleksi| ptn |cutoff|kuota|beasiswa|uang kuliah|psikologi (ui|ugm|undip)|lolos)/.test(t)) return "campus";
    if (/(jadwal|rencana|plan|16 minggu|malas|semangat|motivasi|stress|stres|grogi|panik|fokus|prokrastinasi|menunda|lelah|burnout|tips belajar|manajemen waktu|saran belajar|bagaimana belajar)/.test(t)) return "coach";
    if (/(pembahasan|soal|jawab|kerjakan|hitung|kenapa|salah|kunci|nomor \d|nomor)/.test(t)) return "tutor";
    if (/(buku|ebook|e-book|bab|literasi|materi|ringkas|jelaskan|penjelasan|definisi|konsep|arti|makna|paham)/.test(t)) return "book";
    if (ctx && ctx.stats) return "coach";
    return "auto";
  }

  /* =========================================================
     MULTI-TEKNIK PENJELASAN & ADAPTASI GAYA BELAJAR
     4 teknik: analogi (penggambaran), langkah (logis),
     visual (ringkas), sederhana (bahasa sederhana)
     ========================================================= */
  const TECHNIQUES = [
    { key:"analogi",   name:"Analogi & Penggambaran", icon:"🌊" },
    { key:"langkah",   name:"Uraian Langkah Logis",   icon:"🧭" },
    { key:"visual",    name:"Ringkas Visual",         icon:"🗂️" },
    { key:"sederhana", name:"Bahasa Sederhana",       icon:"💬" }
  ];
  const TECH = Object.fromEntries(TECHNIQUES.map(t => [t.key, t]));

  /* Analogi per topik — dipakai saat user minta cara lain */
  const ANALOGIES = [
    { k:["superego","ego","id ","freud","psikoanalisis","pertahanan diri","represi"],
      a:"Bayangkan kepalamu punya tiga penghuni: <b>id</b> = anak kecil yang maunya serba sekarang, <b>superego</b> = ortu yang menegur 'ini salah!', dan <b>ego</b> = manajer yang menengahi keduanya supaya keputusan tetap masuk akal. Represi = manajer yang menutup rapat-raapat ingatan menyakitkan di gudang bawah sadar." },
    { k:["inflasi","daya beli"],
      a:"Bayangkan keranjang belanja isi tetap sama — 1 kg beras, 1 minyak — tapi harganya naik tiap bulan. Uang di dompetmu jumlahnya sama, isinya jadi 'menyusut'. Itulah inflasi: bukan barangnya yang berkurang, tapi <b>kekuatan uangmu</b> yang melemah." },
    { k:["permintaan","penawaran","equilibrium","keseimbangan"],
      a:"Bayangkan lelang sayur di pasar: kalau banyak pembeli dan sayur sedikit, harga merangkak naik. Kalau sayur menumpuk dan pembeli sepi, penjual menurunkan harga agar tidak busuk. Titik tenang saat jumlah yang mau beli = jumlah yang mau jual itulah <b>harga keseimbangan</b>." },
    { k:["korelasi","sebab","akibat","kausal"],
      a:"Bayangkan dua teman selalu pulang bareng. Kamu melihat mereka muncul bersama — tapi itu bukan bukti bahwa A <i>menyebabkan</i> B berangkat. Bisa jadi ada faktor ketiga (jadwal pelajaran sama). Korelasi = 'sering bersama', sebab-akibat = 'yang satu menarik yang lain' — butuh bukti lebih." },
    { k:["sosialisasi","norma","sanksi"],
      a:"Bayangkan kalian pindah ke kota baru tanpa tahu aturannya. Perlahan kamu belajar: mana yang boleh, mana yang dipuji, mana yang ditegur. Proses 'menyesuaikan diri sampai paham aturan main' itulah sosialisasi; teguran/denda saat melanggar = sanksi sosial." },
    { k:["stratifikasi","mobilitas","kelas sosial"],
      a:"Bayangkan masyarakat sebagai gedung bertingkat. Stratifikasi = lantai-lantai gedung (ada yang di bawah, ada di atas). Mobilitas = tangga yang boleh dinaiki — di masyarakat tertutup tangganya terkunci sejak lahir; di masyarakat terbuka, kamu bisa naik lewat pendidikan & kerja keras." },
    { k:["urbanisasi","migrasi","desa ke kota"],
      a:"Bayangkan sungai manusia yang mengalir dari desa ke kota mencari pekerjaan dan layanan. Kota jadi padat (seperti waduk yang menampung air deras) — muncullah kemacetan, permukiman padat, tapi juga peluang ekonomi." },
    { k:["sig","gis"," spasial","peta digital"],
      a:"Bayangkan tumpukan kaca berwarna: satu lapis peta jalan, satu lapis penduduk, satu lapis rawan banjir. Ketiganya ditumpuk jadi satu — kamu bisa melihat 'daerah mana yang padat DAN rawan banjir'. SIG = tumpukan kaca pintar itu di komputer." },
    { k:["penginderaan jauh","citra","satelit"],
      a:"Bayangkan fotografer raksasa di langit: ia memotret bumi tanpa turun ke tanah. Warna hijau gelap = hutan lebat, merah = kota padat. Dari foto itu kita 'membaca' perubahan bumi dari jauh — itulah penginderaan jauh." },
    { k:["apbn","anggaran","fiskal"],
      a:"Bayangkan APBN sebagai dompet negara tahunan: penerimaan (pajak) masuk, belanja (gaji, jalan, sekolah) keluar. Kalau belanja besar untuk memacu ekonomi = dompet 'royal' (ekspansif); kalau ditahan untuk meredam inflasi = dompet 'hemat' (kontraktif)." },
    { k:["sex ratio","demografi","penduduk"],
      a:"Bayangkan kelas dengan 25 laki-laki dan 20 perempuan: sex ratio = 25/20 × 100 = 125 — artinya tiap 100 perempuan ada 125 laki-laki. Angka ini membantu merencanakan sekolah, pekerjaan, dan layanan kesehatan." },
    { k:["gempa","tsunami","bencana","litosfer"],
      a:"Bayangkan selimut yang kamu tarik lalu dilepas cepat — ada gelombang yang merambat. Lempeng bumi seperti selimut raksasa; gesekannya melepas energi sebagai gelombang gempa. Tsunami = gelombang laut yang terdorong pergeseran dasar laut." },
    { k:["majapahit","kerajaan","hindu","buddha"],
      a:"Bayangkan Majapahit sebagai perusahaan raksasa Nusantara: pabriknya di Trowulan, cabangnya tersebar sampai ke luar Jawa, dan 'produk' utamanya rempah + pengaruh budaya. Gajah Mada seperti CEO yang menyatukan seluruh cabang lewat Sumpah Palapa." },
    { k:["proklamasi","reformasi","sejarah"],
      a:"Bayangkan sebuah pintu besar: proklamasi 1945 = pintu pertama kali dibuka lebar; revolusi = menjaga pintu tetap terbuka meski diserang; reformasi 1998 = pintu kedua dibuka setelah lama dikunci. Setiap pembukaan butuh keberanian & momentum." },
    { k:["psiko","maslow","aktualisasi","motivasi","kebutuhan"],
      a:"Bayangkan bangunan bertingkat: makan & tidur = lantai dasar (kalau kosong, kamu tak bisa naik), rasa aman = lantai 2, diterima teman = lantai 3, dihargai = lantai 4, dan puncaknya menjadi versi terbaik dirimu. Kamu baru bisa fokus ke lantai atas kalai lantai bawah stabil." },
    { k:["piaget","perkembangan","anak","kognitif"],
      a:"Bayangkan kacamata berbeda tiap usia: bayi 'mengunyah' dunia lewat mulut & tangan, anak kecil berpikir lewat gambar, anak sekolah mulai berhitung logis, dan remaja (kalian!) mulai bisa memakai hipotesis — 'kalau begini, mungkin begitu'." },
    { k:["behaviorisme","skinner","watson","penguatan"],
      a:"Bayangkan anjing lonceng Pavlov: setiap kali lonceng berbunyi makanan datang — lama-lama lonceng saja sudah bikin liur. Skinner menambah: perilaku yang dapat <b>hadiah</b> (penguatan) akan diulang, yang dapat teguran akan berkurang. Belajar = membangun kebiasaan dari konsekuensi." },
    { k:["urban","ipm","pembangunan"],
      a:"Bayangkan dua kota dengan gedung sama tingginya, tapi satu punya sekolah bagus, rumah sakit ramah, dan gaji layak — kota kedua 'terlihat' lebih maju lewat IPM. Bangunan = output; IPm = kualitas hidup di balik bangunan." },
    { k:["pasar modal","saham","ipo"],
      a:"Bayangkan perusahaan yang 'membuka diri' jadi kepemilikan publik: sahamnya dipecah jadi ribuan tiket kecil yang boleh kamu beli di bursa. IPO = hari pertama tiket itu dijual; kalau perusahaan makin untung, tiketnya dicari orang → harganya naik (capital gain)." },
    { k:["nilai tukar","ekspor","dolar"],
      a:"Bayangkan rupiah sebagai koin yang ditukar di loket bandara. Kalau kursnya 10.000/USD lalu jadi 17.000/USD, pembeli asing dapat lebih banyak 'koin rupiah' per dollarnya — barang Indonesia jadi murah bagi mereka (ekspor naik), tapi bahan impor jadi mahal bagimu." }
  ];

  function analogyFor(text) {
    const t = norm(text || "");
    for (const row of ANALOGIES) if (row.k.some(k => t.includes(k.trim()))) return row.a;
    return null;
  }

  /* Ekstrak inti penjelasan (kalimat kunci) untuk diolah ulang */
  function coreSentences(text) {
    return (text || "")
      .replace(/<[^>]+>/g, " ")
      .split(/\n|(?<=[.!?])\s+/)
      .map(s => s.replace(/^[🔑🧩📌💡🎯📚📖🔄❗•▸\s]+/, "").replace(/\s+/g, " ").trim())
      .filter(s => s.length > 35 && !/^(Kunci|Tips|Buka|Tanya|Kerjakan|Jawab)/.test(s))
      .slice(0, 4);
  }

  function pickTechnique(profile) {
    if (!profile) return "analogi";
    const wins = profile.techniqueWins || {};
    const used = profile.techniques || {};
    const unused = TECHNIQUES.map(t => t.key).filter(k => !(k in used) || used[k] === 0);
    if (unused.length) return unused[0];
    const sorted = TECHNIQUES.slice().sort((a, b) => (wins[b.key] || 0) - (wins[a.key] || 0));
    return sorted[0].key;
  }
  function nextTechniqueAfter(prev, profile, topic) {
    const order = TECHNIQUES.map(t => t.key);
    const i = order.indexOf(prev);
    // teknik yang SUDAH dipakai untuk topik ini dihindari agar tidak mengulang cara
    const tried = (profile && profile.triedForTopic && topic && profile.triedForTopic[topic]) || {};
    const fresh = order.filter(k => !tried[k]);
    if (fresh.length) return fresh[0] === prev && fresh.length > 1 ? fresh[1] : fresh[0];
    return order[(i + 1) % order.length];
  }

  /* Susun ulang penjelasan dengan teknik tertentu (TIDAK mengulang cara pertama) */
  function rephrase(baseText, technique, ctx) {
    const t = TECH[technique] || TECH.analogi;
    const topic = (ctx && (ctx.topic || (ctx.question && ctx.question.topic) || "")) || "";
    const core = coreSentences(baseText);
    const coreBullets = core.length ? core.map(s => "• " + s).join("\n") : "• Inti materi tetap sama — lihat poin utama di atas.";
    const ana = analogyFor(topic + " " + baseText.slice(0, 300));

    let body = "";
    if (technique === "analogi") {
      body = `${ana || "Bayangkan konsep ini seperti situasi sehari-hari: apa yang kamu lakukan ketika menghadapi masalah serupa?"}\n\nKaitan ke pelajaran:\n${coreBullets}\n\nKalau analogi ini terasa masuk akal, esensinya sudah kamu tangkap — istilah teknisnya tinggal ditambahkan.`;
    } else if (technique === "langkah") {
      const steps = core.length ? core : ["Identifikasi apa yang ditanya", "Sebutkan data/asumsi yang diketahui", "Terapkan aturan/konsep", "Periksa kembali hasilnya"];
      body = `Kita uraikan sebagai rantai logis (asumsi dinyatakan terbuka):\n` +
        steps.map((s, i) => `${i + 1}. ${s}`).join("\n") +
        `\n\nCatatan logika: setiap langkah hanya benar kalau asumsinya benar — di sinilah letak kesalahan umum di ujian.`;
    } else if (technique === "visual") {
      body = `Versi ringkas-visual:\n\n▸ INTI   : ${core[0] || "Konsep utama materi ini."}\n▸ CARA   : ${core[1] || core[0] || "Terapkan pada contoh soal."}\n▸ JEBAKAN: ${core[2] || "Perhatikan kata kunci & satuan pada soal."}\n▸ KUNCI UJIAN: cocokkan pola ini dengan 2–3 soal latihan terkait.`;
    } else { /* sederhana */
      const simple = core.slice(0, 2).join(" ") || baseText.slice(0, 180);
      body = `Versi bahasa sederhana:\n\n${simple}\n\nSederhananya: ${topic ? `inti "${topic}"` : "inti materi ini"} tinggal kamu pegang satu kalimat — kalimat itulah yang akan kamu pakai saat melihat soalnya.`;
    }

    return `Oke — kita ganti sudut. Penjelasan sebelumnya mungkin terasa padat; kali ini pakai teknik <b>${t.name}</b>.\n\n${body}`;
  }

  function isConfusion(text) {
    return /(belum paham|tidak paham|nggak paham|gak paham|tidak mengerti|masih bingung|masih belum|cara lain|jelaskan lagi|penjelasan lain|dijelaskan ulang|beda cara|enggak ngerti|kurang paham|bingung)/i.test(text || "");
  }

  /* =========================================================
     UPDATE KEKERDASAN: feed online (JSON) + pertumbuhan lokal
     ========================================================= */
  const EXTRA_KEY = "edlyn_kb_extra_v1";
  function loadExtras() {
    try { return JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]"); } catch (e) { return []; }
  }
  function saveExtras(list) {
    try { localStorage.setItem(EXTRA_KEY, JSON.stringify(list.slice(-200))); } catch (e) {}
  }
  function applyExtras() {
    loadExtras().forEach(e => {
      const i = KB.findIndex(k => k.id === e.id);
      if (i >= 0) KB[i] = e; else KB.push(e);
    });
  }
  function mergeKB(entries) {
    let n = 0;
    (entries || []).forEach(e => {
      if (!e || !e.id || !e.body) return;
      const clean = {
        id: String(e.id), title: String(e.title || e.id),
        tags: (e.tags || []).map(String), body: String(e.body),
        source: e.source || "feed online", addedAt: Date.now()
      };
      const i = KB.findIndex(k => k.id === clean.id);
      if (i >= 0) KB[i] = Object.assign({}, KB[i], clean); else KB.push(clean);
      n++;
    });
    if (n) {
      const extras = loadExtras();
      entries.slice(0, 200).forEach(e => {
        if (!e || !e.id || !e.body) return;
        const idx = extras.findIndex(x => x.id === e.id);
        const item = { id:String(e.id), title:String(e.title||e.id), tags:(e.tags||[]).map(String), body:String(e.body), source:e.source||"feed online" };
        if (idx >= 0) extras[idx] = item; else extras.push(item);
      });
      saveExtras(extras);
    }
    return n;
  }
  /* Pertumbuhan mandiri: pola kebingungan berulang → simpulan baru disimpan */
  function grow(topic, patternNote) {
    const id = "kb-grow-" + norm(topic).replace(/\s+/g, "-").slice(0, 30);
    const existing = KB.find(k => k.id === id);
    const body = `Penjelasan khusus yang disusun Edlyn dari pola belajar Anda (topik: ${topic}): ${patternNote} Rekomendasi teknik terbaik untuk topik ini adalah analogi & penggambaran lebih dulu, lalu uraian langkah. Latih dengan 5 soal berturut-turut tanpa melihat pembahasan (retrieval practice) untuk memperkuat memori.`;
    const entry = { id, title:`Adaptasi lokal — ${topic}`, tags:[norm(topic), "adaptasi", "pola belajar", "tips"], body, source:"adaptasi lokal (offline)" };
    const i = KB.findIndex(k => k.id === id);
    if (i >= 0) KB[i] = entry; else KB.push(entry);
    const extras = loadExtras();
    const ei = extras.findIndex(x => x.id === id);
    if (ei >= 0) extras[ei] = entry; else extras.push(entry);
    saveExtras(extras);
    return entry;
  }

  /* =========================================================
     REGENERATIVE KNOWLEDGE — regenerasi daring + memori kontinyu
     MANDAT MULTI-AGEN: setiap kali koneksi internet tersedia, Agen
     Pencari WAJIB menelusuri SEMUA sumber secara otonom — endpoint AI
     milik user (bila diset), Wikipedia Indonesia, lalu fallback
     Wikipedia Inggris — tanpa perintah user, termasuk mengejar
     antrean pertanyaan yang tertunda saat offline.
     1) Hasil percakapan otomatis disimpan sebagai pengetahuan lokal.
     2) Bila tak ada di basis lokal & online → cari ke semua sumber.
     3) Jawaban daring dilampirkan materi terkait + disimpan ke memori
        sehingga pertanyaan lanjutan dijawab dari memori yang tumbuh.
     ========================================================= */
  const LIVE_KEY = "edlyn_kb_live_v1", CHAT_KEY = "edlyn_kb_chat_v1", PEND_KEY = "edlyn_kb_pending_v1";
  function loadArr(k) { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return []; } }
  function saveArr(k, v) { try { localStorage.setItem(k, JSON.stringify(v.slice(-200))); } catch (e) {} }
  const slug = s => (norm(s).replace(/\s+/g, "-").slice(0, 48) || "entri");
  function upsertKB(entry) {
    const i = KB.findIndex(k => k.id === entry.id);
    if (i >= 0) KB[i] = Object.assign({}, KB[i], entry); else KB.push(entry);
  }
  /* Simpan hasil percakapan → memori lokal (kontinyu) */
  function rememberExchange(q, a, source) {
    const id = "mem-" + slug(q);
    const plain = String(a || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 900);
    if (!plain) return null;
    const tags = Array.from(new Set(toks(q))).slice(0, 8);
    const entry = { id, title: "Percakapan — " + String(q).slice(0, 60), tags, body: plain, source: source || "memori percakapan (otomatis)", addedAt: Date.now() };
    upsertKB(entry);
    const list = loadArr(CHAT_KEY).filter(x => x.id !== id);
    list.push({ id: entry.id, title: entry.title, tags, body: plain, source: entry.source, ts: Date.now() });
    saveArr(CHAT_KEY, list);
    return entry;
  }
  function saveLive(entry) {
    upsertKB(entry);
    const list = loadArr(LIVE_KEY).filter(x => x.id !== entry.id);
    list.push({ id: entry.id, title: entry.title, tags: entry.tags, body: entry.body, source: entry.source, url: entry.url, ts: Date.now() });
    saveArr(LIVE_KEY, list);
  }
  /* Hidrasi saat boot: memori daring + percakapan → basis aktif */
  function hydrateRegen() {
    loadArr(LIVE_KEY).concat(loadArr(CHAT_KEY)).forEach(e => {
      if (e && e.id && e.body) upsertKB({ id: e.id, title: e.title || e.id, tags: e.tags || [], body: e.body, source: e.source || "memori daring", addedAt: e.ts || Date.now() });
    });
  }
  function aiCfg() { try { return JSON.parse(localStorage.getItem("edlyn_ai_cfg") || "{}"); } catch (e) { return {}; } }

  /* Materi terkait (e-book / bab kelas) untuk lampiran jawaban */
  function relatedTo(text) {
    const qt = toks(text); if (!qt.length) return [];
    const sc = (hay, title) => {
      let s = 0; const nt = norm(title);
      qt.forEach(w => { if (w.length < 4) return; if (nt.includes(w)) s += 4; else if (hay.includes(w)) s += 2; });
      return s;
    };
    const out = [];
    (window.EDLYN.EBOOKS || []).forEach(b => {
      let best = null, bs = 0;
      (b.chapters || []).forEach((ch, i) => {
        const plain = norm(String(ch.body || "").replace(/<[^>]+>/g, " ").slice(0, 900));
        const s = sc(plain + " " + norm(b.title), ch.title);
        if (s > bs) { bs = s; best = { view: "ebook", id: b.id, ch: i, score: s, label: b.title + " — Bab " + (i + 1) + ": " + ch.title }; }
      });
      if (best && best.score >= 6) out.push(best);
    });
    Object.entries(window.EDLYN.GRADES || {}).forEach(([g, G]) => (G.subjects || []).forEach(su => (su.chapters || []).forEach((ch, i) => {
      const plain = norm(String(ch.body || "").replace(/<[^>]+>/g, " ").slice(0, 900));
      const s = sc(plain + " " + norm(su.name), ch.title);
      if (s >= 6) out.push({ view: "kelas", grade: g, subj: su.id, ch: i, score: s, label: su.name + " " + (G.label || ("Kelas " + g)) + " — Bab " + (i + 1) + ": " + ch.title });
    })));
    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 2).map(({ score, ...r }) => r);
  }

  /* Pencarian satu Wikipedia (CORS publik, tanpa kunci) */
  async function wikiLangLookup(q, lang) {
    const base = "https://" + lang + ".wikipedia.org";
    const s = await fetch(base + "/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(q) + "&srlimit=1&format=json&origin=*", { headers: { Accept: "application/json" } });
    if (!s.ok) throw new Error("wiki-search-" + lang + " " + s.status);
    const j = await s.json();
    const hit = j.query && j.query.search && j.query.search[0];
    if (!hit) return null;
    const r = await fetch(base + "/api/rest_v1/page/summary/" + encodeURIComponent(hit.title), { headers: { Accept: "application/json" } });
    if (!r.ok) return null;
    const d = await r.json();
    if (!d.extract) return null;
    let text = String(d.extract).trim();
    if (text.length < 180) { /* extract pendek → ambil paragraf pembuka yang lebih lengkap */
      try {
        const e2 = await fetch(base + "/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=" + encodeURIComponent(hit.title) + "&format=json&origin=*", { headers: { Accept: "application/json" } });
        if (e2.ok) {
          const j2 = await e2.json();
          const pg = j2.query && j2.query.pages && Object.values(j2.query.pages)[0];
          if (pg && pg.extract && pg.extract.length > text.length) text = String(pg.extract).trim().slice(0, 1500);
        }
      } catch (e) {}
    }
    return {
      text: text,
      lang: lang,
      url: d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page,
      img: d.thumbnail && d.thumbnail.source,
      title: d.title,
      source: (lang === "id" ? "Wikipedia Indonesia" : "Wikipedia Inggris") + " — " + d.title
    };
  }
  /* Agen Pencari: telusuri SEMUA sumber daring sampai dapat jawaban */
  async function wikiLookup(q) {
    let lastErr = null;
    for (const lang of ["id", "en"]) {
      try {
        const hit = await wikiLangLookup(q, lang);
        if (hit && hit.text) return hit;
      } catch (e) { lastErr = e; }
    }
    if (lastErr) throw lastErr;
    return null;
  }
  /* Endpoint AI OpenAI-compatible milik user (opsional) */
  async function aiAsk(q, cfg) {
    if (!cfg || !cfg.endpoint) return null;
    let url = String(cfg.endpoint).trim();
    if (!/\/chat\/completions\/?$/.test(url)) url = url.replace(/\/+$/, "") + "/chat/completions";
    const r = await fetch(url, {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, cfg.key ? { Authorization: "Bearer " + cfg.key } : {}),
      body: JSON.stringify({
        model: cfg.model || "gpt-4o-mini", temperature: 0.4,
        messages: [
          { role: "system", content: "Kamu Edlyn, AI companion Edlyn DG Course untuk siswa SMA jalur " + (function(){ try { return (window.EDLYN && window.EDLYN.trackName) ? window.EDLYN.trackName() : "IPS"; } catch (e) { return "IPS"; } })() + ", target S1 " + (function(){ try { return (window.EDLYN && window.EDLYN.majorName) ? window.EDLYN.majorName() : "Psikologi"; } catch (e) { return "Psikologi"; } })() + ". Jawab Bahasa Indonesia hangat, runtut, padat (maksimum 250 kata), langsung ke inti, beri satu contoh bila relevan, tanpa markdown berat." },
          { role: "user", content: String(q) }
        ]
      })
    });
    if (!r.ok) throw new Error("ai-endpoint " + r.status);
    const j = await r.json();
    const txt = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!txt) return null;
    return { text: String(txt).trim(), source: "AI daring (" + (cfg.model || "gpt-4o-mini") + ")", url: null, img: null };
  }

  /* Regenerasi: jawab dari internet + simpan ke memori + lampirkan materi terkait */
  async function regen(text, ctx, intent) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return { pending: true };
    const cfg = aiCfg();
    let out = null, lastErr = null;
    if (cfg.endpoint) { try { out = await aiAsk(text, cfg); } catch (e) { lastErr = e; } }
    if (!out) { try { out = await wikiLookup(text); } catch (e) { lastErr = e; } }
    if (!out) return { pending: true, err: lastErr && lastErr.message };
    /* Bahasa: bila hanya Wikipedia Inggris yang tersedia → bungkus dengan pembuka Indonesia
       agar jawaban & suara companion tetap berbahasa Indonesia. */
    if (out.lang === "en") {
      out.text = "Berikut ringkasan otomatis yang berhasil Edlyn temukan (sumber terjemahan ringkas berbahasa Inggris): " + out.text;
    }
    const rel = relatedTo(text);
    const relLine = rel.length ? "\n\n🔗 Materi terkait:\n" + rel.map(r => "• " + r.label).join("\n") : "";
    const srcLine = "\n\n🌐 Sumber: " + out.source + " — ditemukan otomatis oleh Agen Pencari saat daring; disimpan ke memori lokal Edlyn, jadi pertanyaan lanjutan akan langsung saya jawab dari memori ini tanpa mencari ulang.";
    const body = out.text + relLine + srcLine;
    saveLive({ id: "live-" + slug(text), title: "Daring — " + String(text).slice(0, 60), tags: Array.from(new Set(toks(text))).slice(0, 8), body: out.text, source: out.source, url: out.url });
    rememberExchange(text, body, "regenerasi daring");
    return { text: body, speak: speakable(body), img: out.img || null, url: out.url, source: out.source, related: rel };
  }
  /* Antrean offline → diproses otomatis saat kembali online */
  function queuePending(q) {
    const list = loadArr(PEND_KEY);
    if (!list.some(x => x.q === q)) list.push({ q: q, ts: Date.now() });
    saveArr(PEND_KEY, list.slice(-20));
  }
  async function processPending() {
    const list = loadArr(PEND_KEY); if (!list.length) return [];
    const done = [];
    for (const item of list.slice(0, 12)) {
      try { const r = await regen(item.q, {}, "auto"); if (r && r.text) done.push({ q: item.q, result: r }); } catch (e) {}
    }
    if (done.length) saveArr(PEND_KEY, loadArr(PEND_KEY).filter(x => !done.some(d => d.q === x.q)));
    return done;
  }

  /* =========================================================
     NORMALISASI UCAPAN — agar terdengar manusiawi
     Simbol matematika → kata Indonesia, tanda baca → jeda alami,
     buang ID soal & label diagram (tidak perlu diucapkan).
     ========================================================= */
  function normalizeSpeech(text) {
    let t = String(text == null ? "" : text);
    if (!t) return "";
    /*1) buang blok gambar/diagram + tag HTML (label svg tak diucapkan) */
    t = t.replace(/<figure[\s\S]*?<\/figure>/gi, " ")
         .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
         .replace(/<[^>]+>/g, " ");
    /*2) ID soal/buku — tidak bermakna saat dibacakan */
    t = t.replace(/\b(?:GR|G|TS|UT|UN|HD|PS|GB|TO|KB)(?:-[A-Z0-9]+)+/g, " ");
    /*3) simbol & operasi → kata Indonesia */
    t = t
      .replace(/√\s*([0-9]+(?:[.,][0-9]+)?)/g, "akar $1")
      .replace(/√\s*([A-Za-z]\w*)/g, "akar $1")
      .replace(/²/g, " pangkat dua").replace(/³/g, " pangkat tiga")
      .replace(/(\d)\s*×\s*(\d)/g, "$1 kali $2").replace(/×/g, " kali ")
      .replace(/÷/g, " dibagi ")
      .replace(/(\d)\s*\+\s*(\d)/g, "$1 tambah $2")
      .replace(/(\d)\s*=\s*/g, "$1 sama dengan ").replace(/=/g, " sama dengan ")
      .replace(/%/g, " persen ")
      .replace(/±/g, " kurang lebih ")
      .replace(/≈|≅|≃/g, " kira-kira ")
      .replace(/≥/g, " lebih besar atau sama dengan ")
      .replace(/≤/g, " lebih kecil atau sama dengan ")
      .replace(/≠/g, " tidak sama dengan ")
      .replace(/→|⇒|➜/g, " menuju ").replace(/↔/g, " dengan ")
      .replace(/∞/g, " tak hingga ")
      .replace(/π/g, " pi ").replace(/μ/g, " mi ").replace(/α/g, " alfa ")
      .replace(/β/g, " beta ").replace(/σ/g, " sigma ").replace(/θ/g, " teta ")
      .replace(/°/g, " derajat ")
      .replace(/&/g, " dan ").replace(/@/g, " di ");
    /*4) pecahan digit → "a per b" (1/2 → "1 per2") */
    t = t.replace(/(\d+)\s*\/\s*(\d+)/g, "$1 per $2");
    /*5) pemisah ribuan titik (2.500 → "2500") */
    t = t.replace(/(?<=\d)\.(?=\d{3}\b)/g, "");
    /*6) rentang tahun/angka (2019–2025 → "sampai") */
    t = t.replace(/\b(\d{4})\s*[–—-]\s*(\d{4})\b/g, "$1 sampai $2");
    /*6b) deret segitiga (3-4-5) dibaca sebagai urutan, bukan pengurangan */
    t = t.replace(/(?<![\d.])(\d)-(\d)-(\d)(?![\d.])/g, "$1, $2, $3");
    /*7) minus antar angka → "dikurangi" */
    t = t.replace(/(\d)\s*-\s*(?=\d)/g, "$1 dikurangi ");
    /*8) dash panjang → jeda koma; elipsis → jeda kalimat */
    t = t.replace(/[–—]/g, ", ").replace(/\.\.\.|…/g, ". ");
    /*9) kutip & simbol dekoratif tersisa */
    t = t.replace(/["“”'‘’•▸※§|]/g, " ");
    /*10) romawi yang sering disalahucapkan */
    t = t.replace(/\bKelas XII\b/gi, "kelas dua belas")
         .replace(/\bKelas XI\b/gi, "kelas sebelas")
         .replace(/\bKelas X\b/gi, "kelas sepuluh")
         .replace(/\bUUD\s*IV\b/gi, "UD empat")
         .replace(/\bUUD\s*V\b/gi, "UD lima");
    /*11) emoji (setelah simbol penting sudah menjadi kata) */
    t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}]/gu, " ");
    /*12) sisa markdown */
    t = t.replace(/[*#`_>~]/g, " ");
    return t.replace(/\s+/g, " ").trim();
  }

  /* Teks aman + natural untuk dibacakan suara */
  function speakable(text) {
    return normalizeSpeech(text);
  }

  /* ---------- Komposer jawaban per agen ---------- */

  function trikFallback(q) {
    const T = { "peluang": "hitung ruang sampel dulu, lalu kejadian yang diminta", "inflasi": "pastikan kenaikan bersifat umum & berkelanjutan", "korelasi": "ingat: korelasi bukan sebab-akibat" };
    return T[norm(q.topic || "")] || "baca soal dua kali, tandai kata kunci, kerjakan yang termudah lebih dulu";
  }
  function answerQuestion(q) {
    const letter = "ABCDE"[q.ans] || String(q.ans + 1);
    const clean = q.opts[q.ans].replace(/^[A-Ea-e]\.\s*/, "");
    return `📖 ${q.exam} ${q.year} • ${q.subject} — ${q.topic}\n\n${q.q}\n\n🔑 Kunci: ${letter}. ${clean}\n\n🧩 Pembahasan langkah demi langkah:\n${q.exp}\n\n💡 Tips: identifikasi "kata kunci" soal ini (${q.topic}) supaya polanya cepat dikenali di ujian. Mau latihan soal serupa? Klik "Latihan Soal Lemah" di Bank Soal.\n\n⚡ Trik ujian: ${q.trik || trikFallback(q)}`;
  }

  function answerGradeChapter(ctx) {
    const gc = ctx.gradeChapter;
    const text = (gc.chapter.body || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const excerpt = text.slice(0, 340);
    const heads = [...(gc.chapter.body || "").matchAll(/<h3>(.*?)<\/h3>/g)].map(m => m[1].replace(/<[^>]+>/g, ""));
    const list = heads.length ? heads.map((h, i) => `${i + 1}. ${h}`).join("\n") : "• Lihat bab di aplikasi";
    return `📖 ${gc.subject.name} • ${gc.grade === "X" ? "Kelas X" : gc.grade === "XI" ? "Kelas XI" : "Kelas XII"}\nBab: "${gc.chapter.title}" (±${gc.chapter.minutes} menit)\n\n🔎 Isi bab:\n${excerpt}…\n\n📌 Poin struktur:\n${list}\n\n🎯 Kaitan ke ujian:\nMateri ini masuk soal <b>Kelas IPS</b> di Bank Soal dan berguna untuk UNAS serta Pemahaman Akademik. Cara belajar efektif: baca sekali → tutup → tulis ulang 3 poin kunci dari ingatan → kerjakan 5 soal ${gc.subject.name} terkait.\n\nTanya istilah spesifik dari bab ini (mis. "apa itu sex ratio?") untuk penjelasan dari basis pengetahuan lokal.`;
  }

  function answerChapter(ctx) {
    const b = ctx.book, ch = ctx.chapter;
    const text = (ch.body || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const excerpt = text.slice(0, 340);
    const heads = [...(ch.body || "").matchAll(/<h3>(.*?)<\/h3>/g)].map(m => m[1].replace(/<[^>]+>/g, ""));
    const list = heads.length
      ? heads.map((h, i) => `${i + 1}. ${h}`).join("\n")
      : "• " + (b.title);
    return `📚 ${b.title}\nBab: "${ch.title}" (±${ch.minutes} menit)\n\n🔎 Ringkasan bab:\n${excerpt}…\n\n📌 Poin struktur bab:\n${list}\n\n🎯 Kaitan ke ujian:\nBab ini menopang soal ${b.cat} (UNAS & Pemahaman Akademik). Strategi baca: tandai 3 kalimat definisi, pahami 1 contoh, lalu tutup teks dan tulis ulang intinya dari ingatan (retrieval practice).\n\nTanya saya istilah spesifik dari bab ini (mis. "apa itu solidaritas organik?") untuk penjelasan mendalam dari basis pengetahuan lokal.`;
  }

  function answerCoach(text, ctx) {
    const weak = (ctx && ctx.weak) || [];
    const streak = (ctx && ctx.streak) || 0;
    const kb = retrieve(text + " rencana jadwal belajar motivasi", 1)[0];
    let head = "💪 Rencana dari Agen Pelatih:\n\n";
    if (weak.length) {
      head += `Prioritas minggu ini — perbaiki topik lemah:\n` +
        weak.slice(0, 3).map(w => `• ${w.name} (akurasi ${w.acc}%)`).join("\n") + "\n\n";
    }
    if (streak > 0) head += `🔥 Streak kamu ${streak} hari — pertahankan dengan sesi kecil 30 menit hari ini.\n\n`;
    const body = kb ? `📖 Dasar rujukan (${kb.title}):\n${kb.body}` :
      `📖 Buka menu Target ${MAJ()} → Roadmap 16 Minggu untuk peta mingguan lengkap.`;
    return head + body;
  }

  const MAJ = () => (window.EDLYN && window.EDLYN.majorName) ? window.EDLYN.majorName() : "Psikologi";
  function answerCounselor(text) {
    const mjT = s => MAJ() === "Psikologi" ? s : String(s).replace(/Psikologi/g, MAJ());
    const kb = retrieve(text + ` jalur masuk ${MAJ()} kampus`, 1)[0];
    const top = UNIS.slice(0, 5).map((u, i) => `${i + 1}. ${u.name} (${u.city}) — kelas ${u.tier}`).join("\n");
    return mjT(`🎯 Ringkasan jalur S1 ${MAJ()} (Agen Konselor):\n\n1. SNBT/UTBK — penentu utama: subtes literasi & penalaran.\n2. Seleksi Mandiri — ujian kampus + kadang rapor/wawancara.\n3. Prestasi — rapor unggul/OSN.\n4. Afirmasi & khusus — kuota terbatas, cek tahun berjalan.\n\n🏛️ Kampus & kelas kompetitif:\n${top}\n\n${kb ? "📖 Detail:\n" + kb.body : ""}\n\n⚠️ Angka & kelas bersifat estimasi indikatif Edlyn — selalu cek pengumuman resmi kampus.`);
  }

  function answerExaminer(text) {
    const q = norm(text);
    let pool = QS();
    const subj = pool.find(x => toks(x.subject).some(t => q.includes(t)));
    if (subj) pool = pool.filter(x => x.subject === subj.subject);
    const picks = pool.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    const body = picks.map((p, i) =>
      `${i + 1}. (${p.subject} • ${p.topic}) ${p.q}\n` +
      p.opts.map(o => "   " + o).join("\n")
    ).join("\n\n");
    const key = picks.map((p, i) => `${i + 1}. ${"ABCDE"[p.ans]}`).join("  •  ");
    return `✍️ Agen Penguji meracik 3 soal latihan tambahan${subj ? ` topik ${subj.subject}` : " campuran"}:\n\n${body}\n\n🎯 Jawab dulu di chat ini, lalu minta "cek jawaban". Kunci tersembunyi:\n${key}`;
  }

  function answerGreeting() {
    const kb = KB.find(x => x.id === "kb-greet");
    return kb ? kb.body : "Halo! Saya Edlyn.";
  }

  function answerAuto(text) {
    const hits = retrieve(text, 2);
    if (hits.length) {
      const b = hits[0];
      const extra = hits[1] ? `\n\n🔗 Topik terkait: "${hits[1].title}" — tanya saja untuk detailnya.` : "";
      return `📚 ${b.title}\n\n${b.body}${extra}`;
    }
    const fb = KB.find(x => x.id === "kb-fallback");
    return fb ? fb.body : "Topik belum ditemukan. Coba kata kunci lain.";
  }

  /* ---------- Pipeline multi-agent ---------- */
  function ask(text, ctx) {
    ctx = ctx || {};
    const intent = route(text, ctx);
    let agent, payload, technique = null;

    switch (intent) {
      case "greet": {
        agent = AGENTS.librarian;
        const st = ctx.profile && ctx.profile.styleName;
        payload = answerGreeting() + (st ? `\n\n🧭 Gaya belajarmu terdeteksi: <b>${st}</b> — penjelasan akan disesuaikan ke gaya itu.` : "");
        break;
      }
      case "rephrase": {
        const base = ctx.prev || (ctx.question ? answerQuestion(ctx.question) : null);
        technique = nextTechniqueAfter(ctx.prevTechnique, ctx.profile, ctx.topic || (ctx.question && ctx.question.topic) || "");
        agent = AGENTS.tutor;
        payload = base
          ? rephrase(base, technique, ctx)
          : `Baik — saya ganti sudut penjelasan. Sebutkan topik atau ID soalnya (mis. "Freud" atau UT-21-01), nanti saya jelaskan ulang dengan teknik yang berbeda dari sebelumnya.`;
        break;
      }
      case "qid": {
        const q = ctx.question || findQuestion(text);
        agent = AGENTS.tutor;
        technique = ctx.profile ? pickTechnique(ctx.profile) : "langkah";
        payload = q ? answerQuestion(q) : answerAuto(text);
        break;
      }
      case "chapter": agent = AGENTS.librarian;  payload = answerChapter(ctx); break;
      case "gradechapter": agent = AGENTS.librarian; payload = answerGradeChapter(ctx); break;
      case "makeq":   agent = AGENTS.examiner;   payload = answerExaminer(text); break;
      case "campus":  agent = AGENTS.counselor;  payload = answerCounselor(text); break;
      case "coach":   agent = AGENTS.coach;      payload = answerCoach(text, ctx); break;
      case "tutor": {
        const q = findQuestion(text);
        if (q) { agent = AGENTS.tutor; payload = answerQuestion(q); break; }
        const hits = retrieve(text, 1);
        if (hits.length && /pembahasan|jawab|soal/.test(norm(text))) {
          agent = AGENTS.tutor;
          payload = `🔎 Saya tidak menemukan ID soal persis, tapi ini rujukan terdekat dari basis lokal:\n\n📚 ${hits[0].title}\n${hits[0].body}\n\nSebutkan ID soal (mis. UT-21-01) untuk pembahasan butir tersebut.`;
        } else { agent = AGENTS.librarian; payload = answerAuto(text); }
        break;
      }
      case "book":    agent = AGENTS.librarian;  payload = answerAuto(text); break;
      default: {
        const hits = retrieve(text, 1);
        agent = hits.length ? AGENTS.librarian : AGENTS.coach;
        payload = answerAuto(text);
      }
    }

    const sources = retrieve(text, 2).map(x => x.title);
    /* REGENERATIF: bila tak ada pengetahuan lokal sama sekali → perlu regenerasi daring */
    const hasQid = intent === "qid" || !!findQuestion(text) || !!(ctx && ctx.question);
    const localHit = ["greet", "chapter", "gradechapter", "makeq", "campus", "coach", "rephrase"].indexOf(intent) >= 0
      || hasQid || retrieve(text, 1).length > 0;
    return {
      agent,
      intent,
      regen: !localHit,
      technique,
      techniqueName: technique ? TECH[technique].name : null,
      text: payload,
      speak: speakable(payload),
      sources: sources.length ? sources : ["basis pengetahuan lokal Edlyn"]
    };
  }

  /* ===== Agen Pencari — wawasan harian untuk Companion (otomatis saat online) ===== */
  const WAW_KEY = "edlyn_comp_kb_v1";
  const WAW_TOPICS = ["pendidikan", "sains", "teknologi", "kesehatan", "lingkungan", "sejarah", "psikologi", "matematika", "ekonomi", "budaya", "astronomi", "kedokteran"];
  function wawasanStale() {
    try {
      const o = JSON.parse(localStorage.getItem(WAW_KEY) || "null");
      if (!o || !o.ts) return true;
      return Date.now() - o.ts > 24 * 3600 * 1000;
    } catch (e) { return true; }
  }
  async function fetchWawasan() {
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return null;
      const picks = [], used = {};
      for (let i = 0; i < 6 && picks.length < 3; i++) {
        const t = WAW_TOPICS[Math.floor(Math.random() * WAW_TOPICS.length)];
        if (used[t]) continue; used[t] = 1;
        try {
          const s = await fetch("https://id.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(t) + "&srlimit=3&format=json&origin=*", { headers: { Accept: "application/json" } });
          const sj = await s.json();
          const hits = (sj.query && sj.query.search) || [];
          const hit = hits[Math.floor(Math.random() * hits.length)];
          if (!hit) continue;
          const r = await fetch("https://id.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(hit.title), { headers: { Accept: "application/json" } });
          const j = await r.json();
          const extract = String(j.extract || "").replace(/\s+/g, " ").slice(0, 340);
          if (extract.length > 80) picks.push({ t: hit.title, s: extract, url: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || null, topic: t, ts: Date.now() });
        } catch (e) {}
      }
      if (picks.length) {
        const o = { ts: Date.now(), items: picks };
        try { localStorage.setItem(WAW_KEY, JSON.stringify(o)); } catch (e) {}
        return o;
      }
    } catch (e) {}
    return null;
  }
  async function flushWawasan() {
    if (!wawasanStale()) return null;
    return fetchWawasan();
  }
  return {
    ask, search, route, findQuestion, retrieve, AGENTS,
    regen, wikiLookup, rememberExchange, queuePending, processPending, relatedTo, hydrateRegen, aiCfg, normalizeSpeech,
    fetchWawasan, flushWawasan,
    TECHNIQUES, TECH, pickTechnique, nextTechniqueAfter, isConfusion,
    mergeKB, grow, speakable, applyExtras,
    upgrade: (profile) => (window.EdlynGen ? window.EdlynGen.upgradePlan(profile) : []),
    allQs: QS, invalidateQs: () => { _qs = null; },
    kbVersion: () => KB.length
  };
})();
window.EdlynAI.applyExtras();
window.EdlynAI.hydrateRegen();
/* Agen Pencari — perbarui wawasan Companion secepatnya saat koneksi kembali */
window.addEventListener("online", () => { try { window.EdlynAI.flushWawasan(); } catch (e) {} });
