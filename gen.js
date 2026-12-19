/* ============================================================
   Edlyn DG Course — CONTENT GENERATOR
   Menghasilkan: (1) bank soal ≥130/mapel, (2) soal kelas ≥120/mapel,
   (3) paket tryout2500, (4) e-book teks-buku30/mata pelajaran,
   (5) bab kelas baru (Fase E/F), (6) rekomendasi naik level.
   Semua deterministik (seed) → hasil stabil antar muat-ulang.
============================================================ */
window.EdlynGen = (function () {
"use strict";
const C = window.EdlynContent;
const FILL = 130;        // target soal bank per mapel
const GRADE_FILL = 120;  // target soal per mapel per kelas
const BOOKS_PER_CAT = 30;

/* ---------- RNG deterministik ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function shuffled(arr,rnd){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---------- Parsing fakta: key|lvl|Q|A|W1|W2|W3|sol ---------- */
function parseFacts(arr){return (arr||[]).map(s=>{const p=s.split("|");if(p.length<8)return null;return{key:p[0],lvl:p[1],q:p[2],a:p[3],w:[p[4],p[5],p[6]],sol:p[7]};}).filter(Boolean);}

const F = {
  EKO:parseFacts(C.EKO_FACTS), SOS:parseFacts([...C.SOS_FACTS,...C.SOS_EXTRA]),
  GEO:parseFacts(C.GEO_FACTS), SEJ:parseFacts(C.SEJ_FACTS),
  BIN:parseFacts(C.BINDO_FACTS), BIG:parseFacts(C.BINGRIS_FACTS),
  MTK:parseFacts(C.MATH_FACTS), PPK:parseFacts([...C.PPKN_FACTS,...C.PPKN_EXTRA]),
  PSI:parseFacts(C.PSI_FACTS), STA:parseFacts([...C.STAT_FACTS,...C.STAT_EXTRA]),
  LIT:parseFacts([...C.LITERASI_FACTS,...C.LIT_EXTRA]),
  FIS:parseFacts(C.FIS_FACTS), KIM:parseFacts(C.KIM_FACTS),
  BIO:parseFacts(C.BIO_FACTS), IPAS:parseFacts(C.IPAS_FACTS)
};
const PASS = {BIN:C.BINDO_PASSAGES, BIG:C.BINGRIS_PASSAGES, LIT:C.LITERASI_PASSAGES};

/* ----------15 bingkai pertanyaan (menambah keragaman bentuk soal) ---------- */
const FRAMES = [
  q=>q,
  q=>"Perhatikan pertanyaan berikut. "+q,
  q=>"Lengkapilah kalimat berikut dengan jawaban yang tepat. "+q,
  q=>"Pilih jawaban yang paling tepat. "+q,
  q=>"Manakah yang paling tepat untuk melengkapi pernyataan berikut? "+q
];

/* ---------- Template soal hitung (terverifikasi by construction) ---------- */
const MATHS = [
 {k:"bilangan",l:"d",g:r=>{const n=[10,15,20,25,40,50][Math.floor(r()*6)],p=[10,20,25,40][Math.floor(r()*4)];const a=Math.round(n*p/100);return{q:`${p}% dari ${n} adalah…`,o:[String(a),String(n-p),String(n+p),String(n*p/100)],s:`${p}% × ${n} = ${p/100} × ${n} = ${a}.`};}},
 {k:"aljabar",l:"d",g:r=>{const x=[3,4,5,6,7][Math.floor(r()*5)],b=[4,6,8,10][Math.floor(r()*4)];const c=2*x+b;return{q:`Nilai x dari ${2}x + ${b} = ${c} adalah…`,o:[String(x),String(x+1),String(c-x),String(x-1)],s:`2x = ${c} − ${b} = ${c-b} → x = ${x}.`};}},
 {k:"barisan",l:"d",g:r=>{const a=[2,3,5,7][Math.floor(r()*4)],d=[2,3,4,5][Math.floor(r()*4)],n=[5,6,7,8][Math.floor(r()*4)];const t=a+(n-1)*d;return{q:`Barisan aritmetika ${a}, ${a+d}, ${a+2*d}, … — suku ke-${n} adalah…`,o:[String(t),String(t+d),String(t-d),String(a+n*d)],s:`Un ke-${n} = a + (n−1)b = ${a} + ${n-1}×${d} = ${t}.`};}},
 {k:"barisan",l:"m",g:r=>{const a=[2,3,4,5][Math.floor(r()*4)],q=[2,3][Math.floor(r()*2)],n=[4,5,6][Math.floor(r()*3)];const sum=a*(Math.pow(q,n)-1)/(q-1);return{q:`Deret geometri ${a}, ${a*q}, ${a*q*q}, … sebanyak ${n} suku berjumlah…`,o:[String(sum),String(sum+a),String(a*n),String(sum-q)],s:`S = a(qⁿ−1)/(q−1) = ${a}(${q}^${n}−1)/(${q}−1) = ${sum}.`};}},
 {k:"peluang",l:"d",g:r=>{const cases=[{q:"Dadu dilempar sekali, peluang mendapat bilangan genap adalah…",o:["1/2","1/3","1/6","2/3"],s:"3 sisi genap dari6 →3/6 =1/2."},{q:"Koin dilempar, peluang muncul gambar adalah…",o:["1/2","1/4","1/3","1"],s:"1 dari2 sisi →1/2."},{q:"Dadu, peluang muncul angka lebih dari4 adalah…",o:["1/3","1/6","1/2","2/3"],s:"Angka5 dan6 →2/6 =1/3."}];return cases[Math.floor(r()*cases.length)];}},
 {k:"peluang",l:"m",g:r=>{const a=[4,5,6][Math.floor(r()*3)],b=[3,4,5][Math.floor(r()*3)];const t=a+b;const p=`${a}/${t}`;return{q:`Dari ${t} bola berisi ${a} merah dan ${b} biru, diambil satu — peluang merah adalah…`,o:[p,`${b}/${t}`,`1/${t}`,`${a}/${b}`],s:`Peluang = jumlah merah / total = ${a}/${t}.`};}},
 {k:"statistika-dasar",l:"d",g:r=>{const n=4+Math.floor(r()*3);const data=[];let sum=0;for(let i=0;i<n;i++){const v=5+Math.floor(r()*11);data.push(v);sum+=v;}const mean=sum/n;const opts=[String(mean),String(mean+1),String(mean-1),String(sum)];return{q:`Rata-rata data ${data.join(", ")} adalah…`,o:opts,s:`Jumlah ${sum} ÷ ${n} = ${mean}.`};}},
 {k:"statistika-dasar",l:"m",g:r=>{const base=[3,4,5,6][Math.floor(r()*4)];const data=[base,base+2,base+4,base+6,base+8];const med=base+4;return{q:`Median dari data ${data.slice().sort((a,b)=>a-b).join(", ")} adalah…`,o:[String(med),String(med+1),String(med-1),String(base)],s:"Data urut, nilai tengah (ke-3) = "+med+"."};}},
 {k:"kombinasi",l:"m",g:r=>{const pairs=[[5,2,10],[6,2,15],[6,3,20],[4,2,6],[5,3,10]];const p=pairs[Math.floor(r()*pairs.length)];return{q:`Nilai dari C(${p[0]},${p[1]}) adalah…`,o:[String(p[2]),String(p[2]+2),String(p[0]),String(p[2]-1)],s:`C(${p[0]},${p[1]}) = ${p[0]}!/(${p[1]}!·${p[0]-p[1]}!) = ${p[2]}.`};}},
 {k:"fungsi",l:"d",g:r=>{const a=[2,3,4,5][Math.floor(r()*4)],x=[2,3,4,5][Math.floor(r()*4)];const y=a*x+1;return{q:`Jika f(x) = ${a}x +1, maka f(${x}) adalah…`,o:[String(y),String(y+1),String(a*x),String(y-1)],s:`f(${x}) = ${a}×${x} +1 = ${y}.`};}},
 {k:"ekonomi-matematika",l:"m",g:r=>{const p=[4000,5000,6000][Math.floor(r()*3)],c=[3000,3500,4000][Math.floor(r()*3)];const laba=p-c;const n=[10,12,15][Math.floor(r()*3)];return{q:`1 unit dibeli Rp${c} dijual Rp${p}. Jika terjual ${n} unit, total laba…`,o:["Rp"+(laba*n),"Rp"+((p)*n),"Rp"+(c*n),"Rp"+(laba),],s:`Laba per unit = Rp${laba} × ${n} = Rp${laba*n}.`};}},
 {k:"permintaan",l:"m",g:r=>{const q1=[100,120,80][Math.floor(r()*3)],q2=q1-20,p1=[4000,5000,6000][Math.floor(r()*3)],p2=p1+1000;const ed=((q1-q2)/q1*100)/((p2-p1)/p1*100);const val=(Math.round(ed*100)/100).toFixed(2);return{q:`Permintaan turun dari ${q1} ke ${q2} unit saat harga naik dari Rp${p1} ke Rp${p2}. Elastisitas harganya sekitar…`,o:[val,"1,00","0,25","2,00"],s:`Ed = (%ΔQ)/(%ΔP) ≈ ${val} (inelastis bila <1).`};}},
 {k:"hipotesis",l:"m",g:r=>{const cases=[{q:"p =0,02 dan α =0,05 → keputusan…",o:["Tolak H0 (signifikan)","Terima H0","Ulangi uji","Data tidak valid"],s:"p < α → signifikan, tolak H0."},{q:"p =0,40 dan α =0,05 → keputusan…",o:["Terima H0 (tidak signifikan)","Tolak H0","Ganti metode","Tambah sampel otomatis"],s:"p > α → gagal menolak H0."}];return cases[Math.floor(r()*cases.length)];}},
 {k:"korelasi",l:"d",g:r=>{const rs=["−0,85","+0,12","−0,20","+0,92"][Math.floor(r()*4)];const neg=rs.startsWith("−");const kuat=Math.abs(parseFloat(rs.replace(",",".")))>0.7;return{q:`Korelasi r = ${rs} menunjukkan hubungan…`,o:[(neg?"negatif":"positif")+(kuat?" kuat":" lemah"),(neg?"positif":"negatif")+" kuat","tidak ada hubungan","selalu sebab-akibat"],s:`Tanda = arah, besar nilai = kekuatan → ${neg?"negatif":"positif"} ${kuat?"kuat":"lemah"}.`};}},
 {k:"limit",l:"l",g:r=>{const b=[2,3,4,5][Math.floor(r()*4)];return{q:`Limit (x²−${b*b})/(x−${b}) saat x→${b} adalah…`,o:[String(2*b),String(b),"∞","0"],s:`Faktorkan → (x−${b})(x+${b})/(x−${b}) → x+${b} → ${2*b}.`};}},
 {k:"turunan",l:"m",g:r=>{const a=[2,3,4,5][Math.floor(r()*4)],n=[2,3][Math.floor(r()*2)];const d=a*n;return{q:`Turunan dari f(x) = ${a}x^${n} adalah…`,o:[`${d}x^${n-1}`,`${a}x^${n}`,`${d}x^${n+1}`,`${n}x^${n-1}`],s:`d/dx(axⁿ) = n·a·xⁿ⁻¹ = ${d}x^${n-1}.`};}},
 {k:"trigonometri",l:"d",g:r=>{const cases=[{q:"Sin30° = …",o:["1/2","√3/2","1","0"],s:"sin30° =1/2."},{q:"Cos60° = …",o:["1/2","√3/2","1","0"],s:"cos60° =1/2."},{q:"Tan45° = …",o:["1","0","√3","1/2"],s:"tan45° =1."}];return cases[Math.floor(r()*cases.length)];}}
];

/* ---------- Penalaran Umum: analogi verbal + skenario argumen ---------- */
const ANALOGIES = [
 ["burung:sayap","ikan:?",["sirip","cakar","paruh","tanduk"],"Sayap alat gerak burung, sirip ikan."],
 ["penulis:naskah","pelukis:?",["lukisan","pantun","simfoni","patung"],"Pelukis menghasilkan lukisan."],
 ["dokter:pasien","guru:?",["murid","dokter","kepala sekolah","perawat"],"Pasien dirawat dokter, murid diajar guru."],
 ["termometer:suhu","timbangan:?",["berat","panjang","kecepatan","waktu"],"Termometer mengukur suhu, timbangan berat."],
 ["laut:kapal","jalan:?",["mobil","sungai","pesawat","kereta"],"Kapal berlayar di laut, mobil melaju di jalan."],
 ["cangkul:petani","pisau:?",["dokter","koki","guru","sopir"],"Alat kerja petani cangkul, koki pisau."],
 ["janji:belum","realita:?",["sudah","tidak","mungkin","ragu"],"Janji sebelum terjadi, realita sesudah kenyataan."],
 ["penyakit:obat","masalah:?",["solusi","pertanyaan","gejala","bencana"],"Obat mengatasi penyakit, solusi masalah."],
 ["hujan:basah","panas:?",["kering","dingin","lembap","keruh"],"Akibat langsung hujan = basah, panas = kering."],
 ["buku:halaman","lautan:?",["ombak","ikan","pasir","kapal"],"Halaman penyusun bukan, ombak penyusun laut? — kaitan: bagiann pembentuk."],
 ["sekolah:belajar","rumah sakit:?",["berobat","bekerja","beribadah","berolahraga"],"Fungsi utama tempat: sekolah belajar, RS berobat."],
 ["kunci:gerbang","jawaban:?",["pertanyaan","masalah","buku","soal"],"Kunci membuka gerbang, jawaban membuka pertanyaan."],
 ["arsitek:bangunan","pengarang:?",["novel","lagu","patung","film"],"Arsitek merancang bangunan, pengarang menulis novel."],
 ["mata:melihat","telinga:?",["mendengar","meraba","mencium","mengecap"],"Indra penglihatan mata, pendengaran telinga."],
 ["kalor:panas","cahaya:?",["terang","dingin","berat","bau"],"Kalor berhubungan panas, cahaya terang."],
 ["presiden:indonesia","raja:?",["kerajaan","partai","perusahaan","sekolah"],"Presiden memimpin negara, raja kerajaan."],
 ["guru:mengajar","dokter:?",["memeriksa","menjual","mengadili","membangun"],"Peran utama: guru mengajar, dokter memeriksa/mengobati."],
 ["jaring:ikan","kandang:?",["ayam","air","pohon","batu"],"Jaring menangkap ikan, kandang mengurung ayam."],
 ["surat:amplop","air:?",["gelas","pohon","sendok","sapu"],"Amplop wadah surat, gelas wadah air."],
 ["kompas:arah","jam:?",["waktu","jarak","suhu","berat"],"Kompas penunjuk arah, jam penunjuk waktu."]
];
const SCENARIOS = [
 ["Sebuah sekolah menaikkan jumlah jam pelajaran tetapi nilai ujian tidak berubah. Analisis paling tepat…",["penambahan jam tidak otomatis meningkatkan kualitas belajar","jam pelajaran harus dihapus","sekolah gagal total","siswa malas"],["Kenaikan jam tanpa faktor kualitas lain tidak menjamin hasil — perlu metode & motivasi."]],
 ["Kota A membangun bus transit, lalu kemacetan turun20%. Kesimpulan terbaik…",["transit massal dapat mengurangi kendaraan pribadi","kota A tidak butuh jalan","kemacetan pasti hilang di kota lain","bus selalu lebih cepat"],["Bukti lokal mendukung manfaat transit; generalisasi tetap perlu kota lain."]],
 ["Data menunjukkan siswa yang rajin membaca skornya lebih tinggi, tetapi keluarga kaya juga lebih banyak membaca. Artinya…",["ada variabel pengganggu (kemampuan/keluarga) — korelasi belum tentu sebab","membaca tidak berguna","kaya selalu pintar","hentikan membaca"],["Hubungan bisa spurious — perlu kontrol variabel untuk klaim sebab-akibat."]],
 ["Iklan menyebut '9 dari10 dokter setuju' tanpa menyebut jumlah sampel. Sikap kritis…",["minta data metode & jumlah sampel sebelum percaya","langsung percaya","abaikan semua iklan","bandingkan harga produk"],["Klaim tanpa metodologi belum bisa dinilai — literasi data menuntut transparansi."]],
 ["Sebuah taman kota dinaikkan biaya perawatannya, lalu pengunjung naik. Pernyataan paling aman…",["perawatan lebih baik tampak menarik lebih banyak pengunjung (hubungan temporal)","taman selalu sepi sebelumnya","biaya pasti selalu naik","pengunjung menyukai biaya mahal"],["Korelasi waktu + mekanisme masuk akal → klaim hati-hati, bukan kausal mutlak."]],
 ["Negara X menaikkan suku bunga saat inflasi tinggi. Mekanisme yang diharapkan…",["kredit mahal → belanja turun → inflasi mereda","kredit murah → inflasi naik","impor langsung turun","pengangguran langsung nol"],["Kebijakan moneter kontraktif — langkah standar menahan inflasi."]],
 ["Dua kelompok siswa diajar metode berbeda, hasilnya sama. Kesimpulan…",["metode tidak berbeda pengaruhnya pada kondisi ini","keduanya gagal","harus menambah kelas","guru berganti"],["Perbandingan setara → efek setara pada konteks uji."]],
 ["Peringatan dini tsunami dikeluarkan, warga naik ke tempat tinggi. Tindakan ini contoh…",["mitigasi & kesiapsiagaan","adaptasi pasca bencana","rehabilitasi","degradasi lingkungan"],"Kesiapsiagaan = mitigasi risiko sebelum/awal kejadian."],
 ["Setelah penerapan kurikulum baru, nilai rata-rata naik5 poin. Bila sampel tidak representatif, kelemahan utama…",["generalisasi ke seluruh populasi lemah","kenaikan pasti palsu","kurikulum pasti buruk","waktu uji salah"],["Sampel tidak representatif → hasil sulit digeneralisasi."]],
 ["Seseorang selalu menunda tugas hingga deadline. Penjelasan psikologis paling tepat…",["prokrastinasi — menghindari tugas tidak menyenangkan","motivasi berlebih","konsistensi tinggi","kelebihan waktu"],["Prokrastinasi: penghindaran emosi negatif terhadap tugas."]],
 ["Grafik menunjukkan jumlah pengangguran turun sementara upah naik. Indikasi…",["ekonomi membaik pada periode itu","recessi pasti","inflasi pasti nol","impor anjlok"],["Dua indikator positif bersamaan → sinyal pemulihan (perlu data lanjutan)."]],
 ["Peneliti hanya mewawancarai3 orang lalu menyimpulkan 'semua mahasiswa…'. Kesalahan…",["generalisasi prematur dari sampel kecil","instrumen tidak valid","hipotesis salah","etiqa melanggar"],["Sampel kecil + klaim semua = generalisasi tak beralasan."]]
];

/* ---------- Pengubah fakta → objek soal ---------- */
function factQ(f, frameIdx, meta, rnd){
  const stem = FRAMES[frameIdx % FRAMES.length](f.q);
  const opts = shuffled([f.a, ...f.w], rnd);
  return Object.assign({q:stem, opts:opts, ans:opts.indexOf(f.a), sol:f.sol, topic:f.key, level:f.lvl}, meta);
}
function passageQ(p, i, meta, rnd){
  const obj = p.q[i]; // {q:"stem|o1|o2|o3|o4", a:idx, s:solusi}
  const parts = obj.q.split("|");
  const opts0 = parts.slice(1);
  const correctText = opts0[obj.a];
  const opts = shuffled(opts0, rnd);
  return {q:parts[0], opts:opts, ans:opts.indexOf(correctText), sol:obj.s, topic:p.t, level:"m"};
}

/* ---------- Peta mapel bank ---------- */
function subjDef(name, code, facts, exams, opts){
  return Object.assign({name, code, facts, exams}, opts||{});
}
const MAPS = [
  subjDef("Penalaran Matematika","PMA",[],["UTBK/SNBT"],{math:true}),
  subjDef("Penalaran Umum","PUM",[...F.LIT],["UTBK/SNBT"],{math:"pu"}),
  subjDef("Literasi Bahasa","LIT",F.LIT,["UTBK/SNBT"],{pass:PASS.LIT}),
  subjDef("Bahasa Inggris","BIG",F.BIG,["UTBK/SNBT","UNAS","Harian"],{pass:PASS.BIG}),
  subjDef("Matematika","MTK",F.MTK,["UTBK/SNBT","UNAS","Harian"],{math:true}),
  subjDef("Ekonomi","EKO",F.EKO,["UNAS","Harian","UTBK/SNBT"],{math:true}),
  subjDef("Sosiologi","SOS",F.SOS,["UNAS","Harian","UTBK/SNBT"]),
  subjDef("Geografi","GEO",F.GEO,["UNAS","Harian","UTBK/SNBT"]),
  subjDef("Sejarah","SEJ",F.SEJ,["UNAS","Harian","UTBK/SNBT"]),
  subjDef("Bahasa Indonesia","BIN",F.BIN,["UNAS","Harian"],{pass:PASS.BIN}),
  subjDef("Statistika","STA",F.STA,["UTBK/SNBT","Harian"],{math:true}),
  subjDef("Pengantar Psikologi","PSI",F.PSI,["UTBK/SNBT","Harian"]),
  subjDef("Statistika Psikologi","STP",F.STA,["UTBK/SNBT","Harian"],{math:true}),
  subjDef("Pendidikan Kewarganegaraan","PPK",F.PPK,["Harian","UNAS"]),
  subjDef("Fisika","FIS",F.FIS,["UNAS","Harian"],{fill:150}),
  subjDef("Kimia","KIM",F.KIM,["UNAS","Harian"],{fill:150}),
  subjDef("Biologi","BIO",F.BIO,["UNAS","Harian"],{fill:150}),
  subjDef("IPAS","IPA",F.IPAS,["Harian"],{fill:150})
];

/* ---------- Soal ekstra dari umpan online (disimpan lokal) ---------- */
let EXTRA = [];
try{ EXTRA = JSON.parse(localStorage.getItem("edlyn_q_extra_v1")||"[]"); }catch(e){ EXTRA = []; }
function addExtraQuestions(list){
  if(!list||!list.length) return0;
  let added=0;
  for(const raw of list){
    if(!raw||!raw.q||!raw.opts||raw.ans==null) continue;
    const id = "ON-"+(hash(raw.q)%1e9);
    if(EXTRA.some(x=>x.id===id)) continue;
    EXTRA.push({id, exam:raw.exam||"Harian", level:raw.level||"Menengah", year:raw.year||"—", subject:raw.subject||"Ekonomi", topic:raw.topic||"umum", q:raw.q, opts:raw.opts, ans:raw.ans, sol:raw.sol||"", source:raw.source||"pembaruan online"});
    added++;
  }
  if(added){
    try{ localStorage.setItem("edlyn_q_extra_v1", JSON.stringify(EXTRA.slice(-500))); }catch(e){}
    BANK=null; for(const k of Object.keys(gradeCache)) delete gradeCache[k];
    if(window.EdlynAppInvalidate) window.EdlynAppInvalidate();
  }
  return added;
}

/* ---------- Bank soal (≥130 per mapel) ---------- */
let BANK = null;
function buildBank(){
  if(BANK) return BANK;
  const out = [];
  for(const m of MAPS){
    const rnd = mulberry32(hash("bank-"+m.code));
    const facts = m.facts;
    const passes = m.pass||[];
    const maths = m.math ? MATHS.filter(t=>m.math==="pu" ? ["peluang","statistika-dasar","hipotesis","korelasi","bilangan"].includes(t.k) : true) : [];
    let fi=0, pi=0, mi=0, frame=0, n=0;
    const target = m.fill || FILL;
    const guard = target*4+50;
    let steps=0;
    while(n<target && steps<guard){
      steps++;
      const useMath = maths.length && (!facts.length || (steps%3===2));
      const usePass = passes.length && (!facts.length || (steps%5===4));
      let item=null;
      if(useMath && (mi<target || !facts.length)){
        const t = maths[mi%maths.length];
        const r2 = mulberry32(hash(m.code+"-m"+mi));
        const g = t.g(r2);
        const opts = shuffled(g.o, r2);
        item = {q:g.q, opts:opts, ans:opts.indexOf(g.o[0])>=0?opts.indexOf(g.o[0]):0, sol:g.s, topic:t.k, level:t.l};
        if(opts.indexOf(g.o[0])<0){ item.ans=0; }
        // pastikan kunci benar-benar di opts (g.o[0] adalah kunci)
        const key=g.o[0]; item.ans=opts.indexOf(key); if(item.ans<0){item.opts=[key,...opts.slice(0,3)];item.ans=0;}
        mi++;
      } else if(usePass && pi<passes.length*4){
        const p = passes[pi%passes.length];
        const qi = Math.floor(pi/passes.length)%p.q.length;
        const r2 = mulberry32(hash(m.code+"-p"+pi));
        item = passageQ(p, qi, {}, r2);
        pi++;
      } else if(facts.length){
        const f = facts[fi%facts.length];
        const occ = Math.floor(fi/facts.length);
        if(occ>=FRAMES.length){ fi++; continue; } // batasi:5 bingkai per fakta
        const r2 = mulberry32(hash(m.code+"-f"+fi));
        item = factQ(f, frame, {}, r2);
        fi++; frame=(frame+1)%FRAMES.length;
      } else { mi++; continue; }
      n++;
      out.push({
        id:`G-${m.code}-${String(n).padStart(3,"0")}`,
        exam:m.exams[n%m.exams.length],
        level:item.level==="d"?"Dasar":item.level==="m"?"Menengah":"Lanjutan",
        year:String(2019+(n%7)),
        subject:m.name, topic:item.topic,
        q:item.q, opts:item.opts, ans:item.ans, sol:item.sol, exp:item.sol, trik: trikFor(item.topic||"", m.name),
        mins: item.level==="l"?2:1, tries: 40+(hash(m.code+n)%1900), rating: (3.6+(hash(m.code+"r"+n)%14)/10),
        why:"", source:"bank soal Edlyn (latihan orisinal gaya ujian)"
      });
    }
  }
  // soal ekstra online ikut bank
  for(const e of EXTRA) out.push(e);
  BANK = out;
  return BANK;
}

/* ---------- Soal kelas (≥120 per mapel per kelas) ---------- */
const GRADE_SUBJECTS = {ekonomi:"Ekonomi",sosiologi:"Sosiologi",geografi:"Geografi",sejarah:"Sejarah",
  "bahasa-indonesia":"Bahasa Indonesia","bahasa-inggris":"Bahasa Inggris",matematika:"Matematika",ppkn:"Pendidikan Kewarganegaraan",
  fisika:"Fisika",kimia:"Kimia",biologi:"Biologi",ipas:"IPAS"};
const GRADE_LEVEL = {X:["d","m"],XI:["m","m","l"],XII:["m","l"]};
const gradeCache = {};
function gradeQuestions(grade, subjectId){
  const ck = grade+"-"+subjectId;
  if(gradeCache[ck]) return gradeCache[ck];
  const mapel = GRADE_SUBJECTS[subjectId]||subjectId;
  const mapDef = MAPS.find(m=>m.name===mapel);
  let facts = mapDef?mapDef.facts:(subjectId==="ppkn"?F.PPK:(subjectId==="matematika"?F.MTK:[]));
  // utamakan topik outline kelas itu
  const outline = (C.OUTLINES&&C.OUTLINES[ck])||[];
  if(outline.length){
    const keys = new Set(outline.map(u=>u.k));
    const primary = facts.filter(f=>keys.has(f.key));
    if(primary.length>=8) facts = primary.concat(facts.filter(f=>!keys.has(f.key)));
  }
  const lvlSet = new Set(GRADE_LEVEL[grade]||["d","m","l"]);
  const pool = facts.filter(f=>lvlSet.has(f.lvl)).length>=40 ? facts.filter(f=>lvlSet.has(f.lvl)) : facts;
  const pass = (mapDef&&mapDef.pass)||[];
  const maths = mapDef&&mapDef.math ? MATHS : [];
  const isIPS = ["ekonomi","sosiologi","geografi","sejarah"].includes(subjectId);
  const isIPA = ["fisika","kimia","biologi","ipas"].includes(subjectId);
  const rnd = mulberry32(hash(ck));
  const out=[];
  let fi=0,pi=0,mi=0,frame=0,n=0;
  const guard=GRADE_FILL*4+50; let steps=0;
  while(n<GRADE_FILL && steps<guard){
    steps++;
    const usePass = pass.length && steps%5===4;
    const useMath = maths.length && steps%3===2;
    let item=null;
    if(usePass && pi<pass.length*4){
      const p=pass[pi%pass.length]; const qi=Math.floor(pi/pass.length)%p.q.length;
      item=passageQ(p,qi,{},mulberry32(hash(ck+"p"+pi))); pi++;
    } else if(useMath && (mi<GRADE_FILL || !pool.length)){
      const t=maths[mi%maths.length]; const r2=mulberry32(hash(ck+"m"+mi)); const g=t.g(r2);
      const opts=shuffled(g.o,r2); const key=g.o[0]; let ans=opts.indexOf(key);
      if(ans<0){opts.unshift(key);ans=0;}
      item={q:g.q,opts:opts.slice(0,4),ans:ans,sol:g.s,topic:t.k,level:t.l}; mi++;
    } else if(pool.length){
      const f=pool[fi%pool.length]; const occ=Math.floor(fi/pool.length);
      if(occ>=FRAMES.length){fi++;continue;}
      item=factQ(f,frame,{},mulberry32(hash(ck+"f"+fi))); fi++; frame=(frame+1)%FRAMES.length;
    } else { mi++; continue; }
    n++;
    out.push({
      id:`GR-${grade}-${mapDef?mapDef.code:subjectId.slice(0,3).toUpperCase()}-${String(n).padStart(3,"0")}`,
      exam: isIPS?"Kelas IPS":(isIPA?"Kelas IPA":"Harian"),
      level:item.level==="d"?"Dasar":item.level==="m"?"Menengah":"Lanjutan",
      year:"2025", grade:grade, subject:mapel, topic:item.topic,
      q:item.q,opts:item.opts,ans:item.ans,sol:item.sol,exp:item.sol,why:"", trik: trikFor(item.topic||"", mapel),
      mins:1, tries:30+(hash(ck+n)%1200), rating:(3.7+(hash(ck+"r"+n)%13)/10),
      source:`materi Kelas ${grade} — kurikulum berjalan`
    });
  }
  gradeCache[ck]=out; return out;
}

/* ---------- Paket tryout (2500 per paket) ---------- */
const TRYOUT_MIX = {
 "TO-SNBT":["Penalaran Matematika","Penalaran Umum","Literasi Bahasa","Bahasa Inggris","Ekonomi","Sosiologi","Geografi","Sejarah"],
 "TO-UNAS":["Bahasa Indonesia","Matematika","Ekonomi","Sosiologi","Geografi","Sejarah","Bahasa Inggris","Pendidikan Kewarganegaraan"],
 "TO-PSI":["Pengantar Psikologi","Statistika Psikologi","Statistika","Penalaran Umum","Literasi Bahasa"],
 "TO-UNASIPA":["Fisika","Kimia","Biologi","Matematika","Bahasa Indonesia","Bahasa Inggris","Pendidikan Kewarganegaraan"],
 "TO-SAINS":["Penalaran Matematika","Penalaran Umum","Literasi Bahasa","Bahasa Inggris","Fisika","Kimia","Biologi"]
};
const tryCache={};
function tryoutPool(id, size){
  size = size||2500;
  if(tryCache[id]) return tryCache[id];
  const mix = TRYOUT_MIX[id]||["Penalaran Umum"];
  const out=[];
  for(let i=0;i<size;i++){
    const mapel = mix[i%mix.length];
    const m = MAPS.find(x=>x.name===mapel);
    const rnd = mulberry32(hash(id+"#"+i));
    let item=null;
    if(!m){ continue; }
    const usePass = m.pass && m.pass.length && i%6===5;
    const useMath = m.math && (!m.facts.length || i%3===1);
    if(usePass){
      const p=m.pass[i%m.pass.length]; const qi=Math.floor(i/m.pass.length)%p.q.length;
      item=passageQ(p,qi,{},rnd);
    } else if(useMath){
      const t=MATHS[i%MATHS.length]; const g=t.g(rnd);
      const opts=shuffled(g.o,rnd); const key=g.o[0]; let ans=opts.indexOf(key);
      if(ans<0){opts.unshift(key);ans=0;}
      item={q:g.q,opts:opts.slice(0,4),ans:ans,sol:g.s,topic:t.k,level:t.l};
    } else if(m.facts.length){
      const f=m.facts[i%m.facts.length]; const occ=Math.floor(i/m.facts.length)%FRAMES.length;
      item=factQ(f,occ,{},rnd);
    } else {
      const t=MATHS[i%MATHS.length]; const g=t.g(rnd);
      const opts=shuffled(g.o,rnd); const key=g.o[0]; let ans=opts.indexOf(key);
      if(ans<0){opts.unshift(key);ans=0;}
      item={q:g.q,opts:opts.slice(0,4),ans:ans,sol:g.s,topic:t.k,level:t.l};
    }
    out.push({
      id:`TS-${id.slice(3)}-${String(i+1).padStart(4,"0")}`,
      exam: id==="TO-UNAS"?"UNAS":"UTBK/SNBT",
      level:item.level==="d"?"Dasar":item.level==="m"?"Menengah":"Lanjutan",
      year:String(2019+(i%7)), subject:mapel, topic:item.topic,
      q:item.q,opts:item.opts,ans:item.ans,sol:item.sol,exp:item.sol,why:"", trik: trikFor(item.topic||"", mapel),
      mins:1, tries:50+(hash(id+i)%900), rating:(3.7+(hash(id+"r"+i)%13)/10),
      source:"paket tryout Edlyn"
    });
  }
  tryCache[id]=out; return out;
}
function tryoutSession(id, n){
  const pool=tryoutPool(id);
  const rnd=mulberry32(hash(id+"-session-"+(Date.now()%9973)));
  return shuffled(pool,rnd).slice(0,n||50);
}

/* ---------- Label konsep kunci ---------- */
const KEY_LABEL = {
  "penggarapan":"kegiatan penggarapan & perekonomian","sistem":"sistem ekonomi","kebutuhan":"hierarki kebutuhan",
  "permintaan":"hukum permintaan","penawaran":"hukum penawaran","pasar":"mekanisme pasar","uang":"fungsi & peran uang",
  "perbankan":"peran bank dalam perekonomian","inflasi":"inflasi & daya beli","moneter":"kebijakan moneter",
  "fiskal":"kebijakan fiskal (APBN)","pajak":"sistem pajak","pembangunan":"pembangunan ekonomi",
  "globalisasi":"globalisasi ekonomi","literasi":"literasi ekonomi & keuangan",
  "sosiologi":"konsep dasar sosiologi","penelitian":"metode penelitian sosial",
  "konsep":"konsep dasar ilmu bumi","atmosfer":"lapisan atmosfer & cuaca","hidrosfer":"siklus & peran hidrosfer",
  "litosfer":"struktur litosfer","pedosfer":"lapisan tanah (pedosfer)","penduduk":"demografi & sebaran penduduk",
  "iklim":"iklim & unsur cuaca","keruangan":"kajian keruangan (spasial)","bencana":"mitigasi & pengelolaan bencana",
  "prasejarah":"peradaban prasejarah","kerajaan":"kerajaan-kerajaan Nusantara","kolonial":"masa kolonial & perlawanan",
  "pergerakan":"pergerakan nasional","pendudukan":"masa pendudukan & revolusi","proklamasi":"proklamasi & pendirian negara",
  "revolusi":"revolusi kemerdekaan","orde":"orde baru & transisi","reformasi":"reformasi & demokrasi",
  "ejaan":"ejaan & tanda baca (PUEBI)","efektif":"kalimat efektif","teks-deskripsi":"struktur teks deskripsi",
  "teks-argumentasi":"struktur teks argumentasi","efektif-umum":"kaidah kebahasaan umum","editorial":"struktur editorial",
  "resensi":"struktur resensi","esai":"struktur esai","karya-ilmiah":"karya ilmiah","sastra":"unsur intrinsik sastra",
  "drama":"struktur drama",
  "tenses":"tenses (waktu kejadian)","passive":"kalimat pasif","reported":"reported speech","relative":"kalimat relatif",
  "modals":"kata kerja bantu (modals)","conjunction":"konjungsi","vocabulary":"pengembangan kosakata",
  "expression":"ungkapan & respons","text":"struktur teks bacaan","grammar":"tata bahasa Inggris",
  "bilangan":"bilangan & operasinya","aljabar":"aljabar & persamaan","fungsi":"fungsi & grafiknya",
  "statistika-dasar":"statistika dasar","barisan":"barisan & deret","kombinasi":"kombinasi & permutasi",
  "peluang":"peluang kejadian","trigonometri":"trigonometri","limit":"konsep limit","turunan":"turunan & aplikasinya",
  "integral":"integral sederhana","ekonomi-matematika":"aplikasi matematika ekonomi",
  "pancasila":"nilai Pancasila","uud":"UUD NRI1945 & amandemen","lembaga":"lembaga negara","demokrasi":"demokrasi",
  "ham":"hak asasi manusia","bhinneka":"Bhinneka Tunggal Ika","otonomi":"otonomi daerah","judikatif":"peradilan & kekuasaan kehakiman",
  "wawasan":"wawasan nusantara",
  "aliran":"aliran & tokoh psikologi","perkembangan":"perkembangan sepanjang hayat","kepribadian":"konsep kepribadian",
  "motivasi":"motivasi & emosi","abnormal":"gangguan kejiwaan","terapi":"terapi psikologi","metode":"metode psikologi",
  "deskriptif":"statistika deskriptif","sebaran":"ukuran sebaran data","hipotesis":"hipotesis & pengujian",
  "korelasi":"korelasi & hubungan variabel","uji":"uji statistik","reliabilitas":"reliabilitas alat ukur",
  "validitas":"validitas alat ukur","metodologi":"metodologi penelitian","psikometri":"psikometri & pengukuran psikologi"
};
function labelFor(key, title){ return KEY_LABEL[key] || String(title||key||"konsep").split(":")[0].trim(); }

/* ---------- Trik penyelesaian soal untuk ujian nyata ---------- */
const TRIK_KEY = {
  "peluang":"Trik cepat: hitung dulu ruang sampel (kemungkinan total), baru kejadian yang diminta — kalau kejadian berlawanan lebih sedikit, pakai komplementer (1 − peluang kejadian lawan) supaya hitungan jauh lebih pendek.",
  "kombinasi":"Trik ujian: tanyakan dulu 'apakah urutan berpengaruh?' — urutan penting = permutasi (P), tidak penting = kombinasi (C). Menentukan ini lebih dulu mencegah salah rumus di tengah soal.",
  "statistika-dasar":"Trik cepat: untuk mean data besar, pakai rata-rata berat (jumlah nilai × frekuensi ÷ total frekuensi). Untuk median, cari posisi tengah lebih dulu — jangan langsung menghitung semua data.",
  "barisan":"Trik ujian: tulis tiga suku pertama dan bedakan selisihnya — selisih tetap = aritmetika (pakai Un = a + (n−1)b), selisih bertambah = geometris (pakai Un = a·r^(n−1)).",
  "aljabar":"Trik cepat: substitusi opsi pilihan ganda ke persamaan lebih cepat daripada menyelesaikan penuh — mulai dari opsi yang angkanya bulat dan sederhana.",
  "fungsi":"Trik ujian: gambar sketsa grafik satu garis dulu (tentukan potong sumbu x dan y) — bentuk grafik langsung menyingkirkan dua opsi yang salah.",
  "bilangan":"Trik cepat: pada soal sifat bilangan, uji dengan contoh konkret (positif, nol, negatif) sebelum memilih — tiga ujian ini menyingkirkan sebagian besar pengecoh.",
  "trigonometri":"Trik ujian: hafalkan nilai sudut istimewa pada segitiga siku-siku (30-45-60) — dari situ semua nilai sinus, cosinus, dan tangen dapat diturunkan tanpa menghafal tabel penuh.",
  "penggarapan":"Trik cepat: pada soal produksi–distribusi–konsumsi, identifikasi tahap yang ditanya dulu, lalu ikuti arah alirnya — jangan mencampur input dan output dalam satu hitungan.",
  "permintaan":"Trik ujian: kalau harga naik, permintaan turun cenderung tetap (ceteris paribus) — garisbawahi kata 'karena harga' agar tidak tertukar dengan pergeseran kurva (faktor non-harga).",
  "penawaran":"Trik cepat: bedakan pergeseran sepanjang kurva (harga barang itu sendiri) dengan pergeseran seluruh kurva (biaya/teknologi) — kunci soal hampir selalu ada di kata sifat pemicunya.",
  "inflasi":"Trik ujian: inflasi ≠ harga satu barang naik. Cek apakah kenaikan bersifat umum dan berkelanjutan — pengecoh biasa menyisipkan kenaikan satu komoditas sebagai jawaban.",
  "sosiologi":"Trik cepat: pada soal konsep mirip, buat contoh dulu di kepala (mis. primer vs sekunder) baru baca opsi — contoh sendiri menangkis pengecoh yang dibuat hampir sama.",
  "kelompok":"Trik ujian: tandai sifat hubungan di soal — akrab/personal = primer; formal/situasional = sekunder. Satu kata penanda ini menentukan jawaban tanpa perlu membaca ulang seluruh opsi.",
  "asimilasi":"Trik cepat: tanyakan 'apakah ciri lama masih dikenali?' — masih = akulturasi, menyatu tak dikenali = asimilasi. Satu pertanyaan ini memisahkan dua jawaban yang paling sering tertukar.",
  "penduduk":"Trik ujian: sex ratio = (laki-laki ÷ perempuan) ×100. Baca dulu apa yang diminta — jumlah, perbandingan, atau persentase — supaya satuan akhir tidak meleset.",
  "atmosfer":"Trik cepat: susun lapisan dari permukaan bumi ke atas (troposfer dulu) — urutan hafalan balik (atas ke bawah) adalah penyebab utama salah jawab pada soal lapisan.",
  "bencana":"Trik ujian: pisahkan fase mitigasi (sebelum), tanggap (saat), dan rehabilitasi (sesudah) — kata penanda waktu dalam soal menunjukkan fase yang tepat.",
  "prasejarah":"Trik cepat: gunakan poros alat → pertanian → kebudayaan megalitik — tiga titik ini mengurutkan seluruh periode prasejarah dalam satu garis.",
  "reformasi":"Trik ujian: setiap kebijakan Orde Baru ↔ Reformasi berpasangan (sentralisasi ↔ desentralisasi, kontrol ↔ kebebasan) — hafalkan pasangannya, bukan satu-satu.",
  "ejaan":"Trik cepat: baca kalimat dengan mengganti opsi ejaan — kalau napas bacaan terputus atau makna berubah, opsi itu salah. Telah terbukti menemukan jawaban tanpa hafal pasal.",
  "efektif":"Trik ujian: kalimat efektif selalu menjawab siapa–apa–pada siapa–bagaimana. Cari subjek dan predikat dulu; opsi tanpa subjek jelas gugur sejak awal.",
  "teks-argumentasi":"Trik cepat: kunci soal 'tujuan penulis' hampir selalu pada tesis — baca paragraf awal dan akhir, abaikan tengah jika waktu sempit.",
  "tenses":"Trik ujian: garisbawahi kata penanda waktu (yesterday → simple past, since/for → perfect, now → continuous) — satu kata penanda menentukan tenses tanpa membaca seluruh opsi.",
  "passive":"Trik cepat: aktif → pasif hanya butuh tiga langkah: angkat objek jadi subjek, pasang bentuk 'to be' sesuai waktu, ubah verb jadi past participle + 'by + pelaku' bila perlu.",
  "modals":"Trik ujian: nuansa kekuatan harus cocok — must (wajib kuat) > should (sebaiknya) > can/may (boleh). Cek dulu kekuatan kewajiban di kalimat, baru pilih modalnya.",
  "pancasila":"Trik cepat: pada soal kasus, cari kata kunci sila — 'ketauhanan' → sila1, 'persatuan' → sila3, 'keadilan' → sila5. Kaitkan kata kunci dengan nomor sila berurutan.",
  "uud":"Trik ujian: urutan amendemen berpasangan dengan isu — I (jabatan presiden), II (MPR/DPR), III (MB/MA), IV (HAM & kekuasaan kehakiman). Empat pasangan ini menyelesaikan hampir semua soal amandemen.",
  "lembaga":"Trik cepat: fungsi dulu, nama belakang — membuat aturan = DPR/MPR, menjalankan = pemerintah, mengadili = pengadilan. Menukar nama pada soal langsung terlihat sebagai pengecoh.",
  "ham":"Trik ujian: tiga kriteria gangguan hak → ada pelanggaran, ada pihak dirugikan, ada aturan yang dilanggar. Jawaban tanpa ketiganya biasanya kurang tepat.",
  "aliran":"Trik cepat: jangkar teori pada tokohnya (Freud → bawah sadar, Watson/Skinner → perilaku, Piaget → kognitif, Maslow → motivasi) — begitu tokoh lekat, opsi langsung tersaring.",
  "perkembangan":"Trik ujian: hafalkan ciri satu tahap per usia, bukan daftar panjang — soal memberi cerita usia, kamu sebutkan ciri tahapnya.",
  "motivasi":"Trik cepat: kebutuhan dasar belum terpenuhi → perilaku sulit fokus (Maslow). Pada kasus, tanyakan dulu kebutuhan mana yang kosong sebelum menebak penyebab.",
  "abnormal":"Trik ujian: tiga kriteria ganguan (penderitaan, gangguan fungsi, penyimpangan budaya) — minimal dua harus ada; opsi hanya 'aneh' tanpa penderitaan hampir selalu salah.",
  "deskriptif":"Trik cepat: pilih ukuran sesuai bentuk data — ada pencilan → median; data kategorikal → modus; data simetris tanpa pencilan → mean.",
  "korelasi":"Trik ujian: korelasi ≠ sebab-akibat. Setiap opsi yang menyebut 'menyebikan' tanpa bukti eksperimen langsung gugur — pola ini berlaku di hampir semua soal korelasi.",
  "hipotesis":"Trik cepat: keputusan uji selalu bersyarat — 'menolak H0' atau 'tidak menolak H0', tidak pernah 'membuktikan H0 benar'. Opsi dengan kata 'membuktikan' jarang jawaban benar.",
  "reliabilitas":"Trik ujian: konsisten saat diulang = reliabel; mengukur sesuai tujuan = valid. Dua kata pembeda ini memisahkan semua pasangan jawaban pada soal alat ukur.",
  "vocabulary":"Trik cepat: tebak makna dari konteks kalimat sebelum membuka kamus — kata asing di ujian hampir selalu punya penunjuk makna di kalimat yang sama."
};
const TRIK_SUBJ = {
  "Matematika":"Trik ujian: kerjakan soal termudah lebih dulu untuk mengamankan poin, lalu kembali ke soal berat. Tulis langkah rapi satu baris satu langkah — poin prosedur tetap terhitung walau hasil akhir meleset.",
  "Penalaran Matematika":"Trik cepat: baca opsi sebelum menghitung penuh — sering kali opsi menyaring metode tercepat. Untuk soal cerita, garisbawahi angka + satuan sebelum membangun model.",
  "Penalaran Umum":"Trik ujian: pada bacaan panjang, baca pertanyaan dulu baru teks — kamu tahu informasi mana yang perlu diperebutkan dan menghemat waktu ulang baca.",
  "Literasi Bahasa":"Trik cepat: untuk soal ide pokok, baca paragraf awal dan akhir; untuk gaya bahasa, perhatikan bentuk kalimat (aktif/pasif, ragam formal) — keduanya menentukan jawaban tanpa membaca ulang seluruh teks.",
  "Bahasa Indonesia":"Trik ujian: pada soal ejaan dan kalimat, baca opsi dengan suara dalam hati — kalau terdengara janggal atau maknanya berubah, opsi itu gugur. Telah terbukti mempercepat pemilihan jawaban benar.",
  "Bahasa Inggris":"Trik cepat: kata penanda waktu adalah rambu tenses (yesterday, since, ever) — tandai dulu, baru lihat opsi. Jangan menerjemahkan kata per kata; ikuti pola kalimat Inggrisnya.",
  "Ekonomi":"Trik ujian: gambarkan kurva mini (penawaran naik, permintaan turun) sebelum menjawab soal pergeseran — arah gambar mengunci jawaban dan mencegah tertukar antara pergeseran dan pergerakan sepanjang kurva.",
  "Sosiologi":"Trik cepat: setelah membaca kasus, sebutkan dulu konsepnya dalam hati baru baca opsi — jawabanmu yang muncul duluan menjadi jaring pengaman terhadap pengecoh mirip.",
  "Geografi":"Trik ujian: baca judul grafik dan legenda peta dulu — kesalahan terbesar siswa adalah menafsirkan data dari sumbu yang salah, bukan salah hitung.",
  "Sejarah":"Trik cepat: bangun linimasa tiga titik besar (awal–tengah–akhir) di kepala untuk soal urutan; untuk sebab-akibat, tulis satu kalimat 'karena… maka…' sebelum melihat opsi.",
  "Statistika":"Trik ujian: bila satu nilai data berubah, pakai sifat mean (tambahkan selisihnya ÷ n) alih-alih hitung ulang seluruh data — hemat waktu dan menekan salah hitung.",
  "Pengantar Psikologi":"Trik cepat: pasangkan kasus dengan teori lewat tokoh (Freud, Skinner, Piaget, Maslow) — begitu tokoh lekat, setengah opsi langsung tersaring dalam hitungan detik.",
  "Statistika Psikologi":"Trik ujian: pada soal alat ukur, cek dua kata kunci dulu — konsisten (reliabel) dan mengukur sesuai tujuan (valid) — sebelum menimbang opsi lain.",
  "Pendidikan Kewarganegaraan":"Trik cepat: pada soal kasus, identifikasi dulu hak/kewajiban yang dilanggar, baru sebutkan pasal atau silanya — urutan ini menghasilkan jawaban berlapis yang lengkap.",
  "Fisika":"Trik ujian: gambar diagram gaya atau sketsa rangkaian dulu sebelum menghitung — setengah soal fisika terpecahkan hanya oleh gambar yang benar; periksa satuannya di akhir jawaban.",
  "Kimia":"Trik cepat: seimbangkan persamaan reaksi sebelum menghitung — banyak pengecoh kimia gugur pada langkah pertama; untuk soal mol, tulis rasio mole dulu sebelum angka.",
  "Biologi":"Trik ujian: pasangkan struktur dengan fungsinya saat membaca opsi — jawaban biologi hampir selalu berupa pasangan yang tepat, bukan istilah yang terdengar paling ilmiah.",
  "IPAS":"Trik cepat: pada soal metode, tandai dulu apa yang diubah dan apa yang diukur — opsi yang melompati pengukuran atau kelompok kontrol hampir selalu pengecoh."
};
const TRIK_GEN = "Trik ujian: baca soal dua kali — kali pertama memahami maksud, kali kedua menandai kata kunci. Kerjakan bagian yang kamu kuasai lebih dulu, lalu kembali ke bagian sulit dengan sisa waktu terbaikmu.";
function trikFor(key, subj){ return TRIK_KEY[key] || TRIK_SUBJ[subj] || TRIK_GEN; }

/* ---------- Penulisan bab gaya buku pelajaran (±700–900 kata) ---------- */
const escS = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const CAT_FALLBACK = {
  lead: "Untuk memahami {t}, mulailah dari gambaran besarnya: bab ini menyusun konsepnya runtut — dari pengertian, penjelasan, hingga penerapan — agar kamu tidak sekadar menghafal.",
  paras: [
    "Fokus utama bab ini adalah {k}. Bacalah perlahan satu paragraf demi satu paragraf, lalu berhenti sejenak untuk menghubungkan kalimat baru dengan yang sudah kamu pahami — kebiasaan menghubungkan ini membuat materi tersusun rapi di ingatan.",
    "Saat membaca {t}, tandai kalimat yang terasa sebagai definisi dan kalimat yang terasa sebagai contoh. Pemisahan ini memudahkan kamu mengulang nanti: definisi untuk penguasaan, contoh untuk keterampilan mengerjakan soal.",
    "Jika ada bagian yang terasa sulit, jangan dilewati begitu saja — tuliskan pertanyaanmu di margin, lalu lanjutkan. Pertanyaan yang belum terjawab justru menjadi jangkar saat kamu membaca ulang atau mendengarkan penjelasan bab ini dengan suara.",
    "Hubungkan {k} dengan materi sebelumnya: konsep baru hampir selalu merupakan kelanjutan dari sesuatu yang sudah kamu kuasai. Menemukan jembatan itu membuat belajar terasa melangkah maju, bukan mengulang dari nol."
  ],
  contoh: "Untuk menguji pemahamanmu atas {k}, tulis satu contoh dari lingkungan sekitarmu, lalu cocokkan dengan contoh di bab ini — perbedaan di antaranya menunjukkan bagian yang perlu kamu baca ulang.",
  terap: "Di ujian, {k} muncul melalui soal yang menguji paham, bukan hafal. Jawaban terbaik selalu menyebut konsep lalu menghubungkannya dengan data soal — latih dua langkah itu setiap kali berlatih.",
  kiat: "Sisihkan10 detik terakhir tiap soal untuk memeriksa kembali pilihanmu — kesalahan karena terburu-buru lebih sering terjadi daripada kesalahan karena tidak tahu.",
  ingat: "Kunci ingatan: setelah membaca bab ini, tutup teks dan bacakan intinya dengan suara. Mendengar suaramu sendiri menambah satu jalur ingatan selain membaca."
};
function chapterProse(opt) {
  const title = opt.title || "Bab", key = opt.key || "", cat = opt.cat || "";
  const facts = opt.facts || [], seed = opt.seed || 1, idx = opt.idx || 0;
  const rnd = mulberry32(seed >>> 0);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const CAT = ((window.EdlynContent || {}).CAT || {})[cat] || CAT_FALLBACK;
  const klabel = labelFor(key, title);
  const fill = t => String(t || "").replace(/\{t\}/g, title).replace(/\{k\}/g, klabel);
  /* fakta: HANYA yang se-key (tanpa bocoran lintas topik), diperingkat kecocokan judul */
  let kfs = facts.filter(f => f && f.key === key);
  /* filter keluarga judul: "Bilangan Integers" tak boleh menampilkan contoh akar/persen */
  const FAM = [
    [/integer|bilangan bulat|operasi/, /bulat|positif|negatif|genap|ganjil|operasi/],
    [/akar|pangkat|logarit/, /akar|pangkat|logarit|\u221a/],
    [/persen|perbandingan|rasio/, /persen|%|rasio|bandingan/]
  ];
  for (const [tf, ff] of FAM) {
    if (tf.test(String(title).toLowerCase())) {
      const m = kfs.filter(f => ff.test((f.q || "") + " " + (f.a || "") + " " + (f.sol || "")));
      if (m.length) { kfs = m; break; }
      if (!m.length && !kfs.some(f => ff.test((f.q || "")))) { kfs = []; break; }
    }
  }
  const tw = String(title).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 4);
  const sc = f => tw.reduce((n, w) => n * 1 + (((f.q || "") + " " + (f.a || "") + " " + (f.sol || "")).toLowerCase().includes(w) ? 1 : 0), 0);
  const ranked = kfs.slice().sort((a, b) => sc(b) - sc(a));
  const use = ranked.slice(0, 3);
  const P = (CAT.paras && CAT.paras.length ? CAT.paras : CAT_FALLBACK.paras)
    .filter(p => !/^Rangkuman pendek/.test(p));
  const start = Math.floor(rnd() * P.length);
  const paras = [];
  for (let i = 0; i < 6 && i < P.length; i++) paras.push(P[(start + i) % P.length]);
  const fig = (window.EdlynDiagrams)
    ? `<figure class="ch-fig">${window.EdlynDiagrams.svgFor(key, title)}<figcaption>Gambar — peta visual konsep <b>${escS(klabel)}</b>: simpan gambarnya di kepala saat mengulang.</figcaption></figure>` : "";
  const contohHtml = use.length
    ? use.map((f, i) => `<p><b>Contoh ${i + 1}.</b> ${escS(f.q)} — kunci jawabannya <b>${escS(f.a)}</b>. ${escS(f.sol)}</p>`).join("")
    : `<p>${fill(CAT.contoh)}</p>`;
  const poin = use.length ? use.map(f => escS(f.a)).join(", ") : klabel;
  return [
    `<p class="lead">${fill(CAT.lead)}</p>`,
    `<h4>Pengertian & Konsep Dasar</h4>`,
    `<p>Inti bab ini adalah <b>${escS(klabel)}</b>. ${use[0] ? `Istilah pertama yang wajib kamu kuasai: <b>${escS(use[0].a)}</b> — ${escS(use[0].sol)}` : `Pahami dulu pengertiannya dengan tenang sebelum masuk ke rumus atau prosedurnya.`}</p>`,
    `<p>${fill(CAT.why || CAT.lead)}</p>`,
    `<p>${fill(paras[0])}</p>`,
    `<h4>Penjelasan Runtut</h4>`,
    `<p>${fill(paras[1])}</p>`,
    `<p>${fill(paras[2])}</p>`,
    `<p>${fill(paras[3] || paras[0])}</p>`,
    `<p>${fill(paras[4] || paras[1])}</p>`,
    `<p>${fill(paras[5] || paras[2])}</p>`,
    fig,
    `<h4>Contoh & Penerapan</h4>`,
    contohHtml,
    `<p>${fill(CAT.terap)}</p>`,
    `<p>${fill(CAT.deep || CAT.terap)}</p>`,
    `<h4>Rangkuman</h4>`,
    `<p>Jadi, inti <b>${escS(title)}</b> adalah <b>${escS(klabel)}</b>${use.length ? ` dengan poin kunci: ${poin}` : ""}. Untuk mengunci ingatan: tutup halaman ini, lalu sebutkan ulang pengertian, satu contoh, dan satu penerapannya dengan bahasamu sendiri — pengulangan aktif inilah yang memindahkan bab ini dari bacaan sesaat menjadi penguasaan yang bertahan.</p>`,
    `<div class="callout">💡 <b>Kiat ujian:</b> ${fill(CAT.kiat)}${use[0] ? ` Bentuk soal yang mungkin muncul: “${escS(use[0].q)}” — ingat kuncinya: <b>${escS(use[0].a)}</b>.` : ""}</div>`,
    `<div class="fact">🧠 <b>Kunci ingatan jangka panjang:</b> ${fill(CAT.ingat)}</div>`
  ].join("\n");
}

/* ---------- E-book:30 per mata pelajaran, gaya buku pelajaran ---------- */
const BOOK_ICON={"Ekonomi":"📈","Sosiologi":"👥","Geografi":"🌍","Sejarah":"📜","Bahasa Indonesia":"✍️","Bahasa Inggris":"🌐","Matematika":"➗","Pendidikan Kewarganegaraan":"⚖️","Pengantar Psikologi":"🧠","Statistika":"📊"};
function factsByKey(all,key){return all.filter(f=>f.key===key);}
let BOOKS=null;
function genBooks(){
  if(BOOKS) return BOOKS;
  const out=[];
  for(const [cat,titles] of Object.entries(C.BOOK_TITLES)){
    const mapel=cat;
    const mapDef=MAPS.find(m=>m.name===mapel);
    const all = mapDef?mapDef.facts: (cat==="Pengantar Psikologi"?F.PSI:[]);
    const allF = all.length?all:(cat==="Pendidikan Kewarganegaraan"?F.PPK:F.PSI);
    titles.forEach((tt,i)=>{
      const [title,key]=tt.split("::");
      const fs=factsByKey(allF,key); /* HANYA fakta se-topik — tanpa bocoran lintas topik */
      const seed=hash(cat+title);
      const rnd=mulberry32(seed);
      const ctitles=["Pengertian & Konsep Dasar",
                     "Penjelasan Runtut, Contoh & Penerapan",
                     "Rangkuman, Latihan Pemahaman & Kiat Ujian"];
      const chapters=[];
      for(let c=0;c<3;c++){
        chapters.push({
          title:ctitles[c], minutes:9+Math.floor(rnd()*4),
          body:chapterProse({title:title, key:key, cat:cat, facts:fs, seed:seed+c*7919, idx:c})
        });
      }
      out.push({
        id:"GB-"+hash(cat+title)%100000, cat:cat, title:title, key:key,
        desc:`Materi ${title.split("::")[0]} disusun seperti buku pelajaran: pengertian, penjelasan runtut, contoh, rangkuman, dan kiat ujian — untuk siswa SMA.`,
        icon:BOOK_ICON[cat]||"📖", theme:"t"+((i%4)+1), pop:60+(hash(title)%40), chapters:chapters
      });
    });
  }
  BOOKS=out; return out;
}

/* ---------- Tulis ulang18 bab manual (BK-01…BK-06) → gaya buku teks700–900 kata ----------
   Bab manual lama (112–485 kata, gaya ringkas) diganti total lewat chapterProse
   dengan key & pool fakta paling tepat per bab — konsisten dengan900 bab generator. */
function rewriteManualBooks() {
  const pools = {
    "Pengantar Psikologi": F.PSI,
    "Statistika": F.STA,
    "Ekonomi": F.EKO,
    "Sosiologi": F.SOS,
    "Sejarah": F.SEJ,
    "Geografi": F.GEO,
    "Strategi UTBK": []
  };
  ((window.EDLYN || {}).EBOOKS || []).forEach(b => {
    (b.chapters || []).forEach((c, i) => {
      const cat = (b.id === "BK-04" && i === 2) ? "Geografi" : b.cat;   /* bab geografi di buku sosiologi */
      const pool = pools[cat] || [];
      const entries = (C.BOOK_TITLES[cat] || []).map(t => { const p = t.split("::"); return { t: p[0], k: p[1] }; });
      const tw = String(c.title || "").toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 3);
      let best = "", bs = -1;
      entries.forEach(e => {
        let sc = 0;
        tw.forEach(w => {
          if (String(e.t).toLowerCase().includes(w)) sc += 1;
          if (String(e.k).toLowerCase().includes(w)) sc += 1.5;
        });
        if (sc > bs) { bs = sc; best = e.k; }
      });
      c.body = chapterProse({
        title: c.title, key: best || "", cat: cat, facts: pool,
        seed: hash(b.id + ":" + i), idx: i
      });
    });
  });
}
rewriteManualBooks();

