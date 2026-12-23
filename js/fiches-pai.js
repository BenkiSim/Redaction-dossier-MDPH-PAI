// Fiches PAI « Conduite à tenir en cas d'urgence » proposées par l'application :
// - standard : fiche standard Éduscol (listes de signes, mesures, traitements) ;
// - allergie : fiche spécifique n° 02 (SFA), avec son annexe confidentielle ;
// - asthme : fiche spécifique n° 01 (SP2A).
// Les fiches spécifiques sont décrites par des sections d'éléments :
//   { type: 'texte', cle, libelle, champ }             champ texte du PDF
//   { type: 'case', cle, libelle, champ, texte? }      case à cocher (+ texte associé)
//   { type: 'choix', cle, libelle, options }           une case parmi plusieurs
// Les valeurs par défaut viennent de la fiche pathologie (pai.valeurs, annexe.valeurs).
import { construirePAI, SIGNATURE_PAI, cachetMedecin } from './champs-pai.js?v=202612232046';
import { joindre } from './outils-texte.js?v=202612232046';

const COMMUN = {
  nom: 'Nom Prénom',
  naissance: 'Date de Naissance',
  urgences: 'Numéros durgence spécifiques éventuels autres que le 15 ou le 112',
  periode: 'Fiche établie pour la période suivante',
  cachet: 'Cachet du médecin',
  courrierOui: 'OUI',
  courrierNon: 'NON',
};

