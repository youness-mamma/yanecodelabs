# EduLab XR + AI — Cahier des charges officiel

> Document de référence pour Codex.
> Ce fichier reprend uniquement les éléments communiqués dans le cahier des charges fourni pour le projet. Il ne constitue pas une extension fonctionnelle de la V1.

## 1. Intitulé du projet

**EduLab XR + AI** — Laboratoire virtuel immersif et intelligent pour les travaux pratiques scientifiques.

## 2. Objectif général

Développer une plateforme éducative accessible sur le Web permettant aux étudiants de réaliser des expériences scientifiques interactives en 3D, avec un accompagnement par intelligence artificielle pédagogique.

Le projet vise à proposer un environnement numérique de travaux pratiques permettant de simuler des expériences scientifiques, de manipuler des paramètres, d'observer les résultats et d'évaluer l'apprentissage.

## 3. Fonctionnalités minimales attendues

Le MVP doit couvrir au minimum les capacités suivantes :

1. **Laboratoire 3D interactif** permettant de représenter un environnement expérimental.
2. **Au moins une expérience scientifique complète et animée**.
3. **Manipulation des paramètres expérimentaux** par l'étudiant.
4. **Assistant IA pédagogique** pour accompagner l'étudiant pendant l'expérience.
5. **Évaluation des acquis** à travers des mécanismes de test ou de vérification.
6. **Génération d'un compte rendu** ou d'une restitution des résultats de l'expérience.

## 4. Technologies envisagées dans le cahier des charges

Les technologies mentionnées pour la réalisation du projet sont :

- **React / JavaScript** pour la plateforme Web.
- **Three.js** pour les scènes 3D et les animations interactives.
- **Blender** pour la modélisation 3D.
- **WebXR** pour l'extension immersive VR / AR.
- **Python / FastAPI** pour le backend et les services applicatifs.
- **LLM API** pour l'assistant pédagogique.

> Dans la spécification V1 de l'équipe, le fournisseur LLM est fixé à **Claude d'Anthropic**.

## 5. Axes de travail demandés

Le projet ne se limite pas au développement du démonstrateur. Le cahier des charges demande également un travail d'analyse et de viabilité du projet EdTech.

### 5.1 Étude de marché

- Étudier le marché EdTech.
- Prendre en compte le contexte du Maroc et de l'Afrique.
- Estimer les dimensions de marché selon une approche **TAM / SAM / SOM**.

### 5.2 Analyse concurrentielle

Étudier des solutions existantes et les comparer au projet, notamment :

- Labster
- PhET
- PraxiLabs
- Amrita OLabs

### 5.3 Enquête terrain

- Réaliser une enquête auprès d'au moins **50 étudiants et enseignants**.
- Construire **3 personas** représentatifs.

### 5.4 Business model

- Construire un **Lean Canvas**.
- Définir un modèle de revenus.
- Réfléchir à une stratégie de tarification.

### 5.5 KPIs

Définir des indicateurs permettant d'évaluer le projet selon plusieurs dimensions :

- pédagogiques ;
- usage ;
- techniques ;
- business.

### 5.6 Architecture et MVP

- Définir l'architecture de la plateforme.
- Préciser les interactions entre le frontend 3D, le backend et le LLM.
- Réaliser des maquettes.
- Construire un démonstrateur fonctionnel.

### 5.7 Planning et budget

- Établir un planning de réalisation sur **3 semaines**.
- Répartir les rôles dans l'équipe.
- Estimer les coûts du projet.

### 5.8 SWOT et risques

Réaliser :

- une analyse des forces ;
- des faiblesses ;
- des opportunités ;
- des menaces ;
- des principaux risques du projet.

## 6. Livrables demandés

Les livrables principaux mentionnés sont :

- **Rapport écrit : 15 à 20 pages**.
- **Pitch : 10 minutes**.
- **MVP / démonstrateur fonctionnel**.

## 7. Organisation du travail

Le cahier des charges indique :

- une équipe de **3 à 4 étudiants** ;
- une durée de réalisation de **3 semaines** ;
- une revue d'avancement à mi-parcours.

## 8. Règle d'utilisation par Codex

Codex doit utiliser ce document comme **référence des objectifs officiels du projet et des livrables attendus**.

Il ne doit pas considérer que toutes les technologies ou fonctionnalités mentionnées ici sont déjà implémentées dans le prototype.

Pour connaître le périmètre exact de la V1 décidée par l'équipe, Codex doit également lire le document :

**`EDULAB_SPECIFICATION_V1_VALIDEE.md`**
