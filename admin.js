/* ============================================================
   EDLYN — ENTERPRISE SYSTEM MANAGEMENT (panel pengembang)
   ERP · CRM · HRD & Payroll · Accounting · CMS · Multi-Agen AI
   Laporan pengguna, perguruan tinggi, dan pajak Indonesia.
   Data lokal (localStorage) — siap disambungkan ke backend.
   ============================================================ */
"use strict";
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const K = {
  pin: "edlyn_admin_pin", users: "edlyn_admin_users", pt: "edlyn_admin_pt",
  tasks: "edlyn_admin_tasks", hrd: "edlyn_admin_hrd", journal: "edlyn_admin_journal",
  po: "edlyn_admin_po", inv: "edlyn_admin_inv", sess: "edlyn_admin_sess",
  lic: "edlyn_admin_lic", pricing: "edlyn_admin_pricing", audit: "edlyn_admin_audit"
};
const DEF_PIN = "edlyn2026";
const fmtIDR = n => "Rp" + Math.round(+n || 0).toLocaleString("id-ID");
const fmtN = n => (+n || 0).toLocaleString("id-ID");
const dayStr = (d) => (d || new Date()).toISOString().slice(0, 10);
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast-a"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function csvDownload(name, rows) {
  const body = rows.map(r => r.map(c => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
function printHTML(title, inner) {
  const pa = $("#printArea");
  pa.innerHTML = `<h1>${title}</h1><div>Dicetak dari Edlyn Enterprise System Management · ${new Date().toLocaleString("id-ID")}</div>${inner}`;
  window.print();
}
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ================= SEED DATA ================= */
const SEED = {
  users: [
    { id: "U-1001", nama: "Alya Putri", jalur: "IPA", kelas: "XII", pt: "Universitas Airlangga", kota: "Surabaya", aktif: 0, mood: 1.8, sumber: "Organik", daftar: "2026-08-12" },
    { id: "U-1002", nama: "Bagas Wicaksono", jalur: "IPS", kelas: "XI", pt: "Universitas Brawijaya", kota: "Malang", aktif: 1, mood: 0.9, sumber: "Sekolah", daftar: "2026-09-03" },
    { id: "U-1003", nama: "Citra Ayu Lestari", jalur: "IPA", kelas: "XII", pt: "Institut Teknologi Bandung", kota: "Bandung", aktif: 0, mood: 2.4, sumber: "Referal", daftar: "2026-07-21" },
    { id: "U-1004", nama: "Dimas Prasetyo", jalur: "IPA", kelas: "XI", pt: "Universitas Gadjah Mada", kota: "Yogyakarta", aktif: 3, mood: -0.4, sumber: "Organik", daftar: "2026-10-15" },
    { id: "U-1005", nama: "Ekasari Rahayu", jalur: "IPS", kelas: "XII", pt: "Universitas Diponegoro", kota: "Semarang", aktif: 0, mood: 1.2, sumber: "Iklan", daftar: "2026-06-30" },
    { id: "U-1006", nama: "Fajar Nugroho", jalur: "IPS", kelas: "X", pt: "Universitas Sebelas Maret", kota: "Surakarta", aktif: 2, mood: 0.2, sumber: "Sekolah", daftar: "2026-11-02" },
    { id: "U-1007", nama: "Gita Permata", jalur: "IPA", kelas: "XII", pt: "Institut Teknologi Sepuluh Nopember", kota: "Surabaya", aktif: 0, mood: 2.0, sumber: "Referal", daftar: "2026-05-18" },
    { id: "U-1008", nama: "Hendra Kusuma", jalur: "IPA", kelas: "XI", pt: "Universitas Padjadjaran", kota: "Sumedang", aktif: 5, mood: -1.1, sumber: "Organik", daftar: "2026-09-27" },
    { id: "U-1009", nama: "Indah Sari Wulandari", jalur: "IPS", kelas: "XII", pt: "Universitas Hasanuddin", kota: "Makassar", aktif: 1, mood: 1.5, sumber: "Organik", daftar: "2026-04-09" },
    { id: "U-1010", nama: "Joko Santoso", jalur: "IPA", kelas: "X", pt: "Institut Pertanian Bogor", kota: "Bogor", aktif: 4, mood: 0.6, sumber: "Iklan", daftar: "2026-11-19" }
  ],
  pt: [
    { id: "P-01", nama: "Alya Putri", pt: "Universitas Airlangga", prodi: "Kedokteran", tahun: 2026, jalur: "SNBP" },
    { id: "P-02", nama: "Citra Ayu Lestari", pt: "Institut Teknologi Bandung", prodi: "Teknik Elektro", tahun: 2026, jalur: "SNBT" },
    { id: "P-03", nama: "Gita Permata", pt: "Institut Teknologi Sepuluh Nopember", prodi: "Teknik Mesin", tahun: 2026, jalur: "SNBT" },
    { id: "P-04", nama: "Bagas Wicaksono", pt: "Universitas Brawijaya", prodi: "Manajemen", tahun: 2026, jalur: "Mandiri" },
    { id: "P-05", nama: "Ekasari Rahayu", pt: "Universitas Diponegoro", prodi: "Psikologi", tahun: 2025, jalur: "SNBP" },
    { id: "P-06", nama: "Indah Sari Wulandari", pt: "Universitas Hasanuddin", prodi: "Ilmu Komunikasi", tahun: 2025, jalur: "SNBT" },
    { id: "P-07", nama: "Dimas Prasetyo", pt: "Universitas Gadjah Mada", prodi: "Teknik Sipil", tahun: 2026, jalur: "SNBT" },
    { id: "P-08", nama: "Hendra Kusuma", pt: "Universitas Padjadjaran", prodi: "Ilmu Kelautan", tahun: 2025, jalur: "Mandiri" }
  ],
  tasks: [
    { id: "T-01", jenis: "Tambah soal", objek: "Fisika Kelas XII — Gelombang", status: "selesai", dibuat: "2026-12-18", catatan: "30 soal + trik" },
    { id: "T-02", jenis: "Perbarui materi", objek: "Kimia — Stoikiometri", status: "berjalan", dibuat: "2026-12-19", catatan: "selaraskan Kurikulum Merdeka" },
    { id: "T-03", jenis: "Buat bab e-book", objek: "IPAS Kelas VII — Ekosistem", status: "antre", dibuat: "2026-12-20", catatan: "700–900 kata + gambar" }
  ],
  hrd: [
    { id: "K-01", nama: "Rahmat Hidayat", jabatan: "Direktur", pokok: 18000000, tunj: 4500000, hadir: 22 },
    { id: "K-02", nama: "Sinta Dewi", jabatan: "Manajer Kurikulum", pokok: 12000000, tunj: 2500000, hadir: 22 },
    { id: "K-03", nama: "Yusuf Ardian", jabatan: "Full-stack Developer", pokok: 10500000, tunj: 2000000, hadir: 21 },
    { id: "K-04", nama: "Mega Puspita", jabatan: "Konten Kreator Soal", pokok: 7500000, tunj: 1500000, hadir: 22 },
    { id: "K-05", nama: "Andi Saputra", jabatan: "Admin & Support", pokok: 6000000, tunj: 1250000, hadir: 20 },
    { id: "K-06", nama: "Laras Anindita", jabatan: "Customer Success", pokok: 6500000, tunj: 1250000, hadir: 22 }
  ],
  journal: [
    { id: "J-001", tgl: "2026-12-01", akun: "1102", ket: "Modal awal pemilik", d: 250000000, k: 0 },
    { id: "J-002", tgl: "2026-12-01", akun: "1101", ket: "Setoran modal ke kas", d: 50000000, k: 0 },
    { id: "J-003", tgl: "2026-12-01", akun: "3101", ket: "Modal pemilik (ekuitas)", d: 0, k: 250000000 },
    { id: "J-003b", tgl: "2026-12-01", akun: "3101", ket: "Setoran modal kedua", d: 0, k: 50000000 },
    { id: "J-004", tgl: "2026-12-03", akun: "5102", ket: "Sewa kantor Desember", d: 15000000, k: 0 },
    { id: "J-005", tgl: "2026-12-03", akun: "1102", ket: "Bayar sewa via bank", d: 0, k: 15000000 },
    { id: "J-006",tgl: "2026-12-05", akun: "1101", ket: "Terima kas kursus Desember", d: 80000000, k: 0 },
    { id: "J-007", tgl: "2026-12-05", akun: "4101", ket: "Pendapatan jasa kursus", d: 0, k: 80000000 },
    { id: "J-008", tgl: "2026-12-10", akun: "5101", ket: "Gaji karyawan Desember", d: 60000000, k: 0 },
    { id: "J-009", tgl: "2026-12-10", akun: "1102", ket: "Transfer gaji", d: 0, k: 60000000 },
    { id: "J-010", tgl: "2026-12-15", akun: "1101", ket: "Penjualan tryout premium", d: 35000000, k: 0 },
    { id: "J-011", tgl: "2026-12-15", akun: "4102", ket: "Pendapatan tryout premium", d: 0, k: 35000000 },
    { id: "J-012", tgl: "2026-12-18", akun: "5103", ket: "Listrik & internet", d: 8500000, k: 0 },
    { id: "J-013", tgl: "2026-12-18", akun: "1102", ket: "Bayar tagihan", d: 0, k: 8500000 }
  ],
  po: [
    { id: "PO-2612-01", vendor: "PT Sinar Edukasi", item: "Lisensi konten ujian1 tahun", qty: 1, harga: 42000000, status: "menunggu" },
    { id: "PO-2612-02", vendor: "CloudNusantara", item: "Server CDN kuarteran", qty: 1, harga: 18500000, status: "disetujui" },
    { id: "PO-2612-03", vendor: "Grafis Kita Studio", item: "Ilustrasi bab baru (60 gambar)", qty: 60, harga: 150000, status: "menunggu" },
    { id: "PO-2611-04", vendor: "face-api.js Community", item: "Bobot model wajah (donasi)", qty: 1, harga: 0, status: "dibayar" }
  ],
  inv: [
    { id: "INV-01", nama: "Lisensi soal premium", stok: 120, satuan: "kode", min: 30 },
    { id: "INV-02", nama: "Voucher tryout", stok: 46, satuan: "pcs", min: 50 },
    { id: "INV-03", nama: "Merchandise stiker", stok: 310, satuan: "pcs", min: 100 },
    { id: "INV-04", nama: "Kuota API AI agen", stok: 78, satuan: "%", min: 20 },
    { id: "INV-05", nama: "Slot webinar guru", stok: 8, satuan: "slot", min: 5 }
  ],
  activity: [12, 18, 15, 22, 20, 26, 24],
  /* ---- Lisensi3 level (patokan pasar edtech ID: ELearn99–249rb, RPLSmart150–700rb,
     Dibimbing99–449rb, Afisena149rb–2,999jt, Tenka B2B1,25–3,75jt/bln, SAE Rp3.500/siswa) ---- */
  pricing: { basic: 0, pro: 59000, proTahun: 590000, ent: 750000, entTahun: 7500000, users: 1240, conv: 6, entRate: 1 },
  lic: [
    { id: "EDLYN-BSC-7K2M-9QX4", tier: "basic", pemilik: "Alya Rahmadani", terbit: "2026-11-02", berlaku: "2027-11-02", status: "aktif" },
    { id: "EDLYN-PRO-3F8A-J2N7", tier: "pro", pemilik: "Budi Santoso", terbit: "2026-11-15", berlaku: "2026-12-15", status: "aktif" },
    { id: "EDLYN-PRO-9WQZ-4LM2", tier: "pro", pemilik: "Citra Lestari", terbit: "2026-12-01", berlaku: "2027-01-01", status: "trial" },
    { id: "EDLYN-ENT-K5R8-TX3B", tier: "enterprise", pemilik: "Bimbel Cerdas Surabaya", terbit: "2026-10-20", berlaku: "2027-10-20", status: "aktif" },
    { id: "EDLYN-ENT-P2V6-HN9C", tier: "enterprise", pemilik: "SMA Harapan Jakarta", terbit: "2026-09-01", berlaku: "2026-12-01", status: "kedaluwarsa" },
    { id: "EDLYN-PRO-M8D3-RY5K", tier: "pro", pemilik: "Dimas Prakoso", terbit: "2026-11-28", berlaku: "2026-12-28", status: "aktif" },
    { id: "EDLYN-BSC-X4N7-WQ1Z", tier: "basic", pemilik: "Siti Marlina", terbit: "2026-12-10", berlaku: "2027-12-10", status: "trial" },
    { id: "EDLYN-PRO-J6C9-BF2V", tier: "pro", pemilik: "Kursus Nusa Mulia", terbit: "2026-08-15", berlaku: "2026-11-15", status: "cabut" }
  ],
  services: [
    { ico: "🌐", n: "Web Console & Aplikasi Siswa", up: "99,9%", lat: "42 ms", p: 99 },
    { ico: "🧠", n: "AI Multi-Agent (offline engine)", up: "100%", lat: "18 ms", p: 100 },
    { ico: "🔊", n: "Voice Synthesis (modulasi emosi)", up: "99,7%", lat: "120 ms", p: 97 },
    { ico: "📚", n: "Knowledge Regen (Wikipedia online)", up: "98,9%", lat: "640 ms", p: 93, wa: true },
    { ico: "📷", n: "Face API (CDN weights)", up: "97,2%", lat: "1,2 s", p: 88, wa: true },
    { ico: "💾", n: "Cadangan Otomatis (harian)", up: "100%", lat: "03:00 WIB", p: 100 }
  ],
  audit: [
    { t: "19 Des202603:20", i: "🔐", a: "sistem", k: "Konsol dibuka (PIN)" },
    { t: "18 Des2026 21:04", i: "🎫", a: "lisensi", k: "Kunci EDLYN-PRO-M8D3-RY5K dibuat untuk Dimas Prakoso" },
    { t: "18 Des2026 14:37", i: "🤖", a: "agen", k: "Tugas penambahan soal IPAS Kelas VII dijalankan" },
    { t: "17 Des2026 09:12", i: "💰", a: "harga", k: "Harga Pro diubah menjadi Rp59.000/bln (uji animo tahap1)" }
  ]
};
const COA = [
  { c: "1101", n: "Kas", t: "aset" }, { c: "1102", n: "Bank", t: "aset" },
  { c: "1103", n: "Piutang Usaha", t: "aset" }, { c: "1104", n: "Persediaan", t: "aset" }, { c: "1105", n: "Perlengkapan", t: "aset" },
  { c: "2101", n: "Utang Usaha", t: "labilitas" }, { c: "2102", n: "Utang Gaji", t: "labilitas" }, { c: "2103", n: "Utang Pajak", t: "labilitas" },
  { c: "3101", n: "Modal Pemilik", t: "ekuitas" }, { c: "3102", n: "Laba Ditahan", t: "ekuitas" },
  { c: "4101", n: "Pendapatan Jasa Kursus", t: "pendapatan" }, { c: "4102", n: "Pendapatan Tryout Premium", t: "pendapatan" },
  { c: "5101", n: "Beban Gaji", t: "beban" }, { c: "5102", n: "Beban Sewa", t: "beban" },
  { c: "5103", n: "Beban Listrik & Internet", t: "beban" }, { c: "5104", n: "Beban Materi & Lisensi", t: "beban" }, { c: "5105", n: "Beban Pajak", t: "beban" }
];
const store = (key, seed) => { const v = LS.get(key, null); if (v) return v; LS.set(key, seed); return seed; };
const getUsers = () => store(K.users, SEED.users);
const getPT = () => store(K.pt, SEED.pt);
const getTasks = () => store(K.tasks, SEED.tasks);
const getHRD = () => store(K.hrd, SEED.hrd);
const getJour = () => store(K.journal, SEED.journal);
const getPO = () => store(K.po, SEED.po);
const getInv = () => store(K.inv, SEED.inv);
const getLic = () => store(K.lic, SEED.lic);
const getPricing = () => store(K.pricing, SEED.pricing);
const getAudit = () => store(K.audit, SEED.audit);
function logAudit(i, k) {
  const a = getAudit();
  a.unshift({ t: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }), i, a: "admin", k });
  LS.set(K.audit, a.slice(0, 60));
}
function genKey(tier) {
  const rand = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  const pfx = tier === "enterprise" ? "ENT" : tier === "pro" ? "PRO" : "BSC";
  return `EDLYN-${pfx}-${rand()}-${rand()}`;
}
function updateLicChip() {
  const el = $("#licCount"); if (!el) return;
  const n = getLic().filter(l => l.status === "aktif" || l.status === "trial").length;
  el.textContent = n + " aktif";
}

