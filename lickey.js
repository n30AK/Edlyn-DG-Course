/* ═══════════════════════════════════════════════════════════
   EDLYN LICENSE KEY — algoritma kunci bersama (siswa ↔ admin)
   Pola: EDLYN-{BSC|PRO|ENT}-XXXX-XXXX
   Grup kedua = checksum determinan dari (tier + grup pertama)
   → validasi OFFLINE sederhana di aplikasi siswa,
     generator identik di dashboard admin.
   ═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; //31 simbol, tanpa I/L/O/0/1
  const PFX = { basic: "BSC", pro: "PRO", enterprise: "ENT" };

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

  /* ── Gerbang aktivasi aplikasi siswa ── */
  const LS_KEY = "edlyn_lic_v1";
  function get() { try { return JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (e) { return null; } }
  function save(key, tier) {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ key, tier, aktif: new Date().toISOString() })); } catch (e) {}
  }
  function toast(msg) {
    let el = document.getElementById("licToast");
    if (!el) {
      el = document.createElement("div"); el.id = "licToast";
      el.style.cssText = "position:fixed;left:50%;top:26px;transform:translateX(-50%);background:#0d1630;color:#fff;font-size:13.5px;font-weight:700;padding:11px 18px;border-radius:12px;z-index:10001;box-shadow:0 12px30px rgba(0,0,0,.35)";
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.display = "block";
    clearTimeout(el._t); el._t = setTimeout(() => el.style.display = "none", 2800);
  }
  function mountGate() {
    const gate = document.getElementById("licGate");
    if (!gate) return;
    if (get()) { gate.hidden = true; return; }
    gate.hidden = false;
    const inp = document.getElementById("licInput"),
          err = document.getElementById("licErr"),
          btn = document.getElementById("licAct");
    const tryAktivasi = () => {
      const r = validate(inp.value);
      if (!r.ok) { err.textContent = "✕ " + r.alasan; err.hidden = false; inp.focus(); return; }
      save(inp.value.trim().toUpperCase(), r.tier);
      err.hidden = true; gate.hidden = true;
      toast("✓ Lisensi aktif — selamat belajar!");
      document.dispatchEvent(new CustomEvent("edlyn:licensed"));
    };
    btn.addEventListener("click", tryAktivasi);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") tryAktivasi(); });
    inp.addEventListener("input", () => { err.hidden = true; });
    inp.focus();
  }

  window.EdlynLic = { gen, validate, sum4, get, save, mountGate, LS_KEY };
})();
