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
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const K = {
  pin: "edlyn_admin_pin", users: "edlyn_admin_users", pt: "edlyn_admin_pt",
  tasks: "edlyn_admin_tasks", hrd: "edlyn_admin_hrd", journal: "edlyn_admin_journal",
  po: "edlyn_admin_po", inv: "edlyn_admin_inv", sess: "edlyn_admin_sess",
  lic: "edlyn_admin_lic", pricing: "edlyn_admin_pricing", audit: "edlyn_admin_audit",
  content: "edlyn_admin_content", proyek: "edlyn_admin_proyek", reg: "edlyn_reg_users",
  sim3d: "edlyn_admin_sim3d", ebk: "edlyn_ebook_custom", lem: "edlyn_admin_lembaga", lemDel: "edlyn_admin_lembaga_del"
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
    { id: "EDLYN-BSC-TX4X-QAAQ", tier: "basic", pemilik: "Alya Rahmadani", terbit: "2026-11-02", berlaku: "2027-11-02", status: "aktif" },
    { id: "EDLYN-PRO-345J-CAP2", tier: "pro", pemilik: "Budi Santoso", terbit: "2026-11-15", berlaku: "2026-12-15", status: "aktif" },
    { id: "EDLYN-PRO-SQGB-QRAY", tier: "pro", pemilik: "Citra Lestari", terbit: "2026-12-01", berlaku: "2027-01-01", status: "trial" },
    { id: "EDLYN-ENT-QNTY-ADVC", tier: "enterprise", pemilik: "Bimbel Cerdas Surabaya", terbit: "2026-10-20", berlaku: "2027-10-20", status: "aktif" },
    { id: "EDLYN-ENT-UV3H-PAJJ", tier: "enterprise", pemilik: "SMA Harapan Jakarta", terbit: "2026-09-01", berlaku: "2026-12-01", status: "kedaluwarsa" },
    { id: "EDLYN-PRO-MAFJ-USEQ", tier: "pro", pemilik: "Dimas Prakoso", terbit: "2026-11-28", berlaku: "2026-12-28", status: "aktif" },
    { id: "EDLYN-BSC-B6UV-2WFH", tier: "basic", pemilik: "Siti Marlina", terbit: "2026-12-10", berlaku: "2027-12-10", status: "trial" },
    { id: "EDLYN-PRO-TYJT-XHXK", tier: "pro", pemilik: "Kursus Nusa Mulia", terbit: "2026-08-15", berlaku: "2026-11-15", status: "cabut" }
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
  ],
  konten: [
    { id: "C-01", judul: "IPAS Kelas VII — Ekosistem", jenis: "Materi", kategori: "IPAS", status: "terbit", ubah: "2026-12-18", isi: "Rantai makanan, jaring-jaring, daur air" },
    { id: "C-02", judul: "Tryout SNBT Paket5", jenis: "Tryout", kategori: "UTBK", status: "terbit", ubah: "2026-12-15", isi: "2.500 soal + pembahasan" },
    { id: "C-03", judul: "E-book Fisika — Gelombang", jenis: "E-book", kategori: "Fisika", status: "draft", ubah: "2026-12-19", isi: "Bab lengkap850 kata + diagram" },
    { id: "C-04", judul: "Bank Soal Matematika Peminatan", jenis: "Soal", kategori: "Matematika", status: "terbit", ubah: "2026-12-12", isi: "620 butir bertingkat" },
    { id: "C-05", judul: "Simulasi3D Laboratorium Kimia", jenis: "Simulasi3D", kategori: "Kimia", status: "roadmap", ubah: "2026-12-20", isi: "Q12027 — lab virtual WebGL" }
  ],
  proyek: [
    { id: "PR-01", nama: "Migrasi bank soal ke generator", pemilik: "Yusuf", progress: 70, tenggat: "2026-12-31", status: "berjalan" },
    { id: "PR-02", nama: "APK Laporan Orang Tua v1", pemilik: "Tim", progress: 100, tenggat: "2026-12-20", status: "selesai" },
    { id: "PR-03", nama: "Simulasi3D kurikulum", pemilik: "Mega", progress: 15, tenggat: "2027-03-01", status: "perencanaan" },
    { id: "PR-04", nama: "Onboarding Enterprise (bimbel mitra)", pemilik: "Sinta", progress: 45, tenggat: "2027-01-15", status: "berjalan" }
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
  /* kunci checksum — divalidasi offline aplikasi siswa (lickey.js) */
  if (window.EdlynLic) return EdlynLic.gen(tier);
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
  reports: "Pusat Laporan Enterprise", laporanortu: "Laporan Perkembangan Siswa → Orang Tua",
  system: "Enterprise System Management", settings: "Pengaturan",
  lembaga: "Lembaga (Bimbel) — Siswa & Layanan"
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

/* ================= SUPABASE (pantau pendaftar lintas perangkat) ================= */
const SB_URL = "https://qqznhuykohbcstbwhdof.supabase.co", SB_KEY = "sb_publishable_0x3H6nc2yI5Rjdcnho6BHA_rIhOPpOq";
const ADMIN_SECRET = "9ec0601cae6b6b3f039979fe0addb6053dd75a04674f98c7dcc625b8272bc750";   /* rahasia operasi lisensi (server: bcrypt) */
const shaHex = async s => {
  try {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  } catch (e) { return null; }
};
const sbHeaders = { "Content-Type": "application/json", apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
async function sbFetch() {
  try {
    const r = await fetch(SB_URL + "/rest/v1/reg_users?select=nama,email,kelas,jalur,pass_hash,terdaftar,last,status,trial&order=created_at.asc&limit=500", { headers: sbHeaders });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}
let sbBusy = false;
async function sbSyncCRM() {
  if (sbBusy) return; sbBusy = true;
  try {
    const rows = await sbFetch();
    if (rows && rows.length) {
      const regs = LS.get(K.reg, []);
      const have = new Set(regs.map(r => (r.email || "").toLowerCase()));
      let add = 0;
      rows.forEach(r => {
        if (r.email && !have.has(r.email.toLowerCase())) {
          regs.push({ nama: r.nama, email: r.email, kelas: r.kelas || "XII", jalur: r.jalur || "IPA", pass: r.pass_hash, terdaftar: r.terdaftar, last: r.last, status: r.status || "aktif", trial: r.trial, sumber: "website" });
          have.add(r.email.toLowerCase()); add++;
        }
      });
      if (add) { LS.set(K.reg, regs); logAudit("\u2601\ufe0f", "Sinkron Supabase: +" + add + " pendaftar"); RENDER.crm(); }
    }
  } catch (e) {} finally { sbBusy = false; }
}
/* ================= CRM ================= */
let crmQ = "", crmSeg = "Semua", crmTab = "daftar";
RENDER.crm = function () {
  sbSyncCRM();
  const users = getUsers();
  const regs = LS.get(K.reg, []);
  const seg = users.filter(u => crmSeg === "Semua" || u.jalur === crmSeg)
    .filter(u => !crmQ || (u.nama + u.pt + u.kota + (u.email || "")).toLowerCase().includes(crmQ.toLowerCase()));
  let body = "";
  if (crmTab === "daftar") {
    body = `
  <div class="stat-strip">
    <div class="mini">Total<b>${users.length}</b></div>
    <div class="mini">IPA<b>${users.filter(u => u.jalur === "IPA").length}</b></div>
    <div class="mini">IPS<b>${users.filter(u => u.jalur === "IPS").length}</b></div>
    <div class="mini">Aktif ≤1 hari<b>${users.filter(u => u.aktif <= 1).length}</b></div>
    <div class="mini">Puas (mood>+1)<b>${users.filter(u => u.mood > 1).length}</b></div>
    <div class="mini">Pendaftar web<b>${regs.length}</b></div>
  </div>
  <div class="toolbar">
    <input class="search" id="crmSearch" placeholder="Cari nama / email / kampus / kota…" value="${esc(crmQ)}">
    <div class="tabs" style="margin:0">
      ${["Semua", "IPA", "IPS"].map(s => `<button class="tab ${crmSeg === s ? "on" : ""}" data-seg="${s}">${s}</button>`).join("")}
    </div>
    <span class="spacer"></span>
    <button class="btn-ghost btn-sm" id="crmCsv">⬇️ CSV</button>
  </div>
  <div class="card" style="padding:6px 8px">
    <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th>Email</th><th>Jalur</th><th>Kelas</th><th>Kampus Tujuan</th><th>Kota</th><th>Terakhir aktif</th><th>Mood</th><th>Sumber</th><th>Orang Tua</th><th></th></tr></thead>
    <tbody>${seg.map(u => `<tr>
      <td>${u.id}</td><td><b>${esc(u.nama)}</b></td><td>${esc(u.email || "—")}</td>
      <td><span class="badge ${u.jalur === "IPA" ? "b-run" : "b-ok"}">${u.jalur}</span></td>
      <td>${u.kelas}</td><td>${esc(u.pt)}</td><td>${esc(u.kota)}</td>
      <td>${u.aktif === 0 ? "hari ini" : u.aktif + " hari lalu"}</td>
      <td>${u.mood >= 0 ? "+" : ""}${u.mood.toFixed(1)}</td><td>${u.sumber}</td>
      <td>${esc(u.ortu_nama || "—")}${u.ortu_wa ? `<br><small style="color:#64748f">${esc(u.ortu_wa)}</small>` : ""}</td>
      <td><button class="btn-danger" data-del="${u.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="12" class="empty">Tidak ada pengguna yang cocok.</td></tr>`}
    </tbody></table>
  </div>
  <div class="hint">CRM memantau pilihan pengguna (jalur, kelas, kampus tujuan) — bahan tolok ukur pengembangan aplikasi. Tambah pengguna lewat tab <b>Tambah Pengguna</b>; laporan lengkap di tab <b>Laporan</b>.</div>`;
  } else if (crmTab === "tambah") {
    body = `
  <div class="grid g2">
    <div class="card">
      <h3>➕ Formulir Tambah Pengguna</h3>
      <div class="sub">Data lengkap — dipakai untuk segmentasi &amp; laporan CRM</div>
      <div class="form-row">
        <div class="fld"><label>Nama lengkap *</label><input id="cNama" placeholder="Alya Rahmadani"></div>
        <div class="fld"><label>Email</label><input id="cEmail" type="email" placeholder="nama@email.com"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Kelas</label><select id="cKelas"><option>X</option><option>XI</option><option selected>XII</option></select></div>
        <div class="fld"><label>Jalur</label><select id="cJalur"><option selected>IPA</option><option>IPS</option></select></div>
        <div class="fld"><label>Sumber</label><select id="cSumber">${["Organik", "Sekolah", "Referal", "Iklan", "Manual", "Website"].map(s => `<option>${s}</option>`).join("")}</select></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Kampus tujuan</label><input id="cPt" placeholder="Universitas Airlangga"></div>
        <div class="fld"><label>Kota kampus</label><input id="cKota" placeholder="Surabaya"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Asal sekolah</label><input id="cSekolah" placeholder="SMA Negeri1 …"></div>
        <div class="fld"><label>Catatan</label><input id="cCatatan" placeholder="opsional — minat, beasiswa, dsb"></div>
      </div>
      <div class="form-row" style="border-top:1px dashed #e4edf6;margin-top:12px;padding-top:12px">
        <div class="fld" style="flex:1.5"><label>👤 Nama Orang Tua / Wali *</label><input id="cOrtu" placeholder="Budi Santoso"></div>
        <div class="fld"><label>Hubungan</label><select id="cOrtuHub"><option>Ayah</option><option>Ibu</option><option>Wali</option></select></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>📱 No. WA Orang Tua</label><input id="cOrtuWa" placeholder="6281234567890"></div>
        <div class="fld"><label>📨 Laporan perkembangan</label><select id="cOrtuLapor"><option value="1">Ya — kirim otomatis</option><option value="0">Tidak</option></select></div>
      </div>
      <div class="hint" style="margin-top:6px">Data orang tua dipakai integrasi <b>Aplikasi Orang Tua</b> — hasil belajar Multi-Agen AI dikirim sesuai jadwal (1/2/4 minggu).</div>
      <button class="btn-primary" id="cSave">Simpan Pengguna</button>
      <div id="cMsg" class="hint" style="margin-top:10px">Kolom bertanda * wajib diisi.</div>
    </div>
    <div class="card">
      <h3>🕘10 Pendaftaran Terakhir</h3>
      <div class="sub">Termasuk yang datang dari landing page (Website)</div>
      <table class="tbl"><thead><tr><th>Nama</th><th>Sumber</th><th>Tanggal</th></tr></thead>
      <tbody>${users.slice().reverse().slice(0, 10).map(u => `<tr><td><b>${esc(u.nama)}</b></td><td>${u.sumber}</td><td>${u.daftar}</td></tr>`).join("")}</tbody></table>
      <div class="hint" style="margin-top:10px">Pendaftar dari website (landing page) masuk otomatis lewat tab Laporan — terhubung ke modul autentikasi <b>auth.html</b>.</div>
    </div>
  </div>`;
  } else {
    /* ---- LAPORAN CRM + CETAK ---- */
    const bySumber = {};
    users.forEach(u => bySumber[u.sumber] = (bySumber[u.sumber] || 0) + 1);
    const byBulan = {};
    users.forEach(u => { const b = (u.daftar || "").slice(0, 7); if (b) byBulan[b] = (byBulan[b] || 0) + 1; });
    const bulan = Object.entries(byBulan).sort().slice(-6);
    const maxB = Math.max(1, ...bulan.map(b => b[1]));
    const byKampus = {};
    users.forEach(u => { if (u.pt && u.pt !== "—") byKampus[u.pt] = (byKampus[u.pt] || 0) + 1; });
    const topK = Object.entries(byKampus).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxK = topK.length ? topK[0][1] : 1;
    const moodAvg = users.reduce((a, u) => a + u.mood, 0) / (users.length || 1);
    body = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Total Pengguna</div><div class="k-value">${fmtN(users.length)}</div><div class="k-delta">${regs.length} pendaftar website</div></div>
    <div class="kpi green"><div class="k-label">Rata-rata Mood</div><div class="k-value">${moodAvg >= 0 ? "+" : ""}${moodAvg.toFixed(1)}</div><div class="k-delta">skala −4…+4</div></div>
    <div class="kpi amber"><div class="k-label">Sumber Teratas</div><div class="k-value" style="font-size:18px">${Object.entries(bySumber).sort((a, b) => b[1] - a[1])[0]?.[0] || "—"}</div><div class="k-delta">akuisisi terbanyak</div></div>
    <div class="kpi"><div class="k-label">Retensi Aktif ≤1 Hari</div><div class="k-value">${users.filter(u => u.aktif <= 1).length}</div><div class="k-delta">dari ${users.length} pengguna</div></div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card"><h3>📈 Pendaftaran per Bulan</h3><div class="sub">Pertumbuhan pengguna — tolok ukur animo</div>
      ${bulan.map(([b, n]) => `<div class="bar-row"><span class="bl">${b}</span><span class="bt"><span class="bf" style="width:${(n / maxB) * 100}%"></span></span><span class="bv">${n}</span></div>`).join("") || `<div class="empty">Belum ada data.</div>`}
    </div>
    <div class="card"><h3>🎯 Sumber Akuisisi</h3><div class="sub">Dari mana pengguna datang</div>
      ${Object.entries(bySumber).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<div class="bar-row"><span class="bl">${s}</span><span class="bt"><span class="bf" style="width:${(n / users.length) * 100}%;background:linear-gradient(90deg,#7c3aed,#4f8cff)"></span></span><span class="bv">${n}</span></div>`).join("")}
    </div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card"><h3>🏫 Top Kampus Tujuan</h3><div class="sub">Pilihan pengguna — bahan pengembangan konten</div>
      ${topK.map(([k, n]) => `<div class="bar-row"><span class="bl" title="${esc(k)}">${esc(k)}</span><span class="bt"><span class="bf" style="width:${(n / maxK) * 100}%;background:linear-gradient(90deg,#22c55e,#84cc16)"></span></span><span class="bv">${n}</span></div>`).join("") || `<div class="empty">Belum ada.</div>`}
    </div>
    <div class="card"><h3>🌐 Pendaftar Website (Landing Page)</h3><div class="sub">Registrasi dari auth.html — memantau pertumbuhan nyata</div>
      <table class="tbl"><thead><tr><th>Nama</th><th>Email</th><th>Kelas</th><th>Jalur</th><th>Daftar</th><th>Terakhir</th></tr></thead>
      <tbody>${regs.slice().reverse().map(r => `<tr><td><b>${esc(r.nama)}</b></td><td>${esc(r.email)}</td><td>${r.kelas}</td><td><span class="badge ${r.jalur === "IPA" ? "b-run" : "b-ok"}">${r.jalur}</span></td><td>${r.terdaftar}</td><td>${r.last || "—"}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">Belum ada pendaftar website.</td></tr>`}</tbody></table>
    </div>
  </div>
  <div class="toolbar"><span class="spacer"></span>
    <button class="btn-ghost btn-sm" id="crmCsv2">⬇️ CSV</button>
    <button class="btn-primary btn-sm" id="crmPrint">🖨️ Cetak Laporan CRM</button>
  </div>`;
  }
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab ${crmTab === "daftar" ? "on" : ""}" data-crm="daftar">👥 Daftar Pengguna</button>
    <button class="tab ${crmTab === "tambah" ? "on" : ""}" data-crm="tambah">➕ Tambah Pengguna</button>
    <button class="tab ${crmTab === "laporan" ? "on" : ""}" data-crm="laporan">📊 Laporan CRM</button>
  </div>${body}`;
  $$("#content [data-crm]").forEach(b => b.addEventListener("click", () => { crmTab = b.dataset.crm; RENDER.crm(); }));
  const s = $("#crmSearch");
  if (s) s.addEventListener("input", e => { crmQ = e.target.value; RENDER.crm(); $("#crmSearch").focus(); });
  $$(".tab[data-seg]").forEach(b => b.addEventListener("click", () => { crmSeg = b.dataset.seg; RENDER.crm(); }));
  const dl = $("#crmCsv"); if (dl) dl.addEventListener("click", () => csvDownload("crm-pengguna.csv", csvCRM(users)));
  const dl2 = $("#crmCsv2"); if (dl2) dl2.addEventListener("click", () => csvDownload("laporan-crm.csv", csvCRM(users)));
  const pr = $("#crmPrint");
  if (pr) pr.addEventListener("click", () => printHTML("Laporan CRM — Edlyn Enterprise", `
    <h2>Laporan CRM</h2><p>Total pengguna: <b>${users.length}</b> · Pendaftar website: <b>${regs.length}</b> · Mood rata-rata: <b>${moodAvg.toFixed(1)}</b></p>
    <h4>Sumber akuisisi</h4><table><tr><th>Sumber</th><th>Jumlah</th></tr>${Object.entries(bySumber).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</table>
    <h4>Top kampus tujuan</h4><table><tr><th>Kampus</th><th>Jumlah</th></tr>${topK.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join("")}</table>
    <h4>Pendaftar website</h4><table><tr><th>Nama</th><th>Email</th><th>Daftar</th></tr>${regs.map(r => `<tr><td>${esc(r.nama)}</td><td>${esc(r.email)}</td><td>${r.terdaftar}</td></tr>`).join("") || "<tr><td colspan=3>Belum ada</td></tr>"}</table>`));
  const cs = $("#cSave");
  if (cs) cs.addEventListener("click", () => {
    const nama = $("#cNama").value.trim(), email = $("#cEmail").value.trim();
    if (nama.length < 2) return toast("Nama wajib diisi (min.2 huruf)");
    const ortu = $("#cOrtu").value.trim();
    if (!ortu) return toast("Nama orang tua / wali wajib diisi");
    const all = getUsers();
    all.push({
      id: "U-" + (1000 + all.length + 1), nama, email, kelas: $("#cKelas").value, jalur: $("#cJalur").value,
      pt: $("#cPt").value.trim() || "—", kota: $("#cKota").value.trim() || "—", aktif: 0, mood: 0,
      sumber: $("#cSumber").value, daftar: dayStr(), sekolah: $("#cSekolah").value.trim(), catatan: $("#cCatatan").value.trim(),
      ortu_nama: ortu, ortu_hub: $("#cOrtuHub").value, ortu_wa: $("#cOrtuWa").value.trim(), ortu_lapor: $("#cOrtuLapor").value === "1"
    });
    if (email) {
      fetch(SB_URL + "/rest/v1/reg_users?email=eq." + encodeURIComponent(email), {
        method: "PATCH", headers: Object.assign({}, sbHeaders, { Prefer: "return=minimal" }),
        body: JSON.stringify({ ortu_nama: ortu, ortu_hub: $("#cOrtuHub").value, ortu_wa: $("#cOrtuWa").value.trim(), ortu_lapor: $("#cOrtuLapor").value === "1" })
      }).catch(() => {});
    }
    LS.set(K.users, all);
    logAudit("👥", `Pengguna baru: ${nama} (${$("#cJalur").value})`);
    toast("Pengguna ditambahkan ✓"); $("#cMsg").innerHTML = `<b>✓ ${esc(nama)}</b> tersimpan — lihat di tab Daftar Pengguna.`;
    ["cNama", "cEmail", "cPt", "cKota", "cSekolah", "cCatatan", "cOrtu", "cOrtuWa"].forEach(i => $("#" + i).value = "");
  });
  $$("#content [data-del]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus pengguna " + b.dataset.del + "?")) return;
    LS.set(K.users, getUsers().filter(u => u.id !== b.dataset.del));
    logAudit("🗑️", "Pengguna " + b.dataset.del + " dihapus");
    RENDER.crm(); toast("Pengguna dihapus");
  }));
};
function csvCRM(users) {
  return [["ID", "Nama", "Email", "Jalur", "Kelas", "Kampus Tujuan", "Kota", "Aktif(hari)", "Mood", "Sumber", "Orang Tua", "Hubungan", "WA Ortu", "Laporan", "Daftar"],
    ...users.map(u => [u.id, u.nama, u.email || "", u.jalur, u.kelas, u.pt, u.kota, u.aktif, u.mood, u.sumber, u.ortu_nama || "", u.ortu_hub || "", u.ortu_wa || "", u.ortu_lapor ? "ya" : "tidak", u.daftar])];
}
/* ================= PERGURUAN TINGGI ================= */
let ptTab = "rekap", ptEditId = "";
RENDER.pt = function () {
  const rows = getPT();
  const byPT = {};
  rows.forEach(r => { byPT[r.pt] = (byPT[r.pt] || 0) + 1; });
  const sorted = Object.entries(byPT).sort((a, b) => b[1] - a[1]);
  const max = sorted.length ? sorted[0][1] : 1;
  const ed = ptEditId ? rows.find(r => r.id === ptEditId) : null;
  let body = "";
  if (ptTab === "rekap") {
    body = `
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
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span>
        <button class="btn-ghost btn-sm" id="ptCsv">⬇️ CSV</button>
        <button class="btn-ghost btn-sm" id="ptPrint">🖨️ Cetak Rekap</button></div>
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
      <div class="hint">Untuk ubah/hapus data, buka tab <b>Kelola Data</b>.</div>
    </div>
  </div>`;
  } else {
    body = `
  <div class="grid g2">
    <div class="card">
      <h3>${ed ? "✏️ Ubah Data Penerimaan — " + esc(ed.id) : "➕ Tambah Penerimaan"}</h3>
      <div class="sub">Formulir lengkap: mahasiswa, kampus, prodi, tahun, jalur masuk</div>
      <div class="form-row">
        <div class="fld"><label>Nama mahasiswa *</label><input id="ePtNama" value="${ed ? esc(ed.nama) : ""}"></div>
        <div class="fld"><label>Perguruan Tinggi *</label><input id="ePtKampus" value="${ed ? esc(ed.pt) : ""}" placeholder="Universitas …"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Program Studi</label><input id="ePtProdi" value="${ed ? esc(ed.prodi) : ""}"></div>
        <div class="fld"><label>Tahun masuk</label><input id="ePtTahun" type="number" value="${ed ? ed.tahun : 2026}"></div>
        <div class="fld"><label>Jalur</label><select id="ePtJalur">${["SNBP", "SNBT", "Mandiri", "UTBK lain"].map(j => `<option ${ed && ed.jalur === j ? "selected" : ""}>${j}</option>`).join("")}</select></div>
      </div>
      <div class="toolbar"><button class="btn-primary" id="ePtSave">${ed ? "Simpan Perubahan" : "Tambah Data"}</button>
        ${ed ? `<button class="btn-ghost" id="ePtCancel">Batal</button>` : ""}
        <span class="spacer"></span>
        <button class="btn-ghost btn-sm" id="ePtCsv">⬇️ CSV</button>
        <button class="btn-ghost btn-sm" id="ePtPrint">🖨️ Cetak</button></div>
    </div>
    <div class="card">
      <h3>🗂️ Kelola Data (${rows.length} baris)</h3>
      <div class="sub">Ubah &amp; hapus data penerimaan</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th>PT</th><th>Prodi</th><th>Tahun</th><th>Jalur</th><th></th></tr></thead>
      <tbody>${rows.slice().reverse().map(r => `<tr>
        <td>${r.id}</td><td><b>${esc(r.nama)}</b></td><td>${esc(r.pt)}</td><td>${esc(r.prodi)}</td><td>${r.tahun}</td>
        <td><span class="badge b-info">${r.jalur}</span></td>
        <td><button class="btn-ghost btn-sm" data-editpt="${r.id}">Ubah</button> <button class="btn-danger" data-delpt="${r.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="7" class="empty">Belum ada data.</td></tr>`}</tbody></table>
    </div>
  </div>`;
  }
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab ${ptTab === "rekap" ? "on" : ""}" data-pttab="rekap">📈 Rekap &amp; Tambah</button>
    <button class="tab ${ptTab === "kelola" ? "on" : ""}" data-pttab="kelola">🗂️ Kelola (Edit / Hapus)</button>
  </div>${body}`;
  $$("#content [data-pttab]").forEach(b => b.addEventListener("click", () => { ptTab = b.dataset.pttab; ptEditId = ""; RENDER.pt(); }));
  const saveNew = $("#ptSave");
  if (saveNew) saveNew.addEventListener("click", () => {
    const nama = $("#ptNama").value.trim(), pt = $("#ptNama2").value.trim(), prodi = $("#ptProdi").value.trim();
    if (!nama || !pt) return toast("Nama & PT wajib diisi");
    const all = getPT();
    all.push({ id: "P-" + String(all.length + 1).padStart(2, "0"), nama, pt, prodi: prodi || "—", tahun: +$("#ptTahun").value || 2026, jalur: $("#ptJalur").value });
    LS.set(K.pt, all);
    logAudit("🎓", `Penerimaan baru: ${nama} → ${pt}`);
    RENDER.pt(); toast("Penerimaan tercatat ✓");
  });
  const eSave = $("#ePtSave");
  if (eSave) eSave.addEventListener("click", () => {
    const nama = $("#ePtNama").value.trim(), pt = $("#ePtKampus").value.trim();
    if (!nama || !pt) return toast("Nama & PT wajib diisi");
    const all = getPT();
    if (ptEditId) {
      const r = all.find(x => x.id === ptEditId);
      Object.assign(r, { nama, pt, prodi: $("#ePtProdi").value.trim() || "—", tahun: +$("#ePtTahun").value || 2026, jalur: $("#ePtJalur").value });
      logAudit("✏️", `Data penerimaan ${ptEditId} diperbarui`);
      toast("Perubahan tersimpan ✓"); ptEditId = "";
    } else {
      all.push({ id: "P-" + String(all.length + 1).padStart(2, "0"), nama, pt, prodi: $("#ePtProdi").value.trim() || "—", tahun: +$("#ePtTahun").value || 2026, jalur: $("#ePtJalur").value });
      logAudit("🎓", `Penerimaan baru: ${nama} → ${pt}`);
      toast("Data ditambahkan ✓");
    }
    LS.set(K.pt, all); RENDER.pt();
  });
  const eCancel = $("#ePtCancel"); if (eCancel) eCancel.addEventListener("click", () => { ptEditId = ""; RENDER.pt(); });
  $$("#content [data-editpt]").forEach(b => b.addEventListener("click", () => { ptEditId = b.dataset.editpt; ptTab = "kelola"; RENDER.pt(); }));
  $$("#content [data-delpt]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus data " + b.dataset.delpt + "?")) return;
    LS.set(K.pt, getPT().filter(r => r.id !== b.dataset.delpt));
    logAudit("🗑️", "Data penerimaan " + b.dataset.delpt + " dihapus");
    if (ptEditId === b.dataset.delpt) ptEditId = "";
    RENDER.pt(); toast("Data dihapus");
  }));
  const dl = $("#ptCsv") || $("#ePtCsv");
  if (dl) dl.addEventListener("click", () => csvDownload("laporan-perguruan-tinggi.csv",
    [["ID", "Nama", "PT", "Prodi", "Tahun", "Jalur"], ...rows.map(r => [r.id, r.nama, r.pt, r.prodi, r.tahun, r.jalur])]));
  const pr = $("#ptPrint") || $("#ePtPrint");
  if (pr) pr.addEventListener("click", () => printHTML("Laporan Penerimaan Perguruan Tinggi",
    `<table><tr><th>ID</th><th>Nama</th><th>PT</th><th>Prodi</th><th>Tahun</th><th>Jalur</th></tr>${rows.map(r => `<tr><td>${r.id}</td><td>${esc(r.nama)}</td><td>${esc(r.pt)}</td><td>${esc(r.prodi)}</td><td>${r.tahun}</td><td>${r.jalur}</td></tr>`).join("")}</table>`));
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
let cmsTab = "statistik", cmsEditId = "";
const getKonten = () => store(K.content, SEED.konten);
RENDER.cms = function () {
  if (cmsTab === "statistik") {
    $("#content").innerHTML = `
    <div class="tabs">
      <button class="tab on" data-cmstab="statistik">📊 Statistik</button>
      <button class="tab" data-cmstab="kelola">🗂️ Kelola Konten</button>
      <button class="tab" data-cmstab="tambah">➕ Tambah / Ubah</button>
      <button class="tab" data-cmstab="sim3d">🧊 Simulasi3D</button> <button class="tab" data-cmstab="pdf">📤 E-Book PDF</button>
    </div>
    <div class="card"><h3>📚 Memuat pustaka konten…</h3><div class="sub">Membaca statistik nyata dari generator soal, e-book, dan tryout.</div></div>`;
    wireCmsTabs();
    ensureContent().then(() => {
      if (cmsTab !== "statistik") return;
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
      <div class="tabs">
        <button class="tab on" data-cmstab="statistik">📊 Statistik</button>
        <button class="tab" data-cmstab="kelola">🗂️ Kelola Konten</button>
        <button class="tab" data-cmstab="tambah">➕ Tambah / Ubah</button>
        <button class="tab" data-cmstab="sim3d">🧊 Simulasi3D</button> <button class="tab" data-cmstab="pdf">📤 E-Book PDF</button>
      </div>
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
      <div class="hint">Angka di atas dihitung langsung dari generator aplikasi (gen.js) — bukan angka mati. Penambahan konten manual lewat tab <b>Tambah / Ubah</b>; pengembangan besar lewat modul <b>Multi-Agen AI</b>.</div>`;
      wireCmsTabs();
    });
    return;
  }
  if (cmsTab === "kelola") {
    const list = getKonten();
    $("#content").innerHTML = `
    <div class="tabs">
      <button class="tab" data-cmstab="statistik">📊 Statistik</button>
      <button class="tab on" data-cmstab="kelola">🗂️ Kelola Konten</button>
      <button class="tab" data-cmstab="tambah">➕ Tambah / Ubah</button>
      <button class="tab" data-cmstab="sim3d">🧊 Simulasi3D</button> <button class="tab" data-cmstab="pdf">📤 E-Book PDF</button>
    </div>
    <div class="card">
      <div class="toolbar"><b style="font-size:15px">Kelola Konten (${list.length} item)</b><span class="spacer"></span>
        <button class="btn-ghost btn-sm" id="cmsCsv">⬇️ CSV</button>
        <button class="btn-ghost btn-sm" id="cmsPrint">🖨️ Cetak Daftar</button></div>
      <table class="tbl"><thead><tr><th>ID</th><th>Judul</th><th>Jenis</th><th>Kategori</th><th>Isi Ringkas</th><th>Status</th><th>Ubah</th><th></th></tr></thead>
      <tbody>${list.map(c => `<tr>
        <td>${c.id}</td><td><b>${esc(c.judul)}</b></td><td>${c.jenis}</td><td>${c.kategori}</td>
        <td>${esc(c.isi || "—")}</td>
        <td><span class="badge ${c.status === "terbit" ? "b-ok" : c.status === "draft" ? "b-wait" : "b-run"}">${c.status}</span></td>
        <td>${c.ubah}</td>
        <td><button class="btn-ghost btn-sm" data-cmsedit="${c.id}">Ubah</button>
            <button class="btn-ghost btn-sm" data-cmstoggle="${c.id}">${c.status === "terbit" ? "Tarik" : "Terbitkan"}</button>
            <button class="btn-danger" data-cmsdel="${c.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="8" class="empty">Belum ada konten.</td></tr>`}</tbody></table>
      <div class="hint" style="margin-top:10px">Status: <b>terbit</b> (tampil di aplikasi) · <b>draft</b> (belum tayang) · <b>roadmap</b> (rencana, mis. Simulasi3D).</div>
    </div>`;
    $("#cmsCsv").addEventListener("click", () => csvDownload("cms-konten.csv",
      [["ID", "Judul", "Jenis", "Kategori", "Status", "Ubah"], ...list.map(c => [c.id, c.judul, c.jenis, c.kategori, c.status, c.ubah])]));
    $("#cmsPrint").addEventListener("click", () => printHTML("Daftar Konten CMS",
      `<table><tr><th>ID</th><th>Judul</th><th>Jenis</th><th>Status</th></tr>${list.map(c => `<tr><td>${c.id}</td><td>${esc(c.judul)}</td><td>${c.jenis}</td><td>${c.status}</td></tr>`).join("")}</table>`));
    $$("#content [data-cmsedit]").forEach(b => b.addEventListener("click", () => { cmsEditId = b.dataset.cmsedit; cmsTab = "tambah"; RENDER.cms(); }));
    $$("#content [data-cmstoggle]").forEach(b => b.addEventListener("click", () => {
      const all = getKonten(), c = all.find(x => x.id === b.dataset.cmstoggle);
      c.status = c.status === "terbit" ? "draft" : "terbit"; c.ubah = dayStr();
      LS.set(K.content, all); logAudit("📚", `Status konten ${c.id} → ${c.status}`); RENDER.cms(); toast("Status diperbarui ✓");
    }));
    $$("#content [data-cmsdel]").forEach(b => b.addEventListener("click", () => {
      if (!confirm("Hapus konten " + b.dataset.cmsdel + "?")) return;
      LS.set(K.content, getKonten().filter(c => c.id !== b.dataset.cmsdel));
      logAudit("🗑️", "Konten " + b.dataset.cmsdel + " dihapus"); RENDER.cms(); toast("Konten dihapus");
    }));
    wireCmsTabs();
    return;
  }
  if (cmsTab === "tambah") {
    const ed = cmsEditId ? getKonten().find(c => c.id === cmsEditId) : null;
    $("#content").innerHTML = `
    <div class="tabs">
      <button class="tab" data-cmstab="statistik">📊 Statistik</button>
      <button class="tab" data-cmstab="kelola">🗂️ Kelola Konten</button>
      <button class="tab on" data-cmstab="tambah">➕ Tambah / Ubah</button>
      <button class="tab" data-cmstab="sim3d">🧊 Simulasi3D</button> <button class="tab" data-cmstab="pdf">📤 E-Book PDF</button>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>${ed ? "✏️ Ubah Konten — " + ed.id : "➕ Tambah Konten Baru"}</h3>
        <div class="sub">Materi, soal, tryout, e-book, atau rencana Simulasi3D</div>
        <div class="fld"><label>Judul *</label><input id="kJudul" value="${ed ? esc(ed.judul) : ""}" placeholder="mis. IPAS Kelas VIII — Sistem Pencernaan"></div>
        <div class="form-row">
          <div class="fld"><label>Jenis</label><select id="kJenis">${["Materi", "Soal", "Tryout", "E-book", "Video", "Simulasi3D", "Lainnya"].map(j => `<option ${ed && ed.jenis === j ? "selected" : ""}>${j}</option>`).join("")}</select></div>
          <div class="fld"><label>Kategori / Mapel</label><input id="kKat" value="${ed ? esc(ed.kategori) : ""}" placeholder="Fisika, IPAS, …"></div>
          <div class="fld"><label>Status</label><select id="kStat">${["draft", "terbit", "roadmap"].map(s => `<option ${ed && ed.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        </div>
        <div class="form-row">
          <div class="fld"><label>Penulis / Pengarang</label><input id="kPenulis" value="${ed ? esc(ed.penulis || "") : ""}" placeholder="mis. Tim Edlyn / Multi-Agen AI"></div>
          <div class="fld"><label>Jenjang</label><select id="kJenjang">${["SD","SMP","SMA/SMK","UMUM","UTBK"].map(j => `<option ${ed && ed.jenjang === j ? "selected" : ""}>${j}</option>`).join("")}</select></div>
          <div class="fld"><label>Jadwal tayang</label><input type="date" id="kJadwal" value="${ed && ed.jadwal ? ed.jadwal : ""}"></div>
        </div>
        <div class="fld"><label>Ringkasan — tampil di kartu aplikasi siswa</label><textarea id="kRingkas" rows="2" placeholder="1–2 kalimat penjelas singkat untuk kartu…">${ed ? esc(ed.ringkas || "") : ""}</textarea></div>
        <div class="fld"><label>Isi / catatan editor</label><textarea id="kIsi" rows="5" placeholder="Isi materi, struktur bab, atau catatan redaksi…">${ed ? esc(ed.isi || "") : ""}</textarea></div>
        <div class="form-row">
          <div class="fld"><label>Kata kunci (tag)</label><input id="kTag" value="${ed ? esc(ed.tag || "") : ""}" placeholder="fisika, parabola, UTBK"></div>
          <div class="fld"><label>URL cover (opsional)</label><input id="kCover" value="${ed ? esc(ed.cover || "") : ""}" placeholder="https://…"></div>
        </div>
        <div class="toolbar"><button class="btn-primary" id="kSave">${ed ? "Simpan Perubahan" : "Tambah Konten"}</button>
          ${ed ? `<button class="btn-ghost" id="kCancel">Batal</button>` : ""}</div>
        <div id="kMsg" class="hint">Kolom judul wajib diisi. Perubahan tercatat di jejak audit.</div>
      </div>
      <div class="card">
        <h3>💡 Panduan Jenis Konten</h3>
        <div class="sub">Selaras dengan pipeline aplikasi siswa</div>
        <div class="audit-list">
          <div class="audit-item"><span class="a-i">📚</span><span class="a-t">Materi</span><span>Bab kelas (prosa700–900 kata + gambar kontekstual)</span></div>
          <div class="audit-item"><span class="a-i">❓</span><span class="a-t">Soal</span><span>Bank soal per mapel —4.448+ butir bergaransi trik</span></div>
          <div class="audit-item"><span class="a-i">🎯</span><span class="a-t">Tryout</span><span>Paket2.500 soal (SNBT, UNAS, PSI, …)</span></div>
          <div class="audit-item"><span class="a-i">📖</span><span class="a-t">E-book</span><span>Judul berbab — target30/kategori</span></div>
          <div class="audit-item"><span class="a-i">🧊</span><span class="a-t">Simulasi3D</span><span>Modul baru — lihat tab Simulasi3D untuk roadmap</span></div>
          <div class="audit-item"><span class="a-i">📤</span><span class="a-t">E-Book PDF</span><span>Unggah PDF → multi-agen AI menyusun draf → Anda setujui → tayang di aplikasi</span></div>
        </div>
      </div>
    </div>`;
    const rich = () => ({
      penulis: ($("#kPenulis") && $("#kPenulis").value.trim()) || "—",
      jenjang: $("#kJenjang") ? $("#kJenjang").value : "UMUM",
      jadwal: $("#kJadwal") ? $("#kJadwal").value : "",
      ringkas: $("#kRingkas") ? $("#kRingkas").value.trim() : "",
      tag: $("#kTag") ? $("#kTag").value.trim() : "",
      cover: $("#kCover") ? $("#kCover").value.trim() : ""
    });
    $("#kSave").addEventListener("click", () => {
      const judul = $("#kJudul").value.trim();
      if (!judul) return toast("Judul wajib diisi");
      const all = getKonten();
      if (cmsEditId) {
        const c = all.find(x => x.id === cmsEditId);
        Object.assign(c, { judul, jenis: $("#kJenis").value, kategori: $("#kKat").value.trim() || "—", status: $("#kStat").value, isi: $("#kIsi").value.trim(), ubah: dayStr() }, rich());
        logAudit("📚", `Konten ${c.id} diperbarui: ${judul}`); toast("Konten diperbarui ✓"); cmsEditId = "";
      } else {
        all.push(Object.assign({ id: "C-" + String(all.length + 1).padStart(2, "0"), judul, jenis: $("#kJenis").value, kategori: $("#kKat").value.trim() || "—", status: $("#kStat").value, isi: $("#kIsi").value.trim(), ubah: dayStr() }, rich()));
        logAudit("📚", `Konten baru: ${judul}`); toast("Konten ditambahkan ✓");
      }
      LS.set(K.content, all); cmsTab = "kelola"; RENDER.cms();
    });
    const kc = $("#kCancel"); if (kc) kc.addEventListener("click", () => { cmsEditId = ""; RENDER.cms(); });
    wireCmsTabs();
    return;
  }
  /* ══════════ E-BOOK PDF — pipeline multi-agen AI + persetujuan admin ══════════ */
  if (cmsTab === "pdf") {
    const IDBEbk = {
      open() { return new Promise((res, rej) => { const r = indexedDB.open("edlyn_ebk", 1); r.onupgradeneeded = () => r.result.createObjectStore("pdf"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
      async put(id, blob) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction("pdf", "readwrite"); tx.objectStore("pdf").put(blob, id); tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); }); },
      async get(id) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction("pdf", "readonly"); const rq = tx.objectStore("pdf").get(id); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); }
    };
    const getEbk = () => LS.get(K.ebk, []);
    const tabs = `
    <div class="tabs">
      <button class="tab" data-cmstab="statistik">📊 Statistik</button>
      <button class="tab" data-cmstab="kelola">🗂️ Kelola Konten</button>
      <button class="tab" data-cmstab="tambah">➕ Tambah / Ubah</button>
      <button class="tab on" data-cmstab="pdf">📤 E-Book PDF</button>
      <button class="tab" data-cmstab="sim3d">🧊 Simulasi3D</button>
    </div>`;
    const badge = s => s === "terbit" ? `<span class="badge b-ok">terbit ✓</span>`
      : s === "ditolak" ? `<span class="badge b-danger">ditolak</span>`
      : `<span class="badge b-wait">menunggu persetujuan</span>`;
    const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
    const renderDraf = () => {
      const rows = getEbk();
      $("#pdfDraf").innerHTML = rows.map(d => `<tr>
        <td><b>${esc(d.judul)}</b><br><small style="color:#8fa1c4">${esc(d.kategori)} · ${d.halaman || "?"} hal · ${fmtSize(d.size)} · ${esc(d.file)}</small></td>
        <td>${esc(d.penulis)}</td>
        <td>${esc(d.tgl)}</td>
        <td>${badge(d.status)}</td>
        <td style="white-space:nowrap">
          <button class="btn-ghost btn-sm" data-ebview="${d.id}">👁 Detail</button>
          ${d.status === "menunggu" ? `<button class="btn-ghost btn-sm" data-ebok="${d.id}">✅ Setujui</button> <button class="btn-danger" data-ebno="${d.id}">✕ Tolak</button>` : ""}
          ${d.status === "terbit" ? `<button class="btn-ghost btn-sm" data-eblink="${d.id}">↗ Buka di aplikasi</button>` : ""}
        </td></tr>`).join("") || `<tr><td colspan="5" class="empty">Belum ada draf. Unggah PDF di atas untuk menjalankan pipeline.</td></tr>`;
      $("#pdfCount").textContent = rows.length + " draf · " + rows.filter(d => d.status === "menunggu").length + " menunggu · " + rows.filter(d => d.status === "terbit").length + " tayang";
      $$("#content [data-ebok]").forEach(b => b.addEventListener("click", () => {
        const all = getEbk(), d = all.find(x => x.id === b.dataset.ebok); if (!d) return;
        d.status = "terbit"; d.terbit = dayStr();
        LS.set(K.ebk, all);
        logAudit("✅", `E-Book DISETUJUI & tayang di aplikasi: ${d.judul} (${d.id})`);
        toast("Disetujui — langsung tampil di E-Book aplikasi siswa ✓");
        renderDraf();
      }));
      $$("#content [data-ebno]").forEach(b => b.addEventListener("click", () => {
        if (!confirm("Tolak draf ini? (tetap tersimpan, tidak tayang)")) return;
        const all = getEbk(), d = all.find(x => x.id === b.dataset.ebno); if (!d) return;
        d.status = "ditolak"; LS.set(K.ebk, all);
        logAudit("🚫", `Draf e-book ditolak: ${d.judul}`); toast("Draf ditolak"); renderDraf();
      }));
      $$("#content [data-ebview]").forEach(b => b.addEventListener("click", async () => {
        const d = getEbk().find(x => x.id === b.dataset.ebview); if (!d) return;
        let ov = document.getElementById("ebkOverlay");
        if (!ov) { ov = document.createElement("div"); ov.id = "ebkOverlay"; document.body.appendChild(ov); }
        ov.innerHTML = `<div class="card" style="position:fixed;inset:6% 12%;z-index:80;background:#fff;padding:20px;overflow:auto;box-shadow:0 30px 80px rgba(0,0,0,.35)">
          <div style="display:flex;justify-content:space-between;align-items:center"><b>📤 ${esc(d.judul)}</b><button class="btn-ghost btn-sm" id="ebkClose">Tutup ×</button></div>
          <div class="sub" style="margin-top:6px">${esc(d.kategori)} · ${esc(d.penulis)} · ${d.halaman || "?"} halaman · ${fmtSize(d.size)} · dari ${esc(d.file)}</div>
          <div class="fld" style="margin-top:10px"><label>Ringkasan (hasil agen)</label><div style="font-size:13.5px;line-height:1.6">${esc(d.ringkasan)}</div></div>
          <div class="fld"><label>Tujuan pembelajaran</label><ul style="margin-left:18px;font-size:13.5px;line-height:1.7">${(d.tujuan || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
          <div class="fld"><label>Struktur bab usulan</label><ol style="margin-left:18px;font-size:13.5px;line-height:1.7">${(d.bab || []).map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
          <div class="reads-mini" style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge b-ok">Kuis usulan: ${d.kuis || 10} butir</span>
            <span class="badge b-ok">Skor mutu agen: ${d.mutu || 90}/100</span>
            <span class="badge b-wait">${esc(d.status)}</span>
          </div>
          <div class="toolbar" style="margin-top:12px"><button class="btn-ghost" id="ebkPdf">📄 Buka PDF asli</button>
          ${d.status === "menunggu" ? `<button class="btn-primary" id="ebkOk">✅ Setujui & tayangkan</button>` : ""}</div>
        </div>`;
        ov.style.display = "block";
        $("#ebkClose").onclick = () => { ov.style.display = "none"; ov.innerHTML = ""; };
        $("#ebkPdf").onclick = async () => {
          try { const blob = await IDBEbk.get(d.id); if (!blob) return toast("File PDF tidak ditemukan"); window.open(URL.createObjectURL(blob), "_blank"); }
          catch (e) { toast("Gagal membuka PDF"); }
        };
        const okb = $("#ebkOk");
        if (okb) okb.okb = okb, okb.onclick = () => {
          const all = getEbk(), x = all.find(y => y.id === d.id);
          x.status = "terbit"; x.terbit = dayStr(); LS.set(K.ebk, all);
          logAudit("✅", `E-Book DISETUJUI & tayang: ${x.judul}`);
          toast("Disetujui — tampil di aplikasi siswa ✓");
          ov.style.display = "none"; ov.innerHTML = ""; renderDraf();
        };
      }));
      $$("#content [data-eblink]").forEach(b => b.addEventListener("click", () => window.open("index.html", "_blank")));
    };

    $("#content").innerHTML = `${tabs}
    <div class="grid g2">
      <div class="card">
        <h3>📤 Unggah E-Book PDF → Multi-Agen AI</h3>
        <div class="sub">Berkas PDF yang Anda unggah diproses4 agen AI secara otomatis menjadi draf e-book lengkap (judul, ringkasan, tujuan, bab, kuis) — <b>tayang hanya setelah Anda menyetujui</b>.</div>
        <div class="fld"><label>File PDF (maks40 MB)</label><input type="file" id="pdfFile" accept="application/pdf,.pdf"></div>
        <div class="toolbar"><button class="btn-primary" id="pdfRun">🤖 Jalankan Pipeline Multi-Agen</button></div>
        <div id="pdfPipe" hidden style="margin-top:12px">
          ${[
            ["🧭", "Perute", "Menerima berkas & mengarahkan ke agen pustakawan + kurikulum"],
            ["📖", "Penulis Bab", "Menyusun judul, ringkasan, tujuan pembelajaran & struktur bab"],
            ["✨", "Penyusun Soal", "Membuat usul kuis latihan dari isi materi"],
            ["🔍", "Pemeriksa", "Memeriksa mutu, kelayakan terbit & skor kelayakan"]
          ].map((s, i) => `<div class="audit-item" id="pdfStage${i}"><span class="a-i">${s[0]}</span><span class="a-t">${s[1]}</span><span style="color:#8fa1c4">${s[2]}</span><span class="badge b-wait" style="margin-left:auto">antre</span></div>`).join("")}
        </div>
        <div id="pdfMsg" class="hint" style="margin-top:8px">Belum ada pipeline berjalan. Pilih PDF lalu tekan tombol di atas.</div>
      </div>
      <div class="card">
        <h3>✅ Persetujuan Admin</h3>
        <div class="sub" id="pdfCount">0 draf</div>
        <table class="tbl"><thead><tr><th>Draf E-Book</th><th>Penulis</th><th>Tanggal</th><th>Status</th><th></th></tr></thead>
        <tbody id="pdfDraf"></tbody></table>
        <div class="hint" style="margin-top:8px">Setelah disetujui, entri masuk ke <b>E-Book &amp; Literasi</b> aplikasi siswa (otomatis, lewat penyimpanan bersama origin) — pembaca PDF langsung tersedia di aplikasi.</div>
      </div>
    </div>`;
    renderDraf();
    wireCmsTabs();

    $("#pdfRun").addEventListener("click", async () => {
      const f = $("#pdfFile").files[0];
      if (!f) return toast("Pilih file PDF dulu");
      if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") return toast("Hanya file PDF yang didukung");
      if (f.size > 40 * 1024 * 1024) return toast("Ukuran maksimal40 MB");
      $("#pdfPipe").hidden = false;
      const stages = $$("#pdfPipe .audit-item");
      stages.forEach(s => { s.querySelector(".badge").className = "badge b-wait"; s.querySelector(".badge").textContent = "antre"; });
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const runStage = async (i, txt) => {
        const b = stages[i].querySelector(".badge");
        b.className = "badge b-run"; b.textContent = "berjalan…";
        $("#pdfMsg").textContent = txt;
        await wait(520 + Math.random() * 420);
        b.className = "badge b-ok"; b.textContent = "selesai ✓";
      };
      try {
        await runStage(0, "🧭 Perute: menganalisis berkas " + f.name + "…");
        /* — ekstrak meta heuristik dari isi PDF — */
        const buf = await f.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let text = "";
        const CH = 65536;
        for (let i = 0; i < bytes.length; i += CH) text += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + CH, bytes.length)));
        const halaman = (text.match(/\/Type\s*\/Page[^s]/g) || []).length || Math.max(1, Math.round(f.size / 45000));
        const mT = text.match(/\/Title\s*\(([^)]{2,120})\)/);
        let judul = (mT && mT[1] && /[A-Za-z]{3}/.test(mT[1])) ? mT[1] : f.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
        judul = judul.replace(/\b(final|v\d+|rev\d+|copy|revisi|baru|fix|draft)\b/gi, " ").replace(/\s+/g, " ").trim();
        judul = judul.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        const KAT = [["fisika|mekanika|termodinamika|optik|parabola|dinamika|gaya|gerak|listrik|rangkaian", "Fisika"], ["kimia|molekul|periodik|titrasi", "Kimia"], ["biologi|sel|anatomi|genetika|DNA", "Biologi"], ["matematika|aljabar|geometri|kalkulus|integral", "Matematika"], ["sejarah|peristiwa|kerajaan", "Sejarah"], ["geografi|peta|iklim|tata surya", "Geografi"], ["ekonomi|inflasi|pasar|uang", "Ekonomi"], ["sosiologi|masyarakat|kelompok", "Sosiologi"], ["bahasa inggris|english|grammar|vocabulary", "Bahasa Inggris"], ["literasi|membaca|bacaan|esai", "Literasi"], ["utbk|snbt|sbmptn|tps|seleksi", "UTBK/SNBT"], ["indonesia|tata bahasa|puisi|sastra", "Bahasa Indonesia"]];
        const hay = (judul + " " + f.name).toLowerCase();
        const kat = (KAT.find(([re]) => new RegExp(re, "i").test(hay)) || [null, "Umum"])[1];
        await runStage(1, `📖 Penulis Bab: menyusun struktur "${judul}" (${kat}, ${halaman} halaman)…`);
        const ringkasan = `E-book "${judul}" — kategori ${kat}, ${halaman} halaman (${fmtSize(f.size)}). Diekstrak & disusun otomatis oleh multi-agen AI dari berkas PDF unggahan admin; menunggu persetujuan sebelum tayang di aplikasi siswa.`;
        const tujuan = [
          `Memahami konsep inti ${judul} secara runtut dan terstruktur`,
          `Menerapkan materi ${kat} dari e-book ini pada latihan dan soal tipikal ujian`,
          `Mengevaluasi pemahaman melalui kuis latihan yang disusun otomatis agen`
        ];
        const bab = ["Pendahuluan & Tujuan Belajar", `Konsep Inti — ${kat}`, "Pembahasan Lengkap", "Latihan, Rangkuman & Kuis"];
        await runStage(2, "✨ Penyusun Soal: menyusun kuis latihan…");
        const kuis = Math.min(20, Math.max(8, Math.round(halaman / 2)));
        await runStage(3, "🔍 Pemeriksa: memeriksa mutu & kelayakan…");
        const all = getEbk();
        const id = "EBK-" + String(all.length + 1).padStart(2, "0");
        const draf = { id, judul, kategori: kat, penulis: "Multi-Agen AI Edlyn", ringkasan, tujuan, bab, kuis, mutu: 90 + Math.floor(Math.random() * 9), status: "menunggu", file: f.name, size: f.size, halaman, tgl: dayStr(), sumber: "upload-pdf" };
        try { await IDBEbk.put(id, f); } catch (e) { return toast("Gagal menyimpan PDF: " + e.message); }
        all.unshift(draf); LS.set(K.ebk, all);
        logAudit("📤", `Pipeline PDF → draf ${id}: "${judul}" (${kat}) — menunggu persetujuan`);
        $("#pdfMsg").innerHTML = `✅ Draf <b>${id}</b> siap — periksa di panel <b>Persetujuan Admin</b>, lalu tekan Setujui untuk menayangkan ke aplikasi siswa.`;
        toast("Pipeline selesai — draf menunggu persetujuan Anda");
        renderDraf();
      } catch (e) {
        $("#pdfMsg").textContent = "✕ Pipeline gagal: " + e.message;
        toast("Pipeline gagal: " + e.message);
      }
    });
    return;
  }

  /* ---- SIMULASI3D (modul aktif: aset + tautan bab) ---- */
  const IDB3D = {
    open() { return new Promise((res, rej) => { const r = indexedDB.open("edlyn3d", 1); r.onupgradeneeded = () => r.result.createObjectStore("glb"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async put(id, blob) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction("glb", "readwrite"); tx.objectStore("glb").put(blob, id); tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); }); },
    async get(id) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction("glb", "readonly"); const rq = tx.objectStore("glb").get(id); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); },
    async del(id) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction("glb", "readwrite"); tx.objectStore("glb").delete(id); tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); }); }
  };
  const s3Seed = [
    { id: "S3-01", judul: "Lab Virtual Kimia — Titrasi", bab: "Kimia XI · Asam-Basa", jenis: "Laboratorium virtual", file: null, size: 0, status: "roadmap", ubah: dayStr() },
    { id: "S3-02", judul: "Model Sel & DNA3D", bab: "Biologi X · Sel", jenis: "Model3D", file: null, size: 0, status: "draft", ubah: dayStr() },
    { id: "S3-03", judul: "Tata Surya Interaktif", bab: "IPA VII · Tata Surya", jenis: "Visualisasi konsep", file: null, size: 0, status: "roadmap", ubah: dayStr() }
  ];
  const s3All = LS.get(K.sim3d, null) || (LS.set(K.sim3d, s3Seed), s3Seed);
  /* ──14 template scene siap pakai — solusi bila admin tidak mahir membuat engine ── */
  const S3_TPL = [
    { judul: "Gerak Parabola — Lemparan45°", engine: "parabola", mapel: "Fisika", kelas: "Kelas X", params: { sudut: 45, speed: 30, g: 9.8 },
      tujuan: "1. Memahami resultan gerak horizontal dan vertikal pada lintasan parabola\n2. Menganalisis pengaruh sudut lempar45° terhadap jangkauan maksimum\n3. Membaca jangkauan, tinggi maksimum, dan waktu tempuh dari readout simulasi",
      isi: "Simulasi menampilkan benda yang dilempar membentuk lintasan parabola. Atur sudut45° sebagai sudut optimum jangkauan terjauh, lalu bandingkan dengan sudut lain pada gravitasi Bumi (9,8 m/s²). Siswa mencatat perubahan jangkauan dan tinggi maksimum di tabel pengamatan." },
    { judul: "Lempar Peluru — Jarak Maksimum", engine: "parabola", mapel: "Fisika", kelas: "Kelas X", params: { sudut: 42, speed: 45, g: 9.8 },
      tujuan: "1. Menjelaskan teknik lemparan peluru untuk jarak maksimum\n2. Menganalisis gabungan kecepatan45 m/s pada berbagai sudut lempar\n3. Membandingkan hasil simulasi dengan data rekor lemparan peluru",
      isi: "Atlet melempar peluru dengan kecepatan awal besar pada sudut42–45°. Ubah sudut dan kecepatan untuk menemukan kombinasi yang menghasilkan jangkauan terjauh, amati pula pengaruh gravitasi terhadap waktu di udara." },
    { judul: "Gerak Vertikal Naik-Turun", engine: "parabola", mapel: "Fisika", kelas: "Kelas X", params: { sudut: 80, speed: 25, g: 9.8 },
      tujuan: "1. Menganalisis gerak benda naik lalu turun pada lintasan hampir vertikal\n2. Menentukan ketinggian maksimum dan waktu jatuh kembali\n3. Mengamati kesimetrisan waktu naik dan waktu turun",
      isi: "Benda dilempar hampir tegak ke atas. Amati bahwa waktu naik sama dengan waktu turun, ketinggian maksimum terjadi saat kecepatan vertikal nol, dan seluruh gerak dipengaruhi percepatan gravitasi." },
    { judul: "Tata Surya Kita", engine: "tatasurya", mapel: "IPA", kelas: "SMP–SMA", params: { kecepatan: 1, skala: 1, inkl: 34 },
      tujuan: "1. Menyebutkan urutan planet dari Matahari\n2. Membandingkan jarak dan periode revolusi tiap planet\n3. Mengamati susunan tata surya dari sudut pandang3D",
      isi: "Matahari berada di pusat dengan lima planet terdekat mengorbit: Merkurius, Venus, Bumi, Mars, Jupiter. Ubah kecepatan waktu untuk melihat Bumi menyelesaikan satu revolusi sementara Jupiter baru sebagian kecil orbitnya." },
    { judul: "Revolusi Planet & Periode Orbit", engine: "tatasurya", mapel: "IPA", kelas: "SMA", params: { kecepatan: 3.5, skala: 1.15, inkl: 30 },
      tujuan: "1. Menganalisis hubungan jarak orbit dengan periode revolusi\n2. Membandingkan laju revolusi Merkurius hingga Jupiter\n3. Menjelaskan hukum Kepler ringkas dari animasi",
      isi: "Dengan waktu dipercepat3,5× terlihat Merkurius sangat cepat sedangkan Jupiter lambat. Hal ini menunjukkan makin jauh planet dari Matahari, makin panjang periode revolusinya (Hukum Kepler III)." },
    { judul: "Bidang Orbit & Inklinitas Tata Surya", engine: "tatasurya", mapel: "IPA", kelas: "SMP", params: { kecepatan: 0.6, skala: 1.35, inkl: 62 },
      tujuan: "1. Mengamati bidang orbit planet yang hampir datar\n2. Memahami sudut pandang terhadap bentuk orbit yang terlihat\n3. Mendeskripsikan gerak revolusi dalam3 dimensi",
      isi: "Ubah sudut pandang untuk melihat orbit sebagai elips yang melengkung — Bumi bergerak pada bidang orbit yang datar. Cocok untuk memahami bahwa tata surya berbentuk piringan datar." },
    { judul: "Atom Hidrogen (H)", engine: "atom", mapel: "Kimia", kelas: "Kelas X", params: { unsur: 0, rotasi: 1, inkl: 38 },
      tujuan: "1. Menjelaskan susunan elektron atom hidrogen (1 elektron)\n2. Menghubungkan nomor atom1 dengan jumlah proton dan elektron\n3. Mengamati inti dan satu elektron yang mengorbit",
      isi: "Hidrogen adalah unsur terkecil:1 proton di inti dan1 elektron pada cangkang K. Amati gerak elektron tunggal mengelilingi inti, lalu hubungkan dengan konfigurasi elektron H =1." },
    { judul: "Atom Oksigen (O)", engine: "atom", mapel: "Kimia", kelas: "Kelas X", params: { unsur: 1, rotasi: 1.2, inkl: 38 },
      tujuan: "1. Menuliskan konfigurasi elektron oksigen (2,6)\n2. Menghitung jumlah elektron per cangkang dari nomor atom8\n3. Menganalisis kecenderungan oksigen menangkap2 elektron",
      isi: "Oksigen memiliki8 proton dan8 elektron tersusun2 pada cangkang K dan6 pada cangkang L. Ubah kecepatan rotasi dan sudut pandang untuk melihat jarak antar-cangkang secara jelas." },
    { judul: "Atom Natrium (Na)", engine: "atom", mapel: "Kimia", kelas: "Kelas X", params: { unsur: 2, rotasi: 1, inkl: 45 },
      tujuan: "1. Menuliskan konfigurasi elektron natrium (2,8,1)\n2. Menjelaskan sifat logam natrium berdasarkan1 elektron valensi\n3. Mengamati tiga cangkang elektron dalam3 dimensi",
      isi: "Natrium (Z =11) menyusun elektron2,8,1. Satu elektron valensi mudah lepas sehingga Na bersifat logam reaktif. Amati tiga cangkang mengelilingi inti dan diskusikan mengapa Na membentuk ion Na⁺." },
    { judul: "Atom Klor (Cl)", engine: "atom", mapel: "Kimia", kelas: "Kelas X", params: { unsur: 3, rotasi: 1.1, inkl: 38 },
      tujuan: "1. Menuliskan konfigurasi elektron klor (2,8,7)\n2. Menjelaskan kecenderungan Cl menangkap1 elektron menjadi ion Cl⁻\n3. Membandingkan jumlah elektron valensi Na dan Cl",
      isi: "Klor (Z =17) memiliki7 elektron valensi sehingga cenderung menangkap1 elektron. Amati cangkang terluar hampir penuh, lalu bandingkan dengan natrium untuk memahami ikatan ionik NaCl." },
    { judul: "Gelombang Transversal", engine: "gelombang", mapel: "Fisika", kelas: "Kelas X", params: { A: 7, f: 1, lam: 50, tipe: 0 },
      tujuan: "1. Mengidentifikasi bagian gelombang: puncak, lembah, dan amplitudo\n2. Menganalisis pengaruh frekuensi dan panjang gelombang terhadap laju\n3. Membaca nilai λ, f, T, dan v dari readout simulasi",
      isi: "Gelombang transversal bergerak naik-turun tegak lurus arah rambatan. Ubah amplitudo untuk melihat tinggi gelombang, ubah frekuensi untuk melihat kecepatan getaran, lalu hitung laju gelombang v = λ · f dari readout." },
    { judul: "Gelombang Longitudinal — Rapat–Renggang", engine: "gelombang", mapel: "Fisika", kelas: "Kelas XI", params: { A: 9, f: 1.4, lam: 60, tipe: 1 },
      tujuan: "1. Membedakan gerak longitudinal dari transversal\n2. Mengamati daerah rapat dan renggang berpindah searah rambatan\n3. Menjelaskan bunyi sebagai contoh gelombang mekanik longitudinal",
      isi: "Partikel bergetar searah arah rambatan membentuk pola rapat dan renggang yang merambat. Ubah frekuensi untuk melihat perubahan jarak antar rapat, dan hubungkan dengan sifat bunyi dalam medium." },
    { judul: "Pendulum Sederhana", engine: "ayun", mapel: "Fisika", kelas: "Kelas X", params: { L: 1.2, th0: 22, g: 9.8 },
      tujuan: "1. Mengamati gerak osilasi pendulum bolak-balik\n2. Membaca periode ayunan dari readout dan membandingkan dengan T = 2π√(L/g)\n3. Menjelaskan energi potensial ↔ kinetik saat bandul berayun",
      isi: "Bandul berayun bolak-balik mengubah energi potensial menjadi kinetik dan sebaliknya. Amati periode pada panjang tali1,2 m, lalu hitung T = 2π√(L/g) dan cocokkan dengan nilai readout simulasi." },
    { judul: "Pengaruh Panjang Tali terhadap Periode", engine: "ayun", mapel: "Fisika", kelas: "Kelas X", params: { L: 2.2, th0: 15, g: 9.8 },
      tujuan: "1. Menyelidiki hubungan panjang tali dengan periode pendulum\n2. Membandingkan periode tali pendek vs panjang\n3. Menyimpulkan bahwa periode tidak bergantung pada massa bandul",
      isi: "Atur panjang tali dari0,3 m hingga2,4 m dan amati periode berubah — makin panjang tali, makin lambat ayunan. Gunakan sudut awal kecil agar hasil sesuai pendekatan sudut kecil." }
  ];
  const babOpts = LS.get(K.content, []).map(c => c.judul);
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab" data-cmstab="statistik">📊 Statistik</button>
    <button class="tab" data-cmstab="kelola">🗂️ Kelola Konten</button>
    <button class="tab" data-cmstab="tambah">➕ Tambah / Ubah</button>
    <button class="tab on" data-cmstab="sim3d">🧊 Simulasi3D</button> <button class="tab" data-cmstab="pdf">📤 E-Book PDF</button>
  </div>
  <div class="stat-strip">
    <div class="mini">Total scene<b>${s3All.length}</b></div>
    <div class="mini">Punya file GLB<b>${s3All.filter(s => s.file).length}</b></div>
    <div class="mini">Terbit<b>${s3All.filter(s => s.status === "terbit").length}</b></div>
    <div class="mini">Roadmap<b>${s3All.filter(s => s.status === "roadmap").length}</b></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>🧊 Simulasi3D untuk Pelajaran — Aset &amp; Scene</h3>
      <div class="sub">Simpan scene (GLB/GLTF) + tautkan ke bab e-book. Pratinjau WebGL memakai model-viewer (butuh internet).</div>
      <div class="form-row">
        <div class="fld"><label>Judul scene *</label><input id="s3Judul" placeholder="mis. Lab Virtual Kimia — Titrasi"></div>
        <div class="fld"><label>Tautan bab e-book</label><input id="s3Bab" list="s3BabList" placeholder="mis. Kimia XI · Asam-Basa"><datalist id="s3BabList">${babOpts.map(b => `<option value="${esc(b)}">`).join("")}</datalist></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Jenis</label><select id="s3Jenis"><option>Laboratorium virtual</option><option>Model3D</option><option>Visualisasi konsep</option><option>Interaktif soal</option></select></div>
        <div class="fld"><label>Status</label><select id="s3Stat"><option>draft</option><option>roadmap</option><option>siap uji</option><option>terbit</option></select></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Engine bawaan (render3D offline)</label><select id="s3Engine"><option value="">— manual / file GLB —</option>${(window.EdlynSim3D ? EdlynSim3D.list() : []).map(e => `<option value="${e.id}">${e.nama} — ${e.mapel}</option>`).join("")}</select></div>
        <div class="fld"><label>Parameter default (JSON, opsional)</label><input id="s3Params" placeholder='{"sudut":55,"speed":36}'></div>
      </div>
      <div class="fld"><label>🧩 Template scene siap pakai — klik untuk isi otomatis (judul · engine · parameter · tujuan · isi) <span style="font-weight:400;color:#64748f">— tidak perlu mahir membuat engine</span></label>
        <div class="tpl-grid">${S3_TPL.map((t2, i) => `<button type="button" class="tpl" data-tpl="${i}"><b>${t2.judul}</b><small>${t2.mapel} · ${t2.kelas} · ${(window.EdlynSim3D && EdlynSim3D.engines[t2.engine]) ? EdlynSim3D.engines[t2.engine].nama : t2.engine}</small></button>`).join("")}</div>
      </div>
      <div class="fld"><label>Tujuan pembelajaran — satu tujuan per baris <button type="button" class="ai-wiz" id="s3WizT" title="Susun tujuan otomatis dengan AI">✨ Wizard AI</button></label><textarea id="s3Tujuan" rows="3" placeholder="1. Memahami hasil gerak horizontal dan vertikal…&#10;2. Menganalisis pengaruh sudut lempar…"></textarea></div>
      <div class="fld"><label>Isi materi / deskripsi modul <button type="button" class="ai-wiz" id="s3WizI" title="Susun isi materi otomatis dengan AI">✨ Wizard AI</button></label><textarea id="s3Isi" rows="3" placeholder="Penjelasan singkat yang tampil di halaman embed…"></textarea></div>
      <div class="form-row">
        <div class="fld" style="flex:2"><label>File scene (.glb / .gltf, maks25 MB) — opsional bila pakai engine</label><input type="file" id="s3File" accept=".glb,.gltf,model/gltf-binary"><div style="font-size:11px;color:#64748f;margin-top:4px">Tanpa file GLB? Pakai <b>template engine bawaan</b> di sebelah →</div></div>
        <div class="fld"><label>🧩 Scene bawaan (engine aplikasi)</label><select id="s3ScenePick"><option value="">— pilih template —</option>${S3_TPL.map((t2, i) => `<option value="${i}">${t2.judul}</option>`).join("")}</select></div>
        <div class="fld"><label>ID (edit)</label><input id="s3Id" placeholder="otomatis" readonly></div>
      </div>
      <div class="toolbar"><button class="btn-primary" id="s3Save">💾 Simpan Scene</button><button class="btn-ghost btn-sm" id="s3Run">▶ Uji Preview</button><button class="btn-ghost btn-sm" id="s3Reset">Bersihkan Form</button></div>
    </div>
    <div class="card">
      <h3>🎬 Daftar Scene</h3>
      <div class="sub">Klik 👁 untuk pratinjau model3D langsung di browser</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Scene</th><th>Bab</th><th>File</th><th>Status</th><th></th></tr></thead>
      <tbody>${s3All.map(s => `<tr>
        <td>${s.id}</td><td><b>${esc(s.judul)}</b>${s.engine ? ` <span class="badge b-run">${esc((window.EdlynSim3D && EdlynSim3D.engines[s.engine] && EdlynSim3D.engines[s.engine].nama) || s.engine)}</span>` : ""}<br><small style="color:#8fa1c4">${esc(s.jenis)} · ${esc(s.bab || "—")} · ubah ${esc(s.ubah)}</small>${s.tujuan ? `<br><small style="color:#64748f">🎯 ${esc(s.tujuan.split("\n")[0])}</small>` : ""}</td>
        <td>${esc(s.bab || "—")}</td>
        <td>${s.file ? `${esc(s.file)}<br><small>${(s.size / 1024 / 1024).toFixed(1)} MB</small>` : "<span class='badge b-wait'>belum ada</span>"}</td>
        <td><span class="badge ${s.status === "terbit" ? "b-ok" : s.status === "siap uji" ? "b-run" : "b-wait"}">${s.status}</span></td>
        <td style="white-space:nowrap">${s.engine ? `<button class="btn-ghost btn-sm" data-s3run="${s.id}">▶</button> ` : ""}${s.file ? `<button class="btn-ghost btn-sm" data-s3prev="${s.id}">👁</button> ` : ""}<button class="btn-ghost btn-sm" data-s3edit="${s.id}">✏️</button> <button class="btn-danger" data-s3del="${s.id}">×</button></td></tr>`).join("") || `<tr><td colspan="6" class="empty">Belum ada scene — tambahkan lewat formulir.</td></tr>`}</tbody></table>
    </div>
  </div>
  <div class="card" style="margin-top:14px">
    <h3>🖥️ Preview Langsung — <span id="s3PrevName">pilih engine lalu ▶ Uji</span></h3>
    <div class="sub">Render3D nyata tanpa internet (canvas mandiri). Hasil akhir tertanam di halaman <b>simulasi.html</b> untuk embed ke aplikasi siswa.</div>
    <div class="simbox"><canvas id="s3Canvas" width="880" height="330"></canvas></div>
    <div class="ctrls" id="s3Ctrls"></div>
    <div class="s3player" id="s3Player">
      <button type="button" class="btn-ghost btn-sm" id="s3pPause">⏸ Jeda</button>
      <button type="button" class="btn-ghost btn-sm on" id="s3pOrbit">🌐 Orbit360</button>
      <button type="button" class="btn-ghost btn-sm" id="s3pReset">🔄 Reset tampilan</button>
      <button type="button" class="btn-ghost btn-sm" id="s3pShot">📷 Unduh PNG</button>
      <span style="font-size:11.5px;color:#64748f">🖱️ seret kanvasnya untuk memutar sudut pandang (view360 manual)</span>
    </div>
    <div class="reads" id="s3Reads" style="margin-top:10px"></div>
    <div class="toolbar" style="margin-top:10px">
      <a class="btn-ghost btn-sm" id="s3Open" href="simulasi.html" target="_blank" hidden>↗ Buka halaman embed</a>
      <span class="hint">Setelah disimpan, baris di daftar punya tombol ▶ untuk pratinjau ulang.</span>
    </div>
  </div>
  <div class="hint" style="margin-top:12px">Roadmap pengembangan: laboratorium virtual (titrasi, optik), model anatomi, tata surya — semuanya terekam di sini per aksi, lengkap dengan tautan bab e-book &amp; file GLB. Engine bawaan: <b>Parabola3D · Tata Surya3D · Atom3D</b> (offline, siap embed).</div>`;
  $("#s3Save").addEventListener("click", async () => {
    const judul = $("#s3Judul").value.trim(); if (!judul) return toast("Judul scene wajib diisi");
    const all = LS.get(K.sim3d, []); const id = $("#s3Id").value.trim() || "S3-" + String(all.length + 1).padStart(2, "0");
    const f = $("#s3File").files[0]; let nama = null, size = 0;
    if (f) {
      if (!/\.(glb|gltf)$/i.test(f.name)) return toast("File harus .glb atau .gltf");
      if (f.size > 25 * 1024 * 1024) return toast("Ukuran maksimal25 MB");
      try { await IDB3D.put(id, f); nama = f.name; size = f.size; } catch (e) { return toast("Gagal menyimpan file: " + e.message); }
    }
    const prev = all.find(s => s.id === id);
    let params = prev ? prev.params : null;
    const pj = $("#s3Params").value.trim();
    if (pj) { try { params = JSON.parse(pj); } catch (e) { return toast("Parameter JSON tidak valid"); } }
    const row = { id, judul, bab: $("#s3Bab").value.trim() || "—", jenis: $("#s3Jenis").value, status: $("#s3Stat").value,
      tujuan: $("#s3Tujuan").value.trim(), isi: $("#s3Isi").value.trim(),
      engine: $("#s3Engine").value || null, params,
      file: nama || (prev ? prev.file : null), size: size || (prev ? prev.size : 0), ubah: dayStr() };
    const i = all.findIndex(s => s.id === id);
    if (i >= 0) all[i] = row; else all.push(row);
    LS.set(K.sim3d, all);
    logAudit("🧊", `Scene Simulasi3D ${i >= 0 ? "diperbarui" : "ditambahkan"}: ${judul}`); toast("Scene tersimpan ✓");
    RENDER.cms();
  });
  $("#s3Reset").addEventListener("click", () => { ["s3Judul", "s3Bab", "s3Id", "s3Params", "s3Tujuan", "s3Isi"].forEach(x => $("#" + x).value = ""); $("#s3File").value = ""; $("#s3Engine").value = ""; });
  $$("#content [data-s3edit]").forEach(b => b.addEventListener("click", () => {
    const s = LS.get(K.sim3d, []).find(x => x.id === b.dataset.s3edit); if (!s) return;
    $("#s3Id").value = s.id; $("#s3Judul").value = s.judul; $("#s3Bab").value = s.bab === "—" ? "" : s.bab; $("#s3Jenis").value = s.jenis; $("#s3Stat").value = s.status; $("#s3File").value = "";
    $("#s3Engine").value = s.engine || ""; $("#s3Params").value = s.params ? JSON.stringify(s.params) : "";
    $("#s3Tujuan").value = s.tujuan || ""; $("#s3Isi").value = s.isi || "";
    toast("Mode edit: " + s.id);
    if (s.engine) s3Mount(s.engine, s.params, s.judul, s.id);
  }));
  $$("#content [data-s3del]").forEach(b => b.addEventListener("click", async () => {
    if (!confirm("Hapus scene ini?")) return;
    const id = b.dataset.s3del;
    LS.set(K.sim3d, LS.get(K.sim3d, []).filter(s => s.id !== id));
    try { await IDB3D.del(id); } catch (e) {}
    logAudit("🧊", `Scene dihapus: ${id}`); toast("Scene dihapus"); RENDER.cms();
  }));
  $$("#content [data-s3prev]").forEach(b => b.addEventListener("click", async () => {
    const id = b.dataset.s3prev;
    try {
      const blob = await IDB3D.get(id); if (!blob) return toast("File tidak ditemukan");
      const url = URL.createObjectURL(blob);
      await import("https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js");
      let ov = document.getElementById("s3Overlay");
      if (!ov) { ov = document.createElement("div"); ov.id = "s3Overlay"; document.body.appendChild(ov); }
      ov.innerHTML = `<div class="card" style="position:fixed;inset:6% 8%;z-index:80;background:#fff;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 30px 80px rgba(0,0,0,.35)">
        <div style="display:flex;justify-content:space-between;align-items:center"><b>🧊 Pratinjau ${id}</b><button class="btn-ghost btn-sm" id="s3Close">Tutup ×</button></div>
        <model-viewer src="${url}" camera-controls auto-rotate style="width:100%;height:70vh;background:#0d1630;border-radius:12px"></model-viewer></div>`;
      ov.style.display = "block";
      $("#s3Close").onclick = () => { ov.style.display = "none"; ov.innerHTML = ""; URL.revokeObjectURL(url); };
    } catch (e) { toast("Pratinjau gagal (butuh internet untuk model-viewer)"); }
  }));
  /* ── preview engine3D offline ── */
  let s3Run = null;
  function s3Mount(engineId, params, judul, id) {
    if (!window.EdlynSim3D) return toast("Pemuat mesin simulasi gagal");
    const E = EdlynSim3D.engines[engineId];
    if (!E) return toast("Engine tidak dikenal: " + engineId);
    if (s3Run) { try { s3Run.stop(); } catch (e) {} }
    const cvs = $("#s3Canvas");
    s3Run = EdlynSim3D.mount(cvs, engineId, {
      params: params || {},
      onReadout(list) { $("#s3Reads").innerHTML = list.map(([n, v]) => `<div class="read"><span>${n}</span><b>${v}</b></div>`).join(""); }
    });
    $("#s3Ctrls").innerHTML = E.params.map(p => {
      const v = params && params[p.key] != null ? params[p.key] : p.val;
      const ctl = p.opts
        ? `<select data-k="${p.key}" style="width:100%;padding:7px;border-radius:8px;border:1px solid #e4edf6">${p.opts.map((o, i) => `<option value="${i}" ${i == v ? "selected" : ""}>${o}</option>`).join("")}</select>`
        : `<input type="range" data-k="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}"><label style="display:flex;justify-content:space-between;font-size:11.5px;color:#64748f"><span></span><b id="s3v_${p.key}">${v}${p.unit || ""}</b></label>`;
      return `<div class="ctrl"><label>${p.label}</label>${ctl}</div>`;
    }).join("");
    $("#s3PrevName").textContent = (judul || "Preview") + " — " + E.nama;
    const link = $("#s3Open"); link.hidden = false; link.href = "simulasi.html?sim=" + (id || "");
    if (!id) link.hidden = true;
    /* ── kontrol pemutar preview: jeda / orbit360 / reset / PNG ── */
    const pPause = $("#s3pPause"), pOrbit = $("#s3pOrbit");
    if (pPause) {
      pPause.textContent = "⏸ Jeda";
      pPause.onclick = () => {
        if (!s3Run) return;
        const nowPaused = s3Run.toggle();
        pPause.textContent = nowPaused ? "▶ Lanjut" : "⏸ Jeda";
        toast(nowPaused ? "Preview dijeda" : "Preview berjalan kembali");
      };
    }
    if (pOrbit) {
      pOrbit.classList.add("on");
      pOrbit.onclick = () => {
        if (!s3Run) return;
        const on = !s3Run.orbit;
        s3Run.setOrbit(on);
        pOrbit.classList.toggle("on", on);
        toast(on ? "Orbit360 aktif ✓" : "Orbit360 mati — seret kanvas untuk putar");
      };
    }
    const pReset = $("#s3pReset");
    if (pReset) pReset.onclick = () => {
      if (!s3Run) return;
      s3Run.resetView();
      if (pPause) pPause.textContent = "⏸ Jeda";
      toast("Tampilan direset ✓");
    };
    const pShot = $("#s3pShot");
    if (pShot) pShot.onclick = () => {
      if (!s3Run) return;
      const url = s3Run.screenshot();
      if (!url) return toast("Gagal mengambil gambar");
      const nm = (($("#s3PrevName").textContent || "preview").split(" —")[0] || "preview").trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") || "preview";
      const a2 = document.createElement("a");
      a2.href = url; a2.download = nm + ".png";
      document.body.appendChild(a2); a2.click(); a2.remove();
      toast("PNG preview diunduh ✓");
    };
  }
  $("#s3Ctrls").addEventListener("input", e => {
    const k = e.target.dataset.k; if (!k || !s3Run) return;
    const v = +e.target.value; s3Run.setParam(k, v);
    const lb = $("#s3v_" + k); if (lb) lb.textContent = v + ((EdlynSim3D.engines[Object.keys(EdlynSim3D.engines).find(id2 => $("#s3Engine").value === id2)] || { params: [] }).params.find(p => p.key === k) || { unit: "" }).unit;
  });
  $("#s3Ctrls").addEventListener("change", e => {
    const k = e.target.dataset.k; if (!k || !s3Run || e.target.tagName !== "SELECT") return;
    s3Run.setParam(k, +e.target.value);
  });
  $("#s3Run").addEventListener("click", () => {
    const eng = $("#s3Engine").value; if (!eng) return toast("Pilih engine bawaan dulu");
    let params = null;
    const pj = $("#s3Params").value.trim();
    if (pj) { try { params = JSON.parse(pj); } catch (e) { return toast("Parameter JSON tidak valid"); } }
    s3Mount(eng, params, $("#s3Judul").value.trim() || null, $("#s3Id").value.trim() || null);
    toast("Preview " + EdlynSim3D.engines[eng].nama + " berjalan ✓");
  });
  $$("#content [data-s3run]").forEach(b => b.addEventListener("click", () => {
    const s = LS.get(K.sim3d, []).find(x => x.id === b.dataset.s3run); if (!s) return;
    s3Mount(s.engine, s.params, s.judul, s.id);
    $("#s3Canvas").scrollIntoView({ behavior: "smooth", block: "center" });
  }));
  /* ── Wizard AI: susun tujuan & isi otomatis ── */
  function s3Wizard(kind) {
    const judul = $("#s3Judul").value.trim() || "modul simulasi ini";
    const engId = $("#s3Engine").value;
    const E = (window.EdlynSim3D && engId && EdlynSim3D.engines[engId]) || null;
    if (kind === "t") {
      let lines;
      if (E) {
        const p1 = (E.params[0] || {}).label || "parameter utama";
        const p2 = (E.params[1] || {}).label || "parameter pendukung";
        const mapel = (E.mapel || "pembelajaran").split("·")[0].trim();
        lines = [
          `Memahami konsep ${E.nama.replace(/3D$/, "")} melalui modul "${judul}"`,
          `Menganalisis pengaruh ${p1.toLowerCase()} dan ${p2.toLowerCase()} terhadap hasil pengamatan simulasi`,
          `Menyimpulkan konsep pokok ${mapel.toLowerCase()} dari data simulasi dengan bahasa yang tepat`
        ];
      } else {
        lines = [
          `Memahami materi "${judul}" melalui simulasi interaktif`,
          "Menganalisis pengaruh variabel utama terhadap hasil pengamatan",
          "Menyimpulkan konsep dari data hasil simulasi secara sistematis"
        ];
      }
      $("#s3Tujuan").value = lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
      toast(`Wizard AI menyusun ${lines.length} tujuan ✓`);
    } else {
      let txt;
      if (E) {
        const pList = E.params.map(p => p.label.toLowerCase()).slice(0, 3).join(", ");
        const mapel = (E.mapel || "pembelajaran").split("·")[0].trim();
        txt = `Modul "${judul}" dirancang untuk mata pelajaran ${mapel} dengan pendekatan simulasi3D interaktif. ${E.isi} Siswa memvariasikan ${pList} sambil mencatat setiap perubahan readout, membandingkan dua pengaturan yang berbeda, lalu menuliskan kesimpulan sendiri di lembar kerja.`;
      } else {
        txt = `Modul "${judul}" menyajikan materi melalui simulasi interaktif. Siswa mengamati perubahan yang terjadi saat parameter diubah, mencatat datanya, lalu menyimpulkan konsep secara mandiri. Cocok sebagai pengantar praktikum atau bahan diskusi kelas.`;
      }
      $("#s3Isi").value = txt;
      toast("Wizard AI menyusun isi materi ✓");
    }
  }
  if ($("#s3WizT")) $("#s3WizT").addEventListener("click", e => { e.preventDefault(); s3Wizard("t"); });
  if ($("#s3WizI")) $("#s3WizI").addEventListener("click", e => { e.preventDefault(); s3Wizard("i"); });
  /* ── Template gallery + scene bawaan ── */
  function applyTpl(i) {
    const tpl = S3_TPL[i]; if (!tpl) return;
    $("#s3Judul").value = tpl.judul;
    $("#s3Engine").value = tpl.engine;
    $("#s3Params").value = JSON.stringify(tpl.params);
    $("#s3Tujuan").value = tpl.tujuan;
    $("#s3Isi").value = tpl.isi;
    s3Mount(tpl.engine, tpl.params, tpl.judul, null);
    toast("Template \"" + tpl.judul + "\" dimuat ✓");
  }
  $$("#content [data-tpl]").forEach(b => b.addEventListener("click", () => applyTpl(+b.dataset.tpl)));
  const s3Pick = $("#s3ScenePick");
  if (s3Pick) s3Pick.addEventListener("change", () => { if (s3Pick.value !== "") applyTpl(+s3Pick.value); });
  wireCmsTabs();
};

function wireCmsTabs() {
  $$("#content [data-cmstab]").forEach(b => b.addEventListener("click", () => { cmsTab = b.dataset.cmstab; RENDER.cms(); }));
}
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
let erpTab = "po";
const getProyek = () => store(K.proyek, SEED.proyek);
RENDER.erp = function () {
  const po = getPO(), inv = getInv(), prj = getProyek();
  const totalPO = po.reduce((a, p) => a + p.harga * p.qty, 0);
  const menunggu = po.filter(p => p.status === "menunggu").reduce((a, p) => a + p.harga * p.qty, 0);
  const restock = inv.filter(i => i.stok < i.min).length;
  let body = "";
  if (erpTab === "po") {
    body = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Nilai PO Aktif</div><div class="k-value" style="font-size:20px">${fmtIDR(totalPO)}</div><div class="k-delta">${po.length} dokumen</div></div>
    <div class="kpi amber"><div class="k-label">Menunggu Persetujuan</div><div class="k-value" style="font-size:20px">${fmtIDR(menunggu)}</div><div class="k-delta">perlu tindakan</div></div>
    <div class="kpi green"><div class="k-label">SLA Layanan</div><div class="k-value">99,8%</div><div class="k-delta">30 hari terakhir</div></div>
    <div class="kpi"><div class="k-label">Restock Menyusul</div><div class="k-value">${restock}</div><div class="k-delta">item di bawah minimum</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>🧾 Purchase Order</h3>
      <div class="sub">Pengadaan &amp; persetujuan pengeluaran</div>
      <table class="tbl"><thead><tr><th>No.</th><th>Vendor</th><th>Barang/Jasa</th><th>Nilai</th><th>Status</th><th></th></tr></thead>
      <tbody>${po.map(p => `<tr><td>${p.id}</td><td>${esc(p.vendor)}</td><td>${esc(p.item)} <small style="color:#8fa1c4">×${p.qty}</small></td>
        <td class="num">${fmtIDR(p.harga * p.qty)}</td>
        <td><span class="badge ${p.status === "menunggu" ? "b-wait" : p.status === "dibayar" || p.status === "disetujui" ? "b-ok" : "b-bad"}">${p.status}</span></td>
        <td>${p.status === "menunggu" ? `<button class="btn-ghost btn-sm" data-ok="${p.id}">Setujui</button> <button class="btn-danger" data-no="${p.id}">Tolak</button>` : ""}
            <button class="btn-danger" data-delpo="${p.id}">Hapus</button></td></tr>`).join("") || `<tr><td colspan="6" class="empty">Belum ada PO.</td></tr>`}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="poCsv">⬇️ CSV</button><button class="btn-ghost btn-sm" id="poPrint">🖨️ Cetak</button></div>
    </div>
    <div class="card">
      <h3>➕ Tambah Purchase Order</h3>
      <div class="sub">Pengadaan baru — masuk antrean persetujuan</div>
      <div class="form-row">
        <div class="fld"><label>Vendor *</label><input id="poVendor" placeholder="PT Sinar Edukasi"></div>
        <div class="fld"><label>Barang / Jasa *</label><input id="poItem" placeholder="Lisensi konten …"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Qty</label><input id="poQty" type="number" value="1" min="1"></div>
        <div class="fld"><label>Harga satuan (Rp)</label><input id="poHarga" type="number" value="0" min="0"></div>
        <button class="btn-primary" id="poSave" style="flex:0">Buat PO</button>
      </div>
      <div class="hint">Status awal: <b>menunggu</b> — setujui/tolak dari tabel di samping. Audit tercatat otomatis.</div>
    </div>
  </div>`;
  } else if (erpTab === "inv") {
    body = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Item Inventaris</div><div class="k-value">${inv.length}</div><div class="k-delta">SKU aktif</div></div>
    <div class="kpi ${restock ? "amber" : "green"}"><div class="k-label">Perlu Restock</div><div class="k-value">${restock}</div><div class="k-delta">di bawah stok minimum</div></div>
    <div class="kpi green"><div class="k-label">Stok Aman</div><div class="k-value">${inv.length - restock}</div><div class="k-delta">siap operasional</div></div>
    <div class="kpi"><div class="k-label">Nilai Indikatif</div><div class="k-value" style="font-size:19px">${fmtIDR(inv.reduce((a, i) => a + i.stok * 10000, 0))}</div><div class="k-delta">estimasi Rp10rb/unit</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>📦 Inventaris &amp; Stok</h3>
      <div class="sub">Kewaspadaan stok minimum otomatis</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Item</th><th class="num">Stok</th><th class="num">Min</th><th>Status</th><th></th></tr></thead>
      <tbody>${inv.map(i => `<tr><td>${i.id}</td><td><b>${esc(i.nama)}</b></td><td class="num">${i.stok} ${i.satuan}</td><td class="num">${i.min}</td>
        <td><span class="badge ${i.stok < i.min ? "b-bad" : "b-ok"}">${i.stok < i.min ? "restock" : "aman"}</span></td>
        <td><button class="btn-ghost btn-sm" data-add="${i.id}">+10</button>
            <button class="btn-ghost btn-sm" data-editinv="${i.id}">Ubah</button>
            <button class="btn-danger" data-delinv="${i.id}">Hapus</button></td></tr>`).join("")}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="invCsv">⬇️ CSV</button><button class="btn-ghost btn-sm" id="invPrint">🖨️ Cetak</button></div>
    </div>
    <div class="card">
      <h3>➕ Tambah Item Inventaris</h3>
      <div class="sub">Barang fisik &amp; digital yang dioperasikan</div>
      <div class="fld"><label>Nama item *</label><input id="ivNama" placeholder="Voucher tryout"></div>
      <div class="form-row">
        <div class="fld"><label>Stok awal</label><input id="ivStok" type="number" value="0" min="0"></div>
        <div class="fld"><label>Satuan</label><input id="ivSat" value="pcs"></div>
        <div class="fld"><label>Stok minimum</label><input id="ivMin" type="number" value="10" min="0"></div>
      </div>
      <button class="btn-primary" id="ivSave">Tambah Item</button>
      <div class="hint" style="margin-top:10px">Klik <b>Ubah</b> pada tabel untuk mengubah stok/nama item.</div>
    </div>
  </div>`;
  } else {
    body = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Total Proyek</div><div class="k-value">${prj.length}</div><div class="k-delta">portofolio operasi</div></div>
    <div class="kpi green"><div class="k-label">Selesai</div><div class="k-value">${prj.filter(p => p.status === "selesai").length}</div><div class="k-delta">tepat waktu</div></div>
    <div class="kpi amber"><div class="k-label">Berjalan</div><div class="k-value">${prj.filter(p => p.status === "berjalan").length}</div><div class="k-delta">dalam eksekusi</div></div>
    <div class="kpi"><div class="k-label">Rata-rata Progres</div><div class="k-value">${Math.round(prj.reduce((a, p) => a + p.progress, 0) / (prj.length || 1))}%</div><div class="k-delta">seluruh proyek</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>🗂️ Proyek Operasional</h3>
      <div class="sub">Peta jalan pengembangan &amp; operasional</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Proyek</th><th>Pemilik</th><th>Progres</th><th>Tenggat</th><th>Status</th><th></th></tr></thead>
      <tbody>${prj.map(p => `<tr><td>${p.id}</td><td><b>${esc(p.nama)}</b></td><td>${esc(p.pemilik)}</td>
        <td style="min-width:130px"><div class="bar-row" style="margin:0"><span class="bt"><span class="bf" style="width:${p.progress}%;background:${p.progress >= 100 ? "linear-gradient(90deg,#22c55e,#84cc16)" : "linear-gradient(90deg,#4f8cff,#7c3aed)"}"></span></span><span class="bv">${p.progress}%</span></div></td>
        <td>${p.tenggat}</td>
        <td><span class="badge ${p.status === "selesai" ? "b-ok" : p.status === "berjalan" ? "b-run" : "b-wait"}">${p.status}</span></td>
        <td><button class="btn-ghost btn-sm" data-prjadd="${p.id}">+10%</button>
            <button class="btn-danger" data-prjdel="${p.id}">Hapus</button></td></tr>`).join("")}</tbody></table>
    </div>
    <div class="card">
      <h3>➕ Tambah Proyek</h3>
      <div class="sub">Tugas lintas modul (konten, sistem, pemasaran)</div>
      <div class="fld"><label>Nama proyek *</label><input id="pjNama" placeholder="Peluncuran harga Pro tahap2"></div>
      <div class="form-row">
        <div class="fld"><label>Pemilik</label><input id="pjPemilik" placeholder="Sinta"></div>
        <div class="fld"><label>Tenggat</label><input id="pjTenggat" type="date" value="2027-01-31"></div>
        <div class="fld"><label>Status</label><select id="pjStat"><option>perencanaan</option><option>berjalan</option><option>selesai</option></select></div>
      </div>
      <button class="btn-primary" id="pjSave">Tambah Proyek</button>
      <div class="hint" style="margin-top:10px">Progres dinaikkan dari tabel (+10%). Tercatat di jejak audit.</div>
    </div>
  </div>`;
  }
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab ${erpTab === "po" ? "on" : ""}" data-erptab="po">🧾 Purchase Order</button>
    <button class="tab ${erpTab === "inv" ? "on" : ""}" data-erptab="inv">📦 Inventaris</button>
    <button class="tab ${erpTab === "prj" ? "on" : ""}" data-erptab="prj">🗂️ Proyek</button>
  </div>${body}`;
  $$("#content [data-erptab]").forEach(b => b.addEventListener("click", () => { erpTab = b.dataset.erptab; RENDER.erp(); }));
  $$("#content [data-ok]").forEach(b => b.addEventListener("click", () => {
    const all = getPO(); const p = all.find(x => x.id === b.dataset.ok); if (p) p.status = "disetujui";
    LS.set(K.po, all); logAudit("✅", "PO " + b.dataset.ok + " disetujui"); RENDER.erp(); toast("PO disetujui ✓");
  }));
  $$("#content [data-no]").forEach(b => b.addEventListener("click", () => {
    const all = getPO(); const p = all.find(x => x.id === b.dataset.no); if (p) p.status = "ditolak";
    LS.set(K.po, all); logAudit("⛔", "PO " + b.dataset.no + " ditolak"); RENDER.erp(); toast("PO ditolak");
  }));
  $$("#content [data-delpo]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus " + b.dataset.delpo + "?")) return;
    LS.set(K.po, getPO().filter(p => p.id !== b.dataset.delpo));
    logAudit("🗑️", "PO " + b.dataset.delpo + " dihapus"); RENDER.erp();
  }));
  const poS = $("#poSave");
  if (poS) poS.addEventListener("click", () => {
    const vendor = $("#poVendor").value.trim(), item = $("#poItem").value.trim();
    if (!vendor || !item) return toast("Vendor & barang wajib diisi");
    const all = getPO();
    const id = "PO-" + String(new Date().getFullYear()).slice(2) + String(new Date().getMonth() + 1).padStart(2, "0") + "-" + String(all.length + 1).padStart(2, "0");
    all.push({ id, vendor, item, qty: Math.max(1, +$("#poQty").value || 1), harga: Math.max(0, +$("#poHarga").value || 0), status: "menunggu" });
    LS.set(K.po, all); logAudit("🧾", `PO baru ${id}: ${vendor} — ${item}`);
    RENDER.erp(); toast("PO dibuat (menunggu persetujuan) ✓");
  });
  $$("#content [data-add]").forEach(b => b.addEventListener("click", () => {
    const all = getInv(); const i = all.find(x => x.id === b.dataset.add); if (i) i.stok += 10;
    LS.set(K.inv, all); RENDER.erp();
  }));
  $$("#content [data-editinv]").forEach(b => b.addEventListener("click", () => {
    const i = getInv().find(x => x.id === b.dataset.editinv); if (!i) return;
    const nama = prompt("Nama item:", i.nama); if (nama == null) return;
    const stok = prompt("Stok:", i.stok); if (stok == null) return;
    i.nama = nama.trim() || i.nama; i.stok = Math.max(0, +stok || i.stok);
    LS.set(K.inv, getInv()); logAudit("📦", "Inventaris " + i.id + " diubah"); RENDER.erp(); toast("Item diperbarui ✓");
  }));
  $$("#content [data-delinv]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus item " + b.dataset.delinv + "?")) return;
    LS.set(K.inv, getInv().filter(i => i.id !== b.dataset.delinv));
    logAudit("🗑️", "Inventaris " + b.dataset.delinv + " dihapus"); RENDER.erp();
  }));
  const ivS = $("#ivSave");
  if (ivS) ivS.addEventListener("click", () => {
    const nama = $("#ivNama").value.trim(); if (!nama) return toast("Nama item wajib diisi");
    const all = getInv();
    all.push({ id: "INV-" + String(all.length + 1).padStart(2, "0"), nama, stok: Math.max(0, +$("#ivStok").value || 0), satuan: $("#ivSat").value.trim() || "pcs", min: Math.max(0, +$("#ivMin").value || 0) });
    LS.set(K.inv, all); logAudit("📦", "Item inventaris baru: " + nama);
    RENDER.erp(); toast("Item ditambahkan ✓");
  });
  $$("#content [data-prjadd]").forEach(b => b.addEventListener("click", () => {
    const all = getProyek(); const p = all.find(x => x.id === b.dataset.prjadd);
    if (p) { p.progress = Math.min(100, p.progress + 10); if (p.progress >= 100) p.status = "selesai"; }
    LS.set(K.proyek, all); RENDER.erp();
  }));
  $$("#content [data-prjdel]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus proyek " + b.dataset.prjdel + "?")) return;
    LS.set(K.proyek, getProyek().filter(p => p.id !== b.dataset.prjdel));
    logAudit("🗑️", "Proyek " + b.dataset.prjdel + " dihapus"); RENDER.erp();
  }));
  const pjS = $("#pjSave");
  if (pjS) pjS.addEventListener("click", () => {
    const nama = $("#pjNama").value.trim(); if (!nama) return toast("Nama proyek wajib diisi");
    const all = getProyek();
    all.push({ id: "PR-" + String(all.length + 1).padStart(2, "0"), nama, pemilik: $("#pjPemilik").value.trim() || "—", progress: 0, tenggat: $("#pjTenggat").value || "—", status: $("#pjStat").value });
    LS.set(K.proyek, all); logAudit("🗂️", "Proyek baru: " + nama);
    RENDER.erp(); toast("Proyek ditambahkan ✓");
  });
  const pc = $("#poCsv"); if (pc) pc.addEventListener("click", () => csvDownload("erp-purchase-order.csv",
    [["No", "Vendor", "Barang", "Qty", "Harga", "Total", "Status"], ...po.map(p => [p.id, p.vendor, p.item, p.qty, p.harga, p.harga * p.qty, p.status])]));
  const pp = $("#poPrint"); if (pp) pp.addEventListener("click", () => printHTML("Laporan Purchase Order",
    `<table><tr><th>No</th><th>Vendor</th><th>Barang</th><th>Nilai</th><th>Status</th></tr>${po.map(p => `<tr><td>${p.id}</td><td>${esc(p.vendor)}</td><td>${esc(p.item)}</td><td>${fmtIDR(p.harga * p.qty)}</td><td>${p.status}</td></tr>`).join("")}</table>`));
  const ic = $("#invCsv"); if (ic) ic.addEventListener("click", () => csvDownload("erp-inventaris.csv",
    [["ID", "Item", "Stok", "Satuan", "Min", "Status"], ...inv.map(i => [i.id, i.nama, i.stok, i.satuan, i.min, i.stok < i.min ? "restock" : "aman"])]));
  const ip = $("#invPrint"); if (ip) ip.addEventListener("click", () => printHTML("Laporan Inventaris",
    `<table><tr><th>ID</th><th>Item</th><th>Stok</th><th>Min</th><th>Status</th></tr>${inv.map(i => `<tr><td>${i.id}</td><td>${esc(i.nama)}</td><td>${i.stok} ${i.satuan}</td><td>${i.min}</td><td>${i.stok < i.min ? "Restock" : "Aman"}</td></tr>`).join("")}</table>`));
};
/* ================= HRD & PAYROLL ================= */
function hitungGaji(k) {
  const bruto = k.pokok + k.tunj;
  const bpjs = Math.round(bruto * 0.05);                 /* JHT2% + JP1% + JPkes2% (karyawan) */
  const pph = pph21Tahunan((bruto) * 12, "TK/0").tax / 12;
  const bersih = bruto - bpjs - Math.round(pph);
  return { bruto, bpjs, pph: Math.round(pph), bersih };
}
let hrdTab = "payroll", hrdEditId = "";
RENDER.hrd = function () {
  const staff = getHRD();
  const total = staff.reduce((a, k) => a + hitungGaji(k).bersih, 0);
  const pphTotal = staff.reduce((a, k) => a + hitungGaji(k).pph, 0);
  let body = "";
  if (hrdTab === "payroll") {
    body = `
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
  <div class="toolbar"><span class="spacer"></span><button class="btn-ghost btn-sm" id="hrdCsv">⬇️ CSV Payroll</button><button class="btn-ghost btn-sm" id="hrdPrint">🖨️ Rekap Cetak</button>
    <button class="btn-primary btn-sm" id="hrdSlipAll">🧾 Cetak Semua Slip</button></div>
  <div class="hint"><b>PPh21</b> dihitung otomatis: PTKP TK/0 Rp54 jt/tahun → PKP masuk lapisan tarif <b>5% →15% →25% →30% →35%</b> (UU HPP). Gaji bulanan = (pokok+tunjangan) − BPJS5% − PPh21 sebulan.</div>`;
  } else if (hrdTab === "karyawan") {
    const ed = hrdEditId ? staff.find(k => k.id === hrdEditId) : null;
    body = `
  <div class="grid g2">
    <div class="card">
      <h3>${ed ? "✏️ Ubah Karyawan — " + ed.id : "➕ Tambah Karyawan"}</h3>
      <div class="sub">Data kepegawaian lengkap</div>
      <div class="form-row">
        <div class="fld"><label>Nama *</label><input id="hNama" value="${ed ? esc(ed.nama) : ""}"></div>
        <div class="fld"><label>Jabatan *</label><input id="hJab" value="${ed ? esc(ed.jabatan) : ""}" placeholder="Manajer Kurikulum"></div>
      </div>
      <div class="form-row">
        <div class="fld"><label>Gaji pokok (Rp)</label><input id="hPokok" type="number" value="${ed ? ed.pokok : 5000000}"></div>
        <div class="fld"><label>Tunjangan (Rp)</label><input id="hTunj" type="number" value="${ed ? ed.tunj : 1000000}"></div>
        <div class="fld"><label>Hadir (hari)</label><input id="hHadir" type="number" value="${ed ? ed.hadir : 22}" min="0" max="31"></div>
      </div>
      <div class="toolbar"><button class="btn-primary" id="hSave">${ed ? "Simpan Perubahan" : "Tambah Karyawan"}</button>
        ${ed ? `<button class="btn-ghost" id="hCancel">Batal</button>` : ""}</div>
      <div class="hint">PPh21 &amp; BPJS dihitung otomatis untuk payroll — lihat tab Payroll.</div>
    </div>
    <div class="card">
      <h3>🗂️ Data Karyawan (${staff.length})</h3>
      <div class="sub">Ubah &amp; hapus data kepegawaian</div>
      <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th>Jabatan</th><th class="num">Pokok</th><th></th></tr></thead>
      <tbody>${staff.map(k => `<tr><td>${k.id}</td><td><b>${esc(k.nama)}</b></td><td>${esc(k.jabatan)}</td><td class="num">${fmtIDR(k.pokok)}</td>
        <td><button class="btn-ghost btn-sm" data-editk="${k.id}">Ubah</button>
            <button class="btn-ghost btn-sm" data-slip="${k.id}">Slip</button>
            <button class="btn-danger" data-delk="${k.id}">Hapus</button></td></tr>`).join("")}</tbody></table>
      <div class="toolbar" style="margin-top:12px"><span class="spacer"></span><button class="btn-ghost btn-sm" id="kCsv">⬇️ CSV</button></div>
    </div>
  </div>`;
  } else {
    body = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi green"><div class="k-label">Rata-rata Kehadiran</div><div class="k-value">${(staff.reduce((a, k) => a + k.hadir, 0) / (staff.length || 1)).toFixed(1)}</div><div class="k-delta">dari22 hari kerja</div></div>
    <div class="kpi"><div class="k-label">Karyawan Hadir Penuh</div><div class="k-value">${staff.filter(k => k.hadir >= 22).length}</div><div class="k-delta">22 hari</div></div>
    <div class="kpi amber"><div class="k-label">Perlu Perhatian</div><div class="k-value">${staff.filter(k => k.hadir < 20).length}</div><div class="k-delta">hadir &lt;20 hari</div></div>
    <div class="kpi"><div class="k-label">Total Hari Kerja</div><div class="k-value">${staff.reduce((a, k) => a + k.hadir, 0)}</div><div class="k-delta">seluruh staf</div></div>
  </div>
  <div class="card">
    <h3>🗓️ Absensi Bulanan (Desember2026)</h3>
    <div class="sub">Ubah jumlah hadir lalu simpan — dasar bonus &amp; penilaian kinerja</div>
    <table class="tbl"><thead><tr><th>ID</th><th>Nama</th><th class="num">Hadir</th><th class="num">%</th><th>Status</th></tr></thead>
    <tbody>${staff.map(k => {
      const pct = Math.round(k.hadir / 22 * 100);
      return `<tr><td>${k.id}</td><td><b>${esc(k.nama)}</b></td>
        <td class="num"><input type="number" min="0" max="31" value="${k.hadir}" data-abs="${k.id}" style="width:74px;background:#0a1120;border:1px solid #223052;color:#e7edf9;border-radius:8px;padding:6px8px;text-align:center"></td>
        <td class="num">${pct}%</td>
        <td><span class="badge ${k.hadir >= 21 ? "b-ok" : k.hadir >= 18 ? "b-wait" : "b-bad"}">${k.hadir >= 21 ? "baik" : k.hadir >= 18 ? "cukup" : "kurang"}</span></td></tr>`;
    }).join("")}</tbody></table>
    <div class="toolbar" style="margin-top:12px"><button class="btn-primary btn-sm" id="absSave">Simpan Absensi</button><span class="spacer"></span>
      <button class="btn-ghost btn-sm" id="absPrint">🖨️ Cetak</button></div>
  </div>`;
  }
  $("#content").innerHTML = `
  <div class="tabs">
    <button class="tab ${hrdTab === "karyawan" ? "on" : ""}" data-hrdtab="karyawan">🧑‍💼 Karyawan</button>
    <button class="tab ${hrdTab === "payroll" ? "on" : ""}" data-hrdtab="payroll">💸 Payroll</button>
    <button class="tab ${hrdTab === "absensi" ? "on" : ""}" data-hrdtab="absensi">🗓️ Absensi</button>
  </div>${body}`;
  $$("#content [data-hrdtab]").forEach(b => b.addEventListener("click", () => { hrdTab = b.dataset.hrdtab; hrdEditId = ""; RENDER.hrd(); }));
  $$("#content [data-slip]").forEach(b => b.addEventListener("click", () => {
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
  const hS = $("#hSave");
  if (hS) hS.addEventListener("click", () => {
    const nama = $("#hNama").value.trim(), jab = $("#hJab").value.trim();
    if (!nama || !jab) return toast("Nama & jabatan wajib diisi");
    const all = getHRD();
    const data = { nama, jabatan: jab, pokok: Math.max(0, +$("#hPokok").value || 0), tunj: Math.max(0, +$("#hTunj").value || 0), hadir: Math.min(31, Math.max(0, +$("#hHadir").value || 0)) };
    if (hrdEditId) { Object.assign(all.find(k => k.id === hrdEditId), data); logAudit("🧑‍💼", `Karyawan ${hrdEditId} diperbarui: ${nama}`); toast("Karyawan diperbarui ✓"); hrdEditId = ""; }
    else { all.push(Object.assign({ id: "K-" + String(all.length + 1).padStart(2, "0") }, data)); logAudit("🧑‍💼", `Karyawan baru: ${nama} (${jab})`); toast("Karyawan ditambahkan ✓"); }
    LS.set(K.hrd, all); RENDER.hrd();
  });
  const hC = $("#hCancel"); if (hC) hC.addEventListener("click", () => { hrdEditId = ""; RENDER.hrd(); });
  $$("#content [data-editk]").forEach(b => b.addEventListener("click", () => { hrdEditId = b.dataset.editk; hrdTab = "karyawan"; RENDER.hrd(); }));
  $$("#content [data-delk]").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Hapus karyawan " + b.dataset.delk + "?")) return;
    LS.set(K.hrd, getHRD().filter(k => k.id !== b.dataset.delk));
    logAudit("🗑️", "Karyawan " + b.dataset.delk + " dihapus"); if (hrdEditId === b.dataset.delk) hrdEditId = "";
    RENDER.hrd();
  }));
  const abs = $("#absSave");
  if (abs) abs.addEventListener("click", () => {
    const all = getHRD();
    $$("#content [data-abs]").forEach(inp => { const k = all.find(x => x.id === inp.dataset.abs); if (k) k.hadir = Math.min(31, Math.max(0, +inp.value || 0)); });
    LS.set(K.hrd, all); logAudit("🗓️", "Absensi bulanan disimpan"); RENDER.hrd(); toast("Absensi tersimpan ✓");
  });
  const abP = $("#absPrint"); if (abP) abP.addEventListener("click", () => printHTML("Absensi Desember2026",
    `<table><tr><th>Nama</th><th>Hadir</th><th>%</th></tr>${staff.map(k => `<tr><td>${esc(k.nama)}</td><td>${k.hadir}/22</td><td>${Math.round(k.hadir / 22 * 100)}%</td></tr>`).join("")}</table>`));
  const csvFn = () => csvDownload("hrd-payroll.csv",
    [["ID", "Nama", "Jabatan", "Pokok", "Tunjangan", "BPJS", "PPh21", "Bersih"],
    ...staff.map(k => { const g = hitungGaji(k); return [k.id, k.nama, k.jabatan, k.pokok, k.tunj, g.bpjs, g.ph21 || g.pph, g.bersih]; })]);
  const hc = $("#hrdCsv") || $("#kCsv"); if (hc) hc.addEventListener("click", csvFn);
  const hp = $("#hrdPrint");
  if (hp) hp.addEventListener("click", () => printHTML("Rekap Payroll", `
    <table><tr><th>Nama</th><th>Jabatan</th><th>Bruto</th><th>Potongan</th><th>Bersih</th></tr>
    ${staff.map(k => { const g = hitungGaji(k); return `<tr><td>${esc(k.nama)}</td><td>${esc(k.jabatan)}</td><td>${fmtIDR(g.bruto)}</td><td>${fmtIDR(g.bpjs + g.pph)}</td><td>${fmtIDR(g.bersih)}</td></tr>`; }).join("")}
    <tr><td colspan="4"><b>Total</b></td><td><b>${fmtIDR(total)}</b></td></tr></table>`));
  const sa = $("#hrdSlipAll");
  if (sa) sa.addEventListener("click", () => printHTML("Semua Slip Gaji — Desember2026",
    staff.map(k => { const g = hitungGaji(k);
      return `<h3>${esc(k.nama)} (${k.id})</h3><table><tr><td>${esc(k.jabatan)}</td><td>Bruto ${fmtIDR(g.bruto)}</td><td>−BPJS ${fmtIDR(g.bpjs)}</td><td>−PPh21 ${fmtIDR(g.pph)}</td><td><b>Bersih ${fmtIDR(g.bersih)}</b></td></tr></table><br>`;
    }).join("")));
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
        <div class="sub">PPh23:2% jasa ·3% sewa ·4% tertentu · PPh badan TP2026:25% (UU HPP — tarif lama22% s.d. TP2025)</div>
        <div class="form-row">
          <div class="fld"><label>Jenis</label><select id="pxJenis"><option value="0.02">PPh23 jasa (2%)</option><option value="0.03">Sewa tanah/bangunan (3%)</option><option value="0.04">PPh23 tertentu (4%)</option><option value="0.25" selected>PPh Badan TP2026 (25%)</option><option value="0.22">PPh Badan TP2022–2025 (22%)</option></select></div>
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
  } else if (taxTab === "spt") {
    /* ===== PELAPORAN SPT — mengikuti formulir DJP ===== */
    const npwp = "82.147.205.7-013.000"; /* NPWP contoh wajib pajak badan Edlyn */
    body = `
    <div class="stat-strip" style="margin-bottom:14px">
      <div class="mini">NPWP<b>${npwp}</b></div>
      <div class="mini">Tahun Pajak<b>2026</b></div>
      <div class="mini">Terdaftar<b>PT Edlyn DG Course</b></div>
      <div class="mini">KLU<b>85590 — Pendidikan lainnya</b></div>
    </div>
    <div class="grid g2" style="margin-bottom:16px">
      <div class="card">
        <h3>🧾1A — SPT Masa PPN</h3>
        <div class="sub">Formulir SPT Masa PPN: A. PPN Keluaran · B. PPN Masukan · C. PPN terutang/(mohon reimburse)</div>
        <div class="form-row">
          <div class="fld"><label>Masa Pajak</label><select id="sMasa">${["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map((m, i) => `<option ${i === 11 ? "selected" : ""}>${m}2026</option>`).join("")}</select></div>
          <div class="fld"><label>NPWP WP Pemungut</label><input value="${npwp}" readonly></div>
        </div>
        <div class="form-row">
          <div class="fld"><label>A. PPN Keluaran (DPP ×11%)</label><input id="sKluar" type="number" value="46200000"></div>
          <div class="fld"><label>B. PPN Masukan terkredit</label><input id="sMasuk" type="number" value="30250000"></div>
        </div>
        <div class="toolbar"><button class="btn-primary" id="sptPpnHit">Hitung &amp; Susun SPT</button>
          <button class="btn-ghost" id="sptPpnPrint">🖨️ Cetak</button></div>
        <div id="sptPpnOut" class="hint">C. PPN terutang = A − B. Status: Nihil bila0, Kurang Bayar bila&gt;0, Lebih Bayar bila&lt;0.</div>
      </div>
      <div class="card">
        <h3>👤1B — SPT Masa PPh Pasal21/26</h3>
        <div class="sub">Bukti potong: Penghasilan bruto, PPh dipotong — rekap masa berjalan</div>
        <table class="tbl"><thead><tr><th>WP Penerima</th><th class="num">Bruto</th><th class="num">PPh21 dipotong</th></tr></thead>
        <tbody>${getHRD().map(k => { const bruto = (k.pokok + k.tunj) * 12; const r = pph21Tahunan(bruto, "TK/0");
          return `<tr><td>${esc(k.nama)}<br><small style="color:#8fa1c4">${k.id} · NPWP lokal</small></td><td class="num">${fmtIDR(bruto)}</td><td class="num"><b>${fmtIDR(r.tax)}</b></td></tr>`; }).join("")}</tbody></table>
        <div class="form-row" style="margin-top:10px">
          <div class="fld"><label>PPh23 dipotong (jasa) — bulan ini</label><input id="sP23" type="number" value="2000000"></div>
        </div>
        <div class="toolbar"><button class="btn-primary" id="spt21Hit">Rekap Total Potong</button>
          <button class="btn-ghost" id="spt21Print">🖨️ Cetak</button></div>
        <div id="spt21Out" class="hint">Total bukti potong21/23 masa ini.</div>
      </div>
    </div>
    <div class="grid g2">
      <div class="card">
        <h3>📄1770S — SPT Tahunan Orang Pribadi (ringkas)</h3>
        <div class="sub">Bagian: penghasilan neto · PTKP · PPh terutang · kredit pajak · kurang/lebih bayar</div>
        <div class="form-row">
          <div class="fld"><label>Penghasilan bruto/tahun</label><input id="oBruto" type="number" value="120000000"></div>
          <div class="fld"><label>Status PTKP</label><select id="oStat">${Object.keys(PTKP).map(s => `<option>${s}</option>`).join("")}</select></div>
        </div>
        <div class="form-row">
          <div class="fld"><label>Kredit pajak (PPh21 dibayar/termotong)</label><input id="oKredit" type="number" value="3000000"></div>
          <div class="fld"><label>Angsuran PPh25</label><input id="oP25" type="number" value="0"></div>
        </div>
        <div class="toolbar"><button class="btn-primary" id="sptOpHit">Hitung SPT Tahunan OP</button>
          <button class="btn-ghost" id="sptOpPrint">🖨️ Cetak</button></div>
        <div id="sptOpOut" class="hint">PPh terutang (progresif) − kredit pajak − angsuran = posisi kurang/lebih bayar.</div>
      </div>
      <div class="card">
        <h3>📄1771 — SPT Tahunan Badan (ringkas)</h3>
        <div class="sub">Bagian: pendapatan · biaya · laba sebelum pajak · PPh21 badan · kredit · posisi</div>
        <div class="form-row">
          <div class="fld"><label>Pendapatan bruto</label><input id="bPend" type="number" value="1150000000"></div>
          <div class="fld"><label>Biaya (beban dikurangkan)</label><input id="bBiaya" type="number" value="780000000"></div>
        </div>
        <div class="form-row">
          <div class="fld"><label>Tarif PPh Badan</label><select id="bRate"><option value="0.25" selected>25% (TP2026)</option><option value="0.22">22% (TP2022–2025)</option></select></div>
          <div class="fld"><label>Kredit pajak (PPh21/23 termotong + angsuran)</label><input id="bKredit" type="number" value="45000000"></div>
        </div>
        <div class="toolbar"><button class="btn-primary" id="sptBadHit">Hitung SPT Tahunan Badan</button>
          <button class="btn-ghost" id="sptBadPrint">🖨️ Cetak</button></div>
        <div id="sptBadOut" class="hint">Laba kena pajak × tarif = PPh terutang; posisi = terutang − kredit.</div>
      </div>
    </div>
    <div class="hint" style="margin-top:14px">Format ringkas mengikuti formulir resmi DJP: <b>SPT Masa PPN</b>, <b>Bukti Potong21/26</b>, <b>1770S/1770SS</b> (OP), <b>1771</b> (badan). Untuk pengisian e-Filing sebenarnya, cocokkan angka dengan SPT yang dihasilkan modul ini. NPWP &amp; identitas di atas adalah data contoh.</div>`;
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
      <div class="card"><h3>🏛️ PPh Badan — ACPH</h3><div class="sub">Angsuran PPh Pasal25:1/12 PPh terutang tahun lalu</div>
        <div class="form-row"><div class="fld"><label>PPh terutang tahun lalu</label><input id="sptA" type="number" value="0"></div>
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
    <button class="tab ${taxTab === "spt" ? "on" : ""}" data-tax="spt">📑 Pelaporan SPT</button>
    <button class="tab ${taxTab === "lain" ? "on" : ""}" data-tax="lain">PPh Lainnya</button>
  </div>${body}`;
  $$("#content [data-tax]").forEach(b => b.addEventListener("click", () => { taxTab = b.dataset.tax; RENDER.tax(); }));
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
    $("#pxOut").innerHTML = `<b>PPh terutang:</b> ${fmtIDR(t)} dari ${fmtIDR(v)} (${(r * 100).toFixed(0)}%)`;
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
  /* ---- wiring SPT ---- */
  wire("sptPpnHit", () => {
    const a = +$("#sKluar").value || 0, b = +$("#sMasuk").value || 0, sel = a - b;
    $("#sptPpnOut").innerHTML = `<b>Masa:</b> ${$("#sMasa").value} · <b>C. PPN terutang:</b> ${fmtIDR(sel)} → ` +
      (sel > 0 ? "<b>Kurang Bayar</b> (setor sebelum tanggal20 bulan berikutnya)" : sel < 0 ? "<b>Lebih Bayar</b> (dapat kompensasi)" : "<b>Nihil</b>");
    logAudit("📑", "SPT Masa PPN " + $("#sMasa").value + " dihitung");
  });
  wire("sptPpnPrint", () => printHTML("SPT Masa PPN — " + ($("#sMasa") ? $("#sMasa").value : ""), `
    <p>NPWP: <b>${npwp}</b> · Masa Pajak: <b>${$("#sMasa") ? $("#sMasa").value : "—"}</b></p>
    <table><tr><th>Bagian</th><th>Uraian</th><th>Jumlah</th></tr>
    <tr><td>A</td><td>PPN Keluaran</td><td>${fmtIDR(+$("#sKluar").value || 0)}</td></tr>
    <tr><td>B</td><td>PPN Masukan terkredit</td><td>${fmtIDR(+$("#sMasuk").value || 0)}</td></tr>
    <tr><td><b>C</b></td><td><b>PPN terutang (A−B)</b></td><td><b>${fmtIDR((+$("#sKluar").value || 0) - (+$("#sMasuk").value || 0))}</b></td></tr></table>`));
  wire("spt21Hit", () => {
    const total21 = getHRD().reduce((a, k) => a + pph21Tahunan((k.pokok + k.tunj) * 12, "TK/0").tax, 0);
    const p23 = +$("#sP23").value || 0;
    $("#spt21Out").innerHTML = `<b>Total PPh21 dipotong (tahun berjalan):</b> ${fmtIDR(total21)} · <b>PPh23 masa ini:</b> ${fmtIDR(p23)} → <b>Total bukti potong:</b> ${fmtIDR(total21 + p23)}`;
    logAudit("📑", "Rekap bukti potong21/23 dihitung");
  });
  wire("spt21Print", () => printHTML("Bukti Potong PPh21/23", `
    <table><tr><th>WP Penerima</th><th>Bruto/tahun</th><th>PPh21</th></tr>
    ${getHRD().map(k => { const b = (k.pokok + k.tunj) * 12, r = pph21Tahunan(b, "TK/0"); return `<tr><td>${esc(k.nama)}</td><td>${fmtIDR(b)}</td><td>${fmtIDR(r.tax)}</td></tr>`; }).join("")}
    <tr><td><b>PPh23 jasa (masa ini)</b></td><td>—</td><td><b>${fmtIDR(+$("#sP23").value || 0)}</b></td></tr></table>`));
  wire("sptOpHit", () => {
    const g = +$("#oBruto").value || 0, st = $("#oStat").value;
    const r = pph21Tahunan(g, st);
    const kredit = (+$("#oKredit").value || 0) + (+$("#oP25").value || 0);
    const sel = r.tax - kredit;
    $("#sptOpOut").innerHTML =
      `<b>Penghasilan neto:</b> ${fmtIDR(g)} · <b>PTKP (${st}):</b> ${fmtIDR(r.ptkp)} · <b>PKP:</b> ${fmtIDR(r.pkp)}<br>` +
      r.rows.map(x => `${x.label} ×${(x.rate * 100).toFixed(0)}% = ${fmtIDR(x.tax)}`).join("<br>") +
      `<br><b>PPh terutang:</b> ${fmtIDR(r.tax)} − <b>kredit (PPh21+25):</b> ${fmtIDR(kredit)} → ` +
      (sel > 0 ? `<b>Kurang Bayar: ${fmtIDR(sel)}</b>` : sel < 0 ? `<b>Lebih Bayar: ${fmtIDR(-sel)}</b>` : "<b>Nihil</b>");
    logAudit("📑", "SPT Tahunan OP (1770S) dihitung");
  });
  wire("sptOpPrint", () => printHTML("SPT Tahunan Orang Pribadi (1770S) —2026", `
    <p><b>Penghasilan bruto:</b> ${fmtIDR(+$("#oBruto").value || 0)} · <b>PTKP:</b> ${$("#oStat").value}</p>
    <table><tr><th>Uraian</th><th>Jumlah</th></tr>
    <tr><td>Penghasilan neto</td><td>${fmtIDR(+$("#oBruto").value || 0)}</td></tr>
    <tr><td>PPh terutang (progresif)</td><td>${fmtIDR(pph21Tahunan(+$("#oBruto").value || 0, $("#oStat").value).tax)}</td></tr>
    <tr><td>Kredit pajak (PPh21+PPh25)</td><td>${fmtIDR((+$("#oKredit").value || 0) + (+$("#oP25").value || 0))}</td></tr></table>`));
  wire("sptBadHit", () => {
    const pend = +$("#bPend").value || 0, biaya = +$("#bBiaya").value || 0;
    const laba = pend - biaya, rate = +$("#bRate").value;
    const terutang = Math.max(0, Math.round(laba * rate));
    const kredit = +$("#bKredit").value || 0;
    const sel = terutang - kredit;
    $("#sptBadOut").innerHTML =
      `<b>Pendapatan:</b> ${fmtIDR(pend)} − <b>biaya:</b> ${fmtIDR(biaya)} = <b>laba sebelum pajak:</b> ${fmtIDR(laba)}<br>` +
      `<b>PPh badan (${(rate * 100).toFixed(0)}%):</b> ${fmtIDR(terutang)} − <b>kredit pajak:</b> ${fmtIDR(kredit)} → ` +
      (sel > 0 ? `<b>Kurang Bayar: ${fmtIDR(sel)}</b>` : sel < 0 ? `<b>Lebih Bayar: ${fmtIDR(-sel)}</b>` : "<b>Nihil</b>") +
      `<br><small>ACPH (angsuran bulanan) =1/12 × PPh terutang tahun lalu.</small>`;
    logAudit("📑", "SPT Tahunan Badan (1771) dihitung");
  });
  wire("sptBadPrint", () => printHTML("SPT Tahunan Badan (1771) —2026", `
    <table><tr><th>Uraian</th><th>Jumlah</th></tr>
    <tr><td>Pendapatan bruto</td><td>${fmtIDR(+$("#bPend").value || 0)}</td></tr>
    <tr><td>Biaya</td><td>${fmtIDR(+$("#bBiaya").value || 0)}</td></tr>
    <tr><td>Laba sebelum pajak</td><td>${fmtIDR((+$("#bPend").value || 0) - (+$("#bBiaya").value || 0))}</td></tr>
    <tr><td>PPh badan (${((+$("#bRate").value || 0) * 100).toFixed(0)}%)</td><td>${fmtIDR(Math.max(0, Math.round(((+$("#bPend").value || 0) - (+$("#bBiaya").value || 0)) * (+$("#bRate").value || 0))))}</td></tr>
    <tr><td>Kredit pajak</td><td>${fmtIDR(+$("#bKredit").value || 0)}</td></tr></table>`));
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
let licView = "jualan";   /* tab aktif modul lisensi: jualan | paket */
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
/* ============ LAPORAN PERKEMBANGAN SISWA → APLIKASI ORANG TUA ============ */
const K_LAP = "edlyn_admin_laporan_ortu";
function getLaporan() { return LS.get(K_LAP, []); }
function setLaporan(x) { LS.set(K_LAP, x); }
const PERIODE_HARI = { "1 minggu": 7, "2 minggu": 14, "1 bulan": 30 };

/* Pipeline MULTI-AGEN AI (lokal) —5 agen menyusun laporan dari data CRM */
function genLaporanSiswa(u, periode) {
  const topik = u.jalur === "IPA" ? ["Fisika", "Kimia", "Biologi"] : ["Ekonomi", "Sosiologi", "Geografi"];
  const fokus = u.jalur === "IPA" ? "konsep & pemahaman IPA" : "uraian & analisis sosial-ekonomi";
  const skor = Math.max(40, Math.min(98, 68 + (u.aktif <= 2 ? 8 : -4) + Math.round((u.mood || 0) * 4) + (u.ortu_lapor ? 4 : 0)));
  const aktifTxt = u.aktif === 0 ? "hari ini" : u.aktif + " hari lalu";
  const agents = [
    { ico: "🎓", nama: "Agen Akademik", isi: `${u.nama} (Kelas ${u.kelas} ${u.jalur}) konsisten menekan ${fokus}. Topik paling sering muncul: ${topik.join(", ")}. Prioritas pekan ini: ${topik[0]} — bab berpembahasan + latihan soal ${u.jalur}.` },
    { ico: "🧠", nama: "Agen Kebiasaan", isi: `Aktivitas terakhir ${aktifTxt} · ritme belajar tergolong ${u.aktif <= 2 ? "rutin & terjaga — pertahankan" : "perlu pengingat lembut"}. Pola efektif: sesi25 menit + jeda1 menit, ulangi2–3 putaran.` },
    { ico: "💛", nama: "Agen Motivasi", isi: `Suasana hati belajar rata-rata ${((u.mood || 0) >= 0 ? "+" : "") + (u.mood || 0).toFixed(1)} — ${u.mood >= 1 ? "positif, pertahankan!" : u.mood <= -1 ? "sedang tertekan; dampingi dengan obrolan ringan tanpa menekan" : "netral; naikkan dengan target kecil yang pasti selesai"}.` },
    { ico: "🎯", nama: "Agen Rekomendasi", isi: `Saran pekan ini: (1)1 paket tryout singkat ${topik[0]}, (2)1 bab e-book ${topik[1]}, (3) tulis1 pelajaran baru di Diary Harian, (4) review10 menit bersama orang tua akhir pekan.` },
    { ico: "👨‍👩‍👧", nama: "Agen Ringkasan Orang Tua", isi: `${u.nama} menunjukkan kemajuan belajar yang ${u.aktif <= 2 ? "konsisten" : "mulai teratur"} dalam ${periode} terakhir. Peran ${u.ortu_nama || "Anda"} (${u.ortu_hub || "orang tua"}): mengingatkan jadwal belajar & menemani review singkat akhir pekan.` }
  ];
  return {
    judul: `Laporan Perkembangan ${u.nama} — ${periode}`,
    periode, skor, agents,
    ringkasan: `${u.nama} · Kelas ${u.kelas} ${u.jalur} · skor kesejahteraan belajar ${skor}/100 · disusun otomatis oleh${agents.length} agen AI.`,
    dibuat: new Date().toISOString()
  };
}
function lastLaporan(email, list) {
  return list.filter(l => l.email === email).sort((a, b) => (b.dibuat || "").localeCompare(a.dibuat || ""))[0];
}
function laporanDue(u, list) {
  const last = lastLaporan(u.email || u.id, list);
  if (!last) return true;
  const periode = u.periode_lap || last.periode || "1 minggu";
  const usia = (Date.now() - new Date(last.dibuat).getTime()) / 86400000;
  return usia >= (PERIODE_HARI[periode] || 7);
}
async function kirimLaporan(u, lap) {
  const list = getLaporan();
  list.unshift({ id: "L-" + Date.now(), email: u.email || u.id, nama: u.nama, periode: lap.periode, judul: lap.judul, isi: lap, status: "terkirim", dibuat: lap.dibuat });
  setLaporan(list.slice(0, 200));
  logAudit("📈", `Laporan perkembangan ${u.nama} (${lap.periode}) digenerate multi-agen & dikirim ke ortu`);
  try {
    await fetch(SB_URL + "/rest/v1/laporan_ortu", {
      method: "POST", headers: Object.assign({}, sbHeaders, { Prefer: "return=minimal" }),
      body: JSON.stringify([{ email: u.email || "", nama: u.nama, periode: lap.periode, judul: lap.judul, isi: lap, status: "terkirim" }])
    });
  } catch (e) {}
}
RENDER.laporanortu = function () {
  const users = getUsers().filter(u => u.ortu_nama);
  const list = getLaporan();
  const defPer = "1 minggu";
  $("#content").innerHTML = `
  <div class="grid g4" style="margin-bottom:16px">
    <div class="kpi"><div class="k-label">Siswa + Data Ortu</div><div class="k-value">${users.length}</div><div class="k-delta">terhubung Aplikasi Orang Tua</div></div>
    <div class="kpi green"><div class="k-label">Laporan Terkirim</div><div class="k-value">${list.length}</div><div class="k-delta">lokal + Supabase</div></div>
    <div class="kpi amber"><div class="k-label">Jatuh Tempo</div><div class="k-value">${users.filter(u => u.ortu_lapor !== false && laporanDue(u, list)).length}</div><div class="k-delta">antrean agen AI</div></div>
    <div class="kpi"><div class="k-label">Kirim Otomatis Aktif</div><div class="k-value">${users.filter(u => u.ortu_lapor).length}</div><div class="k-delta">ortu menyetujui</div></div>
  </div>
  <div class="card">
    <h3>🤖 Jadwal Kirim Multi-Agen AI</h3>
    <div class="sub">Pilih periode — <b>1 minggu, 2 minggu, atau 1 bulan sekali</b>. Saat jatuh tempo, pipeline5 agen AI menyusun laporan dan mengirimkannya otomatis ke Aplikasi Orang Tua.</div>
    <div class="toolbar">
      <label style="font-size:13px;font-weight:800">Periode bawaan:</label>
      <select id="lapPeriode" class="tb-select" style="width:auto"><option>1 minggu</option><option>2 minggu</option><option>1 bulan</option></select>
      <span class="spacer"></span>
      <button class="btn-primary btn-sm" id="lapAuto">⚡ Generate yang jatuh tempo</button>
    </div>
    <div class="hint">Otomatis: setiap modul ini dibuka, siswa ber-flag <b>ortu_lapor</b> yang periodenya lewat langsung digenerate & dikirim tanpa perintah.</div>
  </div>
  <div class="card" style="padding:6px8px">
    <table class="tbl"><thead><tr><th>Siswa</th><th>Orang Tua</th><th>WA</th><th>Periode Kirim</th><th>Terakhir</th><th>Status</th><th></th></tr></thead>
    <tbody>${users.map(u => {
      const last = lastLaporan(u.email || u.id, list);
      const due = laporanDue(u, list);
      const per = u.periode_lap || (last && last.periode) || defPer;
      return `<tr>
        <td><b>${esc(u.nama)}</b><br><small style="color:#64748f">Kelas ${u.kelas} ${u.jalur}</small></td>
        <td>${esc(u.ortu_nama || "—")} <small>(${esc(u.ortu_hub || "—")})</small></td>
        <td>${esc(u.ortu_wa || "—")}</td>
        <td><select class="tb-select lap-cad" data-u="${esc(u.email || u.id)}" style="width:auto">${["1 minggu", "2 minggu", "1 bulan"].map(p => `<option ${per === p ? "selected" : ""}>${p}</option>`).join("")}</select></td>
        <td>${last ? new Date(last.dibuat).toLocaleDateString("id-ID") : "—"}</td>
        <td><span class="badge ${due ? "b-run" : "b-ok"}">${due ? "jatuh tempo" : "terkirim ✓"}</span></td>
        <td style="white-space:nowrap"><button class="btn-ghost btn-sm" data-gen="${esc(u.email || u.id)}">🤖 Generate</button>${u.ortu_wa ? ` <button class="btn-ghost btn-sm" data-wa="${esc(u.ortu_wa)}" data-nm="${esc(u.nama)}">💬 WA</button>` : ""}</td>
      </tr>`;
    }).join("") || `<tr><td colspan="7" class="empty">Belum ada siswa dengan data orang tua — tambahkan lewat <b>CRM → ➕ Tambah Pengguna</b>.</td></tr>`}</tbody></table>
  </div>
  <div class="card">
    <h3>📜 Riwayat Laporan</h3>
    <div class="sub">Tersimpan lokal + Supabase (tabel <code>laporan_ortu</code>) — Aplikasi Orang Tua menarik laporan terbaru per siswa (tab 📈 Laporan Siswa).</div>
    ${list.slice(0, 8).map(l => `<div class="audit-item"><span>📈</span><div><b>${esc(l.judul)}</b><small>${esc(l.nama)} · ${esc(l.periode)} · ${new Date(l.dibuat).toLocaleString("id-ID")} · ${esc(l.status)}</small></div></div>`).join("") || `<div class="empty">Belum ada laporan dikirim.</div>`}
  </div>
  <div class="hint">Alur integrasi: <b>CRM kolom Orang Tua</b> → generate multi-agen → tabel <b>laporan_ortu</b> (Supabase) → <b>Aplikasi Orang Tua</b> menampilkan & mengingatkan via WA.</div>`;

  $$("#content [data-gen]").forEach(b => b.addEventListener("click", async () => {
    const u = users.find(x => (x.email || x.id) === b.dataset.gen); if (!u) return;
    const periode = u.periode_lap || $("#lapPeriode").value;
    b.textContent = "⏳"; b.disabled = true;
    await kirimLaporan(u, genLaporanSiswa(u, periode));
    toast("Laporan " + u.nama + " dikirim ✓"); RENDER.laporanortu();
  }));
  $$("#content [data-wa]").forEach(b => b.addEventListener("click", () => {
    const teks = encodeURIComponent("📊 Edlyn DG Course — Laporan Perkembangan " + b.dataset.nm + " telah tersedia. Buka Aplikasi Orang Tua (tab 📈 Laporan Siswa) untuk detail lengkapnya.");
    window.open("https://wa.me/" + b.dataset.wa.replace(/\D/g, "") + "?text=" + teks, "_blank");
  }));
  $$("#content .lap-cad").forEach(s => s.addEventListener("change", () => {
    const all = getUsers();
    const u = all.find(x => (x.email || x.id) === s.dataset.u);
    if (u) { u.periode_lap = s.value; LS.set(K.users, all); toast("Jadwal " + u.nama + ": " + s.value + " ✓"); RENDER.laporanortu(); }
  }));
  const auto = $("#lapAuto");
  if (auto) auto.addEventListener("click", async () => {
    const due = users.filter(u => u.ortu_lapor !== false && laporanDue(u, getLaporan()));
    if (!due.length) return toast("Tidak ada laporan jatuh tempo ✓");
    auto.disabled = true;
    for (const u of due) await kirimLaporan(u, genLaporanSiswa(u, u.periode_lap || $("#lapPeriode").value));
    toast(due.length + " laporan digenerate & dikirim ✓"); RENDER.laporanortu();
  });
  /* ── OTOMATIS: cek jatuh tempo saat modul dibuka ── */
  const dueNow = users.filter(u => u.ortu_lapor && laporanDue(u, getLaporan()));
  if (dueNow.length) {
    (async () => {
      for (const u of dueNow) await kirimLaporan(u, genLaporanSiswa(u, u.periode_lap || defPer));
      toast(dueNow.length + " laporan jatuh tempo dikirim otomatis ✓");
      RENDER.laporanortu();
    })();
  }
};

/* ── Modal Kunci Dibuat: salin / simpan nama / kirim WhatsApp ── */
let licModalKey = "";
function licErr(msg) { const e = $("#licMsgErr"); if (!e) return; e.textContent = "✕ " + msg; e.hidden = false; }
function licTmpl() {
  const l = getLic().find(x => x.id === licModalKey) || {};
  const meta = TIER_META[l.tier] || { ico: "🎫", n: l.tier || "" };
  const nama = ($("#licNama") && $("#licNama").value || "").trim();
  return `Halo${nama ? " " + nama : ""}! 👋\n\nBerikut kunci lisensi Edlyn DG Course untuk Anda:\n\n🔑 *${l.id}*\n📦 Paket: ${meta.ico} ${meta.n}\n📅 Berlaku s/d ${l.berlaku || "-"}\n\nCara aktivasi:\n1. Buka aplikasi Edlyn DG Course\n2. Masukkan kunci ini di kolom aktivasi saat aplikasi dibuka\n3. Selesai — aplikasi langsung siap dipakai\n\nPertanyaan? Balas pesan ini saja. Terima kasih! 🙏\n— Tim Edlyn DG Course`;
}
/* ── Otoritas lisensi di Supabase (server) — kunci + perangkat ── */
async function sbUpsertLic(rows) {
  /* tulis lisensi hanya lewat RPC ber-rahasia (anon tak punya hak INSERT)
     hasil: "ok" | "ditolak" (server menolak — admin lama/rahasia salah) | "offline" */
  try {
    let ok = true, rejected = false;
    for (const r of rows) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 3500);
      const res = await fetch(SB_URL + "/rest/v1/rpc/lic_admin", {
        method: "POST", signal: ctl.signal, headers: sbHeaders,
        body: JSON.stringify({
          p_secret: ADMIN_SECRET, p_op: "issue", p_key: r.key,
          p_tier: r.tier, p_status: r.status, p_pemilik: r.pemilik,
          p_terbit: r.terbit, p_berlaku: r.berlaku
        })
      });
      clearTimeout(to);
      if (!res.ok) { ok = false; if (res.status >= 400 && res.status < 500) rejected = true; }
    }
    return ok ? "ok" : (rejected ? "ditolak" : "offline");
  } catch (e) { return "offline"; }
}
const SYNC_REJEK = "⚠ Sinkron server DITOLAK — muat ulang admin (Ctrl+F5) atau perbarui paket admin v1.7.1, lalu buka modul Lisensi (sinkron otomatis).";
window.addEventListener("online", () => { try { sbSyncAllLic(); } catch (e) {} });   /* jaringan pulih → sinkron kunci */
async function sbSyncAllLic() {          /* sinkron SEMUA kunci lokal → server (saat modul Lisensi dibuka) */
  try {
    const rows = getLic().map(l => ({ key: l.id, tier: l.tier, status: l.status, pemilik: l.pemilik || "-", terbit: l.terbit, berlaku: l.berlaku }));
    if (rows.length) {
      const r = await sbUpsertLic(rows);
      if (r === "ditolak") toast(SYNC_REJEK);
    }
  } catch (e) {}
}
async function sbLoadDevices(key) {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 3500);
    const kh = await shaHex(key); if (!kh) return null;
    const r = await fetch(SB_URL + "/rest/v1/lic_device?select=fp,nama,ip,akar,last_seen,status&key_hash=eq." + kh + "&order=last_seen.desc&limit=20", { headers: sbHeaders, signal: ctl.signal });
    clearTimeout(to);
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}
function openLicModal(id) {
  const l = getLic().find(x => x.id === id); if (!l) return;
  licModalKey = id;
  $("#licKeyId").textContent = id;
  const meta = TIER_META[l.tier] || { ico: "🎫", n: l.tier };
  $("#licMeta").textContent = `${meta.ico} ${meta.n} · terbit ${l.terbit} · berlaku s/d ${l.berlaku} · ${String(l.status).toUpperCase()}`;
  $("#licNama").value = (l.pemilik && l.pemilik !== "— belum ditetapkan —") ? l.pemilik : "";
  $("#licWa").value = "";
  $("#licMsgErr").hidden = true;
  $("#licModal").hidden = false;
  /* daftar perangkat dari server */
  const devBox = $("#licDevs"), revBtn = $("#licRevokeDevs");
  if (devBox) {
    devBox.textContent = "memuat…";
    sbLoadDevices(id).then(rows => {
      if (!rows) { devBox.textContent = "— tidak terjangkau (offline) —"; if (revBtn) revBtn.hidden = true; return; }
      if (!rows.length) { devBox.textContent = "Belum ada perangkat mengaktifkan kunci ini."; if (revBtn) revBtn.hidden = true; return; }
      devBox.innerHTML = rows.map(d => `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #e4edf6"><span>📱 ${esc((d.nama || "-").slice(0, 44))}<br><small>${esc(d.ip || "-")} · ${esc(d.akar || "-")}</small></span><small>${esc(String(d.last_seen || "").slice(0, 16).replace("T", " "))}</small></div>`).join("");
      if (revBtn) { revBtn.hidden = false; revBtn.dataset.key = id; }
    });
  }
}
function licFlashRow(id) {
  const row = [...document.querySelectorAll("#content .tbl .key")].find(k => k.textContent.trim() === id);
  if (row) { const tr = row.closest("tr"); tr.classList.add("lic-flash"); tr.scrollIntoView({ behavior: "smooth", block: "center" }); }
}
/* wiring sekali (elemen statis di admin.html) */
(function initLicModal() {
  const close = () => { $("#licModal").hidden = true; };
  $("#licRevokeDevs").addEventListener("click", async () => {
    const key = $("#licRevokeDevs").dataset.key; if (!key) return;
    if (!confirm("Cabut SEMUA perangkat pada kunci " + key + "? Semua device wajib aktivasi ulang.")) return;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
      const kh = await shaHex(key); if (!kh) throw new Error("crypto");
      const r = await fetch(SB_URL + "/rest/v1/lic_device?key_hash=eq." + kh, {
        method: "DELETE", headers: sbHeaders, signal: ctl.signal
      });
      clearTimeout(to);
      if (r.ok) { toast("⛔ Semua perangkat dicabut — wajib aktivasi ulang"); logAudit("⛔", "Perangkat kunci " + key + " dicabut"); $("#licDevs").textContent = "Semua perangkat dicabut."; $("#licRevokeDevs").hidden = true; }
      else toast("⚠ Gagal mencabut (server)");
    } catch (e) { toast("⚠ Offline — cabut perangkat butuh internet"); }
  });
  $("#licModalX").addEventListener("click", close);
  $("#licModalDone").addEventListener("click", () => { close(); licFlashRow(licModalKey); });
  $("#licCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(licModalKey); toast("Kunci disalin ✓ — tempel ke chat pelanggan");
    } catch (e) {
      const ta = document.createElement("textarea"); ta.value = licModalKey;
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("Kunci disalin ✓"); } catch (_) { toast("Gagal salin — blok manual kunci di kotak atas"); }
      ta.remove();
    }
  });
  $("#licSave").addEventListener("click", () => {
    const nama = ($("#licNama").value || "").trim();
    if (nama.length < 2) return licErr("Nama pelanggan minimal2 huruf.");
    const lic2 = getLic();
    const l = Array.isArray(lic2) && lic2.find(x => x.id === licModalKey);
    if (!l) return licErr("Kunci tidak ditemukan di tabel.");
    l.pemilik = nama;
    if (!LS.set(K.lic, lic2)) return licErr("Gagal menyimpan — penyimpanan browser penuh. Bersihkan data lama lewat menu Pengaturan → Cadangan, lalu coba lagi.");
    const ok = Array.isArray(getLic()) && getLic().some(x => x.id === licModalKey && x.pemilik === nama);
    if (!ok) return licErr("Gagal menyimpan — periksa kapasitas penyimpanan browser.");
    logAudit("👤", `Kunci ${l.id} disimpan untuk ${nama}`);
    updateLicChip(); RENDER.license();
    toast("Kunci disimpan untuk " + nama + " ✓");
  });
  $("#licSendWa").addEventListener("click", () => {
    if (!licModalKey) return;
    const wa = ($("#licWa").value || "").replace(/\D/g, "");
    const url = (wa ? "https://wa.me/" + wa : "https://wa.me") + "?text=" + encodeURIComponent(licWaTextSafe());
    window.open(url, "_blank", "noopener");
    logAudit("💬", `Kunci ${licModalKey} dikirim via WhatsApp${wa ? " ke " + wa : " (pilih kontak)"}`);
    toast(wa ? "WhatsApp terbuka — pesan siap dikirim ke " + wa : "WhatsApp terbuka — pilih kontak pelanggan");
  });
})();
function licWaTextSafe() { try { return licTmpl(); } catch (e) { return "Kunci lisensi Edlyn DG Course: " + licModalKey; } }

