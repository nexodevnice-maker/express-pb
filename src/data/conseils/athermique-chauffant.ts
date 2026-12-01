import { suppliers } from "@/data/services";
import type { Article } from "./types";

/**
 * Pare-brise athermique, chauffant, acoustique (ADR-120) : « pare brise
 * athermique » 1 000 recherches par mois, « pare brise chauffant » 390,
 * « pare brise acoustique » 170 (Google Ads, 2026-11-09). Complète l'article
 * sur les marquages d'homologation.
 */
export const athermiqueChauffant: Article = {
  slug: "pare-brise-athermique-chauffant-acoustique",
  title: "Pare-brise athermique, chauffant, acoustique : les reconnaître avant un remplacement",
  seoTitle: "Pare-brise athermique, chauffant ou acoustique ?",
  category: "Vitrages",
  description:
    "Reflets violets, fils chauffants, logo en forme d'oreille : reconnaître un pare-brise athermique, chauffant ou acoustique, et pourquoi ça compte.",
  lead:
    "Deux pare-brise du même modèle de voiture peuvent n'avoir ni le même prix, ni les mêmes fonctions. Athermique, chauffant, acoustique : trois mots que l'on découvre souvent le jour où il faut remplacer le sien. Voici comment les reconnaître, et pourquoi le nouveau doit reprendre les équipements de l'ancien.",
  summary: [
    "Athermique : une couche métallique limite la chaleur du soleil ; on le reconnaît à ses reflets colorés et à un pictogramme de thermomètre.",
    "Chauffant : de fins conducteurs électriques dans le verre font fondre le givre et la buée.",
    "Acoustique : le film placé entre les feuilles de verre absorbe le bruit ; logo en forme d'oreille.",
    "Sur un pare-brise athermique, le badge de télépéage se place dans la zone non traitée, près du rétroviseur.",
    "Au remplacement, le vitrage doit reprendre les mêmes équipements : c'est ce qui explique les écarts de prix.",
  ],
  publishedAt: "2026-11-09",
  updatedAt: "2026-11-09",
  readingMinutes: 6,
  body: [
    { type: "h2", text: "Le pare-brise athermique : il limite la chaleur" },
    {
      type: "p",
      text: "Comme tout pare-brise, il est en verre feuilleté. Sa particularité : une couche métallique très fine, insérée entre les feuilles, qui limite le passage des rayons infrarouges et ultraviolets. L'habitacle chauffe moins après un stationnement au soleil, et la climatisation a moins à faire. Longtemps réservé aux berlines haut de gamme, il équipe aujourd'hui des modèles plus courants.",
    },
    { type: "h3", text: "Comment le reconnaître" },
    {
      type: "ul",
      items: [
        "des **reflets colorés**, bleus, violets ou jaunes, quand on regarde le verre sous certains angles ;",
        "un **pictogramme de thermomètre** près du marquage du vitrage ;",
        "une **zone en pointillés** autour du rétroviseur intérieur : c'est la partie non traitée.",
      ],
    },
    {
      type: "p",
      text: "Cette zone non traitée a une raison d'être : la couche métallique gêne le passage des ondes. C'est là que se placent le badge de télépéage et, s'il y en a un, le récepteur GPS. [Où coller quoi sur son pare-brise](/conseils/que-coller-sur-son-pare-brise).",
    },
    { type: "h2", text: "Le pare-brise chauffant : il dégivre tout seul" },
    {
      type: "p",
      text: "De fins conducteurs électriques sont intégrés entre les couches du verre feuilleté. Activés depuis un bouton du tableau de bord, ils diffusent de la chaleur sur le vitrage et font fondre le givre, la neige et la buée, sans avoir à gratter.",
    },
    {
      type: "p",
      text: "Avantage moins connu : les balais d'essuie-glace ne frottent plus sur un verre gelé, ce qui les préserve. [Buée et givre : les bons gestes](/conseils/buee-givre-pare-brise).",
    },
    { type: "h2", text: "Le pare-brise acoustique : il réduit le bruit" },
    {
      type: "p",
      text: "Ici, c'est le film plastique placé entre les deux feuilles de verre qui change : sa composition aide à absorber les vibrations et les résonances. Carglass annonce une réduction d'environ 10 décibels. On le reconnaît à un logo en forme d'oreille, sous les mentions techniques du vitrage.",
    },
    { type: "h2", text: "En résumé" },
    {
      type: "table",
      head: ["Type", "Ce qu'il fait", "Comment le reconnaître"],
      rows: [
        ["Athermique", "Limite la chaleur du soleil dans l'habitacle", "Reflets colorés, pictogramme de thermomètre, zone en pointillés près du rétroviseur"],
        ["Chauffant", "Dégivre et désembue le pare-brise", "Fins conducteurs dans le verre, bouton dédié au tableau de bord"],
        ["Acoustique", "Réduit le bruit dans l'habitacle", "Logo en forme d'oreille près du marquage"],
      ],
    },
    {
      type: "p",
      text: "Un même pare-brise peut cumuler ces fonctions, et en porter d'autres : capteur de pluie et de luminosité, caméra des aides à la conduite, zone d'affichage tête haute. Tout se lit dans le coin du verre et autour du rétroviseur : [lire les marquages de son pare-brise](/conseils/homologation-equipements-pare-brise).",
    },
    { type: "h2", text: "Pourquoi c'est important au remplacement" },
    {
      type: "p",
      text: "Un pare-brise de remplacement doit reprendre les équipements de celui qu'il remplace. Sans la couche athermique, l'habitacle chauffera davantage ; sans les conducteurs, la commande de dégivrage ne commandera plus rien ; et la caméra d'aide à la conduite a besoin de son support pour être [recalibrée après la pose](/conseils/recalibrage-camera-adas-pare-brise).",
    },
    {
      type: "p",
      text: "C'est aussi ce qui explique les écarts de prix d'un vitrage à l'autre : Groupama situe un pare-brise chauffant entre 300 et 600 € en moyenne, contre 250 à 500 € pour un vitrage courant. [Les prix publiés d'un pare-brise](/conseils/prix-pare-brise-remplacement-reparation).",
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: `Le pare-brise est choisi pour votre véhicule, avec ses équipements, chez les fournisseurs professionnels ${suppliers}. Indiquez votre plaque d'immatriculation à la demande et, si possible, joignez une photo du marquage et de la zone du rétroviseur : on identifie le bon vitrage avant de venir. [Le remplacement de pare-brise à domicile](/prestations/remplacement-pare-brise).`,
    },
  ],
  faq: [
    {
      q: "Comment savoir si mon pare-brise est athermique ?",
      a: "Regardez-le de biais : des reflets bleus, violets ou jaunes apparaissent. Cherchez aussi un pictogramme de thermomètre près du marquage, et une zone en pointillés autour du rétroviseur intérieur.",
    },
    {
      q: "Le badge de télépéage fonctionne-t-il derrière un pare-brise athermique ?",
      a: "Oui, à condition de le placer dans la zone non traitée du verre, en général dans les pointillés près du rétroviseur intérieur.",
    },
    {
      q: "Mon nouveau pare-brise aura-t-il les mêmes fonctions que l'ancien ?",
      a: "C'est le principe : chez Express PB, le pare-brise est choisi pour votre véhicule, avec ses équipements (capteur de pluie, caméra, chauffage, version athermique ou acoustique quand votre modèle en a).",
    },
  ],
  sources: [
    {
      label: "Carglass — C'est quoi un pare-brise athermique ?",
      url: "https://www.carglass.fr/faq/answers/6162/c-est-quoi-un-pare-brise-athermique",
    },
    {
      label: "Carglass — Comment fonctionne le pare-brise chauffant ?",
      url: "https://www.carglass.fr/faq/answers/6288/comment-fonctionne-le-pare-brise-chauffant",
    },
    {
      label: "Carglass — Qu'est-ce qu'un pare-brise acoustique ?",
      url: "https://www.carglass.fr/faq/answers/6166/qu-est-ce-qu-un-pare-brise-acoustique",
    },
    {
      label: "Groupama — Que faire en cas de pare-brise fissuré ? (mis à jour le 5 mai 2025)",
      url: "https://www.groupama.fr/assurance-auto/conseils/pare-brise-fissure/",
    },
  ],
};
