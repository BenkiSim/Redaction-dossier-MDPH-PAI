// Correspondance entre les choix de l'application et les champs de la
// fiche PAI « Conduite à tenir en cas d'urgence » (fiche standard Éduscol).
// Les noms de champs du PDF sont peu explicites : ils ont été identifiés
// d'après leur position sur la page.
import { coches, repartir, joindre } from './outils-texte.js?v=202612071842';

export const PAI = {
  academie: 'Texte1',
  departement: 'Texte2',
  intitule: 'Texte6',
  nom: 'Nom Prénom',
  naissance: 'Date de Naissance',
  urgences: 'Numéros durgence spécifiques éventuels autres que le 15 ou le 112',
  periode: 'Fiche établie pour la période suivante',
  // [case à cocher, texte]
  signes: [['undefined', 'Texte13'], ['undefined_2', 'Texte12'], ['undefined_3', 'Texte3'], ['undefined_4', 'Texte4']],
  signesSurplus: '   Row1',
  mesures: ['Texte16', 'Texte17', 'Texte18', 'undefined_8'],
  traitements: [['undefined_5', 'Texte19'], ['undefined_6', 'Texte21'], ['undefined_7', 'Texte20'], ['undefined_9', 'Texte22'], ['undefined_10', 'Texte23']],
  signesGravite: [['undefined_12', 'Texte30'], ['undefined_13', 'Texte31'], ['undefined_14', 'Texte32'], ['undefined_15', 'Texte33']],
  mesuresGravite: ['Texte34', 'Texte35'],
  traitementsGravite: [['undefined_18', 'Texte40'], ['undefined_19', 'Texte41'], ['undefined_20', 'Texte42']],
  courrierOui: 'OUI',
  courrierNon: 'NON',
  date: 'Texte50',
  cachet: 'Texte5',
};

/** Zone de la signature du médecin (page 1, points PDF, origine en bas à gauche). */
export const SIGNATURE_PAI = { page: 0, x: 424, y: 60, largeur: 144, hauteur: 66 };

/** Nombre d'emplacements par liste, affiché dans l'interface. */
export const PLACES_PAI = {
  signes: PAI.signes.length,
  mesures: PAI.mesures.length,
  traitements: PAI.traitements.length,
  signesGravite: PAI.signesGravite.length,
  mesuresGravite: PAI.mesuresGravite.length,
  traitementsGravite: PAI.traitementsGravite.length,
};

/** Texte du cachet à partir des coordonnées du médecin. */
export function cachetMedecin(m = {}) {
  return joindre([
    m.nom ? `Dr ${m.nom}` : '',
    m.specialite,
    m.etablissement,
    m.adresse,
    joindre([m.telephone ? `Tél. ${m.telephone}` : '', m.rpps ? `RPPS ${m.rpps}` : ''], ' - '),
  ]);
}

function lignesAvecCases(textes, couples, textes_, cases) {
  const valeurs = repartir(textes, couples.length);
  valeurs.forEach((v, i) => {
    const [cas, champ] = couples[i];
    textes_[champ] = v;
    cases.push(cas);
  });
}

/**
 * @param {object} c  choix : { intitule, patient:{nom,naissance},
 *   urgences, periode, date, signes, mesures, traitements, signesGravite,
 *   mesuresGravite, traitementsGravite, courrierJoint (true|false|null), medecin }
 * @returns {{textes: Record<string,string>, cases: string[], options: Record<string,string>}}
 */
export function construirePAI(c) {
  const textes = {};
  const cases = [];

  // Académie et département : laissés vides, complétés par la famille.
  textes[PAI.intitule] = c.intitule || '';
  textes[PAI.nom] = c.patient?.nom || '';
  textes[PAI.naissance] = c.patient?.naissance || '';
  textes[PAI.urgences] = c.urgences || '';
  textes[PAI.periode] = c.periode || '';
  textes[PAI.date] = c.date || '';
  textes[PAI.cachet] = cachetMedecin(c.medecin);

  // Signes d'appel : le surplus va dans la zone libre sous les 4 lignes.
  const signes = coches(c.signes);
  signes.slice(0, PAI.signes.length).forEach((t, i) => {
    textes[PAI.signes[i][1]] = t;
    cases.push(PAI.signes[i][0]);
  });
  if (signes.length > PAI.signes.length) {
    textes[PAI.signesSurplus] = signes.slice(PAI.signes.length).join('\n');
  }

  repartir(coches(c.mesures), PAI.mesures.length).forEach((t, i) => { textes[PAI.mesures[i]] = t; });
  lignesAvecCases(coches(c.traitements), PAI.traitements, textes, cases);
  lignesAvecCases(coches(c.signesGravite), PAI.signesGravite, textes, cases);
  repartir(coches(c.mesuresGravite), PAI.mesuresGravite.length).forEach((t, i) => { textes[PAI.mesuresGravite[i]] = t; });
  lignesAvecCases(coches(c.traitementsGravite), PAI.traitementsGravite, textes, cases);

  if (c.courrierJoint === true) cases.push(PAI.courrierOui);
  if (c.courrierJoint === false) cases.push(PAI.courrierNon);

  return { textes, cases, options: {} };
}
