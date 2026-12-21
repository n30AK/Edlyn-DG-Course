/* ═══════════════════════════════════════════════════════════════
   EDLYN SIMULASI 3D — mesin simulasi mandiri (canvas2D + proyeksi3D)
   • Tanpa CDN / library eksternal → jalan offline (bundle Windows & APK)
   • Dipakai DUA tempat: dashboard admin (pratinjau) & simulasi.html (embed siswa)
   • Registry engine: parabola · tatasurya · atom · gelombang · ayun
     masing-masing punya: nama, parameter, TUJUAN, ISI materi, readout
   • Kontrol pemutar: pause/play · orbit360 otomatis · seret-putar (drag) ·
     reset tampilan · screenshot PNG — dikembalikan oleh mount() sebagai ctl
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
      build(P, t) {
        const rad = P.sudut * Math.PI / 180;
        const v = P.speed, g = P.g;
        const R = v * v * Math.sin(2 * rad) / g;
        const Hmax = Math.pow(v * Math.sin(rad), 2) / (2 * g);
        const T = 2 * v * Math.sin(rad) / g;
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const tt = T * i / 60;
          pts.push([v * Math.cos(rad) * tt, v * Math.sin(rad) * tt - 0.5 * g * tt * tt, 0]);
        }
        /* bola mengikuti waktu animasi (beku saat pause) */
        const bi = Math.max(0, Math.min(60, Math.floor(((t || 0) % 1) * 61)));
        return { R, Hmax, T, pts, ball: pts[bi] };
      },
      readout(d) {
        return [
          ["Jangkauan", d.R.toFixed(1) + " m"],
          ["Tinggi maks", d.Hmax.toFixed(1) + " m"],
          ["Waktu tempuh", d.T.toFixed(2) + " s"]
        ];
      },
      draw(ctx, st, d, P) {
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
        /* bola berjalan di lintasan */
        const ball = d.ball, bp = proj(ball[0], ball[1], ball[2], st);
        ctx.fillStyle = "#4fb3e0"; ctx.beginPath(); ctx.arc(bp[0], bp[1], 7 * bp[2], 0, 7); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
        /* panah v0 — mengikuti sudut lempar */
        const rad = ((P && P.sudut) || 45) * Math.PI / 180;
        const tip = proj(Math.cos(rad) * 9, Math.sin(rad) * 9, 0, st);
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
    },

    /* ──4. GELOMBANG (transversal & longitudinal) ── */
    gelombang: {
      nama: "Gelombang Transversal3D",
      mapel: "Fisika · SMA",
      params: [
        { key: "A", label: "Amplitudo", min: 2, max: 14, step: 1, val: 7, unit: " cm" },
        { key: "f", label: "Frekuensi", min: 0.3, max: 3, step: 0.1, val: 1, unit: " Hz" },
        { key: "lam", label: "Panjang gelombang", min: 20, max: 90, step: 1, val: 50, unit: " cm" },
        { key: "tipe", label: "Jenis gerak", min: 0, max: 1, step: 1, val: 0, unit: "", opts: ["Transversal (melinggang)", "Longitudinal (memanjang)"] }
      ],
      tujuan: [
        "Membedakan gerak gelombang transversal dan longitudinal",
        "Menganalisis hubungan amplitudo, frekuensi, dan panjang gelombang terhadap laju gelombang",
        "Membaca nilai frekuensi, periode, dan laju gelombang dari hasil simulasi"
      ],
      isi: "Gelombang membawa energi tanpa memindahkan zat. Pada gelombang transversal partikel bergetar tegak lurus arah rambatan; pada longitudinal bergetar searah arah rambatan (rapat–renggang). Ubah amplitudo, frekuensi, dan panjang gelombang untuk melihat perubahan bentuk gelombang serta hitung laju v = λ · f langsung dari readout.",
      build(P, t) {
        const pts = [], N = 140, span = 96;
        const k = 2 * Math.PI / P.lam, w = 2 * Math.PI * P.f;
        const lon = Math.round(P.tipe) === 1;
        for (let i = 0; i <= N; i++) {
          const x0 = -span / 2 + span * i / N;
          const s = Math.sin(k * x0 - w * t);
          if (lon) pts.push({ x: x0 + P.A * 0.9 * s, y: 0, s });
          else pts.push({ x: x0, y: P.A * s, s });
        }
        return { pts, lon, span };
      },
      readout(d, P) {
        const v = (P.lam / 100) * P.f;
        return [
          ["Panjang gelombang (λ)", P.lam + " cm"],
          ["Frekuensi (f)", P.f.toFixed(1) + " Hz"],
          ["Periode (T)", (1 / P.f).toFixed(2) + " s"],
          ["Laju gelombang (v = λf)", v.toFixed(2) + " m/s"]
        ];
      },
      draw(ctx, st, d, P) {
        const base = proj(0, 0, 0, st);
        /* sumbu datar */
        const L = proj(-d.span / 2, 0, 0, st), R = proj(d.span / 2, 0, 0, st);
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke();
        if (d.lon) {
          /* partikel longitudinal: rapat–renggang */
          d.pts.forEach((p, i) => {
            if (i % 4) return;
            const q = proj(p.x, Math.sin(p.x * 0.8) * 3, 0, st);
            const warm = (p.s + 1) / 2;
            ctx.fillStyle = `rgba(${Math.round(79 + warm * 176)},${Math.round(179 - warm * 60)},${Math.round(224 - warm * 155)},.95)`;
            ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(2.4, 3.6 * q[2]), 0, 7); ctx.fill();
          });
        } else {
          /* lintasan gelombang transversal */
          ctx.strokeStyle = "#4fb3e0"; ctx.lineWidth = 3; ctx.beginPath();
          d.pts.forEach((p, i) => {
            const q = proj(p.x, p.y, 0, st);
            i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
          });
          ctx.stroke();
          /* garis amplitudo di pusat */
          const top = proj(0, P.A, 0, st), bot = proj(0, -P.A, 0, st);
          ctx.strokeStyle = "rgba(255,181,69,.7)"; ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "rgba(255,181,69,.9)"; ctx.font = "11px Segoe UI";
          ctx.fillText("A = " + P.A + " cm", top[0] + 6, top[1] - 4);
        }
        /* penanda1λ */
        const w2 = proj(d.span / 2, d.lon ? 6 : P.A + 8, 0, st);
        ctx.fillStyle = "rgba(126,224,163,.95)"; ctx.font = "11px Segoe UI";
        ctx.fillText("λ = " + P.lam + " cm", w2[0] - 60, w2[1]);
        void base;
      }
    },

    /* ──5. PENDULUM / AYUN ── */
    ayun: {
      nama: "Pendulum Sederhana3D",
      mapel: "Fisika · SMA",
      params: [
        { key: "L", label: "Panjang tali", min: 0.3, max: 2.4, step: 0.1, val: 1.2, unit: " m" },
        { key: "th0", label: "Sudut awal", min: 5, max: 40, step: 1, val: 22, unit: "°" },
        { key: "g", label: "Gravitasi", min: 1.6, max: 24, step: 0.1, val: 9.8, unit: " m/s²" }
      ],
      tujuan: [
        "Memahami gerak osilasi pendulum dan faktor yang memengaruhi periodenya",
        "Menganalisis hubungan panjang tali dengan periode ayunan (T = 2π√(L/g))",
        "Menguji bahwa periode tidak bergantung pada besar sudut awal (pendekatan sudut kecil)"
      ],
      isi: "Pendulum adalah benda berat yang tergantung pada tali dan berayun bolak-balik. Periode ayunan ditentukan oleh panjang tali dan percepatan gravitasi, bukan oleh massa bandul. Ubah panjang tali dan sudut awal untuk mengamati perubahan periode, lalu bandingkan hasil simulasi dengan rumus T = 2π√(L/g).",
      build(P, t) {
        const w = Math.sqrt(P.g / P.L);            /* frekuensi sudut */
        const th = P.th0 * Math.PI / 180 * Math.cos(w * t);   /* sudut saat ini */
        const K = 30;                              /* skala dunia */
        const bx = P.L * K * Math.sin(th);         /* posisi bandul */
        const by = 44 - P.L * K * Math.cos(th);
        /* jejak busur */
        const arc = [];
        for (let i = 0; i <= 32; i++) {
          const a = -P.th0 * Math.PI / 180 + (i / 32) * (P.th0 * Math.PI / 180) * 2;
          arc.push([P.L * K * Math.sin(a), 44 - P.L * K * Math.cos(a), 0]);
        }
        return { th, bx, by, arc, w, T: 2 * Math.PI / w };
      },
      readout(d, P) {
        return [
          ["Periode (T)", d.T.toFixed(2) + " s"],
          ["Frekuensi (f)", (1 / d.T).toFixed(2) + " Hz"],
          ["Sudut saat ini", (d.th * 180 / Math.PI).toFixed(1) + "°"],
          ["Gravitasi", P.g.toFixed(1) + " m/s²"]
        ];
      },
      draw(ctx, st, d, P) {
        const pivot = proj(0, 44, 0, st);
        const bob = proj(d.bx, d.by, 0, st);
        /* penyangga */
        const h1 = proj(-7, 48, 0, st), h2 = proj(7, 48, 0, st);
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(h1[0], h1[1]); ctx.lineTo(h2[0], h2[1]); ctx.stroke();
        /* jejak busur (dashed) */
        ctx.strokeStyle = "rgba(255,181,69,.55)"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
        ctx.beginPath();
        d.arc.forEach((p, i) => { const q = proj(p[0], p[1], 0, st); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
        ctx.stroke(); ctx.setLineDash([]);
        /* tali */
        ctx.strokeStyle = "#e6edff"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(pivot[0], pivot[1]); ctx.lineTo(bob[0], bob[1]); ctx.stroke();
        /* bandul */
        const g = ctx.createRadialGradient(bob[0] - 2, bob[1] - 2, 1, bob[0], bob[1], 9 * bob[2]);
        g.addColorStop(0, "#7ee0a3"); g.addColorStop(1, "#2f9e63");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bob[0], bob[1], 8 * bob[2], 0, 7); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2; ctx.stroke();
        /* sumbu tegak lurus (acuan sudut) */
        const down = proj(0, 6, 0, st);
        ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(pivot[0], pivot[1]); ctx.lineTo(down[0], down[1]); ctx.stroke(); ctx.setLineDash([]);
        /* label */
        ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "11px Segoe UI";
        ctx.fillText("θ = " + (d.th * 180 / Math.PI).toFixed(1) + "°", pivot[0] + 8, pivot[1] + 16);
        ctx.fillText("L = " + P.L.toFixed(1) + " m", bob[0] + 12, bob[1] + 4);
      }
    }
  };

  /* ── mount: jalankan engine di canvas ──
     opts: {params:{}, onReadout(list)} → ctl:
       {stop, update, setParam, params, readoutNow,
        pause, play, toggle, paused, setOrbit, orbit, resetView, getTime, screenshot} */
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
    let raf = 0, running = true, paused = false, orbit = true, dragging = false;
    let t = 0, last = Date.now();

    function frame() {
      if (!running) return;
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!paused) {
        t += dt;
        if (orbit && !dragging) st.yaw += dt * 0.21;   /* orbit360 halus (auto) */
      }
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

    /* seret kanvas untuk memutar sudut pandang (drag-orbit) */
    canvas.style.touchAction = "none";
    canvas.onpointerdown = e => { dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas._lx = e.clientX; canvas._ly = e.clientY; };
    canvas.onpointermove = e => {
      if (!dragging) return;
      const dx = e.clientX - (canvas._lx || e.clientX), dy = e.clientY - (canvas._ly || e.clientY);
      canvas._lx = e.clientX; canvas._ly = e.clientY;
      st.yaw += dx * 0.011;
      st.pitch = Math.max(-0.15, Math.min(1.25, st.pitch + dy * 0.008));
    };
    const endDrag = () => { dragging = false; };
    canvas.onpointerup = endDrag; canvas.onpointercancel = endDrag; canvas.onpointerleave = endDrag;

    frame();
    return {
      update(next) { Object.keys(next || {}).forEach(k => { P[k] = +next[k]; }); },
      setParam(k, v) { P[k] = v; },
      params: P,
      readoutNow() { try { return E.readout(E.build(P, t), P); } catch (e) { return []; } },
      stop() {
        running = false; cancelAnimationFrame(raf);
        canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onpointerleave = null;
      },
      /* ── kontrol pemutar ── */
      pause() { paused = true; },
      play() { paused = false; last = Date.now(); },
      toggle() { if (paused) this.play(); else this.pause(); return paused; },
      get paused() { return paused; },
      setOrbit(v) { orbit = !!v; },
      get orbit() { return orbit; },
      resetView() { st.yaw = 0.6; st.pitch = 0.42; t = 0; last = Date.now(); },
      getTime() { return t; },
      screenshot() { try { return canvas.toDataURL("image/png"); } catch (e) { return null; } }
    };
  }

  window.EdlynSim3D = {
    engines: ENGINES,
    mount,
    list: () => Object.keys(ENGINES).map(k => ({ id: k, nama: ENGINES[k].nama, mapel: ENGINES[k].mapel }))
  };
})();
