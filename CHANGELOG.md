# Changelog — Edlyn DG Course

Semua perubahan penting dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/).

## [1.7.2] - 2026-12-24

### 🏫 Modul Lembaga (Bimbel) — dashboard admin mengelola bisnis ELC penuh
- **6 tab**: Ringkasan (8 KPI hidup + kartu harga paket + proyeksi BEP dari kit komersial) · Siswa & Paket (Mandiri/Kelas/Intensif · trial/aktif/nonaktif · pencarian · kunci lisensi terpasang) · Pembayaran (QRIS/Transfer/Cash · lunas/belum · KPI bulanan) · Tutor & Sesi (honor Rp100rb/sesi otomatis · jurnal sesi) · Sekolah Mitra (pipeline Prospek→MoU→Aktif) · Tryout Event (peserta × Rp25rb).
- **Data lintas perangkat**: tabel Supabase `lembaga` + RPC `lembaga_admin` (rahasia sama seperti `lic_admin`); lokal-dulu (localStorage) + sinkron tarik-dorong dengan resolusi `diubah`; penghapusan memakai batu nisan (tombstone) agar baris tak "hidup lagi" saat sinkron.
- **Perbaikan aktivasi**: pendaftaran perangkat `lic_device` kini memakai `on_conflict=key_hash,fp` — aktivasi ulang di perangkat sama tidak lagi memunculkan error HTTP409.
- **UI diperbaiki**: event delegation untuk tombol edit/hapus baris (tetap hidup setelah pencarian), atribut `hidden` form tidak lagi salah tampil karena CSS, tombol "Tambah" tersedia untuk sekolah mitra & event tryout.
- **Uji**: GATE penuh hijau — lembaga **42/42** (baru) · admin **85/85** · license **37/37** (diperbarui ke alur wizard 3 langkah) · inject16 · cms2 · auth10 · site21 · ui2-46 · music23 · voice · companion27 · parent17 · regen · track37.

## [1.7.1] - 2026-12-23

### 🔒 Pengerasan komersial — kunci tak bisa dicuri, injeksi lisensi tertutup
- **DB Supabase dikunci**: kolom kunci mentah `key` DIHAPUS — kini hanya tersimpan sebagai SHA-256 (`key_hash`). RLS `pub_all` dibuang: pembacaan `select=key` → 400, INSERT/UPDATE lisensi → 401, DELETE baris orang lain → tanpa efek (terverifikasi lewat REST anon).
- **RPC admin `lic_admin`** (rahasia disimpan server, dicek bcrypt): terbitkan kunci · ubah status · ubah pemilik · cabut device — dashboard admin kini memakai RPC ini, bukan tulis langsung.
- **Klien ikut migrasi**: admin & aplikasi mengirim `key_hash` (bukan kunci mentah); chip daftar perangkat membandingkan hash; sinkron push lisensi memakai `lic_admin`.
- **Login lebih aman**: sandi lama otomatis di-hash saat login (auto-upgrade) dan sandi tidak disimpan lagi di penyimpanan setelah terverifikasi.
- **APK v1.7.1**: berkas admin (`admin.html` · `admin.css` · `admin.js`) **dibuang dari aset APK** — aplikasi siswa murni.
- **Uji**: GATE penuh hijau — license **36/36** · admin **75/75** · auth **10/10** · **aktivasi E2E nyata** (RPC terbit → aktivasi UI → seat tercatat → bersih) · site21 · ui46 · music23 · voice · companion27 · parent17 · cms2 · regen · track · audit0 temuan.

