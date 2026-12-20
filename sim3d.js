/* ═══════════════════════════════════════════════════════════════
   EDLYN SIMULASI 3D — mesin simulasi mandiri (canvas2D + proyeksi3D)
   • Tanpa CDN / library eksternal → jalan offline (bundle Windows & APK)
   • Dipakai DUA tempat: dashboard admin (pratinjau) & simulasi.html (embed siswa)
   • Menyediakan registry engine: parabola · tatasurya · atom
     masing-masing punya: nama, parameter, TUJUAN, ISI materi, readout
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ── proyeksi3D mini: rotasi yaw/pitch + perspektif ── */
  function proj(x, y, z, st) {
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
    let X = x * cy - z * sy;
    let Z = x * sy + z * cy;
    const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
    const Y = y * cp - Z * sp;
    Z = y * sp + Z * cp;
    const s = st.dist / (st.dist + Z);
    return [st.cx + X * s * st.scale, st.cy - Y * s * s, s];
  }

  const ENGINES = {
    /* ──1. GERAK PARABOLA ── */
    parabola: {
      nama: "Gerak Parabola3D",
      mapel: "Fisika · SMA",
      params: [
        { key: "sudut", label: "Sudut lempar", min: 10, max: 80, step: 1, val: 45, unit: "°" },
        { key: "speed", label: "Kecepatan awal", min: 10, max: 60, step: 1, val: 30, unit: " m/s" },
        { key: "g", label: "Gravitasi", min: 1.6, max: 24, step: 0.1, val: 9.8, unit: " m/s²" }
      ],
      tujuan: [
        "Memahami hasil pergerakan horizontal dan vertikal pada gerak parabola",
        "Menganalisis pengaruh sudut dan kecepatan awal terhadap jangkauan serta tinggi maksimum",
        "Menentukan waktu tempuh benda yang dilempar miring dengan berbagai gravitasi"
      ],
      isi: "Benda yang dilemparkan membentuk lintasan lengkung (parabola) karena dipengaruhi kecepatan awal horizontal dan percepatan gravitasi ke bawah. Geser parameter untuk melihat perubahan jangkauan, tinggi maksimum, dan waktu tempuh secara langsung.",
      build(P) {
        const rad = P.sudut * Math.PI / 180;
        const v = P.speed, g = P.g;
        const R = v * v * Math.sin(2 * rad) / g;
        const Hmax = Math.pow(v * Math.sin(rad), 2) / (2 * g);
        const T = 2 * v * Math.sin(rad) / g;
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const t = T * i / 60;
          pts.push([v * Math.cos(rad) * t, v * Math.sin(rad) * t - 0.5 * g * t * t, 0]);
        }
        return { R, Hmax, T, pts, ball: pts[Math.floor((Date.now() / 16) % 61)] };
      },
      readout(d) {
        return [
          ["Jangkauan", d.R.toFixed(1) + " m"],
          ["Tinggi maks", d.Hmax.toFixed(1) + " m"],
          ["Waktu tempuh", d.T.toFixed(2) + " s"]
        ];
      },
      draw(ctx, st, d) {
        /* grid tanah */
        ctx.strokeStyle = "rgba(79,140,255,.28)"; ctx.lineWidth = 1;
        const N = 8, S = 5;
        for (let i = -N; i <= N; i++) {
          let a = proj(i * S, 0, -N * S, st), b = proj(i * S, 0, N * S, st);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          a = proj(-N * S, 0, i * S, st); b = proj(N * S, 0, i * S, st);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        /* sumbu X (arah gerak) */
        const o = proj(0, 0, 0, st), xe = proj(d.R + 8, 0, 0, st);
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(xe[0], xe[1]); ctx.stroke();
        /* lintasan */
        ctx.strokeStyle = "#ffb545"; ctx.lineWidth = 3; ctx.beginPath();
        d.pts.forEach((p, i) => { const q = proj(p[0], p[1], p[2], st); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
        ctx.stroke();
        /* jejak penuh (tipis) + bola */
        const ball = d.ball, bp = proj(ball[0], ball[1], ball[2], st);
        ctx.fillStyle = "#4fb3e0"; ctx.beginPath(); ctx.arc(bp[0], bp[1], 7 * bp[2], 0, 7); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
        /* panah v0 */
        const tip = proj(Math.cos(P_ang(st) ) * 9, Math.sin(P_ang(st)) * 9, 0, st);
        ctx.strokeStyle = "#7ee0a3"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      }
    },

    /* ──2. TATA SURYA ── */
    tatasurya: {
      nama: "Tata Surya3D",
      mapel: "IPA · SMP–SMA",
      params: [
        { key: "kecepatan", label: "Kecepatan waktu", min: 0.2, max: 6, step: 0.1, val: 1, unit: "×" },
        { key: "skala", label: "Skala orbit", min: 0.7, max: 1.6, step: 0.05, val: 1, unit: "×" },
        { key: "inkl", label: "Sudut pandang", min: 10, max: 75, step: 1, val: 34, unit: "°" }
      ],
      tujuan: [
        "Mengenal urutan planet serta jarak relatif terhadap Matahari",
        "Memahami bahwa makin jauh orbit makin panjang periode revolusi",
        "Mengamati bidang orbit dan rotasi bumi dari sudut pandang3D"
      ],
      isi: "Tata surya tersusun atas Matahari di pusat dengan delapan planet mengorbit. Animasi mempercepat waktu agar terlihat periode orbit Merkurius hingga Mars. Ubah kecepatan waktu dan sudut pandang untuk membandingkan laju revolusi tiap planet.",
      build(P, t) {
        const planet = [
          { n: "Merkurius", r: 14, per: 0.24, sz: 2.2, c: "#b8b8c9" },
          { n: "Venus", r: 20, per: 0.62, sz: 3.2, c: "#f4c46a" },
          { n: "Bumi", r: 27, per: 1, sz: 3.4, c: "#4fb3e0" },
          { n: "Mars", r: 34, per: 1.88, sz: 2.8, c: "#e2705a" },
          { n: "Jupiter", r: 46, per: 11.9, sz: 7, c: "#e8b48a" }
        ];
        const tt = t * P.kecepatan;
        const objs = planet.map(p => {
          const a = tt / p.per + p.r;
          return { ...p, x: Math.cos(a) * p.r * P.skala, z: Math.sin(a) * p.r * P.skala };
        });
        return { objs, sun: { sz: 9 } };
      },
      readout() {
        return [["Planet", "5 (Merkurius–Jupiter)"], ["Periode Bumi", "365 hari (1 tahun)"], ["Pusat", "Matahari"]];
      },
      draw(ctx, st, d, P) {
        const incl = (P.inkl || 34) * Math.PI / 180;
        const flat = (x, z) => [x, z * Math.sin(incl), z * Math.cos(incl) * 0.35];
        /* orbit */
        ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1;
        d.objs.forEach(p => {
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = i / 64 * Math.PI * 2;
            const f = flat(Math.cos(a) * p.r * P.skala, Math.sin(a) * p.r * P.skala);
            const q = proj(f[0], f[1] * 0.2, f[2], st);
            i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
          }
          ctx.stroke();
        });
        /* matahari */
        const s = proj(0, 0, 0, st);
        const g = ctx.createRadialGradient(s[0], s[1], 2, s[0], s[1], 26 * s[2]);
        g.addColorStop(0, "#fff3c4"); g.addColorStop(.35, "#ffb545"); g.addColorStop(1, "rgba(255,181,69,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s[0], s[1], 26 * s[2], 0, 7); ctx.fill();
        ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(s[0], s[1], d.sun.sz * s[2], 0, 7); ctx.fill();
        /* planet */
        d.objs.forEach(p => {
          const f = flat(p.x, p.z);
          const q = proj(f[0], f[1] * 0.2, f[2], st);
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(2.5, p.sz * q[2]), 0, 7); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `${Math.max(9, 10 * q[2])}px Segoe UI`;
          ctx.fillText(p.n, q[0] + 8, q[1] - 6);
        });
      }
    },

    /* ──3. ATOM / STRUKTUR ELEKTRON ── */
    atom: {
      nama: "Atom & Cangkang Elektron3D",
      mapel: "Kimia · SMA",
      params: [
        { key: "unsur", label: "Unsur", min: 0, max: 3, step: 1, val: 1, unit: "", opts: ["H (Hidrogen)", "O (Oksigen)", "Na (Natrium)", "Cl (Klorin)"] },
        { key: "rotasi", label: "Kecepatan rotasi", min: 0.2, max: 4, step: 0.1, val: 1, unit: "×" },
        { key: "inkl", label: "Sudut pandang", min: 5, max: 80, step: 1, val: 38, unit: "°" }
      ],
      tujuan: [
        "Memahami susunan elektron per cangkang (2,8,8,…) pada atom netral",
        "Menghubungkan nomor atom dengan jumlah proton dan elektron",
        "Mengamati bentuk3D cangkang elektron mengelilingi inti atom"
      ],
      isi: "Atom tersusun atas inti (proton + neutron) dan elektron yang mengelilingi inti pada cangkang tertentu. Pilih unsur untuk melihat jumlah cangkang sesuai konfigurasi elektron: H =1, O =2,8, Na =2,8,1, Cl =2,8,7. Gerakkan pandangan untuk melihat tata letak3D.",
      build(P, t) {
        const UNS = [
          { n: "H", Z: 1, shells: [1] },
          { n: "O", Z: 8, shells: [2, 6] },
          { n: "Na", Z: 11, shells: [2, 8, 1] },
          { n: "Cl", Z: 17, shells: [2, 8, 7] }
        ];
        const u = UNS[Math.round(P.unsur)] || UNS[1];
        const rot = t * P.rotasi;
        const e = [];
        u.shells.forEach((cnt, si) => {
          const r = 12 + si * 9;
          for (let i = 0; i < cnt; i++) {
            const a = rot * (1.6 - si * 0.35) + i / cnt * Math.PI * 2;
            e.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.55, z: Math.sin(a) * r * 0.8, r, shell: si });
          }
        });
        const nucleus = [];
        for (let i = 0; i < Math.min(u.Z, 10); i++) {
          const a = i * 2.4, rr = 3.2;
          nucleus.push({ x: Math.cos(a) * rr, y: Math.sin(a * 1.7) * rr * .6, z: Math.sin(a) * rr, i });
        }
        return { u, e, nucleus, rot };
      },
      readout(d) {
        const konf = d.u.shells.join(",");
        return [["Unsur", d.u.n], ["Nomor atom (Z)", String(d.u.Z)], ["Cangkang elektron", konf]];
      },
      draw(ctx, st, d) {
        /* cangkang (elips) */
        ctx.strokeStyle = "rgba(79,140,255,.4)"; ctx.lineWidth = 1.2;
        const inkl = 0.55;
        for (let si = 0; si < d.u.shells.length; si++) {
          const r = 12 + si * 9;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = i / 64 * Math.PI * 2;
            const q = proj(Math.cos(a) * r, Math.sin(a) * r * inkl, Math.sin(a) * r * 0.8, st);
            i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
          }
          ctx.stroke();
        }
        /* inti */
        d.nucleus.forEach((n, k) => {
          const q = proj(n.x, n.y, n.z, st);
          ctx.fillStyle = k % 2 ? "#ff8a8a" : "#ffb545";
          ctx.beginPath(); ctx.arc(q[0], q[1], 5 * q[2], 0, 7); ctx.fill();
        });
        /* elektron */
        d.e.forEach(e => {
          const q = proj(e.x, e.y, e.z, st);
          ctx.fillStyle = "#4fb3e0"; ctx.beginPath(); ctx.arc(q[0], q[1], 4 * q[2], 0, 7); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke();
        });
        /* legenda */
        ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "11px Segoe UI";
        ctx.fillText("● elektron   ● inti (proton/neutron)", 10, st.h - 10);
      }
    }
  };

  function P_ang() { return Math.PI / 4; } /* sudut v0 parabola (45° gaya) */

  /* ── mount: jalankan engine di canvas ──
     opts: {params:{}, onReadout(list)} → mengembalikan {stop, update, readout} */
  function mount(canvas, engineId, opts) {
    opts = opts || {};
    const E = ENGINES[engineId];
    if (!E || !canvas) return null;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const P = {};
    E.params.forEach(p => { P[p.key] = (opts.params && opts.params[p.key] != null) ? +opts.params[p.key] : p.val; });
    if (opts.params && opts.params.unsur != null) P.unsur = +opts.params.unsur;
    const st = { yaw: 0.6, pitch: 0.42, dist: 130, scale: Math.min(W, H) / 95, cx: W / 2, cy: H / 2 + 14, w: W, h: H };
    let raf = 0, t0 = Date.now(), running = true;

    function frame() {
      if (!running) return;
      const t = (Date.now() - t0) / 1000;
      st.yaw += 0.0035; /* kamera orbit halus */
      ctx.clearRect(0, 0, W, H);
      /* latar angkasa */
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#0a1120"); bg.addColorStop(1, "#0d1630");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { /* bintang */
        const x = (i * 97) % W, y = (i * 61) % H;
        ctx.fillStyle = `rgba(255,255,255,${0.05 + (i % 5) * 0.02})`;
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      try {
        const d = E.build(P, t);
        E.draw(ctx, st, d, P);
        if (opts.onReadout) opts.onReadout(E.readout(d, P));
      } catch (e) { running = false; }
      raf = requestAnimationFrame(frame);
    }
    frame();
    return {
      update(next) { Object.keys(next || {}).forEach(k => { P[k] = +next[k]; }); },
      setParam(k, v) { P[k] = v; },
      params: P,
      readoutNow() { try { return E.readout(E.build(P, 0), P); } catch (e) { return []; } },
      stop() { running = false; cancelAnimationFrame(raf); }
    };
  }

  window.EdlynSim3D = {
    engines: ENGINES,
    mount,
    list: () => Object.keys(ENGINES).map(k => ({ id: k, nama: ENGINES[k].nama, mapel: ENGINES[k].mapel }))
  };
})();
