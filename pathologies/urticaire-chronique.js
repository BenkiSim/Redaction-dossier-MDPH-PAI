// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
// Ne convient pas à l'angio-œdème héréditaire (bradykinique).
export default {
  id: 'urticaire-chronique',
  nom: 'Urticaire chronique',
  aValider: true,

  pai: {
    intitule: 'Urticaire chronique',
    signes: ['Plaques rouges qui grattent', 'Gonflement lèvres, paupières', '[ ] Démangeaisons diffuses', '[ ] Douleur abdominale'],
    mesures: ['Mettre au calme, rafraîchir la peau', 'Éviter le facteur déclenchant connu', 'Surveiller respiration et voix'],
    traitements: ['Antihistaminique (ordonnance)'],
    signesGravite: ['Gêne respiratoire, voix rauque', 'Gonflement langue, gorge', 'Malaise, pâleur', '[ ] Vomissements répétés'],
    mesuresGravite: ['Allonger (assis si gêne respiratoire)', 'Appeler le 15'],
    traitementsGravite: ['[ ] Adrénaline auto-injectable'],
  },

  mdph: {
    besoins: 'Aménagements de la scolarité (PAI).',
    pathologie: 'Urticaire chronique spontanée',
    autresPathologies: ['[ ] Angio-œdèmes récidivants'],
    elementsEssentiels: "Poussées quotidiennes ou quasi quotidiennes depuis plus de 6 semaines, prurit insomniant, angio-œdèmes récidivants, résistance aux antihistaminiques à dose majorée.",
    origine: 'maladie',
    signes: ['Prurit | reguliers', 'Troubles du sommeil | reguliers', '[ ] Angio-œdèmes | ponctuel'],
    evolution: 'fluctuante',
    traitements: ['Antihistaminiques anti-H1 à dose majorée', '[ ] Omalizumab, injection mensuelle', '[ ] Ciclosporine'],
    effetsSecondaires: ['[ ] Somnolence', '[ ] Contraintes des injections'],
    contraintes: ['Éviction des facteurs déclenchants', 'Trousse d\'urgence à disposition en permanence'],
    priseEnCharge: { suiviSpecialise: true },
    grille: { traitement: 'C', suiviSoins: 'C' },
    aidant: null,
    scolarite: ['Absences lors des poussées', 'Fatigue, troubles de l\'attention', 'PAI nécessaire'],
    remarques: 'Retentissement fonctionnel à documenter précisément (fréquence des poussées, nuits, absences).',
  },
};