/* ================= PAJAK INDONESIA ================= */
const PTKP = { "TK/0": 54000000, "K/0": 63500000, "K/1": 68000000, "K/2": 72500000, "K/3": 77000000 };
function pph21Tahunan(gajiTahun, status) {
  const ptkp = PTKP[status] || PTKP["TK/0"];
  let pkp = Math.max(0, Math.floor((gajiTahun - ptkp) / 1000) * 1000);
  const layers = [[50000000, 0.05, "s.d. Rp50 jt"], [250000000, 0.15, "Rp50–250 jt"], [500000000, 0.25, "Rp250–500 jt"], [5000000000, 0.30, "Rp500 M–5 M"], [Infinity, 0.35, "> Rp5 M"]];
  let sisa = pkp, prev = 0, tax = 0; const rows = [];
  for (const [cap, rate, label] of layers) {
    const slice = Math.max(0, Math.min(sisa, cap - prev));
    if (slice > 0) { rows.push({ label, slice, rate, tax: slice * rate }); tax += slice * rate; sisa -= slice; }
    prev = cap; if (sisa <= 0) break;
  }
  return { ptkp, pkp, tax: Math.round(tax), rows };
}
const PPN_RATE = 0.11; /* UU HPP —11% umum;12% khusus barang mewah */

/* ================= GATE ================= */
function initGate() {
  const pin = LS.get(K.pin, DEF_PIN);
  if (LS.get(K.sess, false)) { showApp(); return; }
  $("#pinBtn").addEventListener("click", tryPin);
  $("#pinInput").addEventListener("keydown", e => { if (e.key === "Enter") tryPin(); });
  function tryPin() {
    if ($("#pinInput").value === pin) { LS.set(K.sess, true); showApp(); }
    else { $("#pinErr").hidden = false; }
  }
}
function showApp() {
  $("#gate").hidden = true; $("#app").hidden = false;
  logAudit("🔐", "Konsol enterprise dibuka");
  tickClock(); setInterval(tickClock, 1000);
  wireShell(); goMod("overview"); updateLicChip();
}
function tickClock() { const d = new Date(); $("#clock").textContent = d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("id-ID"); }
function wireShell() {
  $("#sideNav").addEventListener("click", e => { const a = e.target.closest("a[data-mod]"); if (a) goMod(a.dataset.mod); });
  $("#menuBtn").addEventListener("click", () => $(".side").classList.toggle("open"));
}
const MOD_TITLES = {
  overview: "Ringkasan Eksekutif", license: "Lisensi & Langganan", crm: "CRM — Pengguna", pt: "Laporan Perguruan Tinggi",
  cms: "CMS — Materi & Soal", agents: "Multi-Agen AI", erp: "ERP — Operasi & Proyek",
  hrd: "HRD & Payroll", acc: "Accounting", tax: "Pajak Indonesia",
  reports: "Pusat Laporan Enterprise", system: "Enterprise System Management", settings: "Pengaturan"
};
function goMod(mod) {
  $$("#sideNav a").forEach(a => a.classList.toggle("on", a.dataset.mod === mod));
  $("#modTitle").textContent = MOD_TITLES[mod] || mod;
  $(".side").classList.remove("open");
  RENDER[mod]();
  window.scrollTo({ top: 0 });
}
const RENDER = {};

/* ================= RINGKASAN (COMMAND CENTER) ================= */
RENDER.overview = function () {
  const users = getUsers(), pt = getPT(), tasks = getTasks(), lic = getLic(), P = getPricing();
  const aktif = users.filter(u => u.aktif <= 1).length;
  const ipa = users.filter(u => u.jalur === "IPA").length;
  const moodAvg = users.reduce((a, u) => a + u.mood, 0) / (users.length || 1);
  const tuntas = tasks.filter(t => t.status === "selesai").length;
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const act = SEED.activity, maxA = Math.max(...act);
  const proUsers = Math.round(P.users * P.conv / 100);
  const lembaga = Math.max(0, Math.round(P.users * P.entRate / 100));
  const mrr = proUsers * P.pro + lembaga * P.ent;
  const licAktif = lic.filter(l => l.status === "aktif").length;
  const licTrial = lic.filter(l => l.status === "trial").length;
  const sehat = SEED.services.filter(s => !s.wa).length;
  const fn = [
    ["Pengguna terdaftar", P.users, P.users, ""],
    ["Trial Pro aktif", Math.round(P.users * 0.25), P.users, "y"],
    ["Berlangganan Pro", proUsers, P.users, "g"],
    ["Lisensi Enterprise", lembaga, P.users, "g"]
  ];
  $("#content").innerHTML = `
  <div class="sec-cap">Metrik Utama</div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Pengguna Terdaftar</div><div class="k-value">${fmtN(users.length)}</div><div class="k-delta">▲ ${aktif} aktif ≤1 hari</div></div>
    <div class="kpi green"><div class="k-label">Masuk Perguruan Tinggi</div><div class="k-value">${fmtN(pt.length)}</div><div class="k-delta">terekam sebagai tolok ukur</div></div>
    <div class="kpi amber"><div class="k-label">Rata-rata Mood Pengguna</div><div class="k-value">${moodAvg >= 0 ? "+" : ""}${moodAvg.toFixed(1)}</div><div class="k-delta">skala −4 … +4</div></div>
    <div class="kpi"><div class="k-label">Tugas Multi-Agen AI</div><div class="k-value">${tuntas}/${tasks.length}</div><div class="k-delta">tuntas · ${ipa} IPA / ${users.length - ipa} IPS</div></div>
  </div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi green"><div class="k-label">Lisensi Aktif</div><div class="k-value">${licAktif}</div><div class="k-delta">${licTrial} trial · ${lic.length} total kunci</div></div>
    <div class="kpi amber"><div class="k-label">Estimasi MRR</div><div class="k-value" style="font-size:20px">${fmtIDR(mrr)}</div><div class="k-delta">proyeksi Pricing Lab</div></div>
    <div class="kpi green"><div class="k-label">Layanan Sehat</div><div class="k-value">${sehat}/${SEED.services.length}</div><div class="k-delta">2 dalam pemantauan</div></div>
    <div class="kpi"><div class="k-label">Uptime30 Hari</div><div class="k-value">99,7%</div><div class="k-delta">lokal · siap backend</div></div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <h3>📈 Aktivitas Pengguna — 7 Hari Terakhir</h3>
      <div class="sub">Pengguna yang membuka aplikasi per hari</div>
      ${act.map((v, i) => `<div class="bar-row"><span class="bl">${days[i]}</span><span class="bt"><span class="bf" style="width:${(v / maxA) * 100}%"></span></span><span class="bv">${v}</span></div>`).join("")}
    </div>
    <div class="card">
      <h3>🧭 Sebaran Jalur Belajar</h3>
      <div class="sub">Segmentasi pengguna aktif aplikasi</div>
      <div class="bar-row"><span class="bl">Jalur IPA</span><span class="bt"><span class="bf" style="width:${(ipa / users.length) * 100}%"></span></span><span class="bv">${ipa}</span></div>
      <div class="bar-row"><span class="bl">Jalur IPS</span><span class="bt"><span class="bf" style="width:${((users.length - ipa) / users.length) * 100}%;background:linear-gradient(90deg,#22c55e,#84cc16)"></span></span><span class="bv">${users.length - ipa}</span></div>
      <div class="hint">Pilihan pengguna (jalur, kelas, kampus tujuan) tercatat di modul CRM &amp; Laporan Perguruan Tinggi — dipakai sebagai tolok ukur perbaikan aplikasi.</div>
    </div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <h3>🎫 Funnel Konversi Lisensi (Animo)</h3>
      <div class="sub">Dari pengguna gratis menuju berbayar — dasar keputusan harga</div>
      <div class="funnel">
        ${fn.map(([l, v, base, c]) => `<div class="fn-row"><span class="fn-lab">${l}</span><span class="fn-bar ${c}"><i style="width:${Math.max(4, (v / base) * 100)}%">${fmtN(v)}</i></span><span class="fn-val">${((v / base) * 100).toFixed(1)}%</span></div>`).join("")}
      </div>
      <div class="hint">Harga aktif: <b>Basic ${fmtIDR(P.basic)}</b> · <b>Pro ${fmtIDR(P.pro)}/bln</b> · <b>Enterprise ${fmtIDR(P.ent)}/bln</b> — ubah di modul 🎫 Lisensi &amp; Langganan.</div>
    </div>
    <div class="card">
      <h3>🧩 Kesehatan Modul Enterprise</h3>
      <div class="sub">Semua sistem berjalan lokal &amp; siap disambungkan ke backend</div>
      <div class="grid g3">
        ${[["🏭", "ERP", "Operasi, PO & inventaris"], ["👥", "CRM", "Pengguna & segmentasi"], ["🧑‍💼", "HRD & Payroll", "Karyawan, gaji & PPh21"],
          ["🧾", "Accounting", "Jurnal, laba-rugi & neraca"], ["📚", "CMS", "Materi, soal & e-book"], ["🤖", "Multi-Agen AI", "Antrean update konten"],
          ["🎫", "Lisensi", "Basic · Pro · Enterprise"], ["🇮🇩", "Pajak", "PPN, PPh21/23 & badan"], ["🛠️", "System", "Health, audit & cadangan"]]
        .map(([i, n, d]) => `<div class="mod-tile"><span class="m-ico">${i}</span><div><b>${n}</b><small>${d}</small></div><span style="margin-left:auto"><span class="ok-dot"></span></span></div>`).join("")}
      </div>
    </div>
  </div>`;
};

