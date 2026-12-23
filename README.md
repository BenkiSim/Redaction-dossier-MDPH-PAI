# Générateur PAI et certificat MDPH (dermatologie pédiatrique)

Application web qui pré-remplit, à partir d'une pathologie choisie :

- la fiche PAI « Conduite à tenir en cas d'urgence » (fiche standard Éduscol) ;
- pour l'allergie alimentaire et l'asthme, les fiches spécifiques Éduscol à la place de la fiche standard : fiche n° 02 allergie (SFA) avec son annexe confidentielle « fiche de liaison allergie », fiche n° 01 asthme (SP2A) ;
- le certificat médical MDPH (Cerfa 15695\*01).

Les deux PDF générés restent des formulaires officiels modifiables. Tout le texte inscrit utilise la même police et la même taille (Helvetica 9 pt). Un libellé ajouté ou modifié trop long pour sa case est écrit plus petit et l'application le signale : le raccourcir permet de garder une taille uniforme. La date du jour et la période de validité du PAI (jusqu'au 31 août suivant) sont inscrites automatiquement.

**Confidentialité** : tout est traité dans le navigateur. Aucune donnée patient n'est enregistrée ni envoyée. Seules les coordonnées du médecin et, si elle est importée, l'image de sa signature sont mémorisées dans le navigateur utilisé.

