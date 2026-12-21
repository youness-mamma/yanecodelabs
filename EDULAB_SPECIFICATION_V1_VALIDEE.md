# EduLab XR + AI — Spécification fonctionnelle V1 validée

> Source de vérité fonctionnelle pour Codex.
> Ce document décrit les décisions validées pour faire évoluer le MVP existant vers la V1 du projet.

## 1. Principe fondamental

La V1 doit **faire évoluer le prototype existant sans casser sa logique fonctionnelle**.

Le ZIP du MVP fourni à Codex constitue la base du projet. La nouvelle version doit conserver tout ce qui est déjà utile et fonctionnel, puis ajouter les fonctionnalités validées dans ce document.

### Règles obligatoires

- Ne pas supprimer les fonctionnalités existantes sans validation explicite.
- Ne pas supprimer les TP déjà développés.
- Ne pas remplacer les simulations existantes par de simples maquettes.
- Ne pas reconstruire le projet de zéro en ignorant le prototype.
- Préserver les modèles scientifiques, les interactions, les mesures, les graphiques, les évaluations et les comptes rendus déjà fonctionnels.
- Toute migration vers React / FastAPI doit être progressive et accompagnée de tests de non-régression.

## 2. Stack technique validée

La stack imposée pour la V1 est :

| Couche | Technologie |
|---|---|
| Frontend | React + JavaScript |
| Scènes et animations 3D | Three.js |
| Modélisation 3D | Blender |
| Immersion | WebXR |
| Backend | Python + FastAPI |
| Intelligence artificielle | Claude API — Anthropic |

L'application doit conserver un mode Web classique et ajouter un mode immersif WebXR destiné à un casque XR compatible.

## 3. Interface professeur

### F1 — Dashboard analytique avancé

Le dashboard professeur ne doit pas être limité à des compteurs simples tels que : nombre de TP réalisés, corrigés ou validés.

Il doit être conçu comme un véritable espace de **data analytics pédagogique** permettant au professeur d'extraire des informations utiles à la prise de décision.

Les analyses doivent notamment permettre d'étudier :

- les performances par classe ;
- les performances par groupe ;
- les performances par étudiant ;
- les performances par TP ;
- le temps moyen de réalisation de chaque TP ;
- les TP sur lesquels les étudiants passent anormalement beaucoup de temps ;
- les TP réussis facilement ;
- les TP présentant des taux d'échec élevés ;
- les erreurs ou lacunes récurrentes ;
- les concepts qui semblent mal maîtrisés ;
- les différences de performance entre groupes ;
- les tendances dans le temps ;
- les résultats des QCM de préparation ;
- les résultats des tests après TP ;
- les données utiles pour améliorer les simulations ou la méthodologie pédagogique.

L'objectif est de produire des **insights réellement exploitables** afin d'aider le professeur à adapter son enseignement, ses TP et ses simulations.

### Visualisations

Les visualisations doivent être professionnelles et adaptées à chaque information analysée.

Le dashboard doit privilégier des diagrammes, graphiques et visualisations de niveau SaaS / data analytics, avec une hiérarchie visuelle claire.

Les visualisations doivent être cohérentes avec les données et ne pas utiliser un type de graphique uniquement pour des raisons décoratives.

## 4. Gestion des classes et groupes

La gestion des étudiants doit suivre une hiérarchie claire :

**Classe → Groupe → Étudiants**

Les classes initiales sont :

- CP1
- CP2

Chaque classe peut contenir plusieurs groupes.

Les éléments suivants doivent respecter cette organisation :

- affectation des TP ;
- consultation des étudiants ;
- résultats ;
- évaluations ;
- comptes rendus ;
- analyses du dashboard.

Il ne faut pas présenter tous les étudiants dans une seule liste globale lorsque l'organisation par classe et groupe est disponible.

## 5. Création des TP — Option C validée

Le professeur doit disposer de **deux modes complémentaires** pour créer un TP.

### F2A — Création pédagogique classique

Le professeur peut :

- saisir les informations du TP à travers un formulaire ;
- définir son contenu pédagogique ;
- associer le TP à une simulation 3D déjà développée dans la plateforme.

Le formulaire devra être relié au modèle de données du TP.

### F2B — Génération automatique d'une nouvelle simulation 3D

