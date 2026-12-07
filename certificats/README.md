# Certificats médicaux

Page autonome (`index.html`, HTML, CSS et JS dans un seul fichier, aucune dépendance) issue du module d'ordonnance Wikipediatrie.

- Certificat de présence en consultation : enfant et accompagnant reçus, horaire "de 9 heures à midi" ou "de 14 heures à 17 heures".
- Certificat de suivi pour une pathologie chronique : diagnostic écrit seulement s'il est saisi, avec alerte sur le secret médical.
- Champ vide : pointillés à compléter à la main. Accords selon "Fille", "Garçon" ou "(e)".
- Texte modifiable, copie dans le presse-papiers (repli `execCommand`) et impression A4.
- Aucun champ enregistré ni envoyé.

La logique est entre `// === LOGIQUE DEBUT ===` et `// === LOGIQUE FIN ===` (`CERTIFICATS`, `HORAIRES_PRESENCE`, `formatDateFr`, `texteCertificat`, `htmlCertificat`), sans accès au DOM. Tests : `node certificats/tests.mjs`.

Ajouter un certificat : une entrée dans `CERTIFICATS`, une branche dans `texteCertificat`, un test.
