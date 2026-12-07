// Établissements et spécialités proposés dans les menus déroulants.
// Pour ajouter un établissement : copier une entrée et l'adapter.
// Coordonnées vérifiées le 07/12/2026 (sante.fr) : à contrôler en cas de changement.

export const ETABLISSEMENTS = [
  {
    id: 'timone-enfants',
    nom: 'AP-HM - Hôpital de la Timone Enfants',
    adresse: '264 rue Saint-Pierre, 13385 Marseille Cedex 05',
    ville: 'Marseille',
    telephone: '04 91 38 00 00',
  },
  {
    id: 'timone-adultes',
    nom: 'AP-HM - Hôpital de la Timone Adultes',
    adresse: '264 rue Saint-Pierre, 13385 Marseille Cedex 05',
    ville: 'Marseille',
    telephone: '04 91 38 00 00',
  },
];

export const SPECIALITES = ['Pédiatrie', 'Dermatologie', 'Dermatologie pédiatrique'];

/** Valeur inscrite dans la case ADELI du Cerfa (répertoire fermé depuis le 11/10/2024). */
export const ADELI_DEFAUT = 'Sans objet (RPPS)';
