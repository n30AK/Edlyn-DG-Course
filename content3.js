/* Edlyn DG Course — CONTENT POOLS part3: Literasi, PPKn, Psikologi, Statistika, Matematika */
window.EdlynContent = window.EdlynContent || {};
Object.assign(window.EdlynContent, (function () {
"use strict";

/* ---------- LITERASI BAHASA (fakta analisis teks) ---------- */
const LITERASI_FACTS = [
"ide|d|Kalimat yang memuat gagasan utama paragraf disebut…|kalimat inti (topic sentence)|kalimat penghubung|kalimat tanya|kalimat langsung|Kalimat inti menampung ide pokok; kalimat penjelas memperkuatnya.",
"ide|m|Ide pokok letaknya dapat di awal, akhir, atau…|di tengah (diselimuti kalimat penjelas)|hanya di judul|di daftar pustaka|di penulis|Struktur umum: umum–khusus, khusus–umum, atau menyimpul di tengah.",
"ide|l|Ringkasan teks yang baik mempertahankan…|gagasan pokok + kata kunci penting|semua kata asli|nama penulis|jumlah kalimat sama|Ringkasan ≠ kutipan: seleksi gagasan inti dengan bahasa sendiri.",
"struktur|d|Teks eksposisi berfungsi…|memaparkan & meyakinkan pembaca|menceritakan pengalaman|memerintahkan|bernyanyi|Eksposisi: menguraikan informasi + argumentasi (thesis–argument–reiteration).",
"struktur|m|Fungsi kalimat tesis pada teks argumentasi…|menyatakan posisi penulis yang didukung argumen|menyebutkan penutup|memperkenalkan penulis|memberi kutipan|Tanpa tesis, argumen kehilangan arah.",
"struktur|l|Konjungsi 'akan tetapi' menunjukkan…|pertentangan|kesamaan|urutan waktu|sebab-akibat|Akan tetapi/sedangkan/namun = kontras (adversatif).",
"gaya|d|Pertanyaan retoris adalah pertanyaan yang…|tidak perlu dijawab, menekankan makna|wajib dijawab pembaca|ada di naskah drama|menyebut angka|Retoris memperkuat penekanan (Bukankah belajar itu penting?).",
"gaya|m|Majas metafora membandingkan…|tanpa kata pembanding (langsung)|dengan 'seperti'|berpokok pada bunyi|kebalikan makna|Metafora: 'wajah bulan'; simile: 'bulan seperti wajah'.",
"gaya|l|Ironi menyampaikan makna…|kebalikan dari yang diucapkan|berulang bunyi|berupa angka|berupa tanya|Ironi: 'Indah sekali kemacetan ini' — makna justru keluhan.",
"kaidah|d|Kalimat efektif menghindari…|ragam baku yang menyimpang|kata sapaan|konjungsi asal jelas|aktif voice|Ragam baku + padat + jelas = efektif.",
"kaidah|m|Imbuhan 'meN-' pada 'menulis' berubah dari…|men + tulis (t → n)|di + tulis|pe + tulis|ke + tulis|MeN- + kata dasar: menulis (meN + tulis, t→n pada suku awal).",
"kaidah|l|Ejaan 'disetujui' vs 'di setujui' — yang baku…|disetujui (imbuhan di- disambung)|di setujui (terpisah)|dua-duanya salah|terserah penulis|Imbuhan awalan di- dan ber- pada kata dasar disambung: disetujui.",
"bacaan|d|Tujuan membaca kritis adalah…|menilai kebenaran & keberpihakan teks|menghafal seluruh teks|menyalin teks|menambah halaman|Kritis: memeriksa bukti, sudut pandang, dan tujuan penulis.",
"bacaan|m|Informasi implicit adalah…|yang harus disimpulkan dari petunjuk teks|yang tertulis harfiah|judul teks|catatan kaki|Implicit: tidak ditulis langsung, harus disangkutpautkan.",
"bacaan|l|Sudut pandang penulis teks dikenali dari…|kata sapaan, pilihan kata, dan data yang dikutip|jumlah paragraf|jenis font|ukuran teks|Diksi evaluatif ('sangat penting') & kutipan pilihan mengungkap posisi.",
"pemahaman|d|Kalimat 'Film itu tidak buruk' berarti…|film itu cukup baik|film itu jelek|film itu terbaik|film itu tidak ditonton|Litotes: negasi ringan = penilaian positif sedang.",
"pemahaman|m|'Seolah-olah semua masalah selesai' menunjukkan…|keraguan penulis terhadap klaim|keyakinan penuh|perintah|harapan|Konteks: 'seolah-olah' = tanda penulis tidak sepenuhnya percaya.",
"pemahaman|l|Ketika dua sumber berselisih, langkah literasi terbaik…|membandingkan metode & keberpihakan sumber lalu memilih yang paling kuat buktinya|memilih yang lebih populer|memilih yang terbaru saja|memilih yang paling pendek|Triangulasi sumber: cek metode, data, dan kepentingan penulis."
];
const LITERASI_PASSAGES = [
{t:"eksposisi",txt:"Setiap tahun, jutaan ton plastik berakhir di lautan. Plastik butuh ratusan tahun untuk terurai, dan sebelum itu hewan laut mengiranya sebagai makanan. Mikroplastik kemudian masuk ke rantai makanan hingga ke piring manusia. Pengurangan penggunaan sekali pakai bukan lagi pilihan gaya hidup, melainkan kebutuhan lingkungan yang mendesak.",q:[
{q:"Gagasan utama teks adalah…|plastik laut mengancam lingkungan & rantai makanan|plastik murah|hewan laut lapar|pabrik plastik untung",a:0,s:"Seluruh kalimat mengerucut pada bahaya plastik bagi lingkungan sampai manusia."},
{q:"'Bukan lagi pilihan gaya hidup, melainkan kebutuhan' menunjukkan…|penekanan mendesak|jadwal kegiatan|pertanyaan retoris|contoh statistik",a:0,s:"Struktur 'bukan X melainkan Y' memperkuat urgensi."},
{q:"Implikasi tersirat: mikroplastik…|masuk ke makanan manusia|cepat terurai|bernilai ekonomis|ditarik pemerintah",a:0,s:"'hingga ke piring manusia' → implikasi masuk rantai makanan manusia."}]},
{t:"narasi",txt:"Pada1928, sekelompok pemuda berkumpul di Jakarta dan berjanji satu tanah air, satu bangsa, satu bahasa. Janji itu lahir dari pengalaman berbeda-beda asal daerah namun sama-sama ingin merdeka. Puluhan tahun kemudian, semangat itu masih terdengar setiap kali lagu kebangsaan berkumandang.",q:[
{q:"Teks menggambarkan…|lahirnya Sumpah Pemuda & maknanya|peristiwa proklamasi|kedatangan Jepang|perundingan KMB",a:0,s:"Tanggal28-10-1928 + janji tiga satu = Sumpah Pemuda."},
{q:"Fungsi kalimat terakhir…|menghubungkan peristiwa lampau dengan makna kini|menyebutkan tanggal|memuji pemuda|mengumumkan lagu",a:0,s:"Penutup narasi memperluas makna ke masa kini."},
{q:"'Berbeda-beda asal daerah namun sama-sama ingin merdeka' menekankan…|persatuan dalam keberagaman|perbedaan agama|konflik daerah|ekonomi pemuda",a:0,s:"Bhinneka Tunggal Ika — perbedaan disatukan tujuan."}]},
{t:"deskripsi",txt:"Lembah Bromo membentang di bawah kabut tipis pagi. Lapisan pasir vulkanik berwarna abu menyerupai bulan, diapit dua kerucut hitam yang sesekali mengeluarkan asap tipis. Di kejauhan, semburat jingga menyusuri punggung bukit, sementara kuda-kuda Tengger menunggu turis dengan sabar.",q:[
{q:"Objek yang TIDAK digambarkan…|ombak laut|pasir vulkanik abu|kerucut hitam berasap|semarat jingga",a:0,s:"Ombak laut tidak ada di lembah — gambaran seluruhnya daratan vulkanik."},
{q:"Ungkapan 'menyerupai bulan' termasuk…|simile|metafora langsung|ironi|personifikasi",a:0,s:"'Menyerupai' = pembanding eksplisit → simile."},
{q:"Fungsi 'kuda-kuda Tengger menunggu sabar'…|menghidupkan pemandangan dengan aktivitas lokal|menjelaskan cuaca|menyebutkan harga|memuji turis",a:0,s:"Detail aktivitas manusia/hewan memperkaya deskripsi latar."}]},
{t:"argumentasi",txt:"Ujian berbasis komputer lebih ramah lingkungan karena menghemat jutaan lembar kertas. Namun, tidak semua siswa memiliki perangkat dan koneksi stabil. Karena itu, penyelenggara wajib menyediakan lab sekolah dan jadwal cadangan, agar kesetaraan akses tetap terjaga meski teknologi menjadi pilihan utama.",q:[
{q:"Tesis penulis…|ujian komputer baik asal akses merata|ujian kertas harus dihapus|internet gratis untuk semua|sekolah harus memiliki lab saja",a:0,s:"Posisi: mendukung dengan syarat kesetaraan akses."},
{q:"Konjungsi 'Namun' memperkenalkan…|keberatan yang harus dijawab|bukti tambahan|penutup|kutipan",a:0,s:"Counter-argument muncul lalu dijawab solusi (lab + jadwal cadangan)."},
{q:"Gaya penulis bersifat…|berimbang: manfaat + masalah + solusi|fanatik|menyalahkan|humoris",a:0,s:"Struktur: klaim → keberatan → rekomendasi = berimbang."}]},
{t:"analitis",txt:"Data menunjukkan jumlah wisatawan Gunung Bromo naik18% setelah pembukaan jalur baru. Pendapatan homestam naik, tetapi volume sampah di kawasan taman nasional ikut melonjak. Tanpa pengelolaan sampah dan kuota pengunjung, lonjakan pariwisata justru akan merusak objek yang dikunjungi orang.",q:[
{q:"Kesimpulan paling tepat…|pariwisata perlu dikelola agar manfaat tidak merusak|jalur baru harus ditutup|homestam rugi|wisatawan berkurang",a:0,s:"Data naik + sampah naik → rekomendasi pengelolaan (bukan larangan)."},
{q:"Angka '18%' berfungsi…|sebagai bukti kuantitatif klaim|sebagai opini|sebagai kutipan ahli|sebagai judul",a:0,s:"Angka = bukti empiris penguat analisis."},
{q:"Hubungan paragraf: naiknya wisatawan ↔ naiknya sampah adalah…|sebab-akibat|kronologi|definisi|pertentangan",a:0,s:"Kenaikan pengunjung memunculkan sampah → kausalitas."}]}
];

/* ---------- PENDIDIKAN KEWARGANEGARAAN ---------- */
const PPKN_FACTS = [
"pancasila|d|Sila keempat Pancasila berbunyi…|Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan|Keadilan sosial bagi seluruh rakyat Indonesia|Ketuhanan Yang Maha Esa|Persatuan Indonesia|Urutan sila:1 ketuhanan,2 kemanusiaan,3 persatuan,4 kerakyatan,5 keadilan.",
"pancasila|d|Pancasila ditetapkan sebagai dasar negara pada…|18 Agustus1945 (sebagai dasar negara, disahkan UUD45)|17 Agustus1945|28 Oktober1928|1 Juni1945|Sidang PPKI18 Agustus1945 menetapkan Pancasila sebagai dasar negara;1 Juni diperingati Hari Lahir Pancasila (PIDUM).",
"pancasila|m|Gotong royong mencerminkan sila ke…|lima (keadilan sosial)|empat (kerakyatan)|ketiga|pertama|Gotong royong = kebersamaan memikul manfaat & beban → sila5 (juga menyentuh sila3–4).",
"pancasila|l|Pembukaan UUD45 alinea keempat memuat…|tujuan negara & jalan revolusi|daftar amandemen|nama menteri|jadwal pemilu|Alinea4: tujuan kemerdekaan (melindungi segenap bangsa, mencerdaskan kehidupan bangsa).",
"uud|d|UUD NRI Tahun1945 disahkan oleh…|BPUPKI/PPKI lalu dipakai kembali18 Agustus1945|DPR RI2004|Konferensi Meja Bundar|Belanda|UUD45 ditetapkan PPKI18 Agustus1945; sempat diganti UUD RIS lalu kembali ke UUD45 (1950→1959).",
"uud|m|Amandemen pertama UUD45 (1999) mengubah…|batas masa jabatan presiden (maks2 periode)|silasila Pancasila|bendera merah putih|lagu kebangsaan Indonesia Raya|Amandemen I1999: pembatasan masa jabatan presiden maksimal2×5 tahun; perubahan isi lain menyusul pada amendemen II–IV (pemilu langsung, MPR, HAM).",
"uud|l|MPR setelah amendemen tidak lagi…|mengangkat presiden (kini dipilih rakyat)|bermusyawarah|menetapkan GBHN|bersidang|Presiden kini dipilih rakyat langsung (amendemen II); MPR menjadi lembaga permusyawaratan perwakilan.",
"lembaga|d|Lembaga negara yang membuat undang-undang…|DPR (bersama presiden)|MA|MK|BPK|DPR memegang fungsi legislasi; presiden berhak mengajukan RUU.",
"lembaga|d|Mahkamah Agung memeriksa…|peradilan tingkat kasasi & yudisial review|pemilu|pembuatan undang-undang|anggaran negara|MA = yudikatif tertinggi (bukan MK).",
"lembaga|m|Mahkamah Konstitusi menguji…|undang-undang terhadap UUD|perilaku hakim|anggaran daerah|cukai rokok|MK: judicial review UU, sengketa kewenangan lembaga, pemilu, & pendanaan partai.",
"lembaga|l|MK terdiri atas…|sembilan hakim konstitusi|lima belas|dua puluh satu|tiga|MK:9 hakim (3 ditetapkan MA,3 presiden,3 DPR).",
"lembaga|m|KPK (Komisi Pemberantasan Korupsi) berwenang…|menyelidiki & menuntut tindak pidana korupsi|mengadili|membuat UU|mengatur pajak|KPK: penyelidikan, penyidikan, penuntutan korupsi (dengan syarat kerugian negara & terbatas pada APBN/APBD).",
"demokrasi|d|Demokrasi Pancasila menekankan…|musyawarah untuk mufakat|mayoritas mutlak tanpa pertimbangan|sekretariat|konsensus paksa|Musyawarah mufakat = cara pengambilan keputusan bermartabat.",
"demokrasi|m|Ciri demokrasi sehat: kebebasan berekspresi diimbangi…|tanggung jawab & hukum yang adil|kekuasaan tanpa batas|sensor penuh|monopoli media|Kebebasan tidak absolut — tidak boleh merugikan orang lain (UU ITE & hak orang lain).",
"demokrasi|l|Pemilu langsung, serentak, umum, rahasia, jujur, adil disingkat…|LUBER|JURDIL saja|NETRAL|TUNTAS|LUBER-JURDIL = prinsip penyelenggaraan pemilu; penyelenggara bersifat independen (KPU/Bawaslu).",
"ham|d|Hak asasi manusia bersifat…|melekat pada setiap manusia sejak lahir|diberi negara saja|bisa dicabut bebas|hanya untuk warga negara|HAM melekat (inherent) sejak lahir, berlaku universal.",
"ham|d|Contoh hak sipil…|hak mendapat pendidikan & berpendapat|hak memilih & dipilih|hak milik|hak atas peradilan|Hak sipil & politik: berekspresi, berkumpul, dipilih; hak ekonomi-sosial: kerja, kesehatan, pendidikan.",
"ham|m|UU No.39 Tahun1999 tentang…|Hak Asasi Manusia|Kesehatan|Pemilu|Pendidikan|UU HAM39/1999 = landasan penyelenggaraan & perlindungan HAM di Indonesia.",
"ham|l|Pengadilan HAM mengadili pelanggaran berat HAM berdasar…|UU HAM & peradilan khusus|perjanjian dagang|izin polisi|maklumat pemerintah|Pelanggaran berat (genosida, kejahatan terhadap kemanusiaan) masuk lingkup pengadilan HAM.",
"bhinneka|d|Semboyan Bhinneka Tunggal Ika berasal dari kitab…|Sutasoma (Mpu Tantular)|Negarakertagama|Arjunawiwaha|Bharatayuddha|Sutasoma: 'Rwanne dadi kala bhinneka' — berbeda tetapi tetap satu.",
"bhinneka|m|Pluralisme di Indonesia menuntut…|sikap toleransi & saling menghormati|penyeragaman budaya|larangan agama|isolasi daerah|Toleransi: menghormati perbedaan tanpa harus menyetujuinya sepenuhnya.",
"globalisasi|d|Dampak positif globalisasi:…|cepatnya ilmu & teknologi|melemahnya budaya lokal|ketergantungan impor|krisis ekonomi|Globalisasi mempercepat difusi pengetahuan & kolaborasi.",
"globalisasi|m|Untuk menghadapi arus informasi global, sikap yang tepat…|kritisme & seleksi konten|menerima semua|menolak semua|meniru budaya asing|Seleksi kritis + jati diri = sikap wawasan kebangsaan.",
"otonomi|d|Otonomi daerah memberi hak…|mengatur rumah tangga daerah|memisahkan negara|mencetak uang|membuat paspor|UU22/1999 (kini32/2004): daerah berhak mengatur urusan lokal kecuali bidang moneter, yustisi, politik luar, pertahanan, agama.",
"otonomi|l|Dana Transfer Daerah terdiri atas…|DAU, DAK, dan DBH|PINJAM luar negeri saja|PAJAK pribadi|SEDekah|Transfer: DAU (uang), DAK (khusus), DBH (bagi hasil pajak/SDA).",
"pajak|d|Fungsi pajak bagi negara terutama…|pembiayaan belanja publik|hadiah warga|utang luar negeri|gaji aparatur saja|Pajak = sumber utama APBN untuk layanan publik.",
"pajak|m|Wajib pajak yang tidak membayar sanksi dikenai…|denda & bunga|penjara otomatis tanpa pengadilan|pencabutan kewarganegaraan|pengusiran|Sanksi administratif: denda, bunga, keberatan, gugatan (pengadilan pajak).",
"judikatif|d|Hakim mengadili berdasarkan…|hukum & hati nurani|suara mayoritas|pesanan partai|lotere|Kekuasaan kehakiman merdeka — hakim tunduk pada hukum (UU25/2009 tentang Peradilan).",
"judikatif|l|Peradilan khusus antara lain…|agama, militer, tindak pidana korupsi, HAM|perdagangan bebas internasional|pelanggaran lalu lintas biasa|hukum pidana umum|Peradilan khusus: agama, militer, korupsi, HAM — ditambah pengadilan pajak & pengadilan anak.",
"wawasan|d|Wawasan Nusantara menegaskan…|kesatuan wilayah NKRI dari Sabang sampai Merauke|federalisme|mandat PBB|kerajaan terpisah|Wawasan: kepulauan sebagai kesatuan politik–ekonomi–sosial.",
"wawasan|m|Ketahanan nasional mencakup…|ketahanan ideologi, politik, ekonomi, sosial-budaya, pertahanan, keamanan|hanya militer|hanya ekonomi|hanya budaya|Enam bidang ketahanan nasional (wawasan & ketahanan nasional).",
"wawasan|l|Sistem pertahanan rakyat semesta melibatkan…|seluruh komponen bangsa (TNI + rakyat + sumber daya)|polisi saja|sekutu asing|BUMN saja|Sishankamrata: pertahanan bersifat semesta — TNI sebagai tulang punggung rakyat terlatih."
];

/* ---------- PENGANTAR PSIKOLOGI ---------- */
const PSI_FACTS = [
"aliran|d|Psikoanalisis didirikan…|Sigmund Freud|William James|Ivan Pavlov|Abraham Maslow|Freud (Wien) dengan metode asosiasi bebas & analisis mimpi.",
"aliran|d|Struktur kepribadian Freud: id, ego, dan…|superego|id sekunder|alter ego|self konsep|Superego = moral internal; id = dorongan primal; ego = mediator realitas.",
"aliran|m|Superego bekerja menurut…|prinsip moral (ideal)|prinsip kesenangan|prinsip realitas|prinsik kebutuhan|Id: kesenangan; ego: realitas; superego: moral/kewajiban.",
"aliran|d|Behaviorisme menekankan…|perilaku yang dapat diamati|alam bawah sadar|aktualisasi diri|neurotransmitter|Pavlov (kondisi klasik), Watson (Little Albert), Skinner (operan).",
"aliran|m|Penguatan positif pada Skinner berarti…|memberi hadiah setelah perilaku|menambah hukuman|mengabaikan|menakuti|Penguatan: positif (+stimulus menyenangkan), negatif (−stimulus tak enak), hukuman menekan.",
"aliran|l|Eksperimen Little Albert membuktikan…|fobia bisa dipelajari lewat kondisi klasik|kecerdasan bawaan|perkembangan moral|kebutuhan dasar|Albert takut tikus setelah dipasangkan suara keras → emosi dipelajari.",
"aliran|d|Kognitivisme mengkaji…|proses mental: persepsi, memori, berpikir|refleks saja|struktur sosial|otot|Piaget, Beck, Miller — metafora pemrosesan informasi.",
"aliran|m|Triad kognitif Beck pada depresi: diri negatif, dunia negatif, dan…|masa depan negatif|masa lalu positif|orang tua|lingkungan kerja|Self, world, future cognitive triad + kognitif melenceng.",
"aliran|d|Humanistik menekankan…|potensi tumbuh & pengalaman subjektif|bawah sadar|refleks terkondisi|statistika|Maslow & Rogers; terapi person-centered (empati, penerimaan tanpa syarat).",
"aliran|l|Ciri utama self-actualization (Maslow)…|merealisasikan potensi terbaik diri|memenuhi makanan|memenangkan kompetisi|mendapat predikat|Puncak hirarki: tumbuh, kreatif, bermakna.",
"perkembangan|d|Tahap Piaget anak7 tahun ke atas disebut…|operasional formal|praoperasional|sensorimotor|operasional konkret|Formal (±11+): berpikir abstrak & hipotetis (usia7–11 = transisi konkret-akses awal).",
"perkembangan|d|Anak praoperasional (2–7 th) ditandai…|egosentrisme & simbolik|logika penuh|deduksi matematis|empati matang|Praoperasional: main simbolik, belum paham perspektif orang lain.",
"perkembangan|m|Konservasi dikuasai anak pada tahap…|operasional konkret|praoperasional|sensorimotor|formal|Konservasi (jumlah tetap walau wadah berubah) → tanda masuk operasional konkret.",
"perkembangan|l|Konflik identitas vs kebingungan identitas (Erikson) terjadi pada…|remaja|bayi|dewasa tua|anak sekolah|Erikson tahap5: pencarian identitas remaja.",
"perkembangan|d|Menurut Bronfenbrenner, lingkungan keluarga termasuk…|mikrosistem|makrosistem|ekosistem|sistem kronosistem|Mikrosistem = setting langsung (keluarga, kelas); makrosistem = budaya & nilai luas.",
"kepribadian|d|Big Five: openness, conscientiousness, extraversion, agreeableness, dan…|neuroticism|introversion ganda|stabilitas|empati saja|OCEAN — conscientiousness prediktor prestasi akademik terkuat.",
"kepribadian|m|Gaya kepribadian defensif menurut Adlerser…|kompetensi berlebih & minder tersembunyi|openness tinggi|neuroticism rendah|ekstraversi|Adler: gaya hidup dipengaruhi perasaan rendah diri & kompensasi.",
"kepribadian|l|Uji kepribadian proyeksi (Rorschach) memakai…|tintet blot ambigu|angka logis|teks bacaan|gambar pilihan ganda|Tes proyeksi: rangsang ambigu → respons terbuka (klinis, butuh interpretasi ahli).",
"motivasi|d|Hirarki Maslow paling dasar…|fisiologis (makan, minum, tidur)|aktualisasi diri|harga diri|persahabatan|Urutan: fisiologis→aman→sosial→harga diri→aktualisasi.",
"motivasi|m|Kebutuhan akan penghargaan orang lain termasuk…|kebutuhan sosial (love & belonging)|fisiologis|aktualisasi|keamanan|Tahap3: ketergantungan, penerimaan kelompok.",
"motivasi|l|Self-efficacy (Bandura) adalah…|keyakinan mampu menyelesaikan tugas|kecerdasan umum|keberuntungan|hasrat seksual|4 sumber: penguasaan, vicarious, persuasi, kondisi fisiologis.",
"motivasi|m|Kebutuhan berprestasi (McClelland) tinggi pada orang yang…|menyukai target50% kemungkinan berhasil|selalu menghindari risiko|menunggu hadiah|menyerah cepat|Achievement motivation: tantangan moderat, umpan balik jelas.",
"motivasi|d|Dorongan menghindari rasa malu dijelaskan teori…|atribusi (Weiner) / kebutuhan menghindari kegagalan|kebutuhan berkuasa saja|kebutuhan afiliasi|insting|Kegagalan diatribusikan pada usaha rendah → malu; pada kemampuan → putus asa.",
"abnormal|d|Gangguan jiwa yang ditandai perasaan cemas berlebihan tanpa objek jelas…|gangguan kecemasan umum (GAD)|depresi mayor|skizofrenia|fobia spesifik saja|GAD: kekhawatiran berlebih ≥6 bulan, sulit dikendalikan, gejala fisik (susah tidur, tegang).",
"abnormal|d|Skizofrenia ditandai…|halusinasi & delusi|fobia ketinggian|panik sesaat|obsesi bersih|Gejala positif (halusinasi, delusi) + negatif (apatis, rencana emosi) ≥6 bulan.",
"abnormal|m|Depresi mayor dibedakan dari sedih biasa oleh…|durasi ≥2 minggu + gangguan fungsi|karena kehilangan uang saja|karena hujan|karena lelah|Durasi, gejala (libido turun, insomnia, rasa bersalah), dan fungsi sosial yang terganggu.",
"abnormal|l|Pendekatan CBT efektif untuk…|cemas & depresi ringan-sedang|fraktur tulang|miopia|diabetes|CBT: rekonstruksi kognitif + eksposur perilaku — berbasis bukti.",
"abnormal|m|Orang dengan gangguan kepribadian narsistik menunjukkan…|grandiositas & kurang empati|ketakutan pada hewan|fobia sosial|hiperaktif anak|Narsisme: kebutuhan pujian, eksploitasi, kurang empati.",
"terapi|d|Terapi yang dipakai Rogers disebut…|terapi person-centered|terapi elektrokonvulsif|terapi paksa|hipnosis|Person-centered: empati, penerimaan tanpa syarat, kongruensi.",
"terapi|m|Farmakoterapi dilakukan oleh…|psikiater (dokter spesialis)|psikolog klinis|mubalig|konselor sekolah|Psikiater berwenang meresepkan obat; psikolog tidak.",
"terapi|l|Teknik eksposur pada CBT bertujuan…|mengurangi respons cemas bertahap dengan kontak aman|meningkatkan dosis obat|mengingat trauma tanpa pendampingan|menghindari pemicu selamanya|Exposure sistematis: hierarki kecemasan dari rendah ke tinggi.",
"metode|d|Observasi partisipatif berarti peneliti…|terlibat langsung dalam kelompok yang diamati|menyamar jadi patung|menonton TV|hanya membaca laporan|Partisipan penuh: etika & posisi peneliti perlu diperhatikan.",
"metode|m|Korelasi r = −0,80 menunjukkan…|hubungan negatif kuat|hubungan positif kuat|tidak ada hubungan|sebab-akibat|Rentang −1…+1; tanda arah, besar kekuatan.",
"metode|l|Eksperimen terkendali baik menjamin…|varian terkendali & kemungkinan sebab-akibat|kebetulan|opini publik|generalisasi penuh tanpa syarat|Randomisasi + kontrol meminimalkan variabel pengganggu.",
"metode|d|Instrumen self-report paling rentan…|bias sosial & penyimpangan ingatan|kesalahan alat ukur kalibrasi|gangguan listrik|gempa|Responden bisa menjawab 'sosially desirable' — perlu anonimitas.",
"metode|m|Studi kasus cocok untuk…|mendalami fenomena unik individual|rata-rata populasi besar|uji obat massal|sensus nasional|Kedalaman >generalisasi; hasil tidak digeneralisasi seenaknya."
];

/* ---------- STATISTIKA & STATISTIKA PSIKOLOGI ---------- */
const STAT_FACTS = [
"deskriptif|d|Mean dari data5,6,7,8,9 adalah…|7|6|8|7,5|Total35 ÷5 =7.",
"deskriptif|d|Median dari data3,9,4,6,8 (diurutkan)…|6|5|7|4,5|Urut:3,4,6,8,9 → nilai tengah6.",
"deskriptif|d|Modus adalah…|nilai paling sering muncul|rata-rata|selisih nilai|max−min|Modus muncul terbanyak; bisa lebih dari satu (bimodal).",
"deskriptif|m|Data tunggal:2,2,3,5,5,5,8. Modus…|5|3|2|4|5 muncul3× — paling sering.",
"deskriptif|m|Jika satu skor naik10 pada5 data, mean naik…|2|10|0|5|Δmean = Δtotal/n =10/5 =2.",
"deskriptif|l|Spread data ditunjukkan terbaik oleh…|simpangan baku (SD)|mean|modus|n data|SD menangkap sebaran; mean hanya pusat.",
"sebaran|d|Distribusi normal bersimetri terhadap…|mean|rata-rata modus saja|median saja|kuartil|Simetri: mean=median=modus pada normal murni.",
"sebaran|m|Pada distribusi normal, ±1 SD mencakup ±68% data…|benar|salah (50%)|salah (90%)|salah (99%)|68–95–99,7 (empirical rule).",
"sebaran|l|Skor z = +2 berarti skor berada…|2 SD di atas mean|2 SD di bawah mean|pada mean|di kuartil1|z positif = di atas rata-rata.",
"sebaran|m|Persentil ke-50 sama dengan…|median|mean|modus|kuartil3|50% data di bawahnya → median.",
"hipotesis|d|Hipotesis nol (H0) menyatakan…|tidak ada perbedaan/pengaruh|ada pengaruh kuat|teori benar|pasti terbukti|H0 = status quo; H1 alternatif = ada efek.",
"hipotesis|m|p =0,03 dengan α =0,05 berarti…|tolak H0 (signifikan)|terima H0|tidak ada data|salah H1|p < α → signifikan statistik (bukti cukup menolak H0).",
"hipotesis|l|Tipe II error adalah…|menerima H0 yang sebenarnya salah|menolak H0 yang benar|membuang data|menulis ulang H0|Type I: salah tolak H0; Type II: salah terima H0 (miss).",
"korelasi|d|Korelasi Pearson berada antara…|−1 sampai+1|0 sampai100|0 sampai∞|−∞ sampai∞|r ∈ [−1,+1]; tanda arah, besar nilai = kekuatan.",
"korelasi|m|r = +0,90 menunjukkan…|hubungan positif kuat|negatif kuat|tidak ada|lemah saja|Makin mendekati ±1, makin kuat linearitas.",
"korelasi|l|Korelasi tidak membuktikan sebab-akibat karena…|adanya variabel pengganggu (confounding)|angka terlalu besar|sampel terlalu kecil|karena r dibulatkan|Korelasi bisa spurious — butuh eksperimen/acak untuk kausal.",
"uji|d|Uji-t dua sampel membandingkan…|dua rata-rata|dua proporsi saja|satu mean dengan nol|modus dua kelompok|t = beda mean / galat beda.",
"uji|l|ANOVA signifikan lalu perlu…|uji lanjutan (post-hoc) untuk tahu pasangan berbeda|mengulang uji-t|membuang data|mengganti metode|ANOVA global ≠ memberi tahu pasangan mana yang beda.",
"uji|m|Ukuran efek Cohen's d =0,8 termasuk…|besar|kecil|sedang|nol|Threshold:0,2 kecil;0,5 sedang;0,8 besar.",
"reliabilitas|d|Alpha Cronbach mengukur…|konsistensi internal item tes|validitas kriteria|kecepatan tes|usia responden|α mendekati0,7+ dapat diterima untuk riset.",
"reliabilitas|m|Tes–ulang mengukur…|stabilitas skor waktu berulang|kesukaran item|distribusi|preferensi|Test–retest = reliabilitas temporal.",
"validitas|l|Validitas korelasional skor tes dengan kriteria (mis. IPK) disebut…|validitas kriteria|konvergen|diskriminan|isi|Criterion validity: korelasi dengan ukuran luar yang relevan.",
"metodologi|d|Variabel bebas (IV) adalah…|yang dimanipulasi peneliti|hasil pengukuran|kelompok kontrol|sampel|IV → DV; pada korelasional disebut variabel prediktor.",
"metodologi|m|Random assignment bertujuan…|mendistribusikan variabel pengganggu secara merata|membuat sampel besar|mempercepat pengumpulan data|mengurangi biaya|Randomisasi dasar eksperimen → kelompok setara.",
"metodologi|l|Generalisasi hasil penelitian bergantung pada…|keterwakilan sampel & konteks|jumlah tabel|panjang laporan|nama jurnal|Sampel acak & konteks jelas → hasil dapat diambil luas.",
"psikometri|d|Item yang membedakan siswa pandai & kurang pandai memiliki…|daya pembeda tinggi|daya pembeda nol|reliabilitas rendah selalu|bobot negatif|Discrimination index tinggi = item baik.",
"psikometri|m|Kesukaran item (p) = proporsi…|responden yang menjawab benar|waktu mengerjakan|skor maksimum|jumlah opsi|p = benar/N; p terlalu mudah/sulit menurunkan daya uji.",
"psikometri|l|Konstruk 'kecerdasan emosi' divalidasi lewat…|uji konvergen–diskriminan dengan instrumen lain|tebak angka|waktu reaksi murni|denyut jantung saja|Konvergen (korelasi dengan sejenis) + diskriminan (beda dari tidak sejenis).",
"psikometri|d|Norma tes memungkinkan skor dibandingkan…|dengan kelompok pembanding usia/sekolah|dengan suhu|dengan tanggal|dengan biaya tes|Norma: interpretasi skor relatif kelompok referensi.",
"psikometri|m|Skor standar (z) berguna untuk…|menyamakan skala tes berbeda|menghapus mean|membulatkan nilai|mengganti rapor|Z menyamakan skala — dasar sten, stanine, IQ (M100 SD15)."
];

/* ---------- MATEMATIKA (konsep untuk materi/e-book) ---------- */
const MATH_FACTS = [
"bilangan|d|Hasil dari3² +4² adalah…|25|49|14|16|9+16 =25 (teorema Pythagoras:3-4-5).",
"bilangan|d|Nilai dari√144…|12|14|120|11|Akar kuadrat144 =12 karena12×12 =144.",
"bilangan|m|25% dari240 =…|60|24|600|25|0,25×240 =60.",
"bilangan|m|Bentuk sederhana dari√50…|5√2|25√2|10√5|5√5|√50 = √(25×2) =5√2.",
"aljabar|d|Penyelesaian2x+6 =14 adalah…|x =4|x =10|x =−4|x =7|2x =8 → x =4.",
"aljabar|d|Faktorisasi darix²−9…|(x−3)(x+3)|(x−3)²|(x+3)²|(x−9)(x+1)|Selisih dua kuadrat: a²−b² = (a−b)(a+b).",
"aljabar|m|Gradien garis y =3x−5 adalah…|3|−5|5|1/3|y = mx + c → m =3.",
"aljabar|m|Jika x+y =10 dan x−y =4, maka x =…|7|3|6|4|Tambah:2x =14 → x =7 (y =3).",
"fungsi|d|Domain f(x) =1/(x−2) adalah…|semua bilangan kecuali x=2|x>2|x≥2|semua bilangan|Pembilang nol padax=2 → dibuang dari domain.",
"fungsi|m|f(x) =2x+1, maka f(3) =…|7|6|5|13|2×3+1 =7.",
"fungsi|l|Grafik y =−2x+8 memotong sumbu-Y di…|(0,8)|(8,0)|(0,−8)|(4,0)|x=0 → y=8 (intercept).",
"statistika-dasar|d|Rata-rata dari data4,8,12 adalah…|8|6|10|4|(4+8+12)/3 =24/3 =8.",
"barisan|d|Barisan aritmetika2,5,8,11,… suku ke-5 adalah…|14|13|15|16|a=2, b=3 → a₅ =2+4×3 =14.",
"barisan|l|Deret geometri3,6,12,…6 suku pertama…|189|96|126|210|S₆ =3(2⁶−1)/(2−1) =3×63 =189.",
"kombinasi|d|C(5,2) =…|10|25|5|7|5!/(2!3!) =10.",
"peluang|m|Dadu dilempar, peluang genap =…|1/2|1/3|1/6|2/3|3 genap dari6 →1/2.",
"peluang|l|Dua koin, peluang dua keping gambar =…|1/4|1/2|1/3|1/8|(1/2)×(1/2) =1/4.",
"trigonometri|d|Sin30° =…|1/2|√3/2|1|0|sin30 =1/2 (segitiga30-60-90).",
"trigonometri|m|Cos0° =…|1|0|1/2|√2/2|cos0 =1 (pada sumbu-X).",
"limit|l|Limit (x²−4)/(x−2) saat x→2 adalah…|4|0|∞|2|Faktorkan: (x−2)(x+2)/(x−2) → x+2 →4.",
"turunan|d|Turunan darif(x) =3x² adalah…|6x|3x²|6|x²|d/dx axⁿ = n·a·xⁿ⁻¹ →6x.",
"turunan|m|Fungsi f(x) =x²−4x titik stasionernya di x =…|2|4|−2|1|f' =2x−4 =0 → x=2 (minimum).",
"integral|l|∫2x dx =…|x²+C|2x²+C|2+C|x+C|∫xⁿ dx = xⁿ⁺¹/(n+1) → x²+C.",
"ekonomi-matematika|l|Pendapatan R =50q−2q², maksimum pada q =…|12,5|25|50|5|R' =50−4q =0 → q =12,5."
];

return { LITERASI_FACTS, LITERASI_PASSAGES, PPKN_FACTS, PSI_FACTS, STAT_FACTS, MATH_FACTS };
})());
