/* ==========================================================================
   Laboratoire virtuel ENSA Safi — Données du prototype
   (comptes, niveaux, modules, catalogue des 32 TP, étudiants de démonstration)
   ========================================================================== */
window.APP = {
  nom: "Laboratoire Virtuel",
  ecole: "École Nationale des Sciences Appliquées de Safi",
  ecoleCourt: "ENSA Safi",
  universite: "Université Cadi Ayyad",
  logo: "assets/logo-ensa-safi.png",     // logo officiel de l'ENSA Safi
  anneeUniv: "2026-2027"
};

/* Comptes du prototype (authentification simulée côté navigateur) */
window.ACCOUNTS = [
  { login: "adminensas", password: "admin@26", role: "admin",
    nom: "Responsable des TP", titre: "Enseignant · Administrateur" },
  { login: "student001", password: "stud99@", role: "etudiant",
    nom: "Yassine El Amrani", cne: "R130245871", niveau: "CP1", groupe: "G2" }
];

window.LEVELS = [
  { id: "CP1", nom: "1ère année", sous: "Cycle préparatoire — CP1" },
  { id: "CP2", nom: "2ème année", sous: "Cycle préparatoire — CP2" }
];

window.MODULES = [
  { id: "ES", niveau: "CP1", nom: "Électrostatique",       icon: "es", couleur: "#2563eb" },
  { id: "MS", niveau: "CP1", nom: "Magnétostatique",       icon: "ms", couleur: "#7c3aed" },
  { id: "MP", niveau: "CP1", nom: "Mécanique du point",    icon: "mp", couleur: "#0891b2" },
  { id: "CS", niveau: "CP1", nom: "Chimie en solution",    icon: "cs", couleur: "#db2777" },
  { id: "OG", niveau: "CP2", nom: "Optique géométrique",   icon: "og", couleur: "#dc2626" },
  { id: "EC", niveau: "CP2", nom: "Électrocinétique",      icon: "ec", couleur: "#ea580c" },
  { id: "TH", niveau: "CP2", nom: "Thermodynamique",       icon: "th", couleur: "#ca8a04" },
  { id: "MF", niveau: "CP2", nom: "Mécanique des fluides", icon: "mf", couleur: "#059669" }
];