### Hotfix alur jualan (hari yang sama)
- **Kartu tier kini menerbitkan kunci TERJUAL**: Basic1 tahun · **Pro30 hari** · **Enterprise1 tahun — status AKTIF** (bukan trial); trial14 tetap di Generator Uji Coba terpisah. Permintaan WA Enterprise juga langsung aktif.
- **Tombol "✓ Aktifkan" untuk baris TRIAL** — ubah trial → aktif setelah pembayaran (dulu tidak ada jalan).
- **Pesan gagal sinkron jelas**: bila server menolak tulis (admin versi lama / cache) muncul arahan "muat ulang (Ctrl+F5) / perbarui paket v1.7.1" — bukan toast "Offline" yang menyesatkan.
- **Anti-cache**: `admin.html` & `index.html` memakai penanda versi (`?v=1.7.1` / `?v=8`) agar browser tak menjalankan `admin.js`/`lickey.js` lama.
- **Bukti**: injeksi E2E **16/16** (generate → DB → aktivasi siswa → cabut/aktif →5 serangan ditolak) + admin75 + site21 lulus.

### 🔁 Redesain modul Lisensi — alur jualan jadi1 jalur (wizard3 langkah)
- **Satu pintu**: tombol utama **＋ Buat Lisensi** → wizard **1️⃣ Paket** (Basic/Pro/Enterprise + mode 🛒 Jual *aktif* / 🎟️ Uji coba14 hari) → **2️⃣ Pelanggan** (nama + no. WA) → **3️⃣ Kirim** (modal kunci + 💬 WhatsApp langsung). Generator trial terpisah & tombol "Buat Kunci" di kartu tier **dibuang** — tak ada lagi pilihan membingungkan.
- **2 tab fokus**: **🎫 Lisensi & Langganan** (tombol buat + tabel kunci + antrean permintaan WA) dan **📦 Paket & Analisis** (kartu harga + matriks + pricing lab) — pekerjaan inti tak lagi terkubur.
- **Validasi langkah**: paket wajib dipilih, nama ≥2 huruf, mode trial menampilkan status TRIAL sejak awal.
- **Uji**: admin **85/85** (10 assert wizard baru) · inject E2E **16/16** · cms2 lulus.

## [1.7.0] - 2026-12-21

### Alur lisensi dipermudah
- **Permintaan lisensi via WhatsApp** terintegrasi ke dashboard admin (klik → chat terisi otomatis).
- **Sinkron server otomatis** + chip status lisensi (aktif/trial/kedaluwarsa) di dashboard; kunci hasil generate langsung terlihat.
- **Pesan sembuh self-service** (auto-heal) saat seat penuh/dicabut.
- **FP APK ultra-stabil** — SSAID Android + model perangkat (tahan hapus data lokal).

## [1.6.0] - 2026-12-21

### 🔒 Keamanan Lisensi Tingkat Tinggi — anti-pakai-ulang, anti-cloning, ikatan perangkat
- **Ikatan perangkat** — aktivasi diikat ke sidik jari device (`EdlynDevice.fp`): APK memakai **SSAID Android** (tahan hapus localStorage), browser/Windows memakai atribut deterministik. Kunci pindah perangkat → ditolak.
- **Tanda tangan lokal** — `sig = hash(key+fp)`; sunting localStorage lisensi terdeteksi → gerbang terbuka kembali.
- **Otoritas server (Supabase `licenses` + `lic_device`)** — saat daring: kunci wajib terdaftar (**bunuh kunci hasil generate offline/palsu**), status aktif, **batas perangkat BSC1 · PRO2 · ENT10**. Aktivasi mencatat nama device, **IP**, sidik jari, penanda root/emulator.
- **Admin**: daftar perangkat per kunci di modal lisensi + tombol **⛔ Cabut Semua Perangkat**; setiap kunci yang dibuat otomatis disinkronkan ke server.
- **Anti-cloning APK**: `MainActivity` memverifikasi **SHA-256 sertifikat tanda tangan** terhadap kunci resmi — APK hasil repack/re-sign **ditolak total** (layar "Aplikasi Tidak Resmi").
- **Mode luring tetap hidup** (janji offline-first): tanpa internet aktivasi jalan; penolakan server hanya berlaku bila daring (dengan retry anti-race).
- e2e license **32/32** (8 tes keamanan baru: binding · tamper · pindah device · rekaman lama · kunci tak terdaftar · batas device · dicabut) + GATE lengkap hijau.

