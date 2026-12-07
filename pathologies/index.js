// Liste des pathologies proposées dans l'application (ordre d'affichage).
// Pour en ajouter une : copier _modele.js, puis ajouter deux lignes ici.
import dermatiteAtopique from './dermatite-atopique.js';
import epidermolyseBulleuse from './epidermolyse-bulleuse.js';
import ichtyoseCongenitale from './ichtyose-congenitale.js';
import urticaireChronique from './urticaire-chronique.js';
import psoriasis from './psoriasis.js';
import mastocytoseCutanee from './mastocytose-cutanee.js';
import autre from './autre.js';

export const PATHOLOGIES = [
  dermatiteAtopique,
  epidermolyseBulleuse,
  ichtyoseCongenitale,
  urticaireChronique,
  psoriasis,
  mastocytoseCutanee,
  autre,
];
