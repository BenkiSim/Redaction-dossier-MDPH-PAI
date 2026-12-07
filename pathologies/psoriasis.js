// CONTENU À VALIDER : proposition rédigée sans relecture médicale.
export default {
  id: 'psoriasis',
  nom: 'Psoriasis sévère',
  aValider: true,

  pai: {
    intitule: 'Psoriasis sévère',
    signes: ['Démangeaisons', 'Fissures mains, pieds', '[ ] Douleur articulaire'],
    mesures: ['Éviter grattage et frottements', 'Protéger, adapter écriture et sport', '[ ] Mettre au repos, prévenir la famille'],
    traitements: ['Émollient (trousse)', '[ ] Traitement local (ordonnance)', '[ ] Antalgique (ordonnance)'],
    signesGravite: ['Fièvre sous traitement', 'Rougeur généralisée, frissons', '[ ] Pustules étendues + fièvre'],
    mesuresGravite: ['Prévenir rapidement la famille', 'Altération générale : appeler le 15'],
    traitementsGravite: [],
  },

  mdph: {
    besoins: 'AEEH ; aménagements de la scolarité.',
    pathologie: 'Psoriasis sévère',
    autresPathologies: ['[ ] Rhumatisme psoriasique'],
    elementsEssentiels: "Dermatose inflammatoire chronique, atteinte étendue (surface et PASI à préciser) et/ou localisations invalidantes (visage, mains, pieds, ongles, cuir chevelu). Recours à un traitement systémique ou à la photothérapie. Retentissement psychologique.",
    origine: 'maladie',
    signes: ['Plaques étendues | permanents', 'Prurit | reguliers', 'Fissures palmo-plantaires douloureuses | reguliers', '[ ] Douleurs articulaires | ponctuel'],
    evolution: 'fluctuante',
    traitements: ['Dermocorticoïdes, analogues de la vitamine D', '[ ] Photothérapie', '[ ] Méthotrexate', '[ ] Biothérapie (anti-TNF, anti-IL-12/23, anti-IL-17)'],
    effetsSecondaires: ['[ ] Surveillance biologique', '[ ] Risque infectieux sous immunosuppresseur', '[ ] Contraintes des injections'],
    contraintes: ['Soins locaux quotidiens', '[ ] Photothérapie 2 à 3 séances par semaine avec déplacements'],
    priseEnCharge: { suiviSpecialise: true },
    intervenants: ['[ ] psychologue | 1 fois par mois'],
    grille: { traitement: 'C', suiviSoins: 'C' },
    aidant: null,
    scolarite: ['Absences pour photothérapie et consultations', "Adaptation de l'EPS et de la piscine", '[ ] Difficultés d\'écriture (atteinte des mains)', "[ ] Retentissement sur l'image de soi"],
  },
};
