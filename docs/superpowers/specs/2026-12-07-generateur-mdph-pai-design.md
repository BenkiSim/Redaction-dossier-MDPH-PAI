# Générateur de certificats MDPH et de PAI en dermatologie pédiatrique

Date : 2026-12-07
Statut : validé, implémenté

## 1. Intention

Un dermatologue pédiatre remplit régulièrement deux formulaires officiels pour ses patients :

- le **certificat médical MDPH** (Cerfa 15695\*01, 8 pages) ;
- la **fiche « Conduite à tenir en cas d'urgence »** du PAI (fiche standard Éduscol, 1 page).

Pour une même pathologie, une grande partie du contenu se répète d'un patient à l'autre (signes, traitements, contraintes, retentissement). L'outil doit réduire ce travail à : choisir une pathologie, cocher ou décocher quelques éléments, télécharger les deux PDF officiels pré-remplis, puis compléter l'identité du patient.

L'outil est une page web hébergée sur GitHub Pages et intégrée dans Notion par un bloc « Embed ».

## 2. Objectifs

- Remplir **les deux formulaires officiels** (et non une reproduction) à partir d'une pathologie choisie.
- Pour chaque pathologie, proposer des éléments pré-cochés, modifiables avant génération.
- Inscrire **automatiquement la date du jour** partout où le formulaire demande une date de rédaction, et calculer la période de validité du PAI.
- Mémoriser les coordonnées du médecin pour ne pas les ressaisir.
- Permettre d'ajouter ou modifier une pathologie en éditant un seul fichier de données, sans compétence en programmation avancée.

## 3. Non-objectifs

- Pas de stockage de données patient, ni en ligne ni dans le navigateur.
- Pas de signature automatique (les champs signature des PDF sont des champs de signature électronique).
- Pas de couverture des rubriques du Cerfa sans rapport avec la dermatologie pédiatrique (déficiences sensorielles, appareillages auditifs et visuels, aides à la mobilité, emploi) : elles restent vides.
- Pas de compte utilisateur, pas de serveur.

## 4. Anti-objectifs (ce qui ferait échouer le projet même s'il fonctionne)

- Une donnée patient qui quitte l'ordinateur du médecin.
- Un PDF généré qui n'est plus un formulaire officiel modifiable (le médecin doit pouvoir corriger un champ après génération).
- Un contenu médical présenté comme validé alors qu'il n'a pas été relu par le médecin.
- Un outil plus long à utiliser que de remplir le formulaire à la main.

## 5. Contraintes

