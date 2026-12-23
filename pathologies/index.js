// Liste des pathologies proposées dans l'application (ordre d'affichage).
// Pour en ajouter une : copier _modele.js, puis ajouter deux lignes ici.
import dermatiteAtopique from './dermatite-atopique.js?v=202612232032';
import epidermolyseBulleuse from './epidermolyse-bulleuse.js?v=202612232032';
import ichtyoseCongenitale from './ichtyose-congenitale.js?v=202612232032';
import urticaireChronique from './urticaire-chronique.js?v=202612232032';
import psoriasis from './psoriasis.js?v=202612232032';
import mastocytoseCutanee from './mastocytose-cutanee.js?v=202612232032';
import allergieAlimentaire from './allergie-alimentaire.js?v=202612232032';
import asthme from './asthme.js?v=202612232032';
import autre from './autre.js?v=202612232032';

export const PATHOLOGIES = [
  dermatiteAtopique,
  epidermolyseBulleuse,
  ichtyoseCongenitale,
  urticaireChronique,
  psoriasis,
  mastocytoseCutanee,
  allergieAlimentaire,
  asthme,
  autre,
];
