// MODÈLE DE FICHE PATHOLOGIE
// Pour ajouter une pathologie :
//   1. copier ce fichier sous un nouveau nom (ex. : pemphigus.js) ;
//   2. remplir les textes ;
//   3. ajouter une ligne dans pathologies/index.js.
//
// Conventions dans les listes :
//   'Texte'          élément coché par défaut
//   '[ ] Texte'      élément proposé mais décoché par défaut
//   'Texte | valeur' élément accompagné d'une valeur (fréquence, etc.)
//
// Côté PAI, les champs de la fiche sont étroits : libellés courts
// (environ 25 caractères pour les signes et traitements, 45 pour les mesures).
// Places disponibles : signes 4 (+ zone libre), mesures 4, traitements 5,
// signes de gravité 4, mesures de gravité 2, traitements de gravité 3.
// Au-delà, les éléments sont regroupés dans le dernier emplacement.

export default {
  id: 'identifiant-sans-espace',
  nom: 'Nom affiché dans la liste',
  aValider: true, // passer à false une fois le contenu relu

  // Fiche PAI : standard par défaut. Pour utiliser une fiche spécifique, écrire
  // fiche: 'allergie' ou fiche: 'asthme' avec valeurs: { ... } (voir js/fiches-pai.js,
  // pathologies/allergie-alimentaire.js et pathologies/asthme.js).
  pai: {
    intitule: 'Titre en haut de la fiche',
    signes: ['Signe 1', '[ ] Signe facultatif'],
    mesures: ['Mesure 1'],
    traitements: ['Traitement 1'],
    signesGravite: ['Signe de gravité 1'],
    mesuresGravite: ['Mesure 1'],
    traitementsGravite: [],
  },

  mdph: {
    besoins: 'Besoins exprimés (texte libre, rempli normalement par la famille)',
    pathologie: 'Intitulé de la pathologie',
    autresPathologies: ['[ ] Asthme'],
    elementsEssentiels: 'Diagnostic, facteurs de gravité...',
    antecedents: '',
    origine: 'maladie',           // congenitale | maladie | accident
    anciennete: '',               // naissance | moins1an | de1a5ans | plus5ans | '' (à choisir)
    retardAcquisitions: '',
    // fréquence : permanents | reguliers | ponctuel
    signes: ['Prurit | permanents'],
    precisionsSignes: '',
    evolution: 'fluctuante',      // stabilite | fluctuante | amelioration | aggravation | evolutivite | nonDefinie
    dureeAmelioration: '',
    traitements: [],
    effetsSecondaires: [],
    contraintes: [],
    regime: [],
    priseEnCharge: { hospitalisations: false, soinsNocturnes: false, suiviSpecialise: true, autres: false, frequence: '' },
    precisionsSoins: [],
    // ergotherapeute | infirmiere | kinesitherapeute | orthophoniste | orthoptiste | psychologue | psychomotricien
    intervenants: ['[ ] psychologue | 1 fois par mois'],
    projetTherapeutique: '',
    // A | B | C | D | NSP ; les items non cités valent A (NSP pour les tâches domestiques).
    // Clés : marcher, deplacerInterieur, deplacerExterieur, prehensionDominante,
    // prehensionNonDominante, motriciteFine, communiquer, telephone, autresAppareils,
    // orientationTemps, orientationEspace, securite, comportement, toilette, habiller,
    // manger, couper, eliminationUrinaire, eliminationFecale, traitement, suiviSoins,
    // courses, repas, menage, demarches, budget
    grille: { traitement: 'C' },
    precisionsMobilite: '',
    precisionsCognition: '',
    conduiteEmotionnelle: '',
    precisionsEntretien: '',
    precisionsVieQuotidienne: '',
    situationFamiliale: 'vieFamiliale', // vieFamiliale | isolement | rupture
    aidant: true,                       // true | false | null
    lienAidant: 'Parents',
    interventionAidant: '',
    precisionsVieSociale: '',
    scolarite: [],
    remarques: '',
  },
};
