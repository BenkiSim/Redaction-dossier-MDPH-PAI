import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as PDFLib from 'pdf-lib';
import { remplirFormulaire } from '../js/remplir.js';
import { construirePAI } from '../js/champs-pai.js';
import { construireMDPH } from '../js/champs-mdph.js';
import { dateFR, periodePAI, finAnneeScolaire } from '../js/dates.js';
import { repartir } from '../js/outils-texte.js';
import { PATHOLOGIES } from '../pathologies/index.js';
import { choixInitiaux } from '../js/choix.js';

const PAI_PDF = await readFile(new URL('../formulaires/pai-conduite-a-tenir.pdf', import.meta.url));
const MDPH_PDF = await readFile(new URL('../formulaires/cerfa-15695-01-certificat-medical-mdph.pdf', import.meta.url));

const MEDECIN = { nom: 'Test Médecin', specialite: 'Dermatologie pédiatrique', adresse: '1 rue Exemple, 75000 Paris', telephone: '01 00 00 00 00', rpps: '10000000000', ville: 'Paris', medecinTraitant: false };

test('dates : fin d’année scolaire et période', () => {
  assert.equal(dateFR(new Date(2026, 11, 7)), '07/12/2026');
  assert.equal(dateFR(finAnneeScolaire(new Date(2026, 11, 7))), '31/08/2027');
  assert.equal(dateFR(finAnneeScolaire(new Date(2027, 2, 1))), '31/08/2027');
  assert.equal(dateFR(finAnneeScolaire(new Date(2027, 8, 1))), '31/08/2028');
  assert.equal(periodePAI(new Date(2026, 11, 7)), 'Du 07/12/2026 au 31/08/2027');
});

test('répartition du surplus dans le dernier emplacement', () => {
  assert.deepEqual(repartir(['a', 'b', 'c'], 2), ['a', 'b ; c']);
  assert.deepEqual(repartir(['a'], 3), ['a']);
});

test('PAI : éléments décochés absents, date et cachet présents', () => {
  const v = construirePAI({
    signes: [{ texte: 'Prurit', coche: true }, { texte: 'Absent', coche: false }],
    traitements: [{ texte: 'Émollient', coche: true }],
    date: '07/12/2026', medecin: MEDECIN, courrierJoint: false,
  });
  assert.equal(v.textes.Texte13, 'Prurit');
  assert.ok(!Object.values(v.textes).includes('Absent'));
  assert.deepEqual(v.cases.sort(), ['NON', 'undefined', 'undefined_5'].sort());
  assert.equal(v.textes.Texte50, '07/12/2026');
  assert.match(v.textes.Texte5, /Dr Test Médecin/);
});

for (const p of PATHOLOGIES) {
  test(`génération complète : ${p.nom}`, async () => {
    const c = choixInitiaux(p, new Date(2026, 11, 7));
    c.medecin = MEDECIN;
    c.pai.patient = c.mdph.patient = { nom: 'DUPONT Léa', prenom: 'Léa', naissance: '01/02/2018' };
    const { ficheDe, construireFichePAI } = await import('../js/fiches-pai.js');
    const fiche = ficheDe(p);
    const fichierPAI = await readFile(new URL(`../formulaires/${fiche.fichier}`, import.meta.url));
    const pai = await remplirFormulaire(PDFLib, fichierPAI, construireFichePAI(fiche, { ...c.pai, medecin: c.medecin }));
    const mdph = await remplirFormulaire(PDFLib, MDPH_PDF, construireMDPH({ ...c.mdph, medecin: c.medecin }));
    const docPai = await PDFLib.PDFDocument.load(pai);
    assert.equal(docPai.getForm().getTextField(fiche.champs?.date || 'Texte50').getText(), '07/12/2026');
    assert.equal(docPai.getForm().getTextField('Fiche établie pour la période suivante').getText(), 'Du 07/12/2026 au 31/08/2027');
    const docMdph = await PDFLib.PDFDocument.load(mdph);
    assert.equal(docMdph.getForm().getTextField('Document rédigé à la demande du patient').getText(), '07/12/2026');
    assert.equal(docMdph.getPageCount(), 8);
  });
}