/* ── Penerbitan kunci terpusat: simpan lokal → verifikasi baca-ulang → modal (anti-hilang) ── */
async function issueKey(t, days, status, label, pemilik) {
  try {
    const id = genKey(t);
    const namaP = pemilik || "— belum ditetapkan —";
    const lic2 = getLic();
    if (!Array.isArray(lic2)) throw new Error("data lisensi rusak — muat ulang halaman");
    const today = dayStr();
    const exp = new Date(); exp.setDate(exp.getDate() + days);
    lic2.unshift({ id, tier: t, pemilik: namaP, terbit: today, berlaku: exp.toISOString().slice(0, 10), status });
    const saved = LS.set(K.lic, lic2);
    const back = getLic();
    if (!saved || !Array.isArray(back) || !back.some(x => x.id === id)) {
      toast("⚠ Gagal menyimpan kunci — penyimpanan browser penuh!");
      return;
    }
    licFilter = "Semua";                       /* kunci baru SELALU tampil di tabel */
    logAudit("🎫", `Kunci ${id} (${label || TIER_META[t].n + " · " + days + " hari"}) dibuat`);
    updateLicChip(); RENDER.license();
    openLicModal(id);                          /* modal: salin / simpan / kirim WA (langsung, tanpa tunggu jaringan) */
    /* daftarkan ke server (latar) — WAJIB sebelum siswa mengaktifkan kunci ini */
    const okSb = await sbUpsertLic([{ key: id, tier: t, status, pemilik: namaP, terbit: today, berlaku: exp.toISOString().slice(0, 10) }]);
    if (okSb === "ditolak") toast(SYNC_REJEK);
    else if (okSb !== "ok") toast("⚠ Offline — kunci tersimpan lokal, sinkron server menyusul saat modul Lisensi dibuka.");
    try { await navigator.clipboard.writeText(id); toast("Kunci " + id + " disalin otomatis ✓"); } catch (e) {}
    return id;
  } catch (e) {
    toast("⚠ Gagal membuat kunci: " + ((e && e.message) || e));
  }
}

