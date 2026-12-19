/* ============================================================
   Edlyn DG Course — DIAGRAM SVG PER BAB (offline, kontekstual)
   Dipakai gen.js (bab e-book/kelas) dan app.js (buku manual).
   viewBox selalu 0 0 440 200 — responsif, pakai variabel CSS.
============================================================ */
window.EdlynDiagrams = (function () {
  const A = "var(--primary,#5b7cfa)", INK = "var(--ink,#242938)", MUT = "var(--muted,#79819a)",
        LINE = "var(--line,#d9deea)", SOFT = "var(--grad-soft,#eef2fb)";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = (x, y, t, fs, fill, anchor, w) =>
    `<text x="${x}" y="${y}" font-size="${fs || 11}" fill="${fill || MUT}" text-anchor="${anchor || "middle"}" font-weight="${w || "500"}" font-family="system-ui,sans-serif">${esc(t)}</text>`;
  const norm = s => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ");

  /* ---------- pembangun dasar ---------- */
  function numberline(min, max, marks) {
    const x0 = 34, x1 = 406, y = 104, span = x1 - x0, n = max - min;
    let s = `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${MUT}" stroke-width="1.6"/><polygon points="${x1},${y} ${x1 - 7},${y - 4} ${x1 - 7},${y + 4}" fill="${MUT}"/>`;
    for (let i = min; i <= max; i++) {
      const x = x0 + (i - min) / n * span, on = marks.includes(i);
      s += `<line x1="${x}" y1="${y - (on ? 7 : 4)}" x2="${x}" y2="${y + (on ? 7 : 4)}" stroke="${on ? A : MUT}" stroke-width="${on ? 2 : 1}"/>`;
      if (i % 2 === 0 || on) s += T(x, y + 22, String(i), 10, on ? A : MUT);
      if (on) s += `<circle cx="${x}" cy="${y}" r="6" fill="${A}"/>` + T(x, y - 16, String(i), 11, A, "middle", "700");
    }
    return s + T(220, 176, "Garis bilangan — posisi & jarak antar nilai", 10, MUT);
  }
  function flow(steps) {
    const n = steps.length, gap = 16, w = Math.min(118, (396 - gap * (n - 1)) / n), h = 56;
    const total = n * w + gap * (n - 1), x0 = (440 - total) / 2, y = 72;
    let s = "";
    steps.forEach((st, i) => {
      const x = x0 + i * (w + gap);
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${SOFT}" stroke="${A}" stroke-opacity=".45"/>`;
      const words = String(st).split(" ");
      if (words.length > 2) {
        const mid = Math.ceil(words.length / 2);
        s += T(x + w / 2, y + h / 2 - 3, words.slice(0, mid).join(" "), 10.5, INK, "middle", "600");
        s += T(x + w / 2, y + h / 2 + 13, words.slice(mid).join(" "), 10.5, INK, "middle", "600");
      } else s += T(x + w / 2, y + h / 2 + 4, st, 11, INK, "middle", "600");
      if (i < n - 1) {
        const ax = x + w + 2, ay = y + h / 2;
        s += `<line x1="${ax}" y1="${ay}" x2="${ax + gap - 5}" y2="${ay}" stroke="${A}" stroke-width="1.8"/><polygon points="${ax + gap - 1},${ay} ${ax + gap - 7},${ay - 3.5} ${ax + gap - 7},${ay + 3.5}" fill="${A}"/>`;
      }
    });
    return s + T(220, 172, "Alur konsep berurutan — pahami urutannya", 10, MUT);
  }
  function curve() {
    let pts = "";
    for (let x = 40; x <= 400; x += 4) {
      const z = (x - 220) / 68, y = 158 - 118 * Math.exp(-0.5 * z * z);
      pts += `${x},${y.toFixed(1)} `;
    }
    return `<polyline points="${pts}" fill="none" stroke="${A}" stroke-width="2.4"/>
      <line x1="220" y1="40" x2="220" y2="158" stroke="${MUT}" stroke-width="1.2" stroke-dasharray="4 4"/>
      <line x1="40" y1="158" x2="404" y2="158" stroke="${MUT}" stroke-width="1.4"/>
      ${T(220, 34, "μ (rata-rata)", 10.5, A, "middle", "700")}
      ${T(220, 176, "Sebaran data — mayoritas berkumpul di sekitar pusat", 10, MUT)}`;
  }
  function bars(labels, values) {
    const n = labels.length, w = 56, gap = 34, total = n * w + (n - 1) * gap, x0 = (440 - total) / 2, base = 156, maxV = Math.max(...values);
    let s = `<line x1="40" y1="${base}" x2="400" y2="${base}" stroke="${MUT}" stroke-width="1.4"/>`;
    labels.forEach((l, i) => {
      const x = x0 + i * (w + gap), h = Math.round((values[i] / maxV) * 104);
      s += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="6" fill="${A}" fill-opacity="${0.55 + 0.15 * (i % 2)}"/>`;
      s += T(x + w / 2, base - h - 7, String(values[i]), 11, A, "middle", "700");
      s += T(x + w / 2, base + 18, l, 10.5, INK);
    });
    return s + T(220, 188, "Perbandingan antar kategori", 10, MUT);
  }
  function pie(pcts, labels) {
    const cx = 120, cy = 100, r = 64, total = pcts.reduce((a, b) => a + b, 0);
    let ang = -Math.PI / 2, s = "";
    pcts.forEach((p, i) => {
      const a2 = ang + (p / total) * Math.PI * 2;
      const x1 = cx + r * Math.cos(ang), y1 = cy + r * Math.sin(ang), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const big = (a2 - ang) > Math.PI ? 1 : 0;
      s += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${big} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${A}" fill-opacity="${0.45 + 0.3 * i}" stroke="var(--card,#fff)" stroke-width="2"/>`;
      ang = a2;
    });
    labels.forEach((l, i) => {
      const y = 66 + i * 30;
      s += `<rect x="230" y="${y - 12}" width="16" height="16" rx="4" fill="${A}" fill-opacity="${0.45 + 0.3 * i}"/>`;
      s += `<text x="254" y="${y + 1}" font-size="11" fill="${INK}" font-family="system-ui,sans-serif">${esc(l)}</text>`;
    });
    return s + T(220, 188, "Bagian dari keseluruhan (100%)", 10, MUT);
  }
  function timeline(items) {
    const n = items.length, y = 100, x0 = 50, x1 = 390, step = (x1 - x0) / (n - 1 || 1);
    let s = `<line x1="${x0 - 14}" y1="${y}" x2="${x1 + 14}" y2="${y}" stroke="${MUT}" stroke-width="1.6"/><polygon points="${x1 + 18},${y} ${x1 + 11},${y - 4} ${x1 + 11},${y + 4}" fill="${MUT}"/>`;
    items.forEach((it, i) => {
      const x = x0 + i * step, up = i % 2 === 0;
      s += `<circle cx="${x}" cy="${y}" r="6.5" fill="${A}"/>`;
      s += `<line x1="${x}" y1="${up ? y - 8 : y + 8}" x2="${x}" y2="${up ? y - 26 : y + 26}" stroke="${A}" stroke-opacity=".55"/>`;
      s += T(x, up ? y - 32 : y + 42, it, 10.5, INK, "middle", "600");
    });
    return s + T(220, 178, "Lini masa — urutan peristiwa", 10, MUT);
  }
  function compare(L, R) {
    const panel = (p, x) => {
      let s = `<rect x="${x}" y="34" width="184" height="130" rx="12" fill="${SOFT}" stroke="${A}" stroke-opacity=".4"/>`;
      s += `<rect x="${x}" y="34" width="184" height="30" rx="12" fill="${A}" fill-opacity=".18"/>`;
      s += T(x + 92, 54, p.title, 12, INK, "middle", "700");
      p.items.forEach((it, i) => { s += T(x + 92, 86 + i * 26, "• " + it, 10.5, INK); });
      return s;
    };
    return panel(L, 30) + panel(R, 226) + T(220, 188, "Bandingkan ciri khas keduanya", 10, MUT);
  }
  function stack(layers) {
    const n = layers.length, h = Math.min(28, 140 / n), y0 = 30 + (140 - h * n) / 2;
    let s = "";
    layers.forEach((l, i) => {
      const y = y0 + i * h;
      s += `<rect x="70" y="${y}" width="300" height="${h - 4}" rx="7" fill="${A}" fill-opacity="${0.28 + 0.12 * i}" stroke="var(--card,#fff)" stroke-width="1.5"/>`;
      s += T(220, y + h / 2, l, 10.5, INK, "middle", "600");
    });
    return s + T(220, 188, "Lapisan dari atas ke bawah", 10, MUT);
  }
  function triangle() {
    const ax = 110, ay = 158, bx = 330, by = 158, cx = 110, cy = 58;
    return `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${A}" fill-opacity=".14" stroke="${A}" stroke-width="2.2"/>
      <rect x="${ax}" y="${ay - 16}" width="16" height="16" fill="none" stroke="${MUT}" stroke-width="1.4"/>
      ${T((ax + bx) / 2, ay + 20, "sisi a", 11, INK, "middle", "600")}
      ${T(cx - 24, (ay + cy) / 2, "sisi b", 11, INK, "middle", "600")}
      ${T((bx + cx) / 2 + 24, (by + cy) / 2 - 6, "sisi c (hipotenusa)", 11, A, "middle", "700")}
      ${T(220, 188, "Segitiga siku-siku — hubungan ketiga sisi", 10, MUT)}`;
  }
  function network(center, spokes) {
    const cx = 220, cy = 98, R = 74, n = spokes.length;
    let s = "";
    spokes.forEach((sp, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang) * 0.78;
      s += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${A}" stroke-opacity=".5" stroke-width="1.6"/>`;
    });
    spokes.forEach((sp, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang) * 0.78;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" fill="${SOFT}" stroke="${A}" stroke-opacity=".55"/>`;
      const words = String(sp).split(" ");
      if (words.length > 1) {
        s += T(x, y - 2, words[0], 9.5, INK, "middle", "600");
        s += T(x, y + 11, words.slice(1).join(" "), 9.5, INK, "middle", "600");
      } else s += T(x, y + 4, sp, 10, INK, "middle", "600");
    });
    s += `<circle cx="${cx}" cy="${cy}" r="36" fill="${A}" fill-opacity=".9"/>`;
    s += T(cx, cy + 4, center, 11, "#fff", "middle", "700");
    return s + T(220, 188, "Peta konsep — satu inti, banyak cabang", 10, MUT);
  }
  function supplyDemand() {
    const x0 = 60, y0 = 160, x1 = 380, y1 = 40;
    return `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${MUT}" stroke-width="1.6"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${MUT}" stroke-width="1.6"/>
      <line x1="${x0 + 24}" y1="${y1 + 14}" x2="${x1 - 30}" y2="${y0 - 18}" stroke="${A}" stroke-width="2.4"/>
      <line x1="${x0 + 24}" y1="${y0 - 18}" x2="${x1 - 30}" y2="${y1 + 14}" stroke="#e8734a" stroke-width="2.4"/>
      <circle cx="220" cy="100" r="5.5" fill="${INK}"/>
      <line x1="220" y1="100" x2="${x0}" y2="100" stroke="${MUT}" stroke-dasharray="4 4"/>
      <line x1="220" y1="100" x2="220" y2="${y0}" stroke="${MUT}" stroke-dasharray="4 4"/>
      ${T(232, 96, "titik keseimbangan", 10, INK, "start", "700")}
      ${T(46, 44, "Harga", 10, MUT, "start")}${T(x1 - 6, y0 + 20, "Jumlah", 10, MUT, "end")}
      ${T(320, 66, "Penawaran ↗", 10, "#e8734a", "start", "600")}
      ${T(96, 66, "Permintaan ↘", 10, A, "start", "600")}
      ${T(220, 188, "Interaksi penawaran & permintaan menentukan harga", 10, MUT)}`;
  }
  function scatter() {
    const pts = [[80, 150], [120, 138], [150, 132], [185, 112], [210, 108], [245, 92], [275, 84], [310, 70], [345, 58], [375, 50]];
    let s = `<line x1="60" y1="164" x2="400" y2="164" stroke="${MUT}" stroke-width="1.4"/><line x1="60" y1="164" x2="60" y2="36" stroke="${MUT}" stroke-width="1.4"/>`;
    s += `<line x1="80" y1="152" x2="384" y2="46" stroke="${A}" stroke-width="2" stroke-dasharray="6 5"/>`;
    pts.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${A}" fill-opacity=".8"/>`; });
    return s + T(230, 188, "Titik data & garis tren — arah hubungan dua variabel", 10, MUT);
  }

  /* ---------- pemilih diagram: judul dulu, lalu key ---------- */
  function dispatch(key, title) {
    const t = norm(title), k = norm(key);
    const has = re => re.test(t + " " + k);
    if (has(/pythagoras|segitiga/)) return triangle();
    if (has(/akar|pangkat|logarit/)) return flow(["Pangkat", "Akar", "Logaritma"]);
    if (has(/persen|perbandingan|rasio/)) return pie([1, 3], ["Terpenuhi", "Belum"]);
    if (has(/integer|bilangan bulat/)) return numberline(-6, 8, [-4, 0, 6]);
    if (has(/permintaan|penawaran|keseimbangan|equilibrium/)) return supplyDemand();
    if (has(/tenses|kejadian berlalu|past tense/)) return flow(["Simple", "Continuous", "Perfect"]);
    if (has(/maslow|aktualisasi/)) return stack(["Aktualisasi", "Harga Diri", "Sosial", "Aman", "Fisiologis"]);
    if (has(/pancasila/)) return flow(["Sila 1", "Sila 2", "Sila 3", "Sila 4", "Sila 5"]);
    if (has(/aliran psikologi|freud|behaviorisme|kognitif/)) return timeline(["Psikoanalisis", "Behaviorisme", "Kognitif", "Humanistik"]);
    if (has(/sig|penginderaan|citra/)) return stack(["Layer atribut", "Layer citra", "Peta dasar"]);
    if (has(/atmosfer/)) return stack(["Troposfer", "Stratosfer", "Mesosfer", "Termosfer"]);
    if (has(/litosfer|bumi|pedosfer|hidrosfer/)) return stack(["Atmosfer", "Litosfer", "Pedosfer", "Inti Bumi"]);
    if (has(/prasejarah|neolitik|megalit/)) return timeline(["Paleolitik", "Neolitik", "Megalitikum"]);
    if (has(/reformasi|orde|proklamasi|kolonial|revolusi|pendudukan/)) return timeline(["Masa Kolonial", "Orde Baru", "Reformasi"]);
    if (has(/kelompok primer|primer.*sekunder/)) return compare({ title: "Primer", items: ["Akrab & personal", "Hubungan panjang", "Kebutuhan emosi"] }, { title: "Sekunder", items: ["Formal & situasional", "Hubungan singkat", "Tujuan khusus"] });
    if (has(/asimilasi|akulturasi/)) return compare({ title: "Asimilasi", items: ["Ciri lama menyatu", "Identitas berganti", "Proses menyeluruh"] }, { title: "Akulturasi", items: ["Ciri lama bertahan", "Budaya baru masuk", "Proses sebagian"] });
    if (has(/ham|demokrasi/)) return network("Demokrasi", ["Musyawarah", "Pemilihan", "Hak Warga"]);
    if (has(/kepribadian|terapi|abnormal/)) return network("Psikis", ["Kognisi", "Emosi", "Perilaku"]);
    if (has(/motivasi|kebutuhan/)) return stack(["Aktualisasi", "Harga Diri", "Sosial", "Aman", "Fisiologis"]);
    if (has(/perkembangan|piaget/)) return timeline(["Sensorimotor", "Praoperasional", "Operasional", "Formal"]);
    if (has(/korelasi|sebab.*akibat/)) return scatter();
    if (has(/distribusi|frekuensi|sebaran|mean|median|modus|deskriptif/)) return curve();
    if (has(/peluang|kombinasi/)) return pie([1, 1], ["Kasus diinginkan", "Kasus lainnya"]);
    if (has(/inflasi|daya beli/)) return bars(["Harga naik", "Daya beli"], [85, 45]);
    if (has(/produksi|distribusi|konsumsi|penggarapan/)) return flow(["Produksi", "Distribusi", "Konsumsi"]);
    if (has(/ejaan|kapitalisasi|tanda baca/)) return compare({ title: "Kapitalisasi", items: ["Awal kata", "Nama diri", "Singkatan"] }, { title: "Tanda baca", items: ["Titik & koma", "Petik", "Koma titik"] });
    if (has(/efektif|subjek.*predikat|kalimat/)) return flow(["Subjek", "Predikat", "Objek", "Keterangan"]);
    if (has(/argumentasi|esai|editorial|tesis/)) return flow(["Tesis", "Argumen", "Bukti", "Simpulan"]);
    if (has(/passive|aktif.*pasif/)) return compare({ title: "Active", items: ["Subjek melakukan", "Objek menerima"] }, { title: "Passive", items: ["Objek dikenai", "Pelaku (by…)"] });
    if (has(/lembaga|legislatif|judikatif|peradilan/)) return flow(["Legislatif", "Eksekutif", "Yudikatif"]);
    if (has(/uud|pembukaan|amendemen|alinea/)) return stack(["Alinea IV", "Alinea III", "Alinea II", "Alinea I"]);
    /* — berdasarkan key — */
    const KEY = {
      "bilangan": () => numberline(-6, 8, [-3, 0, 5]), "aljabar": () => flow(["Variabel", "Persamaan", "Penyelesaian"]),
      "fungsi": () => flow(["Domain", "Aturan", "Rentang"]), "barisan": () => bars(["u₁", "u₂", "u₃", "u₄"], [2, 4, 6, 8]),
      "limit": () => curve(), "turunan": () => flow(["Grafik", "Kemiringan", "Turunan"]), "integral": () => flow(["Fluks", "Jumlah", "Integral"]),
      "ekonomi-matematika": () => bars(["Biaya", "Pendapatan"], [60, 88]),
      "sistem": () => flow(["Masukan", "Proses", "Keluaran"]), "kebutuhan": () => stack(["Primer", "Sekunder", "Tersier"]),
      "uang": () => flow(["Alat Tukar", "Satuan Nilai", "Penyimpan Nilai"]), "perbankan": () => flow(["Simpan", "Pinjam", "Bunga"]),
      "moneter": () => flow(["Suku Bunga", "Inflasi", "Pertumbuhan"]), "fiskal": () => flow(["Pajak", "Belanja", "APBN"]),
      "pajak": () => flow(["Wajib Pajak", "Negara", "APBN"]), "pembangunan": () => bars(["Ekonomi", "Sosial", "IPM"], [72, 66, 74]),
      "globalisasi": () => network("Global", ["Ekonomi", "Budaya", "Teknologi"]), "literasi": () => flow(["Baca", "Pahami", "Kritis"]),
      "penelitian": () => flow(["Masalah", "Data", "Kesimpulan"]),
      "konsep": () => stack(["Manusia", "Lingkungan", "Interaksi"]), "penduduk": () => bars(["Laki-laki", "Perempuan"], [51, 49]),
      "iklim": () => bars(["Curah Hujan", "Suhu"], [76, 60]), "keruangan": () => network("Spasial", ["Sebaran", "Akses", "Fungsi"]),
      "bencana": () => flow(["Mitigasi", "Prakiraan", "Respons"]),
      "kerajaan": () => timeline(["Mataram", "Majapahit", "Mataram Islam"]), "pergerakan": () => timeline(["Budi Utomo", "Sarekat Islam", "BPUPKI"]),
      "proklamasi": () => timeline(["1908", "1928", "1945"]), "revolusi": () => flow(["Proklamasi", "Agresi", "Revolusi"]),
      "teks-deskripsi": () => flow(["Orientasi", "Komplikasi", "Reorientasi"]), "teks-argumentasi": () => flow(["Tesis", "Argumen", "Bukti"]),
      "efektif-umum": () => flow(["Kalimat", "Paragraf", "Ejaan"]), "resensi": () => flow(["Orientasi", "Kerangka", "Evaluasi"]),
      "karya-ilmiah": () => flow(["Abstrak", "Metode", "Hasil"]), "sastra": () => network("Sastra", ["Tema", "Amanat", "Alur"]),
      "drama": () => flow(["Dialog", "Konflik", "Resolusi"]), "passive": () => compare({ title: "Active", items: ["S + V + O"] }, { title: "Passive", items: ["O + be + V3"] }),
      "reported": () => flow(["Direct", "Reported", "Shift tense"]), "relative": () => flow(["Who", "Which", "That"]),
      "modals": () => bars(["Can", "Must", "Should"], [70, 86, 62]), "conjunction": () => flow(["And", "But", "Because"]),
      "vocabulary": () => network("Kosakata", ["Sinonim", "Kolokasi", "Konteks"]), "expression": () => flow(["Sapaan", "Undangan", "Tanggapan"]),
      "text": () => flow(["Identifikasi", "Orientasi", "Rekomendasi"]), "grammar": () => flow(["Struktur", "Pemakaian", "Bentuk"]),
      "uud": () => stack(["Alinea IV", "Alinea III", "Alinea II", "Alinea I"]), "lembaga": () => flow(["Legislatif", "Eksekutif", "Yudikatif"]),
      "demokrasi": () => flow(["Musyawarah", "Pemilihan", "Pertanggungjawaban"]), "ham": () => network("HAM", ["Individu", "Masyarakat", "Negara"]),
      "bhinneka": () => network("Bhinneka", ["Suku", "Agama", "Bahasa"]), "otonomi": () => flow(["Daerah", "Pusat", "Dana"]),
      "judikatif": () => flow(["Pengadilan", "Mahkamah", "Kasasi"]), "wawasan": () => stack(["Nusantara", "Maritim", "Geostrategis"]),
      "perkembangan": () => timeline(["Bayi", "Anak", "Remaja", "Dewasa"]), "kepribadian": () => network("Kepribadian", ["Kognisi", "Emosi", "Perilaku"]),
      "abnormal": () => flow(["Gejala", "Diagnosa", "Terapi"]), "terapi": () => flow(["Asesmen", "Terapi", "Evaluasi"]),
      "metode": () => flow(["Observasi", "Eksperimen", "Survei"]), "sebaran": () => bars(["Min", "Median", "Modus"], [60, 74, 88]),
      "hipotesis": () => flow(["Hipotesis", "Data", "Keputusan"]), "uji": () => flow(["Statistik", "Tabel", "Keputusan"]),
      "reliabilitas": () => compare({ title: "Valid", items: ["Mengukur sesuai tujuan"] }, { title: "Reliabel", items: ["Konsisten diulang"] }),
      "validitas": () => compare({ title: "Konstruk", items: ["Menguji teori"] }, { title: "Konten", items: ["Mewakili materi"] }),
      "metodologi": () => flow(["Masalah", "Data", "Kesimpulan"]), "psikometri": () => network("Psikometri", ["Skala", "Tes", "Norma"]),
      "sosiologi": () => network("Fakta Sosial", ["Struktur", "Proses", "Perubahan"])
    };
    if (KEY[k]) return KEY[k]();
    /* fallback: pakai kata judul — tetap kontekstual */
    const words = norm(title).split(" ").filter(w => w.length > 3).slice(0, 3);
    return network(words[0] ? words[0].slice(0, 10) : "Inti", words.length > 1 ? words : ["Konsep", "Contoh", "Penerapan"]);
  }
  function svgFor(key, title) {
    return `<svg viewBox="0 0 440 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram: ${esc(title || key)}" style="width:100%;height:auto;display:block">${dispatch(key, title)}</svg>`;
  }
  return { svgFor };
})();