/* ================= CRM ================= */
let crmQ = "", crmSeg = "Semua";
RENDER.crm = function () {
  const users = getUsers();
  const seg = users.filter(u => crmSeg === "Semua" || u.jalur === crmSeg)
    .filter(u => !crmQ || (u.nama + u.pt + u.kota).toLowerCase().includes(crmQ.toLowerCase()));
  $("#content").innerHTML = `
  <div class="stat-strip">
    <div class="mini">Total<b>${users.length}</b></div>
    <div class="mini">IPA<b>${users.filter(u => u.jalur === "IPA").length}</b></div>
    <div class="mini">IPS<b>${users.filter(u => u.jalur === "IPS").length}</b></div>
    <div class="mini">Aktif ≤1 hari<b>${users.filter(u => u.aktif <= 1).length}</b></div>
    <div class="mini">Puas (mood>+1)<b>${users.filter(u => u.mood > 1).length}</b></div>
  </div>
  <div class="toolbar">
    <input class="search" id="crmSearch" placeholder="Cari nama / kampus / kota…" value="${esc(crmQ)}">
    <div class="tabs" style="margin:0">
      ${["Semua", "IPA", "IPS"].map(s => `<button class="tab ${crmSeg === s ? "on" : ""}" data-seg="${s}">${s}</button>`).join("")}
    </div>
    <span class="spacer"></span>
    <button class="btn-ghost btn-sm" id="crmAdd">＋ Tambah Pengguna</button>
    <button class="btn-ghost btn-sm" id="crmCsv">⬇️ CSV</button>
  </div>
  <div class="card" style="padding:6px 8px">
    <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th>Jalur</th><th>Kelas</th><th>Kampus Tujuan</th><th>Kota</th><th>Terakhir aktif</th><th>Mood</th><th>Sumber</th><th></th></tr></thead>
    <tbody>${seg.map(u => `<tr>
      <td>${u.id}</td><td><b>${esc(u.nama)}</b></td>
      <td><span class="badge ${u.jalur === "IPA" ? "b-run" : "b-ok"}">${u.jalur}</span></td>
      <td>${u.kelas}</td><td>${esc(u.pt)}</td><td>${esc(u.kota)}</td>
      <td>${u.aktif === 0 ? "hari ini" : u.aktif + " hari lalu"}</td>
      <td>${u.mood >= 0 ? "+" : ""}${u.mood.toFixed(1)}</td><td>${u.sumber}</td>
      <td><button class="btn-danger" data-del="${u.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="10" class="empty">Tidak ada pengguna yang cocok.</td></tr>`}
    </tbody></table>
  </div>
  <div class="hint">CRM memantau pilihan pengguna (jalur, kelas, kampus tujuan) — bahan tolok ukur pengembangan aplikasi. Data contoh; sambungkan ke backend untuk data live seluruh perangkat.</div>`;
  $("#crmSearch").addEventListener("input", e => { crmQ = e.target.value; RENDER.crm(); $("#crmSearch").focus(); });
  $$(".tab[data-seg]").forEach(b => b.addEventListener("click", () => { crmSeg = b.dataset.seg; RENDER.crm(); }));
  $("#crmCsv").addEventListener("click", () => csvDownload("crm-pengguna.csv",
    [["ID", "Nama", "Jalur", "Kelas", "Kampus Tujuan", "Kota", "Aktif(hari)", "Mood", "Sumber", "Daftar"],
    ...seg.map(u => [u.id, u.nama, u.jalur, u.kelas, u.pt, u.kota, u.aktif, u.mood, u.sumber, u.daftar])]));
  $("#crmAdd").addEventListener("click", () => {
    const nama = prompt("Nama pengguna baru:"); if (!nama) return;
    const jalur = prompt("Jalur (IPA/IPS):", "IPA"); if (!jalur) return;
    const pt = prompt("Kampus tujuan:", "Universitas Airlangga") || "—";
    const u = { id: "U-" + (1000 + getUsers().length + 1), nama, jalur: jalur.toUpperCase() === "IPS" ? "IPS" : "IPA", kelas: "XII", pt, kota: "—", aktif: 0, mood: 0, sumber: "Manual", daftar: dayStr() };
    const all = getUsers(); all.push(u); LS.set(K.users, all); RENDER.crm(); toast("Pengguna ditambahkan ✓");
  });
  $$("[data-del]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus pengguna " + b.dataset.del + "?")) return;
    LS.set(K.users, getUsers().filter(u => u.id !== b.dataset.del)); RENDER.crm(); toast("Pengguna dihapus");
  }));
};

/* ================= PERGURUAN TINGGI ================= */
RENDER.pt = function () {
  const rows = getPT();
  const byPT = {};
  rows.forEach(r => { byPT[r.pt] = (byPT[r.pt] || 0) + 1; });
  const sorted = Object.entries(byPT).sort((a, b) => b[1] - a[1]);
  const max = sorted.length ? sorted[0][1] : 1;
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Total Diterima Terekam</div><div class="k-value">${rows.length}</div><div class="k-delta">seluruh tahun</div></div>
    <div class="kpi green"><div class="k-label">Tahun Ajaran2026</div><div class="k-value">${rows.filter(r => r.tahun === 2026).length}</div><div class="k-delta">SNBP · SNBT · Mandiri</div></div>
    <div class="kpi"><div class="k-label">Kampus Berbeda</div><div class="k-value">${sorted.length}</div><div class="k-delta">sebaran tujuan</div></div>
    <div class="kpi amber"><div class="k-label">Jalur SNBT</div><div class="k-value">${rows.filter(r => r.jalur === "SNBT").length}</div><div class="k-delta">porsi terbanyak</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>🎓 Rekap Penerimaan per Kampus</h3>
      <div class="sub">Berapa pengguna aplikasi masuk ke perguruan tinggi mana</div>
      ${sorted.map(([p, n]) => `<div class="bar-row"><span class="bl" title="${esc(p)}">${esc(p)}</span><span class="bt"><span class="bf" style="width:${(n / max) * 100}%"></span></span><span class="bv">${n}</span></div>`).join("") || `<div class="empty">Belum ada data.</div>`}
    </div>
    <div class="card">
      <h3>✍️ Catat Penerimaan Baru</h3>
      <div class="sub">Masukkan pengguna yang diterima agar tolok ukur selalu terbaru</div>
      <div class="form-row">
        <div class="fld"><label>Nama</label><input id="ptNama" placeholder="Nama pengguna"></div>
        <div class="fld"><label>Perguruan Tinggi</label><input id="ptNama2" placeholder="Universitas …"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Program Studi</label><input id="ptProdi" placeholder="Teknik …"></div>
        <div class="fld"><label>Tahun</label><input id="ptTahun" type="number" value="2026"></div>
        <div class="fld"><label>Jalur Masuk</label><select id="ptJalur"><option>SNBP</option><option>SNBT</option><option>Mandiri</option><option>UTBK lain</option></select></div>
        <button class="btn-primary" id="ptSave" style="flex:0">Simpan</button>
      </div>
      <h3 style="margin-top:14px">🧾 Daftar</h3>
      <table class="tbl"><thead><tr><th>Nama</th><th>PT</th><th>Prodi</th><th>Tahun</th><th>Jalur</th><th></th></tr></thead>
      <tbody>${rows.slice().reverse().map(r => `<tr><td><b>${esc(r.nama)}</b></td><td>${esc(r.pt)}</td><td>${esc(r.prodi)}</td><td>${r.tahun}</td><td><span class="badge b-info">${r.jalur}</span></td>
        <td><button class="btn-danger" data-delpt="${r.id}">×</button></td></tr>`).join("")}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="ptCsv">⬇️ CSV</button><button class="btn-ghost btn-sm" id="ptPrint">🖨️ Cetak</button></div>
    </div>
  </div>`;
  $("#ptSave").addEventListener("click", () => {
    const nama = $("#ptNama").value.trim(), pt = $("#ptNama2").value.trim(), prodi = $("#ptProdi").value.trim();
    if (!nama || !pt) return toast("Nama & PT wajib diisi");
    const all = getPT();
    all.push({ id: "P-" + String(all.length + 1).padStart(2, "0"), nama, pt, prodi: prodi || "—", tahun: +$("#ptTahun").value || 2026, jalur: $("#ptJalur").value });
    LS.set(K.pt, all); RENDER.pt(); toast("Penerimaan tercatat ✓");
  });
  $$("[data-delpt]").forEach(b => b.addEventListener("click", () => {
    LS.set(K.pt, getPT().filter(r => r.id !== b.dataset.delpt)); RENDER.pt();
  }));
  $("#ptCsv").addEventListener("click", () => csvDownload("laporan-perguruan-tinggi.csv",
    [["Nama", "PT", "Prodi", "Tahun", "Jalur"], ...rows.map(r => [r.nama, r.pt, r.prodi, r.tahun, r.jalur])]));
  $("#ptPrint").addEventListener("click", () => printHTML("Laporan Penerimaan Perguruan Tinggi",
    `<table><tr><th>Nama</th><th>PT</th><th>Prodi</th><th>Tahun</th><th>Jalur</th></tr>${rows.map(r => `<tr><td>${esc(r.nama)}</td><td>${esc(r.pt)}</td><td>${esc(r.prodi)}</td><td>${r.tahun}</td><td>${r.jalur}</td></tr>`).join("")}</table>`));
};

