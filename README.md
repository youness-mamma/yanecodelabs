# EduLab — Laboratoire virtuel ENSA Safi

Application locale React + FastAPI, avec **14 TP interactifs**, comptes étudiants et enseignants, base SQLite, préparation et QCM, mesures, comptes rendus, correction, analyses pédagogiques et intégrations Claude / WebXR.

## Démarrer

Prérequis : **Python 3.12+ et Node.js 20+** accessibles dans le terminal.

```powershell
cd C:\EduLab
python -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Ouvrir **http://127.0.0.1:8000**. Après cette installation, `demarrer-edulab.cmd` lance le serveur. Garder sa fenêtre ouverte pendant l’utilisation. Arrêt : Ctrl+C.

### Comptes initiaux de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Professeur | adminensas | admin@26 |
| Étudiant CP1 · G2 | student001 | stud99@ |
| Étudiant CP2 · G1 | student002 | stud99@ |

Ces comptes servent à essayer l’application. Les données de test automatisé ne sont pas ajoutées à la base réelle. Les étudiants supplémentaires sont créés dans **Classes & étudiants**. Le professeur attribue les TP du catalogue à un groupe ou un étudiant.

## Données et architecture

- `frontend/src/` : portail React (étudiant, enseignant, rapports, analyses).
- `frontend/public/lab/` : moteur Three.js conservé et adapté, quatre TP d’origine et dix nouveaux.
- `backend/main.py` : API FastAPI, authentification par cookie HttpOnly, contrôle des rôles, persistance et Claude.
- `backend/science.cjs` : analyse et notation côté serveur des modèles scientifiques écrits par les développeurs. Aucun code fourni par un utilisateur ou un LLM n’est exécuté.
- `data/edulab.sqlite3` : base persistante créée au premier démarrage. Le mode WAL permet les lectures pendant les écritures. SQLite convient à cette livraison locale ; un déploiement à forte concurrence nécessitera une adaptation de la couche de données.
- `prototype/` et ZIP initial : référence d’origine conservée.
- `assets/blender/roue-maxwell.blend` : source Blender ; son export GLB est chargé par Three.js dans le TP Maxwell.

Pour sauvegarder les données, arrêter le serveur puis copier le dossier `data/`. Ne pas remplacer la base lors d’une mise à jour des sources. Les mots de passe sont hachés PBKDF2 ; les rôles et les résultats finaux sont contrôlés par le serveur.

## Parcours étudiant

1. Consulter les TP attribués, la fiche de préparation et les limites du modèle.
2. Répondre au QCM préparatoire. Une tentative ouvre la simulation ; consulter les explications après réponse.
3. Renseigner la séance, suivre la visite guidée et le protocole.
4. Effectuer les réglages, acquérir puis enregistrer les mesures.
5. Exploiter les graphes, calculer le résultat, répondre aux questions et conclure.
6. Soumettre le compte rendu, puis passer le test final.

La sauvegarde passe par le serveur. **Enregistrer et quitter** attend sa confirmation. Un rechargement reprend les mesures et les réglages ; une acquisition interrompue doit être relancée. Après soumission, le professeur peut corriger ou rouvrir le compte rendu.

La note automatique est **provisoire** : 6 points de démarche/mesures, 8 points de résultat et 6 points de complétude rédactionnelle. La longueur d’une réponse ne garantit pas sa justesse. Le professeur vérifie le raisonnement et valide la note finale. Les analyses distinguent les notes provisoires et utilisent les vraies séances et les dernières tentatives de QCM.

## Catalogue actif

| Code | TP |
|---|---|
| CP1-MP-03 | Pendule simple — existant |
| CP1-CS-01 | Dosage pH-métrique — existant |
| CP2-EC-03 | Résonance RLC — existant |
| CP2-OG-01 | Snell-Descartes — existant |
| CP2-M2-01 | Roue de Maxwell |
| CP1-MP-02 | Chariot sur plan incliné |
| CP1-MP-01 | Lancer oblique |
| CP1-ES-01 | Carte des équipotentielles |
| CP1-MS-02 | Champ du solénoïde |
| CP1-CS-05 | Dilution et conductivité NaCl |
| CP2-OP-01 | Diffraction par une fente |
| CP2-TH-01 | Calorimétrie cuivre / aluminium |
| CP2-MF-03 | Viscosimètre, deux liquides |
| CP2-MF-05 | Poussée hydrostatique et centre de poussée |

Le catalogue conserve aussi les entrées non simulées, signalées « À venir » dans la bibliothèque professeur. Elles ne sont pas attribuables. Le professeur ne crée ni ne publie de TP. Il n’existe ni mode d’expérience libre ni génération automatique de simulation.

## Claude

Copier `.env.example` en `.env`, renseigner `ANTHROPIC_API_KEY` **côté serveur**, puis redémarrer. `ANTHROPIC_MODEL` est facultatif : sinon le serveur choisit un modèle Sonnet accessible au compte via l’API Models.

L’étudiant reçoit des indices contextualisés. Le professeur obtient une proposition de retour sur les mesures et réponses, sans modification automatique de la note. L’appel transmet à Anthropic le contenu pédagogique et, le cas échéant, les mesures/réponses/conclusion de la séance, sans son identité. Sans clé, un message explique l’indisponibilité ; le laboratoire reste utilisable. Les appels réels consomment les crédits du compte Anthropic configuré.

Les variables de mots de passe de `.env` s’appliquent **uniquement à la création initiale des comptes**. Pour changer ensuite un mot de passe : `python tools/set_password.py IDENTIFIANT` (saisie masquée).

## Blender, VR et AR

Le modèle de roue est créé dans Blender puis exporté au format glTF binaire. Pour le régénérer :

```powershell
blender --background --python tools/create_blender_assets.py
```

Le reste du matériel utilise les géométries paramétriques Three.js afin de conserver ses animations et réglages. Blender n’est pas nécessaire au lancement de l’application.

Les boutons **Immersion VR / Mode AR** demandent une session WebXR compatible. Le panneau immersif contient les réglages, actions, lectures, enregistrement des mesures et déplacement par pas. Le mode AR retire la salle virtuelle. L’exploitation rédigée se fait après sortie de l’immersion.

WebXR exige un navigateur/appareil compatible et un contexte sécurisé (HTTPS, ou localhost sur l’appareil). Sur un autre appareil, `127.0.0.1` désigne cet appareil : il faut héberger EduLab derrière HTTPS et exposer le serveur réseau. Les modèles de casque, contrôleurs et fonctions AR diffèrent ; **la validation matérielle en casque reste à effectuer**, aucun casque n’étant disponible pendant cette réalisation. Le mode navigateur et le message de repli sans XR sont testés.

## Développement et vérification

```powershell
# Serveur API dans un terminal, Vite dans un autre
python -m uvicorn backend.main:app --reload --port 8000
npm.cmd run dev

# Vérifications
node tests/science.cjs
python -m pytest tests/test_api.py -q
node tests/e2e.cjs
node tests/ui.cjs
```

Les tests navigateur utilisent Chrome installé, des bases temporaires séparées et les ports 8001/8002. Les acquisitions des tests complets sont accélérées par l’horloge de simulation ; le test UI effectue aussi une acquisition Maxwell en temps réel. Les captures sont déposées dans `tests/`. Voir `VALIDATION.md` pour les limites et résultats.

La livraison est locale. Avant ouverture publique : configurer HTTPS, des secrets propres au déploiement, `EDULAB_SECURE_COOKIE=1`, des sauvegardes et les comptes réels. Cette livraison ne configure aucun hébergement externe.
