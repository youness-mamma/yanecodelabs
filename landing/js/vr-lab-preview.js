/* ==========================================================================
   YaneCode 3D & VR Labs — Simulateur 3D & Vue Étudiant VR (Three.js r149)
   ========================================================================== */
(function () {
  "use strict";

  const TY = 0.93;
  const fr = (val, digits) => Number(val).toFixed(digits).replace(".", ",");

  const TP_CONFIG = {
    pendule: {
      min: 0.25,
      max: 1.15,
      step: 0.05,
      value: 0.55,
      labelFr: "Longueur du fil L",
      labelEn: "Pendulum length L",
      unit: "m",
      digits: 2,
      primaryFr: "Période mesurée T",
      primaryEn: "Measured period T",
      secondaryFr: "Longueur réglée L",
      secondaryEn: "Selected length L",
      camDesktop: [0.95, 1.56, 1.32],
      targetDesktop: [0, 1.16, 0],
      camVr: [0.0, 1.50, 1.12],
      targetVr: [0.05, 1.15, 0]
    },
    rlc: {
      min: 60,
      max: 320,
      step: 5,
      value: 160,
      labelFr: "Fréquence GBF f",
      labelEn: "Generator freq. f",
      unit: "Hz",
      digits: 0,
      primaryFr: "Courant efficace I",
      primaryEn: "RMS current I",
      secondaryFr: "Fréquence réglée f",
      secondaryEn: "Selected freq. f",
      camDesktop: [0.75, 1.55, 1.25],
      targetDesktop: [0, 1.04, 0],
      camVr: [0.0, 1.48, 1.16],
      targetVr: [0, 1.03, 0]
    },
    snell: {
      min: 5,
      max: 75,
      step: 1,
      value: 35,
      labelFr: "Angle d'incidence i",
      labelEn: "Incidence angle i",
      unit: "°",
      digits: 0,
      primaryFr: "Angle réfracté r",
      primaryEn: "Refracted angle r",
      secondaryFr: "Incidence réglée i",
      secondaryEn: "Incidence angle i",
      camDesktop: [0.52, 1.52, 0.88],
      targetDesktop: [0, 0.98, 0],
      camVr: [0.0, 1.46, 0.84],
      targetVr: [0.04, 0.98, 0]
    }
  };

  const state = {
    tp: "pendule",
    paramVal: TP_CONFIG.pendule.value,
    vrMode: false,
    paused: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    lang: "fr",
    visible: true,
    pointerX: 0,
    pointerY: 0,
    simTime: 0,
    measuresCount: 0,
    stepsDone: { vr: false, adjust: false, measure: false, switch: false },
    initialTpVisited: "pendule"
  };

  let renderer, scene, camera, controls;
  let tpGroup, vrControllersGroup;
  let penduleRig, penduleBob, penduleRod, penduleLcd;
  let rlcOscScreen, rlcKnob;
  let snellLaserArm, snellIncBeam, snellRefBeam, snellLcd;
  let activeRayLeft, activeRayRight;
  let onStateChangeCallback = null;

  const canvas = document.getElementById("vrLabCanvas");
  const viewportWrap = document.getElementById("viewportWrap");
  const fallbackEl = document.getElementById("vrFallback");

  function setCanvasSize() {
    if (!renderer || !camera || !viewportWrap) return;
    const w = viewportWrap.clientWidth;
    const h = viewportWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function makeScreenTexture(pw, ph, drawFn) {
    const c = document.createElement("canvas");
    c.width = pw;
    c.height = ph;
    const ctx = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return {
      tex,
      redraw(...args) {
        drawFn(ctx, pw, ph, ...args);
        tex.needsUpdate = true;
      }
    };
  }

  function buildLabRoom() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ color: 0x101d2e, roughness: 0.92 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(24, 24, 0x1f3a56, 0x162a40);
    grid.position.y = 0.002;
    scene.add(grid);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 6),
      new THREE.MeshStandardMaterial({ color: 0x0b1829, roughness: 0.95 })
    );
    wall.position.set(0, 3, -2.1);
    scene.add(wall);

    const cyanStrip = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.06, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x13a8bb, emissive: 0x0d7988, emissiveIntensity: 0.85 })
    );
    cyanStrip.position.set(0, 2.35, -2.08);
    scene.add(cyanStrip);

    // Paillasse laboratoire (hauteur 0.93 m)
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.055, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xc5d0de, roughness: 0.45, metalness: 0.06 })
    );
    benchTop.position.set(0, TY - 0.0275, 0);
    benchTop.receiveShadow = true;
    benchTop.castShadow = true;
    scene.add(benchTop);

    const benchEdge = new THREE.Mesh(
      new THREE.BoxGeometry(2.62, 0.02, 1.27),
      new THREE.MeshStandardMaterial({ color: 0x223244, roughness: 0.6 })
    );
    benchEdge.position.set(0, TY - 0.065, 0);
    scene.add(benchEdge);

    const benchBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, TY - 0.08, 1.12),
      new THREE.MeshStandardMaterial({ color: 0x293b50, roughness: 0.7 })
    );
    benchBase.position.set(0, (TY - 0.08) / 2, 0);
    benchBase.castShadow = true;
    benchBase.receiveShadow = true;
    scene.add(benchBase);
  }

  function buildVRControllers() {
    vrControllersGroup = new THREE.Group();
    vrControllersGroup.visible = false;

    const handleMat = new THREE.MeshStandardMaterial({ color: 0x00277a, roughness: 0.4, metalness: 0.2 });
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x21cdad, emissive: 0x21cdad, emissiveIntensity: 0.45, roughness: 0.3 });
    const rayMat = new THREE.MeshBasicMaterial({ color: 0x21cdad, transparent: true, opacity: 0.65 });

    [-1, 1].forEach((side) => {
      const ctrl = new THREE.Group();
      ctrl.position.set(side * 0.25, 1.24, 0.74);
      ctrl.rotation.x = -0.32;
      ctrl.rotation.y = side * 0.14;

      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.11, 16), handleMat);
      ctrl.add(grip);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 12, 28), ringMat);
      ring.position.set(0, 0.045, -0.02);
      ring.rotation.x = Math.PI / 2.4;
      ctrl.add(ring);

      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.72, 8), rayMat);
      ray.rotation.x = Math.PI / 2;
      ray.position.set(0, 0.04, -0.38);
      ctrl.add(ray);

      if (side === -1) activeRayLeft = ctrl;
      else activeRayRight = ctrl;

      vrControllersGroup.add(ctrl);
    });

    scene.add(vrControllersGroup);
  }

  function buildPenduleScene() {
    tpGroup.clear();
    const metal = new THREE.MeshStandardMaterial({ color: 0xbac6d4, metalness: 0.85, roughness: 0.24 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1f2d3d, roughness: 0.5 });

    // Socle & potence
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.22), dark);
    base.position.set(0, TY + 0.012, -0.04);
    base.castShadow = true;
    tpGroup.add(base);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 18), metal);
    post.position.set(-0.12, TY + 0.47, -0.04);
    post.castShadow = true;
    tpGroup.add(post);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 16), metal);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.02, TY + 0.91, -0.04);
    tpGroup.add(arm);

    // Rapporteur gradué
    const prot = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 32, Math.PI, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5, side: THREE.DoubleSide })
    );
    prot.position.set(0.04, TY + 0.9, -0.045);
    tpGroup.add(prot);

    // Pendule mobile
    penduleRig = new THREE.Group();
    penduleRig.position.set(0.04, TY + 0.9, -0.03);
    tpGroup.add(penduleRig);

    penduleRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.003, 0.003, 1, 10),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.3 })
    );
    penduleRig.add(penduleRod);

    penduleBob = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 28, 24),
      new THREE.MeshStandardMaterial({ color: 0x21cdad, metalness: 0.55, roughness: 0.24 })
    );
    penduleBob.castShadow = true;
    penduleRig.add(penduleBob);

    // Barrière optique
    const gate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.06), dark);
    gate.position.set(0.04, TY + 0.04, -0.03);
    tpGroup.add(gate);

    // Chronomètre LCD numérique
    const chronoBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.14), new THREE.MeshStandardMaterial({ color: 0x33465d, roughness: 0.45 }));
    chronoBox.position.set(0.36, TY + 0.055, 0.08);
    chronoBox.rotation.y = -0.3;
    chronoBox.castShadow = true;
    tpGroup.add(chronoBox);

    penduleLcd = makeScreenTexture(320, 128, (g, w, h, periodStr) => {
      g.fillStyle = "#082219";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#13a8bb";
      g.lineWidth = 4;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = "#5ef2be";
      g.font = "bold 46px monospace";
      g.textAlign = "center";
      g.fillText(periodStr, w / 2, 72);
      g.fillStyle = "#9ae6d4";
      g.font = "bold 18px sans-serif";
      g.fillText("CHRONO VR · 10T", w / 2, 108);
    });

    const lcdMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.19, 0.078),
      new THREE.MeshBasicMaterial({ map: penduleLcd.tex })
    );
    lcdMesh.position.set(0, 0.005, 0.071);
    chronoBox.add(lcdMesh);
    updatePenduleGeometry();
  }

  function updatePenduleGeometry() {
    if (!penduleRod || !penduleBob) return;
    const L = Math.min(0.78, Math.max(0.22, state.paramVal * 0.68));
    penduleRod.scale.set(1, L, 1);
    penduleRod.position.y = -L / 2;
    penduleBob.position.y = -L;
    if (penduleLcd) {
      const T = 2 * Math.PI * Math.sqrt(state.paramVal / 9.81);
      penduleLcd.redraw(fr(T, 3) + " s");
    }
  }

  function buildRLCScene() {
    tpGroup.clear();
    const housingMat = new THREE.MeshStandardMaterial({ color: 0xd6dde6, roughness: 0.42 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d2c3f, roughness: 0.48 });

    // GBF gauche
    const gbf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.24), housingMat);
    gbf.position.set(-0.42, TY + 0.07, 0.02);
    gbf.rotation.y = 0.22;
    gbf.castShadow = true;
    tpGroup.add(gbf);

    const gbfFace = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.01), darkMat);
    gbfFace.position.set(0, 0, 0.121);
    gbf.add(gbfFace);

    rlcKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0x21cdad, roughness: 0.35 }));
    rlcKnob.rotation.x = Math.PI / 2;
    rlcKnob.position.set(0.08, 0, 0.132);
    gbf.add(rlcKnob);

    // Plaque RLC centrale
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.18), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 }));
    board.position.set(0.0, TY + 0.008, 0.1);
    board.castShadow = true;
    tpGroup.add(board);

    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.085, 24), new THREE.MeshStandardMaterial({ color: 0x00277a, metalness: 0.6, roughness: 0.28 }));
    coil.rotation.z = Math.PI / 2;
    coil.position.set(0, TY + 0.048, 0.1);
    coil.castShadow = true;
    tpGroup.add(coil);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.025), new THREE.MeshStandardMaterial({ color: 0x21cdad, roughness: 0.4 }));
    cap.position.set(0.1, TY + 0.04, 0.1);
    tpGroup.add(cap);

    // Oscilloscope droite
    const osc = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.26), darkMat);
    osc.position.set(0.42, TY + 0.11, -0.02);
    osc.rotation.y = -0.24;
    osc.castShadow = true;
    tpGroup.add(osc);

    rlcOscScreen = makeScreenTexture(400, 220, (g, w, h, f, ampNorm, phase) => {
      g.fillStyle = "#061621";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#12344a";
      g.lineWidth = 1;
      for (let x = 0; x <= w; x += 40) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
      }
      for (let y = 0; y <= h; y += 36) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      }

      // Onde GBF (bleu clair / blanc)
      g.strokeStyle = "#e0f8f4";
      g.lineWidth = 3;
      g.beginPath();
      for (let x = 0; x < w; x += 4) {
        const t = (x / w) * Math.PI * 4 * (f / 160);
        const y = h / 2 - Math.sin(t + phase) * (h * 0.26);
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      // Courant I (Vivid Teal #21cdad)
      g.strokeStyle = "#21cdad";
      g.lineWidth = 3;
      g.beginPath();
      for (let x = 0; x < w; x += 4) {
        const t = (x / w) * Math.PI * 4 * (f / 160);
        const y = h / 2 - Math.sin(t + phase - 0.35) * (h * 0.36 * ampNorm);
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      g.fillStyle = "#e2e8f0";
      g.font = "bold 18px monospace";
      g.fillText(`f = ${Math.round(f)} Hz · I/Imax = ${(ampNorm * 100).toFixed(0)}%`, 14, 24);
    });

    const scrMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.16),
      new THREE.MeshBasicMaterial({ map: rlcOscScreen.tex })
    );
    scrMesh.position.set(-0.02, 0.01, 0.132);
    osc.add(scrMesh);
  }

  function buildSnellScene() {
    tpGroup.clear();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f2e40, roughness: 0.45 });

    // Disque gradué
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.25, 0.018, 48),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
    );
    plate.position.set(0, TY + 0.009, 0);
    plate.receiveShadow = true;
    tpGroup.add(plate);

    const dialRing = new THREE.Mesh(
      new THREE.RingGeometry(0.215, 0.238, 48),
      new THREE.MeshBasicMaterial({ color: 0x21cdad, side: THREE.DoubleSide })
    );
    dialRing.rotation.x = -Math.PI / 2;
    dialRing.position.set(0, TY + 0.0195, 0);
    tpGroup.add(dialRing);

    // Ligne normale
    const normalLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.002, 0.46),
      new THREE.MeshBasicMaterial({ color: 0x13a8bb })
    );
    normalLine.position.set(0, TY + 0.02, 0);
    tpGroup.add(normalLine);

    // Demi-cylindre plexiglas
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb9eaff,
      transparent: true,
      opacity: 0.48,
      roughness: 0.08,
      metalness: 0.05
    });
    const halfCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 40, 1, false, -Math.PI / 2, Math.PI), glassMat);
    halfCyl.position.set(0, TY + 0.038, 0);
    tpGroup.add(halfCyl);

    // Bras pivotant du laser
    snellLaserArm = new THREE.Group();
    snellLaserArm.position.set(0, TY + 0.04, 0);
    tpGroup.add(snellLaserArm);

    const laserBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 20), darkMat);
    laserBody.rotation.x = Math.PI / 2;
    laserBody.position.set(0, 0, -0.31);
    laserBody.castShadow = true;
    snellLaserArm.add(laserBody);

    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff2d46 });
    snellIncBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.27, 8), beamMat);
    snellIncBeam.rotation.x = Math.PI / 2;
    snellIncBeam.position.set(0, 0, -0.135);
    snellLaserArm.add(snellIncBeam);

    // Faisceau réfracté
    snellRefBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.27, 8), beamMat);
    snellRefBeam.rotation.x = Math.PI / 2;
    snellRefBeam.position.set(0, TY + 0.04, 0);
    tpGroup.add(snellRefBeam);

    // Boîtier goniomètre LCD
    const gonioBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.12), darkMat);
    gonioBox.position.set(0.36, TY + 0.045, 0.04);
    gonioBox.rotation.y = -0.35;
    tpGroup.add(gonioBox);

    snellLcd = makeScreenTexture(280, 110, (g, w, h, iDeg, rDeg) => {
      g.fillStyle = "#081c2b";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#e0f8f4";
      g.font = "bold 30px monospace";
      g.fillText(`i = ${iDeg.toFixed(0)}°`, 20, 44);
      g.fillStyle = "#21cdad";
      g.fillText(`r = ${rDeg.toFixed(1).replace(".", ",")}°`, 20, 86);
    });
    const lcdM = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.064), new THREE.MeshBasicMaterial({ map: snellLcd.tex }));
    lcdM.position.set(0, 0.005, 0.061);
    gonioBox.add(lcdM);

    updateSnellAngles();
  }

  function updateSnellAngles() {
    if (!snellLaserArm || !snellRefBeam) return;
    const iRad = (state.paramVal * Math.PI) / 180;
    const n = 1.5;
    const rRad = Math.asin(Math.sin(iRad) / n);

    snellLaserArm.rotation.y = -iRad;
    snellRefBeam.rotation.y = -rRad;
    snellRefBeam.position.set(Math.sin(-rRad) * 0.135, TY + 0.04, Math.cos(-rRad) * 0.135);

    if (snellLcd) {
      snellLcd.redraw(state.paramVal, (rRad * 180) / Math.PI);
    }
  }

  function computeMetrics() {
    if (state.tp === "pendule") {
      const T = 2 * Math.PI * Math.sqrt(state.paramVal / 9.81);
      return {
        primary: fr(T, 3) + " s",
        secondary: fr(state.paramVal, 2) + " m"
      };
    }
    if (state.tp === "rlc") {
      const f = state.paramVal;
      const f0 = 159.15;
      const Q = 4.2;
      const ratio = (f / f0) - (f0 / f);
      const amp = 1 / Math.sqrt(1 + Q * Q * ratio * ratio);
      const I = 42.5 * amp;
      return {
        primary: fr(I, 1) + " mA",
        secondary: fr(f, 0) + " Hz",
        ampNorm: amp
      };
    }
    const rDeg = (Math.asin(Math.sin((state.paramVal * Math.PI) / 180) / 1.5) * 180) / Math.PI;
    return {
      primary: fr(rDeg, 1) + " °",
      secondary: fr(state.paramVal, 0) + " °"
    };
  }

  function applyCameraPreset(instant = false) {
    if (!camera || !controls) return;
    const cfg = TP_CONFIG[state.tp];
    const pos = state.vrMode ? cfg.camVr : cfg.camDesktop;
    const tgt = state.vrMode ? cfg.targetVr : cfg.targetDesktop;
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(tgt[0], tgt[1], tgt[2]);
    controls.update();
    if (vrControllersGroup) vrControllersGroup.visible = state.vrMode;
    if (viewportWrap) viewportWrap.classList.toggle("vr-active", state.vrMode);
  }

  function selectTP(tpId) {
    if (!TP_CONFIG[tpId]) return;
    state.tp = tpId;
    state.paramVal = TP_CONFIG[tpId].value;
    if (tpId !== state.initialTpVisited) {
      state.stepsDone.switch = true;
    }

    if (tpGroup) {
      if (tpId === "pendule") buildPenduleScene();
      else if (tpId === "rlc") buildRLCScene();
      else buildSnellScene();
      applyCameraPreset();
    }
    notifyUI();
  }

  function setParam(val) {
    state.paramVal = Number(val);
    state.stepsDone.adjust = true;
    if (state.tp === "pendule") updatePenduleGeometry();
    if (state.tp === "snell") updateSnellAngles();
    notifyUI();
  }

  function toggleVRMode() {
    state.vrMode = !state.vrMode;
    if (state.vrMode) state.stepsDone.vr = true;
    applyCameraPreset();
    notifyUI();
  }

  function recordMeasure() {
    state.measuresCount = Math.min(3, state.measuresCount + 1);
    state.stepsDone.measure = true;
    notifyUI();
  }

  function setPaused(val) {
    state.paused = Boolean(val);
    notifyUI();
  }

  function rotateCamera(deltaAzimuth) {
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const cos = Math.cos(deltaAzimuth);
    const sin = Math.sin(deltaAzimuth);
    const x = offset.x * cos - offset.z * sin;
    const z = offset.x * sin + offset.z * cos;
    offset.x = x;
    offset.z = z;
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function zoomCamera(factor) {
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target).multiplyScalar(factor);
    if (offset.length() < 0.35 || offset.length() > 3.2) return;
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function notifyUI() {
    if (typeof onStateChangeCallback === "function") {
      onStateChangeCallback({
        ...state,
        config: TP_CONFIG[state.tp],
        metrics: computeMetrics()
      });
    }
  }

  function animateLoop() {
    requestAnimationFrame(animateLoop);
    if (!renderer || !scene || !camera || !state.visible) return;

    const dt = state.paused ? 0 : 0.016;
    state.simTime += dt;

    if (state.tp === "pendule" && penduleRig) {
      const omega = Math.sqrt(9.81 / state.paramVal);
      const angle = 0.24 * Math.cos(state.simTime * omega);
      penduleRig.rotation.z = angle;
    } else if (state.tp === "rlc" && rlcOscScreen) {
      const metrics = computeMetrics();
      rlcOscScreen.redraw(state.paramVal, metrics.ampNorm || 0.5, state.simTime * 3.2);
      if (rlcKnob) {
        rlcKnob.rotation.y = (state.paramVal / 320) * Math.PI * 1.6;
      }
    }

    if (state.vrMode && activeRayLeft && activeRayRight) {
      activeRayLeft.rotation.y = 0.16 + state.pointerX * 0.25;
      activeRayLeft.rotation.x = -0.35 + state.pointerY * 0.18;
      activeRayRight.rotation.y = -0.16 + state.pointerX * 0.25;
      activeRayRight.rotation.x = -0.35 + state.pointerY * 0.18;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  function init(onChange) {
    onStateChangeCallback = onChange;

    if (!window.THREE || !canvas) {
      if (fallbackEl) fallbackEl.classList.add("visible");
      notifyUI();
      return;
    }

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;
    } catch (err) {
      if (fallbackEl) fallbackEl.classList.add("visible");
      notifyUI();
      return;
    }

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09192b);
    scene.fog = new THREE.Fog(0x09192b, 5, 14);

    camera = new THREE.PerspectiveCamera(44, 1.5, 0.05, 40);
    controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.4;
    controls.maxDistance = 3.0;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new THREE.HemisphereLight(0xdceaf8, 0x1b2c40, 0.95));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.25);
    dirLight.position.set(1.8, 3.6, 2.2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const accentLight = new THREE.PointLight(0x13a8bb, 0.7, 6);
    accentLight.position.set(-1.4, 2.0, 0.8);
    scene.add(accentLight);

    buildLabRoom();
    buildVRControllers();
    tpGroup = new THREE.Group();
    scene.add(tpGroup);

    buildPenduleScene();
    applyCameraPreset(true);
    setCanvasSize();

    window.addEventListener("resize", setCanvasSize);
    if (viewportWrap) {
      viewportWrap.addEventListener("pointermove", (e) => {
        const rect = viewportWrap.getBoundingClientRect();
        state.pointerX = (e.clientX - rect.left) / rect.width - 0.5;
        state.pointerY = (e.clientY - rect.top) / rect.height - 0.5;
      });
    }

    if ("IntersectionObserver" in window && viewportWrap) {
      const obs = new IntersectionObserver(
        (entries) => { state.visible = entries[0].isIntersecting; },
        { threshold: 0.05 }
      );
      obs.observe(viewportWrap);
    }

    animateLoop();
    notifyUI();
  }

  async function detectWebXR() {
    if (typeof navigator !== "undefined" && "xr" in navigator && navigator.xr.isSessionSupported) {
      try {
        return await navigator.xr.isSessionSupported("immersive-vr");
      } catch {
        return false;
      }
    }
    return false;
  }

  async function launchWebXR() {
    if (!renderer || !navigator.xr) {
      return { ok: false, reason: "unsupported" };
    }
    try {
      const supported = await navigator.xr.isSessionSupported("immersive-vr");
      if (!supported) return { ok: false, reason: "no-headset" };
      renderer.xr.enabled = true;
      const session = await navigator.xr.requestSession("immersive-vr", {
        optionalFeatures: ["local-floor", "bounded-floor"]
      });
      await renderer.xr.setSession(session);
      return { ok: true };
    } catch {
      return { ok: false, reason: "error" };
    }
  }

  window.VRLabPreview = {
    init,
    selectTP,
    setParam,
    toggleVRMode,
    recordMeasure,
    setPaused,
    rotateCamera,
    zoomCamera,
    resetCamera: () => applyCameraPreset(true),
    detectWebXR,
    launchWebXR,
    getState: () => ({ ...state, config: TP_CONFIG[state.tp], metrics: computeMetrics() })
  };
})();
