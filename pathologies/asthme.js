// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'asthme',
  nom: 'Asthme',
  aValider: true,

  pai: {
    intitule: 'Asthme',
    signes: ['Toux sèche persistante', 'Sifflement respiratoire', 'Gêne pour respirer', 'Oppression dans la poitrine'],
    mesures: ['Au calme, en position assise', 'Donner le traitement de crise', 'Ne pas laisser seul', "Réévaluer 10 à 15 minutes après le traitement ; prévenir la famille"],
    traitements: ['Bronchodilatateur (ordonnance)', "Avec chambre d'inhalation"],
    signesGravite: ['Difficulté à parler', 'Lèvres bleues, pâleur', 'Pas d\'effet du traitement', 'Somnolence ou agitation'],
    mesuresGravite: ['Appeler le 15', 'Garder assis, au calme'],
    traitementsGravite: ['Bronchodilatateur renouvelé'],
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