**Contenu médical** : les fiches des pathologies sont des propositions à valider (bandeau « Contenu proposé à valider » dans l'application). Elles doivent être relues avant tout usage réel.

## Utilisation

1. Choisir la pathologie.
2. Ajuster les éléments : tous les éléments proposés sont cochés par défaut et le courrier joint du PAI est réglé sur « Non » ; décocher ce qui ne convient pas, modifier un texte, ajouter une ligne. Le compteur « places sur la fiche » indique la capacité du formulaire ; au-delà, les éléments sont regroupés dans le dernier emplacement.
3. Dans la section 4, taper le début du nom du médecin, puis éventuellement le début du prénom (par exemple « mart so ») : des propositions apparaissent au fil de la frappe, avec spécialité et lieu d'exercice. Un clic (ou les flèches puis Entrée) remplit le nom, le prénom et le numéro RPPS. Les données viennent de l'Annuaire Santé officiel (extraction en libre accès de l'Agence du Numérique en Santé, API publique de data.gouv.fr) ; seul le texte saisi est envoyé. Spécialité et établissement se choisissent dans des menus ; l'adresse et le téléphone de l'établissement sont remplis automatiquement. La case ADELI du Cerfa reçoit « Sans objet (RPPS) » (répertoire ADELI fermé depuis octobre 2024). Académie et département du PAI sont laissés vides pour la famille.
4. Facultatif : identité du patient (jamais enregistrée).
5. Facultatif : importer une fois une image de signature (photo ou scan sur fond blanc, PNG ou JPEG) dans la section 5. Le fond est rendu transparent, l'image est recadrée puis apposée dans la case « Signature du médecin » du PAI (page 1) et du certificat MDPH (page 8). Elle reste mémorisée dans ce navigateur uniquement ; la case « Apposer la signature » permet de ne pas l'utiliser ponctuellement, le bouton « Supprimer » l'efface (à faire sur un ordinateur partagé). Il s'agit d'une image, pas d'une signature électronique qualifiée.
6. Télécharger le PAI et/ou le certificat MDPH, vérifier et compléter.

## Publication sur GitHub Pages

1. Fusionner la branche de travail dans `main` (ou publier directement depuis la branche).
2. Sur GitHub : **Settings > Pages > Build and deployment**, source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis **Save**.
3. L'adresse apparaît après une à deux minutes, sous la forme `https://<compte>.github.io/R-daction-dossier-MDPH-PAI/`.

GitHub Pages sur un dépôt **privé** nécessite un abonnement payant (GitHub Pro ou supérieur). Avec un compte gratuit, il faut rendre le dépôt public. Cela ne pose pas de problème de confidentialité : le dépôt ne contient aucune donnée patient. Le contenu médical des fiches devient en revanche lisible par tous.

Le fichier `.nojekyll` est indispensable : sans lui, GitHub Pages ignore les fichiers dont le nom commence par `_`.

## Intégration dans Notion

1. Dans une page Notion, taper `/embed` et choisir **Embed**.
2. Coller l'adresse GitHub Pages et valider.
3. Agrandir le bloc pour afficher l'application confortablement.

Si le téléchargement ne se déclenche pas dans le bloc intégré, utiliser le lien **Ouvrir dans un nouvel onglet** affiché en haut à droite de l'application.

## Ajouter un établissement ou une spécialité

Modifier `js/etablissements.js` : copier une entrée de `ETABLISSEMENTS` (nom, adresse, ville, téléphone) ou ajouter un libellé dans `SPECIALITES`. Le choix « Autre » permet aussi une saisie libre sans modifier le code.

## Ajouter ou modifier une pathologie

1. Copier `pathologies/_modele.js` sous un nouveau nom (par exemple `pathologies/pemphigus.js`).
2. Remplir les textes en suivant les conventions décrites dans le fichier :
   - `'Texte'` : élément coché par défaut ;
   - `'[ ] Texte'` : élément proposé mais décoché ;
   - `'Texte | valeur'` : élément avec une fréquence.
3. Ajouter deux lignes dans `pathologies/index.js` (un `import` et une entrée dans la liste).
4. Une fois le contenu relu, passer `aValider` à `false` pour retirer le bandeau.

## Structure

```
index.html                    page de l'application
css/style.css                 mise en forme
js/app.js                     interface
js/choix.js                   conversion d'une fiche pathologie en choix modifiables
js/champs-pai.js              correspondance avec les champs de la fiche PAI
js/champs-mdph.js             correspondance avec les champs du Cerfa
js/remplir.js                 remplissage des PDF (pdf-lib)
js/dates.js                   date du jour, période de validité
js/etablissements.js          établissements et spécialités des menus
js/signature.js               préparation de l'image de signature (fond transparent, recadrage)
js/fiches-pai.js              fiches PAI spécifiques (allergie, asthme) et annexe allergie
js/rpps.js                    propositions de médecins et RPPS au fil de la saisie (Annuaire Santé)
js/vendor/pdf-lib.min.js      bibliothèque pdf-lib 1.17.1 (incluse, sans CDN)
pathologies/                  une fiche par pathologie
formulaires/                  formulaires préparés utilisés par l'application
formulaires/originaux/        formulaires officiels d'origine
outils/preparer-formulaires.mjs  préparation des formulaires (voir ci-dessous)
tests/                        tests automatiques
```

## Préparation des formulaires

Le Cerfa officiel présente un défaut : quatre groupes de cases portent le même nom en page 5 (grille de retentissement) et en page 7 (situation familiale, aidant, emploi). Cocher l'un décochait l'autre. Le script `outils/preparer-formulaires.mjs` sépare ces groupes et renomme les états des cases (encodage d'origine défectueux), sans modifier l'apparence du formulaire. Il n'est à relancer qu'en cas de nouvelle version d'un formulaire officiel :

```bash
npm install
npm run preparer
```

## Publier une modification

Avant chaque publication, lancer `npm run versionner` : un numéro de version est ajouté à chaque fichier chargé, ce qui oblige les navigateurs et les blocs Notion à charger la nouvelle version au lieu d'une copie en cache.

## Tests

```bash
npm install
npm test
```

Pour générer les PDF d'exemple de chaque pathologie dans un dossier `exemples/` :

```bash
node tests/generer-exemples.mjs exemples
```

Pour tester l'application localement (les PDF ne se chargent pas en ouvrant directement le fichier) :

```bash
python3 -m http.server 8000
```

puis ouvrir `http://localhost:8000`.