/* pilote: true = simulation 3D disponible dans ce prototype */
window.CATALOGUE = [
  { code: "CP1-ES-01", module: "ES", titre: "Lignes équipotentielles et champ électrique", grandeurs: "V(x, y), E", duree: 120 },
  { code: "CP1-ES-02", module: "ES", titre: "Condensateur plan : influence de d, S et εr", grandeurs: "C, ε0", duree: 120 },
  { code: "CP1-ES-03", module: "ES", titre: "Charge et décharge d'un circuit RC", grandeurs: "u_C(t), τ, énergie", duree: 120 },
  { code: "CP1-ES-04", module: "ES", titre: "Balance de Coulomb", grandeurs: "F(r), F(q)", duree: 90 },
  { code: "CP1-MS-01", module: "MS", titre: "Champ magnétique d'un fil et d'une spire", grandeurs: "B(r), B(z)", duree: 120 },
  { code: "CP1-MS-02", module: "MS", titre: "Bobines de Helmholtz et solénoïde", grandeurs: "B(z), zone uniforme", duree: 120 },
  { code: "CP1-MS-03", module: "MS", titre: "Force de Laplace", grandeurs: "F(I, B, L)", duree: 90 },
  { code: "CP1-MS-04", module: "MS", titre: "Boussole des tangentes", grandeurs: "θ(I), B_H", duree: 90 },
  { code: "CP1-MP-01", module: "MP", titre: "Chute libre et mouvement d'un projectile", grandeurs: "g, portée, flèche", duree: 120 },
  { code: "CP1-MP-02", module: "MP", titre: "Plan incliné avec frottement", grandeurs: "a, μs, μd", duree: 120 },
  { code: "CP1-MP-03", module: "MP", titre: "Pendule simple : période et détermination de g", grandeurs: "T(L, θ0), g", duree: 120, pilote: true,
    objectifs: ["Mesurer la période d'un pendule simple avec une barrière lumineuse", "Vérifier la loi T = 2π√(L/g) aux petites amplitudes", "Déterminer g par régression linéaire de T² = f(L)", "Étudier l'influence de la masse et de l'amplitude"] },
  { code: "CP1-MP-04", module: "MP", titre: "Oscillateur masse-ressort amorti", grandeurs: "k, pseudo-période, décrément", duree: 120 },
  { code: "CP1-CS-01", module: "CS", titre: "Dosage pH-métrique d'un acide faible par une base forte", grandeurs: "pH(V), Véq, pKa", duree: 120, pilote: true,
    objectifs: ["Suivre l'évolution du pH lors du dosage de l'acide éthanoïque par la soude", "Repérer l'équivalence par la méthode de la dérivée", "Déterminer la concentration de l'acide et le pKa du couple"] },
  { code: "CP1-CS-02", module: "CS", titre: "Dosage conductimétrique", grandeurs: "σ(V), Véq", duree: 120 },
  { code: "CP1-CS-03", module: "CS", titre: "Dosage d'oxydoréduction", grandeurs: "Véq, concentration", duree: 120 },
  { code: "CP1-CS-04", module: "CS", titre: "Solubilité et produit de solubilité", grandeurs: "Ks, effet d'ion commun", duree: 90 },
  { code: "CP2-OG-01", module: "OG", titre: "Lois de Snell-Descartes et réflexion totale", grandeurs: "i, r, n, angle limite", duree: 120, pilote: true,
    objectifs: ["Vérifier les lois de la réfraction avec un demi-cylindre en plexiglas", "Déterminer l'indice n par régression de sin i = n·sin r", "Observer la réflexion totale et mesurer l'angle limite"] },
  { code: "CP2-OG-02", module: "OG", titre: "Focométrie des lentilles minces", grandeurs: "f' (3 méthodes)", duree: 120 },
  { code: "CP2-OG-03", module: "OG", titre: "Prisme au minimum de déviation", grandeurs: "Dm, n(λ)", duree: 120 },
  { code: "CP2-OG-04", module: "OG", titre: "Lunette astronomique et microscope", grandeurs: "grossissement, cercle oculaire", duree: 90 },
  { code: "CP2-EC-01", module: "EC", titre: "Lois de Kirchhoff, théorèmes de Thévenin et Norton", grandeurs: "I, U, Eth, Rth", duree: 120 },
  { code: "CP2-EC-02", module: "EC", titre: "Régimes transitoires RL et RLC", grandeurs: "τ, pseudo-période", duree: 120 },
  { code: "CP2-EC-03", module: "EC", titre: "Résonance en intensité d'un circuit RLC série", grandeurs: "I(f), f0, Q", duree: 120, pilote: true,
    objectifs: ["Tracer la courbe de résonance I = f(fréquence)", "Déterminer la fréquence de résonance f0 et la comparer à 1/(2π√LC)", "Mesurer la bande passante et le facteur de qualité Q", "Étudier l'influence de la résistance R"] },
  { code: "CP2-EC-04", module: "EC", titre: "Filtres passifs du 1er et du 2nd ordre", grandeurs: "gain, phase, fc", duree: 120 },
  { code: "CP2-TH-01", module: "TH", titre: "Calorimétrie : chaleur massique d'un solide", grandeurs: "valeur en eau, c", duree: 120 },
  { code: "CP2-TH-02", module: "TH", titre: "Lois des gaz parfaits", grandeurs: "P(V), P(T)", duree: 90 },
  { code: "CP2-TH-03", module: "TH", titre: "Détermination de γ = Cp/Cv", grandeurs: "γ", duree: 90 },
  { code: "CP2-TH-04", module: "TH", titre: "Cycle d'une machine thermique", grandeurs: "W, Q, rendement", duree: 120 },
  { code: "CP2-MF-01", module: "MF", titre: "Hydrostatique et principe d'Archimède", grandeurs: "P(h), poussée, ρ", duree: 90 },
  { code: "CP2-MF-02", module: "MF", titre: "Théorème de Bernoulli : Venturi et Pitot", grandeurs: "Δp, v, débit", duree: 120 },
  { code: "CP2-MF-03", module: "MF", titre: "Viscosimètre à chute de bille", grandeurs: "v_lim, η", duree: 90 },
  { code: "CP2-MF-04", module: "MF", titre: "Expérience de Reynolds et pertes de charge", grandeurs: "Re, Δp linéaire", duree: 120 }
];