test('MDPH : grille page 5 et situation familiale page 7 indépendantes', async () => {
  const v = construireMDPH({ grille: { prehensionNonDominante: 'B' }, situationFamiliale: 'vieFamiliale', aidant: true, date: 'x' });
  const octets = await remplirFormulaire(PDFLib, MDPH_PDF, v);
  const doc = await PDFLib.PDFDocument.load(octets);
  const f = doc.getForm();
  const val = n => f.getField(n).acroField.dict.get(PDFLib.PDFName.of('V'))?.decodeText();
  assert.equal(val('Case à cocher Option P5 8'), 'B');
  assert.equal(val('P7 Situation familiale'), 'Vie_familiale');
  assert.equal(val('P7 Aidant familial'), 'OUI');
});

test('PAI : académie et département laissés vides', () => {
  const v = construirePAI({ academie: 'Aix-Marseille', departement: '13', date: 'x' });
  assert.equal(v.textes.Texte1, undefined);
  assert.equal(v.textes.Texte2, undefined);
});

test('MDPH : ADELI transmis tel quel', () => {
  const v = construireMDPH({ medecin: { adeli: 'Sans objet (RPPS)', rpps: '10000000000' } });
  assert.equal(v.textes['Identifiant ADELI :'], 'Sans objet (RPPS)');
  assert.equal(v.textes['Identifiant RPPS :'], '10000000000');
});

test('par défaut : courrier joint Non, adrénaline décochée, premiers signes de l\'urticaire cochés', async () => {
  const { choixInitiaux } = await import('../js/choix.js');
  const { PATHOLOGIES } = await import('../pathologies/index.js');
  for (const p of PATHOLOGIES) {
    const c = choixInitiaux(p, new Date(2026, 11, 7));
    assert.equal(c.pai.courrierJoint, false, p.id);
    for (const e of [...c.pai.traitementsGravite, ...c.mdph.traitements]) {
      if (/adrénaline/i.test(e.texte)) assert.equal(e.coche, false, `${p.id} : ${e.texte}`);
    }
  }
  const u = choixInitiaux(PATHOLOGIES.find(p => p.id === 'urticaire-chronique'));
  for (const t of ['Démangeaisons diffuses', 'Douleur abdominale']) {
    assert.equal(u.pai.signes.find(e => e.texte === t).coche, true, t);
  }
});

test('taille unique : tout le contenu par défaut tient en 9 pt, sans réduction', async () => {
  const { readFile } = await import('node:fs/promises');
  const PDFLib = await import('pdf-lib');
  const { remplirFormulaire } = await import('../js/remplir.js');
  const { ficheDe, construireFichePAI, construireAnnexe } = await import('../js/fiches-pai.js');
  const { construireMDPH } = await import('../js/champs-mdph.js');
  const { choixInitiaux } = await import('../js/choix.js');
  const { PATHOLOGIES } = await import('../pathologies/index.js');
  const medecin = { nom: 'DUPONT-MARTIN Sophie', rpps: '10101010101', adeli: 'Sans objet (RPPS)', specialite: 'Dermatologie pédiatrique', etablissement: 'AP-HM - Hôpital de la Timone Enfants', adresse: '264 rue Saint-Pierre, 13385 Marseille Cedex 05', ville: 'Marseille', telephone: '04 94 14 52 43 (pédiatrie)', medecinTraitant: 'non' };
  const lire = f => readFile(new URL(`../formulaires/${f}`, import.meta.url));
  const mdph = await readFile(new URL('../formulaires/cerfa-15695-01-certificat-medical-mdph.pdf', import.meta.url));
  for (const p of PATHOLOGIES) {
    const c = choixInitiaux(p, new Date(2026, 11, 12));
    const r1 = [], r2 = [], r3 = [];
    const fiche = ficheDe(p);
    await remplirFormulaire(PDFLib, await lire(fiche.fichier), construireFichePAI(fiche, { ...c.pai, date: '12/12/2026', periode: 'Du 12/12/2026 au 31/08/2027', medecin }), r1);
    await remplirFormulaire(PDFLib, mdph, construireMDPH({ ...c.mdph, date: '12/12/2026', medecin }), r2);
    if (fiche.annexe) await remplirFormulaire(PDFLib, await lire(fiche.annexe.fichier), construireAnnexe(fiche.annexe, { ...c.annexe, date: '12/12/2026', medecin, patient: { nom: 'DUPONT Léa', naissance: '01/02/2018' } }), r3);
    assert.deepEqual([...r1, ...r2, ...r3], [], p.id);
  }
});