/* ================= CMS ================= */
let contentReady = false;
function ensureContent() {
  if (contentReady || window.EDLYN) return Promise.resolve(true);
  const files = ["content.js", "content2.js", "content3.js", "content4.js", "content5.js", "content6.js", "data.js", "diagrams.js", "gen.js"];
  /* urutan WAJIB berurutan: gen.js membaca EdlynContent (SOS_EXTRA dsb) yang diisi content4.js */
  return files.reduce((p, f) => p.then(() => new Promise((res) => {
    const s = document.createElement("script"); s.src = f; s.onload = res; s.onerror = res; document.head.appendChild(s);
  })), Promise.resolve()).then(() => { contentReady = true; return true; });
}
RENDER.cms = function () {
  $("#content").innerHTML = `<div class="card"><h3>📚 Memuat pustaka konten…</h3><div class="sub">Membaca statistik nyata dari generator soal, e-book, dan tryout.</div></div>`;
  ensureContent().then(() => {
    let stats = [];
    try {
      const G = window.EdlynGen, D = window.EDLYN;
      const st = G.stats();
      const books = G.genBooks ? G.genBooks().length : 0;
      const ebooks = D.EBOOKS.length;
      let bab = 0;
      try { (window.EdlynContent.BOOK_TITLES ? Object.values(window.EdlynContent.BOOK_TITLES) : []).forEach(a => bab += a.length); } catch (e) {}
      const tryouts = D.TRYOUTS.reduce((a, t) => a + (t.size || 2500), 0);
      stats = [
        ["Soal Bank Soal7 Tahun", st.bankTotal, "7 tahun ·18 mapel"],
        ["Soal Ujian Kelas (generator)", Object.keys(st.perMapel || {}).length * 120, "±120/mapel X–XII"],
        ["Butir Tryout (semua paket)", tryouts, D.TRYOUTS.length + " paket ×2.500"],
        ["Judul E-Book", books + ebooks, "kategori + manual"],
        ["Bab Tersusun", bab, "prosa ±700–900 kata"],
        ["Diagrams (SVG)", D.DIAGRAMS ? D.DIAGRAMS.length : 0, "kontekstual tiap bab"]
      ];
    } catch (e) {
      stats = [["Konten", "—", "pustaka tidak termuat: " + e.message]];
    }
    const tasks = getTasks().filter(t => /soal|materi|bab|e-book|kurikulum/i.test(t.jenis + " " + t.objek));
    $("#content").innerHTML = `
    <div class="grid g3" style="margin-bottom:16px">
      ${stats.map(([n, v, d]) => `<div class="kpi"><div class="k-label">${n}</div><div class="k-value">${fmtN(v)}</div><div class="k-delta">${d}</div></div>`).join("")}
    </div>
    <div class="card" style="margin-bottom:16px">
      <h3>📝 Antrean Perubahan Konten (CMS)</h3>
      <div class="sub">Tugas yang dikirim Multi-Agen AI untuk menambah/memperbarui materi &amp; soal</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Jenis</th><th>Objek</th><th>Catatan</th><th>Status</th><th>Dibuat</th></tr></thead>
      <tbody>${tasks.map(t => `<tr><td>${t.id}</td><td>${esc(t.jenis)}</td><td><b>${esc(t.objek)}</b></td><td>${esc(t.catatan)}</td>
        <td><span class="badge ${t.status === "selesai" ? "b-ok" : t.status === "berjalan" ? "b-run" : "b-wait"}">${t.status}</span></td><td>${t.dibuat}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">Belum ada tugas.</td></tr>`}</tbody></table>
    </div>
    <div class="hint">Angka di atas dihitung langsung dari generator aplikasi (gen.js) — bukan angka mati. Halaman ini tempat memantau; penambahan konten dijalankan lewat modul <b>Multi-Agen AI</b>.</div>`;
  });
};

/* ================= MULTI-AGEN AI ================= */
const AGENTS = [
  { ico: "🧭", nama: "Perute", peran: "Mengarahkan pertanyaan & tugas ke agen paling tepat; menjaga alur kerja antar agen." },
  { ico: "✨", nama: "Penyusun Soal", peran: "Menyusun butir soal baru lengkap dengan kunci, pembahasan runtut, dan trik ujian." },
  { ico: "📖", nama: "Penulis Bab", peran: "Menulis bab e-book700–900 kata berformat prosa teks, siap terbit." },
  { ico: "🔎", nama: "Agen Pencari", peran: "Menjemput pengetahuan online otonom (Wikipedia & sumber terbuka) saat daring." },
  { ico: "🔍", nama: "Pemeriksa", peran: "Memeriksa mutu: kunci jawaban, tingkat kesukaran, dan konsistensi kurikulum." },
  { ico: "📚", nama: "Peninjau Kurikulum", peran: "Menyelaraskan materi dengan Kurikulum Merdeka & jenjang kelas X–XII." },
  { ico: "🛡️", nama: "Pengawas Mutu", peran: "Menjaga standar: anti plagiat, bahasa santun, dan kelayakan publikasi." }
];
let taskTimer = null;
RENDER.agents = function () {
  const tasks = getTasks();
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Agen Aktif</div><div class="k-value">${AGENTS.length}</div><div class="k-delta">semua siap · lokal</div></div>
    <div class="kpi amber"><div class="k-label">Antre</div><div class="k-value">${tasks.filter(t => t.status === "antre").length}</div><div class="k-delta">menunggu dijalankan</div></div>
    <div class="kpi"><div class="k-label">Berjalan</div><div class="k-value">${tasks.filter(t => t.status === "berjalan").length}</div><div class="k-delta">sedang dikerjakan</div></div>
    <div class="kpi green"><div class="k-label">Selesai</div><div class="k-value">${tasks.filter(t => t.status === "selesai").length}</div><div class="k-delta">tuntas</div></div>
  </div>
  <div class="grid g3" style="margin-bottom:16px">
    ${AGENTS.map(a => `<div class="agent-card"><div class="a-head"><b>${a.ico} ${a.nama}</b><span class="badge b-ok">aktif</span></div><p>${a.peran}</p></div>`).join("")}
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>📮 Buat Tugas Baru</h3>
      <div class="sub">Perintahkan agen menambah/memperbarui konten aplikasi</div>
      <div class="form-row">
        <div class="fld"><label>Jenis</label><select id="tkJenis"><option>Tambah soal</option><option>Perbarui materi</option><option>Buat bab e-book</option><option>Regen topik (online)</option><option>Perbarui trik ujian</option></select></div>
        <div class="fld"><label>Objek</label><input id="tkObjek" placeholder="mis. Fisika Kelas XI — Optik"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Catatan</label><input id="tkCat" placeholder="kualitas, jumlah, target kurikulum…"></div>
        <button class="btn-primary" id="tkSave" style="flex:0">Kirim ke Antrean</button>
      </div>
      <div class="toolbar"><button class="btn-ghost btn-sm" id="tkRun">▶ Jalankan Antrean</button><button class="btn-ghost btn-sm" id="tkClear">🧹 Bersihkan yang selesai</button></div>
    </div>
    <div class="card">
      <h3>📋 Antrean Tugas</h3>
      <div class="sub">Status diperbarui simulasi saat antrean dijalankan</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Tugas</th><th>Status</th><th></th></tr></thead>
      <tbody>${tasks.map(t => `<tr><td>${t.id}</td><td><b>${esc(t.jenis)}</b><br><small style="color:#8fa1c4">${esc(t.objek)}</small></td>
        <td><span class="badge ${t.status === "selesai" ? "b-ok" : t.status === "berjalan" ? "b-run" : "b-wait"}">${t.status}</span></td>
        <td><button class="btn-danger" data-delt="${t.id}">×</button></td></tr>`).join("") || `<tr><td colspan="4" class="empty">Antrean kosong.</td></tr>`}</tbody></table>
    </div>
  </div>`;
  $("#tkSave").addEventListener("click", () => {
    const objek = $("#tkObjek").value.trim(); if (!objek) return toast("Objek wajib diisi");
    const all = getTasks();
    all.push({ id: "T-" + String(all.length + 1).padStart(2, "0"), jenis: $("#tkJenis").value, objek, status: "antre", dibuat: dayStr(), catatan: $("#tkCat").value.trim() || "—" });
    LS.set(K.tasks, all); RENDER.agents(); toast("Tugas masuk antrean ✓");
  });
  $$("[data-delt]").forEach(b => b.addEventListener("click", () => {
    LS.set(K.tasks, getTasks().filter(t => t.id !== b.dataset.delt)); RENDER.agents();
  }));
  $("#tkClear").addEventListener("click", () => {
    LS.set(K.tasks, getTasks().filter(t => t.status !== "selesai")); RENDER.agents(); toast("Antrean dibersihkan");
  });
  $("#tkRun").addEventListener("click", () => {
    if (taskTimer) return;
    taskTimer = setInterval(() => {
      const all = getTasks();
      const run = all.find(t => t.status === "berjalan");
      if (run) { run.status = "selesai"; }
      else { const next = all.find(t => t.status === "antre"); if (next) next.status = "berjalan"; else { clearInterval(taskTimer); taskTimer = null; toast("Antrean tuntas ✓"); RENDER.agents(); return; } }
      LS.set(K.tasks, all); RENDER.agents();
    }, 900);
    toast("Antrean berjalan…");
  });
};

/* ================= ERP ================= */
RENDER.erp = function () {
  const po = getPO(), inv = getInv();
  const totalPO = po.reduce((a, p) => a + p.harga * p.qty, 0);
  const menunggu = po.filter(p => p.status === "menunggu").reduce((a, p) => a + p.harga * p.qty, 0);
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Nilai PO Aktif</div><div class="k-value" style="font-size:20px">${fmtIDR(totalPO)}</div><div class="k-delta">${po.length} dokumen</div></div>
    <div class="kpi amber"><div class="k-label">Menunggu Persetujuan</div><div class="k-value" style="font-size:20px">${fmtIDR(menunggu)}</div><div class="k-delta">perlu tindakan</div></div>
    <div class="kpi green"><div class="k-label">SLA Layanan</div><div class="k-value">99,8%</div><div class="k-delta">30 hari terakhir</div></div>
    <div class="kpi"><div class="k-label">Paket Tryout Live</div><div class="k-value">5</div><div class="k-delta">SNBT · UNAS · PSI · …</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>🧾 Purchase Order</h3>
      <div class="sub">Pengadaan &amp; persetujuan pengeluaran</div>
      <table class="tbl"><thead><tr><th>No.</th><th>Vendor</th><th>Barang/Jasa</th><th>Nilai</th><th>Status</th><th></th></tr></thead>
      <tbody>${po.map(p => `<tr><td>${p.id}</td><td>${esc(p.vendor)}</td><td>${esc(p.item)} <small style="color:#8fa1c4">×${p.qty}</small></td>
        <td class="num">${fmtIDR(p.harga * p.qty)}</td>
        <td><span class="badge ${p.status === "menunggu" ? "b-wait" : p.status === "dibayar" || p.status === "disetujui" ? "b-ok" : "b-bad"}">${p.status}</span></td>
        <td>${p.status === "menunggu" ? `<button class="btn-ghost btn-sm" data-ok="${p.id}">Setujui</button>` : ""}</td></tr>`).join("")}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="poCsv">⬇️ CSV</button></div>
    </div>
    <div class="card">
      <h3>📦 Inventaris &amp; Stok</h3>
      <div class="sub">Kewaspadaan stok minimum otomatis</div>
      <table class="tbl"><thead><tr><th>Item</th><th class="num">Stok</th><th class="num">Min</th><th>Status</th><th></th></tr></thead>
      <tbody>${inv.map(i => `<tr><td>${esc(i.nama)}</td><td class="num">${i.stok} ${i.satuan}</td><td class="num">${i.min}</td>
        <td><span class="badge ${i.stok < i.min ? "b-bad" : "b-ok"}">${i.stok < i.min ? "restock" : "aman"}</span></td>
        <td><button class="btn-ghost btn-sm" data-add="${i.id}">+10</button></td></tr>`).join("")}</tbody></table>
    </div>
  </div>`;
  $$("[data-ok]").forEach(b => b.addEventListener("click", () => {
    const all = getPO(); const p = all.find(x => x.id === b.dataset.ok); if (p) p.status = "disetujui";
    LS.set(K.po, all); RENDER.erp(); toast("PO disetujui ✓");
  }));
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    const all = getInv(); const i = all.find(x => x.id === b.dataset.add); if (i) i.stok += 10;
    LS.set(K.inv, all); RENDER.erp();
  }));
  $("#poCsv").addEventListener("click", () => csvDownload("erp-purchase-order.csv",
    [["No", "Vendor", "Barang", "Qty", "Harga", "Total", "Status"], ...po.map(p => [p.id, p.vendor, p.item, p.qty, p.harga, p.harga * p.qty, p.status])]));
};

/* ================= HRD & PAYROLL ================= */
function hitungGaji(k) {
  const bruto = k.pokok + k.tunj;
  const bpjs = Math.round(bruto * 0.05);                 /* JHT2% + JP1% + JPkes2% (karyawan) */
  const pph = pph21Tahunan((bruto) * 12, "TK/0").tax / 12;
  const bersih = bruto - bpjs - Math.round(pph);
  return { bruto, bpjs, pph: Math.round(pph), bersih };
}
RENDER.hrd = function () {
  const staff = getHRD();
  const total = staff.reduce((a, k) => a + hitungGaji(k).bersih, 0);
  const pphTotal = staff.reduce((a, k) => a + hitungGaji(k).pph, 0);
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Karyawan Aktif</div><div class="k-value">${staff.length}</div><div class="k-delta">struktur organisasi</div></div>
    <div class="kpi"><div class="k-label">Total Pengeluaran Gaji/Bln</div><div class="k-value" style="font-size:20px">${fmtIDR(total)}</div><div class="k-delta">bersih setelah potongan</div></div>
    <div class="kpi amber"><div class="k-label">PPh21 Terutang/Bln</div><div class="k-value" style="font-size:20px">${fmtIDR(pphTotal)}</div><div class="k-delta">tarif progresif UU HPP</div></div>
    <div class="kpi green"><div class="k-label">BPJS Karyawan/Bln</div><div class="k-value" style="font-size:20px">${fmtIDR(staff.reduce((a, k) => a + hitungGaji(k).bpjs, 0))}</div><div class="k-delta">JHT + JP + JKK/JKM</div></div>
  </div>
  <div class="card" style="margin-bottom:16px;padding:6px 8px">
    <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th>Jabatan</th><th class="num">Pokok</th><th class="num">Tunjangan</th><th class="num">BPJS5%</th><th class="num">PPh21/bln</th><th class="num">Gaji Bersih</th><th></th></tr></thead>
    <tbody>${staff.map(k => { const g = hitungGaji(k); return `<tr><td>${k.id}</td><td><b>${esc(k.nama)}</b></td><td>${esc(k.jabatan)}</td>
      <td class="num">${fmtIDR(k.pokok)}</td><td class="num">${fmtIDR(k.tunj)}</td><td class="num">${fmtIDR(g.bpjs)}</td>
      <td class="num">${fmtIDR(g.pph)}</td><td class="num"><b>${fmtIDR(g.bersih)}</b></td>
      <td><button class="btn-ghost btn-sm" data-slip="${k.id}">Slip</button></td></tr>`; }).join("")}</tbody></table>
  </div>
  <div class="toolbar"><span class="spacer"></span><button class="btn-ghost btn-sm" id="hrdCsv">⬇️ CSV Payroll</button><button class="btn-ghost btn-sm" id="hrdPrint">🖨️ Rekap Cetak</button></div>
  <div class="hint"><b>PPh21</b> dihitung otomatis: PTKP TK/0 Rp54 jt/tahun → PKP masuk lapisan tarif <b>5% →15% →25% →30% →35%</b> (UU HPP). Gaji bulanan = (pokok+tunjangan) − BPJS5% − PPh21 sebulan. Slips dapat dicetak per karyawan.</div>`;
  $$("[data-slip]").forEach(b => b.addEventListener("click", () => {
    const k = staff.find(x => x.id === b.dataset.slip); const g = hitungGaji(k);
    printHTML(`Slip Gaji — ${k.nama}`, `
      <p><b>${k.nama}</b> · ${k.jabatan} · ${k.id}</p>
      <table><tr><th>Rincian</th><th>Jumlah</th></tr>
      <tr><td>Gaji pokok</td><td>${fmtIDR(k.pokok)}</td></tr>
      <tr><td>Tunjangan</td><td>${fmtIDR(k.tunj)}</td></tr>
      <tr><td>Potongan BPJS (5%)</td><td>(${fmtIDR(g.bpjs)})</td></tr>
      <tr><td>PPh21 bulanan</td><td>(${fmtIDR(g.pph)})</td></tr>
      <tr><td><b>Gaji bersih diterima</b></td><td><b>${fmtIDR(g.bersih)}</b></td></tr></table>`);
  }));
  $("#hrdCsv").addEventListener("click", () => csvDownload("hrd-payroll.csv",
    [["ID", "Nama", "Jabatan", "Pokok", "Tunjangan", "BPJS", "PPh21", "Bersih"],
    ...staff.map(k => { const g = hitungGaji(k); return [k.id, k.nama, k.jabatan, k.pokok, k.tunj, g.bpjs, g.pph, g.bersih]; })]));
  $("#hrdPrint").addEventListener("click", () => printHTML("Rekap Payroll", `
    <table><tr><th>Nama</th><th>Jabatan</th><th>Bruto</th><th>Potongan</th><th>Bersih</th></tr>
    ${staff.map(k => { const g = hitungGaji(k); return `<tr><td>${esc(k.nama)}</td><td>${esc(k.jabatan)}</td><td>${fmtIDR(g.bruto)}</td><td>${fmtIDR(g.bpjs + g.pph)}</td><td>${fmtIDR(g.bersih)}</td></tr>`; }).join("")}
    <tr><td colspan="4"><b>Total</b></td><td><b>${fmtIDR(total)}</b></td></tr></table>`));
};

/* ================= ACCOUNTING ================= */
let accTab = "laba";
RENDER.acc = function () {
  const j = getJour();
  const totalD = j.reduce((a, x) => a + x.d, 0), totalK = j.reduce((a, x) => a + x.k, 0);
  const saldo = {};
  j.forEach(x => { saldo[x.akun] = (saldo[x.akun] || 0) + (x.d - x.k); });
  const byT = t => COA.filter(a => a.t === t).map(a => ({ ...a, s: saldo[a.c] || 0 }));
  const aset = byT("aset"), lab = byT("labilitas"), ekw = byT("ekuitas"), pend = byT("pendapatan"), beb = byT("beban");
  const sum = arr => arr.reduce((a, x) => a + x.s, 0);
  const totalAset = sum(aset), totalLab = sum(lab), totalEkw = sum(ekw);
  const totalPend = -sum(pend), totalBeb = sum(beb), laba = totalPend - totalBeb;
  let laporan = "";
  if (accTab === "laba") {
    laporan = `<table class="tbl"><thead><tr><th>Akun</th><th class="num">Pendapatan</th><th class="num">Beban</th></tr></thead><tbody>
      ${pend.filter(x => x.s).map(x => `<tr><td>${x.c} ${esc(x.n)}</td><td class="num">${fmtIDR(-x.s)}</td><td class="num"></td></tr>`).join("")}
      ${beb.filter(x => x.s).map(x => `<tr><td>${x.c} ${esc(x.n)}</td><td class="num"></td><td class="num">${fmtIDR(x.s)}</td></tr>`).join("")}
      <tr><td><b>LABA / RUGI BERSIH</b></td><td class="num"><b>${fmtIDR(laba)}</b></td><td></td></tr></tbody></table>`;
  } else if (accTab === "neraca") {
    laporan = `<div class="grid g2">
      <table class="tbl"><thead><tr><th>ASET</th><th class="num">Nilai</th></tr></thead><tbody>
      ${aset.filter(x => x.s).map(x => `<tr><td>${x.c} ${esc(x.n)}</td><td class="num">${fmtIDR(x.s)}</td></tr>`).join("")}
      <tr><td><b>TOTAL ASET</b></td><td class="num"><b>${fmtIDR(totalAset)}</b></td></tr></tbody></table>
      <table class="tbl"><thead><tr><th>LIABILITAS &amp; EKUITAS</th><th class="num">Nilai</th></tr></thead><tbody>
      ${lab.filter(x => x.s).map(x => `<tr><td>${x.c} ${esc(x.n)}</td><td class="num">${fmtIDR(x.s)}</td></tr>`).join("")}
      ${ekw.filter(x => x.s).map(x => `<tr><td>${x.c} ${esc(x.n)}</td><td class="num">${fmtIDR(x.s)}</td></tr>`).join("")}
      ${laba ? `<tr><td>3103 Laba periode berjalan</td><td class="num">${fmtIDR(laba)}</td></tr>` : ""}
      <tr><td><b>TOTAL</b></td><td class="num"><b>${fmtIDR(totalLab + totalEkw + Math.max(0, laba))}</b></td></tr></tbody></table></div>`;
  } else {
    const kas = (saldo["1101"] || 0) + (saldo["1102"] || 0);
    laporan = `<table class="tbl"><thead><tr><th>Pos</th><th class="num">Nilai</th></tr></thead><tbody>
      <tr><td>Saldo kas + bank (akhir periode)</td><td class="num">${fmtIDR(kas)}</td></tr>
      <tr><td>Penerimaan pendapatan</td><td class="num">${fmtIDR(totalPend)}</td></tr>
      <tr><td>Pembayaran beban</td><td class="num">(${fmtIDR(totalBeb)})</td></tr>
      <tr><td><b>Arus kas bersih periode</b></td><td class="num"><b>${fmtIDR(totalPend - totalBeb)}</b></td></tr></tbody></table>`;
  }
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Total Aset</div><div class="k-value" style="font-size:20px">${fmtIDR(totalAset)}</div><div class="k-delta">neraca</div></div>
    <div class="kpi amber"><div class="k-label">Laba Bersih</div><div class="k-value" style="font-size:20px">${fmtIDR(laba)}</div><div class="k-delta">periode berjalan</div></div>
    <div class="kpi"><div class="k-label">Jurnal</div><div class="k-value">${j.length}</div><div class="k-delta">debit ${fmtIDR(totalD)} = kredit ${fmtIDR(totalK)} ${totalD === totalK ? "✓" : "✗"}</div></div>
    <div class="kpi green"><div class="k-label">Kas + Bank</div><div class="k-value" style="font-size:20px">${fmtIDR((saldo["1101"] || 0) + (saldo["1102"] || 0))}</div><div class="k-delta">likuiditas</div></div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <h3>✍️ Jurnal Umum Baru</h3>
      <div class="sub">Prinsip satu arah: setiap entri debit ATAU kredit (jumlah seimbang dicatat berpasangan)</div>
      <div class="form-row">
        <div class="fld"><label>Tanggal</label><input id="jTgl" type="date" value="${dayStr()}"></div>
        <div class="fld"><label>Akun</label><select id="jAkun">${COA.map(a => `<option value="${a.c}">${a.c} — ${a.n}</option>`).join("")}</select></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Keterangan</label><input id="jKet" placeholder="keterangan transaksi"></div>
        <div class="fld"><label>Debit</label><input id="jD" type="number" min="0" placeholder="0"></div>
        <div class="fld"><label>Kredit</label><input id="jK" type="number" min="0" placeholder="0"></div>
        <button class="btn-primary" id="jSave" style="flex:0">Catat</button>
      </div>
      <div class="hint" id="jHint">Total debit &amp; kredit seluruh jurnal harus tetap seimbang.</div>
    </div>
    <div class="card">
      <h3>📑 Laporan</h3>
      <div class="tabs">
        <button class="tab ${accTab === "laba" ? "on" : ""}" data-acc="laba">Laba Rugi</button>
        <button class="tab ${accTab === "neraca" ? "on" : ""}" data-acc="neraca">Neraca</button>
        <button class="tab ${accTab === "kas" ? "on" : ""}" data-acc="kas">Arus Kas</button>
      </div>
      ${laporan}
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span>
        <button class="btn-ghost btn-sm" id="accCsv">⬇️ CSV</button>
        <button class="btn-ghost btn-sm" id="accPrint">🖨️ Cetak</button></div>
    </div>
  </div>
  <div class="card" style="padding:6px 8px">
    <table class="tbl"><thead><tr><th>ID</th><th>Tanggal</th><th>Akun</th><th>Keterangan</th><th class="num">Debit</th><th class="num">Kredit</th><th></th></tr></thead>
    <tbody>${j.slice().reverse().map(x => { const a = COA.find(c => c.c === x.akun) || { n: "?" }; return `<tr><td>${x.id}</td><td>${x.tgl}</td><td>${x.akun} ${esc(a.n)}</td><td>${esc(x.ket)}</td>
      <td class="num">${x.d ? fmtIDR(x.d) : ""}</td><td class="num">${x.k ? fmtIDR(x.k) : ""}</td>
      <td><button class="btn-danger" data-delj="${x.id}">×</button></td></tr>`; }).join("")}</tbody></table>
  </div>`;
  $$("[data-acc]").forEach(b => b.addEventListener("click", () => { accTab = b.dataset.acc; RENDER.acc(); }));
  $("#jSave").addEventListener("click", () => {
    const d = +$("#jD").value || 0, k = +$("#jK").value || 0;
    if (!d && !k) return toast("Isi debit atau kredit");
    if (d && k) return toast("Satu entri = satu sisi (debit ATAU kredit)");
    const all = getJour();
    all.push({ id: "J-" + String(all.length + 1).padStart(3, "0"), tgl: $("#jTgl").value, akun: $("#jAkun").value, ket: $("#jKet").value || "—", d, k });
    LS.set(K.journal, all); RENDER.acc(); toast("Jurnal tercatat ✓");
  });
  $$("[data-delj]").forEach(b => b.addEventListener("click", () => {
    LS.set(K.journal, getJour().filter(x => x.id !== b.dataset.delj)); RENDER.acc();
  }));
  $("#accCsv").addEventListener("click", () => csvDownload("accounting-jurnal.csv",
    [["ID", "Tanggal", "Akun", "Keterangan", "Debit", "Kredit"], ...j.map(x => [x.id, x.tgl, x.akun, x.ket, x.d, x.k])]));
  $("#accPrint").addEventListener("click", () => printHTML("Laporan Accounting — " + (accTab === "laba" ? "Laba Rugi" : accTab === "neraca" ? "Neraca" : "Arus Kas"),
    laporan.replace(/class="tbl"/g, "").replace(/<button[^>]*>.*?<\/button>/g, "")));
};

/* ================= PAJAK INDONESIA ================= */
let taxTab = "ppn";
RENDER.tax = function () {
  let body = "";
  if (taxTab === "ppn") {
    body = `
    <div class="grid g2">
      <div class="card">
        <h3>🧾 PPN — SPT Masa PPN (Keluaran − Masukan)</h3>
        <div class="sub">Tarif umum11% (UU HPP) ·12% untuk barang mewah</div>
        <div class="form-row">
          <div class="fld"><label>PPN Keluaran (penjualan)</label><input id="pkOut" type="number" value="0"></div>
          <div class="fld"><label>PPN Masukan (pembelian)</label><input id="pkIn" type="number" value="0"></div>
          <div class="fld"><label>Tarif</label><select id="pkRate"><option value="0.11">11%</option><option value="0.12">12% (barang mewah)</option></select></div>
        </div>
        <button class="btn-primary" id="ppnHitung">Hitung PPN Terutang</button>
        <div id="ppnOut" class="hint">Masukkan nilai lalu hitung — hasil menampilkan dasar pengenaan &amp; PPN terutang masa ini.</div>
      </div>
      <div class="card">
        <h3>📅 Rekap Masa PPN2026</h3>
        <div class="sub">Dipakai untuk SPT Masa bulanan</div>
        <table class="tbl"><thead><tr><th>Masa</th><th class="num">Keluaran</th><th class="num">Masukan</th><th class="num">Terutang</th></tr></thead>
        <tbody>${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"].slice(0, 6).map((m, i) => {
          const out = (i + 1) * 42000000, inn = (i + 1) * 27500000;
          const ter = Math.round((out - inn) * PPN_RATE);
          return `<tr><td>${m}2026</td><td class="num">${fmtIDR(out)}</td><td class="num">${fmtIDR(inn)}</td><td class="num"><b>${fmtIDR(ter)}</b></td></tr>`;
        }).join("")}</tbody></table>
        <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="ppnPrint">🖨️ Cetak ringkasan</button></div>
      </div>
    </div>`;
  } else if (taxTab === "pph21") {
    body = `
    <div class="grid g2">
      <div class="card">
        <h3>👤 PPh21 Karyawan — Tahunan</h3>
        <div class="sub">PTKP + tarif progresif5/15/25/30/35% (UU HPP)</div>
        <div class="form-row">
          <div class="fld"><label>Penghasilan bruto/tahun</label><input id="p21Gaji" type="number" value="120000000"></div>
          <div class="fld"><label>Status PTKP</label><select id="p21Stat">${Object.keys(PTKP).map(s => `<option>${s}</option>`).join("")}</select></div>
          <button class="btn-primary" id="p21Hitung" style="flex:0">Hitung</button>
        </div>
        <div id="p21Out" class="hint">Hasil perhitungan per lapisan tarif tampil di sini.</div>
      </div>
      <div class="card">
        <h3>🏦 PPh23 Jasa &amp; PPh Badan</h3>
        <div class="sub">PPh23:2% jasa tertentu ·3% sewa ·4% tertentu · PPh badan:22%</div>
        <div class="form-row">
          <div class="fld"><label>Jenis</label><select id="pxJenis"><option value="0.02">PPh23 jasa (2%)</option><option value="0.03">Sewa tanah/bangunan (3%)</option><option value="0.22">PPh Badan (22%)</option></select></div>
          <div class="fld"><label>Nilai bruto / laba sebelum pajak</label><input id="pxNilai" type="number" value="100000000"></div>
          <button class="btn-primary" id="pxHitung" style="flex:0">Hitung</button>
        </div>
        <div id="pxOut" class="hint">PPh23 dipotong pihak pembayar saat pembayaran. PPh badan dihitung dari laba kena pajak.</div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <h3>📒 Rekap PPh21 Karyawan (bulanan)</h3>
      <div class="sub">Sumber data: modul HRD &amp; Payroll</div>
      <table class="tbl"><thead><tr><th>Karyawan</th><th class="num">Bruto/tahun</th><th class="num">PTKP</th><th class="num">PKP</th><th class="num">PPh21/tahun</th><th class="num">PPh21/bln</th></tr></thead>
      <tbody>${getHRD().map(k => { const bruto = (k.pokok + k.tunj) * 12; const r = pph21Tahunan(bruto, "TK/0");
        return `<tr><td><b>${esc(k.nama)}</b></td><td class="num">${fmtIDR(bruto)}</td><td class="num">${fmtIDR(r.ptkp)}</td><td class="num">${fmtIDR(r.pkp)}</td><td class="num">${fmtIDR(r.tax)}</td><td class="num">${fmtIDR(Math.round(r.tax / 12))}</td></tr>`; }).join("")}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="p21Csv">⬇️ CSV</button><button class="btn-ghost btn-sm" id="p21Print">🖨️ Cetak</button></div>
    </div>`;
  } else {
    body = `
    <div class="grid g3">
      <div class="card"><h3>🏢 PPh Final UMKM</h3><div class="sub">0,5% atas omzet s.d. Rp4,8 M/tahun (PMK — cek ketentuan terbaru)</div>
        <div class="form-row"><div class="fld"><label>Omzet setahun</label><input id="umOmk" type="number" value="2000000000"></div>
        <button class="btn-primary" id="umHit" style="flex:0">Hitung</button></div>
        <div id="umOut" class="hint">PPh final = omzet ×0,5%.</div></div>
      <div class="card"><h3>💰 PPh4(2) Final</h3><div class="sub">Bunga deposito20% · sewa5% · royalti10% (contoh)</div>
        <div class="form-row"><div class="fld"><label>Jenis</label><select id="f4Jenis"><option value="0.20">Bunga deposito (20%)</option><option value="0.05">Sewa tanah/bangunan (5%)</option><option value="0.10">Royalti (10%)</option></select></div>
        <div class="fld"><label>Nilai</label><input id="f4Nilai" type="number" value="50000000"></div>
        <button class="btn-primary" id="f4Hit" style="flex:0">Hitung</button></div>
        <div id="f4Out" class="hint">PPh final dipotong saat pembayaran.</div></div>
      <div class="card"><h3>🏛️ SPT Tahunan Badan (ringkas)</h3><div class="sub">PPh terutang − kredit pajak − jaminan</div>
        <div class="form-row"><div class="fld"><label>PPh terutang</label><input id="sptA" type="number" value="0"></div>
        <div class="fld"><label>Kredit pajak</label><input id="sptB" type="number" value="0"></div>
        <button class="btn-primary" id="sptHit" style="flex:0">Hitung</button></div>
        <div id="sptOut" class="hint">Posisi: Kurang Bayar / Lebih Bayar / Nihil.</div></div>
    </div>
    <div class="hint">Semua tarif mengikuti regulasi Indonesia yang berlaku (UU HPP, PMK, Perpres PTKP). Verifikasi kembali ke peraturan terbaru &amp; AR kantor pelayanan pajak sebelum setor.</div>`;
  }
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab ${taxTab === "ppn" ? "on" : ""}" data-tax="ppn">PPN Masa</button>
    <button class="tab ${taxTab === "pph21" ? "on" : ""}" data-tax="pph21">PPh21 Karyawan</button>
    <button class="tab ${taxTab === "lain" ? "on" : ""}" data-tax="lain">PPh Lainnya &amp; SPT</button>
  </div>${body}`;
  $$("[data-tax]").forEach(b => b.addEventListener("click", () => { taxTab = b.dataset.tax; RENDER.tax(); }));
  const wire = (id, fn) => { const el = $("#" + id); if (el) el.addEventListener("click", fn); };
  wire("ppnHitung", () => {
    const out = +$("#pkOut").value || 0, inn = +$("#pkIn").value || 0, r = +$("#pkRate").value;
    const ter = Math.round(out * r), msk = Math.round(inn * r), net = ter - msk;
    $("#ppnOut").innerHTML = `<b>PPN keluaran:</b> ${fmtIDR(ter)} · <b>PPN masukan:</b> ${fmtIDR(msk)} → <b>PPN ${net >= 0 ? "terutang" : "mohon refund"}:</b> ${fmtIDR(Math.abs(net))} (tarif ${(r * 100).toFixed(0)}%)`;
  });
  wire("ppnPrint", () => printHTML("Ringkasan PPN Masa2026", $("#content table") ? $("#content table").outerHTML : ""));
  wire("p21Hitung", () => {
    const g = +$("#p21Gaji").value || 0, st = $("#p21Stat").value, r = pph21Tahunan(g, st);
    $("#p21Out").innerHTML = `<b>PTKP (${st}):</b> ${fmtIDR(r.ptkp)} → <b>PKP:</b> ${fmtIDR(r.pkp)}<br>` +
      r.rows.map(x => `${x.label} ×${(x.rate * 100).toFixed(0)}% = <b>${fmtIDR(x.tax)}</b>`).join("<br>") +
      `<br>→ <b>PPh21 terutang:</b> ${fmtIDR(r.tax)} / tahun · ${fmtIDR(Math.round(r.tax / 12))} / bulan`;
  });
  wire("pxHitung", () => {
    const v = +$("#pxNilai").value || 0, r = +$("#pxJenis").value, t = Math.round(v * r);
    $("#pxOut").innerHTML = `<b>PPh terutang:</b> ${fmtIDR(t)} dari ${fmtIDR(v)} (${(r * 100).toFixed(r === 0.22 ? 0 : 0)}%)`;
  });
  wire("umHit", () => { const o = +$("#umOmk").value || 0; $("#umOut").innerHTML = `<b>PPh final UMKM:</b> ${fmtIDR(o * 0.005)}`; });
  wire("f4Hit", () => { const v = +$("#f4Nilai").value || 0, r = +$("#f4Jenis").value; $("#f4Out").innerHTML = `<b>PPh final:</b> ${fmtIDR(v * r)}`; });
  wire("sptHit", () => {
    const a = +$("#sptA").value || 0, b = +$("#sptB").value || 0, sel = a - b;
    $("#sptOut").innerHTML = sel > 0 ? `<b>Kurang Bayar:</b> ${fmtIDR(sel)}` : sel < 0 ? `<b>Lebih Bayar:</b> ${fmtIDR(-sel)}` : "<b>Nihil</b> — tidak ada utang.";
  });
  wire("p21Csv", () => csvDownload("pph21-karyawan.csv",
    [["Karyawan", "Bruto/tahun", "PTKP", "PKP", "PPh21/tahun"],
    ...getHRD().map(k => { const b = (k.pokok + k.tunj) * 12, r = pph21Tahunan(b, "TK/0"); return [k.nama, b, r.ptkp, r.pkp, r.tax]; })]));
  wire("p21Print", () => printHTML("Rekap PPh21 Karyawan", $("#content table") ? $("#content table").outerHTML : ""));
};

