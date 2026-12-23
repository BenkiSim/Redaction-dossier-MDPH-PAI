// Interface de l'application. Aucune donnée patient n'est stockée :
// seules les coordonnées du médecin sont gardées dans localStorage.
import { PATHOLOGIES } from '../pathologies/index.js?v=202612232046';
import { choixInitiaux } from './choix.js?v=202612232046';
import { dateFR, dateISO, periodePAI } from './dates.js?v=202612232046';
import { PLACES_PAI } from './champs-pai.js?v=202612232046';
import { FICHES_PAI, construireFichePAI, construireAnnexe } from './fiches-pai.js?v=202612232046';
import {
  construireMDPH, ORIGINES, ANCIENNETES, FREQUENCES, EVOLUTIONS,
  INTERVENANTS, GRILLE, GRILLE_DEFAUT, NIVEAUX, SITUATIONS_FAMILIALES, SIGNATURE_MDPH,
} from './champs-mdph.js?v=202612232046';
import { remplirFormulaire } from './remplir.js?v=202612232046';
import { ETABLISSEMENTS, SPECIALITES, ADELI_DEFAUT } from './etablissements.js?v=202612232046';
import { suggerer, casseNom } from './rpps.js?v=202612232046';
import { preparerSignature, octetsDepuisDataURL } from './signature.js?v=202612232046';

const CLE_MEDECIN = 'generateur-mdph-pai:medecin';
const CLE_SIGNATURE = 'generateur-mdph-pai:signature';
const $ = sel => document.querySelector(sel);

const etat = { pathologie: null, choix: null };

// ---------- Construction d'éléments ----------

function el(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of enfants.flat()) if (c != null) e.append(c);
  return e;
}

function selectOptions(options, valeur, surChange, vide = 'À choisir') {
  const s = el('select', { onchange: () => surChange(s.value) },
    el('option', { value: '' }, vide),
    ...Object.entries(options).map(([k, [libelle]]) => el('option', { value: k }, libelle)));
  s.value = valeur || '';
  return s;
}

function champTexte(obj, cle, libelle, { lignes = 3, aide } = {}) {
  const zone = lignes > 1
    ? el('textarea', { rows: lignes, oninput: e => { obj[cle] = e.target.value; } })
    : el('input', { type: 'text', oninput: e => { obj[cle] = e.target.value; } });
  zone.value = obj[cle] || '';
  return el('label', { class: 'champ' }, el('span', {}, libelle), zone, aide ? el('span', { class: 'aide' }, aide) : null);
}

function champChoix(obj, cle, libelle, options, vide) {
  return el('label', { class: 'champ' }, el('span', {}, libelle),
    selectOptions(options, obj[cle], v => { obj[cle] = v; }, vide));
}

/**
 * Liste d'éléments à cocher, modifiables, avec ajout de ligne.
 * valeurs : options d'un menu associé à chaque ligne (ex. fréquence).
 */
function champListe(obj, cle, libelle, { places, valeurs, cleValeur = 'frequence', nouveau = '' } = {}) {
  obj[cle] = obj[cle] || [];
  const conteneur = el('div', { class: 'liste' });
  const compteur = el('span', { class: 'places' });

  function majCompteur() {
    if (!places) return;
    const n = obj[cle].filter(e => e.coche && e.texte.trim()).length;
    compteur.textContent = `${n} / ${places} places sur la fiche`;
    compteur.classList.toggle('depasse', n > places);
    compteur.title = n > places ? 'Les éléments en trop seront regroupés dans le dernier emplacement.' : '';
  }

  function ligne(item) {
    const rangee = el('div', { class: `ligne${item.coche ? '' : ' decoche'}` });
    const caseACocher = el('input', { type: 'checkbox', 'aria-label': 'Inclure', onchange: e => {
      item.coche = e.target.checked; rangee.classList.toggle('decoche', !item.coche); majCompteur();
    } });
    caseACocher.checked = item.coche;
    const texte = el('input', { type: 'text', oninput: e => { item.texte = e.target.value; majCompteur(); } });
    texte.value = item.texte;
    rangee.append(caseACocher, texte);
    if (valeurs) rangee.append(selectOptions(valeurs, item[cleValeur], v => { item[cleValeur] = v; }, 'Fréquence'));
    return rangee;
  }

  const lignes = el('div');
  obj[cle].forEach(i => lignes.append(ligne(i)));
  const ajouter = el('button', { type: 'button', class: 'ajouter', onclick: () => {
    const item = { texte: nouveau, coche: true, ...(valeurs ? { [cleValeur]: '' } : {}) };
    obj[cle].push(item);
    const r = ligne(item);
    lignes.append(r);
    r.querySelector('input[type="text"]').focus();
    majCompteur();
  } }, '+ Ajouter une ligne');

  conteneur.append(el('div', { class: 'liste-entete' }, el('strong', {}, libelle), compteur), lignes, ajouter);
  majCompteur();
  return el('div', { class: 'champ' }, conteneur);
}