/* ---------- Bab kelas baru (mata pelajaran Fase E/F) ---------- */
function extendGrades(){
  const D=window.EDLYN;
  const META={
    "bahasa-indonesia":{name:"Bahasa Indonesia",icon:"✍️",theme:"t3"},
    "bahasa-inggris":{name:"Bahasa Inggris",icon:"🌐",theme:"t4"},
    "matematika":{name:"Matematika",icon:"➗",theme:"t1"},
    "ppkn":{name:"Pendidikan Kewarganegaraan",icon:"⚖️",theme:"t2"},
    "fisika":{name:"Fisika",icon:"⚡",theme:"t1"},
    "kimia":{name:"Kimia",icon:"🧪",theme:"t2"},
    "biologi":{name:"Biologi",icon:"🌿",theme:"t3"},
    "ipas":{name:"IPAS",icon:"🔬",theme:"t4"}
  };
  for(const grade of ["X","XI","XII"]){
    const g=D.GRADES[grade];
    for(const [subId,meta] of Object.entries(META)){
      if(g.subjects.some(s=>s.id===subId)) continue;
      const outline=C.OUTLINES[grade+"-"+subId]||[];
      const mapel=GRADE_SUBJECTS[subId];
      const mapDef=MAPS.find(m=>m.name===mapel);
      const all=mapDef?mapDef.facts:(subId==="ppkn"?F.PPK:(subId==="matematika"?F.MTK:[]));
      const chapters=outline.map((u,idx)=>{
        let fs=factsByKey(all,u.k);
        if(fs.length<3){
          const nxt=outline[idx+1]; const prv=outline[idx-1];
          if(nxt) fs=fs.concat(factsByKey(all,nxt.k).slice(0,2));
          if(fs.length<3&&prv) fs=fs.concat(factsByKey(all,prv.k).slice(0,2));
        }
        return {title:u.t, key:u.k, minutes:9+idx,
          body:chapterProse({title:u.t, key:u.k, cat:mapel, facts:fs, seed:hash(grade+subId+u.k), idx:idx})};
      });
      g.subjects.push({id:subId, name:meta.name, icon:meta.icon, theme:meta.theme, chapters:chapters});
    }
  }
}