Le professeur peut décrire librement **n'importe quelle expérience scientifique** et lancer sa génération.

La demande n'est pas limitée aux quatre TP existants ni à un catalogue prédéfini.

Le système doit utiliser Claude et le moteur de simulation pour construire une nouvelle expérience interactive.

La fonctionnalité doit viser la génération des éléments nécessaires à un TP, notamment selon les capacités techniques retenues :

- description et objectifs ;
- modèle scientifique ;
- paramètres ;
- objets ou équipements nécessaires ;
- scène 3D ;
- interactions ;
- animations ;
- mesures ;
- exploitation pédagogique ;
- questions / évaluation.

### Règle scientifique obligatoire

Une demande libre ne signifie pas que toute simulation peut être garantie comme valide automatiquement.

Le système doit :

- signaler les limites techniques ;
- éviter d'inventer silencieusement des lois physiques ou résultats ;
- prévoir une étape de prévisualisation et de validation avant publication ;
- empêcher l'exécution non contrôlée de code arbitraire généré par le LLM.

## 6. Immersion WebXR

La V1 doit intégrer une véritable option d'immersion XR à partir de WebXR.

L'objectif est de pouvoir utiliser un casque XR compatible pour entrer dans les simulations du laboratoire.

Le mode XR doit être une extension du laboratoire 3D existant et non un remplacement du mode navigateur classique.

À prévoir :

- entrée et sortie du mode XR ;
- navigation / déplacement dans la scène ;
- interaction avec les équipements ;
- manipulation des objets ou contrôles lorsque cela est pertinent ;
- adaptation de l'interface aux contraintes d'un casque XR ;
- maintien d'un mode desktop utilisable sans casque.

Le casque exact n'est pas encore figé dans cette spécification ; la compatibilité WebXR devra être vérifiée avant l'achat et les tests finaux.

## 7. Assistant IA pour la correction des comptes rendus

Un assistant Claude doit être intégré à la page **« Comptes rendus »** de l'interface professeur.

Son rôle est d'aider le professeur à réduire le temps consacré à la lecture et à la correction des travaux étudiants.

L'assistant doit pouvoir, selon les données disponibles :

- analyser le compte rendu ;
- détecter des incohérences ou erreurs ;
- comparer les réponses aux éléments attendus ;
- mettre en évidence les points à vérifier ;
- proposer des commentaires pédagogiques ;
- proposer une correction ou une aide à la notation.

### Règle de gouvernance

Le professeur conserve le contrôle final.

L'IA est une aide à la correction et ne doit pas être présentée comme une autorité pédagogique autonome qui valide définitivement la note sans intervention humaine.

## 8. Interface étudiant

### E1 — Affichage personnalisé des TP

Chaque étudiant doit voir uniquement les TP qui lui sont attribués.

Il ne doit pas voir les TP affectés à d'autres étudiants ou groupes lorsqu'ils ne font pas partie de son parcours.

L'affichage doit être lié aux affectations définies par le professeur.

### E2 — Mode préparation

Avant de commencer le TP, l'étudiant dispose d'une phase de préparation contenant :

1. une fiche présentant les concepts ou connaissances à maîtriser ;
2. un QCM préparatoire.

Cette étape doit aider l'étudiant à vérifier qu'il possède les prérequis nécessaires avant de lancer l'expérience.

Les résultats du QCM doivent pouvoir alimenter les analyses du professeur.

### E3 — Réalisation normale du TP

Le parcours normal du TP existant doit être conservé et enrichi, sans casser :

- la simulation 3D ;
- les manipulations ;
- les instruments ;
- les mesures ;
- les consignes ;
- l'exploitation ;
- le compte rendu ;
- l'évaluation déjà existante.

### E4 — Mode libre

L'étudiant doit pouvoir entrer dans un mode d'expérimentation libre.

Dans ce mode, il peut :

- explorer la simulation ;
- manipuler les équipements ;
- modifier les paramètres ;
- réaliser des essais ;
- tester différentes conditions ;
- observer les résultats sans suivre obligatoirement le scénario pédagogique principal du TP.

Le mode libre ne doit pas supprimer le mode TP guidé.

### E5 — Test après le TP

Après la réalisation du TP, l'étudiant doit pouvoir passer une évaluation finale.

