/* ═══════════════════════════════════════════════════════════════
   EDLYN LICENSE KEY — algoritma kunci bersama (siswa ↔ admin)
   Pola: EDLYN-{BSC|PRO|ENT}-XXXX-XXXX · checksum offline

   🔒 KEAMANAN TINGKAT TINGGI (v1.6):
   1. IKATAN PERANGKAT — aktivasi diikat ke sidik jari perangkat
      (EdlynDevice.fp: SSAID Android / atribut browser). Hapus
      localStorage atau pindah perangkat → wajib aktivasi ulang.
   2. TANDA TANGAN LOKAL — sig = hash(key+fp); memodifikasi data
      lisensi lokal terdeteksi → gerbang terbuka kembali.
   3. OTORITAS SERVER (Supabase licenses + lic_device) — saat daring:
      kunci harus terdaftar (bunuh kunci hasil generate offline),
      status aktif, dan BATAS PERANGKAT (BSC1 · PRO2 · ENT10).
      Mendaftar device → nama, IP, sidik jari, penanda root.
   4. MODE LURING — tanpa internet aktivasi tetap jalan (janji
      offline-first), tapi penolakan eksplisit server KALAU daring
      langsung menutup gerbang dengan alasan.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; //31 simbol, tanpa I/L/O/0/1
  const PFX = { basic: "BSC", pro: "PRO", enterprise: "ENT" };
  const LIMIT = { BSC: 1, PRO: 2, ENT: 10 };    // batas perangkat per kunci

  /* Otoritas server — sama dengan dashboard admin */
  const SB_URL = "https://qqznhuykohbcstbwhdof.supabase.co";
  const SB_KEY = "sb_publishable_0x3H6nc2yI5Rjdcnho6BHA_rIhOPpOq";
  const sbH = { "Content-Type": "application/json", apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
  /* Kunci disimpan server sebagai SHA-256 — klien mengirim hash, bukan kunci mentah */
  const shaHex = async s => {
    try {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
    } catch (e) { return null; }
  };

  function sum4(payload) {
    let h = 5381;
    for (let i = 0; i < payload.length; i++) h = (((h << 5) + h) + payload.charCodeAt(i)) >>> 0;
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += AL[h % AL.length];
      h = (h * 16807 + 12345) % 2147483647;
    }
    return out;
  }
  function rand4() {
    let s = "";
    const a = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint32Array(4)) : null;
    for (let i = 0; i < 4; i++) s += AL[a ? a[i] % AL.length : Math.floor(Math.random() * AL.length)];
    return s;
  }
  function gen(tier) {
    const pfx = PFX[tier] || "BSC";
    const g1 = rand4();
    return "EDLYN-" + pfx + "-" + g1 + "-" + sum4(pfx + "-" + g1 + "-EDLYN");
  }
  function validate(key) {
    const m = /^EDLYN-(BSC|PRO|ENT)-([A-HJ-NP-Za-hj-np-z2-9]{4})-([A-HJ-NP-Za-hj-np-z2-9]{4})$/.exec(String(key || "").trim().toUpperCase());
    if (!m) return { ok: false, alasan: "Format salah — pola: EDLYN-PRO-XXXX-XXXX" };
    if (sum4(m[1] + "-" + m[2] + "-EDLYN") !== m[3]) return { ok: false, alasan: "Kunci tidak valid (checksum gagal)" };
    return { ok: true, tier: m[1] };
  }

  /* ── Tanda tangan ikatan (key + sidik jari perangkat) ── */
  function bindSig(key, fp) {
    const s = "EDLYN-BIND1|" + key + "|" + fp;
    return sum4(s) + sum4(s + "|salt2") + sum4(s + "|salt3");   //12 karakter
  }
  async function deviceFp() {
    try { if (window.EdlynDevice && EdlynDevice.fp) return await EdlynDevice.fp(); } catch (e) {}
    return "no-device-module";
  }

  /* ── Gerbang aktivasi aplikasi siswa ── */
  const LS_KEY = "edlyn_lic_v1";
  function get() { try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(LS_KEY); } catch (e) {} }
  function save(rec) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(rec)); return true; } catch (e) { return false; }
  }
  function toast(msg) {
    let el = document.getElementById("licToast");
    if (!el) {
      el = document.createElement("div"); el.id = "licToast";
      el.style.cssText = "position:fixed;left:50%;top:26px;transform:translateX(-50%);background:#0d1630;color:#fff;font-size:13.5px;font-weight:700;padding:11px 18px;border-radius:12px;z-index:10001;box-shadow:0 12px 30px rgba(0,0,0,.35);max-width:92vw;text-align:center";
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.display = "block";
    clearTimeout(el._t); el._t = setTimeout(() => el.style.display = "none", 3600);
  }

  function showGate(alasan) {
    const gate = document.getElementById("licGate"), err = document.getElementById("licErr");
    if (!gate) return;
    gate.hidden = false;
    if (err && alasan) { err.textContent = "✕ " + alasan; err.hidden = false; }
    const inp = document.getElementById("licInput");
    if (inp && document.activeElement !== inp && gate.offsetParent !== null) { try { inp.focus(); } catch (e) {} }
  }
  function rejectGate(alasan) {
    clear();
    showGate(alasan);
    toast(alasan);
  }

  async function fetchJson(url, opts, ms) {
    const ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    const t = ctl ? setTimeout(() => ctl.abort(), ms || 3500) : null;
    try {
      const r = await fetch(url, Object.assign({ headers: sbH, signal: ctl && ctl.signal }, opts || {}));
      if (!r.ok) return { http: r.status, rows: null };
      return { http: r.status, rows: await r.json() };
    } finally { if (t) clearTimeout(t); }
  }

  /* ──3a. REGISTRASI perangkat (dipanggil setelah aktivasi, latar) ── */
  async function serverRegister(rec) {
    try {
      const tierPfx = (rec.key.split("-")[1] || "BSC");
      const kh = await shaHex(rec.key);
      if (!kh) return;                                /* tanpa crypto → mode luring */
      /* (1) kunci harus terdaftar & aktif di server (lookup via hash) */
      let k = await fetchJson(SB_URL + "/rest/v1/licenses?select=key_hash,status,berlaku&key_hash=eq." + kh);
      if (k.rows && !k.rows.length) {                 /* belum ada? tunggu sinkron admin (race) lalu coba sekali lagi */
        await new Promise(r => setTimeout(r, 1600));
        k = await fetchJson(SB_URL + "/rest/v1/licenses?select=key_hash,status,berlaku&key_hash=eq." + kh);
      }
      if (k.rows) {                                   /* null = jaringan/table tak terjangkau → mode luring */
        if (!k.rows.length) return rejectGate("Kunci belum terdaftar di server. Jika baru dibuat: buka dashboard admin → menu Lisensi (sinkron otomatis), lalu tekan Aktivasi lagi.");
        const st = k.rows[0].status;
        if (st === "cabut") return rejectGate("Kunci ini DICABUT oleh pengembang.");
        if (st === "kedaluwarsa") return rejectGate("Kunci ini KEDALUWARSA — perpanjang via WhatsApp pengembang.");
        /* (2) batas perangkat */
        const DEV_Q = "/rest/v1/lic_device?select=fp,status,last_seen&key_hash=eq." + kh + "&status=eq.ok";
        let d = await fetchJson(SB_URL + DEV_Q);
        if (d.rows) {
          let fps = new Set(d.rows.map(x => x.fp));
          if (!fps.has(rec.fp) && fps.size >= (LIMIT[tierPfx] || 1)) {
            /* AUTO-HEAL: lepas kursi perangkat yang >30 hari tak aktif → inject lisensi tak macet */
            const stale = d.rows.filter(x => x.last_seen && (Date.now() - Date.parse(x.last_seen)) > 30 * 864e5);
            for (const s of stale) {
              try {
                const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 2500);
                await fetch(SB_URL + "/rest/v1/lic_device?key_hash=eq." + kh + "&fp=eq." + encodeURIComponent(s.fp),
                  { method: "DELETE", headers: sbH, signal: ctl.signal });
                clearTimeout(to);
              } catch (e) {}
            }
            if (stale.length) {
              d = await fetchJson(SB_URL + DEV_Q);
              fps = new Set((d.rows || []).map(x => x.fp));
            }
            if (!fps.has(rec.fp) && fps.size >= (LIMIT[tierPfx] || 1)) {
              return rejectGate("Kunci aktif di " + fps.size + " perangkat (batas " + (LIMIT[tierPfx] || 1) + "). Kursi lama otomatis dilepas setelah30 hari — atau minta admin melepas sekarang via WhatsApp.");
            }
          }
          /* (3) daftarkan perangkat ini (nama, IP, sidik jari, penanda root) */
          const inf = (window.EdlynDevice && EdlynDevice.info) ? EdlynDevice.info() : { nama: navigator.userAgent.slice(0, 60), akar: "-" };
          let ip = "-";
          try {
            const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 1600);
            const r = await fetch("https://api.ipify.org?format=json", { signal: ctl.signal }); clearTimeout(t);
            if (r.ok) ip = (await r.json()).ip || "-";
          } catch (e) {}
          await fetchJson(SB_URL + "/rest/v1/lic_device?on_conflict=key_hash,fp", {
            method: "POST",
            headers: Object.assign({}, sbH, { Prefer: "resolution=merge-duplicates,return=minimal" }),
            body: JSON.stringify([{ key_hash: kh, fp: rec.fp, nama: String(inf.nama || "-").slice(0, 90), ip: ip, akar: String(inf.akar || "-"), status: "ok" }])
          }, 4000);
        }
      }
    } catch (e) { /* jaringan gagal → mode luring, jangan blokir */ }
  }

  /* ──3b. RE-CHECK berkala (saat aplikasi dibuka) ── */
  async function serverRecheck(rec) {
    try {
      const kh = await shaHex(rec.key);
      if (!kh) return;
      const k = await fetchJson(SB_URL + "/rest/v1/licenses?select=key_hash,status&key_hash=eq." + kh, null, 3000);
      if (!k.rows) return;                             /* luring → biarkan */
      if (!k.rows.length) return rejectGate("Kunci tidak terdaftar di server.");
      const st = k.rows[0].status;
      if (st === "cabut") return rejectGate("Kunci ini DICABUT oleh pengembang.");
      if (st === "kedaluwarsa") return rejectGate("Kunci ini KEDALUWARSA — perpanjang via WhatsApp pengembang.");
      const d = await fetchJson(SB_URL + "/rest/v1/lic_device?select=fp&key_hash=eq." + kh + "&status=eq.ok", null, 3000);
      if (d.rows && d.rows.length && !d.rows.some(x => x.fp === rec.fp)) {
        /* daftar device ada tapi perangkat ini tidak tercatat → dicabut admin / tergantikan */
        return rejectGate("Perangkat ini tidak lagi terdaftar pada kunci — aktivasi ulang diperlukan.");
      }
      if (d.rows && d.rows.some(x => x.fp === rec.fp)) {
        /* perpanjang umur kursi (fire-and-forget) */
        fetch(SB_URL + "/rest/v1/lic_device?key_hash=eq." + kh + "&fp=eq." + encodeURIComponent(rec.fp), {
          method: "PATCH", headers: Object.assign({}, sbH, { Prefer: "return=minimal" }),
          body: JSON.stringify({ last_seen: new Date().toISOString() })
        }).catch(() => {});
      }
    } catch (e) { /* luring → abaikan */ }
  }

  function mountGate() {
    const gate = document.getElementById("licGate");
    if (!gate) return;
    const inp = document.getElementById("licInput"),
          err = document.getElementById("licErr"),
          btn = document.getElementById("licAct");
    if (!inp || !btn) return;

    const tryAktivasi = async () => {
      const r = validate(inp.value);
      if (!r.ok) { err.textContent = "✕ " + r.alasan; err.hidden = false; inp.focus(); return; }
      const key = inp.value.trim().toUpperCase();
      const fp = await deviceFp();
      const rec = { key, tier: r.tier, aktif: new Date().toISOString(), fp, sig: bindSig(key, fp), v: 1 };
      if (!save(rec)) { err.textContent = "✕ Penyimpanan browser penuh — coba lagi."; err.hidden = false; return; }
      err.hidden = true; gate.hidden = true;
      toast("✓ Lisensi aktif — selamat belajar!");
      document.dispatchEvent(new CustomEvent("edlyn:licensed"));
      serverRegister(rec);                            /* latar: daftar ke server (bisa menolak → gerbang buka lagi) */
    };
    btn.addEventListener("click", tryAktivasi);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") tryAktivasi(); });
    inp.addEventListener("input", () => { err.hidden = true; });

    /* 💬 Tombol WA → permintaan otomatis tercatat di dashboard admin (tanpa menghalangi WA terbuka) */
    const wa = document.querySelector(".lic-wa");
    if (wa && !wa._edlynReq) {
      wa._edlynReq = true;
      wa.addEventListener("click", () => {
        try {
          const inf = (window.EdlynDevice && EdlynDevice.info) ? EdlynDevice.info() : { nama: (navigator.platform || "perangkat") };
          fetch(SB_URL + "/rest/v1/lic_request", {
            method: "POST",
            headers: Object.assign({}, sbH, { Prefer: "return=minimal" }),
            body: JSON.stringify([{
              teks: "Minta lisensi dari aplikasi · " + new Date().toLocaleString("id-ID"),
              perangkat: String(inf.nama || "-").slice(0, 90)
            }])
          }).catch(() => {});
        } catch (e) {}
      });
    }

    /* ── verifikasi penyimpanan saat aplikasi dibuka (sync cepat, latar menyusul) ── */
    const a = get();
    if (!a) { showGate(); inp.focus(); return; }
    if (!a.fp || !a.sig) {                            /* rekaman lama tanpa ikatan → wajib ulang sekali */
      clear();
      showGate("Aktivasi lama tanpa ikatan perangkat — silakan aktivasi ulang sekali.");
      return;
    }
    gate.hidden = true; err.hidden = true;            /* optimistis — bila terbukti bermasalah, dibuka lagi */
    (async () => {
      const fp = await deviceFp();
      const cur = get(); if (!cur) return;
      if (cur.fp !== fp) {
        clear();
        showGate("Lisensi terikat ke PERANGKAT LAIN — masukkan kunci Anda di perangkat ini.");
        return;
      }
      if (cur.sig !== bindSig(cur.key, cur.fp)) {
        clear();
        showGate("Data lisensi dimodifikasi — aktivasi ulang diperlukan.");
        return;
      }
      serverRecheck(cur);                             /* latar: cek status server (bisa menutup gerbang) */
    })();
  }

  window.EdlynLic = { gen, validate, sum4, get, save, clear, mountGate, bindSig, LS_KEY, LIMIT };
})();
