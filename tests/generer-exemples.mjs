// Génère les PDF d'exemple de chaque pathologie dans le dossier donné.
// Usage : node tests/generer-exemples.mjs <dossier>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import * as PDFLib from 'pdf-lib';
import { remplirFormulaire } from '../js/remplir.js';
import { ficheDe, construireFichePAI, construireAnnexe } from '../js/fiches-pai.js';
import { construireMDPH } from '../js/champs-mdph.js';
import { PATHOLOGIES } from '../pathologies/index.js';
import { choixInitiaux } from '../js/choix.js';

const dossier = process.argv[2] || 'exemples';
await mkdir(dossier, { recursive: true });
const lire = f => readFile(new URL(`../formulaires/${f}`, import.meta.url));
const MDPH_PDF = await readFile(new URL('../formulaires/cerfa-15695-01-certificat-medical-mdph.pdf', import.meta.url));
const medecin = { nom: 'NOM Prénom', specialite: 'Dermatologie pédiatrique', etablissement: 'Hôpital Exemple', adresse: '1 rue Exemple, 75000 Paris', telephone: '01 00 00 00 00', rpps: '10000000000', ville: 'Paris' };
for (const p of PATHOLOGIES) {
  const c = choixInitiaux(p);
  const fiche = ficheDe(p);
  await writeFile(`${dossier}/PAI_${p.id}.pdf`, await remplirFormulaire(PDFLib, await lire(fiche.fichier), construireFichePAI(fiche, { ...c.pai, medecin })));
  if (fiche.annexe) await writeFile(`${dossier}/PAI-annexe_${p.id}.pdf`, await remplirFormulaire(PDFLib, await lire(fiche.annexe.fichier), construireAnnexe(fiche.annexe, { ...c.annexe, medecin })));
  await writeFile(`${dossier}/MDPH_${p.id}.pdf`, await remplirFormulaire(PDFLib, MDPH_PDF, construireMDPH({ ...c.mdph, medecin })));
}
console.log(`Exemples écrits dans ${dossier}`);
