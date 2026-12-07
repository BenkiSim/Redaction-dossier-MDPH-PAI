// Fonctions de mise en forme partagées.

/** Textes des éléments cochés, sans les vides. */
export function coches(liste = []) {
  return liste.filter(e => e && e.coche && String(e.texte || '').trim()).map(e => e.texte.trim());
}

/** Liste à puces sur plusieurs lignes. */
export function enLignes(textes) {
  return textes.map(t => `- ${t}`).join('\n');
}

/**
 * Répartit des textes dans n emplacements ; le dernier emplacement reçoit
 * le surplus, séparé par "; ".
 */
export function repartir(textes, n) {
  if (textes.length <= n) return [...textes];
  return [...textes.slice(0, n - 1), textes.slice(n - 1).join(' ; ')];
}

/** Assemble des morceaux de texte non vides. */
export function joindre(morceaux, sep = '\n') {
  return morceaux.map(m => String(m ?? '').trim()).filter(Boolean).join(sep);
}