// ---------- Panneau PAI ----------

let compteurListes = 0;

/** Éléments d'une fiche spécifique : textes, cases à cocher, choix. */
function panneauSections(sections, v) {
  const sortie = [];
  for (const section of sections) {
    sortie.push(el('h3', {}, section.titre));
    const bloc = el('div', { class: 'fiche-specifique' });
    for (const e of section.elements) {
      if (e.type === 'texte') {
        const attrs = { type: 'text', oninput: ev => { v[e.cle] = ev.target.value; } };
        let liste = null;
        if (e.suggestions) {
          const id = `suggestions-${++compteurListes}`;
          attrs.list = id;
          liste = el('datalist', { id }, ...e.suggestions.map(x => el('option', { value: x })));
        }
        const zone = el('input', attrs);
        zone.value = v[e.cle] || '';
        bloc.append(el('label', { class: 'champ' }, el('span', {}, e.libelle), zone, liste,
          e.aide ? el('span', { class: 'aide' }, e.aide) : null));
      } else if (e.type === 'case') {
        const rangee = el('div', { class: 'ligne' });
        const caseACocher = el('input', { type: 'checkbox', onchange: ev => {
          v[e.cle] = ev.target.checked;
          if (texte) texte.disabled = !ev.target.checked;
        } });
        caseACocher.checked = !!v[e.cle];
        rangee.append(el('label', { class: 'case-libelle' }, caseACocher, el('span', {}, e.libelle)));
        let texte = null;
        if (e.texte) {
          texte = el('input', { type: 'text', placeholder: e.texte.libelle || 'Préciser', 'aria-label': e.texte.libelle || `${e.libelle} : préciser`,
            oninput: ev => { v[e.texte.cle] = ev.target.value; } });
          texte.value = v[e.texte.cle] || '';
          texte.disabled = !v[e.cle];
          rangee.append(texte);
        }
        bloc.append(rangee);
      } else if (e.type === 'choix') {
        const options = Object.fromEntries(Object.entries(e.options).map(([k, [lib]]) => [k, [lib]]));
        bloc.append(el('label', { class: 'champ' }, el('span', {}, e.libelle),
          selectOptions(options, v[e.cle], val => { v[e.cle] = val; }, 'Non renseigné')));
      }
    }
    sortie.push(bloc);
  }
  return sortie;
}

function choixCourrier(p) {
  return [
    el('h3', {}, 'Courrier joint'),
    el('label', { class: 'champ' }, el('span', {}, 'Courrier médical sous pli cacheté joint'),
      (() => {
        const s = el('select', { onchange: () => { p.courrierJoint = s.value === '' ? null : s.value === 'oui'; } },
          el('option', { value: '' }, 'Non renseigné'), el('option', { value: 'oui' }, 'Oui'), el('option', { value: 'non' }, 'Non'));
        s.value = p.courrierJoint === true ? 'oui' : p.courrierJoint === false ? 'non' : '';
        return s;
      })()),
  ];
}

