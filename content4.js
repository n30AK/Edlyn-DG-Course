/* Edlyn DG Course — CONTENT POOLS part4: fakta tambahan, outline kelas, judul e-book */
window.EdlynContent = window.EdlynContent || {};
Object.assign(window.EdlynContent, (function () {
"use strict";

/* ---- tambahan fakta (memastikan ≥120 soal/mapel) ---- */
const SOS_EXTRA = [
"kelompok|d|Kelompok sosial yang anggotanya terikat norma dan tujuan bersama disebut…|kelompok sosial|kerumunan acak|tumpukan barang|garis antrean|Kelompok sosial: dua+ orang berinteraksi dengan norma & identitas bersama.",
"kelompok|m|Peran sosial adalah…|harapan perilaku sesuai posisi tertentu|warna baju|usia anggota|nama kelompok|Peran: perilaku yang diharapkan dari status (guru, anak, atasan).",
"kelompok|l|Konflik peran (role conflict) terjadi saat…|dua tuntutan peran saling bertentangan|pakaian seragam|gaji naik|rapat panjang|Role conflict: tuntutan peran berbeda tidak kompatibel.",
"penyimpangan|d|Penyimpangan primer adalah…|pelanggaran ringan yang masih diterima kelompok|pelanggaran berat berulang|tindak pidana berat|kejahatan negara|Primer: menyimpang sesekali, identitas tidak berubah (Merton).",
"penyimpangan|m|Sanksi sosial yang memulihkan pelanggar disebut…|sanksi restitusif (pemulihan)|sanksi represif|sanksi preventif|sanksi simbolis|Restitusif: mengembalikan keadaan (denda, ganti rugi); represif: menghukum.",
"penyimpangan|l|Fungsi penyimpangan menurut Durkheim: dapat memperkuat…|kesadaran kolektif & solidaritas|keserakahan|individualisme|anomie saja|Skandal yang ditangani bersama justru memperkuat norma (boundary marking).",
"konflik|d|Konflik sosial bersumber dari…|perbedaan kepentingan & sumber daya|kesamaan selera|liburan|musim|Sumber: distribusi tidak adil, nilai berbeda, perebutan sumber.",
"konflik|m|Resolusi konflik melalui perundingan pihak ketiga disebut…|mediasi|provokasi|segregasi|diferensiasi|Mediator netral membantu pihak mencapai kesepakatan sendiri.",
"perubahan|d|Perubahan sosial yang direncanakan disebut…|perubahan terencana (planned change)|revolusi spontan|akulturasi|stagnasi|Pemerintah/LSM menjalankan program pembangunan = terencana.",
"perubahan|l|Globalisasi mempercepat perubahan sosial melalui…|teknologi komunikasi & arus modal|pemisahan wilayah|penurunan urbanisasi|penutupan pabrik saja|Konektivitas & modal asing mempercepat difusi norma dan gaya hidup.",
"media|d|Fungsi media massa sebagai pemberi informasi disebut…|fungsi jurnalistik (informatif)|fungsi hiburan saja|fungsi iklan|fungsi privasi|Media: informatif, kritik sosial, hiburan, pendidikan.",
"media|m|Echo chamber terjadi ketika…|pengguna hanya menerima opini seragam|media tutup|berita cepat|jurnalis netral|Algoritma & pilihan pribadi membatasi paparan sudut pandang berbeda."
];
const LIT_EXTRA = [
"struktur|l|Paragraf induk–anak: kalimat induk berisi…|gagasan utama, anak menjelaskan|angka pustaka|nama penulis|kutipan panjang|Induktif: umum ke khusus; deduktif: bukti ke kesimpulan.",
"ide|l|Menyusun kerangka tulisan dimulai dari…|menyusun tesis & poin argumen|memilih font|menghitung halaman|menulis kata pengantar saja|Kerangka: tesis → poin → bukti → penutup.",
"gaya|d|Kata sapaan 'Anda' pada teks resmi menunjukkan…|kesopanan & jarak formal|keakraban|kegembiraan|sindiran|Anda (baku, jamak Anda-an) untuk situasi formal.",
"gaya|m|Kalimat efektif sebaiknya memakai…|kata kerja aktif spesifik|kata sifat berlebih|imbuhan berlapis|klausa pasif ganda|Aktif spesifik lebih jelas subjek-predaktornya.",
"kaidah|d|PUEBI singkatan dari…|Pedoman Umum Ejaan Bahasa Indonesia|Peraturan Uang Bekas Internasional|Persatuan Utama Buku Indonesia|Pusat Ukuran Ekonomi Bumi Indonesia|PUEBI mengatur ejaan, kapitalisasi, tanda baca, singkatan.",
"kaidah|l|Penulisan singkatan 'dst.' diikuti…|titik|koma|tanpa titik|garis miring|Semua huruf kecil + titik: dst., dsb., dll. — istilah asing singkatan: a.l., dkk.",
"bacaan|m|Membaca skimming bertujuan…|menangkap gambaran umum cepat|menghafal tiap kata|menerjemahkan|menyalin|Skimming: judul, kalimat inti; scanning: mencari detail spesifik.",
"bacaan|l|Membaca kritis menuntut pembaca…|memisahkan fakta, opini, dan bukti|membaca keras-keras|menghafal halaman|menambah catatan saja|Fakta (verifiable), opini (sikap), bukti (data) dibedakan.",
"pemahaman|d|Makna denotatif adalah…|makna harfiah sesuai kamus|makna kias|makna ganda|makna sindiran|Denotasi literal; konotasi penilaian/simbolik.",
"pemahaman|l|Saat menemui klaim tanpa sumber, sikap literasi…|tunda penilaian & cari sumber terpercaya|sebar segera|percaya penuh|abaikan semua|Prinsip: verifikasi sebelum membagikan (cek tanggal, penulis, data).",
"pemahaman|m|Paralelisme pada kalimat 'Belajar, berlatih, dan berprestasi'…|kesetaraan bentuk gramatikal|rima|metafora|ironi|Paralel = bentuk sejajar (setara) dalam daftar.",
"pemahaman|d|Fungsi kata penghubung 'kemudian'…|urutan waktu|pertentangan|sebab|pemberian contoh|Kemudian/akhirnya/lalu = temporal; karena = kausal; misalnya = contoh."
];
const PPKN_EXTRA = [
"pancasila|m|Pembukaan UUD45 alinea ketiga berisi…|perumusan teks proklamasi & dasar negara|daftar menteri|jadwal pemilu|anggaran negara|Alinea3: rumusan Pancasila & UUD sebagai dasar negara.",
"demokrasi|l|Hak pilih warga negara berlaku bagi…|warga negara dewasa (17 tahun / kawin / tidak kawin)|anak-anak|wisatawan|perusahaan|Umur pemilih:17 tahun, atau menikah meski belum17 (UU Pemilu).",
"uud|m|Presiden & wakil presiden dipilih berdasar…|perolehan suara terbanyak dalam satu putaran pilpres|jumlah anggota DPR|keputusan MA|lotere|Pilpres langsung (amendemen): putaran1 bila >50% &20% di tiap provinsi; putaran2 dua pasangan teratas.",
"lembaga|d|Badan Pemeriksa Keuangan (BPK) memeriksa…|pengelolaan keuangan negara|membuat undang-undang|mengadili hakim|mengatur lalu lintas|BPK: audit kepatuhan & kinerja APBN/APBD; hasil diperiksa DPR.",
"otonomi|m|Desa memiliki hak…|mengatur urusan pemerintahan & kehidupan sosial|mencetak uang|membuat paspor|mengatur luar negeri|UU Desa6/2014: kewenangan lokal sesuai asal usul & tradisi.",
"globalisasi|l|Lembaga internasional yang menaungi perdagangan global…|WTO|ASEAN saja|PBB saja|OPEC saja|WTO (1995) mengatur aturan perdagangan antarnegara; ASEAN = kawasan Asia Tenggara.",
"wawasan|m|Sumber daya alam strategis negara antara lain…|minyak, gas, panas bumi, nikel|kertas|plastik|garam industri saja|SDA strategis: energi & mineral — dikelola untuk kesejahteraan rakyat (pasal33 UUD45).",
"ham|l|Setiap orang berhak atas pengakuan, jaminan, perlindungan, dan kepastian hukum adil…|berdasar UUD45 pasal28I|UU Pemilu|Perda|Keppres saja|Pasal28I UUD45: hak asasi manusia tidak boleh dikurangi dalam keadaan apa pun (non-derogable)."
];
const STAT_EXTRA = [
"deskriptif|l|Rata-rata20 data jika totalnya400 adalah…|20|200|40|2|400/20 =20.",
"sebaran|d|Rentang data12,15,18,20 adalah…|8|6|10|4|Max−min =20−12 =8.",
"sebaran|m|Jika mean < median, distribusi cenderung…|miring kiri (negatif)|simetris|miring kanan|seragam|Ekor kiri menarik mean turun.",
"korelasi|d|Korelasi antara jam belajar dan nilai uji cenderung…|positif|negatif|nol|tidak terukur|Semakin belajar, semakin tinggi nilai → positif.",
"hipotesis|m|Menolak H0 yang sebenarnya benar merupakan…|kesalahan tipe I|kesalahan tipe II|keberhasilan uji|normalisasi|Type I = salah menolak H0 (false positive).",
"metodologi|d|Sampel acak sederhana berarti…|setiap anggota punya peluang sama terpilih|pilih yang mudah|kota besar saja|responden sukarela tanpa kriteria|Simple random sampling: peluang setara (random number).",
"psikometri|m|Instrumen tervalidasi berarti…|mengukur apa yang hendak diukur|selalu baru|mahal|panjang|Validitas = ketepatan ukur; reliability = konsistensi.",
"uji|d|Median dari9,3,7,5,10 (urut)…|7|6|8|5|Urut:3,5,7,9,10 → tengah7."
];

/* ---- Outline kurikulum kelas (mata pelajaran baru) — Fase E/F ---- */
const OUTLINES = {
"X-bahasa-indonesia":[
 {k:"teks-deskripsi",t:"Teks Deskripsi & Observasi"},{k:"teks-argumentasi",t:"Teks Argumentasi & Persuasi"},
 {k:"efektif",t:"Bahasa Indonesia Efektif (Kalimat & Ejaan)"},{k:"sastra",t:"Anekdota, Pantun & Sastra Dasar"}],
"XI-bahasa-indonesia":[
 {k:"editorial",t:"Teks Editorial & Tajuk Rencana"},{k:"resensi",t:"Resensi & Ulasan Karya"},
 {k:"esai",t:"Esai & Karangan Argumentatif"},{k:"karya-ilmiah",t:"Pengantar Karya Ilmiah"}],
"XII-bahasa-indonesia":[
 {k:"drama",t:"Naskah Drama & Unsur Intrinsik"},{k:"karya-ilmiah",t:"Struktur Karya Ilmiah & Sitasi"},
 {k:"efektif-umum",t:"Diksi, Majas & Sinonim–Antonim"},{k:"esai",t:"Esai Kritis & Penyuntingan Naskah"}],
"X-bahasa-inggris":[
 {k:"tenses",t:"Simple Present–Past & Pola Dasar"},{k:"passive",t:"Kalimat Pasif (Passive Voice)"},
 {k:"expression",t:"Greeting, Introduction & Expressions"},{k:"vocabulary",t:"Kosakata & Sinonim–Antonim"}],
"XI-bahasa-inggris":[
 {k:"relative",t:"Relative Clause"},{k:"modals",t:"Modal Verbs"},
 {k:"conjunction",t:"Konjungsi & Complex Sentence"},{k:"text",t:"Narrative, Descriptive & Recount Text"}],
"XII-bahasa-inggris":[
 {k:"reported",t:"Reported Speech"},{k:"grammar",t:"Agreement, Inversion & Advanced Grammar"},
 {k:"text",t:"Exposition, Discussion & Review Text"},{k:"vocabulary",t:"Academic Vocabulary & Word Building"}],
"X-matematika":[
 {k:"bilangan",t:"Bilangan, Pangkat & Akar"},{k:"aljabar",t:"Persamaan & Pertidaksamaan Linear"},
 {k:"fungsi",t:"Fungsi & Grafik Linear"},{k:"statistika-dasar",t:"Statistika Dasar (Mean, Median, Modus)"}],
"XI-matematika":[
 {k:"barisan",t:"Barisan & Deret Aritmetika–Geometri"},{k:"trigonometri",t:"Trigonometri Dasar"},
 {k:"kombinasi",t:"Kombinasi & Permutasi"},{k:"peluang",t:"Peluang (Probabilitas)"}],
"XII-matematika":[
 {k:"limit",t:"Limit Fungsi"},{k:"turunan",t:"Turunan & Aplikasi Maksimum–Minimum"},
 {k:"integral",t:"Integral Sederhana"},{k:"ekonomi-matematika",t:"Matematika Ekonomi (R, C, Laba Maks)"}],
"X-ppkn":[
 {k:"pancasila",t:"Pancasila sebagai Dasar Negara"},{k:"uud",t:"UUD NRI Tahun1945 & Sejarahnya"},
 {k:"lembaga",t:"Lembaga Negara"},{k:"demokrasi",t:"Demokrasi Pancasila"}],
"XI-ppkn":[
 {k:"ham",t:"Hak Asasi Manusia"},{k:"bhinneka",t:"Bhinneka Tunggal Ika & Keberagaman"},
 {k:"globalisasi",t:"Globalisasi & Ketahanan Nasional"},{k:"demokrasi",t:"Pemilu & Partisipasi Politik"}],
"XII-ppkn":[
 {k:"otonomi",t:"Otonomi Daerah & Pemerintahan Desa"},{k:"pajak",t:"Pajak & Pembiayaan Negara"},
 {k:"judikatif",t:"Kekuasaan Kehakiman & Penegakan Hukum"},{k:"wawasan",t:"Wawasan Nusantara & Pertahanan Semesta"}]
};

/* ---- Judul e-book: "Judul::key" (30 per mata pelajaran) ---- */
const BOOK_TITLES = {
"Ekonomi":[
"Memahami Kegiatan Ekonomi Sehari-hari::penggarapan","Produksi, Distribusi, Konsumsi::penggarapan","Hukum Permintaan & Penawaran::permintaan","Elastisitas Permintaan Dijelaskan::permintaan","Struktur Pasar & Persaingan::pasar","Monopoli, Oligopolip & Persaingan::pasar","Uang & Fungsinya dalam Ekonomi::uang","Perbankan & Sistem Pembayaran::perbankan","Kredit, Bunga & Tabungan::perbankan","Inflasi: Penyebab & Dampaknya::inflasi","Deflasi & Krisis Harga::inflasi","Kebijakan Moneter Bank Indonesia::moneter","Kebijakan Fiskal & APBN::fiskal","Pajak & Jenis-Jenisnya::pajak","APBN dalam Kehidupan Rakyat::fiskal","Pembangunan Ekonomi & Pertumbuhan::pembangunan","IPM & Kesejahteraan Rakyat::pembangunan","Disparitas & Kesenjangan Wilayah::pembangunan","Ekonomi Indonesia dalam Globalisasi::globalisasi","Perdagangan Internasional & Neraca::globalisasi","Nilai Tukar Rupiah::globalisasi","Literasi Finansial untuk Pelajar::literasi","Menabung, Investasi & Risiko::literasi","Kartu Debit, Kredit & Keamanan Digital::literasi","Saham, Obligasi & Reksa Dana::literasi","Ekonomi Keluarga & Anggaran::literasi","Sistem Ekonomi Indonesia::sistem","Kebutuhan & Kelangkaan::kebutuhan","Barang Normal & Inferior::kebutuhan","Masalah Pokok Ekonomi::kebutuhan"],
"Sosiologi":[
"Pengantar Sosiologi sebagai Ilmu::sosiologi","Ciri Khas Fakta Sosial::sosiologi","Kelompok Primer & Sekunder::kelompok","Peran & Status Sosial::kelompok","Konflik Peran dalam Kehidupan::kelompok","Stratifikasi & Mobilitas Sosial::sosiologi","Penyimpangan Sosial & Jenisnya::penyimpangan","Sanksi Sosial & Fungsinya::penyimpangan","Fungsi Penyimpangan bagi Masyarakat::penyimpangan","Konflik Sosial & Akar Masalahnya::konflik","Mediasi & Resolusi Konflik::konflik","Perubahan Sosial & Pendorongnya::perubahan","Perubahan Terencana vs Spontan::perubahan","Sosialisasi & Pembentukan Diri::sosiologi","Budaya: Akulturasi & Asimilasi::sosiologi","Alienasi & Anomie Konsep Klasik::sosiologi","Gerakan Sosial Zaman Now::perubahan","Media Sosial & Perubahan Nilai::media","Fungsi Media dalam Masyarakat::media","Diskriminasi & Strategi Mengatasinya::sosiologi","Masyarakat Modern & Urbanisasi::sosiologi","Metode Penelitian Sosial::penelitian","Data Primer & Sekunder::penelitian","Wawancara & Observasi Sosial::penelitian","Sampling dalam Survei::penelitian","Korelasi dalam Data Sosial::penelitian","Kualitas Instrumen: Valid & Reliable::penelitian","Studi Kasus & Analisis Isi::penelitian","Etika Penelitian Sosial::penelitian","Karya Tulis Sosiologi SMP-SMA::penelitian"],
"Geografi":[
"Pengantar Ilmu Bumi & Geosfer::konsep","Keterpaduan Manusia dengan Lingkungan::konsep","Lapisan Atmosfer & Cuaca::atmosfer","Angin, Tekanan & Suhu Udara::atmosfer","Musim Monsun di Indonesia::atmosfer","Air Permukaan & Daur Air::hidrosfer","Air Tanah & Konservasinya::hidrosfer","Pasang Surut & Gelombang Laut::hidrosfer","Pencemaran Air & Solusinya::hidrosfer","Litosfer & Lapisan Bumi::litosfer","Tektonik Lempeng & Sesarmu::litosfer","Gempa, Tsunami & Mitigasinya::litosfer","Vulkanisme & Tanah Volkanik::pedosfer","Jenis Batuan & Pelapukannya::litosfer","Tanah: Sifat & Kesesuburan::pedosfer","Tanah Laterit & Tanah Tropis::pedosfer","Kepadatan & Sebaran Penduduk::penduduk","Migrasi & Urbanisasi::penduduk","Struktur Penduduk & Bonus Demografi::penduduk","Piramida Penduduk & Artinya::penduduk","Klasifikasi Iklim Köppen::iklim","Iklim Tropis Indonesia::iklim","Curah Hujan & Dampaknya::iklim","Pembagian Wilayah & Perbatasan::keruangan","Antropisasi & Perubahan Tata Ruang::keruangan","Penginderaan Jauh & Citra Satelit::keruangan","GIS & Analisis Keruangan::keruangan","Mitigasi vs Adaptasi Bencana::bencana","Peta Rawan Bencana::bencana","Peringatan Dini & Kesiapsiagaan::bencana"],
"Sejarah":[
"Manusia Purba di Nusantara::prasejarah","Masa Neolitikum & Bercocok Tanam::prasejarah","Megalitikum & Warisan Batu Besar::prasejarah","Tarumanegara & Sriwijaya::kerajaan","Mataram Kuno & Candi Borobudur::kerajaan","Singasari & Majapahit::kerajaan","Sumpah Palapa & Jaya Nusantara::kerajaan","Kerajaan Islam: Pasai, Demak, Makassar::kerajaan","Penyebaran Islam & Wali Songo::kerajaan","Kedatangan Eropa & VOC::kolonial","Tanam Paksa & Penderitaan Petani::kolonial","Raffles, Daendels & Belanda Kembali::kolonial","Kritik Multatuli: Max Havelaar::kolonial","Budi Utomo & Kebangkitan Nasional::pergerakan","Sarekat Islam & Pergerakan Massa::pergerakan","Sumpah Pemuda28 Oktober1928::pergerakan","PKI & Pergerakan Kiri1920-an::pergerakan","Jepang Menduduki Indonesia1942-1945::pendudukan","Romusha & Penderitaan Rakyat::pendudukan","Rengasdengklok & Jalan ke Proklamasi::proklamasi","Proklamasi17 Agustus1945::proklamasi","PPKI & Kelahiran UUD45::proklamasi","Pertempuran10 November Surabaya::revolusi","Agresi Militer Belanda & Renville::revolusi","Serangan Umum1 Maret1949::revolusi","Roem-Royen, KMB & Kedaulatan::revolusi","Demokrasi Terpimpin1959-1965::orde","G30S1965 & Peristiwa Kelam::orde","Supersemar & Awal Orde Baru::orde","Reformasi1998 & Amendemen UUD45::reformasi"],
"Bahasa Indonesia":[
"Ejaan Bahasa Indonesia (PUEBI)::ejaan","Kapitalisasi & Tanda Baca::ejaan","Kalimat Efektif: Subjek–Predikat::efektif","Menghindari Kalimat Berbelit::efektif","Sinonim, Antonim & Kamus::efektif-umum","Majas: Personifikasi, Simile, Metafora::efektif-umum","Menulis Teks Deskripsi::teks-deskripsi","Latihan Mengamati & Menggambarkan::teks-deskripsi","Menulis Teks Argumentasi::teks-argumentasi","Menyusun Alasan & Bukti::teks-argumentasi","Menulis Editorial untuk Sekolah::editorial","Struktur Tajuk Rencana::editorial","Menulis Resensi Buku & Film::resensi","Menilai Karya secara Kritis::resensi","Menulis Esai Personal::esai","Esai Argumentatif & Tesis::esai","Pengantar Karya Ilmiah::karya-ilmiah","Menyusun Abstrak & Metode::karya-ilmiah","Naskah Drama & Dialog::drama","Unsur Intrinsik & Ekstrinsik::drama","Anekdota: Humor & Sindiran::sastra","Pantun, Syair & Puisi Lama::sastra","Novel & Konflik Tokoh::sastra","Tema, Amanat & Sudut Pandang::sastra","Menyunting Naskah & Tata Bahasa::efektif","Paragraf: Induktif & Deduktif::efektif","Ringkasan & Catatan Bacaan::efektif","Menulis Surat Resmi & Lamaran::efektif","Berbicara di Depan Umum::efektif","Persiapan Ujian Literasi::efektif"],
"Bahasa Inggris":[
"Simple Present & Simple Past::tenses","Present Continuous & Past Continuous::tenses","Present Perfect: Since vs For::tenses","Past Perfect & Future Perfect::tenses","Passive Voice: All Tenses::passive","Passive in Report & News::passive","Relative Pronouns: Who, Which, That::relative","Relative Clauses in Detail::relative","Modal Verbs: Must, Can, Should::modals","Could Have & Should Have::modals","Conjunctions & Complex Sentences::conjunction","Although, Because, Unless in Use::conjunction","Greeting & Introduction::expression","Making Requests & Responses::expression","Descriptive Text Practice::text","Recount & Narrative Text::text","Explanation & Discussion Text::text","Report Text & Its Features::text","Reported Speech Basics::reported","Reported Questions & Commands::reported","Agreement: Subject–Verb::grammar","Inversion & Emphasis::grammar","Vocabulary Building: Synonyms::vocabulary","Antonyms & Word Formation::vocabulary","Academic Word List Dasar::vocabulary","Reading Main Idea & Details::text","Inference & Reference Questions::text","Formal Letters & Emails::expression","Essay Writing Skills::text","Tips UTBK English Section::text"],
"Matematika":[
"Bilangan Integers & Operasinya::bilangan","Pangkat, Akar & Logaritma Sederhana::bilangan","Persentase & Perbandingan::bilangan","Persamaan Linear Satu & Dua Variabel::aljabar","Pertidaksamaan & Grafiknya::aljabar","Faktorisasi & Selisih Kuadrat::aljabar","Fungsi Linear & Grafiknya::fungsi","Domain, Range & Nilai Fungsi::fungsi","Statistika: Mean, Median, Modus::statistika-dasar","Simpangan Baku & Persentil::statistika-dasar","Barisan Aritmetika::barisan","Deret Geometri::barisan","Sifat–Sifat Trigonometri::trigonometri","Segitiga & Sudut Istimewa::trigonometri","Kombinasi & Permutasi::kombinasi","Latihan Peluang Dasar::peluang","Peluang Peristiwa Majemuk::peluang","Konsep Limit Fungsi::limit","Limit Bentuk Tak Tentu::limit","Turunan & Aturan Turunan::turunan","Aplikasi Turunan: Optimum::turunan","Integral Tak Tentu::integral","Integral Tentu & Luas::integral","Pendapatan, Biaya & Laba::ekonomi-matematika","Fungsi Biaya & Titik Impas::ekonomi-matematika","Matematika untuk Bisnis::ekonomi-matematika","Latihan Soal TPS Numerik::bilangan","Logika Angka & Deret::bilangan","Baca Data & Grafik::statistika-dasar","Strategi Mengerjakan Soal Cepat::bilangan"],
"Pendidikan Kewarganegaraan":[
"Pancasila: Sejarah & Makna Sila::pancasila","Pancasila dalam Kehidupan::pancasila","Pembukaan UUD45 & Alineanya::uud","Sejarah Perumusan UUD45::uud","Amandemen & Perubahan Konstitusi::uud","DPR, Presiden & Lembaga Negara::lembaga","MK, MA & BPK: Peran & Kewenangan::lembaga","KPK & Pemberantasan Korupsi::lembaga","Demokrasi Pancasila & Musyawarah::demokrasi","Pemilu: Prinsip & Penyelenggara::demokrasi","Partisipasi Politik Pelajar::demokrasi","Hak Asasi Manusia: Konsep & Jenis::ham","UU HAM & Pengadilan HAM::ham","Hak & Kewajiban Warga Negara::ham","Bhinneka Tunggal Ika & Sutasoma::bhinneka","Toleransi & Keberagaman::bhinneka","Globalisasi: Peluang & Ancaman::globalisasi","Wawasan Kebangsaan di Era Digital::globalisasi","Otonomi Daerah & Dana Transfer::otonomi","Pemerintahan Desa & UU Desa::otonomi","Pajak: Fungsi, Jenis & Sanksi::pajak","APBN & Pembiayaan Negara::pajak","Kekuasaan Kehakiman Indonesia::judikatif","Penegakan Hukum & Peradilan Khusus::judikatif","Wawasan Nusantara::wawasan","Ketahanan Nasional Enam Bidang::wawasan","Pertahanan Semesta & Bela Negara::wawasan","Konstitusi & Demokrasi Kontemporer::uud","Etika Publik & Anti Korupsi::lembaga","Latihan Soal PKn Ujian Sekolah::pancasila"],
"Pengantar Psikologi":[
"Apa Itu Psikologi & Sejarahnya::aliran","Empat Aliran Utama Psikologi::aliran","Psikoanalisis Freud Mendalam::aliran","Behaviorisme: Pavlov & Skinner::aliran","Kognitivisme & Psikologi Pemrosesan::aliran","Humanistik: Maslow & Rogers::aliran","Eksperimen Klasik Psikologi::aliran","Tahap Perkembangan Piaget::perkembangan","Perkembangan Psikososial Erikson::perkembangan","Perkembangan Remaja & Identitas::perkembangan","Teori Perkembangan Bronfenbrenner::perkembangan","Anak, Keluarga & Sosialisasi::perkembangan","Big Five Kepribadian::kepribadian","Kepribadian Menurut Adler & Jung::kepribadian","Tes Kepribadian & Proyeksi::kepribadian","Hirarki Kebutuhan Maslow::motivasi","Motivasi & Self-Efficacy::motivasi","Kebutuhan Prestasi McClelland::motivasi","Psikologi Emosi & Stres::motivasi","Gangguan Kecemasan::abnormal","Depresi & Cara Mengenalinya::abnormal","Skizofrenia & Gejalanya::abnormal","Gangguan Kepribadian::abnormal","Psikologi Abnormal Kontemporer::abnormal","Psikoterapi: Pendekatan Utama::terapi","CBT untuk Pelajar::terapi","Konseling & Peran Konselor::terapi","Farmakoterapi & Psikiater::terapi","Metode Penelitian Psikologi::metode","Eksperimen & Korelasi::metode"],
"Statistika":[
"Pengantar Statistika & Peranannya::deskriptif","Mean, Median, Modus: Hitungan::deskriptif","Membaca Distribusi Frekuensi::deskriptif","Simpangan Baku & Varians::deskriptif","Persentil, Kuartil & Skor Z::sebaran","Distribusi Normal & Aturan68-95-99::sebaran","Miring Distribusi & Interpretasi::sebaran","Statistik untuk Data Psikologi::deskriptif","Hipotesis: H0 & H1::hipotesis","Nilai p & Tingkat Signifikansi::hipotesis","Kesalahan Tipe I & II::hipotesis","Uji-T & Perbandingan Mean::uji","ANOVA & Uji Lanjutan::uji","Ukuran Efek Cohen's d::uji","Korelasi Pearson::korelasi","Korelasi ≠ Sebab Akibat::korelasi","Regresi Linear Sederhana::korelasi","Reliabilitas & Alpha Cronbach::reliabilitas","Uji Validitas Instrumen::validitas","Validitas Kriteria & Konstruk::validitas","Desain Penelitian & Variabel::metodologi","Sampling & Representativitas::metodologi","Etika Penelitian::metodologi","Psikometri: Daya Pembeda Item::psikometri","Kesukaran & Analisis Butir::psikometri","Norma Tes & Interpretasi Skor::psikometri","Skor Standar: Z, Sten, IQ::psikometri","Menyusun Instrumen Survei::psikometri","Membaca Tabel & Grafik Statistik::deskriptif","Aplikasi Statistika di Excel::deskriptif"]
};

return { SOS_EXTRA, LIT_EXTRA, PPKN_EXTRA, STAT_EXTRA, OUTLINES, BOOK_TITLES };
})());