/* ================= PUSAT LAPORAN ================= */
const REPORTS = [
  { id: "r-cta", nama: "Laporan Kinerja CRM", desc: "Pengguna, segmentasi jalur, kepuasan mood", gen: () => {
    const u = getUsers();
    return { head: ["ID", "Nama", "Jalur", "Kampus Tujuan", "Mood", "Sumber"], rows: u.map(x => [x.id, x.nama, x.jalur, x.pt, x.mood, x.sumber]) };
  } },
  { id: "r-pt", nama: "Laporan Perguruan Tinggi", desc: "Berapa pengguna masuk PT mana — tolok ukur", gen: () => {
    const byPT = {}; getPT().forEach(r => byPT[r.pt] = (byPT[r.pt] || 0) + 1);
    return { head: ["Perguruan Tinggi", "Jumlah Diterima"], rows: Object.entries(byPT) };
  } },
  { id: "r-pay", nama: "Laporan Payroll", desc: "Gaji, BPJS, dan PPh21 karyawan", gen: () => ({
    head: ["Nama", "Jabatan", "Bruto", "BPJS", "PPh21", "Bersih"],
    rows: getHRD().map(k => { const g = hitungGaji(k); return [k.nama, k.jabatan, g.bruto, g.bpjs, g.pph, g.bersih]; })
  }) },
  { id: "r-acc", nama: "Laporan Laba Rugi", desc: "Pendapatan − beban periode berjalan", gen: () => {
    const j = getJour(), saldo = {};
    j.forEach(x => saldo[x.akun] = (saldo[x.akun] || 0) + (x.d - x.k));
    const pend = COA.filter(a => a.t === "pendapatan").reduce((s, a) => s - (saldo[a.c] || 0), 0);
    const beb = COA.filter(a => a.t === "beban").reduce((s, a) => s + (saldo[a.c] || 0), 0);
    return { head: ["Pos", "Nilai"], rows: [["Pendapatan", pend], ["Beban", beb], ["LABA/RUGI BERSIH", pend - beb]] };
  } },
  { id: "r-ppn", nama: "Laporan PPN Masa", desc: "Keluaran, masukan, dan PPN terutang", gen: () => ({
    head: ["Masa", "Keluaran", "Masukan", "PPN Terutang"],
    rows: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"].map((m, i) => {
      const o = (i + 1) * 42000000, n = (i + 1) * 27500000;
      return [m + " 2026", o, n, Math.round((o - n) * PPN_RATE)];
    })
  }) },
  { id: "r-p21", nama: "Laporan PPh21", desc: "Rekap pajak penghasilan karyawan", gen: () => ({
    head: ["Karyawan", "Bruto/tahun", "PKP", "PPh21"],
    rows: getHRD().map(k => { const b = (k.pokok + k.tunj) * 12, r = pph21Tahunan(b, "TK/0"); return [k.nama, b, r.pkp, r.tax]; })
  }) },
  { id: "r-task", nama: "Laporan Multi-Agen AI", desc: "Tugas konten: antre, jalan, tuntas", gen: () => ({
    head: ["ID", "Jenis", "Objek", "Status"], rows: getTasks().map(t => [t.id, t.jenis, t.objek, t.status])
  }) }
];
RENDER.reports = function () {
  $("#content").innerHTML = `
  <div class="grid g2">${REPORTS.map(r => `
    <div class="report-item"><div><b>${r.nama}</b><small>${r.desc}</small></div>
      <div style="display:flex;gap:8px"><button class="btn-ghost btn-sm" data-prev="${r.id}">Lihat</button>
      <button class="btn-ghost btn-sm" data-csv="${r.id}">CSV</button>
      <button class="btn-ghost btn-sm" data-prn="${r.id}">Cetak</button></div></div>`).join("")}</div>
  <div class="card" id="repPrev" hidden><h3 id="repTitle"></h3><div id="repBody" style="overflow:auto"></div></div>
  <div class="hint">Semua laporan berformat enterprise — tabel rapi, ekspor CSV, dan siap cetak/PDF. Untuk laporan pajak resmi (SPT), gunakan modul <b>Pajak Indonesia</b> sebagai dasar pengisian.</div>`;
  const table = (d) => `<table class="tbl"><thead><tr>${d.head.map(h => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${d.rows.map(r => `<tr>${r.map((c, i) => `<td${typeof c === "number" ? ' class="num"' : ""}>${typeof c === "number" ? (Math.abs(c) > 1000 ? fmtIDR(c) : fmtN(c)) : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $$("[data-prev]").forEach(b => b.addEventListener("click", () => {
    const r = REPORTS.find(x => x.id === b.dataset.prev), d = r.gen();
    $("#repPrev").hidden = false; $("#repTitle").textContent = r.nama; $("#repBody").innerHTML = table(d);
    $("#repPrev").scrollIntoView({ behavior: "smooth" });
  }));
  $$("[data-csv]").forEach(b => b.addEventListener("click", () => {
    const r = REPORTS.find(x => x.id === b.dataset.csv), d = r.gen();
    csvDownload(r.id + ".csv", [d.head, ...d.rows]); toast("CSV diunduh ✓");
  }));
  $$("[data-prn]").forEach(b => b.addEventListener("click", () => {
    const r = REPORTS.find(x => x.id === b.dataset.prn), d = r.gen();
    printHTML(r.nama, `<table>${d.head.length ? `<tr>${d.head.map(h => `<th>${h}</th>`).join("")}</tr>` : ""}${d.rows.map(row => `<tr>${row.map(c => `<td>${typeof c === "number" ? fmtIDR(c) : esc(c)}</td>`).join("")}</tr>`).join("")}</table>`);
  }));
};

/* ================= LISENSI & LANGGANAN (3 LEVEL) ================= */
let licFilter = "Semua";
const TIER_META = {
  basic: { n: "BASIC", ico: "🌱", for: "Pelajar mandiri — coba gratis selamanya (freemium). Uji coba Pro14 hari otomatis." },
  pro: { n: "PRO", ico: "⭐", for: "Siswa serius & keluarga — semua tryout, AI tanpa batas, laporan orang tua.", feat: true },
  enterprise: { n: "ENTERPRISE", ico: "🏛️", for: "Bimbel, sekolah & lembaga kursus — lisensi massal, laporan pajak, console multi-agen." }
};
const MATRIX = [
  ["Perangkat", "1", "2", "Tak terbatas"],
  ["Tanya AI / hari", "10", "Tak terbatas", "Tak terbatas"],
  ["Bank Soal (4.448)", "Terbatas", "Lengkap", "Lengkap + builder"],
  ["Tryout2.500×5", "1 paket", "Semua paket", "Semua + tryout mandiri"],
  ["E-book & Literasi", "3 judul", "426 buku", "+ white-label"],
  ["Laporan Orang Tua", "no", "yes", "yes"],
  ["Laporan Enterprise & Pajak", "no", "no", "yes"],
  ["Console Multi-Agen AI", "no", "no", "yes"],
  ["Manajemen Lisensi / Reseller", "no", "no", "yes"],
  ["API & Integrasi", "no", "no", "yes"],
  ["Dukungan", "Komunitas", "Prioritas", "Dedicated"]
];
RENDER.license = function () {
  const P = getPricing(), lic = getLic();
  const cnt = t => lic.filter(l => l.tier === t && (l.status === "aktif" || l.status === "trial")).length;
  const tierCard = t => {
    const m = TIER_META[t], price = t === "basic" ? P.basic : t === "pro" ? P.pro : P.ent;
    const per = t === "basic" ? "gratis selamanya" : t === "pro" ? `/bulan · ${fmtIDR(P.proTahun)}/tahun` : `/bulan · ${fmtIDR(P.entTahun)}/tahun (≤100 siswa)`;
    const feats = t === "basic"
      ? ["Materi kelas X–XII", "AI pendamping10 tanya/hari", "1 tryout &3 e-book", "Uji coba Pro14 hari"]
      : t === "pro"
        ? ["Semua tanpa batas", "5 tryout2.500 soal", "426 e-book + trik", "Laporan orang tua (cetak/PDF)", "2 perangkat keluarga"]
        : ["Semua fitur Pro", "Lisensi massal siswa", "Laporan enterprise + pajak", "Console multi-agen AI", "Reseller & white-label"];
    return `<div class="tier-card ${m.feat ? "feat" : ""}">
      <div class="tier-name">${m.ico} ${m.n}</div>
      <div class="tier-for">${m.for}</div>
      <div class="tier-price"><span class="old">${t === "pro" ? fmtIDR(99000) : t === "enterprise" ? fmtIDR(1250000) : ""}</span>${t === "basic" ? "Rp0" : fmtIDR(price)}<small>${per} · ${cnt(t)} lisensi aktif</small></div>
      <ul class="tier-feats">${feats.map(f => `<li>${f}</li>`).join("")}</ul>
      <div class="tier-act">
        <input type="number" id="price-${t}" value="${price}" min="0" step="1000" title="Harga (Rp) — patokan pasar ID">
        <button class="btn-primary btn-sm" data-savetier="${t}" title="Simpan harga & catat ke audit">Simpan</button>
      </div>
      <div class="tier-act"><button class="btn-ghost btn-sm" style="flex:1" data-gentier="${t}">🎫 Buat Kunci ${m.n}</button></div>
    </div>`;
  };
  const list = lic.filter(l => licFilter === "Semua" || l.status === licFilter.toLowerCase());
  const mrr = Math.round(P.users * P.conv / 100) * P.pro + Math.max(0, Math.round(P.users * P.entRate / 100)) * P.ent;
  $("#content").innerHTML = `
  <div class="sec-cap">Struktur Lisensi — Tiga Level</div>
  <div class="tier-grid">${["basic", "pro", "enterprise"].map(tierCard).join("")}</div>
  <div class="sec-cap">Matriks Hak Akses</div>
  <div class="card" style="padding:0;overflow:auto">
    <table class="matrix">
      <thead><tr><th>Fitur</th><th>🌱 Basic</th><th>⭐ Pro</th><th>🏛️ Enterprise</th></tr></thead>
      <tbody>${MATRIX.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(c => `<td class="${c === "yes" ? "yes" : c === "no" ? "no" : "lim"}">${c === "yes" ? "✓" : c === "no" ? "✕" : c}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  </div>
  <div class="sec-cap">Kunci Lisensi</div>
  <div class="card">
    <div class="toolbar">
      <div class="tabs">
        ${["Semua", "Aktif", "Trial", "Kedaluwarsa", "Cabut"].map(s => `<button class="tab ${licFilter === s ? "on" : ""}" data-licseg="${s}">${s}</button>`).join("")}
      </div>
      <span class="spacer"></span>
      <span class="sub" style="margin:0">${list.length} kunci ditampilkan</span>
    </div>
    <table class="tbl">
      <thead><tr><th>KUNCI</th><th>TIER</th><th>PEMILIK</th><th>TERBIT</th><th>BERLAKU S/D</th><th>STATUS</th><th></th></tr></thead>
      <tbody>${list.map(l => `<tr>
        <td><span class="key">${l.id}</span></td>
        <td><span class="badge b-info">${TIER_META[l.tier].ico} ${TIER_META[l.tier].n}</span></td>
        <td>${esc(l.pemilik)}</td><td class="num">${l.terbit}</td><td class="num">${l.berlaku}</td>
        <td><span class="st st-${l.status}">${l.status.toUpperCase()}</span></td>
        <td class="num">${l.status === "kedaluwarsa" || l.status === "cabut"
          ? `<button class="btn-ghost btn-sm" data-licact="aktif" data-id="${l.id}">Aktifkan</button>`
          : `<button class="btn-ghost btn-sm" data-licact="perpanjang" data-id="${l.id}">+30 hari</button> <button class="btn-danger" data-licact="cabut" data-id="${l.id}">Cabut</button>`}</td>
      </tr>`).join("") || `<tr><td colspan="7" class="empty">Tidak ada kunci pada filter ini.</td></tr>`}</tbody>
    </table>
  </div>
  <div class="sec-cap">Pricing Lab — Uji Harga terhadap Animo</div>
  <div class="lab-grid">
    <div class="card">
      <h3>🎛️ Simulasi Pasar Surabaya / Jakarta</h3>
      <div class="sub">Geser untuk melihat proyeksi pendapatan pada tingkat animo berbeda — patokan: ELearn99–249rb, RPLSmart150–700rb, Dibimbing99–449rb, Afisena149rb–2,99jt, Tenka B2B1,25–3,75jt/bln.</div>
      <div class="slider-row"><label>Pengguna terdaftar</label><input type="range" id="labUsers" min="100" max="50000" step="100" value="${P.users}"><span class="sv" id="labUsersV">${fmtN(P.users)}</span></div>
      <div class="slider-row"><label>Konversi ke Pro</label><input type="range" id="labConv" min="1" max="30" step="1" value="${P.conv}"><span class="sv" id="labConvV">${P.conv}%</span></div>
      <div class="slider-row"><label>Lembaga (dari pengguna)</label><input type="range" id="labEnt" min="0" max="10" step="1" value="${P.entRate}"><span class="sv" id="labEntV">${P.entRate}%</span></div>
      <div class="hint">Strategi “harga tumbuh mengikuti animo”: harga Pro dinaikkan bertahap tiap +500 pengguna (Rp39rb →49 →59rb) — urgency jujur yang membuktikan produk dicari. Ubah angka di kartu tier untuk menyimpan harga baru.</div>
    </div>
    <div class="mrr-box">
      <div class="big" id="labMrr">${fmtIDR(mrr)}</div>
      <div class="lbl">Estimasi Pendapatan Bulanan (MRR)</div>
      <div class="arr">Tahunan (ARR): <b id="labArr">${fmtIDR(mrr * 12)}</b></div>
      <div class="arr">Pelanggan Pro: <b id="labProU">${fmtN(Math.round(P.users * P.conv / 100))}</b> · Lembaga: <b id="labLem">${fmtN(Math.max(0, Math.round(P.users * P.entRate / 100)))}</b></div>
      <div class="arr">ARPU: <b id="labArpu">${fmtIDR(mrr / Math.max(1, Math.round(P.users * P.conv / 100) + Math.max(1, Math.round(P.users * P.entRate / 100))))}</b>/bln</div>
    </div>
  </div>`;
  /* ---- wiring ---- */
  $$("#content [data-savetier]").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.savetier, v = Math.max(0, +$("#price-" + t).value || 0);
    const P2 = getPricing();
    if (t === "basic") P2.basic = v; else if (t === "pro") { P2.pro = v; P2.proTahun = v * 10; } else { P2.ent = v; P2.entTahun = v * 10; }
    LS.set(K.pricing, P2);
    logAudit("💰", `Harga ${TIER_META[t].n} diubah menjadi ${fmtIDR(v)}${t === "basic" ? "" : "/bln"}`);
    toast("Harga tersimpan ✓"); RENDER.license();
  }));
  $$("#content [data-gentier]").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.gentier, id = genKey(t);
    const lic2 = getLic();
    const today = dayStr();
    const exp = new Date(); exp.setDate(exp.getDate() + (t === "pro" ? 30 : 365));
    lic2.unshift({ id, tier: t, pemilik: "— belum ditetapkan —", terbit: today, berlaku: exp.toISOString().slice(0, 10), status: t === "basic" ? "aktif" : "trial" });
    LS.set(K.lic, lic2);
    logAudit("🎫", `Kunci ${id} (${TIER_META[t].n}) dibuat`);
    toast("Kunci dibuat: " + id); updateLicChip(); RENDER.license();
  }));
  $$("#content [data-licseg]").forEach(b => b.addEventListener("click", () => { licFilter = b.dataset.licseg; RENDER.license(); }));
  $$("#content [data-licact]").forEach(b => b.addEventListener("click", () => {
    const lic2 = getLic(), l = lic2.find(x => x.id === b.dataset.id); if (!l) return;
    if (b.dataset.licact === "cabut") { l.status = "cabut"; logAudit("⛔", `Kunci ${l.id} dicabut`); toast("Kunci dicabut"); }
    else if (b.dataset.licact === "aktif") { l.status = "aktif"; const d = new Date(); d.setFullYear(d.getFullYear() + 1); l.berlaku = d.toISOString().slice(0, 10); logAudit("✅", `Kunci ${l.id} diaktifkan`); toast("Diaktifkan ✓"); }
    else { const d = new Date(l.berlaku); d.setDate(d.getDate() + 30); l.berlaku = d.toISOString().slice(0, 10); if (l.status === "kedaluwarsa") l.status = "aktif"; logAudit("⏳", `Kunci ${l.id} diperpanjang ke ${l.berlaku}`); toast("Berlaku s/d " + l.berlaku); }
    LS.set(K.lic, lic2); updateLicChip(); RENDER.license();
  }));
  const labUpdate = () => {
    const users = +$("#labUsers").value, conv = +$("#labConv").value, er = +$("#labEnt").value;
    const P2 = getPricing(); P2.users = users; P2.conv = conv; P2.entRate = er; LS.set(K.pricing, P2);
    const proU = Math.round(users * conv / 100), lem = Math.round(users * er / 100);
    const m = proU * P2.pro + lem * P2.ent;
    $("#labUsersV").textContent = fmtN(users); $("#labConvV").textContent = conv + "%"; $("#labEntV").textContent = er + "%";
    $("#labMrr").textContent = fmtIDR(m); $("#labArr").textContent = fmtIDR(m * 12);
    $("#labProU").textContent = fmtN(proU); $("#labLem").textContent = fmtN(lem);
    $("#labArpu").textContent = fmtIDR(m / Math.max(1, proU + Math.max(1, lem)));
  };
  ["labUsers", "labConv", "labEnt"].forEach(id => { const el = $("#" + id); if (el) el.addEventListener("input", labUpdate); });
};