function panneauPAI(c) {
  const p = c.pai;
  const fiche = FICHES_PAI[p.fiche] || FICHES_PAI.standard;
  if (fiche.sections) {
    return [
      el('p', { class: 'aide' }, `${fiche.libelle} : les signes et les conduites à tenir sont imprimés sur la fiche officielle ; seules les cases à compléter sont proposées ici.`),
      champTexte(p, 'intitule', 'Intitulé de la fiche', { lignes: 1 }),
      ...panneauSections(fiche.sections, p.valeurs),
      ...choixCourrier(p),
      ...(fiche.annexe && c.annexe ? [
        el('h2', { class: 'sous-partie' }, fiche.annexe.libelle),
        el('p', { class: 'aide' }, "À remettre à la famille pour le médecin de l'Éducation nationale. Téléchargement par le bouton « Télécharger l'annexe »."),
        ...panneauSections(fiche.annexe.sections, c.annexe.valeurs),
      ] : []),
    ];
  }
  return [
    champTexte(p, 'intitule', 'Intitulé de la fiche', { lignes: 1 }),
    el('h3', {}, "Premiers signes"),
    champListe(p, 'signes', "Signes d'appel visibles", { places: PLACES_PAI.signes }),
    champListe(p, 'mesures', 'Mesures à prendre', { places: PLACES_PAI.mesures }),
    champListe(p, 'traitements', 'Traitements', { places: PLACES_PAI.traitements }),
    el('h3', {}, 'Signes de gravité (appel du 15 ou 112)'),
    champListe(p, 'signesGravite', 'Signes de gravité', { places: PLACES_PAI.signesGravite }),
    champListe(p, 'mesuresGravite', 'Mesures à prendre', { places: PLACES_PAI.mesuresGravite }),
    champListe(p, 'traitementsGravite', 'Traitements', { places: PLACES_PAI.traitementsGravite }),
    ...choixCourrier(p),
  ];
}

// ---------- Panneau MDPH ----------

function grilleRetentissement(m) {
  m.grille = { ...GRILLE_DEFAUT, ...m.grille };
  const corps = el('tbody');
  let section = '';
  for (const [cle, [sec, libelle]] of Object.entries(GRILLE)) {
    if (sec !== section) {
      section = sec;
      corps.append(el('tr', { class: 'section' }, el('td', { colspan: NIVEAUX.length + 1 }, sec)));
    }
    corps.append(el('tr', {}, el('td', {}, libelle), ...NIVEAUX.map(n => {
      const r = el('input', { type: 'radio', name: `grille-${cle}`, value: n, 'aria-label': `${libelle} : ${n}`,
        onchange: () => { m.grille[cle] = n; } });
      r.checked = m.grille[cle] === n;
      return el('td', {}, r);
    })));
  }
  return el('div', {},
    el('p', { class: 'legende' }, "A : sans difficulté. B : avec difficulté, sans aide humaine. C : avec aide humaine. D : non réalisé. NSP : ne se prononce pas. Pour un enfant, par comparaison avec un enfant du même âge."),
    el('table', { class: 'grille-retentissement' },
      el('thead', {}, el('tr', {}, el('th', {}, 'Activité'), ...NIVEAUX.map(n => el('th', {}, n)))), corps));
}

function intervenantsMDPH(m) {
  m.intervenants = m.intervenants || {};
  const lignes = Object.entries(INTERVENANTS).map(([cle, [libelle]]) => {
    const i = m.intervenants[cle] = m.intervenants[cle] || { coche: false, frequence: '' };
    const cc = el('input', { type: 'checkbox', onchange: e => { i.coche = e.target.checked; } });
    cc.checked = i.coche;
    const f = el('input', { type: 'text', placeholder: 'Fréquence', oninput: e => { i.frequence = e.target.value; } });
    f.value = i.frequence;
    return el('div', { class: 'ligne' }, cc, el('span', { style: 'min-width:140px' }, libelle), f);
  });
  const a = m.autreIntervenant;
  const autreNom = el('input', { type: 'text', placeholder: 'Autre intervenant', oninput: e => { a.texte = e.target.value; } });
  autreNom.value = a.texte;
  const autreFreq = el('input', { type: 'text', placeholder: 'Fréquence', oninput: e => { a.frequence = e.target.value; } });
  autreFreq.value = a.frequence;
  return el('div', { class: 'champ' }, el('div', { class: 'liste' },
    el('strong', {}, 'Prise en charge paramédicale régulière'), ...lignes,
    el('div', { class: 'ligne' }, autreNom, autreFreq)));
}

