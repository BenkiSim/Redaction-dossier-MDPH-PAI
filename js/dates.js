// Dates automatiques (heure locale du navigateur).

const deux = n => String(n).padStart(2, '0');

/** "07/12/2026" */
export function dateFR(d) {
  return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** "2026-12-07" (noms de fichiers) */
export function dateISO(d) {
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

/** Fin de l'année scolaire : 31 août qui suit la date (ou le jour même). */
export function finAnneeScolaire(d) {
  const annee = d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear();
  return new Date(annee, 7, 31);
}

/** "Du 07/12/2026 au 31/08/2027" */
export function periodePAI(d) {
  return `Du ${dateFR(d)} au ${dateFR(finAnneeScolaire(d))}`;
}
