// Recherche de médecins (nom, prénom, RPPS) au fil de la saisie, dans
// l'extraction en libre accès de l'Annuaire Santé (Agence du Numérique en
// Santé), via l'API tabulaire publique de data.gouv.fr (sans clé, CORS ouvert).
// Seul le texte saisi (nom du médecin) est envoyé ; aucune donnée patient.

const RESSOURCE = 'fffda7e9-0ea2-4c35-bba0-4496f3af935d'; // ps-libreacces-personne-activite
const BASE = `https://tabular-api.data.gouv.fr/api/resources/${RESSOURCE}/data/`;
const NOM = "Nom d'exercice";
const PRENOM = "Prénom d'exercice";
const COLONNES = ['Identifiant PP', NOM, PRENOM, 'Libellé savoir-faire', 'Raison sociale site', 'Libellé commune (coord. structure)'];
const CODE_MEDECIN = 10;
const FIN = 'ZZZZZZ';

/** Majuscules sans accents, espaces simples (tirets conservés). */
export function normaliser(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
}

/** URL : noms commençant par `nom` (et prénoms commençant par `prenom`). */
export function urlPrefixe(nom, prenom = '') {
  const p = new URLSearchParams();
  p.set(`${NOM}__greater`, nom);
  p.set(`${NOM}__less`, nom + FIN);
  if (prenom) {
    p.set(`${PRENOM}__greater`, prenom);
    p.set(`${PRENOM}__less`, prenom + FIN);
  }
  p.set('Code profession__exact', String(CODE_MEDECIN));
  p.set(`${NOM}__sort`, 'asc');
  p.set('page_size', '100');
  p.set('columns', COLONNES.join(','));
  return `${BASE}?${p}`;
}

/**
 * Interprétations possibles de la saisie, de la plus probable à la moins :
 * "MARTIN SO" -> nom MARTIN + prénom SO..., puis nom composé "MARTIN SO...".
 */
export function interpretations(saisie) {
  const s = normaliser(saisie);
  if (!s) return [];
  const mots = s.split(' ');
  const res = [];
  for (let i = mots.length - 1; i >= 1; i--) res.push({ nom: mots.slice(0, i).join(' '), prenom: mots.slice(i).join(' ') });
  res.push({ nom: s, prenom: '' });
  return res;
}

/** Une proposition par RPPS : { rpps, nom, prenom, specialite, lieux }. */
export function regrouper(lignes) {
  const parRpps = new Map();
  for (const l of lignes) {
    const rpps = String(l['Identifiant PP'] ?? '');
    if (!rpps) continue;
    const r = parRpps.get(rpps) || { rpps, nom: l[NOM] || '', prenom: l[PRENOM] || '', specialite: '', lieux: [] };
    if (!r.specialite && l['Libellé savoir-faire']) r.specialite = l['Libellé savoir-faire'];
    const lieu = [l['Raison sociale site'], l['Libellé commune (coord. structure)']].filter(Boolean).join(', ');
    if (lieu && !r.lieux.includes(lieu)) r.lieux.push(lieu);
    parRpps.set(rpps, r);
  }
  return [...parRpps.values()];
}

/** Propositions pour la saisie (au moins 2 lettres). */
export async function suggerer(saisie, { fetchFn = fetch, signal } = {}) {
  if (normaliser(saisie).length < 2) return [];
  for (const { nom, prenom } of interpretations(saisie)) {
    const r = await fetchFn(urlPrefixe(nom, prenom), { signal });
    if (!r.ok) throw new Error(`Annuaire indisponible (${r.status})`);
    const json = await r.json();
    const res = regrouper(json.data || []);
    if (res.length) return res;
  }
  return [];
}

/** "MARIE ODILE" -> "Marie Odile", "LE-GALL" -> "Le-Gall" */
export function casseNom(s) {
  return String(s || '').toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, sep, l) => sep + l.toUpperCase());
}