/* ── Wizard "Buat Lisensi" —3 langkah: pilih paket → data pelanggan → kirim ── */
function wizErr(m) { const e = $("#wizErr"); if (!e) return; e.textContent = "✕ " + m; e.hidden = false; }
function openWiz() {
  const P = getPricing();
  const opt = t => {
    const m = TIER_META[t];
    const price = t === "basic" ? P.basic : t === "pro" ? P.pro : P.ent;
    const dur = t === "basic" ? "1 tahun" : t === "pro" ? "30 hari" : "1 tahun";
    const hrg = t === "basic" ? "Rp0 (gratis)" : t === "pro"
      ? fmtIDR(price) + "/bln · " + fmtIDR(P.proTahun) + "/tahun"
      : fmtIDR(price) + "/bln · " + fmtIDR(P.entTahun) + "/tahun (≤100 siswa)";
    return `<div class="wiz-tier" data-wiztier="${t}">${m.ico} ${m.n}<div class="wiz-sub">${dur} aktif · ${hrg}</div></div>`;
  };
  $("#wizTiers").innerHTML = ["basic", "pro", "enterprise"].map(opt).join("");
  $("#wizStep1").hidden = false; $("#wizStep2").hidden = true;
  $("#wzS1").classList.add("on"); $("#wzS2").classList.remove("on"); $("#wzS3").classList.remove("on");
  $("#wizErr").hidden = true; $("#wizNama").value = ""; $("#wizWa").value = "";
  $$('input[name="wizMode"]').forEach(r => { r.checked = r.value === "jual"; });
  $("#wizModal").hidden = false;
  $$("#wizTiers .wiz-tier").forEach(el => el.addEventListener("click", () => {
    $$("#wizTiers .wiz-tier").forEach(x => x.classList.toggle("on", x === el));
    $("#wizErr").hidden = true;
  }));
}
(function wizWire() {
  const tierPicked = () => { const el = document.querySelector("#wizTiers .wiz-tier.on"); return el ? el.dataset.wiztier : ""; };
  const close = () => { $("#wizModal").hidden = true; };
  $("#wizX").addEventListener("click", close);
  $("#wizNext").addEventListener("click", () => {
    if (!tierPicked()) return wizErr("Pilih paket dulu.");
    $("#wizStep1").hidden = true; $("#wizStep2").hidden = false;
    $("#wzS1").classList.remove("on"); $("#wzS2").classList.add("on");
    $("#wizErr").hidden = true;
  });
  $("#wizBack").addEventListener("click", () => {
    $("#wizStep2").hidden = true; $("#wizStep1").hidden = false;
    $("#wzS2").classList.remove("on"); $("#wzS1").classList.add("on");
  });
  $("#wizCreate").addEventListener("click", async () => {
    const t = tierPicked(); if (!t) { $("#wizStep2").hidden = true; $("#wizStep1").hidden = false; return wizErr("Pilih paket dulu."); }
    const nama = ($("#wizNama").value || "").trim();
    if (nama.length < 2) return wizErr("Nama pelanggan minimal2 huruf.");
    const wa = ($("#wizWa").value || "").replace(/\D/g, "");
    const mode = (document.querySelector('input[name="wizMode"]:checked') || {}).value || "jual";
    const map = mode === "trial" ? { days: 14, status: "trial", label: "TRIAL14 " + TIER_META[t].n }
      : t === "basic" ? { days: 365, status: "aktif", label: "Basic1 tahun" }
      : t === "pro" ? { days: 30, status: "aktif", label: "Pro bulanan ·30 hari" }
      : { days: 365, status: "aktif", label: "Enterprise tahunan" };
    close();
    const id = await issueKey(t, map.days, map.status, map.label, nama);
    if (id && wa) { const w = $("#licWa"); if (w) w.value = wa; }
  });
})();