Cette évaluation sert à mesurer ce qu'il a compris après l'expérience.

Les résultats doivent être disponibles pour le professeur et pourront alimenter le dashboard analytique.

## 9. Parcours étudiant cible

Le parcours général attendu est :

1. Connexion.
2. Consultation uniquement des TP attribués.
3. Ouverture d'un TP.
4. Consultation de la fiche de préparation.
5. QCM préparatoire.
6. Réalisation du TP guidé et/ou accès au mode libre selon le parcours prévu.
7. Manipulations et mesures.
8. Exploitation des résultats.
9. Compte rendu.
10. Test final après TP.
11. Enregistrement des résultats et progression.

## 10. Parcours professeur cible

Le professeur doit pouvoir :

1. consulter son dashboard analytique ;
2. naviguer par classe puis groupe ;
3. consulter les étudiants ;
4. créer un TP pédagogique classique ;
5. associer une simulation existante ;
6. demander la génération automatique d'une nouvelle expérience ;
7. prévisualiser et valider une simulation générée ;
8. attribuer des TP ;
9. consulter les résultats ;
10. consulter les comptes rendus ;
11. utiliser Claude comme assistant de correction ;
12. exploiter les analytics pour améliorer son enseignement et ses TP.

## 11. Fonctionnalités du MVP à préserver

Le ZIP du prototype est la source de vérité pour déterminer précisément ce qui existe déjà.

Selon les éléments documentés dans le projet, Codex doit notamment préserver et vérifier :

- les TP 3D pilotes existants ;
- le catalogue de TP existant ;
- le moteur Three.js ;
- les scènes et animations ;
- les visites guidées ;
- les réglages ;
- les instruments en direct ;
- les mesures ;
- les tableaux de mesures ;
- les graphiques et régressions ;
- les consignes ;
- l'exploitation ;
- les questions ;
- la notation ;
- les comptes rendus ;
- les interfaces et parcours déjà disponibles côté étudiant et professeur.

Avant toute migration ou refactorisation, Codex doit auditer les fichiers du ZIP et produire un inventaire réel de ces fonctionnalités.

## 12. Référence technique pour les TP 3D

Le fichier :

**`SKILLyanecode-tp3d.md`**

doit être fourni à Codex comme documentation du format actuel des TP 3D.

Il décrit notamment :

- le contrat `window.TP_DEFS[code]` ;
- la construction des scènes Three.js ;
- les paramètres ;
- les contrôles ;
- les actions ;
- les instruments ;
- les mesures ;
- l'exploitation ;
- les questions ;
- les visites guidées ;
- les règles d'intégration et de test.

Codex doit l'utiliser pour comprendre le moteur existant avant de modifier son architecture.

## 13. Référence visuelle

Référence principale :

**https://www.virtuallabsimulator.co**

Une archive contenant des captures de référence est également fournie :

**`design reference.zip`**

Ces sources servent à inspirer :

- la direction visuelle ;
- la hiérarchie ;
- les cartes ;
- la navigation ;
- la présentation des expériences ;
- les pages marketing ou éducatives pertinentes ;
- la qualité globale de l'interface.

Elles ne doivent pas être copiées pixel par pixel.

Le design final doit être propre, professionnel, cohérent et adapté à EduLab XR + AI.

## 14. Design du dashboard

Le dashboard professeur doit visuellement se rapprocher d'une plateforme SaaS moderne d'analyse de données.

Exigences :

- lisibilité élevée ;
- hiérarchie claire ;
- graphiques professionnels ;
- filtres utiles ;
- possibilité de comparer classes, groupes, TP ou périodes lorsque les données le permettent ;
- mise en avant des insights pédagogiques ;
- éviter une interface composée uniquement de cartes KPI basiques.

## 15. Données et backend

La migration vers FastAPI doit permettre de sortir progressivement d'une logique uniquement locale dans le navigateur.

Le backend devra être capable de gérer les données nécessaires à la V1, notamment :

- utilisateurs ;
- rôles ;
- classes ;
- groupes ;
- étudiants ;
- professeurs ;
- TP ;
- simulations ;
- affectations ;
- séances ;
- mesures ;
- résultats ;
- QCM ;
- évaluations finales ;
- comptes rendus ;
- données analytiques ;
- demandes de génération IA.