## [1.5.1] - 2026-12-21

### Perbaikan suara/bahasa AI Companion (APK) + UI auto-adaptif semua layar
- **Suara di APK**: jembatan `EdlynTTS` kini menerima **rate & pitch prosodi** dari JS (mood companion + pengaturan pengguna ikut berlaku — dulu terkunci1,03/1,16). Pemilihan voice Indonesia **utamakan wanita** (Google Bahasa Indonesia dkk., skor nama voice, offline dulu).
- **Bahasa companion**: hasil Wikipedia hanya-Inggris kini dibungkus pembuka Indonesia (sumber "Wikipedia Inggris") — jawaban & ucapan tetap bahasa Indonesia.
- **UI auto-adaptif**: audit otomatis **9 viewport ×5 halaman (360→1920, potret/landscape) =0 temuan** — anti grid-blowout (`minmax(0,1fr)`), funnel/tile menyusut di layar kecil, `viewport-fit=cover` + safe-area iOS (notch/home-indicator), FAB & toast menghormati safe-area.
- e2e: GATE lengkap hijau (cms2 · admin75 · site21 · ui2 46 · license24 · music23 · voice · companion27 · parent17) + audit responsif0.

## [1.5.0] - 2026-12-21

### Simulasi3D: template banyak · Wizard AI · kontrol preview
- **🧩14 template scene siap pakai** di formulir (klik → judul·engine·parameter·tujuan·isi otomatis + preview langsung jalan) — solusi bila belum mahir membuat engine: Parabola×3 · Tata Surya×3 · Atom×4 · Gelombang×2 · Pendulum×2.
- **✨ Wizard AI** pada field **Tujuan pembelajaran** & **Isi materi** — menyusun otomatis (kontekstual engine/mapel/judul).
- **🧩 Scene bawaan** (dropdown) menempel di baris upload GLB — pilih template tanpa file.
- **🎮 Kontrol Preview Langsung**: **⏸ Jeda/▶ Lanjut**, **🌐 Orbit360** (bisa off), **seret kanvas = view360 manual**, **🔄 Reset tampilan**, **📷 Unduh PNG** — berlaku juga di halaman embed `simulasi.html`.
- **2 engine baru**: **Gelombang Transversal/Longitudinal** (λ, f, T, v=λf) & **Pendulum Sederhana** (T=2π√(L/g)) → total **5 engine**.
- Perbaikan: bola parabola membeku saat jeda; panah v0 mengikuti sudut lempar.
- e2e: cms2 **47/47** · GATE lengkap hijau (admin75 · site21 · ui2 46 · license24 · music23 · voice · companion27 · parent17).

## [1.4.1] - 2026-12-20

### Generator Lisensi Trial14 Hari (Lisensi & Langganan)
- Kartu baru **🎟️ Generator Uji Coba — Trial14 Hari** di menu Lisensi & Langganan: tombol **Buat Trial PRO14 Hari** & **Trial ENTERPRISE14 Hari**.
- Kunci `EDLYN-PRO/ENT-XXXX-XXXX` (format & checksum sama → langsung membuka aplikasi), status **TRIAL**, **berlaku tepat14 hari**, muncul di tab Trial, modal salin/simpan/kirim-WA ikut aktif.
- Tombol **Buat Kunci PRO** kini juga menghasilkan trial **14 hari** (selaras klaim "Uji coba Pro14 hari"); Basic tetap aktif1 tahun, Enterprise tetap1 tahun.
- Penerbitan kunci dipusatkan di `issueKey` (simpan → verifikasi baca-ulang → modal, anti-hilang).
- e2e: license **24/24** (7 assert trial baru) · admin **75/75**.

