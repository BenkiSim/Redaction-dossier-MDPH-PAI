import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliser, regrouper, rechercherRPPS, urlRecherche } from '../js/rpps.js';

const L = (rpps, nom, prenom, sf, site, ville) => ({ 'Identifiant PP': rpps, "Nom d'exercice": nom, "Prénom d'exercice": prenom, 'Libellé savoir-faire': sf, 'Raison sociale site': site, 'Libellé commune (coord. structure)': ville });

test('normalisation : accents, tirets, casse', () => {
  assert.equal(normaliser('Hélène-Marie  d'), 'HELENE MARIE D');
});

test('regroupement par RPPS et filtre sur le prénom', () => {
  const r = regrouper([
    L(1, 'MARTIN', 'SOPHIE', 'Pédiatrie', 'AP-HM', 'Marseille'),
    L(1, 'MARTIN', 'SOPHIE', null, 'Cabinet', 'Aix'),
    L(2, 'MARTIN', 'PAUL', 'Dermatologie', null, null),
  ], 'sophie');
  assert.equal(r.length, 1);
  assert.equal(r[0].rpps, '1');
  assert.deepEqual(r[0].lieux, ['AP-HM, Marseille', 'Cabinet, Aix']);
});

test('URL : nom en majuscules, profession médecin', () => {
  const p = new URL(urlRecherche('Martin')).searchParams;
  assert.equal(p.get("Nom d'exercice__exact"), 'MARTIN');
  assert.equal(p.get('Code profession__exact'), '10');
});

test('recherche : second essai sans accents si le premier est vide', async () => {
  const appels = [];
  const faux = async url => {
    appels.push(url);
    const sansAccent = appels.length === 2;
    return { ok: true, json: async () => ({ data: sansAccent ? [L(3, 'HELENE', 'ANNE', null, null, null)] : [] }) };
  };
  const r = await rechercherRPPS('Hélène', 'Anne', faux);
  assert.equal(appels.length, 2);
  assert.equal(r[0].rpps, '3');
});
