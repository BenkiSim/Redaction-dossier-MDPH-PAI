import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliser, regrouper, suggerer, urlPrefixe, interpretations, casseNom } from '../js/rpps.js';

const L = (rpps, nom, prenom, sf, site, ville) => ({ 'Identifiant PP': rpps, "Nom d'exercice": nom, "Prénom d'exercice": prenom, 'Libellé savoir-faire': sf, 'Raison sociale site': site, 'Libellé commune (coord. structure)': ville });

test('normalisation : accents, casse, espaces', () => {
  assert.equal(normaliser('  hélène   marie '), 'HELENE MARIE');
});

test('interprétations : nom puis prénom, puis nom composé', () => {
  assert.deepEqual(interpretations('martin so'), [{ nom: 'MARTIN', prenom: 'SO' }, { nom: 'MARTIN SO', prenom: '' }]);
  assert.deepEqual(interpretations('Mar'), [{ nom: 'MAR', prenom: '' }]);
});

test('URL : bornes de préfixe sur le nom et le prénom, médecins seulement', () => {
  const p = new URL(urlPrefixe('MART', 'SO')).searchParams;
  assert.equal(p.get("Nom d'exercice__greater"), 'MART');
  assert.equal(p.get("Nom d'exercice__less"), 'MARTZZZZZZ');
  assert.equal(p.get("Prénom d'exercice__greater"), 'SO');
  assert.equal(p.get('Code profession__exact'), '10');
});

test('regroupement : une proposition par RPPS avec ses lieux', () => {
  const r = regrouper([L(1, 'MARTIN', 'SOPHIE', 'Pédiatrie', 'AP-HM', 'Marseille'), L(1, 'MARTIN', 'SOPHIE', null, 'Cabinet', 'Aix'), L(2, 'MARTIN', 'PAUL', null, null, null)]);
  assert.equal(r.length, 2);
  assert.deepEqual(r[0].lieux, ['AP-HM, Marseille', 'Cabinet, Aix']);
});

test('suggestions : moins de 2 lettres, aucun appel', async () => {
  let appels = 0;
  const r = await suggerer('m', { fetchFn: async () => { appels++; } });
  assert.deepEqual(r, []);
  assert.equal(appels, 0);
});

test('suggestions : essai suivant si la première interprétation est vide', async () => {
  const urls = [];
  const faux = async url => { urls.push(url); return { ok: true, json: async () => ({ data: urls.length === 2 ? [L(3, 'LE GALL', 'ANNE', null, null, null)] : [] }) }; };
  const r = await suggerer('le gall', { fetchFn: faux });
  assert.equal(urls.length, 2);
  assert.equal(r[0].rpps, '3');
});

test('casse des noms', () => {
  assert.equal(casseNom('MARIE ODILE'), 'Marie Odile');
  assert.equal(casseNom('LE-GALL'), 'Le-Gall');
  assert.equal(casseNom('ÉLODIE'), 'Élodie');
});