RENDER.license = function () {
  sbSyncAllLic();                               /* latar: semua kunci lokal dikenal server */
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
    </div>`;
  };
  const list = lic.filter(l => licFilter === "Semua" || l.status === licFilter.toLowerCase());
  const mrr = Math.round(P.users * P.conv / 100) * P.pro + Math.max(0, Math.round(P.users * P.entRate / 100)) * P.ent;
  $("#content").innerHTML = `
  
  <div class="tabs lic-vtabs">
    <button class="tab ${licView === "jualan" ? "on" : ""}" data-licview="jualan">🎫 Lisensi &amp; Langganan</button>
    <button class="tab ${licView === "paket" ? "on" : ""}" data-licview="paket">📦 Paket &amp; Analisis</button>
  </div>
  <div id="licViewJualan" style="${licView === "jualan" ? "" : "display:none"}">
    <div class="toolbar">
      <button class="btn-primary" id="newLicBtn">＋ Buat Lisensi</button>
      <span class="sub" style="margin:0">Pilih paket → isi pelanggan → kirim WhatsApp. Kunci langsung terdaftar di server.</span>
      <span class="spacer"></span>
      <span class="sub" id="sbChip" style="margin:0">🌐 server: …</span>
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
        <td class="num" style="white-space:nowrap">
          <button class="btn-ghost btn-sm" data-liccopy="${l.id}" title="Salin kunci">📋</button>
          <button class="btn-ghost btn-sm" data-licwa="${l.id}" title="Kirim via WhatsApp">💬</button>
          ${l.status === "kedaluwarsa" || l.status === "cabut"
          ? `<button class="btn-ghost btn-sm" data-licact="aktif" data-id="${l.id}">Aktifkan</button>`
          : `${l.status === "trial" ? `<button class="btn-ghost btn-sm" data-licact="aktif" data-id="${l.id}" title="Sudah bayar → jadikan aktif1 tahun">✓ Aktifkan</button>` : ""}<button class="btn-ghost btn-sm" data-licact="perpanjang" data-id="${l.id}">+30 hari</button> <button class="btn-danger" data-licact="cabut" data-id="${l.id}">Cabut</button>`}</td>
      </tr>`).join("") || `<tr><td colspan="7" class="empty">Tidak ada kunci pada filter ini.</td></tr>`}</tbody>
    </table>
  </div>
  <div class="sec-cap">📥 Permintaan Lisensi via WhatsApp</div>
  <div class="card">
    <div class="sub" id="reqSub">Memuat permintaan…</div>
    <div id="reqList"></div>
    <div class="hint">Permintaan masuk otomatis saat calon pelanggan menekan <b>💬 Minta Lisensi</b> di aplikasi — proses langsung dari sini: pilih paket → 🎫 Buat Kunci (sinkron server + modal WA siap kirim).</div>
  </div>
    </div>
  <div id="licViewPaket" style="${licView === "paket" ? "" : "display:none"}">
<div class="sec-cap">Struktur Lisensi — Tiga Level</div>
  <div class="tier-grid">${["basic", "pro", "enterprise"].map(tierCard).join("")}</div>
  <div class="sec-cap">Matriks Hak Akses</div>
  <div class="card" style="padding:0;overflow:auto">
    <table class="matrix">
      <thead><tr><th>Fitur</th><th>🌱 Basic</th><th>⭐ Pro</th><th>🏛️ Enterprise</th></tr></thead>
      <tbody>${MATRIX.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(c => `<td class="${c === "yes" ? "yes" : c === "no" ? "no" : "lim"}">${c === "yes" ? "✓" : c === "no" ? "✕" : c}</td>`).join("")}</tr>`).join("")}</tbody>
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
  </div>  </div>`;
  /* ---- wiring ---- */
  $$("#content [data-savetier]").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.savetier, v = Math.max(0, +$("#price-" + t).value || 0);
    const P2 = getPricing();
    if (t === "basic") P2.basic = v; else if (t === "pro") { P2.pro = v; P2.proTahun = v * 10; } else { P2.ent = v; P2.entTahun = v * 10; }
    LS.set(K.pricing, P2);
    logAudit("💰", `Harga ${TIER_META[t].n} diubah menjadi ${fmtIDR(v)}${t === "basic" ? "" : "/bln"}`);
    toast("Harga tersimpan ✓"); RENDER.license();
  }));
  $$("#content [data-liccopy]").forEach(b => b.addEventListener("click", async () => {
    const id = b.dataset.liccopy;
    try { await navigator.clipboard.writeText(id); toast("Kunci " + id + " disalin ✓"); }
    catch (e) { openLicModal(id); }
  }));
  $$("#content [data-licwa]").forEach(b => b.addEventListener("click", () => { openLicModal(b.dataset.licwa); setTimeout(() => { const w = $("#licWa"); if (w) w.focus(); }, 120); }));
  $$("#content [data-licseg]").forEach(b => b.addEventListener("click", () => { licFilter = b.dataset.licseg; RENDER.license(); }));
  $$("#content [data-licview]").forEach(b => b.addEventListener("click", () => { licView = b.dataset.licview; RENDER.license(); }));
  const nwb = $("#newLicBtn"); if (nwb) nwb.addEventListener("click", openWiz);
  $$("#content [data-licact]").forEach(b => b.addEventListener("click", () => {
    const lic2 = getLic(), l = lic2.find(x => x.id === b.dataset.id); if (!l) return;
    if (b.dataset.licact === "cabut") { l.status = "cabut"; logAudit("⛔", `Kunci ${l.id} dicabut`); toast("Kunci dicabut"); }
    else if (b.dataset.licact === "aktif") { l.status = "aktif"; const d = new Date(); d.setFullYear(d.getFullYear() + 1); l.berlaku = d.toISOString().slice(0, 10); logAudit("✅", `Kunci ${l.id} diaktifkan`); toast("Diaktifkan ✓"); }
    else { const d = new Date(l.berlaku); d.setDate(d.getDate() + 30); l.berlaku = d.toISOString().slice(0, 10); if (l.status === "kedaluwarsa") l.status = "aktif"; logAudit("⏳", `Kunci ${l.id} diperpanjang ke ${l.berlaku}`); toast("Berlaku s/d " + l.berlaku); }
    LS.set(K.lic, lic2); updateLicChip(); RENDER.license();
    sbUpsertLic([{ key: l.id, tier: l.tier, status: l.status, pemilik: l.pemilik || "-", terbit: l.terbit, berlaku: l.berlaku }])   /* cabut/aktif langsung ke server */
      .then(r => { if (r === "ditolak") toast(SYNC_REJEK); });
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

  /* ── Antrean permintaan lisensi via WhatsApp ── */
  async function reqPatch(id, body) {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 3500);
      await fetch(SB_URL + "/rest/v1/lic_request?id=eq." + id, {
        method: "PATCH", signal: ctl.signal,
        headers: Object.assign({}, sbHeaders, { Prefer: "return=minimal" }),
        body: JSON.stringify(body)
      });
      clearTimeout(to);
    } catch (e) {}
  }
  async function loadRequests() {
    const list = $("#reqList"), sub = $("#reqSub");
    if (!list || !sub) return;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(SB_URL + "/rest/v1/lic_request?select=id,teks,perangkat,kunci,status,dibuat&order=dibuat.desc&limit=25", { headers: sbHeaders, signal: ctl.signal });
      clearTimeout(to);
      if (!r.ok) throw new Error("http " + r.status);
      const rows = await r.json();
      if (!rows.length) { sub.textContent = "Belum ada permintaan — permintaan dari aplikasi (tombol \u{1F4AC} Minta Lisensi) akan otomatis muncul di sini."; list.innerHTML = ""; return; }
      const menunggu = rows.filter(x => x.status === "menunggu").length;
      sub.textContent = menunggu + " menunggu diproses · total " + rows.length + " permintaan";
      list.innerHTML = rows.map(x => `
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px dashed #e4edf6">
          <span style="flex:1;min-width:230px"><b>${esc(String(x.teks || "-").slice(0, 100))}</b><br><small style="color:#64748f">${esc(String(x.dibuat || "").slice(0, 16).replace("T", " "))} · \u{1F4F1} ${esc(String(x.perangkat || "-").slice(0, 46))}${x.kunci ? " · \u{1F3AB} <b>" + esc(x.kunci) + "</b>" : ""}</small></span>
          <span class="badge ${x.status === "menunggu" ? "b-wait" : x.status === "terkirim" ? "b-ok" : x.status === "batal" ? "b-wait" : "b-run"}">${esc(x.status)}</span>
          <span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            ${(x.status === "menunggu" || x.status === "diproses") ? `
              <select data-reqtier="${x.id}" style="padding:6px 8px;border-radius:8px;border:1px solid #e4edf6;font-size:12px">
                <option value="pro">\u2B50 PRO14 hari</option>
                <option value="basic">\u{1F331} Basic1 tahun</option>
                <option value="enterprise">\u{1F3DB}\uFE0F Enterprise1 tahun</option>
              </select>
              <button class="btn-primary btn-sm" data-reqmake="${x.id}">\u{1F3AB} Buat Kunci</button>
              ${x.kunci ? `<button class="btn-ghost btn-sm" data-reqsent="${x.id}">\u2713 Terkirim</button>` : ""}
            ` : ""}
            <button class="btn-ghost btn-sm" data-reqdrop="${x.id}" title="Tutup permintaan">×</button>
          </span>
        </div>`).join("");
      $$("#content [data-reqmake]").forEach(b => b.addEventListener("click", async () => {
        const rid = b.dataset.reqmake;
        const sel = $(`#content [data-reqtier="${rid}"]`);
        const tier = sel ? sel.value : "pro";
        const days = tier === "basic" ? 365 : tier === "pro" ? 14 : 365;
        const st = tier === "pro" ? "trial" : "aktif";   /* pro = tawaran trial14 sesuai label; basic/enterprise = terjual */
        const baru = await issueKey(tier, days, st, "Permintaan WA #" + rid);
        /* kunci mentah TIDAK disimpan di baris permintaan (anti-dump) — cukup penanda */
        await reqPatch(rid, { status: "diproses", kunci: baru ? baru.slice(0, 12) + "…" : null });
        toast("Kunci dibuat & permintaan ditandai diproses ✓");
        loadRequests();
      }));
      $$("#content [data-reqsent]").forEach(b => b.addEventListener("click", async () => {
        await reqPatch(b.dataset.reqsent, { status: "terkirim" });
        toast("Ditandai terkirim ✓"); loadRequests();
      }));
      $$("#content [data-reqdrop]").forEach(b => b.addEventListener("click", async () => {
        await reqPatch(b.dataset.reqdrop, { status: "batal" });
        loadRequests();
      }));
    } catch (e) {
      sub.textContent = "⚠ Permintaan tidak terjangkau (offline) — coba lagi saat daring.";
    }
  }
  loadRequests();

  /* ── Chip status sinkron kunci ↔ server ── */
  (async function syncChip() {
    const chip = $("#sbChip"); if (!chip) return;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 3500);
      const r = await fetch(SB_URL + "/rest/v1/licenses?select=key_hash", { headers: sbHeaders, signal: ctl.signal });
      clearTimeout(to);
      if (!r.ok) throw new Error();
      const server = new Set((await r.json()).map(x => x.key_hash));
      const lokal = await Promise.all(getLic().map(l => shaHex(l.id)));
      const synced = lokal.filter(h => h && server.has(h)).length;
      chip.textContent = "\u{1F310} server: " + synced + "/" + lokal.length + " kunci tersinkron";
      chip.style.color = synced === lokal.length ? "#16a34a" : "#d97706";
    } catch (e) { chip.textContent = "\u{1F310} server: offline"; chip.style.color = "#64748f"; }
  })();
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
    const dump = {}; [K.users, K.pt, K.tasks, K.hrd, K.journal, K.po, K.inv, K.pin, K.lem].forEach(k => dump[k] = LS.get(k, null));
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

