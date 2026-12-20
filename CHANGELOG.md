# Changelog — Edlyn DG Course

Semua perubahan penting dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/).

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
