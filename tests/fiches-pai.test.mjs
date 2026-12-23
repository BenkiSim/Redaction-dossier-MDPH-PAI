import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as PDFLib from 'pdf-lib';
import { remplirFormulaire } from '../js/remplir.js';
import { FICHES_PAI, construireFichePAI, construireAnnexe, elements, valeursInitiales } from '../js/fiches-pai.js';

const lire = f => readFile(new URL(`../formulaires/${f}`, import.meta.url));
const medecin = { nom: 'TEST Paul', specialite: 'Pédiatrie', etablissement: 'Hôpital', adresse: '1 rue X', telephone: '01 02 03 04 05', rpps: '10000000000', email: 'x@y.fr' };

/** Toutes les cases cochées, toutes les options tour à tour : chaque nom de champ doit exister. */
function tout(sections, option = 0) {
  const v = valeursInitiales(sections);
  for (const e of elements(sections)) {
    if (e.type === 'texte') v[e.cle] = '1';
    if (e.type === 'case') { v[e.cle] = true; if (e.texte) v[e.texte.cle] = 'x'; }
    if (e.type === 'choix') { const k = Object.keys(e.options); v[e.cle] = k[option % k.length]; }
  }
  return v;
}

for (const fiche of [FICHES_PAI.allergie, FICHES_PAI.asthme]) {
  for (const option of [0, 1, 2]) {
    test(`fiche ${fiche.id} : tous les champs existent (option ${option})`, async () => {
      const valeurs = construireFichePAI(fiche, { intitule: 'X', date: '23/12/2026', periode: 'p', medecin, courrierJoint: option === 0, valeurs: tout(fiche.sections, option) });
      const doc = await PDFLib.PDFDocument.load(await remplirFormulaire(PDFLib, await lire(fiche.fichier), valeurs));
      const f = doc.getForm();
      assert.equal(f.getTextField(fiche.champs.date).getText(), '23/12/2026');
      for (const c of valeurs.cases) assert.ok(f.getCheckBox(c).isChecked(), c);
      if (fiche.annexe) {
        const va = construireAnnexe(fiche.annexe, { date: '23/12/2026', medecin, valeurs: tout(fiche.annexe.sections, option) });
        const da = await PDFLib.PDFDocument.load(await remplirFormulaire(PDFLib, await lire(fiche.annexe.fichier), va));
        for (const c of va.cases) assert.ok(da.getForm().getCheckBox(c).isChecked(), c);
        assert.equal(da.getForm().getTextField('Texte8').getText(), 'Dr TEST Paul');
      }
    });
  }
}

test('case décochée : son texte associé n\'est pas inscrit', () => {
  const fiche = FICHES_PAI.asthme;
  const v = valeursInitiales(fiche.sections, { autreSigne: false, autreSigneTexte: 'toux nocturne' });
  const r = construireFichePAI(fiche, { valeurs: v });
  assert.equal(r.textes.Texte10, '');
  assert.ok(!r.cases.includes('Autre'));
});
