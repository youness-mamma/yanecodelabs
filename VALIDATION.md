# Vérification de la livraison EduLab

## Résultats techniques

- Construction de production React/Vite : réussie.
- 14 simulations chargées ; dix nouvelles séries scientifiques vérifiées sur 20 jeux de paramètres chacune, plus 20 séries cuivre et 20 séries du liquide B : **240 séries** cohérentes avec leur modèle et leur tolérance.
- Tests API : **6 scénarios réussis**, couvrant rôles, affectations, séquencement avant/après TP, propriété des séances, protection des paramètres et notes, verrouillage, correction/réouverture, persistance, origine des requêtes et intégration Claude simulée.
- Test navigateur complet : **14 séances soumises**, avec mesures, exploitation graphique, réponses, conclusion, note serveur, compte rendu, test final, correction humaine et analytics. Aucune erreur JavaScript observée pendant ces parcours.
- Blender 4.5.14 LTS exécuté en arrière-plan : source `.blend` créée et GLB exporté. Le test UI vérifie le chargement effectif du GLB dans la scène.
- Test UI complémentaire réussi : QCM via les boutons, création de séance, dix étapes de visite, acquisition Maxwell en temps réel, saisie précise, sauvegarde/reprise des réglages et mesures, sortie de l’iframe, message sans WebXR, rapport imprimable/PDF et catalogue mobile à 390 px sans débordement horizontal.
- Chrome est lancé avec rendu WebGL logiciel pour l’automatisation. Les tests complets accélèrent l’horloge des acquisitions ; le test UI complémentaire utilise aussi les boutons et une acquisition Maxwell en temps réel.

Les tests utilisent des bases temporaires séparées, sans ajouter de résultats fictifs au tableau de bord livré.

## Modèles et limites

| TP | Modèle retenu / limites |
|---|---|
| Maxwell | Première descente au repos, fils sans glissement, a=mg/(m+I/r²), z=at²/2 ; 5 distances imposées, m=436 g, r=4 mm ; lectures arrondies ; énergies calculées avec l’inertie mesurée. |
| Plan incliné | Accélération g sin α, angle constant pendant la série, absence de frottement. |
| Projectile | Trajectoire balistique sans frottement, départ/arrivée à même altitude, vitesse initiale constante par série. |
| Équipotentielles | Champ uniforme central entre plaques parallèles ; effets de bord exclus. |
| Solénoïde | B proportionnel à I, petite correction géométrique du solénoïde long ; sonde centrée. |
| Conductivité | Étalonnage linéaire dans une plage diluée, température supposée constante ; cinq étalons puis une inconnue. |
| Diffraction | Fraunhofer, laser 532 nm, géométrie exacte x=D tan θ ; figure sinc², repérage guidé des cinq minima. |
| Calorimétrie | Système adiabatique idéal, étalonnage électrique 12 V / 2 A / 120 s, puis cinq masses du même métal ; comparaison Cu/Al possible. Animation ×30 ; temps physique conservé. |
| Viscosité | Loi de Stokes en régime limite, deux liquides newtoniens à 25 °C, contrôle Re<1, effets de paroi exclus. Animation ×3 ; temps physique conservé. |
| Hydrostatique | Face 8×10 cm, pivot fixe à 20 cm du bas, équilibre des moments ; intégration partielle/complète, pressions sur les arcs du quadrant sans moment au pivot. |

Le résultat principal des séries multi-matériaux porte sur le premier métal ou liquide mesuré. Une deuxième série fournit une comparaison graphique. Les protocoles CP1 du catalogue fourni restent des propositions pédagogiques ; leur homologation dans le programme local appartient à l’équipe enseignante.

Les tests numériques vérifient la cohérence du programme avec les équations implémentées. Ils ne remplacent pas une validation pédagogique par un enseignant ni la comparaison expérimentale avec le matériel réel. Le montage 3D comporte des agrandissements de pièces pour la lisibilité.

## Intégrations externes

- **Claude** : gestion des rôles, données transmises, appel serveur et cas d’indisponibilité vérifiés avec une réponse de test. Aucune clé réelle n’a été fournie ; aucun appel facturé réel n’est présenté comme validé.
- **WebXR** : sessions VR/AR, panneau 3D de réglages et lectures, sélection par contrôleur, déplacement et sortie implémentés. Le repli navigateur est testé. Aucun casque/téléphone AR disponible : confort, tracking, contrôleurs et compatibilité de l’appareil restent à valider matériellement.
- **Déploiement** : application locale sur 127.0.0.1:8000. Aucun hébergement public ni certificat HTTPS installé.

## Points de fonctionnement

- Une tentative au QCM préparatoire ouvre le laboratoire ; il n’y a pas de seuil obligatoire de réussite.
- La note automatique de rédaction porte sur la complétude ; elle reste provisoire. Seul le professeur valide la note finale.
- Les dates limites des affectations sont des indications de planification dans cette version ; le retrait d’affectation ferme réellement l’accès aux nouvelles manipulations.
- Une simulation interrompue pendant une acquisition exige une nouvelle acquisition après reprise. Les mesures déjà enregistrées et réglages sont restaurés.
- Les polices Web sont facultatives : sans connexion, les polices de remplacement assurent l’affichage. Les scripts, modèles et bibliothèques 3D sont servis localement.
- La version initiale est conservée dans `prototype/` et dans son ZIP ; les documents de cadrage initiaux restent des références historiques, avec les exclusions validées rappelées dans `README.md`.