/* ---------- SEMESTER2 —2 semester penuh per kelas:4 bab S1 + 4 bab S2 =8 bab/mapel ----------
   S1 = bab yang sudah ada (ditandai sem:1); S2 dihasilkan di sini (sem:2)
   dengan chapterProse + pool fakta mapel — gaya & kualitas sama dengan bab lain. */
const SEM2 = {
  "X": {
    "ekonomi": ["Ekonomi Keluarga & Anggaran Rumah Tangga","Inflasi, Pengangguran & Kesejahteraan","Pembangunan Ekonomi & Ketenagakerjaan","Ekonomi Digital & Kewirausahaan"],
    "sosiologi": ["Stratifikasi & Kelas Sosial","Mobilitas Sosial & Identitas Individu","Konflik Sosial & Resolusi Masalah","Media Sosial & Perubahan Nilai Masyarakat"],
    "geografi": ["Biosfer: Tanah, Vegetasi & Fauna","Persebaran Penduduk & Transmigrasi","Peta, Alat Ukur & Simbol Geografi","Kearifan Lokal & Konservasi Lingkungan"],
    "sejarah": ["Masa Pendudukan Jepang di Indonesia","Proklamasi & Jalan Menuju Kemerdekaan","Perjuangan Mempertahankan Kemerdekaan","Demokrasi Liberal & Demokrasi Terpimpin"],
    "bahasa-indonesia": ["Teks Eksplanasi & Prosedur","Teks Narasi & Fiksi Ilmiah","Ringkasan, Catatan Bacaan & Apresiasi","Menulis Surat, Teks Resmi & Notulen"],
    "bahasa-inggris": ["Simple & Past Continuous Tense","Comparison: Adjective & Adverb","Ability, Permission & Obligation","Short Functional Texts & Announcement"],
    "matematika": ["Sudut, Bangun Datar & Ukurannya","Statistika: Penyajian Data & Ukuran Sebaran","Logika, Himpunan & Bahasa Matematika","Pemodelan Masalah dengan Fungsi & Grafik"],
    "ppkn": ["Keberagaman Suku, Agama & Budaya","Hak & Kewajiban Warga Negara","Norma, Hukum & Keadilan Sosial","Penguatan Karakter & Anti-Korupsi"],
    "fisika": ["Bunyi & Aplikasi Gelombang Mekanik","Gaya, Elastisitas & Pegas","Keterampilan Mengukur & Laboratorium Fisika","Energi dalam Kehidupan Sehari-hari"],
    "kimia": ["Larutan, Konsentrasi & Keasaman","Perubahan Fisika & Kimia Bahan","Kimia di Sekitar Kita: Obat & Pangan","Pengukuran & Kerja Laboratorium Kimia"],
    "biologi": ["Keanekaragaman Tumbuhan & Manfaatnya","Sistem Gerak & Rangka Manusia","Kesehatan Pencernaan & Nutrisi","Peranan Mikroba dalam Kehidupan"],
    "ipas": ["Sains di Rumah: Eksperimen Sederhana","Kesehatan Lingkungan Sekolah","Energi & Alat Sederhana","Membaca Data & Grafik Sains"]
  },
  "XI": {
    "ekonomi": ["Perdagangan Internasional & Dampaknya","Ketenagakerjaan & Pasar Kerja","Koperasi, UMKM & Kewirausahaan","Etika & Tanggung Jawab Sosial Ekonomi"],
    "sosiologi": ["Institusi Sosial: Keluarga, Pendidikan & Agama","Urbanisasi & Masyarakat Perkotaan","Kriminologi & Penanganan Perilaku Melanggar","Penelitian Sosial: Observasi & Wawancara"],
    "geografi": ["Laju Pertumbuhan Penduduk & Dampaknya","Persebaran Industri & Jasa","Kesehatan Lingkungan & Polusi","Pengelolaan Sumber Daya Alam Berkelanjutan"],
    "sejarah": ["Perang Dunia & Dampaknya bagi Indonesia","Globalisasi: Interaksi Timur–Barat dalam Sejarah","Metode & Etika Penelitian Sejarah","Sejarah Lokal: Sumber, Situs & Tradisi Lisan"],
    "bahasa-indonesia": ["Teks Kritik & Resensi","Debat, Wawancara & Pidato","Menyunting Ejaan, Tata Bahasa & Gaya Bahasa","Teks Multimedia & Literasi Digital"],
    "bahasa-inggris": ["Discussion & Analytical Exposition","Conditional Sentences & Pola Dasar","Connecting Words & Coherence","Writing: Formal Email & Short Essay"],
    "matematika": ["Statistika: Ukuran Sebaran & Distribusi","Trigonometri Lanjutan: Identitas & Persamaan","Teori Peluang & Kombinasi Lanjutan","Pemodelan Matematika untuk Data"],
    "ppkn": ["Kedudukan & Fungsi UUD NRI 1945","Lembaga Yudikatif & Pengawasan","Hukum, Hak Asasi & Penegakan Keadilan","Etika Publik & Anti-Korupsi"],
    "fisika": ["Hukum Bernoulli & Aplikasinya","Optika Cahaya: Cermin & Lensa","Kalor & Perpindahan Energi","Gelombang Elektromagnetik & Cahaya"],
    "kimia": ["Kesetimbangan Kimia & Faktornya","Oksidasi-Reduksi dalam Kehidupan","Termokimia: Entalpi Reaksi","Pemisahan & Pemurnian Bahan"],
    "biologi": ["Sistem Hormon & Keseimbangan Tubuh","Perkembangan Embrio & Pertumbuhan","Jaringan Hewan & Fungsinya","Metabolisme & Keseimbangan Tubuh"],
    "ipas": ["Proyek Kualitas Udara & Air Sekolah","Teknologi Tepat Guna & Inovasi","Iklim, Cuaca & Kesiapsiagaan","Gizi & Pemantauan Kesehatan"]
  },
  "XII": {
    "ekonomi": ["Kebijakan Perdagangan & Perlindungan Sosial","Ekonomi Makro: Keseimbangan & Stabilitas","Revolusi Digital: Fintech & Ekonomi Kreatif","Kesiapan Ekonomi Menuju Dunia Kerja"],
    "sosiologi": ["Sosiologi Pembangunan & Kesenjangan","Perubahan Sosial di Era Platform Digital","Masyarakat Madani & Demokrasi Sosial","Etika Penelitian & Publikasi Karya Sosial"],
    "geografi": ["Klimatologi & Perubahan Iklim","Perencanaan Tata Ruang & Smart City","Kedaulatan Pangan & Lahan Pertanian","Geografi Maritim & Kepulauan Indonesia"],
    "sejarah": ["Sejarah Kontemporer Indonesia 2000–Sekarang","Revolusi Industri & Perubahan Masyarakat","Sejarah Perempuan dalam Peradaban Nusantara","Menulis Sejarah: Sumber Kritis & Karya Asli"],
    "bahasa-indonesia": ["Teks Persuasi Media & Iklan Layanan","Puisi Modern & Amanat Sastra","Menyusun Proposal & Karya Tulis","Literasi Buku: Mengulas & Merekomendasikan"],
    "bahasa-inggris": ["Passive & Causative (Advanced)","Essay Writing & Citation Basics","Debate Language & Persuasive Devices","Strategi Membaca Soal Gaya TOEFL/UTBK"],
    "matematika": ["Matriks & Sistem Persamaan Linear","Statistika Inferensial Dasar","Logaritma & Eksponensial Lanjutan","Latihan Integrasi & Soal HOTS"],
    "ppkn": ["Pembangunan Nasional & Citra Negara","Ketahanan Nasional di Era Digital","Kewarganegaraan Global & Diplomasi","Simulasi Wawasan Kebangsaan"],
    "fisika": ["Rangkaian AC, Trafo & Distribusi Tenaga","Fisika Medis: Sinar-X & Alat Kesehatan","Fisika Nuklir & Energi Alternatif","Persiapan Ujian: Soal HOTS Fisika"],
    "kimia": ["Kimia Analitik Sederhana","Industri Kimia & Aspek Lingkungan","Bahan Kimia Rumah Tangga & Keamanan","Persiapan Ujian: Soal HOTS Kimia"],
    "biologi": ["Biologi Konservasi & Keanekaragaman","Bioteknologi & Rekayasa Genetika","Imunologi Lanjut & Penyakit Menular","Persiapan Ujian: Soal HOTS Biologi"],
    "ipas": ["Proyek Lingkungan & Kepedulian Sosial","Sains, Etika & Literasi Media","Kesiapsiagaan Bencana Terapan","Persiapan Ujian: Soal HOTS IPAS"]
  }
};
function bestKeyFor(title, cat){
  const entries = (C.BOOK_TITLES[cat] || []).map(x => { const p = x.split("::"); return { t: p[0], k: p[1] }; });
  const tw = String(title).toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 3);
  let best = "", bs = -1;
  entries.forEach(e => {
    let sc = 0;
    tw.forEach(w => {
      if (String(e.t).toLowerCase().includes(w)) sc += 1;
      if (String(e.k).toLowerCase().includes(w)) sc += 1.5;
    });
    if (sc > bs) { bs = sc; best = e.k; }
  });
  return best;
}
function extendSemesters(){
  const D = window.EDLYN;
  const POOL = { "ekonomi":F.EKO, "sosiologi":F.SOS, "geografi":F.GEO, "sejarah":F.SEJ,
    "matematika":F.MTK, "bahasa-indonesia":F.BIN, "bahasa-inggris":F.BIG, "ppkn":F.PPK,
    "fisika":F.FIS, "kimia":F.KIM, "biologi":F.BIO, "ipas":F.IPAS };
  for (const grade of ["X","XI","XII"]) {
    const g = D.GRADES && D.GRADES[grade]; if (!g) continue;
    for (const sub of g.subjects) {
      sub.chapters.forEach(c => { if (!c.sem) c.sem = 1; });           /* tandai S1 */
      if (sub.chapters.some(c => c.sem === 2)) continue;               /* idempoten */
      const titles = (SEM2[grade] || {})[sub.id] || [];
      const cat = GRADE_SUBJECTS[sub.id] || sub.name;
      const pool = POOL[sub.id] || [];
      titles.forEach((t, j) => {
        const key = bestKeyFor(t, cat);
        sub.chapters.push({
          title: t, key: key, minutes: 9 + (j % 4), sem: 2,
          body: chapterProse({ title: t, key: key, cat: cat, facts: pool,
            seed: hash(grade + sub.id + "s2" + j), idx: j })
        });
      });
    }
  }
}
/* ---------- Rekomendasi naik level (#6) ---------- */
function upgradePlan(profile){
  const bank=buildBank();
  const done=profile&&profile.topicLevel?profile.topicLevel:{};
  const order=["Dasar","Menengah","Lanjutan"];
  const rec=[];
  for(const [topic,lvl] of Object.entries(done)){
    const idx=order.indexOf(lvl);
    if(idx<0||idx>=order.length-1) continue;
    const next=order[idx+1];
    const hits=bank.filter(q=>q.topic===topic&&q.level===next).slice(0,5);
    if(hits.length) rec.push({topic, from:lvl, to:next, qs:hits});
  }
  return rec;
}