const ALLERGIE = {
  id: 'allergie',
  libelle: 'Fiche spécifique allergie (n° 02, SFA)',
  fichier: 'pai-allergie.pdf',
  champs: { ...COMMUN, intitule: 'Texte5', date: 'Texte4' },
  signature: { page: 0, x: 408, y: 61, largeur: 146, hauteur: 30 },
  sections: [
    { titre: 'Réaction modérée', elements: [
      { type: 'texte', cle: 'autreSigne', libelle: 'Autre signe de réaction modérée', champ: 'Texte1' },
      { type: 'texte', cle: 'reflexe1', libelle: 'Bon réflexe n° 1', champ: 'Texte2' },
      { type: 'texte', cle: 'reflexe4', libelle: 'Bon réflexe n° 4 (facultatif)', champ: 'Texte3' },
    ] },
    { titre: 'Réaction grave', elements: [
      { type: 'texte', cle: 'adrenaline', libelle: "Adrénaline dans la cuisse : stylo et dose", champ: 'Texte8',
        suggestions: ['Anapen 0,15 mg', 'Anapen 0,30 mg', 'EpiPen 0,15 mg', 'EpiPen 0,30 mg', 'Emerade 0,15 mg', 'Emerade 0,30 mg', 'Jext 0,15 mg', 'Jext 0,30 mg'],
        aide: 'Selon l\'ordonnance. En général 0,15 mg de 15 à 30 kg, 0,30 mg au-delà de 30 kg.' },
      { type: 'texte', cle: 'bouffees', libelle: 'Si gêne respiratoire : nombre de bouffées', champ: 'Texte10' },
      { type: 'texte', cle: 'bronchodilatateur', libelle: 'Bronchodilatateur', champ: 'Texte9' },
    ] },
  ],
  annexe: {
    id: 'annexe-allergie',
    libelle: 'Annexe confidentielle : fiche de liaison allergie',
    fichier: 'pai-allergie-annexe.pdf',
    champs: {
      nom: 'Texte5', naissance: 'Texte6', medecinNom: 'Texte8', specialite: 'fill_2',
      lieu: 'Texte9', telephone: 'Texte10', email: 'Texte11', date: 'Texte21',
    },
    sections: [
      { titre: 'Diagnostic et allergène', elements: [
        { type: 'texte', cle: 'diagnostic', libelle: 'Diagnostic médical principal', champ: 'Texte22' },
        { type: 'texte', cle: 'antecedents', libelle: 'Autres antécédents', champ: 'Texte23' },
        { type: 'texte', cle: 'allergene', libelle: 'Allergène(s)', champ: 'Texte24' },
        { type: 'choix', cle: 'allergeneMajeur', libelle: 'Fait partie des 14 allergènes à déclaration obligatoire', options: { oui: ['Oui', 'oui'], non: ['Non', 'non'] } },
        { type: 'choix', cle: 'traces', libelle: 'Produits « peut contenir des traces » autorisés', options: { oui: ['Oui', 'oui_2'], non: ['Non', 'non_2'] } },
        { type: 'texte', cle: 'particularites', libelle: 'Autres particularités', champ: 'Texte26' },
      ] },
      { titre: "Aménagement de l'environnement", elements: [
        { type: 'case', cle: 'travauxManuels', libelle: 'Travaux manuels, ateliers de cuisine : éviter la manipulation de', champ: 'Travaux manuels ateliers de cuisine éviter la manipulation de' },
        { type: 'case', cle: 'fruitsACoque', libelle: 'Fruits à coque', champ: 'Fruits à coque' },
        { type: 'case', cle: 'arachide', libelle: 'Cacahuètes, arachides', champ: 'cacahuètes arachides' },
        { type: 'case', cle: 'oeuf', libelle: 'Œuf', champ: 'toggle_9' },
        { type: 'case', cle: 'pateASel', libelle: 'Pâte à sel', champ: 'Pâte à sel' },
        { type: 'case', cle: 'latex', libelle: 'Ballon de baudruche ou gant en latex', champ: 'Ballon de baudruche ou gant en latex' },
        { type: 'case', cle: 'pateAModeler', libelle: 'Pâte à modeler', champ: 'Pâte à modeler' },
        { type: 'case', cle: 'autreManipulation', libelle: 'Autre', champ: 'Autre', texte: { cle: 'autreManipulationTexte', champ: 'Texte25' } },
      ] },
      { titre: 'Restauration et goûters', elements: [
        { type: 'case', cle: 'restauration', libelle: 'Restauration scolaire autorisée (lecture des menus)', champ: 'toggle_13' },
        { type: 'case', cle: 'regimeSpecifique', libelle: 'Régime spécifique garanti par le distributeur', champ: 'Régime spécifique garanti par le distributeur de restauration collective si applicable' },
        { type: 'case', cle: 'panierRepas', libelle: 'Panier repas apporté par la famille', champ: 'Panier repas apporté sous la responsabilité de la famille' },
        { type: 'case', cle: 'gouterEviction', libelle: 'Goûter avec éviction des allergènes par la collectivité', champ: 'Goûter avec éviction du ou des allergènes par la collectivité' },
        { type: 'case', cle: 'gouterFamille', libelle: 'Goûter limité aux aliments rapportés par la famille', champ: 'Goûter autorisé pour les seuls aliments rapportés par la famille' },
        { type: 'texte', cle: 'autresMesures', libelle: 'Autres mesures', champ: 'Texte27' },
      ] },
      { titre: 'Soins et trousse d\'urgence', elements: [
        { type: 'choix', cle: 'soins', libelle: 'Traitement à prévoir sur le temps scolaire', options: { oui: ['Oui', 'oui_3'], non: ['Non', 'non_3'] } },
        { type: 'texte', cle: 'soinsLesquels', libelle: 'Si oui, lesquels', champ: 'Texte28' },
        { type: 'texte', cle: 'soinsHeure', libelle: 'À quelle heure', champ: 'Texte29' },
        { type: 'choix', cle: 'soinsQui', libelle: 'Qui les donne', options: { eleve: ["L'élève", 'lélève'], autre: ['Autre', 'autre préciser'] } },
        { type: 'texte', cle: 'soinsQuiTexte', libelle: 'Autre : préciser', champ: 'Texte30' },
        { type: 'choix', cle: 'trousse', libelle: "Trousse d'urgence", options: { oui: ['Oui', 'oui_4'], non: ['Non', 'non La trousse est fournie par les parents et doivent contenir un double du PAI'] } },
        { type: 'choix', cle: 'trousseSurLui', libelle: "Trousse d'urgence sur l'enfant", options: { oui: ['Oui', 'oui_5'], non: ['Non', 'non_4'] } },
        { type: 'case', cle: 'unInjecteur', libelle: "1 auto-injecteur d'adrénaline", champ: 'toggle_11' },
        { type: 'case', cle: 'deuxInjecteurs', libelle: "2 auto-injecteurs d'adrénaline", champ: 'toggle_12' },
        { type: 'case', cle: 'bronchodilatateur', libelle: 'Bronchodilatateur inhalé', champ: 'bronchodilatateur inhalé' },
        { type: 'case', cle: 'chambre', libelle: "Chambre d'inhalation", champ: 'toggle_14' },
        { type: 'case', cle: 'antihistaminique', libelle: 'Antihistaminique oral', champ: 'antihistaminique oral', texte: { cle: 'antihistaminiqueTexte', champ: 'Texte31' } },
        { type: 'case', cle: 'copiePAI', libelle: '1 copie du PAI (conduite à tenir)', champ: '1 copie du PAI dont la conduite à tenir en' },
        { type: 'case', cle: 'autreTrousse', libelle: 'Autre', champ: 'autre préciser_2', texte: { cle: 'autreTrousseTexte', champ: 'Texte311' } },
      ] },
      { titre: "Gestion de l'allergie par l'enfant et sa famille", elements: [
        ...[
          ['porterTrousse', "L'enfant peut porter sa trousse d'urgence sur lui", ''],
          ['eviction', "L'enfant réalise lui-même l'éviction des aliments", '_2'],
          ['lectureMenus', 'La famille repère les allergènes dans les menus', '_3'],
          ['medicaments', "L'enfant sait utiliser les médicaments de sa trousse", '_4'],
          ['recoursAdulte', "L'enfant sait avoir recours à l'adulte", '_5'],
        ].map(([cle, libelle, s]) => ({ type: 'choix', cle, libelle,
          options: { oui: ['Oui', `OUI${s}`], non: ['Non', `NON${s}`], nsp: ['Ne se prononce pas', `NE SE PRONONCE PAS${s}`] } })),
        { type: 'texte', cle: 'consignes', libelle: 'Autres consignes ou précisions', champ: 'Texte32' },
      ] },
    ],
  },
};

