// Liste des pathologies proposées dans l'application (ordre d'affichage).
// Pour en ajouter une : copier _modele.js, puis ajouter deux lignes ici.
import dermatiteAtopique from './dermatite-atopique.js?v=202612121412';
import epidermolyseBulleuse from './epidermolyse-bulleuse.js?v=202612121412';
import ichtyoseCongenitale from './ichtyose-congenitale.js?v=202612121412';
import urticaireChronique from './urticaire-chronique.js?v=202612121412';
import psoriasis from './psoriasis.js?v=202612121412';
import mastocytoseCutanee from './mastocytose-cutanee.js?v=202612121412';
import autre from './autre.js?v=202612121412';

export const PATHOLOGIES = [
  dermatiteAtopique,
  epidermolyseBulleuse,
  ichtyoseCongenitale,
  urticaireChronique,
  psoriasis,
  mastocytoseCutanee,
  autre,
];
