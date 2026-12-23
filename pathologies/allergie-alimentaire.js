// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'allergie-alimentaire',
  nom: 'Allergie alimentaire',
  aValider: true,

  // Fiche spécifique allergie (n° 02, SFA) : les signes et les bons réflexes
  // sont imprimés sur la fiche ; seules les cases à compléter sont proposées ici.
  pai: {
    fiche: 'allergie',
    intitule: 'Allergie alimentaire',
    valeurs: {
      autreSigne: '',
      reflexe1: "Donner l'antihistaminique",
      reflexe4: '',
      adrenaline: '', // stylo et dose selon l'ordonnance
      bouffees: '',
      bronchodilatateur: 'salbutamol',
    },
  },

  // Annexe confidentielle : fiche de liaison allergie.
  annexe: {
    valeurs: {
      diagnostic: 'Allergie alimentaire IgE-médiée',
      allergene: '', // à préciser
      traces: 'non',
      travauxManuels: true,
      restauration: true,
      regimeSpecifique: true,
      panierRepas: true,
      gouterFamille: true,
      soins: 'non',
      trousse: 'oui',
      antihistaminique: true,
      copiePAI: true,
    },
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
