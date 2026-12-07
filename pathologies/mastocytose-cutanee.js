// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'mastocytose-cutanee',
  nom: 'Mastocytose cutanée',
  aValider: true,

  pai: {
    intitule: 'Mastocytose cutanée',
    signes: ['Rougeur, bouffée de chaleur', 'Démangeaisons', 'Lésion gonflée, bulle', '[ ] Douleur abdominale, diarrhée'],
    mesures: ['Mettre au calme et au frais', 'Ne pas frotter les lésions', 'Éviter les changements de température', 'Protéger la bulle, ne pas percer'],
    traitements: ['Antihistaminique (ordonnance)', '[ ] Anti-H2 (ordonnance)'],
    signesGravite: ['Malaise, pâleur', 'Gêne respiratoire', 'Rougeur généralisée', '[ ] Vomissements répétés'],
    mesuresGravite: ['Allonger, jambes surélevées', 'Appeler le 15'],
    traitementsGravite: ['[ ] Adrénaline auto-injectable'],
  },

  mdph: {
    besoins: 'Aménagements de la scolarité (PAI).',
    pathologie: 'Mastocytose cutanée (forme à préciser)',
    elementsEssentiels: "Accumulation de mastocytes dans la peau. Poussées de prurit, flushs et bulles déclenchés par frottements, chaleur, effort et certains médicaments. Risque de réaction systémique.",
    origine: 'maladie',
    signes: ['Prurit | reguliers', 'Flushs | ponctuel', '[ ] Bulles | ponctuel', '[ ] Troubles digestifs | ponctuel'],
    evolution: 'amelioration',
    dureeAmelioration: "Régression fréquente à l'adolescence",
    traitements: ['Antihistaminiques anti-H1', '[ ] Anti-H2', '[ ] Cromoglycate de sodium', '[ ] Adrénaline auto-injectable'],
    contraintes: ['Éviction des facteurs déclenchants (frottements, eau chaude, certains antalgiques et anesthésiques)', "Trousse d'urgence en permanence"],
    priseEnCharge: { suiviSpecialise: true },
    grille: { traitement: 'C', suiviSoins: 'C' },
    aidant: null,
    scolarite: ['PAI nécessaire', "Adaptation de l'EPS et des sorties", "Information de l'équipe sur les facteurs déclenchants"],
    remarques: 'Demande à réserver aux formes diffuses ou bulleuses avec symptômes fréquents.',
  },
};