## [1.4.0] - 2026-12-19

### CMS diperkaya + E-Book PDF multi-agen + Simulasi3D siap embed
- **Form CMS profesional** (tab Tambah/Ubah): Penulis, Jenjang, Jadwal tayang, Ringkasan kartu, Isi editor (textarea), Tag, URL cover — sebelumnya hanya judul/jenis/kategori/status.
- **Pipeline E-Book PDF (baru):** unggah PDF → **4 agen AI berlari otomatis** (🧭 Perute → 📖 Penulis Bab → ✨ Penyusun Soal → 🔍 Pemeriksa) menghasilkan draf lengkap: judul (ekstrak `/Title` + nama berkas), kategori otomatis, ringkasan, **tujuan pembelajaran**, struktur bab, usul kuis, skor mutu — lalu **persetujuan admin** (✅ Setujui / ✕ Tolak / 👁 Detail). Setelah disetujui, e-book **otomatis tampil di E-Book & Literasi aplikasi siswa** beserta **pembaca PDF** (blob lokal, offline).
- **Simulasi3D:** form kini memuat **Tujuan pembelajaran + Isi materi + Engine + Parameter**, **preview3D langsung** (3 engine canvas mandiri offline: **Gerak Parabola3D · Tata Surya3D · Atom3D**), tombol ▶ per baris, dan **halaman embed `simulasi.html?sim=ID`** (siap tertanam di aplikasi siswa di update mendatang).
- e2e baru **cms2:30/30** (pipeline PDF end-to-end + preview + embed) · GATE: admin75 · site21 · ui2 46 · license17 · music23 · voice ✓ · companion27 · parent17.

## [1.3.3] - 2026-12-19

### Perbaikan hasil tes HP: bahasa TTS Indonesia + musik jalan di APK
- **Suara companion kini BENAR-BENAR bahasa Indonesia:** pemilihan suara TTS diurutkan id-ID → bahasa engine yang mengandung `id` → locale default perangkat → **tidak pernah memaksa Inggris** (dulu fallback `Locale.ENGLISH` membuat suara Inggris membaca teks Indonesia). Voice engine non-jaringan berbahasa Indonesia diprioritaskan.
- **Musik pendamping belajar jalan di APK:** `fetch()` tidak mendukung skema `file://` di WebView → loader kini memakai **XHR untuk `file://`** (fetch tetap untuk http) + dukungan `decodeAudioData` promise-style →12 trek terputar offline di aplikasi HP.
- Terverifikasi: musik file:// `playing:True` tanpa error · e2e music23 ✓.

## [1.3.2] - 2026-12-19

### Suara AI Companion hidup di APK + tampilan HP rapi
- **APK: TTS native Android** — WebView tak mengeluarkan suara Web Speech, kini `MainActivity` menyediakan jembatan `EdlynTTS` (TextToSpeech Android, bahasa id-ID, pitch remaja wanita) → **suara companion keluar di aplikasi HP**.
- **Browser (Chrome Android/iOS):** kunci suara pada gestur pertama, jeda55ms setelah `cancel()` (bug Chrome Android diam), `resume()` sebelum bicara.
- **HP tak lagi tumpang tindih:** dock companion jadi **bottom-sheet** (≤64vh), tak auto-buka setelah kenalan/greeting/fatigue di layar kecil (FAB tetap ada), FAB tersembunyi saat dock terbuka, toast pindah ke atas.
- **Landing HP:** tagline disembunyikan ≤600px — judul brand tak terlipat.
- **About:** URL panjang (Figma) tak lagi melebar keluar layar (`overflow-wrap:anywhere`).
- **Dashboard admin:** grafik batang kini terisi warna (`.bf` span → `display:block`).
- e2e: voice ✓ · companion27 · site21 · ui2 46 · license17 · admin75 · music23 · parent17.

## [1.3.1] - 2026-12-19