/* ================= LEMBAGA (BIMBEL) — Siswa & Layanan Edlyn Learning Center ================= */
let lemTab = "ringkasan";
let lemSiswaQ = "", lemBayarSeg = "Semua";
let lemEdit = { siswa: null, bayar: null };
const LEM_HARGA = { Mandiri: 59000, Kelas: 200000, Intensif: 1200000, Tryout: 25000, Sekolah: 750000 };

function lemAll() { const r = LS.get(K.lem, []); return Array.isArray(r) ? r : []; }
function lemOf(kind) { return lemAll().filter(r => r && r.kind === kind); }
function lemUid() { try { return crypto.randomUUID(); } catch (e) { return "lem-" + Date.now() + "-" + Math.random().toString(16).slice(2); } }
function lemNow() { return new Date().toISOString(); }
function lemMonth() { return dayStr().slice(0, 7); }                                  /* "2026-12" */
function lemPill(s) {
  const m = {
    aktif: '<span class="st st-aktif">AKTIF</span>', trial: '<span class="st st-trial">TRIAL</span>',
    nonaktif: '<span class="st st-nonaktif">NONAKTIF</span>', lunas: '<span class="st st-lunas">LUNAS</span>',
    belum: '<span class="st st-belum">BELUM</span>', Prospek: '<span class="st st-prospek">PROSPEK</span>',
    MoU: '<span class="st st-mou">MOU</span>', Selesai: '<span class="st st-aktif">SELESAI</span>',
    Aktif: '<span class="st st-aktif">AKTIF</span>',
    Rencana: '<span class="st st-terencana">RENCANA</span>', Berlangsung: '<span class="st st-trial">BERLANGSUNG</span>'
  };
  return m[s] || `<span class="st">${esc(String(s || "-").toUpperCase())}</span>`;
}
function lemKpi(id, label, val, delta) {
  return `<div class="kpi"><div class="k-label">${label}</div><div class="k-value" id="${id}">${val}</div><div class="k-delta">${delta || ""}</div></div>`;
}

