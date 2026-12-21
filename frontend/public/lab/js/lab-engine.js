/* ==========================================================================
   Moteur du laboratoire virtuel
   - scène 3D (Three.js), salle de TP, éclairage, caméra orbitale
   - visite guidée animée (caméra + surbrillance + étiquettes)
   - réglages, instruments, consignes auto-cochées
   - tableau de mesures, exploitation graphique, notation, compte rendu
   Chaque TP est décrit dans js/tps/*.js et s'enregistre dans window.TP_DEFS
   ========================================================================== */
(function () {
  "use strict";
  window.TP_DEFS = window.TP_DEFS || {};
  const E = (window.LabEngine = {});
  const $ = s => document.querySelector(s);

  /* ---------- Aléatoire reproductible par séance ---------- */
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  E.gauss = (rng = Math.random) => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  E.noise = sigma => E.gauss() * sigma;
  E.round = (x, step) => Math.round(x / step) * step;

  /* ======================================================================
     Boîte à outils 3D partagée par les TP
     ====================================================================== */
  const H = (E.H = {
    TY: 0.93, // hauteur du plan de travail
    std(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o || {})); },
    metal(color, rough) { return H.std(color, { metalness: 0.9, roughness: rough == null ? 0.3 : rough }); },
    plastic(color, rough) { return H.std(color, { roughness: rough == null ? 0.42 : rough, metalness: 0 }); },
    glass(color, opacity) {
      return new THREE.MeshPhysicalMaterial({ color: color || 0xeaf6ff, transparent: true, opacity: opacity == null ? 0.22 : opacity, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
    },
    basic(color, o) { return new THREE.MeshBasicMaterial(Object.assign({ color }, o || {})); },
    mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; },
    box(w, h, d, mat, x, y, z) { return H.mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z); },
    cyl(rt, rb, h, mat, x, y, z, seg = 32, open = false) { return H.mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat, x, y, z); },
    sphere(r, mat, x, y, z, seg = 32) { return H.mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z); },
    rbox(w, h, d, r, mat) {
      const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      const dd = Math.max(d - 0.01, 0.002);
      const g = new THREE.ExtrudeGeometry(s, { depth: dd, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 6 });
      g.translate(0, 0, -dd / 2);
      return H.mesh(g, mat);
    },
    tube(pts, r, mat, seg = 80) {
      const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
      return H.mesh(new THREE.TubeGeometry(c, seg, r, 8, false), mat);
    },
    canvas(pw, ph) { const c = document.createElement("canvas"); c.width = pw; c.height = ph; return c; },
    /* Écran dynamique (afficheur LCD, oscilloscope...) */
    screen(w, h, pw, ph, draw) {
      const c = H.canvas(pw, ph), g = c.getContext("2d");
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      const scr = { mesh: m, canvas: c, g, tex, last: "", redraw(...a) { draw(g, pw, ph, ...a); tex.needsUpdate = true; } };
      return scr;
    },
    /* Texte imprimé sur un appareil (fond transparent) */
    text(txt, w, h, o = {}) {
      const pw = o.pw || 512, ph = Math.round(pw * h / w), c = H.canvas(pw, ph), g = c.getContext("2d");
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, pw, ph); }
      g.fillStyle = o.color || "#ffffff"; g.font = (o.weight || "700") + " " + Math.round(ph * (o.size || 0.62)) + "px " + (o.font || "Arial, sans-serif");
      g.textAlign = o.align || "center"; g.textBaseline = "middle";
      g.fillText(txt, o.align === "left" ? ph * 0.1 : o.align === "right" ? pw - ph * 0.1 : pw / 2, ph / 2);
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !o.bg, toneMapped: false }));
      return m;
    },
    /* Texture dessinée une fois (graduations, plaques...) */
    tex(pw, ph, draw) {
      const c = H.canvas(pw, ph), g = c.getContext("2d"); draw(g, pw, ph);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
    },
    /* Fond d'afficheur 7 segments */
    lcd(g, W, Hh, lines, o = {}) {
      const grd = g.createLinearGradient(0, 0, 0, Hh); grd.addColorStop(0, o.bg1 || "#0d2a22"); grd.addColorStop(1, o.bg2 || "#07160f");
      g.fillStyle = grd; g.fillRect(0, 0, W, Hh);
      lines.forEach(L => {
        g.fillStyle = L.color || o.color || "#6ff3c6"; g.font = (L.weight || "700") + " " + Math.round(Hh * (L.size || 0.4)) + "px " + (L.font || "'JetBrains Mono', Consolas, monospace");
        g.textAlign = L.align || "right"; g.textBaseline = "middle";
        g.fillText(L.t, L.align === "left" ? W * 0.06 : L.align === "center" ? W / 2 : W * 0.94, Hh * (L.y || 0.5));
      });
    },
    knob(r, h, mat) {
      const g = new THREE.Group();
      const k = H.cyl(r, r * 1.08, h, mat, 0, 0, 0, 28); k.rotation.x = Math.PI / 2; g.add(k);
      const mk = H.box(r * 0.18, r * 0.9, 0.003, H.basic(0xffffff), 0, r * 0.45, h / 2 + 0.001); g.add(mk);
      g.userData.pointer = mk; return g;
    },
    /* Salle : sol, mur, paillasse */
    room(scene, o = {}) {
      const floor = H.mesh(new THREE.PlaneGeometry(40, 40), H.std(0xdfe5ea, { roughness: 0.92 })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; scene.add(floor);
      const tiles = new THREE.GridHelper(40, 40, 0xc3ccd6, 0xc3ccd6); tiles.position.y = 0.002; tiles.material.transparent = true; tiles.material.opacity = 0.5; scene.add(tiles);
      const wall = H.mesh(new THREE.PlaneGeometry(40, 9), H.std(0xeef7f5, { roughness: 0.95 }), 0, 4.5, -2.6); wall.castShadow = false; scene.add(wall);
      const strip = H.box(40, 0.12, 0.04, H.std(0x21cdad, { emissive: 0x0b7d68, emissiveIntensity: 0.35 }), 0, 3.05, -2.58); scene.add(strip);
      const sign = H.text("ENSA SAFI  ·  LABORATOIRE DE PHYSIQUE-CHIMIE", 3.6, 0.22, { color: "#00277a", size: 0.55, pw: 2048 }); sign.position.set(0, 3.35, -2.57); scene.add(sign);
      // paillasse
      const W = o.w || 3.4, D = o.d || 1.5;
      const top = H.box(W, 0.06, D, H.std(0xe6e9ed, { roughness: 0.38 }), 0, H.TY - 0.03, 0); scene.add(top);
      const edge = H.box(W + 0.01, 0.025, D + 0.01, H.std(0x00277a, { roughness: 0.6 }), 0, H.TY - 0.07, 0); scene.add(edge);
      const cab = H.box(W - 0.1, H.TY - 0.12, D - 0.12, H.std(0x1d4fbf, { roughness: 0.7 }), 0, (H.TY - 0.12) / 2, 0); scene.add(cab);
      for (let i = -1; i <= 1; i += 2) {
        const h1 = H.box(0.3, 0.02, 0.02, H.metal(0xb8c2cc), i * W / 4, H.TY - 0.25, D / 2 - 0.05); scene.add(h1);
      }
      const back = H.box(W, 0.5, 0.05, H.std(0x00277a), 0, H.TY + 0.25, -D / 2 + 0.025); scene.add(back);
      for (let i = 0; i < 4; i++) { const s = H.rbox(0.08, 0.1, 0.02, 0.01, H.plastic(0xf2f2f2)); s.position.set(-1.2 + i * 0.8, H.TY + 0.32, -D / 2 + 0.06); scene.add(s); const hole = H.cyl(0.008, 0.008, 0.01, H.basic(0x222222), -1.2 + i * 0.8, H.TY + 0.33, -D / 2 + 0.075); hole.rotation.x = Math.PI / 2; scene.add(hole); }
      return { top };
    }
  });

  /* ======================================================================
     Démarrage de la page laboratoire
     ====================================================================== */
  E.boot = function () {
    const me = Store.require("etudiant");
    const sid = new URLSearchParams(location.search).get("s");
    const session = Store.session(sid);
    if (!session || session.user !== me.login) { window.top.location.replace("/"); return; }
    if (session.status !== "en_cours") { window.top.location.replace("/"); return; }
    const tp = window.TP_DEFS[session.tp];
    const info = findTP(session.tp);
    if (!tp) { $("#loader").innerHTML = '<div style="text-align:center"><b>Simulation non disponible</b><p>Ce TP sera développé dans un prochain lot.</p><a class="btn btn-gold" href="etudiant.html" style="margin-top:14px">Retour</a></div>'; return; }

    $("#tpCode").textContent = session.tp + " · " + findModule(info.module).nom;
    $("#tpTitle").textContent = info.titre;
    $("#who").textContent = me.nom;
    $("#when").textContent = U.dateFr(session.date) + " · " + session.heure;
    document.title = session.tp + " — Laboratoire Virtuel · ENSA Safi";

    // paramètres propres à la séance
    const rng = mulberry32(hashStr(session.id));
    if (!session.params) { session.params = tp.params(rng); Store.saveSession(session); }
    session.stepsDone = session.stepsDone || [];

    /* ---------- Rendu 3D ---------- */
    const vp = $("#viewport");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
    } catch (e) {
      $("#loader").innerHTML = '<div style="text-align:center;max-width:420px"><b>WebGL indisponible</b><p style="margin-top:8px;font-size:14px;color:#9fb4c9">Votre navigateur ne permet pas l\'affichage 3D. Activez l\'accélération matérielle ou utilisez Chrome / Edge / Firefox récent.</p></div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    vp.insertBefore(renderer.domElement, vp.firstChild);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xeaf7f4, 7, 16);
    scene.background = new THREE.Color(0xeaf7f4);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.01, 60);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.minDistance = 0.25; controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI * 0.49;

    scene.add(new THREE.HemisphereLight(0xf2f7ff, 0x9fb0c4, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 1.25);
    sun.position.set(2.2, 4.5, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    scene.add(sun);
    const fill = new THREE.PointLight(0x9fd3ff, 0.45, 8); fill.position.set(-2.5, 2.4, 1.5); scene.add(fill);
    const warm = new THREE.PointLight(0xffd7a0, 0.3, 6); warm.position.set(2, 1.8, 2); scene.add(warm);

    const beforeRoom = new Set(scene.children); H.room(scene, tp.room);
    const roomObjects = scene.children.filter(x => !beforeRoom.has(x));

    /* ---------- Contexte partagé avec le TP ---------- */
    const ctx = {
      THREE, H, E, scene, camera, controls, renderer, roomObjects, session, params: session.params,
      objects: {}, state: {}, ctrl: {}, time: 0,
      toast: U.toast,
      labels: [],
      addLabel(key, text, obj, offset) {
        const el = document.createElement("div"); el.className = "lbl3d"; el.textContent = text; $("#labels").appendChild(el);
        ctx.labels.push({ key, el, obj, off: new THREE.Vector3(...(offset || [0, 0.1, 0])) });
      },
      reg(key, obj, label, offset) { ctx.objects[key] = obj; if (label) ctx.addLabel(key, label, obj, offset); return obj; }
    };
    (tp.controls || []).forEach(c => { ctx.ctrl[c.id] = session.ctrl?.[c.id] ?? c.value; });
    tp.build(ctx);
    window.EduBridge?.restore(ctx);

    /* ---------- Caméra ---------- */
    const camAnim = { active: false };
    function setCam(pos, target) { camera.position.set(...pos); controls.target.set(...target); controls.update(); }
    function fly(pos, target, dur = 1.4) {
      camAnim.active = true; camAnim.start = performance.now(); camAnim.dur = dur;
      camAnim.p0 = camera.position.clone(); camAnim.t0 = controls.target.clone();
      camAnim.p1 = new THREE.Vector3(...pos); camAnim.t1 = new THREE.Vector3(...target);
    }
    E.fly = fly;
    setCam(tp.camera.pos, tp.camera.target);
    controls.addEventListener("start", () => { camAnim.active = false; });

    function resize() {
      const r = vp.getBoundingClientRect(); if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(vp); resize();

    /* ---------- Surbrillance ---------- */
    let focusKey = null;
    function setEmissive(obj, on, k) {
      if (!obj) return;
      obj.traverse(o => {
        if (!o.isMesh) return;
        [].concat(o.material).forEach(m => {
          if (!m || !m.emissive) return;
          if (!m.userData.e0) m.userData.e0 = { c: m.emissive.getHex(), i: m.emissiveIntensity };
          if (on) { m.emissive.setHex(0xf2b31b); m.emissiveIntensity = k; }
          else { m.emissive.setHex(m.userData.e0.c); m.emissiveIntensity = m.userData.e0.i; }
        });
      });
    }
    function focus(key) {
      if (focusKey && ctx.objects[focusKey]) setEmissive(ctx.objects[focusKey], false);
      focusKey = key;
      ctx.labels.forEach(l => l.el.classList.toggle("focus", l.key === key));
    }

    /* ---------- Étiquettes ---------- */
    const tmpV = new THREE.Vector3();
    function updateLabels() {
      const r = vp.getBoundingClientRect();
      ctx.labels.forEach(l => {
        l.obj.getWorldPosition(tmpV); tmpV.add(l.off); tmpV.project(camera);
        const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
        l.el.style.display = vis ? "" : "none";
        if (vis) { l.el.style.left = ((tmpV.x + 1) / 2 * r.width) + "px"; l.el.style.top = ((1 - tmpV.y) / 2 * r.height) + "px"; }
      });
    }
    let labelsOn = true;
    $("#btnLabels").onclick = () => { labelsOn = !labelsOn; $("#labels").classList.toggle("off", !labelsOn); };
    $("#btnView").onclick = () => fly(tp.camera.pos, tp.camera.target, 1);
    $("#btnFull").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else vp.requestFullscreen && vp.requestFullscreen(); };

    /* ---------- Onglets ---------- */
    function tab(name) {
      document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === name));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("on", p.id === "tab-" + name));
    }
    document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => tab(b.dataset.tab));

    /* ---------- Réglages ---------- */
    const ctrlBox = $("#controls");
    (tp.controls || []).forEach(c => {
      const d = document.createElement("div"); d.className = "ctrl"; d.dataset.id = c.id;
      const fmt = v => c.format ? c.format(v, ctx) : v + (c.unit ? " " + c.unit : "");
      if (c.type === "seg") {
        d.innerHTML = '<div class="ctrl-head"><span>' + c.label + '</span></div><div class="seg">' + c.options.map(o => '<button data-v="' + o.v + '">' + o.l + "</button>").join("") + "</div>";
        const sync = () => d.querySelectorAll("button").forEach(b => b.classList.toggle("on", String(ctx.ctrl[c.id]) === b.dataset.v));
        d.querySelectorAll("button").forEach(b => b.onclick = () => {
          if (d.classList.contains("disabled")) return U.toast(c.lockMsg || "Réglage indisponible pour l'instant.", "warn");
          const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; ctx.ctrl[c.id] = v; sync(); tp.onControl && tp.onControl(ctx, c.id, v);
        });
        sync(); d._sync = sync;
      } else {
        d.innerHTML = '<div class="ctrl-head"><span>' + c.label + "</span><output></output></div>" +
          '<input type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '">' +
          '<div class="ctrl-range-lbl"><span>' + (c.minLbl || fmt(c.min)) + "</span><span>" + (c.maxLbl || fmt(c.max)) + "</span></div>";
        const inp = d.querySelector("input"), out = d.querySelector("output");
        const numeric=document.createElement("input");numeric.type="number";numeric.min=c.min;numeric.max=c.max;numeric.step=c.step;numeric.setAttribute("aria-label",c.label+" (valeur précise)");numeric.style.cssText="width:100%;padding:6px;margin-top:7px;background:#14283b;color:#dce7ed;border:1px solid #385169;border-radius:5px";d.appendChild(numeric);
        const sync = () => { inp.value = ctx.ctrl[c.id]; numeric.value=ctx.ctrl[c.id]; out.textContent = fmt(ctx.ctrl[c.id]); };
        numeric.onchange=()=>{if(numeric.value===""||!Number.isFinite(+numeric.value)){numeric.value=ctx.ctrl[c.id];return;}inp.value=Math.max(c.min,Math.min(c.max,+numeric.value));inp.oninput();numeric.value=ctx.ctrl[c.id];};
        inp.oninput = () => { numeric.value=inp.value;ctx.ctrl[c.id] = +inp.value; out.textContent = fmt(+inp.value); tp.onControl && tp.onControl(ctx, c.id, +inp.value); };
        sync(); d._sync = sync;
      }
      ctrlBox.appendChild(d);
    });
    E.syncControls = () => ctrlBox.querySelectorAll(".ctrl").forEach(d => d._sync && d._sync());
    ctx.syncControls = E.syncControls;

    const actBox = $("#actions");
    (tp.actions || []).forEach(a => {
      const b = document.createElement("button"); b.className = "btn " + (a.cls || "btn-ghost") + (a.full ? " full" : ""); b.dataset.id = a.id;
      b.onclick = () => { tp.onAction(ctx, a.id); refreshUI(); };
      actBox.appendChild(b);
    });

    function refreshUI() {
      (tp.controls || []).forEach(c => {
        const d = ctrlBox.querySelector('[data-id="' + c.id + '"]');
        const dis = c.disabled ? !!c.disabled(ctx) : false;
        d.classList.toggle("disabled", dis); const i = d.querySelector("input"); d.querySelectorAll("input").forEach(input=>input.disabled=dis);
        if (c.format && i) d.querySelector("output").textContent = c.format(ctx.ctrl[c.id], ctx);
      });
      (tp.actions || []).forEach(a => {
        const b = actBox.querySelector('[data-id="' + a.id + '"]');
        const lbl = typeof a.label === "function" ? a.label(ctx) : a.label;
        if (b.textContent !== lbl) b.textContent = lbl;
        b.disabled = a.disabled ? !!a.disabled(ctx) : false;
      });
    }

    /* ---------- Instruments ---------- */
    const instBox = $("#instruments");
    let instCount = -1;
    function refreshInstruments() {
      const list = tp.instruments(ctx);
      if (list.length !== instCount) {
        instCount = list.length;
        instBox.innerHTML = list.map((x, i) => '<div class="instr-cell" data-i="' + i + '"><div class="l"></div><div class="v"></div></div>').join("");
      }
      list.forEach((x, i) => {
        const c = instBox.children[i];
        c.className = "instr-cell" + (x.hl ? " hl" : "") + (x.wide ? " wide" : "");
        c.firstChild.textContent = x.l;
        const html = U.esc(x.v) + (x.u ? "<small>" + U.esc(x.u) + "</small>" : "");
        if (c.lastChild.innerHTML !== html) c.lastChild.innerHTML = html;
      });
    }

    /* ---------- Consignes ---------- */
    const stepsBox = $("#steps");
    stepsBox.innerHTML = tp.steps.map((s, i) => '<div class="step-item" data-i="' + i + '"><span class="ck">' + (i + 1) + "</span><span>" + s.t + "</span></div>").join("");
    function refreshSteps() {
      let changed = false;
      tp.steps.forEach((s, i) => { if (!session.stepsDone[i] && s.done && s.done(ctx, session.rows)) { session.stepsDone[i] = true; changed = true; U.toast("Étape " + (i + 1) + " validée ✓", "success", 1800); } });
      const cur = tp.steps.findIndex((s, i) => !session.stepsDone[i]);
      stepsBox.querySelectorAll(".step-item").forEach((el, i) => {
        el.classList.toggle("done", !!session.stepsDone[i]); el.classList.toggle("current", i === cur);
        el.querySelector(".ck").textContent = session.stepsDone[i] ? "✓" : i + 1;
      });
      if (changed) Store.saveSession(session);
    }

    /* ---------- Mesures ---------- */
    const minRows = tp.minRows || 5;
    function renderTable(flashLast) {
      const cols = tp.columns;
      $("#mtable").innerHTML = "<tr><th>#</th>" + cols.map(c => "<th>" + c.label + (c.unit ? "<small>" + c.unit + "</small>" : "") + "</th>").join("") + "<th></th></tr>" +
        (session.rows.length ? session.rows.map((r, i) => '<tr class="' + (flashLast && i === session.rows.length - 1 ? "new" : "") + '"><td>' + (i + 1) + "</td>" +
          cols.map(c => "<td>" + (typeof r[c.key] === "number" ? U.fmt(r[c.key], c.digits ?? 2) : U.esc(r[c.key] ?? "—")) + "</td>").join("") +
          '<td><button class="del" data-del="' + r.id + '" title="Supprimer">×</button></td></tr>').join("")
          : '<tr><td colspan="' + (cols.length + 2) + '" style="padding:22px;color:var(--text-3);font-family:var(--font)">Aucune mesure enregistrée.<br>Réalisez la manipulation puis cliquez sur « Enregistrer la mesure ».</td></tr>');
      $("#mtable").querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
        session.rows = session.rows.filter(r => r.id !== b.dataset.del); Store.saveSession(session); renderTable();
      });
      $("#nRows").textContent = session.rows.length;
      const ok = session.rows.length >= minRows;
      $("#mCount").innerHTML = ok ? "<b>" + session.rows.length + "</b> mesures — vous pouvez passer à l'exploitation." : "<b>" + session.rows.length + " / " + minRows + "</b> mesures minimum avant l'exploitation";
      $("#btnAnalyse").disabled = !ok;
      if (flashLast) { const w = $("#tab-meas"); w.scrollTop = w.scrollHeight; }
    }
    $("#btnRecord").onclick = () => {
      const res = tp.record(ctx, session.rows);
      if (!res || res.error) { U.toast(res ? res.error : "Mesure impossible.", "warn", 3800); return; }
      res.row.id = U.uid(); res.row.recordedAt = Date.now();
      session.rows.push(res.row); Store.saveSession(session);
      renderTable(true); refreshSteps();
      U.toast(res.msg || "Mesure n° " + session.rows.length + " enregistrée.", "success", 2000);
      if (!$("#tab-meas").classList.contains("on")) tab("meas");
    };

    /* ---------- Visite guidée ---------- */
    let tourI = -1, glowEl = null;
    function tourShow(i) {
      tourI = i; const s = tp.tour[i];
      $("#tour").classList.add("show");
      $("#tourTitle").textContent = s.title;
      $("#tourText").innerHTML = s.text;
      $("#tourCount").textContent = (i + 1) + " / " + tp.tour.length;
      $("#tourBar").style.width = ((i + 1) / tp.tour.length * 100) + "%";
      $("#tourDots").innerHTML = tp.tour.map((_, k) => '<i class="' + (k === i ? "on" : "") + '"></i>').join("");
      $("#tourPrev").disabled = i === 0;
      $("#tourNext").textContent = i === tp.tour.length - 1 ? "Commencer le TP" : "Suivant";
      $("#tourSkip").style.display = session.tourDone ? "" : "none";
      focus(s.focus || null);
      if (s.cam) fly(s.cam[0], s.cam[1], s.dur || 1.5);
      if (glowEl) glowEl.classList.remove("tour-glow");
      glowEl = null;
      if (s.tab) tab(s.tab);
      if (s.panel) { glowEl = $(s.panel); glowEl && glowEl.classList.add("tour-glow"); }
      if (s.onShow) s.onShow(ctx);
    }
    function tourEnd() {
      $("#tour").classList.remove("show"); focus(null);
      if (glowEl) glowEl.classList.remove("tour-glow"); glowEl = null;
      tourI = -1;
      if (!session.tourDone) { session.tourDone = true; Store.saveSession(session); }
      tab("steps"); fly(tp.camera.pos, tp.camera.target, 1.2);
      U.toast("À vous de jouer : suivez les consignes et utilisez l'onglet Réglages.", "info", 4200);
    }
    $("#tourNext").onclick = () => tourI < tp.tour.length - 1 ? tourShow(tourI + 1) : tourEnd();
    $("#tourPrev").onclick = () => tourI > 0 && tourShow(tourI - 1);
    $("#tourSkip").onclick = tourEnd;
    $("#btnTour").onclick = () => tourShow(0);
    addEventListener("keydown", e => {
      if (tourI < 0 || /input|textarea/i.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "Enter") $("#tourNext").click();
      if (e.key === "ArrowLeft") $("#tourPrev").click();
      if (e.key === "Escape" && session.tourDone) tourEnd();
    });

    /* ---------- Chronomètre de séance ---------- */
    const t0 = Date.now(), base = session.timeSpent || 0;
    const spent = () => base + (Date.now() - t0) / 1000;
    function tick() { const s = Math.floor(spent()); $("#timer").textContent = (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
    setInterval(tick, 1000); tick();
    function persist() { session.timeSpent = spent(); window.EduBridge?.capture(ctx); Store.saveSession(session); }
    setInterval(persist, 15000);
    addEventListener("beforeunload", () => { if (session.status === "en_cours") persist(); });
    $("#quit").onclick = async () => { persist(); if(await EduBridge.flush()) window.top.location.href="/app"; };

    /* ---------- Exploitation ---------- */
    let an = null;
    function openAnalysis() {
      an = tp.analyze(session.rows, session.params);
      $("#anSub").textContent = session.rows.length + " mesures · " + info.titre;
      $("#anOverlay").classList.add("show");
      setTimeout(() => { Plot.draw($("#anChart"), an.plot, {dark:true}); document.querySelector("#extraPlots")?.remove(); if(an.extraPlots?.length){const box=document.createElement("div");box.id="extraPlots";$("#anChart").parentElement.parentElement.appendChild(box);an.extraPlots.forEach(spec=>{const canvas=document.createElement("canvas");canvas.style.cssText="width:100%;height:280px;margin-top:16px";box.appendChild(canvas);Plot.draw(canvas,spec,{dark:true});});} }, 40);
      $("#anNote").innerHTML = an.note || "";
      $("#anComputed").innerHTML = an.computed.map(c => '<div class="res-item"><span>' + U.esc(c.label) + "</span><b>" + U.fmt(c.value, c.digits ?? 3) + " " + U.esc(c.unit || "") + "</b></div>").join("");
      $("#anResLbl").textContent = "Votre résultat : " + an.expected.label;
      $("#anUnit").textContent = an.expected.unit;
      $("#anResult").value = session.result != null ? session.result : "";
      $("#anQuestions").innerHTML = (tp.questions || []).map(q => '<div class="field"><label>' + U.esc(q.label) + '</label><textarea class="input" data-q="' + q.id + '" style="min-height:70px" placeholder="' + U.esc(q.ph || "Votre réponse…") + '">' + U.esc((session.answers || {})[q.id] || "") + "</textarea></div>").join("");
      $("#anConcl").value = session.conclusion || "";
    }
    function saveDraft() {
      const v = parseFloat(String($("#anResult").value).replace(",", "."));
      session.result = isNaN(v) ? null : v;
      session.answers = {}; document.querySelectorAll("[data-q]").forEach(t => session.answers[t.dataset.q] = t.value.trim());
      session.conclusion = $("#anConcl").value.trim();
      Store.saveSession(session);
    }
    $("#btnAnalyse").onclick = openAnalysis;
    $("#anClose").onclick = $("#anBack").onclick = () => { saveDraft(); $("#anOverlay").classList.remove("show"); };
    $("#anOverlay").addEventListener("input", saveDraft);

    function score() {
      const nSteps = tp.steps.length;
      const done = tp.steps.filter((_, i) => session.stepsDone[i]).length;
      const mes = 6 * Math.min(1, done / nSteps) * Math.min(1, session.rows.length / minRows);
      const tol = an.expected.tol;
      const sc = (val, ref) => { if (val == null || !ref) return 0; const e = Math.abs(val - ref) / Math.abs(ref); return e <= tol ? 8 : e <= 4 * tol ? 8 * (1 - (e - tol) / (3 * tol)) : 0; };
      const res = Math.max(sc(session.result, an.expected.value), 0.85 * sc(session.result, an.expected.data));
      const txt = Object.values(session.answers || {}).join(" ").length + (session.conclusion || "").length;
      const red = 6 * Math.min(1, txt / ((tp.questions || []).length * 110 + 180));
      const tot = Math.round((mes + res + red) * 4) / 4;
      return { total: Math.min(20, tot), mesures: mes, resultat: res, redaction: red };
    }
    $("#anSubmit").onclick = async () => {
      saveDraft();
      if (session.result == null) { U.toast("Saisissez votre résultat final avant de soumettre.", "warn"); $("#anResult").focus(); return; }
      if ((session.conclusion || "").length < 30) { U.toast("Rédigez une conclusion (au moins quelques phrases).", "warn"); $("#anConcl").focus(); return; }
      if (!confirm("Soumettre définitivement votre compte rendu ? Vous ne pourrez plus le modifier, sauf si l'enseignant le rouvre.")) return;
      session.stepsDone[tp.steps.length - 1] = true;
      let s = score();
      Object.assign(session, { status: "rendu", submittedAt: Date.now(), scoreAuto: s.total, scoreDetail: { mesures: s.mesures, resultat: s.resultat, redaction: s.redaction }, timeSpent: spent() });
      $("#anSubmit").disabled=true;
      try { const saved=await EduBridge.submit(session); Object.assign(session,saved); s={total:saved.scoreAuto,...saved.scoreDetail}; } catch(e) {session.status="en_cours";U.toast(e.message,"warn",6000);$("#anSubmit").disabled=false;return;}
      $("#anSubmit").disabled=false;
      $("#anOverlay").classList.remove("show");
      const C = 2 * Math.PI * 64, pct = s.total / 20;
      $("#ring").innerHTML = '<svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="none" stroke="#edf1f6" stroke-width="12"/><circle cx="75" cy="75" r="64" fill="none" stroke="' + (pct >= .5 ? "#16a34a" : "#d97706") + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" style="transition:stroke-dashoffset 1.2s ease"/></svg><div class="lbl"><div><b>' + U.fmt(s.total, 1) + "</b><span>/ 20</span></div></div>";
      setTimeout(() => { const c = $("#ring").querySelectorAll("circle")[1]; c.style.strokeDashoffset = C * (1 - pct); }, 80);
      const line = (l, v, m) => '<div class="score-line"><span>' + l + "</span><b>" + U.fmt(v, 1) + " / " + m + '</b><div class="progress"><i style="width:' + (v / m * 100) + '%;background:var(--cyan)"></i></div></div>';
      $("#scoreLines").innerHTML = line("Démarche et mesures", s.mesures, 6) + line("Résultat (" + an.expected.label + ")", s.resultat, 8) + line("Questions et conclusion", s.redaction, 6);
      $("#doneOverlay").classList.add("show");
      $("#doneReport").onclick = () => Report.open(session);
    };

    /* ---------- Boucle d'animation ---------- */
    const clock = new THREE.Clock();
    let acc = 0, accS = 0, frames = 0;
    renderTable(); refreshUI(); refreshInstruments(); refreshSteps();
    function loop() {
      
      const dt = Math.min(clock.getDelta(), 0.05);
      ctx.time += dt;
      try { tp.update(ctx, dt); window.EduXR?.update(ctx,dt); } catch (e) { console.error(e); }
      if (camAnim.active) {
        const k = Math.min(1, (performance.now() - camAnim.start) / 1000 / camAnim.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
        if (k >= 1) camAnim.active = false;
      }
      if(!renderer.xr.isPresenting) controls.update();
      if (focusKey && ctx.objects[focusKey]) setEmissive(ctx.objects[focusKey], true, 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(ctx.time * 5)));
      updateLabels();
      acc += dt; accS += dt;
      if (acc > 0.1) { acc = 0; refreshInstruments(); refreshUI(); }
      if (accS > 0.4) { accS = 0; refreshSteps(); }
      renderer.render(scene, camera);
      if (++frames === 3) {
        $("#loader").classList.add("hide");
        if (!session.tourDone) setTimeout(() => tourShow(0), 500);
        else tab(session.rows.length ? "meas" : "steps");
      }
    }
    renderer.setAnimationLoop(loop);
    window.EduXR?.init(ctx,tp);
    E.ctx = ctx; // utile pour le débogage
  };
})();