Le modèle de données exact doit être proposé par Codex puis validé avant migration complète.

## 16. Claude — règles techniques

- Toutes les clés API Claude doivent rester côté serveur.
- Ne jamais mettre une clé Anthropic dans le frontend React.
- FastAPI doit servir d'intermédiaire entre le frontend et Claude.
- Les prompts et réponses utiles doivent être structurés et validés.
- Le système doit prévoir les erreurs réseau ou indisponibilités de l'API.
- Les fonctionnalités IA ne doivent pas casser les parcours non-IA existants.

## 17. Sécurité de la génération automatique

La génération automatique de TP est une fonctionnalité critique.

Codex doit éviter une architecture dans laquelle Claude génère du JavaScript arbitraire directement exécuté dans le navigateur sans contrôle.

Il doit proposer une approche contrôlée, par exemple à partir d'une représentation structurée de la simulation et d'un ensemble de composants / comportements autorisés, ou toute autre architecture équivalente garantissant la sécurité et la stabilité.

Cette architecture doit être expliquée avant implémentation.

## 18. Exigences de non-régression

Avant les changements majeurs :

1. documenter le comportement actuel ;
2. tester les TP existants ;
3. conserver un état de référence ;
4. migrer progressivement ;
5. retester après chaque phase.

La V1 n'est validée que si les nouvelles fonctionnalités fonctionnent **et** si les fonctionnalités utiles du MVP continuent de fonctionner.

## 19. Stratégie de développement avec Codex

Codex doit travailler par phases et ne pas implémenter toute l'application en une seule modification massive.

### Phase 0 — Audit du MVP

- lire le projet ;
- identifier l'architecture ;
- inventorier les fonctionnalités ;
- identifier les dépendances ;
- tester l'application actuelle ;
- identifier les risques de régression.

### Phase 1 — Architecture cible

- architecture React ;
- architecture FastAPI ;
- modèle de données ;
- stratégie de migration ;
- stratégie Claude ;
- stratégie WebXR.

Aucun changement massif avant validation.

### Phase 2 — Migration et préservation

Faire fonctionner les capacités existantes dans la nouvelle architecture sans perte fonctionnelle.

### Phase 3 — Interface professeur

Ajouter :

- classes et groupes ;
- analytics ;
- création pédagogique des TP ;
- affectation ;
- comptes rendus ;
- assistant de correction.

### Phase 4 — Interface étudiant

Ajouter :

- TP attribués uniquement ;
- fiche de préparation ;
- QCM ;
- mode libre ;
- test final.

### Phase 5 — Génération automatique

Implémenter le pipeline de génération de nouvelles simulations de manière progressive, contrôlée et testable.

### Phase 6 — WebXR

Adapter les simulations et interactions compatibles au casque XR.

### Phase 7 — Design et polish

Appliquer le système visuel validé sur l'ensemble de la plateforme.

### Phase 8 — Tests finaux

- tests fonctionnels ;
- tests de non-régression ;
- tests scientifiques ;
- tests UX ;
- tests Claude ;
- tests XR ;
- préparation de la démonstration hackathon.

## 20. Critères globaux de réussite

La V1 doit :

- préserver le travail utile du MVP ;
- proposer une expérience utilisateur professionnelle ;
- fonctionner avec la stack imposée ;
- offrir un vrai parcours professeur et étudiant ;
- exploiter l'IA de façon pertinente ;
- produire des analytics pédagogiques exploitables ;
- permettre une génération automatique de TP avec contrôle et validation ;
- proposer une expérience WebXR sur casque compatible ;
- rester démontrable, stable et cohérente pour le hackathon.

## 21. Instructions à Codex avant de coder

Avant toute modification, Codex doit produire :

1. un audit détaillé du ZIP ;
2. l'inventaire exact des fonctionnalités existantes ;
3. une matrice « existant / à conserver / à modifier / à ajouter » ;
4. les risques de régression ;
5. l'architecture cible proposée ;
6. le modèle de données proposé ;
7. le plan de migration React + FastAPI ;
8. l'architecture de génération automatique avec Claude ;
9. la stratégie WebXR ;
10. l'analyse des références visuelles ;
11. le plan d'implémentation détaillé ;
12. les décisions qui nécessitent validation.

**Ne pas commencer à coder avant validation de ce plan.**
