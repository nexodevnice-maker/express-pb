import { suppliers } from "@/data/services";
import type { Article } from "./types";

export const homologation: Article = {
  slug: "homologation-equipements-pare-brise",
  title: "Lire son pare-brise : homologation, marquages et équipements",
  seoTitle: "Homologation du pare-brise : lire les marquages",
  category: "Vitrages",
  description:
    "Le E2 gravé dans le coin, le logo d'oreille, le capteur de pluie, l'affichage tête haute : ce que disent les marquages d'un pare-brise.",
  lead:
    "Dans un coin du pare-brise, une série de lettres et de chiffres est gravée dans le verre. Elle dit d'où vient le vitrage et qu'il a été homologué. Et autour du rétroviseur, d'autres indices disent quels équipements il porte : tout ce qu'un pare-brise de remplacement doit retrouver.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Le marquage d'homologation" },
    {
      type: "p",
      text: "Les pare-brise vendus en Europe sont homologués selon l'accord de 1958 de la Commission économique des Nations unies pour l'Europe. Leur marquage comporte un « E » suivi d'un numéro de pays : **E2 pour la France**, E1 pour l'Allemagne, et ainsi de suite. D'autres inscriptions donnent le numéro d'homologation du fabricant et la date de production.",
    },
    {
      type: "p",
      text: "Deux règlements de l'ONU encadrent le pare-brise : le **règlement n° 43**, sur les vitrages de sécurité, qui prévoit notamment des essais au choc avec des billes de 227 g et de 2 260 g lâchées d'une hauteur donnée, et le **règlement n° 125**, sur le champ de vision du conducteur.",
    },
    { type: "h2", text: "Les équipements qu'un pare-brise peut porter" },
    {
      type: "ul",
      items: [
        "**Teinté ou athermique** : un verre réfléchissant qui limite la chaleur du soleil dans l'habitacle.",
        "**Capteur de pluie** : il déclenche les essuie-glaces tout seul.",
        "**Chauffant** : pour chasser la buée ou le givre.",
        "**Acoustique** : il réduit les bruits extérieurs ; il est signalé par un logo en forme d'oreille.",
        "**Caméra d'aide à la conduite** : fixée derrière le rétroviseur, elle impose un recalibrage après remplacement (voir [le recalibrage ADAS](/conseils/recalibrage-camera-adas-pare-brise)).",
        "**Affichage tête haute** : un projecteur placé derrière le tableau de bord affiche les informations, que le conducteur voit comme à environ deux mètres devant lui. L'équipement reste surtout présent sur les véhicules haut de gamme.",
      ],
    },
    { type: "h2", text: "Pourquoi c'est important au remplacement" },
    {
      type: "p",
      text: "Un pare-brise de remplacement doit porter les mêmes équipements que l'original : sans le bon support, le capteur de pluie ou la caméra ne peuvent pas être remontés, et ce sont des fonctions perdues. Avant de commander, on identifie donc le vitrage exact de votre véhicule.",
    },
    {
      type: "callout",
      title: "Ce qui nous aide à préparer le bon pare-brise",
      text: "La marque, le modèle et l'année du véhicule, et si possible une photo de la zone du rétroviseur, côté pare-brise. Envoyez-les sur WhatsApp ou par le [formulaire de demande](/rendez-vous).",
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: `Nous travaillons avec les fournisseurs professionnels ${suppliers}. Les vitrages sont adaptés à votre véhicule et conformes aux exigences d'homologation applicables. Le déroulé : [remplacement de pare-brise à domicile](/prestations/remplacement-pare-brise).`,
    },
  ],
  faq: [
    {
      q: "Que veut dire « E2 » sur mon pare-brise ?",
      a: "C'est le marquage d'homologation européen : le « E » est suivi d'un numéro de pays, et E2 désigne la France.",
    },
    {
      q: "Comment savoir si mon pare-brise est acoustique ?",
      a: "Un pare-brise acoustique est signalé par un logo en forme d'oreille, en général près du marquage d'homologation, dans un coin du verre.",
    },
  ],
  sources: [
    { label: "Wikipédia — Pare-brise (homologation, marquages, équipements)", url: "https://fr.wikipedia.org/wiki/Pare-brise" },
    { label: "Wikipédia — Affichage tête haute", url: "https://fr.wikipedia.org/wiki/Affichage_t%C3%AAte_haute" },
  ],
};