function casesPriseEnCharge(m) {
  const pec = m.priseEnCharge;
  const items = { hospitalisations: 'Hospitalisations itératives ou programmées', soinsNocturnes: 'Soins ou traitements nocturnes', suiviSpecialise: 'Suivi médical spécialisé', autres: 'Autres' };
  return el('div', { class: 'champ' },
    el('span', { class: 'aide' }, 'Autre prise en charge concernant les soins'),
    el('div', { class: 'cases' }, ...Object.entries(items).map(([k, libelle]) => {
      const c = el('input', { type: 'checkbox', onchange: e => { pec[k] = e.target.checked; } });
      c.checked = !!pec[k];
      return el('label', {}, c, libelle);
    })),
    champTexte(pec, 'frequence', 'Fréquence', { lignes: 1 }));
}

function panneauMDPH(c) {
  const m = c.mdph;
  const renouv = el('input', { type: 'checkbox', onchange: e => { m.renouvellement = e.target.checked; } });
  renouv.checked = m.renouvellement;
  const aidant = el('select', { onchange: () => { m.aidant = aidant.value === '' ? null : aidant.value === 'oui'; } },
    el('option', { value: '' }, 'Non renseigné'), el('option', { value: 'oui' }, 'Oui'), el('option', { value: 'non' }, 'Non'));
  aidant.value = m.aidant === true ? 'oui' : m.aidant === false ? 'non' : '';

  return [
    el('h3', {}, 'Page 1'),
    el('label', { class: 'case-seule' }, renouv, 'Renouvellement : cocher « Oui » aux trois questions « depuis votre précédent certificat »'),
    champTexte(m, 'besoins', 'Principaux besoins et attentes (partie patient, facultatif)', { lignes: 2 }),
    el('h3', {}, '1. Pathologie motivant la demande'),
    champTexte(m, 'pathologie', 'Pathologie motivant la demande', { lignes: 1 }),
    champListe(m, 'autresPathologies', 'Autres pathologies éventuelles'),
    champTexte(m, 'elementsEssentiels', 'Éléments essentiels à retenir', { lignes: 4 }),
    el('h3', {}, '2. Histoire de la pathologie'),
    el('div', { class: 'deux-colonnes' },
      champChoix(m, 'origine', "Origine", ORIGINES),
      champChoix(m, 'anciennete', "Date d'apparition", ANCIENNETES)),
    champTexte(m, 'antecedents', 'Antécédents en rapport avec le handicap', { lignes: 2 }),
    champTexte(m, 'retardAcquisitions', 'Retard dans les acquisitions (enfant)', { lignes: 2 }),
    el('h3', {}, '3. Description clinique'),
    champListe(m, 'signes', 'Signes cliniques invalidants et fréquence', { places: 3, valeurs: FREQUENCES }),
    champTexte(m, 'precisionsSignes', 'Précisions', { lignes: 2 }),
    el('div', { class: 'deux-colonnes' },
      champChoix(m, 'evolution', "Perspective d'évolution", EVOLUTIONS),
      champTexte(m, 'dureeAmelioration', 'Si amélioration : durée prévisible', { lignes: 1 })),
    champTexte(m, 'comptesRendus', 'Comptes-rendus joints', { lignes: 1 }),
    el('h3', {}, '5. Traitements et prises en charge'),
    champListe(m, 'traitements', 'Classes thérapeutiques ou médicaments'),
    champListe(m, 'effetsSecondaires', 'Effets secondaires du traitement'),
    champListe(m, 'contraintes', 'Autres contraintes'),
    champListe(m, 'regime', 'Régime alimentaire'),
    casesPriseEnCharge(m),
    champListe(m, 'precisionsSoins', 'Précisions sur les soins'),
    intervenantsMDPH(m),
    champTexte(m, 'projetTherapeutique', 'Projet thérapeutique', { lignes: 2 }),
    el('h3', {}, '6. Retentissement fonctionnel'),
    grilleRetentissement(m),
    champTexte(m, 'precisionsMobilite', 'Précisions mobilité, manipulation', { lignes: 2 }),
    champTexte(m, 'precisionsCognition', 'Précisions cognition', { lignes: 2 }),
    champTexte(m, 'conduiteEmotionnelle', 'Conduite émotionnelle et comportementale', { lignes: 2 }),
    champTexte(m, 'precisionsEntretien', 'Précisions entretien personnel', { lignes: 2 }),
    champTexte(m, 'precisionsVieQuotidienne', 'Précisions vie quotidienne', { lignes: 2 }),
    el('h3', {}, 'Vie sociale, familiale et scolarité'),
    el('div', { class: 'deux-colonnes' },
      champChoix(m, 'situationFamiliale', 'Situation familiale', SITUATIONS_FAMILIALES, 'Non renseignée'),
      el('label', { class: 'champ' }, el('span', {}, 'Présence d\'un aidant familial'), aidant)),
    champTexte(m, 'lienAidant', "Lien de l'aidant", { lignes: 1 }),
    champTexte(m, 'interventionAidant', "Type d'intervention de l'aidant", { lignes: 2 }),
    champTexte(m, 'precisionsVieSociale', 'Précisions vie sociale et familiale', { lignes: 2 }),
    champListe(m, 'scolarite', 'Retentissement sur la scolarité'),
    el('h3', {}, '7. Remarques'),
    champTexte(m, 'remarques', 'Remarques ou observations complémentaires', { lignes: 3 }),
  ];
}

