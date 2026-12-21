/* ==========================================================================
   YaneCode Labs — Contrôleur principal, bilingue FR/EN, animations & VR
   ========================================================================== */
(function () {
  "use strict";

  const I18N = {
    fr: {
      pageTitle: "YaneCode Labs — Digitalisation des Travaux Pratiques en 3D et Réalité Virtuelle",
      skip: "Aller au contenu principal",
      "brand.sub": "Services 3D & Intégration VR",
      "nav.vr": "Expérience VR",
      "nav.why": "Digitalisation TP",
      "nav.services": "Services 3D",
      "nav.catalog": "Disciplines",
      "nav.journey": "Parcours",
      "nav.menuOpen": "Ouvrir le menu",
      "cta.demo": "Demander une démo",
      "cta.demoShort": "Démo",
      "hero.badge": "YaneCode Labs · Ingénierie 3D & WebXR",
      "hero.title": "Digitalisez vos travaux pratiques en 3D et immergez vos étudiants en VR.",
      "hero.lead": "Notre mission : transformer les laboratoires physiques en jumeaux numériques 3D interactifs et intégrer la réalité virtuelle (WebXR) pour permettre à chaque étudiant de passer ses TP à distance, sans risque ni contrainte matérielle.",
      "hero.tryVr": "Voir l'étudiant en VR",
      "hero.quickLbl": "Tester un TP en direct :",
      "hero.quick1": "Pendule simple",
      "hero.quick2": "Résonance RLC",
      "hero.quick3": "Optique Snell",
      "hero.motionPause": "Pause vidéo",
      "hero.motionPlay": "Lire vidéo",
      "hero.captionTitle": "Un étudiant passe son TP en VR",
      "hero.captionSub": "Manipulation directe des manettes 6DoF, réglage des appareils et relevé des mesures en direct.",
      "hero.launchSim": "Ouvrir la paillasse 3D & VR",
      "hero.tel1Lbl": "Immersion",
      "hero.tel1Val": "Casque VR & PC",
      "hero.tel2Lbl": "Modèle physique",
      "hero.tel2Val": "RK2 Temps réel",
      "hero.tel3Lbl": "Accès",
      "hero.spec3Val": "100 % Web",

      "sim.kicker": "Démonstration interactive intégrée",
      "sim.title": "Testez comment l'étudiant passe son TP en 3D et en vue Casque VR",
      "sim.desc": "Manipulez une vraie paillasse virtuelle sur navigateur, activez le mode Casque VR pour observer la perspective immersive de l'étudiant et validez vos mesures en temps réel.",
      "sim.tpPendule": "Mécanique · Pendule simple",
      "sim.tpRlc": "Électricité · Résonance RLC",
      "sim.tpSnell": "Optique · Snell-Descartes",
      "sim.vrToggleOff": "Activer la vue Casque VR",
      "sim.vrToggleOn": "Quitter la vue Casque VR",
      "sim.webxrChecking": "WebXR : Vérification…",
      "sim.webxrReady": "WebXR : Casque détecté",
      "sim.webxrBrowser": "WebXR : Mode navigateur 3D",
      "sim.visorBanner": "MODE CASQUE VR · POINT DE VUE ÉTUDIANT",
      "sim.fallbackTitle": "Simulation scientifique 2D active",
      "sim.fallbackDesc": "Le rendu WebGL complet n'est pas disponible sur cet appareil ; les calculs physiques et mesures restent opérationnels dans le panneau de droite.",
      "sim.rotLeft": "Pivoter à gauche",
      "sim.rotRight": "Pivoter à droite",
      "sim.zoomIn": "Zoomer",
      "sim.zoomOut": "Dézoomer",
      "sim.resetCam": "Réinitialiser",
      "sim.pause": "Pause",
      "sim.play": "Reprendre",
      "sim.hint": "Glisser : orbite · Molette : zoom · Manettes VR actives",
      "sim.instrTitle": "Instruments en direct",
      "sim.live": "EN DIRECT",
      "sim.paused": "EN PAUSE",
      "sim.recordBtn": "Relever mesure",
      "sim.webxrLaunch": "Lancer WebXR",
      "sim.stepsTitle": "Parcours de l'étudiant en VR",
      "sim.step1": "Activer la vue Casque VR",
      "sim.step2": "Ajuster un paramètre sur la paillasse",
      "sim.step3": "Enregistrer une mesure expérimentale",
      "sim.step4": "Explorer plusieurs disciplines de TP",
      "sim.dockNote": "Envie de déployer ces TP dans votre école ?",

      "why.kicker": "Objectif du projet",
      "why.title": "Pourquoi digitaliser les travaux pratiques avec la 3D et la VR ?",
      "why.desc": "Les travaux pratiques sont indispensables pour ancrer la théorie, mais les laboratoires traditionnels se heurtent à des limites matérielles, budgétaires et horaires.",
      "why.m1": "Plus de séances pratiques réalisées par étudiant",
      "why.m2": "Accessible sur navigateur Web & casque VR autonome",
      "why.m3": "Zéro casse matérielle, chimique ou haute tension",
      "why.m4": "Révision et entraînement autonome avant examen",
      "why.g1Tag": "Modélisation 3D",
      "why.g1Title": "Jumeaux d'instruments 1:1",
      "why.g2Tag": "Immersion WebXR",
      "why.g2Title": "Manipulation naturelle 6DoF",
      "why.g3Tag": "Chimie & Optique",
      "why.g3Title": "Réactions et dosages réalistes",
      "why.probTitle": "Limites des salles de TP classiques",
      "why.p1t": "Coût élevé des équipements scientifiques",
      "why.p1d": "Oscilloscopes, spectrophotomètres, bancs optiques et réactifs nécessitent un budget important et une maintenance constante.",
      "why.p2t": "Capacité et disponibilité restreintes",
      "why.p2d": "Créneaux limités, groupes surchargés et impossibilité pour les étudiants de refaire la manipulation avant l'examen.",
      "why.p3t": "Risques de sécurité et de casse",
      "why.p3d": "Manipulations chimiques sensibles, lasers optiques ou tensions électriques présentant des risques sans encadrement rapproché.",
      "why.p4t": "Absence d'accès à distance",
      "why.p4d": "Impossible de pratiquer depuis le domicile ou entre campus multi-sites sans infrastructure dédiée.",
      "why.solTitle": "La réponse YaneCode : TP 3D + Intégration VR",
      "why.s1t": "Jumeaux numériques 3D haute fidélité",
      "why.s1d": "Chaque instrument est modélisé en 3D (Blender / Three.js) avec écrans LCD dynamiques, molettes et câblages réalistes.",
      "why.s2t": "Passage de TP immersif en casque VR",
      "why.s2d": "Grâce au standard WebXR, l'étudiant se tient face à sa paillasse virtuelle à taille réelle (0,93 m) avec ses manettes.",
      "why.s3t": "Entraînement illimité et sans danger",
      "why.s3d": "Les apprenants répètent les protocoles, testent des hypothèses extrêmes et corrigent leurs erreurs sans risque matériel.",
      "why.s4t": "Suivi pédagogique & évaluation automatique",
      "why.s4d": "Consignes auto-validées, assistant méthodologique guidé, régressions linéaires automatiques et comptes rendus notés sur 20.",

      "srv.kicker": "Nos prestations sur mesure",
      "srv.title": "Une suite complète de services 3D et VR pour digitaliser vos TP",
      "srv.desc": "De la modélisation 3D de vos équipements de laboratoire jusqu'au déploiement WebXR multi-casques et l'intégration LMS.",
      "srv.s1Title": "Modélisation 3D Scientifique & Jumeaux d'Appareils",
      "srv.s1Desc": "Conception sur mesure de vos équipements réels sous Blender (.glb / .gltf) et Three.js : oscilloscopes, GBF, burettes de titration, bancs d'optique et capteurs avec matériaux PBR et parties articulées.",
      "srv.tagScale": "Échelle réelle 1:1",
      "srv.s2Title": "Intégration VR & WebXR Sans Installation",
      "srv.s2Desc": "Accès direct depuis le navigateur du casque VR (Meta Quest, Pico, Vision Pro) ou sur ordinateur standard, avec suivi 6DoF et manipulation naturelle par raycast.",
      "srv.s3Title": "Moteur Physique & Mesures Réalistes",
      "srv.s3Desc": "Simulation mathématique exacte (intégration RK2, incertitudes instrumentales réalistes, tirage aléatoire par séance) et exploitation graphique automatique par régression.",
      "srv.tagNoise": "Bruit & tolérance",
      "srv.tagPlot": "Courbes & régression",
      "srv.s4Title": "Plateforme Établissement & Studio Enseignant",
      "srv.s4Desc": "Espace complet pour universités, écoles d'ingénieurs et lycées : consignes auto-cochées, accompagnement pédagogique pas-à-pas, notation automatique sur 20, comptes rendus imprimables et studio de création de nouveaux TP.",
      "srv.tagAI": "Guidage Pas-à-Pas",
      "srv.tagGrade": "Notation auto /20",
      "srv.tagAdmin": "Dashboard Enseignant",

      "cat.kicker": "Bibliothèque de Travaux Pratiques",
      "cat.title": "Des modules 3D & VR adaptés à chaque filière scientifique",
      "cat.all": "Tous",
      "cat.meca": "Mécanique",
      "cat.thermo": "Thermodynamique",
      "cat.optique": "Optique",
      "cat.chimie": "Chimie",
      "cat.elec": "Électricité",
      "cat.electromag": "Électromagnétisme",
      "cat.tp1Title": "Pendule simple & détermination de g",
      "cat.tp1Desc": "Statif 3D, rapporteur, barrière lumineuse et chronomètre électronique 10 périodes en environnement VR.",
      "cat.tp2Title": "Résonance d'un circuit RLC série",
      "cat.tp2Desc": "GBF réglable, plaque d'essai, bobine et oscilloscope numérique 2 voies avec mesure du facteur de qualité Q.",
      "cat.tp3Title": "Lois de Snell-Descartes & réflexion totale",
      "cat.tp3Desc": "Disque optique gradué, laser 650 nm orientable et demi-cylindre en plexiglas avec mode pénombre.",
      "cat.tp4Title": "Oscillateur masse-ressort amorti",
      "cat.tp4Desc": "Jeu de masselottes interchangeables, amortissement fluide visqueux et mesure de raideur k par régression.",
      "cat.tp5Title": "Dosage pH-métrique & Spectrophotométrie",
      "cat.tp5Desc": "Burette graduée goutte-à-goutte, agitateur magnétique, pH-mètre stabilisé et spectrophotomètre UV-Visible.",
      "cat.tp6Title": "Focométrie & lentilles minces convergentes",
      "cat.tp6Desc": "Banc d'optique gradué, source lumineuse objet, lentille mobile et écran d'observation en temps réel.",
      "cat.tp7Title": "Calorimétrie & capacité thermique massique",
      "cat.tp7Desc": "Calorimètre de Berthelot, sonde Pt100 numérique, agitateur thermique et suivi de l'équilibre T(t) en temps réel.",
      "cat.tp8Title": "Bobines de Helmholtz & champ magnétique",
      "cat.tp8Desc": "Double bobine coaxiale, alimentation stabilisée, sonde à effet Hall sur rail gradué et cartographie de B(z).",
      "cat.preview": "Charger en VR",
      "cat.request": "Demander ce TP",

      "jrn.kicker": "Expérience pédagogique complète",
      "jrn.title": "Comment l'étudiant passe son TP en 5 étapes",
      "jrn.desc": "Un workflow structuré qui reproduit fidèlement la rigueur d'une séance de travaux pratiques en laboratoire.",
      "jrn.s1t": "Sélection du TP",
      "jrn.s1d": "L'étudiant choisit son module et son niveau depuis son portail établissement.",
      "jrn.s2t": "Immersion 3D / VR",
      "jrn.s2d": "Visite guidée des appareils sur PC ou passage immédiat en casque VR WebXR.",
      "jrn.s3t": "Manipulation active",
      "jrn.s3d": "Réglage des paramètres expérimentaux avec guidage pas à pas.",
      "jrn.s4t": "Mesures & graphes",
      "jrn.s4d": "Relevé dans le tableau, tracé automatique et régression linéaire des courbes.",
      "jrn.s5t": "Évaluation & rapport",
      "jrn.s5d": "Calcul automatique de la note et génération du compte rendu prêt pour l'enseignant.",
      "jrn.prev": "Précédent",
      "jrn.next": "Suivant",
      "jrn.prevAria": "Étape précédente",
      "jrn.nextAria": "Étape suivante",
      "jrn.stepPrefix": "ÉTAPE",
      "jrn.tag1": "Portail établissement",
      "jrn.d1": "L'étudiant s'authentifie sur le portail web, choisit sa filière scientifique et lance sa séance avec paramètres personnalisés.",
      "jrn.tag2": "WebGL & WebXR 6DoF",
      "jrn.d2": "Sur PC ou casque VR autonome, l'apprenant explore l'atelier virtuel à taille réelle (0,93 m) avec prise en main naturelle.",
      "jrn.tag3": "Résolution RK2 temps réel",
      "jrn.d3": "Ajustement continu des appareils (curseur, GBF, prisme laser) et validation des consignes en direct.",
      "jrn.tag4": "Export CSV & tracé",
      "jrn.d4": "Chaque relevé est horodaté dans le tableau expérimental puis ajusté par régression linéaire automatique.",
      "jrn.tag5": "Notation automatique /20",
      "jrn.d5": "L'algorithme calcule l'écart relatif par rapport à la théorie et produit un compte rendu complet pour l'enseignant.",

      "nav.backTop": "Retour en haut de page",
      "hero.visPendule": "Pendule",
      "hero.visRlc": "RLC",
      "hero.visSnell": "Snell",
      "sim.logTitle": "Dernières mesures relevées",
      "sim.logClear": "Effacer",
      "sim.logEmpty": "Cliquez sur « Relever mesure » pour enregistrer un point.",
      "why.viewLbl": "Mode d'affichage :",
      "why.viewSplit": "Vue comparée",
      "why.viewProb": "Salle classique",
      "why.viewSol": "Solution 3D & VR",

      "hero.subPrefix": "Une filiale de",
      "hero.stat1Unit": "TPs",
      "hero.stat1Lbl": "TP digitalisés en 3D & VR",
      "hero.stat2Lbl": "Collèges et Lycées",
      "hero.stat3Lbl": "Écoles supérieures",

      "end.title": "Prêt à digitaliser vos travaux pratiques en 3D et réalité virtuelle ?",
      "end.desc": "Écoles d'ingénieurs, universités, lycées et centres de formation : planifiez une démonstration personnalisée de nos services 3D et VR avec l'équipe YaneCode Labs.",
      "footer.tag": "Solutions 3D, WebXR & Laboratoires Virtuels pour l'Éducation",
      "footer.locYane": "Imm 105, 4e étage, Safi — Maroc",
      "footer.socialYane": "Écosystème & Réseaux YaneCode",
      "footer.founderRole": "Dr.-Ing. en IA & Cybersécurité · Fondateur & CEO de YaneCode",
      "footer.locEttousy": "Casablanca & Safi, Maroc",
      "footer.socialEttousy": "Site & Réseaux Dr. ET-TOUSY Jamal",
      "footer.copy": "© 2026 YaneCode Labs · YaneCode Digital & Dr.-Ing. ET-TOUSY Jamal · Safi, Maroc",
      "footer.portal": "Portail Prototype",
      "footer.contact": "Contact & Démo (drettousyjamal.com/contact)"
    },

    en: {
      pageTitle: "YaneCode Labs — Digitalizing Practical Labs in 3D and Virtual Reality",
      skip: "Skip to main content",
      "brand.sub": "3D Services & VR Integration",
      "nav.vr": "VR Experience",
      "nav.why": "Digitalizing Labs",
      "nav.services": "3D Services",
      "nav.catalog": "Disciplines",
      "nav.journey": "Workflow",
      "nav.menuOpen": "Open menu",
      "cta.demo": "Request a Demo",
      "cta.demoShort": "Demo",
      "hero.badge": "YaneCode Labs · 3D & WebXR Engineering",
      "hero.title": "Digitalize your practical labs in 3D and immerse students in VR.",
      "hero.lead": "Our mission: turn physical laboratories into interactive 3D digital twins and integrate Virtual Reality (WebXR) so every student can complete practical labs remotely with zero equipment risk.",
      "hero.tryVr": "See Student VR Mode",
      "hero.quickLbl": "Launch a live lab:",
      "hero.quick1": "Simple Pendulum",
      "hero.quick2": "RLC Resonance",
      "hero.quick3": "Snell Optics",
      "hero.motionPause": "Pause video",
      "hero.motionPlay": "Play video",
      "hero.captionTitle": "A student runs a lab in VR",
      "hero.captionSub": "Direct 6DoF controller manipulation, live device tuning, and instant measurement capture.",
      "hero.launchSim": "Open interactive 3D & VR bench",
      "hero.tel1Lbl": "Immersion",
      "hero.tel1Val": "VR Headset & PC",
      "hero.tel2Lbl": "Physics Engine",
      "hero.tel2Val": "RK2 Real-Time",
      "hero.tel3Lbl": "Access",
      "hero.spec3Val": "100% Browser",

      "sim.kicker": "Built-in interactive preview",
      "sim.title": "Experience how a student runs a lab in 3D and VR Headset view",
      "sim.desc": "Interact with a live virtual bench in your browser, toggle VR Headset POV to inspect the student's immersive perspective, and log experimental measurements in real time.",
      "sim.tpPendule": "Mechanics · Simple Pendulum",
      "sim.tpRlc": "Electricity · RLC Resonance",
      "sim.tpSnell": "Optics · Snell-Descartes",
      "sim.vrToggleOff": "Enable VR Headset View",
      "sim.vrToggleOn": "Exit VR Headset View",
      "sim.webxrChecking": "WebXR: Checking…",
      "sim.webxrReady": "WebXR: Headset detected",
      "sim.webxrBrowser": "WebXR: 3D Browser Mode",
      "sim.visorBanner": "VR HEADSET MODE · STUDENT FIRST-PERSON VIEW",
      "sim.fallbackTitle": "2D Scientific Simulation Active",
      "sim.fallbackDesc": "Full WebGL rendering is unavailable on this device; physics telemetry and measurements remain interactive on the right panel.",
      "sim.rotLeft": "Rotate left",
      "sim.rotRight": "Rotate right",
      "sim.zoomIn": "Zoom in",
      "sim.zoomOut": "Zoom out",
      "sim.resetCam": "Reset",
      "sim.pause": "Pause",
      "sim.play": "Resume",
      "sim.hint": "Drag: orbit · Wheel: zoom · VR controllers enabled",
      "sim.instrTitle": "Live Instruments",
      "sim.live": "LIVE",
      "sim.paused": "PAUSED",
      "sim.recordBtn": "Log measurement",
      "sim.webxrLaunch": "Launch WebXR",
      "sim.stepsTitle": "Student VR Lab Checklist",
      "sim.step1": "Activate VR Headset View",
      "sim.step2": "Tune a bench instrument parameter",
      "sim.step3": "Log an experimental measurement",
      "sim.step4": "Explore multiple lab disciplines",
      "sim.dockNote": "Want to deploy virtual labs at your school?",

      "why.kicker": "Project Purpose",
      "why.title": "Why digitalize practical labs with 3D and VR?",
      "why.desc": "Hands-on lab work is essential to connect theory with reality, yet traditional laboratories face budget, scheduling, and safety bottlenecks.",
      "why.m1": "More hands-on lab sessions completed per student",
      "why.m2": "Accessible in standard Web browsers & VR headsets",
      "why.m3": "Zero glassware breakage, chemical or voltage hazards",
      "why.m4": "Self-paced practice & revision anytime before exams",
      "why.g1Tag": "3D Modeling",
      "why.g1Title": "1:1 Instrument Digital Twins",
      "why.g2Tag": "WebXR Immersion",
      "why.g2Title": "Natural 6DoF Manipulation",
      "why.g3Tag": "Chemistry & Optics",
      "why.g3Title": "Realistic Titrations & Rays",
      "why.probTitle": "Traditional Lab Constraints",
      "why.p1t": "High scientific equipment cost",
      "why.p1d": "Oscilloscopes, spectrophotometers, optical benches, and reagents require major budgets and continuous maintenance.",
      "why.p2t": "Limited lab capacity & schedules",
      "why.p2d": "Tight time slots, crowded student groups, and no opportunity to repeat experiments before exams.",
      "why.p3t": "Safety & breakage risks",
      "why.p3d": "Sensitive chemical reactions, optical lasers, or electrical circuits require strict supervision.",
      "why.p4t": "No remote accessibility",
      "why.p4d": "Students cannot practice from home or across multi-campus institutions without dedicated hardware.",
      "why.solTitle": "The YaneCode Solution: 3D Labs + VR Integration",
      "why.s1t": "High-fidelity 3D digital twins",
      "why.s1d": "Every instrument is built in 3D (Blender / Three.js) with dynamic LCD displays, knobs, and realistic cabling.",
      "why.s2t": "Immersive VR headset execution",
      "why.s2d": "Through open WebXR standards, students stand at a true-scale virtual lab bench (0.93 m) holding VR controllers.",
      "why.s3t": "Unlimited, risk-free training",
      "why.s3d": "Learners rehearse protocols, test extreme parameters, and learn from mistakes without breaking equipment.",
      "why.s4t": "Guided workflows & automated grading",
      "why.s4d": "Auto-checked lab steps, methodological step guidance, linear regression plots, and automated /20 reports.",

      "srv.kicker": "Tailored Engineering Services",
      "srv.title": "End-to-end 3D and VR services to digitalize your practical labs",
      "srv.desc": "From 3D modeling of your physical lab apparatus to cross-headset WebXR deployment and institutional LMS integration.",
      "srv.s1Title": "Scientific 3D Modeling & Instrument Twins",
      "srv.s1Desc": "Custom 3D modeling of your real lab apparatus in Blender (.glb / .gltf) and Three.js: oscilloscopes, signal generators, titration burettes, optical benches, and sensors with PBR materials.",
      "srv.tagScale": "1:1 Real Scale",
      "srv.s2Title": "Zero-Install VR & WebXR Integration",
      "srv.s2Desc": "Instant launch directly in VR headset browsers (Meta Quest, Pico, Apple Vision Pro) or standard desktops with 6DoF tracking and natural raycast controls.",
      "srv.s3Title": "Physics Engine & Realistic Measurements",
      "srv.s3Desc": "Accurate mathematical solvers (RK2 sub-stepping, realistic sensor uncertainty, randomized session seeds) paired with automated curve regression analysis.",
      "srv.tagNoise": "Noise & tolerances",
      "srv.tagPlot": "Charts & regression",
      "srv.s4Title": "Institutional Platform & Teacher Studio",
      "srv.s4Desc": "Complete portal for universities, engineering schools, and high schools: auto-validated lab steps, guided protocol support, automated grading, printable reports, and teacher TP studio.",
      "srv.tagAI": "Step-by-Step Guidance",
      "srv.tagGrade": "Auto Grading /20",
      "srv.tagAdmin": "Instructor Dashboard",

      "cat.kicker": "Practical Lab Library",
      "cat.title": "3D & VR modules tailored to every scientific discipline",
      "cat.all": "All",
      "cat.meca": "Mechanics",
      "cat.thermo": "Thermodynamics",
      "cat.optique": "Optics",
      "cat.chimie": "Chemistry",
      "cat.elec": "Electricity",
      "cat.electromag": "Electromagnetism",
      "cat.tp1Title": "Simple pendulum & gravity g",
      "cat.tp1Desc": "3D stand, protractor, optical light gate, and 10-period digital chronometer in VR.",
      "cat.tp2Title": "Series RLC circuit resonance",
      "cat.tp2Desc": "Adjustable signal generator, breadboard, inductor coil, and dual-channel oscilloscope for Q-factor measurement.",
      "cat.tp3Title": "Snell-Descartes laws & total reflection",
      "cat.tp3Desc": "Graduated optical disk, rotatable 650 nm laser, and plexiglas half-cylinder with darkroom mode.",
      "cat.tp4Title": "Damped mass-spring oscillator",
      "cat.tp4Desc": "Swappable calibration masses, viscous fluid damping, and spring constant k determination via regression.",
      "cat.tp5Title": "pH Titration & UV-Vis Spectrophotometry",
      "cat.tp5Desc": "Drop-by-drop graduated burette, magnetic stirrer, stabilized pH-meter, and UV-Vis spectrophotometer.",
      "cat.tp6Title": "Focometry & converging thin lenses",
      "cat.tp6Desc": "Graduated optical rail, illuminated object source, movable lens, and live focal screen.",
      "cat.tp7Title": "Calorimetry & specific heat capacity",
      "cat.tp7Desc": "Berthelot calorimeter, digital Pt100 probe, thermal stirrer, and real-time T(t) equilibrium tracking.",
      "cat.tp8Title": "Helmholtz coils & magnetic field mapping",
      "cat.tp8Desc": "Dual coaxial coils, regulated power supply, Hall-effect probe on a graduated rail, and B(z) profile.",
      "cat.preview": "Load in VR",
      "cat.request": "Request this lab",

      "jrn.kicker": "Complete Pedagogical Flow",
      "jrn.title": "How a student completes a VR lab in 5 steps",
      "jrn.desc": "A structured scientific workflow replicating the rigor of real-world laboratory practicals.",
      "jrn.s1t": "Select the Lab",
      "jrn.s1d": "The student chooses their course module and session from the school portal.",
      "jrn.s2t": "3D / VR Immersion",
      "jrn.s2d": "Guided equipment tour on desktop or instant launch inside a WebXR VR headset.",
      "jrn.s3t": "Hands-On Manipulation",
      "jrn.s3d": "Adjust experimental controls with step-by-step methodological guidance.",
      "jrn.s4t": "Measurements & Plots",
      "jrn.s4d": "Record tabular data, plot curves, and compute linear regressions automatically.",
      "jrn.s5t": "Grading & Report",
      "jrn.s5d": "Automated scoring and structured lab report exported for instructor review.",
      "jrn.prev": "Previous",
      "jrn.next": "Next",
      "jrn.prevAria": "Previous step",
      "jrn.nextAria": "Next step",
      "jrn.stepPrefix": "STEP",
      "jrn.tag1": "Institutional Portal",
      "jrn.d1": "The student signs into the campus web portal, chooses their science track, and opens a personalized lab session.",
      "jrn.tag2": "WebGL & 6DoF WebXR",
      "jrn.d2": "On desktop or standalone VR headset, the learner walks up to a full-scale 0.93 m bench with natural controller rays.",
      "jrn.tag3": "Real-Time RK2 Physics",
      "jrn.d3": "Continuous adjustment of sliders, signal generators, and laser prisms with instant step-by-step protocol checks.",
      "jrn.tag4": "CSV Export & Regression",
      "jrn.d4": "Each logged measurement populates the lab table and automatically plots linear regression trends.",
      "jrn.tag5": "Auto Grading /20",
      "jrn.d5": "The engine evaluates experimental accuracy against theoretical laws and exports a clean instructor-ready report.",

      "nav.backTop": "Back to top",
      "hero.visPendule": "Pendulum",
      "hero.visRlc": "RLC",
      "hero.visSnell": "Snell",
      "sim.logTitle": "Recent Logged Measurements",
      "sim.logClear": "Clear",
      "sim.logEmpty": "Click \"Log measurement\" to record a data point.",
      "why.viewLbl": "Comparison view:",
      "why.viewSplit": "Split comparison",
      "why.viewProb": "Traditional lab",
      "why.viewSol": "3D & VR solution",

      "hero.subPrefix": "A subsidiary of",
      "hero.stat1Unit": "Labs",
      "hero.stat1Lbl": "3D & VR digitalized labs",
      "hero.stat2Lbl": "Middle & High Schools",
      "hero.stat3Lbl": "Higher Education Schools",

      "end.title": "Ready to digitalize your practical labs in 3D and Virtual Reality?",
      "end.desc": "Universities, engineering schools, high schools, and training centers: schedule a live demo of YaneCode Labs' 3D & VR lab services.",
      "footer.tag": "3D, WebXR & Virtual Laboratory Solutions for Education",
      "footer.locYane": "Imm 105, 4th Floor, Safi — Morocco",
      "footer.socialYane": "YaneCode Ecosystem & Socials",
      "footer.founderRole": "PhD in AI & Cybersecurity · Founder & CEO, YaneCode",
      "footer.locEttousy": "Casablanca & Safi, Morocco",
      "footer.socialEttousy": "Dr. ET-TOUSY Jamal Website & Socials",
      "footer.copy": "© 2026 YaneCode Labs · YaneCode Digital & Dr.-Ing. ET-TOUSY Jamal · Safi, Morocco",
      "footer.portal": "Prototype Portal",
      "footer.contact": "Contact & Demo (drettousyjamal.com/contact)"
    }
  };

  let currentLang = "fr";
  let webxrAvailable = false;
  let globalMotionPaused = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loggedMeasures = [];
  let onLanguageRefresh = [];

  const HERO_VIS_FORMULAS = {
    pendule: "T = 2π√(L / g)",
    rlc: "f₀ = 1 / (2π√LC)",
    snell: "n₁·sin(i) = n₂·sin(r)"
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "fr";
    const dict = I18N[currentLang];
    document.documentElement.lang = currentLang;
    document.title = dict.pageTitle;

    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    $$("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key]) el.setAttribute("aria-label", dict[key]);
    });

    $$(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
    });

    const xrStatusEl = $("#webxrStatus");
    if (xrStatusEl) {
      xrStatusEl.textContent = webxrAvailable ? dict["sim.webxrReady"] : dict["sim.webxrBrowser"];
    }

    try {
      localStorage.setItem("yanecode_landing_lang", currentLang);
    } catch {}

    if (window.VRLabPreview) {
      syncSimulatorUI(window.VRLabPreview.getState());
    }
    renderMeasureLog();
    onLanguageRefresh.forEach((fn) => fn());
  }

  function renderMeasureLog() {
    const strip = $("#measureLogStrip");
    const clearBtn = $("#btnClearLog");
    const dict = I18N[currentLang];
    if (!strip) return;

    if (!loggedMeasures.length) {
      strip.innerHTML = `<span class="measure-log-empty">${dict["sim.logEmpty"]}</span>`;
      if (clearBtn) clearBtn.hidden = true;
      return;
    }

    if (clearBtn) clearBtn.hidden = false;
    strip.innerHTML = loggedMeasures.map((item) => {
      const paramFormatted = currentLang === "fr" ? item.param : item.param.replace(",", ".");
      const readingFormatted = currentLang === "fr" ? item.reading : item.reading.replace(",", ".");
      return `<span class="measure-pill"><span class="measure-pill-idx">#${item.index}</span><span>${paramFormatted} → ${readingFormatted}</span></span>`;
    }).join("");
  }

  function appendLoggedMeasurement() {
    if (!window.VRLabPreview) return;
    const sim = window.VRLabPreview.getState();
    if (!sim || !sim.config || !sim.metrics) return;
    const cfg = sim.config;
    const paramStr = `${Number(sim.paramVal).toFixed(cfg.digits).replace(".", ",")} ${cfg.unit}`.trim();
    const readingStr = String(sim.metrics.primary || "");
    loggedMeasures.unshift({
      index: (loggedMeasures[0]?.index || 0) + 1,
      param: paramStr,
      reading: readingStr
    });
    if (loggedMeasures.length > 4) loggedMeasures.length = 4;
    renderMeasureLog();

    $$(".instr-cell").forEach((cell) => {
      cell.classList.remove("is-updated");
      void cell.offsetWidth;
      cell.classList.add("is-updated");
      setTimeout(() => cell.classList.remove("is-updated"), 460);
    });
  }

  function formatReadout(val, digits) {
    const num = Number(val).toFixed(digits);
    return currentLang === "fr" ? num.replace(".", ",") : num;
  }

  function syncSimulatorUI(sim) {
    if (!sim || !sim.config) return;
    const dict = I18N[currentLang];
    const cfg = sim.config;

    const slider = $("#simParamSlider");
    if (slider) {
      slider.min = cfg.min;
      slider.max = cfg.max;
      slider.step = cfg.step;
      slider.value = sim.paramVal;
    }

    const paramLbl = $("#simParamLabel");
    const paramOut = $("#simParamOut");
    if (paramLbl) paramLbl.textContent = currentLang === "fr" ? cfg.labelFr : cfg.labelEn;
    if (paramOut) paramOut.textContent = `${formatReadout(sim.paramVal, cfg.digits)} ${cfg.unit}`;

    const pLbl = $("#instrPrimaryLbl");
    const pVal = $("#instrPrimaryVal");
    const sLbl = $("#instrSecondaryLbl");
    const sVal = $("#instrSecondaryVal");

    if (pLbl) pLbl.textContent = currentLang === "fr" ? cfg.primaryFr : cfg.primaryEn;
    if (pVal && sim.metrics) {
      pVal.textContent = currentLang === "fr" ? sim.metrics.primary : sim.metrics.primary.replace(",", ".");
    }
    if (sLbl) sLbl.textContent = currentLang === "fr" ? cfg.secondaryFr : cfg.secondaryEn;
    if (sVal && sim.metrics) {
      sVal.textContent = currentLang === "fr" ? sim.metrics.secondary : sim.metrics.secondary.replace(",", ".");
    }

    const vrBtn = $("#btnVrMode");
    if (vrBtn) {
      vrBtn.setAttribute("aria-pressed", String(sim.vrMode));
      const span = vrBtn.querySelector("span");
      if (span) span.textContent = sim.vrMode ? dict["sim.vrToggleOn"] : dict["sim.vrToggleOff"];
    }

    const pauseBtn = $("#btnSimPause");
    const badge = $("#simStateBadge");
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(sim.paused));
      pauseBtn.textContent = sim.paused ? dict["sim.play"] : dict["sim.pause"];
    }
    if (badge) {
      badge.textContent = sim.paused ? dict["sim.paused"] : dict["sim.live"];
      badge.style.color = sim.paused ? "var(--ink)" : "var(--ink-muted)";
    }

    $$(".tp-preset-btn").forEach((b) => {
      b.setAttribute("aria-selected", String(b.dataset.tp === sim.tp));
    });

    const counter = $("#measureCounter");
    if (counter) {
      counter.textContent = currentLang === "fr"
        ? `${sim.measuresCount} / 3 mesures`
        : `${sim.measuresCount} / 3 logs`;
    }

    $$("#vrStepsList .vr-step").forEach((el) => {
      const k = el.dataset.step;
      const done = Boolean(sim.stepsDone && sim.stepsDone[k]);
      el.classList.toggle("done", done);
      const dot = el.querySelector(".vr-step-dot");
      if (dot && done) dot.textContent = "✓";
    });
  }

  function setupNavigation() {
    const toggle = $("#mobileToggle");
    const drawer = $("#mobileDrawer");
    const header = $("#siteHeader");
    const progressBar = $("#scrollProgressBar");
    const backToTop = $("#backToTopBtn");
    const navAnchors = $$(".nav-links a[href^='#']");

    let scrollRaf = 0;
    const syncScrollChrome = () => {
      scrollRaf = 0;
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("is-scrolled", y > 16);
      if (backToTop) backToTop.classList.toggle("is-visible", y > 420);
      if (progressBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    syncScrollChrome();
    window.addEventListener("scroll", () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScrollChrome);
    }, { passive: true });

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: globalMotionPaused ? "auto" : "smooth" });
      });
    }

    if ("IntersectionObserver" in window && navAnchors.length) {
      const sectionMap = new Map();
      navAnchors.forEach((a) => {
        const id = a.getAttribute("href");
        const target = id ? document.querySelector(id) : null;
        if (target) sectionMap.set(target, a);
      });

      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeLink = sectionMap.get(entry.target);
          navAnchors.forEach((a) => a.classList.toggle("is-current", a === activeLink));
        });
      }, { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 });

      sectionMap.forEach((_, sec) => spy.observe(sec));
    }

    if (!toggle || !drawer) return;

    const closeDrawer = () => {
      drawer.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  function setHeroVisMode(tpId) {
    const vis = $("#heroLabMiniVis");
    const formula = $("#heroVisFormula");
    if (!vis || !HERO_VIS_FORMULAS[tpId]) return;
    vis.dataset.visTp = tpId;
    if (formula) formula.textContent = HERO_VIS_FORMULAS[tpId];
    $$(".hero-vis-tab").forEach((tab) => {
      const match = tab.dataset.visTarget === tpId;
      tab.classList.toggle("is-active", match);
      tab.setAttribute("aria-pressed", String(match));
    });
  }

  function setupHeroLivePreview() {
    $$(".hero-vis-tab").forEach((tab) => {
      tab.addEventListener("click", () => setHeroVisMode(tab.dataset.visTarget));
    });

    $$(".hero-quick-btn").forEach((btn) => {
      const tpId = btn.getAttribute("data-load-tp");
      if (!tpId) return;
      btn.addEventListener("mouseenter", () => setHeroVisMode(tpId));
      btn.addEventListener("focus", () => setHeroVisMode(tpId));
    });
  }

  function setupCompareSwitcher() {
    const grid = $("#comparisonGrid");
    const buttons = $$(".compare-switch-btn");
    if (!grid || !buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.compareView || "split";
        grid.dataset.view = view;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      });
    });
  }

  function setupInteractiveTilt() {
    if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
    const cards = $$(".lab-gallery-card, .service-tile, .tp-item");
    cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        if (globalMotionPaused) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--tilt-x", `${(-ny * 4.2).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${(nx * 4.2).toFixed(2)}deg`);
      }, { passive: true });

      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  function setupCatalogFilter() {
    const tabs = $$(".filter-tab");
    const items = $$(".tp-item");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.filter;
        tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
        let staggerIdx = 0;
        items.forEach((item) => {
          const match = filter === "all" || item.dataset.cat === filter;
          item.classList.toggle("hidden", !match);
          item.classList.remove("is-filtering-in");
          if (match) {
            void item.offsetWidth;
            item.style.animationDelay = `${Math.min(staggerIdx, 5) * 45}ms`;
            item.classList.add("is-filtering-in");
            staggerIdx += 1;
          }
        });
      });
    });

    $$("[data-load-tp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpId = btn.getAttribute("data-load-tp");
        setHeroVisMode(tpId);
        if (window.VRLabPreview) window.VRLabPreview.selectTP(tpId);
        const simSection = $("#vr-simulator");
        if (simSection) simSection.scrollIntoView({ behavior: globalMotionPaused ? "auto" : "smooth" });
      });
    });
  }

  function setupSimulatorBindings() {
    if (!window.VRLabPreview) return;

    window.VRLabPreview.init(syncSimulatorUI);

    window.VRLabPreview.detectWebXR().then((supported) => {
      webxrAvailable = supported;
      const xrEl = $("#webxrStatus");
      if (xrEl) {
        xrEl.textContent = supported ? I18N[currentLang]["sim.webxrReady"] : I18N[currentLang]["sim.webxrBrowser"];
      }
    });

    $$(".tp-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setHeroVisMode(btn.dataset.tp);
        window.VRLabPreview.selectTP(btn.dataset.tp);
      });
    });

    const slider = $("#simParamSlider");
    if (slider) {
      slider.addEventListener("input", (e) => window.VRLabPreview.setParam(e.target.value));
    }

    const vrBtn = $("#btnVrMode");
    if (vrBtn) {
      vrBtn.addEventListener("click", () => window.VRLabPreview.toggleVRMode());
    }

    const recordBtn = $("#btnRecordMeasure");
    if (recordBtn) {
      recordBtn.addEventListener("click", () => {
        window.VRLabPreview.recordMeasure();
        appendLoggedMeasurement();
        recordBtn.classList.add("is-recorded");
        setTimeout(() => recordBtn.classList.remove("is-recorded"), 360);
      });
    }

    const clearLogBtn = $("#btnClearLog");
    if (clearLogBtn) {
      clearLogBtn.addEventListener("click", () => {
        loggedMeasures.length = 0;
        renderMeasureLog();
      });
    }

    const webxrBtn = $("#btnLaunchWebXR");
    if (webxrBtn) {
      webxrBtn.addEventListener("click", async () => {
        const res = await window.VRLabPreview.launchWebXR();
        if (!res.ok) {
          if (!window.VRLabPreview.getState().vrMode) {
            window.VRLabPreview.toggleVRMode();
          }
          const visor = $("#vrVisorLabel");
          if (visor) {
            visor.textContent = currentLang === "fr"
              ? "SIMULATION VR NAVIGATEUR · CASQUE NON CONNECTÉ"
              : "BROWSER VR SIMULATION · NO HEADSET DETECTED";
          }
        }
      });
    }

    const btnLeft = $("#btnCamLeft");
    const btnRight = $("#btnCamRight");
    const btnIn = $("#btnCamZoomIn");
    const btnOut = $("#btnCamZoomOut");
    const btnReset = $("#btnCamReset");
    const btnPause = $("#btnSimPause");

    if (btnLeft) btnLeft.addEventListener("click", () => window.VRLabPreview.rotateCamera(0.28));
    if (btnRight) btnRight.addEventListener("click", () => window.VRLabPreview.rotateCamera(-0.28));
    if (btnIn) btnIn.addEventListener("click", () => window.VRLabPreview.zoomCamera(0.86));
    if (btnOut) btnOut.addEventListener("click", () => window.VRLabPreview.zoomCamera(1.16));
    if (btnReset) btnReset.addEventListener("click", () => window.VRLabPreview.resetCamera());
    if (btnPause) {
      btnPause.addEventListener("click", () => {
        const cur = window.VRLabPreview.getState().paused;
        window.VRLabPreview.setPaused(!cur);
      });
    }
  }

  function syncHeroMotionUI(paused) {
    const btn = $("#heroMotionToggle");
    if (!btn) return;
    const dict = I18N[currentLang];
    btn.setAttribute("aria-pressed", String(paused));
    btn.setAttribute("aria-label", paused ? dict["hero.motionPlay"] : dict["hero.motionPause"]);
    const lbl = btn.querySelector("span");
    if (lbl) lbl.textContent = paused ? dict["hero.motionPlay"] : dict["hero.motionPause"];
    const svg = btn.querySelector("svg");
    if (svg) {
      svg.innerHTML = paused
        ? '<polygon points="6 4 20 12 6 20 6 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
        : '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
    }
  }

  function setupHeroMotion() {
    const heroSection = $("#top");
    const bgVideo = heroSection ? heroSection.querySelector(".hero-bg-video") : null;
    const toggleBtn = $("#heroMotionToggle");
    if (!heroSection) return;

    heroSection.classList.toggle("motion-paused", globalMotionPaused);
    document.body.classList.toggle("animations-paused", globalMotionPaused);
    if (bgVideo && globalMotionPaused) {
      bgVideo.pause();
    }
    syncHeroMotionUI(globalMotionPaused);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        globalMotionPaused = !globalMotionPaused;
        heroSection.classList.toggle("motion-paused", globalMotionPaused);
        document.body.classList.toggle("animations-paused", globalMotionPaused);
        if (bgVideo) {
          if (globalMotionPaused) {
            bgVideo.pause();
          } else {
            bgVideo.play().catch(() => {});
          }
        }
        syncHeroMotionUI(globalMotionPaused);
      });
    }
  }

  function animateMetricNumber(el) {
    const target = Number(el.dataset.countTarget);
    const suffix = el.dataset.countSuffix || "";
    if (!Number.isFinite(target) || target === 0 || globalMotionPaused) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const startTime = performance.now();
    const duration = 480;
    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = Math.round(target * eased);
      el.textContent = `${cur}${suffix}`;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setupScrollReveals() {
    const els = $$("[data-reveal]");
    const metrics = $$("[data-count-target]");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    document.documentElement.classList.add("has-reveal-anim");

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.getAttribute("data-reveal-delay")) || 0;
        el.style.transitionDelay = `${delay}ms`;
        el.classList.add("is-revealed");
        observer.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });

    els.forEach((el) => revealObserver.observe(el));

    const metricObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateMetricNumber(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });

    metrics.forEach((m) => metricObserver.observe(m));
  }

  function setupJourneySequencer() {
    const railWrap = $(".journey-rail-wrap");
    const grid = $("#journeyGrid");
    const fill = $("#journeyProgressFill");
    const detailBody = $("#journeyDetailBody");
    const badge = $("#journeyStepBadge");
    const tag = $("#journeyStepTag");
    const title = $("#journeyDetailTitle");
    const desc = $("#journeyDetailDesc");
    const prevBtn = $("#journeyPrev");
    const nextBtn = $("#journeyNext");
    if (!grid || !fill) return;
    const steps = Array.from(grid.querySelectorAll(".journey-step"));
    if (!steps.length) return;

    let activeIdx = 0;
    let isHovered = false;

    function syncDetail(animate) {
      const dict = I18N[currentLang];
      const n = activeIdx + 1;
      if (badge) badge.textContent = `${dict["jrn.stepPrefix"] || "ÉTAPE"} 0${n} / 0${steps.length}`;
      if (tag) tag.textContent = dict[`jrn.tag${n}`] || "";
      if (title) title.textContent = dict[`jrn.s${n}t`] || "";
      if (desc) desc.textContent = dict[`jrn.d${n}`] || "";
      if (animate && detailBody && !globalMotionPaused) {
        detailBody.classList.remove("is-switching");
        void detailBody.offsetWidth;
        detailBody.classList.add("is-switching");
      }
    }

    function setActive(idx, animate = true) {
      activeIdx = ((idx % steps.length) + steps.length) % steps.length;
      steps.forEach((btn, i) => btn.classList.toggle("is-active", i === activeIdx));
      fill.style.width = `${((activeIdx + 1) / steps.length) * 100}%`;
      syncDetail(animate);
    }

    steps.forEach((btn, i) => {
      btn.addEventListener("click", () => setActive(i, true));
      btn.addEventListener("focus", () => setActive(i, false));
    });

    if (prevBtn) prevBtn.addEventListener("click", () => setActive(activeIdx - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => setActive(activeIdx + 1, true));

    if (railWrap) {
      railWrap.addEventListener("mouseenter", () => { isHovered = true; });
      railWrap.addEventListener("mouseleave", () => { isHovered = false; });
    }

    onLanguageRefresh.push(() => syncDetail(false));
    setActive(0, false);

    setInterval(() => {
      if (globalMotionPaused || isHovered) return;
      setActive(activeIdx + 1, true);
    }, 3800);
  }

  function init() {
    setupNavigation();
    setupHeroMotion();
    setupHeroLivePreview();
    setupScrollReveals();
    setupCompareSwitcher();
    setupInteractiveTilt();
    setupJourneySequencer();
    setupCatalogFilter();
    setupSimulatorBindings();

    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.dataset.lang);
        syncHeroMotionUI(globalMotionPaused);
      });
    });

    let savedLang = "fr";
    try {
      const stored = localStorage.getItem("yanecode_landing_lang");
      if (stored === "en" || stored === "fr") savedLang = stored;
    } catch {}
    applyLanguage(savedLang);
    syncHeroMotionUI(globalMotionPaused);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
