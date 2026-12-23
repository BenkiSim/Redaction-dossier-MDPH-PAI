// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'asthme',
  nom: 'Asthme',
  aValider: true,

  // Fiche spécifique asthme (n° 01, SP2A).
  pai: {
    fiche: 'asthme',
    intitule: 'Asthme',
    valeurs: {
      touxSeche: true, geneRespiratoire: true, essoufflement: true, sifflante: true, paleur: true,
      bouffees: '', // selon l'ordonnance
      bronchodilatateur: 'salbutamol',
      inhaler: true, chambre: true,
      delaiAmelioration: '10',
      mesures2: 'Garder au calme, poursuivre la surveillance',
      inhaler2: true, chambre2: true,
      sansAmelioration: true, delaiGravite: '20',
      signesGravite: true,
      poursuivre: true, intervalle: '20',
      chambreGravite: true,
    },
  },

  mdph: {
    besoins: 'Aménagements de la scolarité (PAI).',
    pathologie: 'Asthme (sévérité à préciser)',
    autresPathologies: ['[ ] Rhinite allergique', '[ ] Allergie alimentaire', '[ ] Dermatite atopique'],
    elementsEssentiels: "Asthme persistant non contrôlé malgré un traitement de fond bien conduit (préciser le palier). Exacerbations répétées, recours aux urgences et hospitalisations. Limitation à l'effort, réveils nocturnes.",
    origine: 'maladie',
    signes: ["Gêne respiratoire à l'effort | reguliers", 'Toux et réveils nocturnes | reguliers', 'Exacerbations | ponctuel'],
    evolution: 'fluctuante',
    traitements: ['Corticoïde inhalé, seul ou associé à un bronchodilatateur de longue durée', 'Bronchodilatateur de courte durée en cas de crise', '[ ] Antileucotriène', '[ ] Biothérapie (omalizumab, dupilumab, mépolizumab)'],
    effetsSecondaires: ['[ ] Contraintes des injections', '[ ] Effets des corticoïdes oraux répétés'],
    contraintes: ['Prises quotidiennes avec chambre d\'inhalation', 'Éviction des facteurs déclenchants (tabac, allergènes)', 'Consultations et explorations fonctionnelles régulières'],
    priseEnCharge: { hospitalisations: true, suiviSpecialise: true },
    intervenants: ['[ ] kinesitherapeute | 1 fois par semaine'],
    grille: { deplacerExterieur: 'B', traitement: 'C', suiviSoins: 'C' },
    aidant: true,
    lienAidant: 'Parents',
    interventionAidant: 'Administration des traitements, surveillance des crises, accompagnement aux consultations.',
    scolarite: ['PAI nécessaire', "Adaptation de l'EPS", 'Absences lors des exacerbations et des consultations'],
    remarques: 'Joindre si possible les comptes rendus récents (EFR, hospitalisations).',
  },
};