// ---------- Médecin ----------

const AUTRE = 'autre';
const etatUI = { modification: false };
const DEFAUTS_MEDECIN = { specialite: 'Dermatologie pédiatrique', etablissement: ETABLISSEMENTS[0].id, medecinTraitant: 'non' };

function lireMedecin() {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(CLE_MEDECIN)) || {}; } catch { /* stockage indisponible */ }
  return { ...DEFAUTS_MEDECIN, ...m };
}

function enregistrerMedecin(cle, valeur) {
  const actuel = lireMedecin();
  actuel[cle] = valeur;
  try { localStorage.setItem(CLE_MEDECIN, JSON.stringify(actuel)); } catch { /* stockage indisponible */ }
}

function remplirMenus() {
  const spe = $('#m-specialite');
  spe.replaceChildren(...SPECIALITES.map(x => el('option', { value: x }, x)), el('option', { value: AUTRE }, 'Autre...'));
  const eta = $('#m-etablissement');
  eta.replaceChildren(...ETABLISSEMENTS.map(e => el('option', { value: e.id }, e.nom)), el('option', { value: AUTRE }, 'Autre (saisie libre)...'));
}

function majAffichageMedecin() {
  const m = lireMedecin();
  $('#bloc-specialite-libre').hidden = m.specialite !== AUTRE;
  $('#bloc-etablissement-libre').hidden = m.etablissement !== AUTRE;
  const e = ETABLISSEMENTS.find(x => x.id === m.etablissement);
  $('#resume-etablissement').textContent = e ? `${e.adresse} - Tél. ${e.telephone}` : '';
  $('#etat-medecin').textContent = m.nom ? `(Dr ${nomComplet(m)})` : '(à renseigner une fois)';
  const choisi = !!(String(m.nom || '').trim() && String(m.rpps || '').trim());
  if (!etatUI.modification) {
    $('#medecin-choisi').hidden = !choisi;
    $('#zone-recherche').hidden = choisi;
  }
  $('#medecin-choisi-nom').textContent = `Dr ${nomComplet(m)}`;
  $('#medecin-choisi-rpps').textContent = ` RPPS ${m.rpps || ''}`;
}

function initialiserMedecin() {
  remplirMenus();
  const m = lireMedecin();
  document.querySelectorAll('[data-medecin]').forEach(c => {
    const cle = c.dataset.medecin;
    c.value = m[cle] ?? '';
    if (c.tagName === 'SELECT' && c.selectedIndex < 0) c.selectedIndex = 0;
    const evt = c.tagName === 'SELECT' ? 'change' : 'input';
    c.addEventListener(evt, () => { enregistrerMedecin(cle, c.value); majAffichageMedecin(); });
  });
  majAffichageMedecin();
  initialiserRechercheMedecin();
  if (!m.nom || !m.rpps) $('#bloc-medecin').open = true;
}

