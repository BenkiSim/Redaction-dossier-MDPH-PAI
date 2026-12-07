// Correspondance entre les choix de l'application et les champs du
// certificat médical MDPH (Cerfa 15695*01), version préparée par
// outils/preparer-formulaires.mjs (états des boutons en ASCII, champs
// partagés entre pages 5 et 7 séparés).
import { coches, enLignes, joindre } from './outils-texte.js?v=202612071848';
import { cachetMedecin } from './champs-pai.js?v=202612071848';

const RADIO = n => `Case à cocher Option ${n}`;

export const ORIGINES = {
  congenitale: ['Congénitale', 'Cong_nitale'],
  maladie: ['Maladie', 'Maladie'],
  accident: ['Accident vie privée', 'Accident_vie_priv_e'],
};

export const ANCIENNETES = {
  naissance: ['À la naissance', 'A_la_naissance'],
  moins1an: ['Depuis moins de un an', 'Depuis_moins_de_1_an'],
  de1a5ans: ['Depuis 1 à 5 ans', 'Depuis_1_5_ans'],
  plus5ans: ['Depuis plus de 5 ans', 'Depuis_plus_de_5_ans'],
};

export const FREQUENCES = {
  permanents: ['Permanents', 'Permanents'],
  reguliers: ['Réguliers (> 15 j/mois)', 'Reguliers'],
  ponctuel: ['Ponctuels (< 15 j/mois)', 'Ponctuel'],
};

export const EVOLUTIONS = {
  stabilite: ['Stabilité', 'Stabilit'],
  fluctuante: ['Incapacité fluctuante', 'Incapacit_fluctuante'],
  amelioration: ['Amélioration', 'Am_lioration'],
  aggravation: ['Aggravation', 'Aggravation'],
  evolutivite: ['Évolutivité majeure', 'Evolutivit_majeure'],
  nonDefinie: ['Non définie', 'Non_d_finie'],
};

/** Intervenants paramédicaux : [libellé, case, champ fréquence] */
export const INTERVENANTS = {
  ergotherapeute: ['Ergothérapeute', 'Case à cocher P4 1', 'Fréquence P4 1'],
  infirmiere: ['Infirmière', 'Case à cocher P4 2', 'Fréquence P4 2'],
  kinesitherapeute: ['Kinésithérapeute', 'Case à cocher P4 3', 'Fréquence P4 3'],
  orthophoniste: ['Orthophoniste', 'Case à cocher P4 4', 'Fréquence P4 4'],
  orthoptiste: ['Orthoptiste', 'Case à cocher P4 5', 'Fréquence P4 5'],
  psychologue: ['Psychologue', 'Case à cocher P4 6', 'Fréquence P4 6'],
  psychomotricien: ['Psychomotricien', 'Case à cocher P4 7', 'Fréquence P4 7'],
};

/** Grille A/B/C/D/NSP : [section, libellé, champ radio] */
export const GRILLE = {
  marcher: ['Mobilité', 'Marcher', RADIO('P5 4')],
  deplacerInterieur: ['Mobilité', "Se déplacer à l'intérieur", RADIO('P5 5')],
  deplacerExterieur: ['Mobilité', "Se déplacer à l'extérieur", RADIO('P5 6')],
  prehensionDominante: ['Mobilité', 'Préhension main dominante', RADIO('P5 7')],
  prehensionNonDominante: ['Mobilité', 'Préhension main non dominante', RADIO('P5 8')],
  motriciteFine: ['Mobilité', 'Motricité fine', RADIO('P5 9')],
  communiquer: ['Communication', 'Communiquer avec les autres', RADIO('P5 10')],
  telephone: ['Communication', 'Utiliser le téléphone', RADIO('P5 11')],
  autresAppareils: ['Communication', 'Utiliser les autres appareils de communication', RADIO('P5 12')],
  orientationTemps: ['Cognition', 'Orientation dans le temps', RADIO('P6 1')],
  orientationEspace: ['Cognition', "Orientation dans l'espace", RADIO('P6 2')],
  securite: ['Cognition', 'Gestion de la sécurité personnelle', RADIO('P6 3')],
  comportement: ['Cognition', 'Maîtrise du comportement', RADIO('P6 4')],
  toilette: ['Entretien personnel', 'Faire sa toilette', RADIO('P6 6')],
  habiller: ['Entretien personnel', "S'habiller, se déshabiller", RADIO('P6 7')],
  manger: ['Entretien personnel', 'Manger et boire des aliments préparés', RADIO('P6 8')],
  couper: ['Entretien personnel', 'Couper ses aliments', RADIO('P6 9')],
  eliminationUrinaire: ['Entretien personnel', "Hygiène de l'élimination urinaire", RADIO('P6 10')],
  eliminationFecale: ['Entretien personnel', "Hygiène de l'élimination fécale", RADIO('P6 11')],
  traitement: ['Vie quotidienne', 'Prendre son traitement médical', RADIO('P7 1')],
  suiviSoins: ['Vie quotidienne', 'Gérer son suivi des soins', RADIO('P7 2')],
  courses: ['Vie quotidienne', 'Faire les courses', RADIO('P7 3')],
  repas: ['Vie quotidienne', 'Préparer un repas', RADIO('P7 4')],
  menage: ['Vie quotidienne', 'Assurer les tâches ménagères', RADIO('P7 5')],
  demarches: ['Vie quotidienne', 'Faire des démarches administratives', RADIO('P7 6')],
  budget: ['Vie quotidienne', 'Gérer son budget', RADIO('P7 7')],
};

