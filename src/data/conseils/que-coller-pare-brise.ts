import { areasIn } from "@/config/business";
import type { Article } from "./types";

export const queCollerPareBrise: Article = {
  slug: "que-coller-sur-son-pare-brise",
  title: "Que peut-on coller sur son pare-brise ? Crit'Air, télépéage, GPS, caméra",
  seoTitle: "Que coller sur son pare-brise : Crit'Air, badge",
  category: "Sécurité",
  description:
    "Vignette Crit'Air, ancienne vignette d'assurance, badge de télépéage, GPS, caméra embarquée : ce qui va sur le pare-brise, où le placer, ce que dit la loi.",
  lead:
    "Le pare-brise n'est pas un panneau d'affichage : le Code de la route protège le champ de vision du conducteur. Certaines choses doivent pourtant y figurer, d'autres n'y ont plus leur place depuis 2024. Le point, élément par élément.",
  publishedAt: "2026-11-06",
  updatedAt: "2026-11-06",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "La règle : ne pas réduire le champ de vision" },
    {
      type: "p",
      text: "Le Code de la route est clair : le champ de vision du conducteur « ne doit pas être réduit […] par l'apposition d'objets non transparents sur les vitres » (article R412-6). C'est une contravention de deuxième classe. Ce qui se colle ou se fixe sur le pare-brise doit donc rester hors de la vue utile : en bas, ou contre le rétroviseur.",
    },
    { type: "h2", text: "La vignette Crit'Air : à l'intérieur, en bas à droite" },
    {
      type: "p",
      text: "Sur une voiture, la vignette Crit'Air se colle **à l'intérieur du pare-brise, en bas à droite**, et doit rester visible de l'extérieur. La zone doit être propre et sèche : une fois posée, la vignette ne se repositionne pas, elle se déchire.",
    },
    {
      type: "p",
      text: "Elle est obligatoire pour circuler dans une zone à faibles émissions (ZFE). Ces zones restent en vigueur : leur suppression, votée au printemps 2026, a été censurée par le Conseil constitutionnel le 21 mai 2026 (décision n° 2026-903 DC). Chaque collectivité fixe les règles de sa zone. Sans vignette dans une ZFE, l'amende forfaitaire est de 68 € pour une voiture.",
    },
    {
      type: "callout",
      title: "Pare-brise remplacé : commandez une nouvelle vignette",
      text: "La vignette Crit'Air ne passe pas d'un pare-brise à l'autre. Après un remplacement, commandez-en une nouvelle sur le seul site officiel, certificat-air.gouv.fr, avec votre certificat d'immatriculation. Méfiez-vous des sites qui la revendent plus cher.",
    },
    { type: "h2", text: "La vignette verte d'assurance : plus obligatoire depuis 2024" },
    {
      type: "p",
      text: "Depuis le **1er avril 2024**, un véhicule immatriculé n'a plus à porter la vignette d'assurance sur son pare-brise, et la carte verte n'est plus exigée (décret n° 2023-1152 du 8 décembre 2023). Les forces de l'ordre vérifient l'assurance dans le Fichier des véhicules assurés. Votre assureur vous remet un « Mémo véhicule assuré », à garder avec la carte grise : il sert quand le contrat est trop récent pour figurer déjà dans le fichier.",
    },
    {
      type: "p",
      text: "L'ancienne vignette peut donc être retirée. L'assurance, elle, reste obligatoire.",
    },
    { type: "h2", text: "Le badge de télépéage : à côté du rétroviseur" },
    {
      type: "p",
      text: "Le badge se fixe en haut du pare-brise, à côté du rétroviseur intérieur, à l'endroit indiqué par votre société d'autoroute. Attention aux pare-brise **athermiques**, qui filtrent la chaleur : leur traitement peut bloquer le signal. Ils gardent une zone prévue pour le badge, souvent repérée par des pointillés près du rétroviseur : c'est là qu'il faut le coller.",
    },
    {
      type: "p",
      text: "Au remplacement, le nouveau pare-brise doit être du même type que celui d'origine, avec cette zone : c'est pourquoi on identifie le vitrage exact du véhicule avant de commander (voir [lire son pare-brise](/conseils/homologation-equipements-pare-brise)).",
    },
    { type: "h2", text: "GPS et téléphone : sur un support, jamais en main" },
    {
      type: "p",
      text: "Un écran allumé dans le champ de vision du conducteur est interdit, **sauf s'il aide à la conduite ou à la navigation** (article R412-6-2). L'infraction relève de la cinquième classe : jusqu'à 1 500 € d'amende, un retrait de 3 points, et l'appareil est saisi. Un GPS, ou un téléphone utilisé comme GPS sur un support, reste donc permis. Tenir son téléphone en main en conduisant coûte, lui, 135 € et 3 points.",
    },
    {
      type: "p",
      text: "Fixez le support bas sur le pare-brise ou sur le tableau de bord, là où il ne cache pas la route.",
    },
    { type: "h2", text: "La caméra embarquée" },
    {
      type: "p",
      text: "Installer une caméra embarquée est légal, à la même condition : elle ne doit pas réduire le champ de vision. Le plus sûr est de la placer derrière le rétroviseur intérieur, sans masquer la caméra d'aide à la conduite ni le capteur de pluie quand le véhicule en a. Si elle a un écran, mieux vaut qu'il s'éteigne en roulant : un écran allumé qui ne sert ni à conduire ni à naviguer est interdit dans le champ de vision.",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: `Pare-brise remplacé ? Le nouveau est du même type que l'original, avec les mêmes équipements. Pensez ensuite à votre vignette Crit'Air. Express PB intervient à domicile ou sur votre lieu de travail, ${areasIn}. [Demander une intervention](/rendez-vous)`,
    },
  ],
  faq: [
    {
      q: "Faut-il encore coller la vignette verte d'assurance sur le pare-brise ?",
      a: "Non. Depuis le 1er avril 2024, la vignette et la carte verte ne sont plus obligatoires pour un véhicule immatriculé : l'assurance est vérifiée dans le Fichier des véhicules assurés. L'assurance elle-même reste obligatoire.",
    },
    {
      q: "Où coller la vignette Crit'Air ?",
      a: "À l'intérieur du pare-brise, en bas à droite, sur une surface propre et sèche, de façon à être lisible de l'extérieur.",
    },
    {
      q: "Que faire de sa vignette Crit'Air après un changement de pare-brise ?",
      a: "Elle ne se transfère pas d'un pare-brise à l'autre : commandez-en une nouvelle sur certificat-air.gouv.fr, le seul site officiel.",
    },
  ],
  sources: [
    { label: "Service-public.fr — Vignette ou pastille Crit'Air (certificat qualité de l'air)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F33371" },
    { label: "Service-public.fr (Entreprendre) — Vignette Crit'Air d'un véhicule : comment la coller", url: "https://entreprendre.service-public.gouv.fr/vosdroits/F33793" },
    { label: "Ministère de la Transition écologique — Arnaques aux vignettes Crit'Air", url: "https://www.ecologie.gouv.fr/presse/arnaques-vignettes-critair-ministere-transition-ecologique-cohesion-territoires-appelle" },
    { label: "Conseil constitutionnel — Décision n° 2026-903 DC du 21 mai 2026", url: "https://www.conseil-constitutionnel.fr/decision/2026/2026903DC.htm" },
    { label: "Service-public.fr — Fin de la carte verte d'assurance au 1er avril 2024", url: "https://www.service-public.gouv.fr/particuliers/actualites/A17230" },
    { label: "Ministère de l'Économie — Assurance automobile : suppression de la carte verte", url: "https://www.economie.gouv.fr/actualites/assurance-automobile-suppression-carte-verte-avril-2024" },
    { label: "Légifrance — Code de la route, article R412-6", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019277061" },
    { label: "Légifrance — Code de la route, article R412-6-2", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000025111520" },
    { label: "Sécurité routière — Réglementation du téléphone au volant", url: "https://www.securite-routiere.gouv.fr/reglementation-liee-aux-risques/reglementation-du-telephone-au-volant" },
    { label: "Sanef — Où positionner votre badge de télépéage", url: "https://www.autoroutes.sanef.com/fr/assistance/positionner-mon-badge-liber-t" },
    { label: "Bip&Go — Installation du badge", url: "https://www.bipandgo.com/aide/mon-badge-bip-go/installation-du-badge" },
    { label: "Sud Radio — Dashcam : ce que dit la loi en France", url: "https://www.sudradio.fr/on-parle-auto/dashcam-loi-france-choisir" },
  ],
};
