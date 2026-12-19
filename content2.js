/* Edlyn DG Course — CONTENT POOLS part2: Bahasa Indonesia & Bahasa Inggris */
window.EdlynContent = window.EdlynContent || {};
Object.assign(window.EdlynContent, (function () {
"use strict";

/* ---------- BAHASA INDONESIA (fakta kaidah & teks) ---------- */
const BINDO_FACTS = [
"ejaan|d|Tanda koma dipakai untuk…|memisahkan unsur setara dalam kalimat|akhir kalimat|awal kutipan|setelah angka romawi|Koma memisahkan anak kalimat setara, keterangan, dan daftar; titik untuk akhir kalimat.",
"ejaan|d|Huruf kapital dipakai pada…|nama orang, gelar, dan awal kalimat|kata bantu|kata depan|imbuhan|Nama diri, gelar, istilah resmi, dan awal kalimat memakai huruf kapital.",
"ejaan|m|Kata serapan dari Belanda 'sekolah' ditulis…|sekolah (diserap)|school (dipertahankan)|Sekolah|schole|Kata serapan Indonesia mengikuti ejaan Indonesia (PUEBI): sekolah.",
"efektif|d|Kalimat efektif memiliki subjek, predikat, dan…|objek/keterangan yang jelas|imbuh banyak|kata sambung panjang|jumlah kata100|Kalimat efektif: unsur wajib jelas, padat, efisien, tidak berbelit.",
"efektif|d|Kalimat 'Dia datang, ia pergi, mereka pulang' termasuk…|kalimat majemuk setara|kalimat tunggal|kalimat pasif|kalimat intenatif|Tiga klausa setara disambung tanpa kata penghubung bawahan → majemuk setara.",
"efektif|m|Kalimat efisien menghindari…|pengulangan makna & kata berlebih|kata sapaan|kata kerja aktif|konjungsi|Efisien: tidak ada makna ganda atau kata redundan ('naik ke atas' → 'naik').",
"efektif|l|'Dilaporkan oleh saya bahwa…' termasuk…|kalimat pasif berlebih (baku: saya melaporkan bahwa…)|kalimat efektif|majemuk setara|kalimat langsung|Preferensi PUEBI: kalimat aktif lebih efektif untuk subjek manusia.",
"teks-deskripsi|d|Teks deskripsi berfungsi…|menggambarkan ciri objek secara rinci|menceritakan peristiwa berurutan|meyakinkan pembaca|menjelaskan proses|Deskripsi: gambaran benda/orang/tempat dengan ciri indera.",
"teks-deskripsi|d|Struktur teks deskripsi: identifikasi → deskripsi bagian →…|kesimpulan (sifat umum)|komplikasi|resolusi|argumentasi|Bagian akhir: penegasan sifat umum objek.",
"teks-argumentasi|d|Teks argumentasi berisi…|pendapat + alasan + bukti|urutan peristiwa|deskripsi benda|langkah kerja|Argumentasi: tesis → alasan (argumen) → bukti → penegasan.",
"teks-argumentasi|m|Kalimat tesis dalam teks argumentasi menyatakan…|pendapat penulis yang akan dibuktikan|bukti statistik|kesimpulan akhir|kutipan ahli|Tesis = posisi penulis di awal yang didukung seluruh argumen.",
"teks-argumentasi|l|Fungsi konjungsi 'meskipun' dalam argumentasi…|menunjukkan pengakuan lawan lalu menyangkal|menambah bukti|menutup teks|menyebut definisi|Concession: mengakui keberatan lawan (counter-argument) memperkuat tesis.",
"efektif-umum|d|Kata baku 'praktek'…|tidak baku (baku: praktik)|baku|gaul|asing|KBBI: praktik (kata kerja/benda); praktek dianggap tidak baku.",
"efektif-umum|d|Sinonim 'bergegas'…|segera|santai|perlahan|ragu|Bergegas = segera, buru-buru.",
"efektif-umum|m|Antonim 'hemat'…|boros|cermat|waspada|terampil|Hemat ↔ boros.",
"efektif-umum|l|Majas personifikasi memberi…|sifat manusia pada benda|perbandingan dengan 'seperti'|pengulangan bunyi|kebalikan makna|Personifikasi: 'ombak menari'; simile memakai 'seperti/bagai'.",
"editorial|d|Teks editorial (tajuk rencana) ditulis…|redaktur media, bersifat opini|pembaca umum|siswa|nara sumber|Editorial = sikap resmi media atas isu hangat, struktur: isu → analisis → sikap → penutup.",
"editorial|m|Ciri editorial: sudut pandang…|orang pertama plural 'kami' media|orang ketiga netral|dialog tokoh|deskriptif|Media menyuarakan lewat 'kami/redaksi'; gaya meyakinkan dengan data.",
"resensi|d|Resensi mengulas…|karya (buku/film) secara kritis + sinopsis|berita hari ini|wawancara|biografi penulis saja|Resensi: identifikasi → sinopsis → analisis kelebihan/kekurangan → rekomendasi.",
"resensi|m|Bagian resensi yang menilai kekuatan karya disebut…|analisis/evaluasi|orientasi|komplikasi|abstrak|Evaluasi memberi penilaian berbasis kriteria (gaya, isi, struktur).",
"esai|d|Esai merupakan karangan…|naratif–argumentatif subjektif tapi terstruktur|ilmiah empiris|puisi|laporan lab|Esai: ungkapan gagasan pribadi dengan tesis dan alasan yang runtut.",
"esai|m|Tesis esai terletak pada…|paragraf pembuka (akhirnya)|daftar pustaka|kutipan ahli|judul saja|Tesis mengikat seluruh isi — letakkan di akhir pengantar.",
"karya-ilmiah|d|Karya ilmiah wajib memuat…|metode, data, dan pembahasan|opini penulis|dialog|sinopsis film|Struktur: judul, abstrak, pendahuluan, metode, hasil, pembahasan, simpulan, pustaka.",
"karya-ilmiah|m|Abstrak berisi…|ringkasan seluruh karya (tujuan, metode, hasil)|daftar gambar|biografi|glosarium|Abstrak ±200 kata memungkinkan pembaca menilai relevansi cepat.",
"karya-ilmiah|l|Sitasi penulis (Surya,2019) pada teks menunjukkan…|sumber ide yang dikutip|judul buku|halaman|kata kunci|Sitasi membangun kredibilitas & menghindari plagiarisme.",
"sastra|d|Anekdota berisi cerita…|pendek, lucu, mengandung sindiran|epik panjang|tragedi sejarah|laporan|Anekdota: humor kritis — banyolan + sindiran sosial.",
"sastra|d|Pantun terdiri atas…|sampiran dan isi|babak dan adegan|bait dan tembang|klimaks dan antiklimaks|Sampiran (baris1–2) pembuka rima; isi (3–4) pesan.",
"sastra|m|Konflik utama novel =…|antartokoh / tokoh vs diri / tokoh vs lingkungan|judul dan pengarang|latar waktu|edisi cetak|Tiga jenis konflik novel: antar-pribadi, internal, sosial-lingkungan.",
"sastra|l|Tema novel berbeda dari…|amanat|alur|tokoh|latar|Tema = gagasan inti; amanat = pesan penulis kepada pembaca.",
"drama|d|Unsur intrinsik drama meliputi…|tema, alur, tokoh, dialog, amanat|sampul, blurb, ISBN|kata pengantar|indeks|Dialog dan konflik panggung menjadi penentu naskah drama.",
"drama|l|Naskah drama babak II adegan3 menunjukkan…|perpindahan tempat/waktu adegan|judul karya|nama penulis|setting abad|Format penanda: BABAK (tempat waktu) → ADEGAN → dialog tokoh."
];

/* ---------- BAHASA INDONESIA (bacaan) ---------- */
const BINDO_PASSAGES = [
{t:"deskripsi",txt:"Pasar Beringharjo pada pukul tujuh pagi sudah dipadati pembeli. Pedagang sayur menata kangkung berkilau di atas tikar bambu, sementara pedagang tempe menjerit menawarkan harga seribu rupiah dua potong. Aroma rempah dapur bercampur dengan suara tawar-menawar yang tidak pernah henti. Di lorong tengah, seorang nenek memilih cabai satu per satu sambil sesekali menawar dengan lembut.",q:[
{q:"Gambaran utama paragraf adalah…|keadaan pagi di Pasar Beringharjo|sejarah Pasar Beringharjo|resep masakan rempah|profil pedagang muda",a:0,s:"Paragraf menggambarkan suasana pagi pasar: pedagang, pembeli, dan aktivitas tawar-menawar."},
{q:"Kata 'berkilau' pada teks menggambarkan…|kesegaran sayur terkena cahaya|bau sayur|harga sayur|ukuran sayur",a:0,s:"Deskripsi indera penglihatan — kangkung segar memantulkan cahaya."},
{q:"Fungsi kalimat 'Aroma rempah…tidak pernah henti'…|memperkuat gambaran suasanа dengan indera penciuman dan pendengaran|menjelaskan sejarah pasar|mengajak membeli rempah|menyimpulkan harga",a:0,s:"Gabungan aroma (penciuman) + tawar-menawar (pendengaran) memperkaya deskripsi."}]},
{t:"argumentasi",txt:"Seragam sekolah wajib dipakai setiap hari. Pendukung kebijakan ini berargumen seragam mengurangi jurang sosial antaranak karena tidak ada pakaian yang menunjukkan kemampuan ekonomi keluarga. Selain itu, seragam memudahkan pengenalan warga sekolah dan menumbuhkan rasa kebersamaan. Kritik yang muncul — seragam mahal dan tidak nyaman — sebenarnya dapat dijawab dengan pilihan bahan yang lebih murah serta kelonggaran model yang tetap rapi.",q:[
{q:"Pendapat utama penulis adalah…|seragam sekolah sebaiknya tetap wajib dipakai|seragam harus dihapus|seragam harus mahal|seragam diganti pakaian bebas",a:0,s:"Tesis: seragam wajib; seluruh paragraf mendukung dengan alasan dan menanggapi kritik."},
{q:"Alasan 'mengurangi jurang sosial' termasuk argumen…|sosial-kemanusiaan|ekonomi|teknis|hukum",a:0,s:"Alasan menyangkut hubungan antarmanusia → ranah sosial."},
{q:"Kritik yang penulis tanggisi adalah…|seragam mahal dan tidak nyaman|seragam terlalu seragam|seragam terlalu murah|seragam terlalu bersih",a:0,s:"Penulis menyebut kritik lalu menawarkan solusi bahan murah."}]},
{t:"editorial",txt:"Pemerintah daerah menaikkan tarif transportasi publik bulan depan. Redaksi melihat langkah ini dapat diterima bila disertai peningkatan frekuensi armada dan kepastian rute. Tanpa perbaikan layanan, kenaikan tarif hanya akan membebani warga tanpa menambah kenyamanan. Karena itu, kebijakan harus diumumkan bersama jadwal penambahan bus dan aplikasi pelaporan penumpang.",q:[
{q:"Sikap redaksi terhadap kenaikan tarif…|bersyarat: boleh naik jika layanan ditingkatkan|menolak total|mendukung tanpa syarat|tidak mengambil sikap",a:0,s:"Redaksi menerima dengan syarat peningkatan layanan — struktur editorial: isu → syarat → penutup."},
{q:"Fungsi kalimat terakhir paragraf…|memberi tindak lanjut konkret kebijakan|menyebutkan biaya|memuji pemerintah|menutup koran",a:0,s:"Editorial ditutup rekomendasi teknis (pengumuman jadwal + kanal pelaporan)."},
{q:"Gaya bahasa editorial cenderung…|meyakinkan dan analitis|dongeng|deskriptif penuh perbandingan|puisi",a:0,s:"Editorial memakai gaya argumentatif-meyakinkan berbasis analisis."}]},
{t:"resensi",txt:"Novel 'Perahu Kertas' karya Dee Lestari mengisahkan Kaja dan Kedua yang bertumbuh dalam lingkungan keluarga berbeda. Kelebihan karya ini terletak pada dialog tokoh yang terasa hidup dan alur yang tidak mudah ditebak. Namun, sebagian pembaca mungkin merasa bagian akhir cerita terlalu cepat. Meski demikian, penokohan yang kuat membuat pembaca bertahan hingga halaman terakhir. Buku ini layak dibaca oleh remaja yang menyukai cerita bertumbuh.",q:[
{q:"Resensi tersebut menilai karya dari sisi…|kekuatan dan kelemahan sekaligus|harga cetak|jumlah halaman|nama penerbit",a:0,s:"Resensi yang baik memuat apresiasi (dialog, alur) sekaligus kritik (akhir cepat)."},
{q:"Kalimat 'layak dibaca oleh remaja…' berfungsi sebagai…|rekomendasi akhir|sinopsis|identifikasi karya|kutipan penulis",a:0,s:"Penutup resensi umumnya berupa rekomendasi pembaca sasaran."},
{q:"Kelebihan yang paling menonjol menurut penulis…|dialog tokoh hidup & alur tak terduga|tebal buku|harga murah|cover menarik",a:0,s:"Disebut langsung dalam analisis: dialog hidup dan alur mengejutkan."}]},
{t:"esai",txt:"Kecanduan ponsel di kalangan pelajar bukan semata masalah individu. Lingkungan digital yang dirancang untuk menahan pengguna — notifikasi, notifikasi, dan konten tanpa akhir — membuat otak terus mengejar pemicu baru. Karena itu, sekolah perlu mengajarkan literasi digital: cara mengenali desain adiktif, mengatur waktu layar, dan memilih konten bermutu. Dengan begitu, pelajar tidak sekadar dilarang memakai ponsel, tetapi dibekali kemampuan mengendalikannya.",q:[
{q:"Tesis esai tersebut adalah…|kecanduan ponsel perlu ditangani lewat literasi digital sekolah|ponsel harus dibuang|sekolah melarang ponsel|notifikasi berbahaya saja",a:0,s:"Gagasan inti: masalah sistemik → solusi literasi digital (bukan larangan)."},
{q:"Fungsi kalimat 'lingkungan digital yang dirancang…'…|memberi alasan mengapa masalah sulit dihindari|menyimpulkan larangan|memberi data statistik|memuji ponsel",a:0,s:"Menjelaskan akar masalah (desain adiktif) sebagai alasan tesis."},
{q:"Kontras 'bukan semata…' 'tetapi…' memperkuat…|pergeseran dari masalah individu ke solusi sistemik|daftar kronologi|pertanyaan retoris|deskripsi tempat",a:0,s:"Pola 'bukan X tetapi Y' memperjelas posisi penulis."}]},
{t:"naskah-drama",txt:"BABAK II — Ruang tamu, malam. Andi duduk gelisah menunggu. Masuk Ratih membawa map berisi surat. RATIH: 'Kau harus membaca ini sebelum Ayah pulang.' ANDI: '(membuka map, wajahnya pucat) Ini… ini surat peringatan kedua.' RATIH: 'Kalau kita diam, sekolah akan melaporkan kita ke panitia.' ANDI: '(berdiri) Tidak. Kita akan bicara besok, dengan bukti yang lengkap.'",q:[
{q:"Konflik utama babak ini adalah…|ancaman sanksi sekolah yang harus dihadapi tokoh|pertemuan romantis|liburan sekolah|persiapan pesta",a:0,s:"Surat peringatan & ancaman pelaporan memicu konflik dan keputusan tokoh."},
{q:"Bentuk tulisan '(membuka map, wajahnya pucat)' adalah…|atribut/arah panggung|dialog|monolog|judul babak",a:0,s:"Tanda kurung berisi tindakan nonverbal = arah panggung/atribut."},
{q:"Sikap Andi di akhir adegan menunjukkan…|tekad melawan dengan bukti|ketakutan total|kepasrahan|kegembiraan",a:0,s:"'Kita akan bicara… dengan bukti' → keputusan tegas melawan."}]}
];

/* ---------- BAHASA INGGRIS (fakta) ---------- */
const BINGRIS_FACTS = [
"tenses|d|She ___ to school every morning.|goes|go|going|gone|Simple present: subjek tunggal ketiga (she/he/it) + s/es pada kata kerja.",
"tenses|d|They ___ football yesterday afternoon.|played|play|plays|playing|Kata kunci 'yesterday' → simple past (V2).",
"tenses|d|I ___ my homework at the moment.|am doing|do|did|done|'At the moment' → present continuous (be + V-ing).",
"tenses|m|He has lived in Jakarta ___2015.|since|for|from|while|'Since' + titik waktu (2015); 'for' + durasi (three years).",
"tenses|m|When I arrived, they ___ already left.|had|have|has|was|Peristiwa lampau sebelum lampau → past perfect (had + V3).",
"tenses|l|By next year, she ___ her thesis.|will have finished|finishes|finished|has finished|Tuntas sebelum waktu mendatang → future perfect (will have + V3).",
"passive|d|The letter ___ yesterday.|was written|wrote|writes|is written|Kata kunci lampau + objek → passive simple past (was/were + V3).",
"passive|m|The bridge ___ since2020.|has been repaired|repairs|repaired|is repairing|Sejak lampau hingga kini → present perfect passive (has/have been + V3).",
"reported|d|He said that he ___ tired.|was|is|are|will be|Reported speech: simple present → simple past (backshift).",
"relative|d|The book ___ on the table is mine.|which lies|who lies|where lies|what lies|Benda → relative pronoun 'which/that'; orang → who.",
"relative|m|The student ___ won the prize is my sister.|who|which|whom as subject|whose|Who = subjek untuk orang; whom = objek.",
"modals|d|You ___ wear a uniform at school.|must|can to|should to|able|Modal + bare infinitive: must wear (tanpa 'to').",
"modals|m|It's raining. You ___ take an umbrella.|should|must have|could have|would|Saran sesuai situasi → should.",
"modals|l|He ___ have passed the test, but he didn't study.|could|must|should to|will|'Could have + V3' = kemungkinan yang tidak terjadi.",
"conjunction|d|I was tired, ___ I finished my work.|so|because|although|unless|'Tired → finished' = hasil (so); because = sebab.",
"conjunction|m|___ it rained, we went to school.|Although|Because|Unless|So|Kontras: Although + klausa utama.",
"vocabulary|d|A person who writes news is a…|journalist|editor as reader|librarian of books only|columnist of ads|Journalist menulis berita; editor menyunting.",
"vocabulary|d|The opposite of 'expensive'…|cheap|valuable|costly|pricey|Expensive ↔ cheap (murah).",
"vocabulary|m|To 'postpone' a meeting means to…|delay it|cancel it permanently|hurry it|record it|Postpone = menunda; cancel = membatalkan.",
"vocabulary|l|Something 'inevitable' is…|certain to happen|easy to avoid|unimportant|unrelated|Inevitable = tak terhindarkan (certain).",
"expression|d|How do you do? is used to…|respond to a formal introduction|ask someone's health|say goodbye|thank someone|'How do you do?' = balasan salam perkenalan formal.",
"expression|m|'I couldn't agree more' expresses…|strong agreement|polite refusal|confusion|sympathy|Litotes: tidak bisa lebih setuju = sangat setuju.",
"text|d|A recount text is organized into…|orientation → events → reorientation|thesis → arguments → conclusion|observation → description → closure|abstract → method → results|Recount = urutan pengalaman lampau (orientasi–peristiwa–penutup).",
"text|d|A descriptive text aims to…|describe a person/thing in detail|tell a story with dialogue|persuade the reader|explain a process step by step|Deskripsi: menggambarkan ciri subjek; explanation: proses 'how it works'.",
"text|m|The main idea of a paragraph is found in the…|topic sentence|last word|caption|footnote|Topic sentence biasanya kalimat pembuka yang didukung kalimat lain.",
"text|l|An analytical exposition concludes with…|a recommendation|a restatement of thesis & arguments|a plot twist|an invitation|Re-examination tesis di penutup memperkuat argumen.",
"grammar|d|Neither of the students ___ right.|is|are|were|be|Neither of + singular verb (baku).",
"grammar|m|The number of students ___ increasing every year.|is|are|have|were|'The number of' → singular; 'a number of' → plural.",
"grammar|l|Had I known earlier, I ___ sooner.|would have acted|acted|will act|act|Mixed conditional / third conditional invertasi: Had I known → would have + V3."
];

/* ---------- BAHASA INGGRIS (bacaan) ---------- */
const BINGRIS_PASSAGES = [
{t:"descriptive",txt:"My grandfather's house stands at the end of a quiet lane in Malang. It is a wooden house with a wide veranda where the family used to drink tea every evening. The roof, made of clay tiles, keeps the rooms cool even in April. Behind the house, a small garden of jasmine and chili plants fills the air with a mixed scent. Although the paint has faded, the house remains the warmest place in my memory.",q:[
{q:"The passage mainly describes…|the writer's grandfather's house|a hotel in Malang|a jasmine farm|family tea traditions",a:0,s:"Seluruh paragraf menggambarkan ciri rumah kakek (veranda, atap, taman)."},
{q:"The roof keeps the rooms cool because it is made of…|clay tiles|wood|brick|glass",a:0,s:"Detail eksplisit: 'roof, made of clay tiles, keeps the rooms cool'."},
{q:"The word 'faded' is closest in meaning to…|lost its colour|became larger|was repainted|fell down",a:0,s:"Faded = warna memudar (lost colour)."}]},
{t:"recount",txt:"Last Saturday our class visited the Malang zoo as part of our science project. We left school at seven in two buses. The first stop was the reptile house, where we observed a reticulated python coiled around a branch. After lunch, we interviewed the keeper about the animals' diets. We returned at four, tired but excited, and wrote our report that night.",q:[
{q:"What did the class do first after arriving?|observed reptiles|had lunch|interviewed the keeper|wrote the report",a:0,s:"Urutan: reptile house dulu, baru lunch, wawancara, pulang."},
{q:"The purpose of the visit was…|a science project|a holiday picnic|a sports competition|a music concert",a:0,s:"'as part of our science project' → tujuan akademik."},
{q:"'Tired but excited' shows the writer's feelings were…|mixed but positive|only negative|indifferent|angry",a:0,s:"Kontras tired/excited → perasaan campur tetapi positif."}]},
{t:"explanation",txt:"Why do we see lightning before thunder? Lightning happens in an instant when electric charges inside a cloud build up and finally jump to the ground or to another cloud. The flash of light travels at about300,000 kilometres per second, while the sound of thunder moves much slower at roughly340 metres per second. Because of this huge difference in speed, our eyes catch the light long before our ears hear the boom.",q:[
{q:"The text explains…|the reason lightning is seen before thunder|how rain is formed|the danger of storms|how clouds are made",a:0,s:"Judul & isi: perbedaan kecepatan cahaya–suara menjelaskan urutan fenomena."},
{q:"Light travels…|much faster than sound|slower than sound|at the same speed as sound|only at night",a:0,s:"300.000 km/s vs340 m/s → cahaya jauh lebih cepat."},
{q:"The word 'boom' refers to…|the sound of thunder|the flash of lightning|the cloud's charge|the storm's wind",a:0,s:"Boom dalam konteks telinga mendengar = suara guntur."}]},
{t:"discussion",txt:"Some people argue that school uniforms should be replaced by casual clothes. Critics say uniforms limit self-expression and can be uncomfortable in tropical weather. However, supporters believe uniforms reduce social gaps and save families from choosing expensive outfits every morning. A balanced solution might keep the uniform but allow comfortable fabrics and modern designs, so both discipline and individuality can survive.",q:[
{q:"The text is organized as…|thesis of both sides plus evaluation|single argument with one example|chronological events|a personal invitation",a:0,s:"Discussion: isu → pro → kontra → keseimbangan/solusi."},
{q:"The writer's position is…|balanced: keep uniforms with better design|fully against uniforms|fully in favour of casual clothes|unrelated to the issue",a:0,s:"'A balanced solution might keep the uniform but allow…' → jalan tengah."},
{q:"'Limit self-expression' means uniforms…|restrict showing one's personality|are too colourful|cost too much|are too loose",a:0,s:"Limit = membatasi; self-expression = ekspresi diri."}]},
{t:"analytical",txt:"The growth of online marketplaces has changed how Indonesians shop. First, consumers enjoy wider choice and price comparison within seconds. Second, small producers gain access to buyers beyond their city without opening physical stores. However, data breaches and fake reviews threaten trust. Therefore, stronger digital literacy and clearer seller verification are needed so that the convenience of e-commerce does not outpace its risks.",q:[
{q:"The thesis of the text is…|e-commerce brings benefits but needs safeguards|online shops are dangerous|physical shops are better|prices online are always lower",a:0,s:"Pembuka mengakui manfaat, penutup menyebut perlindungan → tesis berimbang."},
{q:"One benefit mentioned for small producers is…|reaching buyers outside their city|free internet|guaranteed profit|no need to produce goods",a:0,s:"'access to buyers beyond their city'."},
{q:"'Outpace its risks' means…|grow faster than the risks are controlled|equal the risks|be slower than risks|ignore the risks",a:0,s:"Outpace = melampaui kecepatan."}]},
{t:"letter",txt:"Jl. Cendrawasih No.12, Malang,5 October2026. The Head of Malang Public Library, Dear Sir/Madam, I am a twelfth-grade student writing to request membership information. I would like to know the library's opening hours, the procedure for borrowing books, and whether students may access digital journals. I would appreciate a reply before the end of this month. Yours faithfully, Rani Kusuma.",q:[
{q:"The letter is…|a formal inquiry|a friendly chat|a complaint|an invitation",a:0,s:"Struktur surat dinas + tujuan meminta informasi → inquiry formal."},
{q:"Rani wants to know about…|library services and access|library construction|book prices|staff salaries",a:0,s:"Jam buka, peminjaman, jurnal digital = layanan perpustakaan."},
{q:"'Yours faithfully' is used when…|the recipient's name is unknown|writing to a friend|saying thank you|ending a report",a:0,s:"Penutup surat dinas tanpa nama penerima: Yours faithfully."}]}
];

return { BINDO_FACTS, BINDO_PASSAGES, BINGRIS_FACTS, BINGRIS_PASSAGES };
})());