export const NIVEAUX = ['A', 'B', 'C', 'D', 'NSP'];

/** Case « Signature du médecin » (page 8, points PDF, origine en bas à gauche). */
export const SIGNATURE_MDPH = { page: 7, x: 44, y: 90, largeur: 232, hauteur: 54 };

/** Valeurs par défaut de la grille pour un enfant d'âge scolaire. */
export const GRILLE_DEFAUT = Object.fromEntries(Object.keys(GRILLE).map(k => [k, 'A']));
for (const k of ['courses', 'repas', 'menage', 'demarches', 'budget']) GRILLE_DEFAUT[k] = 'NSP';

export const SITUATIONS_FAMILIALES = {
  vieFamiliale: ['Vie familiale', 'Vie_familiale'],
  isolement: ['Isolement', 'Isolement'],
  rupture: ['Rupture', 'Rupture'],
};

function liste(l) {
  return enLignes(coches(l));
}

/**
 * @param {object} c  choix MDPH (voir pathologies/_modele.js) complété par
 *   patient, medecin, date, renouvellement.
 * @returns {{textes: Record<string,string>, cases: string[], options: Record<string,string>}}
 */
export function construireMDPH(c) {
  const t = {};
  const cases = [];
  const o = {};
  const p = c.patient || {};
  const m = c.medecin || {};

  // Page 1
  if (c.renouvellement) {
    o[RADIO('P1 1')] = 'Oui';
    o[RADIO('P1 2')] = 'Oui';
    cases.push(RADIO('P1 3'));
  }
  t['nom de naissance'] = p.nom || '';
  t['préno'] = p.prenom || '';
  t['date naissanc'] = p.naissance || '';
  t['Principaux Besoins'] = c.besoins || '';

  // Page 2
  t['Pathologie motivant la demande :'] = c.pathologie || '';
  t['Autres pathologies éventuelles : '] = coches(c.autresPathologies).join(' ; ');
  t['Eléments essentiels à retenir'] = c.elementsEssentiels || '';
  t['Antécédents médicaux'] = c.antecedents || '';
  if (ORIGINES[c.origine]) o[RADIO('P2 1')] = ORIGINES[c.origine][1];
  if (ANCIENNETES[c.anciennete]) o[RADIO('P2 2')] = ANCIENNETES[c.anciennete][1];
  t['Pour un enfant, indiquer la présence éventuelle d’un retard dans les acquisitions principales'] = c.retardAcquisitions || '';
  t['KG'] = p.poids || '';
  t['CM'] = p.taille || '';

  const signes = (c.signes || []).filter(s => s.coche && String(s.texte || '').trim());
  signes.slice(0, 3).forEach((s, i) => {
    t[`Description des signes cliniques ${i + 1}`] = s.texte.trim();
    if (FREQUENCES[s.frequence]) o[RADIO(`P2 ${4 + i}`)] = FREQUENCES[s.frequence][1];
  });
  const autresSignes = signes.slice(3).map(s => `${s.texte.trim()}${FREQUENCES[s.frequence] ? ` (${FREQUENCES[s.frequence][0].toLowerCase()})` : ''}`);
  t['Précisions P2'] = joindre([autresSignes.join(' ; '), c.precisionsSignes], '\n');

  // Page 3
  if (EVOLUTIONS[c.evolution]) o[RADIO('P3 1')] = EVOLUTIONS[c.evolution][1];
  t['Amélioration'] = c.evolution === 'amelioration' ? (c.dureeAmelioration || '') : '';
  t['Comptes-rendus joints'] = c.comptesRendus || '';
  t['Classes thérapeutiques ou nom des médicaments'] = liste(c.traitements);
  t['Effets secondaires du traitement'] = liste(c.effetsSecondaires);
  t['Autres contraintes si connues'] = liste(c.contraintes);
  t['Régime alimentaire'] = coches(c.regime).join(' ; ');
  const pec = c.priseEnCharge || {};
  if (pec.hospitalisations) cases.push('Case à cocher P3 1');
  if (pec.soinsNocturnes) cases.push('Case à cocher P3 2');
  if (pec.suiviSpecialise) cases.push('Case à cocher P3 3');
  if (pec.autres) cases.push('Case à cocher P3 4');
  t['Fréquence P3'] = pec.frequence || '';
  t['Précisions P3 2'] = liste(c.precisionsSoins);

  // Page 4
  for (const [cle, [, cas, freq]] of Object.entries(INTERVENANTS)) {
    const i = c.intervenants?.[cle];
    if (i && i.coche) {
      cases.push(cas);
      t[freq] = i.frequence || '';
    }
  }
  if (c.autreIntervenant && String(c.autreIntervenant.texte || '').trim()) {
    cases.push('Case à cocher P4 8');
    t['Autre P4'] = c.autreIntervenant.texte.trim();
    t['Fréquence P4 8'] = c.autreIntervenant.frequence || '';
  }
  t['Projet Therapeutique'] = c.projetTherapeutique || '';

  // Pages 5 à 7 : grille
  const grille = { ...GRILLE_DEFAUT, ...(c.grille || {}) };
  for (const [cle, [, , champ]] of Object.entries(GRILLE)) {
    if (NIVEAUX.includes(grille[cle])) o[champ] = grille[cle];
  }
  t['Précisions 3'] = c.precisionsMobilite || '';
  t['Précisions 4'] = c.precisionsCommunication || '';
  t['Précisions P6 1'] = c.precisionsCognition || '';
  t['Conduite émotionnelle et comportementale'] = c.conduiteEmotionnelle || '';
  t['Précisions (si incontinence, si supervision ou stimulation nécessaire…)'] = c.precisionsEntretien || '';
  t['Précisions P7'] = c.precisionsVieQuotidienne || '';

  // Page 7 : vie sociale, scolarité
  if (SITUATIONS_FAMILIALES[c.situationFamiliale]) o['P7 Situation familiale'] = SITUATIONS_FAMILIALES[c.situationFamiliale][1];
  if (c.aidant === true) o['P7 Aidant familial'] = 'OUI';
  if (c.aidant === false) o['P7 Aidant familial'] = 'NON';
  t['Quel est le lien de l’aidant avec la personne en situation de handicap ? '] = c.aidant ? (c.lienAidant || '') : '';
  t['Quel type d’intervention ?'] = c.aidant ? (c.interventionAidant || '') : '';
  t['Précisions P7 2'] = c.precisionsVieSociale || '';
  t[' Retentissement sur la scolarité et les études supérieures :'] = liste(c.scolarite);

  // Page 8
  t['Remarques ou observations complémentaires si besoin '] = c.remarques || '';
  t['Docteur 2'] = m.nom || '';
  if (m.medecinTraitant === true) o[RADIO('P8 1')] = 'OUI';
  if (m.medecinTraitant === false) o[RADIO('P8 1')] = 'NON';
  t['Identifiant RPPS :'] = m.rpps || '';
  t['Identifiant ADELI :'] = m.adeli || '';
  t['Adresse postale :'] = joindre([m.etablissement, m.adresse]);
  t['Téléphone : '] = m.telephone || '';
  t['Email'] = m.email || '';
  t['Document rédigé à la demande du patient'] = c.date || '';
  t['Fait à'] = m.ville || '';

  return { textes: t, cases, options: o };
}

export { cachetMedecin };
