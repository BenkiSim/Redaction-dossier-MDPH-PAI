// Transforme une fiche pathologie (pathologies/*.js) en choix modifiables.
import { dateFR, periodePAI } from './dates.js?v=202612232046';
import { ficheDe, valeursInitiales } from './fiches-pai.js?v=202612232046';

/** "Texte" → coché ; "[ ] Texte" → décoché. */
export function element(s) {
  const brut = String(s);
  const decoche = /^\[\s\]/.test(brut);
  return { texte: brut.replace(/^\[[\sxX]?\]\s*/, '').trim(), coche: !decoche };
}

/** "Texte | valeur" → { texte, valeur, coche } */
export function elementAvecValeur(s, cle = 'valeur') {
  const { texte, coche } = element(s);
  const [t, v = ''] = texte.split('|').map(x => x.trim());
  return { texte: t, [cle]: v, coche };
}

const liste = l => (l || []).map(element);

export function choixInitiaux(p, aujourdhui = new Date()) {
  const date = dateFR(aujourdhui);
  const a = p.pai || {};
  const m = p.mdph || {};
  const fiche = ficheDe(p);
  const intervenants = {};
  for (const s of m.intervenants || []) {
    const e = elementAvecValeur(s, 'frequence');
    intervenants[e.texte] = { coche: e.coche, frequence: e.frequence };
  }
  return {
    id: p.id,
    pai: {
      fiche: fiche.id,
      valeurs: fiche.sections ? valeursInitiales(fiche.sections, a.valeurs) : {},
      intitule: a.intitule || p.nom,
      signes: liste(a.signes),
      mesures: liste(a.mesures),
      traitements: liste(a.traitements),
      signesGravite: liste(a.signesGravite),
      mesuresGravite: liste(a.mesuresGravite),
      traitementsGravite: liste(a.traitementsGravite),
      courrierJoint: false,
      urgences: '',
      date,
      periode: periodePAI(aujourdhui),
      patient: {},
    },
    annexe: fiche.annexe ? { valeurs: valeursInitiales(fiche.annexe.sections, p.annexe?.valeurs) } : null,
    mdph: {
      renouvellement: false,
      besoins: m.besoins || '',
      pathologie: m.pathologie || p.nom,
      autresPathologies: liste(m.autresPathologies),
      elementsEssentiels: m.elementsEssentiels || '',
      antecedents: m.antecedents || '',
      origine: m.origine || '',
      anciennete: m.anciennete || '',
      retardAcquisitions: m.retardAcquisitions || '',
      signes: (m.signes || []).map(s => elementAvecValeur(s, 'frequence')),
      precisionsSignes: m.precisionsSignes || '',
      evolution: m.evolution || '',
      dureeAmelioration: m.dureeAmelioration || '',
      comptesRendus: m.comptesRendus || '',
      traitements: liste(m.traitements),
      effetsSecondaires: liste(m.effetsSecondaires),
      contraintes: liste(m.contraintes),
      regime: liste(m.regime),
      priseEnCharge: { hospitalisations: false, soinsNocturnes: false, suiviSpecialise: false, autres: false, frequence: '', ...(m.priseEnCharge || {}) },
      precisionsSoins: liste(m.precisionsSoins),
      intervenants,
      autreIntervenant: { texte: '', frequence: '' },
      projetTherapeutique: m.projetTherapeutique || '',
      grille: { ...(m.grille || {}) },
      precisionsMobilite: m.precisionsMobilite || '',
      precisionsCommunication: '',
      precisionsCognition: m.precisionsCognition || '',
      conduiteEmotionnelle: m.conduiteEmotionnelle || '',
      precisionsEntretien: m.precisionsEntretien || '',
      precisionsVieQuotidienne: m.precisionsVieQuotidienne || '',
      situationFamiliale: m.situationFamiliale || 'vieFamiliale',
      aidant: m.aidant ?? null,
      lienAidant: m.lienAidant || '',
      interventionAidant: m.interventionAidant || '',
      precisionsVieSociale: m.precisionsVieSociale || '',
      scolarite: liste(m.scolarite),
      remarques: m.remarques || '',
      date,
      patient: {},
    },
  };
}
