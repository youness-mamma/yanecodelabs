# Laboratoire Virtuel ENSA Safi — Prototype v0.1

Plateforme de TP virtuels de physique-chimie (CP1 / CP2) avec simulations 3D, visite guidée,
relevé de mesures, exploitation graphique, notation automatique et suivi enseignant.

## Démarrage rapide

**Option 1 — double-clic (Chrome ou Edge)**
Ouvrez `index.html` avec Google Chrome ou Microsoft Edge. Aucune installation, aucun Internet requis.

**Option 2 — petit serveur local (recommandé, obligatoire avec Firefox)**
- Windows : double-cliquez sur `lancer-serveur.bat`
- macOS / Linux : `./lancer-serveur.sh`
puis ouvrez <http://localhost:8080> dans le navigateur. (Python 3 doit être installé.)

## Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
| --- | --- | --- |
| Enseignant / administrateur | `adminensas` | `admin@26` |
| Étudiant (CP1, groupe G2) | `student001` | `stud99@` |

## Parcours étudiant

1. Connexion (onglet **Étudiant**)
2. Choix du **niveau** (CP1 / CP2), du **module**, puis de la **manipulation**
3. **Fiche de séance** : date, heure, groupe, poste, binôme (l'heure réelle est enregistrée en plus)
4. **Visite guidée animée** : la caméra présente chaque appareil, les réglages et les valeurs à mesurer
5. **Manipulation** : réglages, instruments en direct, consignes cochées automatiquement
6. **Mesures** : enregistrement dans le tableau (paramètres expérimentaux propres à chaque séance)
7. **Exploitation** : graphe + régression, saisie du résultat, questions, conclusion
8. **Soumission** : note automatique provisoire et compte rendu imprimable (PDF via « Imprimer »)

## Espace enseignant / admin

- Tableau de bord : inscrits, séances en cours, comptes rendus à corriger, moyennes par TP
- Liste de **tous les étudiants** (recherche, filtres niveau / groupe, export CSV, détail par étudiant)
- **Comptes rendus** : graphe, mesures, valeur de référence, paramètres tirés, correction, appréciation, renvoi
- **Catalogue des 32 TP** : ouverture / fermeture de chaque TP par groupe
- Paramètres : réinitialisation des données de test

## TP disponibles en 3D dans ce prototype

| Code | TP | Valeur déterminée |
| --- | --- | --- |
| CP1-MP-03 | Pendule simple | g (régression T² = f(L)) |
| CP1-CS-01 | Dosage pH-métrique acide faible / base forte | Ca, Véq, pKa |
| CP2-EC-03 | Résonance RLC série | f0, bande passante, Q |
| CP2-OG-01 | Lois de Snell-Descartes, réflexion totale | n, angle limite |

Les 28 autres TP du catalogue apparaissent « Bientôt » (lots 2 et 3 du cahier des charges).

## Structure du projet

```
index.html        connexion (étudiant / enseignant)
etudiant.html     espace étudiant
labo.html         laboratoire 3D
admin.html        espace enseignant / administrateur
css/style.css     charte graphique
js/data.js        comptes, catalogue des TP, étudiants de démonstration
js/store.js       stockage local, authentification simulée, utilitaires
js/lab-engine.js  moteur commun : scène 3D, visite guidée, mesures, notation
js/tps/*.js       un fichier par TP (montage 3D, physique, consignes, exploitation)
js/plot.js        tracé des graphes
js/report.js      compte rendu imprimable
assets/           logo
vendor/           Three.js r149 (licence MIT) + OrbitControls
```

## Personnalisation

- **Logo** : logo officiel de l'ENSA Safi dans `assets/logo-ensa-safi.png` (chemin modifiable dans `js/data.js`).
- **Comptes** : tableau `ACCOUNTS` dans `js/data.js`.
- **Ajouter un TP** : copiez un fichier de `js/tps/`, changez le `code`, puis passez `pilote: true`
  sur la ligne correspondante du catalogue dans `js/data.js` et ajoutez la balise `<script>` dans les pages.

## Limites du prototype (à traiter dans la version serveur)

- Authentification simulée dans le navigateur : les mots de passe sont visibles dans `js/data.js`.
- Données enregistrées dans le navigateur (localStorage) : l'admin ne voit que les séances faites sur le même
  navigateur. La version de production utilisera une API et une base PostgreSQL (cf. cahier des charges).
- Import CSV des étudiants et génération PDF côté serveur non implémentés.

© 2026 ENSA Safi · Prototype réalisé par YaneCode Academy