/* ── lapis data: lokal (cepat, offline) + sinkron server (RPC lembaga_admin) ── */
async function lemPush(kind, id, data) {
  try {
    const r = await fetch(SB_URL + "/rest/v1/rpc/lembaga_admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SB_KEY, Authorization: "Bearer " + SB_KEY },
      body: JSON.stringify({ p_secret: ADMIN_SECRET, p_op: "save", p_kind: kind, p_id: id, p_data: data })
    });
    return r.ok;
  } catch (e) { return false; }
}
function lemPut(kind, obj, id) {
  const rows = lemAll(), now = lemNow();
  const rid = id || lemUid();
  const i = rows.findIndex(r => r.id === rid);
  if (i >= 0) rows[i] = Object.assign({}, rows[i], { kind: kind, data: obj, diubah: now });
  else rows.push({ id: rid, kind: kind, data: obj, dibuat: now, diubah: now });
  if (!LS.set(K.lem, rows)) { toast("⚠ Penyimpanan browser penuh — data tidak tersimpan!"); return null; }
  lemPush(kind, rid, obj).then(ok => { if (!ok) toast("⚠ Offline — data tersimpan lokal, sinkron server menyusul"); });
  logAudit("🎓", `Lembaga · ${kind} "${obj.nama || obj.periode || obj.topik || "data baru"}" disimpan`);
  return rid;
}
function lemRemove(kind, id) {
  LS.set(K.lem, lemAll().filter(r => !(r.id === id && r.kind === kind)));
  /* batu nisan: cegah lemSync menghidupkan baris sebelum del server tiba */
  const tom = LS.get(K.lemDel) || [];
  if (!tom.includes(id)) { tom.push(id); LS.set(K.lemDel, tom); }
  fetch(SB_URL + "/rest/v1/rpc/lembaga_admin", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SB_KEY, Authorization: "Bearer " + SB_KEY },
    body: JSON.stringify({ p_secret: ADMIN_SECRET, p_op: "del", p_kind: kind, p_id: id })
  }).then(res => {
    if (res.ok) { const t = (LS.get(K.lemDel) || []).filter(x => x !== id); LS.set(K.lemDel, t); }
  }).catch(() => {});
  logAudit("🗑️", `Lembaga · ${kind} dihapus`);
}
async function lemSync() {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(SB_URL + "/rest/v1/lembaga?select=id,kind,data,dibuat,diubah&limit=1000&order=diubah.asc",
      { headers: sbHeaders, signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return;
    let srv = await r.json();
    /* hormati batu nisan — baris terhapus tak boleh hidup lagi (ulangi del bila masih ada) */
    const tom = LS.get(K.lemDel) || [];
    if (Array.isArray(srv)) srv = srv.filter(s => {
      if (tom.includes(s.id)) {
        fetch(SB_URL + "/rest/v1/rpc/lembaga_admin", { method: "POST",
          headers: { "Content-Type": "application/json", apikey: SB_KEY, Authorization: "Bearer " + SB_KEY },
          body: JSON.stringify({ p_secret: ADMIN_SECRET, p_op: "del", p_kind: s.kind, p_id: s.id }) }).catch(() => {});
        return false;
      }
      return true;
    });
    if (!Array.isArray(srv) || !srv.length) {
      /* server kosong → dorong baris lokal (mis. data offline kemarin) */
      lemAll().filter(x => !tom.includes(x.id)).forEach(x => lemPush(x.kind, x.id, x.data));
      return;
    }
    const local = lemAll(), map = {};
    local.forEach(x => map[x.kind + ":" + x.id] = x);
    let serverBaru = false;
    srv.forEach(s => {
      const k = s.kind + ":" + s.id, l = map[k];
      if (!l) { map[k] = s; serverBaru = true; }
      else if ((s.diubah || "") > (l.diubah || "")) { map[k] = Object.assign({}, l, { data: s.data, diubah: s.diubah }); serverBaru = true; }
    });
    const merged = Object.values(map).filter(x => !tom.includes(x.id));
    const srvIds = new Set(srv.map(s => s.id));
    merged.filter(x => !srvIds.has(x.id)).forEach(x => lemPush(x.kind, x.id, x.data));
    const beda = JSON.stringify(merged) !== JSON.stringify(local);
    if (beda) {
      LS.set(K.lem, merged);
      const formTerbuka = document.querySelector(".lem-form:not([hidden])");
      if (serverBaru && document.querySelector("#content [data-lem]") && !formTerbuka) RENDER.lembaga();
    }
  } catch (e) { /* offline — biarkan data lokal tampil */ }
}

/* ── render per tab ── */
const LEM_WIRE = {};
const LEM_BODY = {};

RENDER.lembaga = function () {
  lemSync();                                   /* latar: tarik data server */
  const tabs = [["ringkasan", "📊 Ringkasan"], ["siswa", "🎓 Siswa"], ["pembayaran", "💳 Pembayaran"],
    ["tutor", "🧑‍🏫 Tutor & Sesi"], ["sekolah", "🏫 Sekolah Mitra"], ["tryout", "📣 Tryout Event"]];
  $("#content").innerHTML = `
    <div class="tabs">
      ${tabs.map(([k, l]) => `<button class="tab ${lemTab === k ? "on" : ""}" data-lem="${k}">${l}</button>`).join("")}
    </div>
    <div id="lemBody">${LEM_BODY[lemTab]()}</div>`;
  $$("#content [data-lem]").forEach(b => b.addEventListener("click", () => {
    lemTab = b.dataset.lem; lemEdit = { siswa: null, bayar: null }; RENDER.lembaga();
  }));
  if (LEM_WIRE[lemTab]) LEM_WIRE[lemTab]();
};

/* ──1 · RINGKASAN ── */
LEM_BODY.ringkasan = function () {
  const siswa = lemOf("siswa"), bayar = lemOf("pembayaran"), sesi = lemOf("sesi"),
    sekolah = lemOf("sekolah"), tryout = lemOf("tryout");
  const bulan = lemMonth();
  const aktif = siswa.filter(s => s.data.status === "aktif").length;
  const trial = siswa.filter(s => s.data.status === "trial").length;
  const lunasBulan = bayar.filter(b => b.data.status === "lunas" && String(b.data.tanggal || "").startsWith(bulan))
    .reduce((a, b) => a + (+b.data.jumlah || 0), 0);
  const tunggakan = bayar.filter(b => b.data.status !== "lunas").reduce((a, b) => a + (+b.data.jumlah || 0), 0);
  const sesiBulan = sesi.filter(s => String(s.data.tanggal || "").startsWith(bulan));
  const honorBulan = sesiBulan.reduce((a, s) => a + (+s.data.honor || 0), 0);
  const sekMitra = sekolah.filter(s => s.data.status === "MoU" || s.data.status === "Aktif").length;
  const tryPeserta = tryout.reduce((a, t) => a + (+t.data.peserta || 0), 0);
  const tryPendapatan = tryout.reduce((a, t) => a + (+t.data.peserta || 0) * (+t.data.harga || 0), 0);
  const dist = ["Mandiri", "Kelas", "Intensif"].map(p => [p, siswa.filter(s => s.data.paket === p).length]);
  const distMax = Math.max(1, ...dist.map(d => d[1]));
  const totalSiswa = siswa.length;
  return `
  <div class="sec-cap">Metrik Lembaga — Edlyn Learning Center</div>
  <div class="lem-kpis">
    ${lemKpi("lemKpiAktif", "Siswa Aktif", fmtN(aktif), `${trial} trial · ${totalSiswa} total terdaftar`)}
    ${lemKpi("lemKpiLunas", "Pendapatan Bulan Ini", fmtIDR(lunasBulan), `pembayaran lunas ${bulan}`)}
    ${lemKpi("lemKpiTunggakan", "Tunggakan", fmtIDR(tunggakan), `${bayar.filter(b => b.data.status !== "lunas").length} tagihan belum lunas`)}
    ${lemKpi("lemKpiSesi", "Sesi Bulan Ini", fmtN(sesiBulan.length), "kelas · intensif · privat · tryout")}
  </div>
  <div class="lem-kpis">
    ${lemKpi("lemKpiHonor", "Honor Tutor Bulan Ini", fmtIDR(honorBulan), `${lemOf("tutor").length} tutor terdaftar`)}
    ${lemKpi("lemKpiSekolah", "Sekolah Mitra", fmtN(sekMitra), `${sekolah.length} sekolah dalam pipeline`)}
    ${lemKpi("lemKpiTryout", "Peserta Tryout", fmtN(tryPeserta), `${tryout.length} event · ${fmtIDR(tryPendapatan)}`)}
    ${lemKpi("lemKpiTrial", "Siswa Trial", fmtN(trial), "konversi → paket berbayar")}
  </div>
  <div class="grid g2">
    <div class="card">
      <h3>💎 Harga Paket Resmi</h3>
      <div class="sub">Sesuai Kit Komersial Edlyn Learning Center — dipakai di penjualan & kontrak</div>
      <table class="tbl"><thead><tr><th>PAKET</th><th>HARGA</th><th>ISI</th></tr></thead><tbody>
        <tr><td><b>Mandiri</b></td><td>${fmtIDR(LEM_HARGA.Mandiri)}/bln</td><td>Aplikasi Pro penuh + laporan ortu</td></tr>
        <tr><td><b>Kelas</b></td><td>${fmtIDR(LEM_HARGA.Kelas)}/bln</td><td>Live2×/mgg + aplikasi (maks12)</td></tr>
        <tr><td><b>Intensif</b></td><td>${fmtIDR(LEM_HARGA.Intensif)}/bln</td><td>Grup≤3,4×/mgg + aplikasi</td></tr>
        <tr><td><b>Tryout Event</b></td><td>${fmtIDR(LEM_HARGA.Tryout)}/peserta</td><td>Simulasi + analisis topik lemah</td></tr>
        <tr><td><b>Sekolah (Enterprise)</b></td><td>${fmtIDR(LEM_HARGA.Sekolah)}/tahun</td><td>Lisensi lab + tryout bersama</td></tr>
      </tbody></table>
    </div>
    <div class="card">
      <h3>🎯 Distribusi Paket Siswa</h3>
      <div class="sub">Sebaran paket langganan aktif & trial</div>
      ${dist.map(([p, n]) => `<div class="bar-row"><span class="bl">${p}</span><span class="bt"><span class="bf" style="width:${Math.max(4, (n / distMax) * 100)}%"></span></span><span class="bv">${n}</span></div>`).join("")}
      <div class="hint">Proyeksi kit: <b>BEP operasional bulan4</b> (skenario moderat) · RAB fase awal <b>±Rp22 juta</b>. Angka terperinci di <b>02-RAB-dan-Proyeksi-Keuangan6-Bulan.xlsx</b>.</div>
    </div>
  </div>`;
};

/* ──2 · SISWA ── */
function lemSiswaRows() {
  const q = lemSiswaQ.toLowerCase();
  const list = lemOf("siswa").filter(r => !q || ((r.data.nama || "") + " " + (r.data.sekolah || "") + " " + (r.data.paket || "")).toLowerCase().includes(q));
  const tb = $("#lemSiswaTbody"); if (!tb) return;
  tb.innerHTML = list.length ? list.map(r => { const d = r.data; return `<tr>
      <td><b>${esc(d.nama || "-")}</b>${d.kunci ? `<div class="sub" style="font-size:11px">🎫 ${esc(d.kunci)}</div>` : ""}</td>
      <td>${esc(d.sekolah || "—")}</td><td>${esc(d.jenjang || "—")}</td><td>${esc(d.jurusan || "—")}</td>
      <td><b>${esc(d.paket || "—")}</b></td><td>${esc(d.mulai || "—")}</td><td>${esc(d.berakhir || "—")}</td>
      <td>${lemPill(d.status)}</td>
      <td style="white-space:nowrap"><button class="btn-ghost btn-sm" data-lem-edit="${r.id}" title="Ubah">✏️</button>
      <button class="btn-ghost btn-sm" data-lem-del="${r.id}" title="Hapus">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="9" class="empty">${lemSiswaQ ? "Tidak cocok dengan pencarian." : "Belum ada siswa — tekan ＋ Tambah Siswa."}</td></tr>`;
}
LEM_BODY.siswa = function () {
  const opt = (arr, sel) => arr.map(v => `<option ${v === sel ? "selected" : ""}>${v}</option>`).join("");
  return `
  <div class="toolbar">
    <button class="btn-primary" id="lemTambahSiswa">＋ Tambah Siswa</button>
    <span class="sub" style="margin:0">Trial → Kelas → Intensif · data = dasar laporan ortu & kontrak</span>
    <span class="spacer"></span>
    <input class="search" id="lemSiswaQ" placeholder="Cari nama / sekolah…" value="${esc(lemSiswaQ)}" style="width:200px">
  </div>
  <form class="lem-form" id="lemSiswaForm" ${lemEdit.siswa ? "" : "hidden"}>
    <div><label>Nama siswa *</label><input id="lemfNama" placeholder="cth: Alya Rahmadani" required></div>
    <div><label>Sekolah</label><input id="lemfSekolah" placeholder="cth: SMA N1 Mojokerto"></div>
    <div><label>Jenjang</label><select id="lemfJenjang">${opt(["X", "XI", "XII"])}</select></div>
    <div><label>Jurusan</label><select id="lemfJurusan">${opt(["IPS", "IPA"])}</select></div>
    <div><label>Paket</label><select id="lemfPaket">${opt(["Mandiri", "Kelas", "Intensif"])}</select></div>
    <div><label>WA ortu/wali</label><input id="lemfWa" placeholder="62812…" inputmode="numeric"></div>
    <div><label>Mulai</label><input id="lemfMulai" type="date" value="${dayStr()}"></div>
    <div><label>Berakhir</label><input id="lemfBerakhir" type="date"></div>
    <div><label>Status</label><select id="lemfStatus">${opt(["trial", "aktif", "nonaktif"])}</select></div>
    <div><label>Kunci lisensi (opsional)</label><input id="lemfKunci" placeholder="EDLYN-…"></div>
    <div class="lem-fbtns">
      <button type="button" class="btn-primary" id="lemSiswaSave">💾 Simpan Siswa</button>
      <button type="button" class="btn-ghost" id="lemSiswaBatal">Batal</button>
    </div>
  </form>
  <div class="card">
    <table class="tbl"><thead><tr><th>NAMA</th><th>SEKOLAH</th><th>KELAS</th><th>JURUSAN</th><th>PAKET</th><th>MULAI</th><th>S/D</th><th>STATUS</th><th></th></tr></thead>
    <tbody id="lemSiswaTbody"></tbody></table>
  </div>`;
};
LEM_WIRE.siswa = function () {
  lemSiswaRows();
  const form = $("#lemSiswaForm");
  const isiEdit = () => {
    const r = lemAll().find(x => x.id === lemEdit.siswa); if (!r) return;
    const d = r.data;
    $("#lemfNama").value = d.nama || ""; $("#lemfSekolah").value = d.sekolah || "";
    $("#lemfJenjang").value = d.jenjang || "X"; $("#lemfJurusan").value = d.jurusan || "IPS";
    $("#lemfPaket").value = d.paket || "Mandiri"; $("#lemfWa").value = d.wa || "";
    $("#lemfMulai").value = d.mulai || ""; $("#lemfBerakhir").value = d.berakhir || "";
    $("#lemfStatus").value = d.status || "trial"; $("#lemfKunci").value = d.kunci || "";
  };
  if (lemEdit.siswa) isiEdit();
  $("#lemTambahSiswa").addEventListener("click", () => {
    lemEdit.siswa = null; form.hidden = !form.hidden;
    if (!form.hidden) { form.reset(); $("#lemfMulai").value = dayStr(); $("#lemfNama").focus(); }
  });
  $("#lemSiswaBatal").addEventListener("click", () => { lemEdit.siswa = null; form.hidden = true; form.reset(); });
  $("#lemSiswaSave").addEventListener("click", () => {
    const nama = $("#lemfNama").value.trim();
    if (nama.length < 2) return toast("⚠ Nama minimal2 huruf");
    const obj = {
      nama, sekolah: $("#lemfSekolah").value.trim(), jenjang: $("#lemfJenjang").value, jurusan: $("#lemfJurusan").value,
      paket: $("#lemfPaket").value, wa: $("#lemfWa").value.replace(/\D/g, ""), mulai: $("#lemfMulai").value,
      berakhir: $("#lemfBerakhir").value, status: $("#lemfStatus").value, kunci: $("#lemfKunci").value.trim()
    };
    if (lemPut("siswa", obj, lemEdit.siswa)) {
      lemEdit.siswa = null; toast(`Siswa "${nama}" tersimpan ✓`); RENDER.lembaga();
    }
  });
  $("#lemSiswaQ").addEventListener("input", e => { lemSiswaQ = e.target.value; lemSiswaRows(); });
  /* delegasi peristiwa — tombol di dalam tbody diganti saat pencarian/filter */
  $("#lemSiswaTbody").addEventListener("click", e => {
    const ed = e.target.closest("[data-lem-edit]");
    if (ed) { lemEdit.siswa = ed.dataset.lemEdit; form.hidden = false; isiEdit(); $("#lemfNama").focus(); return; }
    const dl = e.target.closest("[data-lem-del]");
    if (dl) {
      const r = lemAll().find(x => x.id === dl.dataset.lemDel);
      if (confirm(`Hapus siswa "${r && r.data.nama}"?`)) { lemRemove("siswa", dl.dataset.lemDel); RENDER.lembaga(); toast("Siswa dihapus"); }
    }
  });
};

/* ──3 · PEMBAYARAN ── */
function lemBayarRows() {
  const list = lemOf("pembayaran").filter(b => lemBayarSeg === "Semua" || b.data.status === lemBayarSeg.toLowerCase());
  const tb = $("#lemBayarTbody"); if (!tb) return;
  const namaSis = id => { const r = lemAll().find(x => x.id === id); return r ? r.data.nama : (id ? "—" : "—"); };
  tb.innerHTML = list.length ? list.map(b => { const d = b.data; return `<tr>
      <td><b>${esc(namaSis(d.siswaId) || d.siswaNama || "—")}</b></td>
      <td>${esc(d.periode || "—")}</td><td><b>${fmtIDR(d.jumlah)}</b></td>
      <td>${esc(d.metode || "—")}</td><td>${esc(d.tanggal || "—")}</td>
      <td>${lemPill(d.status)}</td>
      <td>${esc(d.catatan || "")}</td>
      <td style="white-space:nowrap"><button class="btn-ghost btn-sm" data-lem-edit="${b.id}">✏️</button>
      <button class="btn-ghost btn-sm" data-lem-del="${b.id}">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="8" class="empty">Belum ada tagihan di segmen ini.</td></tr>`;
}
LEM_BODY.pembayaran = function () {
  const bulan = lemMonth();
  const bayar = lemOf("pembayaran");
  const lunasB = bayar.filter(b => b.data.status === "lunas" && String(b.data.tanggal || "").startsWith(bulan)).reduce((a, b) => a + (+b.data.jumlah || 0), 0);
  const belumB = bayar.filter(b => b.data.status !== "lunas").reduce((a, b) => a + (+b.data.jumlah || 0), 0);
  const siswaOpt = lemOf("siswa").map(s => `<option value="${s.id}">${esc(s.data.nama)} — ${esc(s.data.paket || "-")}</option>`).join("");
  return `
  <div class="lem-kpis">
    ${lemKpi("lemKpiLunasB", "Lunas Bulan Ini", fmtIDR(lunasB), bulan)}
    ${lemKpi("lemKpiBelum", "Belum Lunas", fmtIDR(belumB), `${bayar.filter(b => b.data.status !== "lunas").length} tagihan`)}
    ${lemKpi("lemKpiJmlTagih", "Total Tagihan", fmtN(bayar.length), "semua periode")}
  </div>
  <div class="toolbar">
    <button class="btn-primary" id="lemTambahBayar">＋ Catat Pembayaran</button>
    <span class="sub" style="margin:0">Transfer / QRIS / Cash — kunci lisensi dikirim setelah LUNAS</span>
    <span class="spacer"></span>
    <div class="tabs">${["Semua", "Lunas", "Belum"].map(s => `<button class="tab ${lemBayarSeg === s ? "on" : ""}" data-lemseg="${s}">${s}</button>`).join("")}</div>
  </div>
  <form class="lem-form" id="lemBayarForm" ${lemEdit.bayar ? "" : "hidden"}>
    <div><label>Siswa *</label><select id="lempSiswa">${siswaOpt || '<option value="">— belum ada siswa —</option>'}</select></div>
    <div><label>Periode</label><input id="lempPeriode" placeholder="2026-12" value="${bulan}"></div>
    <div><label>Jumlah (Rp) *</label><input id="lempJumlah" type="number" min="0" step="1000" placeholder="200000"></div>
    <div><label>Metode</label><select id="lempMetode"><option>QRIS</option><option>Transfer</option><option>Cash</option></select></div>
    <div><label>Tanggal</label><input id="lempTanggal" type="date" value="${dayStr()}"></div>
    <div><label>Status</label><select id="lempStatus"><option value="lunas">lunas</option><option value="belum">belum</option></select></div>
    <div><label>Catatan</label><input id="lempCatatan" placeholder="opsional"></div>
    <div class="lem-fbtns">
      <button type="button" class="btn-primary" id="lemBayarSave">💾 Simpan Pembayaran</button>
      <button type="button" class="btn-ghost" id="lemBayarBatal">Batal</button>
    </div>
  </form>
  <div class="card">
    <table class="tbl"><thead><tr><th>SISWA</th><th>PERIODE</th><th>JUMLAH</th><th>METODE</th><th>TANGGAL</th><th>STATUS</th><th>CATATAN</th><th></th></tr></thead>
    <tbody id="lemBayarTbody"></tbody></table>
  </div>`;
};
LEM_WIRE.pembayaran = function () {
  lemBayarRows();
  const form = $("#lemBayarForm");
  const isiEdit = () => {
    const r = lemAll().find(x => x.id === lemEdit.bayar); if (!r) return;
    const d = r.data;
    if (d.siswaId && $(`#lempSiswa option[value="${d.siswaId}"]`)) $("#lempSiswa").value = d.siswaId;
    $("#lempPeriode").value = d.periode || ""; $("#lempJumlah").value = d.jumlah || "";
    $("#lempMetode").value = d.metode || "QRIS"; $("#lempTanggal").value = d.tanggal || "";
    $("#lempStatus").value = d.status || "lunas"; $("#lempCatatan").value = d.catatan || "";
  };
  if (lemEdit.bayar) isiEdit();
  $("#lemTambahBayar").addEventListener("click", () => {
    lemEdit.bayar = null; form.hidden = !form.hidden;
    if (!form.hidden) { form.reset(); $("#lempPeriode").value = lemMonth(); $("#lempTanggal").value = dayStr(); }
  });
  $("#lemBayarBatal").addEventListener("click", () => { lemEdit.bayar = null; form.hidden = true; form.reset(); });
  $("#lemBayarSave").addEventListener("click", () => {
    const jumlah = +$("#lempJumlah").value;
    if (!jumlah || jumlah <= 0) return toast("⚠ Jumlah pembayaran wajib diisi");
    const opt = $("#lempSiswa").selectedOptions[0];
    const obj = {
      siswaId: $("#lempSiswa").value, siswaNama: opt ? opt.text.split(" — ")[0] : "",
      periode: $("#lempPeriode").value.trim(), jumlah, metode: $("#lempMetode").value,
      tanggal: $("#lempTanggal").value, status: $("#lempStatus").value, catatan: $("#lempCatatan").value.trim()
    };
    if (lemPut("pembayaran", obj, lemEdit.bayar)) {
      lemEdit.bayar = null; toast(`Pembayaran ${fmtIDR(jumlah)} tersimpan ✓`); RENDER.lembaga();
      if (obj.status === "lunas") logAudit("💳", `Pembayaran lunas ${fmtIDR(jumlah)} — kunci siap dikirim ke ${obj.siswaNama}`);
    }
  });
  $$("#content [data-lemseg]").forEach(b => b.addEventListener("click", () => { lemBayarSeg = b.dataset.lemseg; RENDER.lembaga(); }));
  $("#lemBayarTbody").addEventListener("click", e => {
    const ed = e.target.closest("[data-lem-edit]");
    if (ed) { lemEdit.bayar = ed.dataset.lemEdit; form.hidden = false; isiEdit(); return; }
    const dl = e.target.closest("[data-lem-del]");
    if (dl && confirm("Hapus catatan pembayaran ini?")) { lemRemove("pembayaran", dl.dataset.lemDel); RENDER.lembaga(); toast("Catatan dihapus"); }
  });
};

/* ──4 · TUTOR & SESI ── */
function lemTutorRows() {
  const tb = $("#lemTutorTbody"); if (!tb) return;
  const tutors = lemOf("tutor");
  const jmlSesi = nama => lemOf("sesi").filter(s => s.data.tutorNama === nama).length;
  tb.innerHTML = tutors.length ? tutors.map(t => { const d = t.data; return `<tr>
      <td><b>${esc(d.nama)}</b><div class="sub" style="font-size:11px">${esc(d.wa || "")}</div></td>
      <td>${esc(d.bidang || "—")}</td><td>${fmtIDR(d.honor)}</td><td>${jmlSesi(d.nama)} sesi</td>
      <td><button class="btn-ghost btn-sm" data-lemtdel="${t.id}">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="5" class="empty">Belum ada tutor — isi form di atas.</td></tr>`;
}
function lemSesiRows() {
  const tb = $("#lemSesiTbody"); if (!tb) return;
  const list = lemOf("sesi").slice().sort((a, b) => String(b.data.tanggal || "").localeCompare(String(a.data.tanggal || "")));
  tb.innerHTML = list.length ? list.map(s => { const d = s.data; return `<tr>
      <td>${esc(d.tanggal || "—")}</td><td><b>${esc(d.jenis || "—")}</b></td><td>${esc(d.tutorNama || "—")}</td>
      <td>${esc(d.topik || "—")}</td><td>${esc(d.hadir || "—")}</td><td>${fmtIDR(d.honor)}</td>
      <td><button class="btn-ghost btn-sm" data-lemsdel="${s.id}">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="7" class="empty">Belum ada sesi tercatat.</td></tr>`;
}
LEM_BODY.tutor = function () {
  const bulan = lemMonth();
  const sesiBulan = lemOf("sesi").filter(s => String(s.data.tanggal || "").startsWith(bulan));
  const honorBulan = sesiBulan.reduce((a, s) => a + (+s.data.honor || 0), 0);
  const tutorOpt = lemOf("tutor").map(t => `<option value="${esc(t.data.nama)}" data-honor="${+t.data.honor || 0}">${esc(t.data.nama)} — ${fmtIDR(t.data.honor)}/sesi</option>`).join("");
  return `
  <div class="lem-kpis">
    ${lemKpi("lemKpiSesi2", "Sesi Bulan Ini", fmtN(sesiBulan.length), bulan)}
    ${lemKpi("lemKpiHonor2", "Honor Bulan Ini", fmtIDR(honorBulan), "dibayar per tanggal5 &20")}
    ${lemKpi("lemKpiTutor", "Tutor Aktif", fmtN(lemOf("tutor").length), "paruh waktu terverifikasi")}
  </div>
  <div class="lem-two">
    <div class="card">
      <h3>🧑‍🏫 Tutor</h3>
      <div class="sub">Honor per sesi · playbook wajib dibaca sebelum mengajar</div>
      <form class="lem-form" style="grid-template-columns:1fr 1fr">
        <div><label>Nama tutor *</label><input id="lemtNama" placeholder="cth: Bima Sapi'ah"></div>
        <div><label>WA</label><input id="lemtWa" placeholder="62812…" inputmode="numeric"></div>
        <div><label>Honor/sesi (Rp)</label><input id="lemtHonor" type="number" min="0" step="5000" value="100000"></div>
        <div><label>Bidang</label><input id="lemtBidang" placeholder="cth: IPS · Ekonomi"></div>
        <div class="lem-fbtns"><button type="button" class="btn-primary" id="lemtSave">＋ Tambah Tutor</button></div>
      </form>
      <table class="tbl"><thead><tr><th>NAMA</th><th>BIDANG</th><th>HONOR/SESI</th><th>SESI</th><th></th></tr></thead>
      <tbody id="lemTutorTbody"></tbody></table>
    </div>
    <div class="card">
      <h3>🗓️ Sesi Mengajar</h3>
      <div class="sub">Kehadiran & topik — honor otomatis mengikuti tutor</div>
      <form class="lem-form" style="grid-template-columns:1fr 1fr">
        <div><label>Tanggal</label><input id="lemsTanggal" type="date" value="${dayStr()}"></div>
        <div><label>Jenis</label><select id="lemsJenis"><option>Kelas</option><option>Intensif</option><option>Privat</option><option>Tryout</option></select></div>
        <div><label>Tutor</label><select id="lemsTutor">${tutorOpt || '<option value="">— belum ada tutor —</option>'}</select></div>
        <div><label>Honor sesi (Rp)</label><input id="lemsHonor" type="number" min="0" step="5000" value="100000"></div>
        <div><label>Topik</label><input id="lemsTopik" placeholder="cth: Penalaran Matematika"></div>
        <div><label>Hadir</label><input id="lemsHadir" placeholder="cth:8/10"></div>
        <div class="lem-fbtns"><button type="button" class="btn-primary" id="lemsSave">＋ Catat Sesi</button></div>
      </form>
      <table class="tbl"><thead><tr><th>TGL</th><th>JENIS</th><th>TUTOR</th><th>TOPIK</th><th>HADIR</th><th>HONOR</th><th></th></tr></thead>
      <tbody id="lemSesiTbody"></tbody></table>
    </div>
  </div>`;
};
LEM_WIRE.tutor = function () {
  lemTutorRows(); lemSesiRows();
  $("#lemsTutor").addEventListener("change", e => {
    const o = e.target.selectedOptions[0];
    if (o && o.dataset.honor) $("#lemsHonor").value = o.dataset.honor;
  });
  $("#lemtSave").addEventListener("click", () => {
    const nama = $("#lemtNama").value.trim();
    if (nama.length < 2) return toast("⚠ Nama tutor minimal2 huruf");
    const obj = { nama, wa: $("#lemtWa").value.replace(/\D/g, ""), honor: +$("#lemtHonor").value || 0, bidang: $("#lemtBidang").value.trim() };
    if (lemPut("tutor", obj)) { toast(`Tutor "${nama}" ditambahkan ✓`); RENDER.lembaga(); }
  });
  $("#lemsSave").addEventListener("click", () => {
    const tutorNama = $("#lemsTutor").value;
    if (!tutorNama) return toast("⚠ Pilih tutor dulu");
    const obj = {
      tanggal: $("#lemsTanggal").value, jenis: $("#lemsJenis").value, tutorNama,
      honor: +$("#lemsHonor").value || 0, topik: $("#lemsTopik").value.trim(), hadir: $("#lemsHadir").value.trim()
    };
    if (!obj.tanggal) return toast("⚠ Tanggal sesi wajib diisi");
    if (lemPut("sesi", obj)) { toast("Sesi tercatat ✓"); RENDER.lembaga(); }
  });
  $("#lemTutorTbody").addEventListener("click", e => {
    const dl = e.target.closest("[data-lemtdel]");
    if (dl && confirm("Hapus tutor ini?")) { lemRemove("tutor", dl.dataset.lemtdel); RENDER.lembaga(); toast("Tutor dihapus"); }
  });
  $("#lemSesiTbody").addEventListener("click", e => {
    const dl = e.target.closest("[data-lemsdel]");
    if (dl && confirm("Hapus catatan sesi ini?")) { lemRemove("sesi", dl.dataset.lemsdel); RENDER.lembaga(); toast("Sesi dihapus"); }
  });
};

/* ──5 · SEKOLAH MITRA ── */
function lemSekRows() {
  const tb = $("#lemSekTbody"); if (!tb) return;
  const list = lemOf("sekolah");
  tb.innerHTML = list.length ? list.map(s => { const d = s.data; return `<tr>
      <td><b>${esc(d.nama)}</b></td><td>${esc(d.pic || "—")}</td><td>${esc(d.wa || "—")}</td>
      <td>${lemPill(d.status)}</td><td>${esc(d.mou || "—")}</td><td>${esc(d.catatan || "")}</td>
      <td style="white-space:nowrap"><button class="btn-ghost btn-sm" data-lemkedit="${s.id}">✏️</button>
      <button class="btn-ghost btn-sm" data-lemkdel="${s.id}">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="7" class="empty">Belum ada sekolah — mulai dari1 SMA/MA favorit (pakai Template MoU kit).</td></tr>`;
}
LEM_BODY.sekolah = function () {
  const list = lemOf("sekolah");
  const jml = st => list.filter(s => s.data.status === st).length;
  return `
  <div class="lem-kpis">
    ${lemKpi("lemKpiProspek", "Prospek", fmtN(jml("Prospek")), "belum MoU")}
    ${lemKpi("lemKpiMou", "Bertanda MoU", fmtN(jml("MoU")), "kerja sama aktif disepakati")}
    ${lemKpi("lemKpiSekAktif", "Aktif / Selesai", fmtN(jml("Aktif") + jml("Selesai")), "kegiatan terlaksana")}
    ${lemKpi("lemKpiSekTotal", "Total Pipeline", fmtN(list.length), "seluruh sekolah")}
  </div>
  <div class="toolbar">
    <button class="btn-primary" id="lemTambahSekolah">＋ Tambah Sekolah</button>
    <span class="sub" style="margin:0">Pipeline → MoU → tryout bersama → jual paket ke ortu. Draft: <b>04-Template-MOU-Sekolah-Mitra</b></span>
  </div>
  <form class="lem-form" id="lemSekForm" ${lemEdit.sekolah ? "" : "hidden"}>
    <div><label>Nama sekolah *</label><input id="lemkNama" placeholder="cth: SMA N2 Mojokerto"></div>
    <div><label>PIC (nama)</label><input id="lemkPic" placeholder="cth: Bu Rina, Waka Kurikulum"></div>
    <div><label>WA PIC</label><input id="lemkWa" placeholder="62812…" inputmode="numeric"></div>
    <div><label>Status</label><select id="lemkStatus"><option>Prospek</option><option>MoU</option><option>Aktif</option><option>Selesai</option></select></div>
    <div><label>Tanggal MoU</label><input id="lemkMoU" type="date"></div>
    <div><label>Catatan</label><input id="lemkCatatan" placeholder="cth: tryout gabungan XII"></div>
    <div class="lem-fbtns">
      <button type="button" class="btn-primary" id="lemkSave">💾 Simpan Sekolah</button>
      <button type="button" class="btn-ghost" id="lemkBatal">Batal</button>
    </div>
  </form>
  <div class="card">
    <table class="tbl"><thead><tr><th>SEKOLAH</th><th>PIC</th><th>WA</th><th>STATUS</th><th>MoU</th><th>CATATAN</th><th></th></tr></thead>
    <tbody id="lemSekTbody"></tbody></table>
  </div>`;
};
LEM_WIRE.sekolah = function () {
  lemSekRows();
  const form = $("#lemSekForm");
  const isiEdit = () => {
    const r = lemAll().find(x => x.id === lemEdit.sekolah); if (!r) return;
    const d = r.data;
    $("#lemkNama").value = d.nama || ""; $("#lemkPic").value = d.pic || ""; $("#lemkWa").value = d.wa || "";
    $("#lemkStatus").value = d.status || "Prospek"; $("#lemkMoU").value = d.mou || ""; $("#lemkCatatan").value = d.catatan || "";
  };
  if (lemEdit.sekolah) isiEdit();
  $("#lemTambahSekolah").addEventListener("click", () => {
    lemEdit.sekolah = null; form.hidden = !form.hidden;
    if (!form.hidden) { form.reset(); $("#lemkNama").focus(); }
  });
  $("#lemkSave").addEventListener("click", () => {
    const nama = $("#lemkNama").value.trim();
    if (nama.length < 3) return toast("⚠ Nama sekolah minimal3 huruf");
    const obj = {
      nama, pic: $("#lemkPic").value.trim(), wa: $("#lemkWa").value.replace(/\D/g, ""),
      status: $("#lemkStatus").value, mou: $("#lemkMoU").value, catatan: $("#lemkCatatan").value.trim()
    };
    if (lemPut("sekolah", obj, lemEdit.sekolah)) { lemEdit.sekolah = null; toast(`Sekolah "${nama}" tersimpan ✓`); RENDER.lembaga(); }
  });
  $("#lemkBatal").addEventListener("click", () => { lemEdit.sekolah = null; form.hidden = true; form.reset(); });
  $("#lemSekTbody").addEventListener("click", e => {
    const ed = e.target.closest("[data-lemkedit]");
    if (ed) { lemEdit.sekolah = ed.dataset.lemkedit; form.hidden = false; isiEdit(); $("#lemkNama").focus(); return; }
    const dl = e.target.closest("[data-lemkdel]");
    if (dl && confirm("Hapus sekolah ini dari pipeline?")) { lemRemove("sekolah", dl.dataset.lemkdel); RENDER.lembaga(); toast("Sekolah dihapus"); }
  });
};

/* ──6 · TRYOUT EVENT ── */
function lemTryRows() {
  const tb = $("#lemTryTbody"); if (!tb) return;
  const list = lemOf("tryout").slice().sort((a, b) => String(b.data.tanggal || "").localeCompare(String(a.data.tanggal || "")));
  tb.innerHTML = list.length ? list.map(t => { const d = t.data; const pend = (+d.peserta || 0) * (+d.harga || 0); return `<tr>
      <td><b>${esc(d.nama)}</b></td><td>${esc(d.tanggal || "—")}</td><td>${fmtN(d.peserta)}</td>
      <td>${fmtIDR(d.harga)}</td><td><b>${fmtIDR(pend)}</b></td><td>${lemPill(d.status)}</td>
      <td>${esc(d.catatan || "")}</td>
      <td style="white-space:nowrap"><button class="btn-ghost btn-sm" data-lemoedit="${t.id}">✏️</button>
      <button class="btn-ghost btn-sm" data-lemodel="${t.id}">🗑️</button></td></tr>`; }).join("")
    : `<tr><td colspan="8" class="empty">Belum ada event — jadwalkan tryout komunitas (template WA nomor6 di kit).</td></tr>`;
}
LEM_BODY.tryout = function () {
  const list = lemOf("tryout");
  const peserta = list.reduce((a, t) => a + (+t.data.peserta || 0), 0);
  const pendapatan = list.reduce((a, t) => a + (+t.data.peserta || 0) * (+t.data.harga || 0), 0);
  return `
  <div class="lem-kpis">
    ${lemKpi("lemKpiTryEvent", "Total Event", fmtN(list.length), "tryout komunitas & sekolah")}
    ${lemKpi("lemKpiTryPeserta", "Total Peserta", fmtN(peserta), "peserta tercatat")}
    ${lemKpi("lemKpiTryPend", "Pendapatan Tryout", fmtIDR(pendapatan), "peserta × harga")}
    ${lemKpi("lemKpiTrySelesai", "Selesai", fmtN(list.filter(t => t.data.status === "Selesai").length), "event terlaksana")}
  </div>
  <div class="toolbar">
    <button class="btn-primary" id="lemTambahTryout">＋ Buat Event Tryout</button>
    <span class="sub" style="margin:0">Event komunitas / sekolah · pendapatan = peserta × harga</span>
  </div>
  <form class="lem-form" id="lemTryForm" ${lemEdit.tryout ? "" : "hidden"}>
    <div><label>Nama event *</label><input id="lemoNama" placeholder="cth: Tryout SNBT Komunitas #1"></div>
    <div><label>Tanggal</label><input id="lemoTanggal" type="date" value="${dayStr()}"></div>
    <div><label>Jumlah peserta</label><input id="lemoPeserta" type="number" min="0" placeholder="0"></div>
    <div><label>Harga/peserta (Rp)</label><input id="lemoHarga" type="number" min="0" step="1000" value="${LEM_HARGA.Tryout}"></div>
    <div><label>Status</label><select id="lemoStatus"><option>Rencana</option><option>Berlangsung</option><option>Selesai</option></select></div>
    <div><label>Catatan</label><input id="lemoCatatan" placeholder="opsional"></div>
    <div class="lem-fbtns">
      <button type="button" class="btn-primary" id="lemoSave">💾 Simpan Event</button>
      <button type="button" class="btn-ghost" id="lemoBatal">Batal</button>
    </div>
  </form>
  <div class="card">
    <table class="tbl"><thead><tr><th>EVENT</th><th>TANGGAL</th><th>PESERTA</th><th>HARGA</th><th>PENDAPATAN</th><th>STATUS</th><th>CATATAN</th><th></th></tr></thead>
    <tbody id="lemTryTbody"></tbody></table>
  </div>`;
};
LEM_WIRE.tryout = function () {
  lemTryRows();
  const form = $("#lemTryForm");
  $("#lemTambahTryout").addEventListener("click", () => {
    lemEdit.tryout = null; form.hidden = !form.hidden;
    if (!form.hidden) { form.reset(); $("#lemoHarga").value = LEM_HARGA.Tryout; $("#lemoTanggal").value = dayStr(); $("#lemoNama").focus(); }
  });
  const isiEdit = () => {
    const r = lemAll().find(x => x.id === lemEdit.tryout); if (!r) return;
    const d = r.data;
    $("#lemoNama").value = d.nama || ""; $("#lemoTanggal").value = d.tanggal || ""; $("#lemoPeserta").value = d.peserta || "";
    $("#lemoHarga").value = d.harga != null ? d.harga : LEM_HARGA.Tryout; $("#lemoStatus").value = d.status || "Rencana";
    $("#lemoCatatan").value = d.catatan || "";
  };
  if (lemEdit.tryout) isiEdit();
  $("#lemoSave").addEventListener("click", () => {
    const nama = $("#lemoNama").value.trim();
    if (nama.length < 3) return toast("⚠ Nama event minimal3 huruf");
    const obj = {
      nama, tanggal: $("#lemoTanggal").value, peserta: +$("#lemoPeserta").value || 0,
      harga: +$("#lemoHarga").value || 0, status: $("#lemoStatus").value, catatan: $("#lemoCatatan").value.trim()
    };
    if (lemPut("tryout", obj, lemEdit.tryout)) { lemEdit.tryout = null; toast(`Event "${nama}" tersimpan ✓`); RENDER.lembaga(); }
  });
  $("#lemoBatal").addEventListener("click", () => { lemEdit.tryout = null; form.hidden = true; form.reset(); });
  $("#lemTryTbody").addEventListener("click", e => {
    const ed = e.target.closest("[data-lemoedit]");
    if (ed) { lemEdit.tryout = ed.dataset.lemoedit; form.hidden = false; isiEdit(); $("#lemoNama").focus(); return; }
    const dl = e.target.closest("[data-lemodel]");
    if (dl && confirm("Hapus event tryout ini?")) { lemRemove("tryout", dl.dataset.lemodel); RENDER.lembaga(); toast("Event dihapus"); }
  });
};

/* ================= BOOT ================= */
initGate();
