// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
// Adrénaline auto-injectable décochée par défaut : la cocher si elle est prescrite.
export default {
  id: 'allergie-alimentaire',
  nom: 'Allergie alimentaire',
  aValider: true,

  pai: {
    intitule: 'Allergie alimentaire',
    signes: ['Démangeaisons, urticaire', 'Gonflement lèvres, paupières', 'Picotements de la bouche', 'Douleur abdominale, nausée'],
    mesures: ["Arrêter l'aliment, rincer", 'Ne pas laisser seul', 'Surveiller respiration et voix', "Si aggravation : appliquer la conduite à tenir des signes de gravité"],
    traitements: ['Antihistaminique (ordonnance)', '[ ] Bronchodilatateur (si asthme)'],
    signesGravite: ['Gêne respiratoire, toux', 'Voix rauque, gorge serrée', 'Malaise, pâleur', 'Vomissements répétés'],
    mesuresGravite: ['Adrénaline si prescrite', 'Allonger, puis appeler le 15'],
    traitementsGravite: ['[ ] Adrénaline auto-injectable', '[ ] Bronchodilatateur (si asthme)'],
  },

  mdph: {
    besoins: 'Aménagements de la scolarité et de la restauration scolaire (PAI).',
    pathologie: 'Allergie alimentaire (aliment(s) à préciser)',
    autresPathologies: ['[ ] Asthme', '[ ] Dermatite atopique'],
    elementsEssentiels: "Allergie alimentaire IgE-médiée avec antécédent de réaction (préciser l'aliment, la date et la gravité). Risque de réaction sévère lors d'une exposition accidentelle. Éviction stricte et trousse d'urgence en permanence.",
    origine: 'maladie',
    signes: ['Réactions lors des expositions accidentelles | ponctuel'],
    evolution: 'nonDefinie',
    traitements: ["Éviction stricte de l'aliment", "Trousse d'urgence : antihistaminique", '[ ] Adrénaline auto-injectable', '[ ] Induction de tolérance orale'],
    contraintes: ["Lecture systématique des étiquettes", "Vigilance permanente lors des repas, sorties et goûters", "Trousse d'urgence à disposition en permanence"],
    regime: ["Régime d'éviction (aliment(s) à préciser)", '[ ] Panier-repas fourni par la famille'],
    priseEnCharge: { suiviSpecialise: true },
    grille: { manger: 'B', securite: 'B', traitement: 'C', suiviSoins: 'B' },
    aidant: true,
    lienAidant: 'Parents',
    interventionAidant: 'Préparation des repas, contrôle des aliments, surveillance permanente.',
    scolarite: ['PAI nécessaire', 'Restauration scolaire adaptée ou panier-repas', "Information de l'équipe et des accompagnants des sorties"],
    remarques: "Une demande MDPH n'est en général justifiée que pour les allergies multiples ou sévères avec retentissement important.",
  },
};
