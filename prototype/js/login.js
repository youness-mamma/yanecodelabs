/* Page de connexion : formulaire + fond animé 3D */
(function () {
  // Déjà connecté ?
  const u = Store.user();
  if (u) { location.replace(u.role === "admin" ? "admin.html" : "etudiant.html"); return; }

  let role = "etudiant";
  const btns = document.querySelectorAll(".role-switch button");
  btns.forEach(b => b.addEventListener("click", () => {
    role = b.dataset.role;
    btns.forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    document.getElementById("login").placeholder = role === "admin" ? "ex. adminensas" : "ex. student001";
    hideErr();
  }));

  const err = document.getElementById("loginError");
  const showErr = m => { err.textContent = m; err.classList.remove("show"); void err.offsetWidth; err.classList.add("show"); };
  const hideErr = () => err.classList.remove("show");

  document.getElementById("togglePwd").addEventListener("click", () => {
    const p = document.getElementById("password"); p.type = p.type === "password" ? "text" : "password";
  });
  document.getElementById("forgot").addEventListener("click", e => {
    e.preventDefault(); U.toast("Contactez l'administration de l'ENSA Safi pour réinitialiser votre mot de passe.", "info", 4200);
  });
  document.querySelectorAll("[data-fill]").forEach(b => b.addEventListener("click", () => {
    const r = b.dataset.fill; document.querySelector('.role-switch button[data-role="' + r + '"]').click();
    document.getElementById("login").value = r === "admin" ? "adminensas" : "student001";
    document.getElementById("password").value = r === "admin" ? "admin@26" : "stud99@";
  }));

  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const l = document.getElementById("login").value, p = document.getElementById("password").value;
    if (!l || !p) return showErr("Veuillez saisir votre identifiant et votre mot de passe.");
    const res = Store.login(l, p, role);
    if (res.error) return showErr(res.error);
    const btn = e.submitter || document.querySelector("#loginForm button[type=submit]");
    btn.disabled = true; btn.textContent = "Connexion…";
    setTimeout(() => location.href = role === "admin" ? "admin.html" : "etudiant.html", 350);
  });

  /* ---------- Fond 3D : atome, pendule, particules ---------- */
  const canvas = document.getElementById("hero3d");
  if (!window.THREE || !canvas) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  cam.position.set(0, 0, 14);

  const root = new THREE.Group(); scene.add(root);
  scene.add(new THREE.AmbientLight(0x88aacc, 0.7));
  const dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(4, 6, 8); scene.add(dl);

  // Atome
  const atom = new THREE.Group(); atom.position.set(3.6, 1.2, 0); root.add(atom);
  const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 2), new THREE.MeshStandardMaterial({ color: 0xf2b31b, emissive: 0x6b4a00, roughness: .35, metalness: .3 }));
  atom.add(nucleus);
  const orbitMat = new THREE.LineBasicMaterial({ color: 0x38c6d6, transparent: true, opacity: .55 });
  const electrons = [];
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 2.4, Math.sin(a) * 0.85, 0)); }
    const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMat);
    const g = new THREE.Group(); g.rotation.z = k * Math.PI / 3; g.add(ring); atom.add(g);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), new THREE.MeshBasicMaterial({ color: 0x9ff3ff }));
    g.add(e); electrons.push({ e, off: k * 2.1, sp: 1.3 + k * 0.25 });
  }

  // Pendule
  const pend = new THREE.Group(); pend.position.set(-1.2, 4.6, -2); root.add(pend);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.2, 6), new THREE.MeshBasicMaterial({ color: 0x9fb6d1, transparent: true, opacity: .6 }));
  rod.position.y = -2.1; pend.add(rod);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), new THREE.MeshStandardMaterial({ color: 0x13a8bb, metalness: .6, roughness: .25 }));
  bob.position.y = -4.2; pend.add(bob);

  // Grille de champ
  const grid = new THREE.GridHelper(40, 40, 0x2a5a8a, 0x1a3a5c); grid.position.y = -4.5; grid.material.transparent = true; grid.material.opacity = .35; root.add(grid);

  // Particules
  const N = 420, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = (Math.random() - .5) * 16; pos[i * 3 + 2] = (Math.random() - .5) * 10 - 2; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x8fd8ff, size: 0.045, transparent: true, opacity: .7 }));
  root.add(pts);

  function resize() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    atom.position.x = cam.aspect > 1 ? 3.6 : 2.2;
  }
  addEventListener("resize", resize); resize();
  let mx = 0, my = 0;
  addEventListener("mousemove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    electrons.forEach(o => { const a = t * o.sp + o.off; o.e.position.set(Math.cos(a) * 2.4, Math.sin(a) * 0.85, 0); });
    atom.rotation.y = t * 0.25; atom.rotation.x = Math.sin(t * .3) * .2; nucleus.rotation.y = t;
    pend.rotation.z = 0.42 * Math.cos(t * 1.53);
    pts.rotation.y = t * 0.02;
    root.rotation.y += ((mx * .25) - root.rotation.y) * .04; root.rotation.x += ((my * .12) - root.rotation.x) * .04;
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  })();
})();