const ASTHME = {
  id: 'asthme',
  libelle: 'Fiche spécifique asthme (n° 01, SP2A)',
  fichier: 'pai-asthme.pdf',
  champs: { ...COMMUN, intitule: 'Texte1', date: 'Texte19' },
  signature: { page: 0, x: 425, y: 38, largeur: 150, hauteur: 45 },
  sections: [
    { titre: "Signes d'appel", elements: [
      { type: 'case', cle: 'touxSeche', libelle: 'Toux sèche', champ: 'Toux sèche' },
      { type: 'case', cle: 'geneRespiratoire', libelle: 'Gêne respiratoire', champ: 'Gêne respiratoire' },
      { type: 'case', cle: 'essoufflement', libelle: 'Essoufflement', champ: 'Essoufflement' },
      { type: 'case', cle: 'sifflante', libelle: 'Respiration sifflante', champ: 'Respiration sifflante' },
      { type: 'case', cle: 'paleur', libelle: 'Pâleur', champ: 'Pâleur' },
      { type: 'case', cle: 'autreSigne', libelle: 'Autre', champ: 'Autre', texte: { cle: 'autreSigneTexte', champ: 'Texte10' } },
    ] },
    { titre: 'Traitement de la crise', elements: [
      { type: 'texte', cle: 'bouffees', libelle: 'Nombre de bouffées', champ: 'Texte8' },
      { type: 'texte', cle: 'bronchodilatateur', libelle: 'Bronchodilatateur', champ: 'Texte9' },
      { type: 'case', cle: 'inhaler', libelle: 'Faire inhaler (première prise)', champ: 'Faire inhaler' },
      { type: 'case', cle: 'chambre', libelle: "Dans la chambre d'inhalation (première prise)", champ: 'toggle_8' },
      { type: 'case', cle: 'autreTraitement', libelle: 'Autre traitement (première prise)', champ: 'suivie de 5 respirations', texte: { cle: 'autreTraitementTexte', champ: 'Autre_2' } },
    ] },
    { titre: "Sans amélioration et sans signe de gravité", elements: [
      { type: 'texte', cle: 'delaiAmelioration', libelle: "Délai sans amélioration (minutes)", champ: 'Texte5' },
      { type: 'texte', cle: 'mesures2', libelle: 'Mesures à prendre', champ: 'fill_1' },
      { type: 'case', cle: 'inhaler2', libelle: 'Faire inhaler (deuxième prise)', champ: 'Faire inhaler_2' },
      { type: 'case', cle: 'chambre2', libelle: "Dans la chambre d'inhalation (deuxième prise)", champ: 'toggle_11' },
      { type: 'case', cle: 'autreTraitement2', libelle: 'Autre traitement (deuxième prise)', champ: 'Autre_3', texte: { cle: 'autreTraitement2Texte', champ: 'Texte4' } },
    ] },
    { titre: 'Signes de gravité (appeler le 15 ou le 112)', elements: [
      { type: 'case', cle: 'sansAmelioration', libelle: 'Sans amélioration dans un délai donné', champ: 'Sans amélioration dans', texte: { cle: 'delaiGravite', champ: 'Texte16', libelle: 'Délai (minutes)' } },
      { type: 'case', cle: 'signesGravite', libelle: 'Apparition de signes de gravité', champ: 'Si apparition de signes de' },
      { type: 'texte', cle: 'mesuresGravite', libelle: 'Mesures à prendre (en plus de l\'appel au 15)', champ: 'fill_14' },
      { type: 'case', cle: 'poursuivre', libelle: "Poursuivre le traitement par inhalation toutes les X minutes", champ: 'Poursuivre le traitement par inhalation', texte: { cle: 'intervalle', champ: 'Texte15', libelle: 'Intervalle (minutes)' } },
      { type: 'case', cle: 'chambreGravite', libelle: "Dans la chambre d'inhalation", champ: 'toggle_16' },
      { type: 'case', cle: 'complementaire', libelle: 'Traitement complémentaire', champ: 'suivie de 5 respirations_2', texte: { cle: 'complementaireTexte', champ: 'Traitement complémentaire par' } },
    ] },
  ],
};

