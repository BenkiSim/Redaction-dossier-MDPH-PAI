import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { deflateSync, crc32 } from 'node:zlib';
import * as PDFLib from 'pdf-lib';
import { remplirFormulaire, ajuster } from '../js/remplir.js';
import { construirePAI, SIGNATURE_PAI } from '../js/champs-pai.js';
import { construireMDPH, SIGNATURE_MDPH } from '../js/champs-mdph.js';
import { choixInitiaux } from '../js/choix.js';
import { PATHOLOGIES } from '../pathologies/index.js';

function bloc(type, data) {
  const t = Buffer.from(type, 'ascii');
  const l = Buffer.alloc(4); l.writeUInt32BE(data.length);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0);
  return Buffer.concat([l, t, data, c]);
}
/** PNG RGBA 20 x 10 : trait noir horizontal sur fond transparent. */
function pngTest(l = 20, h = 10) {
  const brut = Buffer.alloc((l * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const i = y * (l * 4 + 1) + 1 + x * 4;
    if (y >= 4 && y <= 5) brut[i + 3] = 255;
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(l, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return new Uint8Array(Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloc('IHDR', ihdr), bloc('IDAT', deflateSync(brut)), bloc('IEND', Buffer.alloc(0)),
  ]));
}

function images(doc, page) {
  const res = doc.getPages()[page].node.Resources();
  const xo = res?.lookup(PDFLib.PDFName.of('XObject'));
  return xo ? xo.keys().length : 0;
}

test('ajuster conserve les proportions et reste dans la zone', () => {
  const z = { page: 0, x: 10, y: 20, largeur: 100, hauteur: 50 };
  const r = ajuster(400, 100, z);
  assert.equal(r.width, 100); assert.equal(r.height, 25);
  assert.equal(r.x, 10); assert.equal(r.y, 20 + 12.5);
  const r2 = ajuster(100, 100, z);
  assert.equal(r2.width, 50); assert.equal(r2.height, 50);
});

const medecin = { nom: 'TEST Paul', rpps: '10000000000', specialite: 'Pédiatrie', etablissement: 'X', adresse: 'Y', ville: 'Z', telephone: '0' };

for (const [type, fichier, construire, zone] of [
  ['PAI', 'pai-conduite-a-tenir.pdf', c => construirePAI({ ...c.pai, date: '07/12/2026', periode: 'p', medecin }), SIGNATURE_PAI],
  ['MDPH', 'cerfa-15695-01-certificat-medical-mdph.pdf', c => construireMDPH({ ...c.mdph, date: '07/12/2026', medecin }), SIGNATURE_MDPH],
]) {
  test(`${type} : signature apposée sur la bonne page, formulaire conservé`, async () => {
    const octets = await readFile(new URL(`../formulaires/${fichier}`, import.meta.url));
    const c = choixInitiaux(PATHOLOGIES[0], new Date(2026, 11, 7));
    const sans = await PDFLib.PDFDocument.load(await remplirFormulaire(PDFLib, octets, construire(c)));
    const valeurs = construire(c);
    valeurs.signature = { png: pngTest(), zone };
    const avec = await PDFLib.PDFDocument.load(await remplirFormulaire(PDFLib, octets, valeurs));
    assert.equal(images(avec, zone.page), images(sans, zone.page) + 1);
    assert.equal(avec.getForm().getFields().length, sans.getForm().getFields().length);
  });
}