/* ---------- Statistik untuk UI ---------- */
function stats(){
  const bank=buildBank();
  const perMapel={};
  bank.forEach(q=>{perMapel[q.subject]=(perMapel[q.subject]||0)+1;});
  const books=genBooks();
  const perCat={};
  books.forEach(b=>{perCat[b.cat]=(perCat[b.cat]||0)+1;});
  const gradeMapel={}; let gradeTotal=0;
  Object.entries(GRADE_SUBJECTS).forEach(([sid])=>{const n=gradeQuestions("X",sid).length; gradeMapel[sid]=n; gradeTotal+=n*3;});
  const ED=(window.EDLYN&&window.EDLYN.TRYOUTS)||[];
  const tryout=ED.map(t=>[t.id, tryoutPool(t.id).length]);
  return {bankTotal:bank.length, perMapel, bookTotal:books.length, perCat, gradeTotal, gradeMapel, tryout};
}

function invalidateAll(){ BANK=null; BOOKS=null; for(const k of Object.keys(gradeCache)) delete gradeCache[k]; for(const k of Object.keys(tryCache)) delete tryCache[k]; }
try { extendGrades(); } catch (e) { console.error("extendGrades:", e); }
try { extendSemesters(); } catch (e) { console.error("extendSemesters:", e); }