export const FICHES_PAI = {
  standard: { id: 'standard', libelle: 'Fiche standard', fichier: 'pai-conduite-a-tenir.pdf', signature: SIGNATURE_PAI },
  allergie: ALLERGIE,
  asthme: ASTHME,
};

export function ficheDe(pathologie) {
  return FICHES_PAI[pathologie?.pai?.fiche] || FICHES_PAI.standard;
}

export function elements(sections) {
  return sections.flatMap(s => s.elements);
}

/** Valeurs initiales d'une fiche spécifique : vides, complétées par la pathologie. */
export function valeursInitiales(sections, valeurs = {}) {
  const v = {};
  for (const e of elements(sections)) {
    v[e.cle] = e.type === 'case' ? false : '';
    if (e.texte) v[e.texte.cle] = '';
  }
  return { ...v, ...valeurs };
}

function remplirSections(sections, v, textes, cases) {
  for (const e of elements(sections)) {
    const val = v[e.cle];
    if (e.type === 'texte') textes[e.champ] = val || '';
    else if (e.type === 'case') {
      if (val) cases.push(e.champ);
      if (e.texte) textes[e.texte.champ] = val ? v[e.texte.cle] || '' : '';
    } else if (e.type === 'choix' && val && e.options[val]) cases.push(e.options[val][1]);
  }
}

/**
 * Versions du cachet, de la plus complète à la plus courte : les cases des fiches
 * spécifiques sont moins hautes, le remplissage garde la première qui tient en 9 pt.
 */
export function versionsCachet(m = {}) {
  const dr = m.nom ? `Dr ${m.nom}` : '';
  const tel = m.telephone ? `Tél. ${m.telephone}` : '';
  const telRpps = joindre([tel, m.rpps ? `RPPS ${m.rpps}` : ''], ' - ');
  const drSpec = joindre([dr, m.specialite], ' - ');
  return [
    cachetMedecin(m),
    joindre([drSpec, m.etablissement, m.adresse, telRpps]),
    joindre([drSpec, m.etablissement, m.adresse, tel]),
    joindre([dr, m.specialite, m.etablissement, tel]),
    joindre([drSpec, m.etablissement, tel]),
    joindre([dr, m.etablissement, tel]),
  ];
}

/** Valeurs à inscrire dans la fiche PAI (standard ou spécifique). */
export function construireFichePAI(fiche, c) {
  if (fiche.id === 'standard') return construirePAI(c);
  const f = fiche.champs;
  const textes = {
    [f.intitule]: c.intitule || '',
    [f.nom]: c.patient?.nom || '',
    [f.naissance]: c.patient?.naissance || '',
    [f.urgences]: c.urgences || '',
    [f.periode]: c.periode || '',
    [f.date]: c.date || '',
    [f.cachet]: versionsCachet(c.medecin),
  };
  const cases = [];
  remplirSections(fiche.sections, c.valeurs || {}, textes, cases);
  if (c.courrierJoint === true) cases.push(f.courrierOui);
  if (c.courrierJoint === false) cases.push(f.courrierNon);
  return { textes, cases, options: {} };
}

/** Valeurs à inscrire dans l'annexe (fiche de liaison allergie). */
export function construireAnnexe(annexe, c) {
  const f = annexe.champs;
  const m = c.medecin || {};
  const textes = {
    [f.nom]: c.patient?.nom || '',
    [f.naissance]: c.patient?.naissance || '',
    [f.medecinNom]: m.nom ? `Dr ${m.nom}` : '',
    [f.specialite]: m.specialite || '',
    [f.lieu]: joindre([m.etablissement, m.adresse], ', '),
    [f.telephone]: m.telephone || '',
    [f.email]: m.email || '',
    [f.date]: c.date || '',
  };
  const cases = [];
  remplirSections(annexe.sections, c.valeurs || {}, textes, cases);
  return { textes, cases, options: {} };
}

export { cachetMedecin };
