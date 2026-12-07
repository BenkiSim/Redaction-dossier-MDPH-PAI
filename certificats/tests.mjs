// Tests de la logique des certificats médicaux.
// Lancer : node certificats/tests.mjs

import { readFile } from "node:fs/promises";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = await readFile(new URL("index.html", import.meta.url), "utf8");
const debut = html.indexOf("// === LOGIQUE DEBUT ===");
const fin = html.indexOf("// === LOGIQUE FIN ===");
assert.ok(debut > 0 && fin > debut, "Marqueurs LOGIQUE DEBUT / FIN introuvables dans certificats/index.html");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(html.slice(debut, fin) + "\n;globalThis.__ = { texteCertificat, htmlCertificat, formatDateFr };", ctx);
const M = ctx.__;

let n = 0;
const echecs = [];
function test(nom, fn) {
  n++;
  try { fn(); } catch (e) { echecs.push(nom + "\n   " + e.message); }
}

test("Certificats : date en français", () => {
  assert.equal(M.formatDateFr("2026-12-07"), "7 décembre 2026");
  assert.equal(M.formatDateFr("2026-03-01"), "1er mars 2026");
  assert.equal(M.formatDateFr(""), "");
  assert.equal(M.formatDateFr("2026-13-01"), "");
});

test("Certificat de présence : horaire, accords et pointillés", () => {
  const c = { medecin: "Dr Durand", lieu: "Paris", date: "2026-12-07", enfant: "Léa Martin", sexe: "F",
    naissance: "2015-03-04", accompagnant: "sa mère, Mme Martin", horaire: "matin" };
  const r = M.texteCertificat("presence", c);
  assert.ok(r.texte.startsWith("CERTIFICAT DE PRÉSENCE\n\n"));
  assert.ok(r.texte.includes("Je soussigné(e), Dr Durand, certifie avoir reçu en consultation Léa Martin, née le 4 mars 2015, accompagnée de sa mère, Mme Martin, le 7 décembre 2026 de 9 heures à midi."));
  assert.ok(r.texte.includes("Fait à Paris, le 7 décembre 2026."));
  assert.equal(r.alertes.length, 0);
  const apm = M.texteCertificat("presence", { ...c, horaire: "apres-midi", sexe: "M" });
  assert.ok(apm.texte.includes("né le 4 mars 2015, accompagné de sa mère, Mme Martin, le 7 décembre 2026 de 14 heures à 17 heures."));
  const vide = M.texteCertificat("presence", {});
  assert.ok(vide.texte.includes("Dr ................, certifie avoir reçu en consultation ................, accompagné(e) de ................"));
  assert.ok(vide.alertes.some((a) => a.niveau === "attention" && /horaire/.test(a.texte)));
  assert.ok(vide.alertes.some((a) => a.niveau === "info" && /nom de l'enfant/.test(a.texte)));
  assert.equal(vide.texte.indexOf("\u2014"), -1);
});

test("Certificat de suivi pour pathologie chronique : diagnostic seulement si saisi", () => {
  const c = { medecin: "Durand", date: "2026-12-07", enfant: "Tom", sexe: "M", lieu: "Lyon" };
  const r = M.texteCertificat("chronique", c);
  assert.ok(r.texte.startsWith("CERTIFICAT MÉDICAL"));
  assert.ok(r.texte.includes("certifie que Tom est suivi à ma consultation pour une pathologie chronique nécessitant des soins et une surveillance médicale réguliers."));
  assert.equal(r.alertes.length, 0);
  const p = M.texteCertificat("chronique", { ...c, pathologie: "Dermatite atopique" });
  assert.ok(p.texte.includes("pathologie chronique (Dermatite atopique) nécessitant"));
  assert.ok(p.alertes.some((a) => /secret médical/.test(a.texte)));
  assert.equal(M.texteCertificat("inconnu", c), null);
});

test("Certificat : page imprimable échappée", () => {
  const h = M.htmlCertificat("CERTIFICAT MÉDICAL\n\nTexte <b>\n\nFait à X\n\nSignature et cachet :");
  assert.ok(h.includes("<h1>CERTIFICAT MÉDICAL</h1>"));
  assert.ok(h.includes("<p>Texte &lt;b&gt;</p>"));
  assert.ok(h.includes("<p class=\"fin\">Signature et cachet :</p>"));
});

if (echecs.length) {
  console.error(`${echecs.length} test(s) en échec sur ${n} :\n- ` + echecs.join("\n- "));
  process.exit(1);
}
console.log(`${n} tests réussis.`);