/* ================= ENTERPRISE SYSTEM MANAGEMENT ================= */
RENDER.system = function () {
  const tasks = getTasks(), audit = getAudit();
  let bytes = 0, entries = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.indexOf("edlyn_") === 0) { entries++; bytes += k.length + (localStorage.getItem(k) || "").length; }
    }
  } catch (e) {}
  const kb = (bytes / 1024).toFixed(1);
  const antre = tasks.filter(t => t.status !== "selesai").length;
  const pinBawaan = (LS.get(K.pin, DEF_PIN) === DEF_PIN);
  $("#content").innerHTML = `
  <div class="sec-cap">Kesehatan Layanan</div>
  <div class="card">
    ${SEED.services.map(s => `<div class="health-row">
      <span class="h-ico">${s.ico}</span>
      <span class="h-t"><b>${s.n}</b><small>uptime ${s.up} · latensi ${s.lat}${s.wa ? " · dipantau" : ""}</small></span>
      <span class="h-meter ${s.wa ? "wa" : ""}"><i style="width:${s.p}%"></i></span>
      <span class="h-val">${s.p}%</span>
      <span class="st ${s.wa ? "st-kadaluwarsa" : "st-aktif"}">${s.wa ? "WATCH" : "SEHAT"}</span>
    </div>`).join("")}
  </div>
  <div class="sec-cap">Metrik Plattform</div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Penyimpanan Lokal</div><div class="k-value">${kb} KB</div><div class="k-delta">${fmtN(entries)} kunci data</div></div>
    <div class="kpi amber"><div class="k-label">Antrean Job Agen</div><div class="k-value">${antre}</div><div class="k-delta">${tasks.length} total tugas</div></div>
    <div class="kpi green"><div class="k-label">Versi Build</div><div class="k-value" style="font-size:20px">v2026.12</div><div class="k-delta">patch11 · commit lokal</div></div>
    <div class="kpi green"><div class="k-label">Keamanan Sesi</div><div class="k-value" style="font-size:20px">PIN Aktif</div><div class="k-delta">${pinBawaan ? "masih PIN bawaan — ganti!" : "PIN sudah diubah ✓"}</div></div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <h3>⚙️ Antrean Job Multi-Agen</h3>
      <div class="sub">Tugas update materi/soal yang sedang berjalan</div>
      <table class="tbl">
        <thead><tr><th>TUGAS</th><th>AGEN</th><th>STATUS</th></tr></thead>
        <tbody>${tasks.slice(0, 6).map(t => `<tr><td>${esc(t.objek || t.nama || t.id)}</td><td>${esc(t.agen || "auto")}</td><td><span class="st ${t.status === "selesai" ? "st-aktif" : t.status === "proses" ? "st-trial" : "st-kadaluwarsa"}">${String(t.status || "antre").toUpperCase()}</span></td></tr>`).join("")}</tbody>
      </table>
    </div>
    <div class="card">
      <h3>🛡️ Keamanan &amp; Cadangan</h3>
      <div class="sub">Kontrol akses konsol dan perlindungan data</div>
      <div class="audit-list">
        <div class="audit-item"><span class="a-i">🔐</span><span class="a-t">Autentikasi</span><span>PIN2 tahap · sesi tersimpan lokal · percobaan gagal tercatat</span></div>
        <div class="audit-item"><span class="a-i">💾</span><span class="a-t">Cadangan</span><span>Ekspor JSON seluruh data konsol (klik tombol di bawah)</span></div>
        <div class="audit-item"><span class="a-i">🌍</span><span class="a-t">Privasi</span><span>Semua data berada di perangkat — tidak dikirim ke server</span></div>
      </div>
      <div class="toolbar" style="margin-top:12px">
        <button class="btn-primary btn-sm" id="sysBackup">💾 Unduh Cadangan</button>
        <button class="btn-ghost btn-sm" id="sysAuditClear">Bersihkan Jejak Audit</button>
      </div>
    </div>
  </div>
  <div class="sec-cap">Jejak Audit (Audit Trail)</div>
  <div class="card">
    <div class="audit-list" id="auditList">
      ${audit.slice(0, 14).map(a => `<div class="audit-item"><span class="a-t">${esc(a.t)}</span><span class="a-i">${a.i}</span><span>${esc(a.k)} <b>· ${esc(a.a)}</b></span></div>`).join("") || `<div class="empty">Belum ada aktivitas.</div>`}
    </div>
  </div>`;
  $("#sysBackup").addEventListener("click", () => {
    const d = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("edlyn_admin_") === 0) d[k] = JSON.parse(localStorage.getItem(k)); } } catch (e) {}
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }));
    a.download = "edlyn-cadangan-konsol-" + dayStr() + ".json"; a.click();
    logAudit("💾", "Cadangan konsol diunduh"); toast("Cadangan diunduh ✓");
  });
  $("#sysAuditClear").addEventListener("click", () => {
    LS.set(K.audit, []); logAudit("🧹", "Jejak audit dibersihkan"); RENDER.system(); toast("Audit dibersihkan");
  });
};