### Kunci lisensi tak hilang + kirim via WhatsApp
- Klik **Buat Kunci** kini membuka **modal konfirmasi** berisi kunci besar — tak lagi hilang saat toast memudar; filter tabel dipaksa ke **Semua** agar kunci baru selalu tampil.
- **Verifikasi penyimpanan:** `LS.set` melaporkan sukses/gagal; bila localStorage penuh muncul peringatan jelas, bukan hilang diam-diam.
- **Simpan kunci ke pelanggan:** isi nama pelanggan di modal → **Simpan Nama** (terverifikasi baca-ulang, tampil di baris kunci).
- **Kirim via WhatsApp:** isi No. WA pelanggan → pesan otomatis berisi kunci + paket + masa berlaku + cara aktivasi; tanpa nomor, WhatsApp membuka daftar kontak. Juga per baris di tabel: **📋 Salin** & **💬 Kirim**.
- e2e: admin **75/75** · lisensi **17/17** · site **21/21**.

## [1.3.0] - 2026-12-20

### Diurutkan & Adaptif
- Urutan sidebar: **Beranda → Kelas X–XII → E-Book & Literasi → Bank Soal → Tryout & Simulasi**; tombol **🎵 Musik Belajar** disisipkan tepat di bawah **Diary Harian**.
- Adaptif HP Android: cegah overflow horizontal (grid `minmax(0,1fr)`), sidebar off-canvas z-index di atas chat dock, panel musik di atas sidebar.

### Lisensi Aplikasi Siswa ↔ Dashboard Admin
- Gerbang **aktivasi first-run** di aplikasi siswa (format `EDLYN-PRO-XXXX-XXXX`, validasi checksum offline).
- Tombol **minta lisensi via WhatsApp +62 851-3652-2392**.
- Generator kunci admin memakai algoritma sama (`lickey.js`) — kunci admin langsung membuka aplikasi siswa.

### CRM + Laporan Perkembangan → Aplikasi Orang Tua
- Formulir Tambah Pengguna: kolom **Nama Orang Tua/Wali, Hubungan, No. WA, Kirim laporan** (tersimpan lokal + Supabase `reg_users`).
- Menu **📈 Laporan Perkembangan Siswa**: pilihan kirim **1 minggu / 2 minggu / 1 bulan**, generate **otomatis Multi-Agen AI** (5 agen) saat jatuh tempo, riwayat + kirim WA ortu.
- Tabel Supabase **`laporan_ortu`** (RLS anon) — Aplikasi Orang Tua menarik laporan lewat tab **📈 Laporan Siswa**.

### Senada & Paket Rilis
- Aplikasi Orang Tua bertema **senada** aplikasi siswa (navy `#0d1630` + grad `#2a9bd8→#4fb3e0`, Segoe UI).
- Paket offline: **Edlyn DG Course Windows+APK**, **APK Orang Tua v1.1**, **Dashboard Admin Windows** (installer `.bat` + server lokal Go).

## [1.2.0] - 2026-12-20

### Musik Instrumen (Music Lab v3)
- **12 trek rekaman instrumen asli** (piano kafe, biola, harpa, sungai, folk, swing) — CC BY / CC BY-SA, kredit di panel + README + footer.
- Gelombang Alpha/Theta/Delta tetap sangat samar di bawah trek; auto-duck saat TTS; volume nyaman30%.

## [1.1.0] - 2026-12-20