function nomComplet(m) {
  return [m.prenom, m.nom].map(x => String(x || '').trim()).filter(Boolean).join(' ');
}

// Saisie semi-automatique : propositions de médecins au fil de la frappe.
function initialiserRechercheMedecin() {
  const champ = $('#recherche-medecin');
  const liste = $('#propositions-medecin');
  const etatRecherche = $('#etat-recherche');
  const texteAide = etatRecherche.textContent;
  let minuterie = null;
  let controleur = null;
  let propositions = [];
  let actif = -1;

  const fermer = () => { liste.hidden = true; champ.setAttribute('aria-expanded', 'false'); actif = -1; };

  function surligner(i) {
    actif = i;
    [...liste.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    if (i >= 0) liste.children[i]?.scrollIntoView({ block: 'nearest' });
  }

  function choisir(r) {
    const valeurs = { nom: casseNom(r.nom).toUpperCase(), prenom: casseNom(r.prenom), rpps: r.rpps };
    for (const [cle, v] of Object.entries(valeurs)) {
      enregistrerMedecin(cle, v);
      const c = document.querySelector(`[data-medecin="${cle}"]`);
      if (c) c.value = v;
    }
    champ.value = '';
    fermer();
    etatUI.modification = false;
    etatRecherche.textContent = `Dr ${valeurs.prenom} ${valeurs.nom} sélectionné, RPPS ${r.rpps} enregistré.`;
    majAffichageMedecin();
  }

  function afficher(res) {
    propositions = res.slice(0, 12);
    liste.replaceChildren(...propositions.map((r, i) => el('li', {
      role: 'option', id: `proposition-${i}`, 'aria-selected': 'false',
      onmousedown: e => { e.preventDefault(); choisir(r); },
    },
    el('strong', {}, `${r.nom} ${casseNom(r.prenom)}`),
    el('span', { class: 'rpps' }, ` RPPS ${r.rpps}`),
    el('br'),
    el('span', { class: 'aide' }, [r.specialite, r.lieux[0]].filter(Boolean).join(' - ') || 'Médecin'))));
    liste.hidden = !propositions.length;
    champ.setAttribute('aria-expanded', String(!!propositions.length));
    actif = -1;
  }

  async function rechercher() {
    const saisie = champ.value;
    controleur?.abort();
    if (saisie.trim().length < 2) { fermer(); etatRecherche.textContent = texteAide; return; }
    controleur = new AbortController();
    etatRecherche.textContent = 'Recherche...';
    liste.replaceChildren(el('li', { class: 'info' }, 'Recherche en cours...'));
    liste.hidden = false;
    try {
      const res = await suggerer(saisie, { signal: controleur.signal });
      afficher(res);
      if (!res.length) {
        liste.replaceChildren(el('li', { class: 'info' }, 'Aucun médecin trouvé avec ce début de nom.'));
        liste.hidden = false;
      }
      etatRecherche.textContent = res.length
        ? `${res.length > 12 ? 'Plus de 12' : res.length} proposition(s). Ajouter le début du prénom pour affiner.`
        : 'Aucun médecin trouvé. Vérifier l\'orthographe du nom d\'exercice.';
    } catch (e) {
      if (e.name === 'AbortError') return;
      liste.replaceChildren(el('li', { class: 'info' }, 'Annuaire injoignable pour le moment.'));
      liste.hidden = false;
      etatRecherche.textContent = `Recherche impossible (${e.message}). Les champs peuvent être remplis à la main.`;
    }
  }

  champ.addEventListener('input', () => { clearTimeout(minuterie); minuterie = setTimeout(rechercher, 300); });
  champ.addEventListener('keydown', e => {
    if (liste.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); surligner(Math.min(actif + 1, propositions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); surligner(Math.max(actif - 1, 0)); }
    else if (e.key === 'Enter' && actif >= 0) { e.preventDefault(); choisir(propositions[actif]); }
    else if (e.key === 'Escape') fermer();
  });
  champ.addEventListener('blur', () => setTimeout(fermer, 150));
  $('#changer-medecin').addEventListener('click', () => {
    etatUI.modification = true;
    $('#medecin-choisi').hidden = true;
    $('#zone-recherche').hidden = false;
    champ.focus();
  });
}

/** Coordonnées complètes, établissement et spécialité résolus. */
export function medecinPourPDF(m = lireMedecin()) {
  const e = ETABLISSEMENTS.find(x => x.id === m.etablissement);
  return {
    nom: nomComplet(m),
    rpps: m.rpps || '',
    adeli: ADELI_DEFAUT,
    email: m.email || '',
    specialite: m.specialite === AUTRE ? (m.specialiteLibre || '') : (m.specialite || ''),
    etablissement: e ? e.nom : (m.etablissementLibre || ''),
    adresse: e ? e.adresse : (m.adresse || ''),
    ville: e ? e.ville : (m.ville || ''),
    telephone: e ? e.telephone : (m.telephone || ''),
    medecinTraitant: m.medecinTraitant === 'oui' ? true : m.medecinTraitant === 'non' ? false : null,
  };
}

// ---------- Signature ----------

function lireSignature() {
  try { return localStorage.getItem(CLE_SIGNATURE) || ''; } catch { return ''; }
}

function majSignature() {
  const sig = lireSignature();
  const img = $('#signature-image');
  img.hidden = !sig;
  if (sig) img.src = sig; else img.removeAttribute('src');
  $('#signature-vide').hidden = !!sig;
  $('#signature-supprimer').hidden = !sig;
  $('#signature-apposer').disabled = !sig;
  $('#signature-bouton').textContent = sig ? 'Remplacer la signature' : 'Importer une signature numérisée';
}

function initialiserSignature() {
  const message = $('#signature-message');
  $('#signature-fichier').addEventListener('change', async e => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    message.textContent = 'Préparation de la signature...';
    try {
      const dataURL = await preparerSignature(f);
      try { localStorage.setItem(CLE_SIGNATURE, dataURL); } catch { throw new Error('Image trop volumineuse pour être mémorisée.'); }
      $('#signature-apposer').checked = true;
      message.textContent = 'Signature enregistrée. Elle sera apposée sur les documents.';
    } catch (err) {
      message.textContent = `Erreur : ${err.message}`;
    }
    majSignature();
  });
  $('#signature-supprimer').addEventListener('click', () => {
    try { localStorage.removeItem(CLE_SIGNATURE); } catch { /* rien */ }
    message.textContent = 'Signature supprimée de cet appareil.';
    majSignature();
  });
  majSignature();
}

