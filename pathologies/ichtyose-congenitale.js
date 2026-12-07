// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'ichtyose-congenitale',
  nom: 'Ichtyose congénitale',
  aValider: true,

  pai: {
    intitule: 'Ichtyose congénitale',
    signes: ['Visage rouge, chaud', "Fatigue à l'effort, à la chaleur", 'Fissures douloureuses', '[ ] Démangeaisons'],
    mesures: ['Transpire peu : mettre au frais, brumiser', 'Faire boire, retirer les vêtements en trop', "Appliquer l'émollient, protéger"],
    traitements: ["Brumisateur d'eau (trousse)", 'Émollient (trousse)'],
    signesGravite: ['Malaise à la chaleur', 'Confusion, somnolence', '[ ] Fièvre, peau infectée'],
    mesuresGravite: ['Allonger au frais, refroidir, appeler le 15'],
    traitementsGravite: [],
  },

  mdph: {
    besoins: "AEEH et complément ; aménagements de la scolarité.",
    pathologie: 'Ichtyose congénitale (forme à préciser)',
    autresPathologies: ['[ ] Ectropion', '[ ] Atopie (syndrome de Netherton)'],
    elementsEssentiels: "Génodermatose avec trouble de la kératinisation : desquamation et xérose diffuses, fissures douloureuses, intolérance à la chaleur par défaut de sudation. Soins locaux quotidiens prolongés. Retentissement esthétique et social.",
    origine: 'congenitale',
    anciennete: 'naissance',
    signes: ['Squames et xérose diffuses | permanents', "Intolérance à la chaleur et à l'effort | permanents", 'Fissures douloureuses | reguliers', '[ ] Prurit | reguliers', '[ ] Ectropion | permanents'],
    evolution: 'stabilite',
    traitements: ['Émollients et kératolytiques 2 à 3 fois par jour', 'Bains prolongés', '[ ] Rétinoïdes oraux (acitrétine)', '[ ] Soins oculaires'],
    effetsSecondaires: ['Irritation par les kératolytiques', '[ ] Surveillance biologique et osseuse sous rétinoïdes'],
    contraintes: ['Soins 1 à 2 heures par jour', 'Consommation importante de produits, coût en partie non remboursé', 'Lavage fréquent du linge', 'Adaptation à la température ambiante'],
    priseEnCharge: { suiviSpecialise: true },
    intervenants: ['[ ] psychologue | 1 fois par mois'],
    grille: { toilette: 'C', habiller: 'B', traitement: 'C', suiviSoins: 'C' },
    precisionsEntretien: 'Bains prolongés et application des soins par un adulte.',
    aidant: true,
    lienAidant: 'Parents',
    interventionAidant: 'Bains et soins locaux quotidiens.',
    scolarite: ["Adaptation de l'EPS et des sorties par temps chaud", 'Place éloignée des sources de chaleur', 'Accès libre à l\'eau et à un point d\'eau', "Application d'émollient sur le temps scolaire", '[ ] Risque de stigmatisation'],
  },
};
