// Recherche du numéro RPPS d'un médecin par son nom, dans l'extraction
// en libre accès de l'Annuaire Santé (Agence du Numérique en Santé),
// via l'API tabulaire publique de data.gouv.fr (sans clé, CORS ouvert).
// Seul le nom du médecin est envoyé ; aucune donnée patient.

const RESSOURCE = 'fffda7e9-0ea2-4c35-bba0-4496f3af935d'; // ps-libreacces-personne-activite
const BASE = `https://tabular-api.data.gouv.fr/api/resources/${RESSOURCE}/data/`;
const COLONNES = ["Identifiant PP", "Nom d'exercice", "Prénom d'exercice", 'Libellé savoir-faire', 'Raison sociale site', 'Libellé commune (coord. structure)'];
const CODE_MEDECIN = 10;

/** Majuscules sans accents, espaces simples. */
export function normaliser(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[\s-]+/g, ' ').trim();
}

export function urlRecherche(nom) {
  const p = new URLSearchParams();
  p.set("Nom d'exercice__exact", String(nom).trim().toUpperCase());
  p.set('Code profession__exact', String(CODE_MEDECIN));
  p.set('page_size', '50');
  p.set('columns', COLONNES.join(','));
  return `${BASE}?${p}`;
}

/**
 * Regroupe les lignes par RPPS et filtre sur le prénom (insensible aux
 * accents et aux tirets). Renvoie [{ rpps, nom, prenom, specialite, lieux }].
 */
export function regrouper(lignes, prenom = '') {
  const cible = normaliser(prenom);
  const parRpps = new Map();
  for (const l of lignes) {
    const rpps = String(l['Identifiant PP'] ?? '');
    if (!rpps) continue;
    if (cible && !normaliser(l["Prénom d'exercice"]).startsWith(cible)) continue;
    const r = parRpps.get(rpps) || { rpps, nom: l["Nom d'exercice"], prenom: l["Prénom d'exercice"], specialite: '', lieux: [] };
    if (!r.specialite && l['Libellé savoir-faire']) r.specialite = l['Libellé savoir-faire'];
    const lieu = [l['Raison sociale site'], l['Libellé commune (coord. structure)']].filter(Boolean).join(', ');
    if (lieu && !r.lieux.includes(lieu)) r.lieux.push(lieu);
    parRpps.set(rpps, r);
  }
  return [...parRpps.values()];
}

/** Recherche en ligne ; essaie le nom tel que saisi, puis sans accents. */
export async function rechercherRPPS(nom, prenom, fetchFn = fetch) {
  const essais = [...new Set([String(nom).trim().toUpperCase(), normaliser(nom)])].filter(Boolean);
  for (const n of essais) {
    const r = await fetchFn(urlRecherche(n));
    if (!r.ok) throw new Error(`Annuaire indisponible (${r.status})`);
    const json = await r.json();
    const res = regrouper(json.data || [], prenom);
    if (res.length) return res;
  }
  return [];
}