- **Hébergement** : GitHub Pages, site statique. Le dépôt `BenkiSim/R-daction-dossier-MDPH-PAI` est actuellement privé ; Pages sur dépôt privé exige un abonnement GitHub payant, sinon le dépôt doit être rendu public. Aucune donnée patient n'étant dans le dépôt, la publication publique ne pose pas de problème de confidentialité.
- **Intégration Notion** : l'application fonctionne dans un iframe. Si le téléchargement y est bloqué, un lien « Ouvrir dans un nouvel onglet » sert de repli.
- **Tout dans le navigateur** : remplissage des PDF côté client avec `pdf-lib` (bibliothèque incluse dans le dépôt, pas de dépendance à un CDN au moment de l'exécution).
- **Formulaires sources** : stockés dans `formulaires/` :
  - `pai-conduite-a-tenir.pdf` : 51 champs, noms peu explicites (`Texte13`, `undefined_5`) ; correspondance établie par la position des champs.
  - `cerfa-15695-01-certificat-medical-mdph.pdf` : 189 champs (92 textes, 94 cases, 3 signatures). Les grilles A/B/C/D/NSP sont des groupes de boutons radio portant le même nom.
- **Champs étroits du PAI** : les cases « signes » et « traitement » font environ 4 cm sur une ligne. Les libellés doivent être courts ; la taille de police est réduite automatiquement si nécessaire.

## 6. Approches envisagées

| Approche | Avantages | Inconvénients |
|---|---|---|
| **A. Page web unique, HTML + JavaScript, sans compilation, `pdf-lib`** | Publication immédiate, rien à installer, maintenance minimale, pathologies dans des fichiers de données | Interface plus simple qu'avec un framework |
| B. Application avec framework (React ou équivalent) | Interface plus riche | Étape de compilation, publication automatisée, plus lourd à faire évoluer |
| C. Contenu médical stocké dans une base Notion | Édition des textes depuis Notion | Nécessite une clé d'accès Notion visible publiquement : écarté pour sécurité |

**Choix retenu : A**, décidé par le médecin.

## 7. Fonctionnement

### 7.1 Parcours

1. **Choix de la pathologie** dans une liste.
2. **Sélection des éléments** : sections dépliables, éléments pré-cochés selon la pathologie, tous décochables ; possibilité d'ajouter une ligne libre dans chaque liste.
   - Onglet ou section **PAI** : signes d'appel, mesures, traitements, signes de gravité, mesures, traitements, courrier joint oui/non.
   - Onglet ou section **MDPH** : pathologie, éléments essentiels, origine, ancienneté, signes cliniques et fréquence, évolution, traitements, effets secondaires, contraintes, soins nocturnes, suivi, intervenants paramédicaux, grille de retentissement A/B/C/D (valeurs par défaut modifiables), retentissement scolaire et familial, remarques.
3. **Coordonnées du médecin** : saisies une fois, mémorisées dans le navigateur (`localStorage`), modifiables.
4. **Champs facultatifs du patient** : non mémorisés ; s'ils sont laissés vides, ils restent vides dans le PDF.
5. **Génération** : deux boutons, « Télécharger le PAI » et « Télécharger le certificat MDPH ». Le PDF reste un formulaire modifiable (pas d'aplatissement).

### 7.2 Dates automatiques

- PAI, champ « Date » : date du jour (JJ/MM/AAAA).
- PAI, « Fiche établie pour la période suivante » : année scolaire en cours, de la date du jour au 31 août suivant (si la date est entre le 1er septembre et le 31 août, la fin est le 31 août qui suit). Modifiable.
- Cerfa, « Document rédigé à la demande du patient et remis en main propre le » : date du jour.
- Cerfa, page 1, champ « Date » du certificat simplifié : laissé vide, car le certificat complet est rempli.

### 7.3 Données des pathologies

- Un fichier par pathologie dans `pathologies/`, module JavaScript simple (`pathologies/dermatite-atopique.js`) exportant un objet. Un fichier `pathologies/index.js` liste les pathologies actives.
- Chaque élément de liste porte un libellé court (pour le PAI) et, si besoin, un texte long (pour le MDPH), et un indicateur « coché par défaut ».
- Un fichier modèle commenté (`pathologies/_modele.js`) explique comment ajouter une pathologie.

### 7.4 Pathologies de départ

Dermatite atopique sévère, épidermolyse bulleuse héréditaire, ichtyose congénitale, urticaire chronique et angio-œdème, psoriasis sévère, mastocytose cutanée, et une entrée « Autre » vide.

Le contenu médical initial est **une proposition rédigée à partir des connaissances générales**, marquée comme « à valider » dans chaque fichier, et doit être relu par le médecin avant usage réel.

### 7.5 Correspondance avec les champs PDF

- Un fichier `js/champs-pai.js` et un fichier `js/champs-mdph.js` associent chaque donnée de l'application au nom exact du champ PDF.
- Pour le PAI, correspondance établie par position :
  - `Texte1` académie, `Texte2` département, `Texte6` intitulé de la fiche (nom de la pathologie) ;
  - signes d'appel : cases `undefined` à `undefined_4`, textes `Texte13`, `Texte12`, `Texte3`, `Texte4` ;
  - mesures : `Texte16`, `Texte17`, `Texte18`, `   Row1`, `undefined_8` ;
  - traitements : cases `undefined_5`, `undefined_6`, `undefined_7`, `undefined_9`, `undefined_10`, textes `Texte19`, `Texte21`, `Texte20`, `Texte22`, `Texte23` ;
  - signes de gravité : cases `undefined_12` à `undefined_15`, textes `Texte30`, `Texte31`, `Texte32`, `Texte33` ;
  - mesures gravité : `Texte34`, `Texte35` ;
  - traitements gravité : cases `undefined_18` à `undefined_20`, textes `Texte40`, `Texte41`, `Texte42` ;
  - `OUI` / `NON` courrier joint, `Texte50` date, `Texte5` cachet du médecin (coordonnées).
  - La correspondance exacte ligne par ligne (quelle case avec quel texte) est vérifiée par le constructeur en générant un PDF de test.
- Pour le Cerfa, les noms de champs texte sont explicites. Les boutons radio et cases à cocher (`Case à cocher Option P5 4`, etc.) doivent être identifiés en générant un PDF de test où chaque option est cochée puis en contrôlant visuellement. Certains noms apparaissent sur deux pages (par exemple `Case à cocher Option P5 8` sur les pages 5 et 7) : ces champs sont liés dans le PDF ; à signaler et à traiter sans casser le formulaire.

## 8. Structure des fichiers

```
index.html
css/style.css
js/app.js
js/champs-pai.js
js/champs-mdph.js
js/vendor/pdf-lib.min.js
pathologies/index.js
pathologies/_modele.js
pathologies/<pathologie>.js
formulaires/pai-conduite-a-tenir.pdf
formulaires/cerfa-15695-01-certificat-medical-mdph.pdf
README.md   (publication GitHub Pages, intégration Notion, ajout d'une pathologie)
```

## 9. Décisions laissées au constructeur (proposées, signalées comme telles)

- Présentation : une seule page, deux colonnes sur grand écran (sélection à gauche, récapitulatif à droite), une colonne dans l'iframe Notion ; style sobre et lisible.
- Nom des fichiers téléchargés : `PAI_<pathologie>_<AAAA-MM-JJ>.pdf` et `MDPH_<pathologie>_<AAAA-MM-JJ>.pdf` (sans nom de patient).
- Le nom de la pathologie est inscrit dans le champ d'intitulé du PAI (`Texte6`).
- Académie et département du PAI sont mémorisés avec les coordonnées du médecin (ils changent rarement).
- Les trois questions « Depuis votre précédent certificat » (page 1 du Cerfa) restent vides par défaut, avec une option pour les cocher en cas de renouvellement.
- Les coordonnées du médecin sont aussi inscrites dans le cachet du PAI (`Texte5`) et la rubrique 8 du Cerfa.
- Vérification : un script de test local (Node + `pdf-lib`) génère les deux PDF pour chaque pathologie et contrôle que chaque champ visé existe.

## 10. Écarts constatés pendant la réalisation

- Les groupes de cases partagés entre les pages 5 et 7 du Cerfa sont séparés une fois pour toutes par `outils/preparer-formulaires.mjs`, qui produit les formulaires utilisés par l'application (`formulaires/`). Les originaux sont conservés dans `formulaires/originaux/`.
- Le Cerfa ne marque pas ses groupes comme boutons radio : l'option est cochée directement au niveau du PDF (état d'apparence), voir `js/remplir.js`.
- Police et taille uniques : Helvetica 9 pt dans tous les champs des deux documents. Les libellés par défaut sont rédigés pour tenir dans leur case (vérifié par un test). Une liste à puces trop longue est écrite à la suite (« a ; b »). Seul un texte ajouté à la main et trop long est réduit, avec un avertissement dans l'application.
- Signature : ajout, à la demande du médecin, d'une image de signature importée (mémorisée dans le navigateur) dessinée dans la case « Signature du médecin » des deux formulaires. Les champs de signature électronique restent intacts ; l'image n'a pas valeur de signature électronique qualifiée.
- Pathologies ajoutées à la demande du médecin : allergie alimentaire et asthme. Elles utilisent les fiches spécifiques Éduscol fournies par le médecin (allergie n° 02 avec annexe confidentielle, asthme n° 01), décrites dans `js/fiches-pai.js`. Le cachet du médecin y est raccourci automatiquement si la case est trop petite pour la version complète en 9 pt.
- Fichier `.nojekyll` ajouté pour que GitHub Pages serve `pathologies/_modele.js`.