/* ================= PENGATURAN ================= */
RENDER.settings = function () {
  $("#content").innerHTML = `
  <div class="grid g2">
    <div class="card">
      <h3>🔑 Ganti PIN Akses</h3>
      <div class="sub">PIN menyimpan sesi admin di perangkat ini</div>
      <div class="form-row">
        <div class="fld"><label>PIN baru</label><input id="setPin" type="password" placeholder="PIN baru" maxlength="32"></div>
        <button class="btn-primary" id="setPinBtn" style="flex:0">Simpan PIN</button>
      </div>
    </div>
    <div class="card">
      <h3>💾 Cadangan Data Enterprise</h3>
      <div class="sub">Ekspor/impor seluruh data admin (CRM, PT, jurnal, HRD, tugas…)</div>
      <div class="toolbar">
        <button class="btn-ghost btn-sm" id="expAll">⬇️ Ekspor JSON</button>
        <button class="btn-ghost btn-sm" id="impAll">⬆️ Impor JSON</button>
        <input type="file" id="impFile" accept="application/json" hidden>
        <span class="spacer"></span>
        <button class="btn-danger" id="resetAll" style="padding:8px 12px">Reset data contoh</button>
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h3>ℹ️ Tentang Panel</h3>
    <div class="sub">Enterprise System Management untuk aplikasi Edlyn DG Course</div>
    <p style="font-size:13.5px;line-height:1.8;color:#b9c7e6">
      Panel ini memantau dan mengelola: <b>CRM</b> (pengguna &amp; pilihan mereka), <b>Laporan Perguruan Tinggi</b> (tolok ukur dampak),
      <b>CMS</b> (materi, soal, e-book), <b>Multi-Agen AI</b> (penambah &amp; pembaruan konten otonom), <b>ERP</b> (operasi, PO, inventaris),
      <b>HRD &amp; Payroll</b> (karyawan, gaji, PPh21), <b>Accounting</b> (jurnal, laba-rugi, neraca, arus kas), serta <b>Pajak Indonesia</b>
      (PPN, PPh21/23, PPh final, SPT). Seluruh data tersimpan lokal dan siap disambungkan ke backend/Supabase untuk data lintas perangkat.
    </p>
  </div>`;
  $("#setPinBtn").addEventListener("click", () => {
    const v = $("#setPin").value.trim(); if (v.length < 4) return toast("PIN minimal4 karakter");
    LS.set(K.pin, v); toast("PIN diganti ✓");
  });
  $("#expAll").addEventListener("click", () => {
    const dump = {}; [K.users, K.pt, K.tasks, K.hrd, K.journal, K.po, K.inv, K.pin].forEach(k => dump[k] = LS.get(k, null));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" }));
    a.download = "edlyn-enterprise-backup.json"; a.click(); URL.revokeObjectURL(a.href);
    toast("Cadangan diunduh ✓");
  });
  $("#impAll").addEventListener("click", () => $("#impFile").click());
  $("#impFile").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try { const d = JSON.parse(rd.result); Object.keys(d).forEach(k => { if (d[k] != null) LS.set(k, d[k]); }); toast("Data dipulihkan ✓"); goMod("overview"); }
      catch (err) { toast("File tidak valid"); }
    };
    rd.readAsText(f);
  });
  $("#resetAll").addEventListener("click", () => {
    if (!confirm("Kembalikan semua data admin ke contoh bawaan?")) return;
    [K.users, K.pt, K.tasks, K.hrd, K.journal, K.po, K.inv, K.lic, K.pricing, K.audit].forEach(k => localStorage.removeItem(k));
    toast("Data contoh dipulihkan"); goMod("overview");
  });
};

/* ================= BOOT ================= */
initGate();