window.GROUPES = ["G1", "G2", "G3", "G4"];

/* Étudiants de démonstration (générés de façon déterministe) */
(function () {
  const prenoms = ["Salma","Omar","Imane","Hamza","Khadija","Mehdi","Aya","Anas","Fatima Zahra","Ayoub","Hiba","Reda","Meryem","Ilyas","Nour","Zakaria","Chaimae","Othmane","Rim","Adam","Douaa","Marouane","Oumaima","Soufiane","Kawtar","Bilal","Yasmine","Saad","Ikram","Walid","Asmae","Nabil","Lina","Taha","Sara","Ismail","Hajar","Amine","Ghita","Younes"];
  const noms = ["Benali","El Idrissi","Ait Lahcen","Bennani","Chraibi","El Fassi","Ouazzani","Tazi","Alaoui","Berrada","Amrani","Lahlou","Kettani","Sbai","El Mansouri","Hajji","Naciri","Zniber","Bouzid","El Khatib","Rami","Ziani","Moussaoui","Saidi","Belkadi","Haddou","Ouali","Jebbari","Marzouki","Filali","Raji","Bakkali","Daoudi","Essaidi","Tahiri","Cherkaoui","Mernissi","Slaoui","Kabbaj","Azzouzi"];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const list = [];
  for (let i = 0; i < 40; i++) {
    const niveau = i < 22 ? "CP1" : "CP2";
    list.push({
      login: "student" + String(i + 2).padStart(3, "0"),
      nom: prenoms[i] + " " + noms[(i * 7) % noms.length],
      cne: (niveau === "CP1" ? "R13" : "R12") + String(Math.floor(1e6 + rnd() * 8.9e6)),
      niveau, groupe: window.GROUPES[i % 4], demo: true
    });
  }
  window.DEMO_STUDENTS = list;

  /* Comptes rendus de démonstration déjà notés */
  const pilotes = { CP1: ["CP1-MP-03", "CP1-CS-01"], CP2: ["CP2-EC-03", "CP2-OG-01"] };
  const subs = [];
  const base = Date.parse("2026-09-28T09:00:00Z");
  list.forEach((s, i) => {
    const n = Math.floor(rnd() * 3); // 0 à 2 TP rendus
    for (let k = 0; k < n; k++) {
      const tp = pilotes[s.niveau][k];
      const note = Math.round((9 + rnd() * 10) * 2) / 2;
      const t = base + Math.floor(rnd() * 13) * 86400000 + Math.floor(rnd() * 8) * 3600000;
      subs.push({
        id: "demo-" + i + "-" + k, user: s.login, studentName: s.nom, cne: s.cne,
        niveau: s.niveau, groupe: s.groupe, tp, date: new Date(t).toISOString().slice(0, 10),
        heure: "09:00", poste: "P" + (1 + (i % 12)), createdAt: t, submittedAt: t + 5400000,
        status: rnd() > 0.35 ? "corrige" : "rendu", scoreAuto: note, noteFinale: note,
        timeSpent: 3600 + Math.floor(rnd() * 3600), rows: [], demo: true
      });
    }
  });
  window.DEMO_SUBMISSIONS = subs;
})();

window.findTP = code => window.CATALOGUE.find(t => t.code === code);
window.findModule = id => window.MODULES.find(m => m.id === id);