### Ditambahkan
- **Pendaftaran Supabase (cloud)** — akun dari perangkat mana pun tersimpan di tabel `reg_users` (project `data_app`); admin CRM menyinkronkan pendaftar lintas perangkat otomatis + tombol sinkron.
- **Login lintas perangkat** — email terdaftar di cloud bisa masuk dari HP lain (fallback bila tidak ada di perangkat).
- **Modul Simulasi3D (CMS) aktif** — CRUD scene: judul, tautan bab e-book (datalist), jenis, status; unggah file `.glb/.gltf` (IndexedDB, maks25 MB); pratinjau WebGL via model-viewer; KPI scene.
- **Landing & auth menyatu UI/UX aplikasi siswa** — token warna/font/topbar/hero/tombol identik `styles.css`; layout hero + kartu statistik melayang mengadaptasi "E learning website" (Pratiksha singh, Figma, CC BY4.0 — atribusi di footer & README).
- Sub-modul Enterprise: CRM (tambah/laporan/cetak), PT (kelola edit/hapus), CMS (kelola/tambah/toggle), ERP (inventaris/proyek), HRD (karyawan/payroll/absensi), Pajak (PPN, PPh21/23, SPT1770S/1771, TP202625%).
- Website resmi via GitHub Pages: landing, auth, aplikasi, admin, app orang tua.
- Changelog ini + rilis GitHub `v1.1.0`.

### Keamanan
- PAT GitHub lama dicabut; token baru berscope repo tunggal.
- Kunci Supabase yang dipakai hanya **publishable** (RLS aktif, tanpa secret di klien).

### Diketahui (pilot)
- Hash password memakai skema demo `btoa("ed::"+pass)` — produksi: bcrypt/OTP.
- File scene disimpan lokal (IndexedDB) — sinkron storage menyusul.

## [1.0.0] - 2026-12-19

### Ditambahkan
- Aplikasi siswa (bank soal, tryout, e-book, AI companion, wali), Konsol Enterprise (PIN `edlyn2026`), app orang tua PWA + APK v1.0, lisensi3 tier, landing + autentikasi.

## v1.7.0 — Alur Lisensi Dipermudah: Permintaan WA Terintegrasi + Sinkron Server Otomatis (2026-12-21)

### Masalah yang dijawab (laporan pengguna)
1. **Permintaan lisensi via WA tidak terintegrasi ke dashboard** — sekarang otomatis: saat calon pelanggan menekan
   💬 Minta Lisensi di aplikasi, permintaan masuk ke **antrean 📥 Permintaan Lisensi via WhatsApp** di dashboard admin
   (tabel `lic_request`) — lengkap dengan perangkat & waktu.
2. **Kunci buatan admin tidak berfungsi di APK** — tiga akar ditemukan & ditambal:
   a. kunci belum tersinkron ke server (admin offline/lama) → sekarang **sinkron otomatis** setiap menu Lisensi dibuka +
      chip status `🌐 server: X/Y tersinkron` + auto-sync saat kembali daring;
   b. pesan error tidak menjelaskan cara memperbaiki → kini: *"Kunci belum terdaftar di server — buka dashboard admin →
      menu Lisensi (sinkron), lalu tekan Aktivasi lagi"*;
   c. kursi perangkat habis akibat uji → admin punya daftar device per kunci + **Cabut** per perangkat.

### Baru
- **Antrean permintaan** (`lic_request`): status menunggu → diproses → terkirim/batal; seklik **🎫 Buat Kunci**
  (pilih paket → key dibuat + terdaftar di server + modal WA siap kirim).
- **Chip sinkron** di toolbar kunci + listener `online` → `sbSyncAllLic()`.
- **Stabilitas sidik jari APK**: di perangkat Android fp = **SSAID + model saja** (tahan perubahan layar/monitor);
  browser tetap atribut lengkap.
- Tombol WA di gerbang kini **mencatat permintaan** (fire-and-forget) tanpa menghalangi WhatsApp terbuka.

### Uji
- e2e_license **35/35** (+3: permintaan muncul di admin, buat-kunci dari antrean, tandai terkirim).
- GATE serial penuh: site 21 · ui2 46 · music 23 · voice ✓ · companion 27 · parent 17 · cms2 ✓ ·
  regen ✓ · track ✓ · **admin 75** · **license 35** · audit responsif **0 temuan**.
