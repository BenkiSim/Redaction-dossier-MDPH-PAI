// Remplissage d'un formulaire PDF à partir de { textes, cases, options }.
// PDFLib est passé en paramètre : objet global dans le navigateur
// (js/vendor/pdf-lib.min.js), module npm dans les tests.

const REMPLACEMENTS = [
  [/[\u2013\u2014]/g, '-'], [/\u2026/g, '...'], [/\u2265/g, '>='], [/\u2264/g, '<='],
  [/[\u00a0\u202f]/g, ' '], [/[\u201c\u201d]/g, '"'],
];

/** Hauteur (pt) au-delà de laquelle un champ texte passe en multiligne. */
const HAUTEUR_MULTILIGNE = 22;
const TAILLE_MAX = 9;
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
export async function remplirFormulaire(PDFLib, octets, valeurs) {
  const doc = await PDFLib.PDFDocument.load(octets);
  const form = doc.getForm();
  const police = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  const jeu = new Set(police.getCharacterSet());

  for (const [nom, valeur] of Object.entries(valeurs.textes || {})) {
    const champ = form.getTextField(nom);
    const texte = nettoyer(valeur, jeu);
    const rect = champ.acroField.getWidgets()[0].getRectangle();
    const multiligne = rect.height > HAUTEUR_MULTILIGNE || texte.includes('\n')
      || police.widthOfTextAtSize(texte, TAILLE_MAX) > rect.width - 4;
    if (multiligne) champ.enableMultiline();
    champ.setText(texte);
    champ.setFontSize(tailleAdaptee(police, texte, rect, multiligne));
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