function signaturePour(zone) {
  const sig = lireSignature();
  if (!sig || !$('#signature-apposer').checked) return undefined;
  return { png: octetsDepuisDataURL(sig), zone };
}

// ---------- Génération ----------

const cachePDF = {};
async function formulaire(nom) {
  if (!cachePDF[nom]) {
    const r = await fetch(`formulaires/${nom}?v=202612232046`);
    if (!r.ok) throw new Error(`Formulaire introuvable : ${nom}`);
    cachePDF[nom] = await r.arrayBuffer();
  }
  return cachePDF[nom].slice(0);
}

function dateChoisie() {
  const v = $('#date').value;
  if (!v) return new Date();
  const [a, mo, j] = v.split('-').map(Number);
  return new Date(a, mo - 1, j);
}

function patient() {
  const v = id => $(id).value.trim();
  return { nom: [v('#p-nom'), v('#p-prenom')].filter(Boolean).join(' '), nomSeul: v('#p-nom'), prenom: v('#p-prenom'), naissance: v('#p-naissance'), poids: v('#p-poids'), taille: v('#p-taille'), urgences: v('#p-urgences') };
}

function telecharger(octets, nomFichier) {
  const blob = new Blob([octets], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: nomFichier });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function generer(type) {
  const bouton = $(`#telecharger-${type}`);
  const message = $('#message');
  bouton.disabled = true;
  message.textContent = 'Génération en cours...';
  try {
    const d = dateChoisie();
    const medecin = medecinPourPDF();
    const pt = patient();
    const c = etat.choix;
    let valeurs, fichier;
    const fiche = FICHES_PAI[c.pai.fiche] || FICHES_PAI.standard;
    if (type === 'pai') {
      valeurs = construireFichePAI(fiche, {
        ...c.pai, date: dateFR(d), periode: periodePAI(d), medecin,
        urgences: pt.urgences, patient: { nom: pt.nom, naissance: pt.naissance },
      });
      valeurs.signature = signaturePour(fiche.signature);
      fichier = fiche.fichier;
    } else if (type === 'annexe') {
      valeurs = construireAnnexe(fiche.annexe, { ...c.annexe, date: dateFR(d), medecin, patient: { nom: pt.nom, naissance: pt.naissance } });
      fichier = fiche.annexe.fichier;
    } else {
      valeurs = construireMDPH({
        ...c.mdph, date: dateFR(d), medecin,
        patient: { nom: pt.nomSeul, prenom: pt.prenom, naissance: pt.naissance, poids: pt.poids, taille: pt.taille },
      });
      valeurs.signature = signaturePour(SIGNATURE_MDPH);
      fichier = 'cerfa-15695-01-certificat-medical-mdph.pdf';
    }
    const reduits = [];
    const octets = await remplirFormulaire(window.PDFLib, await formulaire(fichier), valeurs, reduits);
    const nom = `${{ pai: 'PAI', annexe: 'PAI-annexe', mdph: 'MDPH' }[type]}_${etat.pathologie.id}_${dateISO(d)}.pdf`;
    telecharger(octets, nom);
    message.textContent = `${nom} généré. Vérifier le document et compléter les champs manquants${valeurs.signature || type === 'annexe' ? '' : ', puis signer'}.`;
    if (reduits.length) {
      message.textContent += ` Attention : ${reduits.length} texte${reduits.length > 1 ? 's' : ''} trop long${reduits.length > 1 ? 's' : ''} pour sa case, écrit${reduits.length > 1 ? 's' : ''} plus petit : raccourcir le libellé pour garder une taille uniforme.`;
    }
  } catch (e) {
    console.error(e);
    message.textContent = `Erreur : ${e.message}`;
  } finally {
    bouton.disabled = false;
  }
}