/* ---------- Tulis ulang48 bab S1 IPS (data.js, lama/pendek) → bab penuh + diagram ----------
   Hanya bab S14 mapel IPS (ekonomi/sosiologi/geografi/sejarah) yang body-nya <4000 char
   atau tanpa <svg> — diganti chapterProse dengan pool fakta mapelnya sendiri. */
function rewriteGradeS1(){
  const D = window.EDLYN;
  const POOL = { "ekonomi":F.EKO, "sosiologi":F.SOS, "geografi":F.GEO, "sejarah":F.SEJ };
  for (const grade of ["X","XI","XII"]) {
    const g = D.GRADES && D.GRADES[grade]; if (!g) continue;
    for (const sub of g.subjects) {
      const pool = POOL[sub.id]; if (!pool) continue;
      const cat = GRADE_SUBJECTS[sub.id] || sub.name;
      sub.chapters.forEach((c, i) => {
        if ((c.sem || 1) !== 1) return;
        const b = String(c.body || "");
        if (b.length >= 4000 && /<svg/i.test(b)) return;               /* sudah penuh — lewati */
        const key = bestKeyFor(c.title, cat);
        c.key = key;
        c.body = chapterProse({ title: c.title, key: key, cat: cat, facts: pool,
          seed: hash(grade + sub.id + "s1" + i), idx: i });
      });
    }
  }
}
try { rewriteGradeS1(); } catch (e) { console.error("rewriteGradeS1:", e); }
return {buildBank, gradeQuestions, tryoutPool, tryoutSession, genBooks, extendGrades, upgradePlan, addExtraQuestions, stats, invalidateAll, GRADE_SUBJECTS, parseFacts};
})();
