// Remplissage d'un formulaire PDF à partir de { textes, cases, options }.
// PDFLib est passé en paramètre : objet global dans le navigateur
// (js/vendor/pdf-lib.min.js), module npm dans les tests.

const REMPLACEMENTS = [
  [/[\u2013\u2014]/g, '-'], [/\u2026/g, '...'], [/\u2265/g, '>='], [/\u2264/g, '<='],
  [/[\u00a0\u202f]/g, ' '], [/[\u201c\u201d]/g, '"'],
];

/** Hauteur (pt) au-delà de laquelle un champ texte passe en multiligne. */
const HAUTEUR_MULTILIGNE = 22;
/** Taille unique du texte dans les documents générés. */
export const TAILLE = 9;
const TAILLE_MAX = TAILLE;
const TAILLE_MIN = 5;

/** Nombre de lignes occupées par le texte à une taille donnée. */
function nombreLignes(police, texte, taille, largeur) {
  let total = 0;
  for (const paragraphe of texte.split('\n')) {
    let ligne = '';
    let n = 1;
    for (const mot of paragraphe.split(' ')) {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (ligne && police.widthOfTextAtSize(essai, taille) > largeur) { n++; ligne = mot; } else ligne = essai;
    }
    total += n;
  }
  return total;
}

/** Plus grande taille (<= TAILLE_MAX) pour laquelle le texte tient dans le champ. */
export function tailleAdaptee(police, texte, rect, multiligne) {
  const largeur = rect.width - 4;
  for (let t = TAILLE_MAX; t > TAILLE_MIN; t -= 0.5) {
    if (multiligne) {
      if (nombreLignes(police, texte, t, largeur) * t * 1.18 <= rect.height - 2) return t;
    } else if (police.widthOfTextAtSize(texte, t) <= largeur) return t;
  }
  return TAILLE_MIN;
}

/** Le texte tient-il dans le champ à la taille unique ? */
function tient(police, texte, rect, multiligne) {
  return tailleAdaptee(police, texte, rect, multiligne) >= TAILLE;
}

/** Liste à puces ("- a\n- b") écrite sur une seule ligne logique : "a ; b". */
export function compacter(texte) {
  return texte.split('\n').map(l => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean).join(' ; ');
}

export function nettoyer(texte, jeu) {
  let s = String(texte ?? '');
  for (const [motif, r] of REMPLACEMENTS) s = s.replace(motif, r);
  if (!jeu) return s;
  return [...s].filter(ch => ch === '\n' || jeu.has(ch.codePointAt(0))).join('');
}

function cocherOption(PDFLib, champ, etat) {
  const { PDFName, PDFDict } = PDFLib;
  const nom = PDFName.of(etat);
  let trouve = false;
  for (const w of champ.acroField.getWidgets()) {
    const n = w.dict.lookup(PDFName.of('AP'), PDFDict)?.lookup(PDFName.of('N'), PDFDict);
    const possede = n && n.keys().some(k => k.decodeText() === etat);
    w.dict.set(PDFName.of('AS'), possede ? nom : PDFName.of('Off'));
    trouve = trouve || possede;
  }
  if (!trouve) throw new Error(`Option « ${etat} » absente du champ « ${champ.getName()} »`);
  champ.acroField.dict.set(PDFName.of('V'), nom);
}

/**
 * Dimensions d'une image ajustée dans une zone, proportions conservées,
 * alignée à gauche et centrée verticalement.
 */
export function ajuster(largeurImg, hauteurImg, zone) {
  const echelle = Math.min(zone.largeur / largeurImg, zone.hauteur / hauteurImg);
  const l = largeurImg * echelle;
  const h = hauteurImg * echelle;
  return { x: zone.x, y: zone.y + (zone.hauteur - h) / 2, width: l, height: h };
}

/**
 * @param {object} PDFLib
 * @param {ArrayBuffer|Uint8Array} octets  PDF vierge
 * @param {{textes: Record<string,string>, cases: string[], options: Record<string,string>,
 *   signature?: {png: Uint8Array, zone: {page:number,x:number,y:number,largeur:number,hauteur:number}}}} valeurs
 * @returns {Promise<Uint8Array>}
 */
export async function remplirFormulaire(PDFLib, octets, valeurs, rapport = []) {
  const doc = await PDFLib.PDFDocument.load(octets);
  const form = doc.getForm();
  const police = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  const jeu = new Set(police.getCharacterSet());

  for (const [nom, valeur] of Object.entries(valeurs.textes || {})) {
    const champ = form.getTextField(nom);
    const rect = champ.acroField.getWidgets()[0].getRectangle();
    const estMultiligne = t => rect.height > HAUTEUR_MULTILIGNE || t.includes('\n')
      || police.widthOfTextAtSize(t, TAILLE) > rect.width - 4;
    // Plusieurs versions proposées (du plus complet au plus court) : la première qui tient.
    const versions = (Array.isArray(valeur) ? valeur : [valeur]).map(v => nettoyer(v, jeu));
    let texte = versions.find(t => tient(police, t, rect, estMultiligne(t))) ?? versions[versions.length - 1];
    // Taille unique : si une liste à puces déborde, elle est d'abord écrite à la suite.
    if (texte.includes('\n') && !tient(police, texte, rect, true)) {
      const compact = compacter(texte);
      if (tient(police, compact, rect, estMultiligne(compact))) texte = compact;
    }
    const multiligne = estMultiligne(texte);
    if (multiligne) champ.enableMultiline();
    champ.setText(texte);
    // Réduction seulement en dernier recours (texte ajouté trop long), signalée dans le rapport.
    const taille = tailleAdaptee(police, texte, rect, multiligne);
    if (texte && taille < TAILLE) rapport.push(nom);
    champ.setFontSize(taille);
  }
  for (const nom of valeurs.cases || []) form.getCheckBox(nom).check();
  for (const [nom, etat] of Object.entries(valeurs.options || {})) {
    cocherOption(PDFLib, form.getField(nom), etat);
  }
  form.updateFieldAppearances(police);
  if (valeurs.signature?.png) {
    const { png, zone } = valeurs.signature;
    const image = await doc.embedPng(png);
    doc.getPages()[zone.page].drawImage(image, ajuster(image.width, image.height, zone));
  }
  return doc.save();
}