// ---------- Initialisation ----------

function chargerPathologie(id) {
  const p = PATHOLOGIES.find(x => x.id === id) || PATHOLOGIES[0];
  etat.pathologie = p;
  etat.choix = choixInitiaux(p, dateChoisie());
  $('#avertissement').hidden = !p.aValider;
  $('#panneau-pai').replaceChildren(...panneauPAI(etat.choix));
  $('#panneau-mdph').replaceChildren(...panneauMDPH(etat.choix));
  $('#telecharger-annexe').hidden = !etat.choix.annexe;
}

function initialiserOnglets() {
  const onglets = [['#onglet-pai', '#panneau-pai'], ['#onglet-mdph', '#panneau-mdph']];
  for (const [o, p] of onglets) {
    $(o).addEventListener('click', () => {
      for (const [o2, p2] of onglets) {
        $(o2).setAttribute('aria-selected', String(o2 === o));
        $(p2).hidden = p2 !== p;
      }
    });
  }
}

function init() {
  if (!window.PDFLib) {
    $('#message').textContent = 'Erreur : bibliothèque PDF non chargée.';
    return;
  }
  const s = $('#pathologie');
  PATHOLOGIES.forEach(p => s.append(el('option', { value: p.id }, p.nom)));
  s.addEventListener('change', () => {
    if (confirm('Changer de pathologie remplace les choix en cours. Continuer ?')) chargerPathologie(s.value);
    else s.value = etat.pathologie.id;
  });
  $('#date').value = dateISO(new Date());
  initialiserOnglets();
  initialiserMedecin();
  initialiserSignature();
  chargerPathologie(PATHOLOGIES[0].id);
  $('#telecharger-pai').addEventListener('click', () => generer('pai'));
  $('#telecharger-mdph').addEventListener('click', () => generer('mdph'));
  $('#telecharger-annexe').addEventListener('click', () => generer('annexe'));
  // Dans un bloc intégré (Notion), proposer l'ouverture dans un onglet.
  if (window.self !== window.top) $('#nouvel-onglet').hidden = false;
}

init();
