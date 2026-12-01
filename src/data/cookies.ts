/**
 * Ce que le site dépose réellement (ADR-103), relevé dans le code le 2026-11-05.
 * Si un cookie ou une mémoire est ajouté, il s'ajoute ici : le panneau des
 * cookies (`CookieCorner`) lit cette liste, il n'invente rien.
 */
export type Trace = { name: string; purpose: string; duration: string };

/** Indispensables au fonctionnement : exemptés de consentement (CNIL). */
export const necessaryCookies: Trace[] = [
  { name: "rs_suivi", purpose: "Vous garde connecté à Mon suivi, votre espace client.", duration: "7 jours" },
];

/** Mémoires du navigateur : ni cookies, ni données personnelles envoyées. */
export const browserMemories: Trace[] = [
  { name: "rs-intro-vue", purpose: "Ne rejoue pas l'animation d'ouverture à chaque page.", duration: "le temps de la visite" },
  { name: "rs-ville", purpose: "Retient la ville tapée, pour pré-remplir la demande.", duration: "le temps de la visite" },
  { name: "rs-version-rechargee", purpose: "Met une page restée ouverte à jour une seule fois.", duration: "le temps de la visite" },
  { name: "rs-install-plus-tard", purpose: "Retient « plus tard » sur l'invitation à installer l'appli.", duration: "jusqu'à effacement" },
  { name: "rs-audience", purpose: "Retient votre choix sur la mesure d'audience.", duration: "jusqu'à effacement" },
];

/** La clé du choix sur la mesure d'audience : « off » quand elle est coupée. */
export const AUDIENCE_KEY = "rs-audience";
