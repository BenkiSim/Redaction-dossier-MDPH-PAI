// Prépare les formulaires officiels pour le remplissage automatique.
// Entrée : formulaires/originaux/*.pdf ; sortie : formulaires/*.pdf
// 1. Cerfa : sépare les groupes de boutons radio dont le nom est partagé
//    entre la page 5 et la page 7 (défaut du formulaire officiel).
// 2. Cerfa : renomme les états des boutons radio en ASCII lisible
//    (les noms d'origine contiennent des caractères mal encodés).
// Le rendu visuel des formulaires n'est pas modifié.
import { readFile, writeFile } from 'node:fs/promises';
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFString, PDFCheckBox, PDFRadioGroup } from 'pdf-lib';

const RACINE = new URL('../formulaires/', import.meta.url);

function asciiEtat(nom) {
  // Retire accents et caractères mal encodés, garde lettres/chiffres.
  const n = nom.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const propre = n.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return propre || 'Option';
}

function etatsWidget(widget) {
  const ap = widget.lookup(PDFName.of('AP'), PDFDict);
  const n = ap?.lookup(PDFName.of('N'));
  if (!(n instanceof PDFDict)) return [];
  return n.keys().map(k => k.decodeText()).filter(k => k !== 'Off');
}

function renommerEtat(widget, ancien, nouveau) {
  const ap = widget.lookup(PDFName.of('AP'), PDFDict);
  for (const cle of ['N', 'D']) {
    const d = ap?.lookup(PDFName.of(cle));
    if (!(d instanceof PDFDict)) continue;
    for (const k of d.keys()) {
      if (k.decodeText() === ancien) {
        const v = d.get(k);
        d.delete(k);
        d.set(PDFName.of(nouveau), v);
      }
    }
  }
  const as = widget.get(PDFName.of('AS'));
  if (as && as.decodeText && as.decodeText() === ancien) widget.set(PDFName.of('AS'), PDFName.of(nouveau));
}

async function preparerCerfa() {
  const octets = await readFile(new URL('originaux/cerfa-15695-01-certificat-medical-mdph.pdf', RACINE));
  const doc = await PDFDocument.load(octets);
  const form = doc.getForm();
  const acro = doc.catalog.lookup(PDFName.of('AcroForm'), PDFDict);
  const champsRacine = acro.lookup(PDFName.of('Fields'), PDFArray);
  const page7 = doc.getPages()[6].ref;

  // Séparation des champs partagés page 5 / page 7.
  const separations = {
    'Case à cocher Option P5 8': 'P7 Situation familiale',
    'Case à cocher Option P5 9': 'P7 Aidant familial',
    'Case à cocher Option P5 10': 'P7 Emploi actuel',
    'Case à cocher Option P5 11': 'P7 Recherche emploi',
  };
  for (const [ancien, nouveau] of Object.entries(separations)) {
    const champ = form.getField(ancien);
    const dict = champ.acroField.dict;
    const kids = dict.lookup(PDFName.of('Kids'), PDFArray);
    const garder = [], deplacer = [];
    for (let i = 0; i < kids.size(); i++) {
      const ref = kids.get(i);
      const w = doc.context.lookup(ref, PDFDict);
      const p = w.get(PDFName.of('P'));
      (p === page7 ? deplacer : garder).push(ref);
    }
    if (!deplacer.length) throw new Error(`Aucun widget page 7 pour ${ancien}`);
    dict.set(PDFName.of('Kids'), doc.context.obj(garder));
    dict.delete(PDFName.of('V'));
    const nouveauDict = doc.context.obj({
      FT: 'Btn',
      Ff: dict.get(PDFName.of('Ff')) ?? 49152,
      T: PDFString.of(nouveau),
      Kids: deplacer,
    });
    const nouveauRef = doc.context.register(nouveauDict);
    for (const ref of deplacer) {
      const w = doc.context.lookup(ref, PDFDict);
      w.set(PDFName.of('Parent'), nouveauRef);
      w.set(PDFName.of('AS'), PDFName.of('Off'));
    }
    champsRacine.push(nouveauRef);
  }

  // Renommage ASCII des états des boutons radio.
  for (const champ of doc.getForm().getFields()) {
    if (!(champ instanceof PDFCheckBox || champ instanceof PDFRadioGroup)) continue;
    for (const w of champ.acroField.getWidgets()) {
      for (const etat of etatsWidget(w.dict)) {
        const n = asciiEtat(etat);
        if (n !== etat) renommerEtat(w.dict, etat, n);
      }
    }
    champ.acroField.dict.delete(PDFName.of('Opt'));
    champ.acroField.dict.set(PDFName.of('V'), PDFName.of('Off'));
  }
  await writeFile(new URL('cerfa-15695-01-certificat-medical-mdph.pdf', RACINE), await doc.save());
}

async function preparerPAI() {
  const octets = await readFile(new URL('originaux/pai-conduite-a-tenir.pdf', RACINE));
  const doc = await PDFDocument.load(octets);
  await writeFile(new URL('pai-conduite-a-tenir.pdf', RACINE), await doc.save());
}

await preparerCerfa();
await preparerPAI();
console.log('Formulaires préparés.');
