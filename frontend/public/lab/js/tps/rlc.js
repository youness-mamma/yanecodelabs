/* ==========================================================================
   CP2-EC-03 — Résonance en intensité d'un circuit RLC série
   ========================================================================== */
(function () {
  window.TP_DEFS = window.TP_DEFS || {};
  const fOf = c => 50 * Math.pow(100, c.ctrl.fpos / 1000) * (1 + c.ctrl.fine / 5000);
  const fr = (x, d) => x.toFixed(d).replace(".", ",");
  const fmtF = f => f >= 1000 ? fr(f / 1000, 3) + " kHz" : fr(f, f < 100 ? 2 : 1) + " Hz";

  function circuit(f, U, R, p) {
    const w = 2 * Math.PI * f, X = p.L * w - 1 / (p.C * w), Rt = R + p.rL;
    const Z = Math.sqrt(Rt * Rt + X * X);
    return { I: U / Z, phi: Math.atan2(X, Rt), Z };
  }

  const TP = {
    code: "CP2-EC-03",
    camera: { pos: [0.1, 1.82, 1.5], target: [0.0, 1.0, -0.08] },
    paramLabels: { L: ["Inductance L", "H", 1, 4], C: ["Capacité C", "µF", 1e6, 3], rL: ["Résistance interne de la bobine", "Ω", 1, 2], f0: ["Fréquence propre f0", "Hz", 1, 1] },
    params(rng) {
      const L = +(0.1 * (0.9 + 0.2 * rng())).toFixed(4), C = +(1e-6 * (0.9 + 0.2 * rng())).toExponential(4), rL = +(9 + rng() * 4).toFixed(2);
      return { L, C: +C, rL, f0: +(1 / (2 * Math.PI * Math.sqrt(L * C))).toFixed(2) };
    },
    controls: [
      { id: "fpos", label: "Fréquence du GBF (réglage grossier)", type: "range", min: 0, max: 1000, step: 1, value: 300, format: (v, c) => fmtF(fOf(c)), minLbl: "50 Hz", maxLbl: "5 kHz" },
      { id: "fine", label: "Réglage fin (± 2 %)", type: "range", min: -100, max: 100, step: 1, value: 0, format: v => (v >= 0 ? "+" : "") + fr(v / 50, 2) + " %" },
      { id: "U", label: "Tension efficace du GBF U", type: "range", min: 0.5, max: 5, step: 0.1, value: 2, format: v => fr(v, 2) + " V" },
      { id: "R", label: "Résistance R (boîte AOIP)", type: "seg", value: 47, options: [{ v: 22, l: "22 Ω" }, { v: 47, l: "47 Ω" }, { v: 100, l: "100 Ω" }] }
    ],
    actions: [
      { id: "on", label: c => c.state.on ? "Éteindre le GBF" : "Allumer le GBF", cls: "btn-primary full" },
      { id: "f100", label: "f → 100 Hz", cls: "btn-ghost" },
      { id: "f2k", label: "f → 2 kHz", cls: "btn-ghost" }
    ],

    build(ctx) {
      const { H, scene, THREE } = ctx, TY = H.TY, st = ctx.state;
      Object.assign(st, { on: false });
      const panel = H.plastic(0x2b3440), panel2 = H.plastic(0x3a4554), steel = H.metal(0xc0c8d0, 0.3);

      /* GBF */
      const gbf = new THREE.Group(); gbf.position.set(-0.55, TY, -0.05); gbf.rotation.y = 0.32; scene.add(gbf);
      const gb = H.rbox(0.34, 0.13, 0.26, 0.012, H.plastic(0xd9dee5)); gb.position.y = 0.065; gbf.add(gb);
      const gp = H.box(0.33, 0.12, 0.004, panel, 0, 0.065, 0.132); gbf.add(gp);
      const gs = H.screen(0.15, 0.05, 480, 160, (g, w, h, a, b) => H.lcd(g, w, h, [{ t: a, size: 0.5, y: 0.42 }, { t: b, size: 0.2, y: 0.84, align: "left", color: "#9fe8cf" }], { bg1: "#0b2533", bg2: "#06141c", color: "#7ef0ff" }));
      gs.mesh.position.set(-0.06, 0.082, 0.135); gbf.add(gs.mesh); st.gs = gs;
      const gk = H.knob(0.022, 0.02, H.plastic(0x111827)); gk.position.set(0.085, 0.08, 0.142); gbf.add(gk); st.gk = gk;
      const gk2 = H.knob(0.012, 0.014, H.plastic(0x111827)); gk2.position.set(0.135, 0.04, 0.14); gbf.add(gk2);
      const pw = H.box(0.025, 0.018, 0.01, H.plastic(0x16a34a), -0.135, 0.03, 0.137); gbf.add(pw); st.pw = pw;
      [[0.02, 0.03, 0xef4444], [0.06, 0.03, 0x111111]].forEach(([x, y, c]) => { const s = H.cyl(0.007, 0.007, 0.012, H.plastic(c), x, y, 0.138, 16); s.rotation.x = Math.PI / 2; gbf.add(s); });
      const gt = H.text("GBF · GÉNÉRATEUR BASSES FRÉQUENCES", 0.2, 0.012, { color: "#cbd5e1", size: 0.7 }); gt.position.set(-0.04, 0.115, 0.135); gbf.add(gt);
      ctx.reg("gbf", gbf, "Générateur basses fréquences (GBF)", [0, 0.17, 0]);

      /* Plaque d'essai + composants */
      const bb = new THREE.Group(); bb.position.set(0, TY, 0.1); scene.add(bb);
      const bTex = H.tex(512, 256, (g, w, h) => { g.fillStyle = "#f5f5f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8ccd2"; for (let x = 12; x < w; x += 16) for (let y = 14; y < h; y += 16) { if (y > 110 && y < 146) continue; g.fillRect(x, y, 6, 6); } g.fillStyle = "#ef4444"; g.fillRect(0, 4, w, 2); g.fillStyle = "#3b82f6"; g.fillRect(0, h - 6, w, 2); });
      const board = H.box(0.36, 0.012, 0.16, H.std(0xffffff, { map: bTex, roughness: 0.7 }), 0, 0.006, 0); bb.add(board);
      // résistance (boîte à décades stylisée)
      const rbox = H.rbox(0.12, 0.05, 0.08, 0.008, H.plastic(0x1f2937)); rbox.position.set(-0.11, 0.035, -0.0); bb.add(rbox);
      const rl = H.text("R", 0.03, 0.03, { color: "#f2b31b", size: 0.9 }); rl.position.set(-0.11, 0.035, 0.0405); bb.add(rl);
      const rv = H.screen(0.05, 0.018, 200, 72, (g, w, h, t) => H.lcd(g, w, h, [{ t, size: 0.62, align: "center" }])); rv.mesh.position.set(-0.11, 0.061, 0.0); rv.mesh.rotation.x = -Math.PI / 2; bb.add(rv.mesh); st.rv = rv;
      // bobine
      const coil = new THREE.Group(); coil.position.set(0.03, 0.05, 0); bb.add(coil);
      const core = H.cyl(0.028, 0.028, 0.075, H.plastic(0x334155), 0, 0, 0, 24); core.rotation.z = Math.PI / 2; coil.add(core);
      const pts = []; for (let i = 0; i <= 400; i++) { const a = i / 400 * 30 * Math.PI * 2; pts.push([-0.03 + 0.06 * i / 400, Math.cos(a) * 0.031, Math.sin(a) * 0.031]); }
      coil.add(H.tube(pts, 0.0018, H.metal(0xb87333, 0.35), 1200));
      [-0.042, 0.042].forEach(x => { const f = H.cyl(0.036, 0.036, 0.006, H.plastic(0x111827), x, 0, 0, 24); f.rotation.z = Math.PI / 2; coil.add(f); });
      const cl = H.text("L ≈ 0,1 H", 0.06, 0.014, { color: "#0f172a", bg: "#f8fafc", size: 0.6 }); cl.position.set(0.03, 0.012, 0.045); cl.rotation.x = -Math.PI / 2 + 0.6; bb.add(cl);
      ctx.reg("bobine", coil, "Bobine L", [0, 0.1, 0]);
      // condensateur
      const cap = H.rbox(0.035, 0.045, 0.02, 0.004, H.plastic(0xe3b341)); cap.position.set(0.13, 0.035, 0); bb.add(cap);
      const ct = H.text("C ≈ 1 µF", 0.034, 0.01, { color: "#1f2937", size: 0.75 }); ct.position.set(0.13, 0.04, 0.0105); bb.add(ct);
      [-0.008, 0.008].forEach(x => bb.add(H.cyl(0.0008, 0.0008, 0.015, steel, 0.13 + x, 0.008, 0, 6)));
      ctx.reg("condensateur", cap, "Condensateur C", [0.05, 0.02, 0]);
      ctx.reg("resistance", rbox, "Résistance R", [-0.05, 0.04, 0]);
      // fils de liaison sur la plaque
      const wr = H.plastic(0xdc2626), wk = H.plastic(0x111111), wb = H.plastic(0x2563eb), wy = H.plastic(0xeab308);
      bb.add(H.tube([[-0.05, 0.03, 0], [-0.03, 0.04, 0.03], [-0.005, 0.05, 0.02]], 0.002, wb));
      bb.add(H.tube([[0.068, 0.05, 0.0], [0.09, 0.045, 0.03], [0.112, 0.035, 0.012]], 0.002, wb));

      /* Ampèremètre (multimètre) */
      const mm = new THREE.Group(); mm.position.set(0.31, TY, 0.3); mm.rotation.y = -0.3; scene.add(mm);
      const mf = new THREE.Group(); mf.position.set(0, 0.075, 0); mf.rotation.x = -1.05; mm.add(mf);
      const mb = H.rbox(0.11, 0.2, 0.04, 0.012, H.plastic(0xf2b31b)); mf.add(mb);
      const ms = H.screen(0.085, 0.04, 340, 160, (g, w, h, a, b) => H.lcd(g, w, h, [{ t: a, size: 0.46, y: 0.45 }, { t: b, size: 0.2, y: 0.85, align: "left" }], { bg1: "#c9d6c3", bg2: "#aebda7", color: "#111" }));
      ms.mesh.position.set(0, 0.04, 0.0255); mf.add(ms.mesh); st.ms = ms;
      const mk = H.knob(0.024, 0.012, H.plastic(0x1f2937)); mk.position.set(0, -0.045, 0.026); mf.add(mk);
      const mt = H.text("AMPÈREMÈTRE (A~)", 0.08, 0.012, { color: "#1f2937", size: 0.7 }); mt.position.set(0, 0.078, 0.0255); mf.add(mt);
      ctx.reg("amperemetre", mm, "Ampèremètre (mA, efficace)", [0, 0.17, 0]);

      /* Oscilloscope */
      const osc = new THREE.Group(); osc.position.set(0.42, TY, -0.32); osc.rotation.y = -0.3; scene.add(osc);
      const ob = H.rbox(0.42, 0.24, 0.3, 0.015, H.plastic(0xe5e7eb)); ob.position.y = 0.12; osc.add(ob);
      const op = H.box(0.41, 0.23, 0.004, panel2, 0, 0.12, 0.152); osc.add(op);
      const os = H.screen(0.24, 0.17, 720, 510, (g, w, h, s) => TP.drawScope(g, w, h, s)); os.mesh.position.set(-0.07, 0.125, 0.155); osc.add(os.mesh); st.os = os;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const k = H.knob(0.012, 0.012, H.plastic(0x111827)); k.position.set(0.1 + j * 0.06, 0.18 - i * 0.05, 0.158); osc.add(k); }
      [[0.1, 0.03, 0xeab308], [0.16, 0.03, 0x06b6d4]].forEach(([x, y, c]) => { const s = H.cyl(0.009, 0.009, 0.014, H.plastic(c), x, y, 0.16, 16); s.rotation.x = Math.PI / 2; osc.add(s); });
      const ot = H.text("OSCILLOSCOPE NUMÉRIQUE · 2 VOIES", 0.24, 0.012, { color: "#cbd5e1", size: 0.7 }); ot.position.set(-0.07, 0.225, 0.155); osc.add(ot);
      ctx.reg("oscilloscope", osc, "Oscilloscope (voies 1 et 2)", [0, 0.28, 0]);

      /* Câbles */
      const W = (pts, m) => scene.add(H.tube(pts, 0.0032, m));
      W([[-0.43, TY + 0.03, 0.1], [-0.35, TY + 0.012, 0.18], [-0.2, TY + 0.012, 0.16], [-0.17, TY + 0.04, 0.1]], wr);
      W([[-0.47, TY + 0.03, 0.12], [-0.38, TY + 0.012, 0.24], [0.15, TY + 0.012, 0.26], [0.19, TY + 0.02, 0.12], [0.15, TY + 0.035, 0.1]], wk);
      W([[-0.05, TY + 0.04, 0.12], [0.1, TY + 0.06, 0.24], [0.2, TY + 0.012, 0.34], [0.29, TY + 0.03, 0.33]], wr);
      W([[0.33, TY + 0.03, 0.34], [0.28, TY + 0.012, 0.42], [0.0, TY + 0.012, 0.36], [-0.06, TY + 0.03, 0.12]], wk);
      W([[-0.15, TY + 0.06, 0.1], [-0.1, TY + 0.15, 0.0], [0.2, TY + 0.12, -0.2], [0.42, TY + 0.03, -0.15]], wy);
      W([[-0.07, TY + 0.06, 0.1], [0.0, TY + 0.13, 0.0], [0.25, TY + 0.1, -0.22], [0.47, TY + 0.03, -0.16]], H.plastic(0x06b6d4));

      /* Schéma électrique au mur */
      const sch = H.tex(1024, 512, (g, w, h) => {
        g.fillStyle = "#f8fafc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#0f172a"; g.lineWidth = 6; g.font = "bold 42px Arial"; g.fillStyle = "#0f172a";
        g.strokeRect(120, 120, 780, 290); g.fillStyle = "#f8fafc"; g.fillRect(90, 220, 60, 90); g.beginPath(); g.arc(120, 265, 42, 0, 7); g.fillStyle = "#fff"; g.fill(); g.stroke();
        g.fillStyle = "#0f172a"; g.fillText("~", 104, 278); g.fillText("GBF", 20, 200);
        g.fillStyle = "#fff"; g.fillRect(250, 98, 140, 44); g.strokeRect(250, 98, 140, 44); g.fillStyle = "#0f172a"; g.fillText("R", 302, 80);
        g.fillStyle = "#fff"; g.fillRect(470, 100, 160, 40); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(490 + i * 40, 120, 20, Math.PI, 0); g.stroke(); } g.fillStyle = "#0f172a"; g.fillText("L, r", 510, 80);
        g.fillStyle = "#f8fafc"; g.fillRect(890, 230, 20, 80); g.fillStyle = "#0f172a"; g.fillRect(860, 238, 80, 8); g.fillRect(860, 296, 80, 8); g.fillText("C", 955, 285);
        g.fillStyle = "#fff"; g.beginPath(); g.arc(500, 410, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#0f172a"; g.fillText("A", 486, 425);
        g.font = "bold 34px Arial"; g.fillText("Circuit RLC série", 620, 480);
      });
      const board2 = H.mesh(new THREE.PlaneGeometry(0.7, 0.35), H.std(0xffffff, { map: sch, roughness: 0.8 }), -0.2, 1.95, -2.55); board2.castShadow = false; scene.add(board2);
      ctx.reg("schema", board2, "Schéma du montage", [0, 0.2, 0]);
    },

    drawScope(g, w, h, s) {
      g.fillStyle = "#04131a"; g.fillRect(0, 0, w, h);
      const ox = 20, oy = 40, gw = w - 40, gh = h - 80;
      g.strokeStyle = "rgba(120,200,220,.18)"; g.lineWidth = 1;
      for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(ox + i * gw / 10, oy); g.lineTo(ox + i * gw / 10, oy + gh); g.stroke(); }
      for (let j = 0; j <= 8; j++) { g.beginPath(); g.moveTo(ox, oy + j * gh / 8); g.lineTo(ox + gw, oy + j * gh / 8); g.stroke(); }
      g.strokeStyle = "rgba(120,200,220,.4)"; g.beginPath(); g.moveTo(ox + gw / 2, oy); g.lineTo(ox + gw / 2, oy + gh); g.moveTo(ox, oy + gh / 2); g.lineTo(ox + gw, oy + gh / 2); g.stroke();
      g.font = "bold 22px Consolas, monospace"; g.textBaseline = "middle";
      if (!s.on) { g.fillStyle = "#4b6b78"; g.textAlign = "center"; g.fillText("AUCUN SIGNAL", w / 2, h / 2); return; }
      const T = 1 / s.f, span = 2.5 * T;
      const steps = [1, 2, 5]; let tdiv = 1e-6; outer: for (let e = -6; e < 1; e++) for (const m of steps) { tdiv = m * Math.pow(10, e); if (tdiv * 10 >= span) break outer; }
      const pick = a => { let v = 0.005; for (let e = -3; e < 2; e++) for (const m of steps) { v = m * Math.pow(10, e); if (a / v <= 3.2) return v; } return v; };
      const A1 = s.U * Math.SQRT2, A2 = s.R * s.I * Math.SQRT2, v1 = pick(A1), v2 = pick(A2);
      const tr = (A, vd, ph, col) => {
        g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 8; g.beginPath();
        for (let i = 0; i <= 400; i++) { const t = i / 400 * tdiv * 10, y = A * Math.sin(2 * Math.PI * s.f * t - ph) / vd; const X = ox + i / 400 * gw, Y = oy + gh / 2 - y * gh / 8; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
        g.stroke(); g.shadowBlur = 0;
      };
      tr(A1, v1, 0, "#facc15"); tr(A2, v2, s.phi, "#22d3ee");
      const n = v => v >= 1 ? fr(v, 0) + " V" : fr(v * 1000, 0) + " mV";
      const tt = tdiv >= 1e-3 ? fr(tdiv * 1000, tdiv < 1e-2 ? 1 : 0) + " ms" : fr(tdiv * 1e6, 0) + " µs";
      g.textAlign = "left"; g.fillStyle = "#facc15"; g.fillText("CH1 u(t)  " + n(v1) + "/div", 20, 20); g.fillStyle = "#22d3ee"; g.fillText("CH2 uR(t)  " + n(v2) + "/div", 300, 20);
      g.fillStyle = "#cbd5e1"; g.textAlign = "right"; g.fillText(tt + "/div", w - 20, h - 18); g.textAlign = "left"; g.fillText("Trig CH1 ↑", 20, h - 18);
    },

    onControl(ctx, id) { ctx.state.touched = true; },
    onAction(ctx, id) {
      const st = ctx.state;
      if (id === "on") { st.on = !st.on; st.everOn = st.everOn || st.on; }
      if (id === "f100") { ctx.ctrl.fpos = Math.round(Math.log(100 / 50) / Math.log(100) * 1000); ctx.ctrl.fine = 0; ctx.syncControls(); }
      if (id === "f2k") { ctx.ctrl.fpos = Math.round(Math.log(2000 / 50) / Math.log(100) * 1000); ctx.ctrl.fine = 0; ctx.syncControls(); }
    },

    update(ctx, dt) {
      const st = ctx.state, p = ctx.params, f = fOf(ctx), U = ctx.ctrl.U, R = ctx.ctrl.R;
      const c = circuit(f, U, R, p);
      st.f = f; st.I = st.on ? c.I : 0; st.phi = c.phi;
      if (st.on && Math.abs(c.phi) < 3 * Math.PI / 180) st.sawPhase = true;
      st.gk.rotation.z = -ctx.ctrl.fpos / 1000 * 5;
      st.pw.material.emissive && st.pw.material.emissive.setHex(st.on ? 0x22c55e : 0x000000);
      const k1 = (st.on ? fmtF(f) : "- - - -") + "|" + (st.on ? "SINUS  " + fr(U, 2) + " V eff" : "ARRÊT");
      if (k1 !== st.gs.last) { st.gs.last = k1; st.gs.redraw(st.on ? fmtF(f) : "- - - -", st.on ? "SINUS   U = " + fr(U, 2) + " V eff" : "ARRÊT"); }
      if (st.rv.last !== String(R)) { st.rv.last = String(R); st.rv.redraw(R + " Ω"); }
      // lecture ampèremètre (bruit + résolution 0,01 mA), rafraîchie 4×/s
      st.mAcc = (st.mAcc || 0) + dt;
      if (st.mAcc > 0.25) {
        st.mAcc = 0;
        st.Iread = st.on ? Math.max(0, st.I * 1000 * (1 + ctx.E.noise(0.0015))) : 0;
        const a = st.on ? fr(st.Iread, st.Iread < 10 ? 3 : 2) + " mA" : "0,000 mA";
        if (a !== st.ms.last) { st.ms.last = a; st.ms.redraw(a, "A~  AUTO"); }
      }
      const ks = [st.on, f.toFixed(1), U, R].join("|");
      if (ks !== st.os.last) { st.os.last = ks; st.os.redraw({ on: st.on, f, U, R, I: c.I, phi: c.phi }); }
    },

    instruments(ctx) {
      const st = ctx.state;
      return [
        { l: "Fréquence GBF f", v: st.on ? fmtF(st.f || 0) : "—", u: "", hl: true },
        { l: "Intensité efficace I", v: st.on ? fr(st.Iread || 0, (st.Iread || 0) < 10 ? 3 : 2) : "0,000", u: "mA", hl: true },
        { l: "Tension efficace U", v: fr(ctx.ctrl.U, 2), u: "V" },
        { l: "Résistance R", v: String(ctx.ctrl.R), u: "Ω" },
        { l: "Composants (nominal)", v: "L ≈ 0,1 H · C ≈ 1 µF", u: "", wide: true }
      ];
    },

    steps: [
      { t: "Allumez le <b>GBF</b> (onglet Réglages) et vérifiez <b>U = 2,00 V</b>.", done: c => !!c.state.everOn },
      { t: "Sélectionnez la résistance <b>R = 47 Ω</b>.", done: c => c.state.everOn && c.ctrl.R === 47 },
      { t: "Balayez la fréquence de <b>100 Hz à 2 kHz</b> et relevez I (au moins 12 points).", done: (c, r) => r.length >= 12 && Math.min(...r.map(x => x.f)) <= 150 && Math.max(...r.map(x => x.f)) >= 1500 },
      { t: "Resserrez les mesures <b>autour du maximum</b> de I (au moins 5 points proches).", done: (c, r) => r.filter(x => Math.abs(x.f / c.params.f0 - 1) <= 0.1).length >= 5 },
      { t: "À l'oscilloscope, observez que u(t) et i(t) sont <b>en phase</b> à la résonance.", done: c => !!c.state.sawPhase },
      { t: "Recommencez avec <b>R = 100 Ω</b> (au moins 8 points).", done: (c, r) => r.filter(x => x.R === 100).length >= 8 },
      { t: "Passez à l'<b>exploitation</b> : f0, bande passante et facteur de qualité Q." }
    ],
    minRows: 14,
    columns: [{ key: "f", label: "f", unit: "Hz", digits: 1 }, { key: "U", label: "U", unit: "V", digits: 2 }, { key: "R", label: "R", unit: "Ω", digits: 0 }, { key: "I", label: "I", unit: "mA", digits: 3 }],

    record(ctx, rows) {
      const st = ctx.state;
      if (!st.on) return { error: "Le GBF est éteint : allumez-le avant de mesurer." };
      const f = Math.round(st.f * 10) / 10;
      if (rows.some(r => Math.abs(r.f - f) < 0.05 && r.R === ctx.ctrl.R)) return { error: "Point déjà relevé à cette fréquence pour R = " + ctx.ctrl.R + " Ω." };
      return { row: { f, U: ctx.ctrl.U, R: ctx.ctrl.R, I: +st.Iread.toFixed(3) } };
    },

    analyze(rows, params) {
      const byR = {}; rows.forEach(r => (byR[r.R] = byR[r.R] || []).push(r));
      const Rs = Object.keys(byR).map(Number).sort((a, b) => byR[b].length - byR[a].length);
      const cols = { 22: "#7c3aed", 47: "#0e3a66", 100: "#ea580c" };
      const main = Rs.length ? byR[Rs[0]].slice().sort((a, b) => a.f - b.f) : [];
      // courbe I/U pour comparer à tension différente : on garde I mesuré (U constant conseillé)
      let f0 = null, Imax = null, f1 = null, f2 = null;
      if (main.length >= 3) {
        let k = 0; main.forEach((r, i) => { if (r.I > main[k].I) k = i; });
        f0 = main[k].f; Imax = main[k].I;
        if (k > 0 && k < main.length - 1) {
          const [a, b, c] = [main[k - 1], main[k], main[k + 1]];
          const den = (a.f - b.f) * (a.f - c.f) * (b.f - c.f);
          if (Math.abs(den) > 1e-9) { const A = (c.f * (b.I - a.I) + b.f * (a.I - c.I) + a.f * (c.I - b.I)) / den, B = (c.f * c.f * (a.I - b.I) + b.f * b.f * (c.I - a.I) + a.f * a.f * (b.I - c.I)) / den; if (A < 0) { const xv = -B / (2 * A); if (xv > a.f && xv < c.f) { f0 = xv; Imax = A * xv * xv + B * xv + (a.I - A * a.f * a.f - B * a.f); } } }
        }
        const lim = Imax / Math.SQRT2;
        for (let i = 1; i < main.length; i++) {
          const a = main[i - 1], b = main[i];
          if (a.I < lim && b.I >= lim && b.f <= f0) f1 = a.f + (lim - a.I) * (b.f - a.f) / (b.I - a.I);
          if (a.I >= lim && b.I < lim && a.f >= f0) f2 = a.f + (a.I - lim) * (b.f - a.f) / (a.I - b.I);
        }
      }
      const df = f1 && f2 ? f2 - f1 : null;
      return {
        plot: {
          xLabel: "Fréquence f (Hz)", yLabel: "Intensité efficace I (mA)", zeroY: true,
          series: Rs.map(R => ({ name: "R = " + R + " Ω", points: byR[R].map(r => [r.f, r.I]), color: cols[R] || "#0e3a66", join: true })),
          vlines: f0 ? [{ x: f0, label: "f0", color: "#dc2626" }].concat(f1 ? [{ x: f1, label: "f1", color: "#13a8bb", row: 1 }] : [], f2 ? [{ x: f2, label: "f2", color: "#13a8bb", row: 1 }] : []) : []
        },
        computed: [
          { label: "Série exploitée", value: Rs[0] || 0, unit: "Ω", digits: 0 },
          { label: "Intensité maximale Imax", value: Imax, unit: "mA", digits: 3 },
          { label: "Imax / √2", value: Imax ? Imax / Math.SQRT2 : null, unit: "mA", digits: 3 },
          { label: "Bande passante Δf = f2 − f1", value: df, unit: "Hz", digits: 1 },
          { label: "Facteur de qualité Q = f0 / Δf", value: df ? f0 / df : null, unit: "", digits: 2 }
        ],
        expected: { label: "Fréquence de résonance f0", value: params.f0, unit: "Hz", digits: 1, tol: 0.02, data: f0 },
        note: "f0 est lue au maximum de la courbe de la série la plus fournie ; la bande passante est mesurée entre les fréquences où I = Imax/√2."
      };
    },
    questions: [
      { id: "q1", label: "1. À la résonance, quel est le déphasage entre u(t) et i(t) ? Décrivez l'oscillogramme observé." },
      { id: "q2", label: "2. Comment évoluent Imax et la bande passante quand R augmente ? Que devient Q ?" },
      { id: "q3", label: "3. Comparez f0 mesurée à 1/(2π√(LC)) avec les valeurs nominales ; commentez l'écart." }
    ],

    tour: [
      { title: "Bienvenue au TP de résonance RLC", text: "Objectif : tracer la courbe de résonance <b>I = f(fréquence)</b> d'un circuit RLC série, en déduire la fréquence de résonance <span class='val'>f0</span>, la bande passante et le facteur de qualité <b>Q</b>.", cam: [[0.2, 1.9, 1.6], [0, 1.0, -0.12]] },
      { title: "Le schéma du montage", text: "Le GBF alimente en série la <b>résistance R</b>, la <b>bobine (L, r)</b> et le <b>condensateur C</b>. L'ampèremètre mesure l'intensité efficace I.", focus: "schema", cam: [[-0.1, 1.9, 0.4], [-0.2, 1.9, -2.5]] },
      { title: "Le générateur basses fréquences", text: "Il délivre une tension sinusoïdale de fréquence réglable de <span class='val'>50 Hz à 5 kHz</span> et de valeur efficace U. Gardez <b>U constante (2,00 V)</b> pendant toute une série.", focus: "gbf", cam: [[-0.3, 1.25, 0.5], [-0.55, 1.0, -0.05]] },
      { title: "La résistance R", text: "Boîte de résistances réglable : <span class='val'>22, 47 ou 100 Ω</span>. La tension à ses bornes est l'image de l'intensité : u_R = R·i.", focus: "resistance", cam: [[-0.05, 1.18, 0.45], [-0.08, 0.98, 0.1]] },
      { title: "La bobine et le condensateur", text: "Valeurs nominales <b>L ≈ 0,1 H</b> (résistance interne r de quelques ohms) et <b>C ≈ 1 µF</b>. Les valeurs exactes sont propres à votre poste : à vous de les retrouver par la mesure !", focus: "bobine", cam: [[0.12, 1.15, 0.42], [0.08, 0.98, 0.1]] },
      { title: "L'ampèremètre", text: "Multimètre en position <b>A~</b> : il affiche l'intensité <b>efficace</b> en mA. C'est la grandeur principale à relever pour chaque fréquence.", focus: "amperemetre", cam: [[0.45, 1.25, 0.72], [0.31, 1.0, 0.3]] },
      { title: "L'oscilloscope", text: "Voie 1 (jaune) : tension du GBF <b>u(t)</b>. Voie 2 (cyan) : <b>u_R(t)</b>, image de i(t). À la résonance, les deux courbes sont <b>en phase</b>.", focus: "oscilloscope", cam: [[0.25, 1.3, 0.25], [0.38, 1.12, -0.32]], onShow: c => { if (!c.state.on) { c.state.on = true; c.state.everOn = true; } } },
      { title: "Onglet Réglages", text: "Réglez la fréquence (curseur grossier + <b>réglage fin</b> pour trouver précisément le maximum), la tension U et la résistance R. Les boutons <b>f → 100 Hz</b> et <b>f → 2 kHz</b> aident au balayage.", panel: "#tab-ctrl", tab: "ctrl" },
      { title: "Instruments en direct", text: "La <b>fréquence</b> affichée par le GBF et l'<b>intensité</b> lue sur l'ampèremètre (surlignées) sont les deux valeurs à relever.", panel: "#instrPanel" },
      { title: "Valeurs à mesurer", text: "Relevez <b>(f, I)</b> de 100 Hz à 2 kHz, en <b>resserrant les points autour du maximum</b>. Faites une série avec R = 47 Ω puis une avec R = 100 Ω. <b>Au moins 14 points</b> au total.", panel: "#tab-meas", tab: "meas" },
      { title: "À vous de jouer !", text: "Les consignes se cochent automatiquement. Relancez la visite à tout moment avec le bouton <b>Visite guidée</b>.", cam: [[0.1, 1.82, 1.5], [0, 1.0, -0.08]], tab: "steps" }
    ]
  };
  window.TP_DEFS[TP.code] = TP;
})();
