import { business } from "@/config/business";
import { commitments } from "@/data/commitments";
import type { Article } from "./types";

/**
 * « Pare-brise fissuré : que faire » (ADR-120) : 2 900 recherches par mois sur
 * « fissure pare brise », 390 sur « pare brise fissuré que faire », 210 sur
 * « pare brise fissuré amende » (Google Ads, 2026-11-09). L'article voisin
 * traite le contrôle technique ; celui-ci, la marche à suivre et la loi.
 *
 * Sanctions : le texte de Légifrance fait foi (R316-3 : 3e classe, sauf
 * conditions de transparence, R316-3-1 : 4e classe et trois points). Les sites
 * du secteur citent 68 € ou 135 € sans le dire ; l'article expose les deux.
 */
export const fissureQueFaire: Article = {
  slug: "pare-brise-fissure-que-faire",
  title: "Pare-brise fissuré : que faire, peut-on le réparer, que risque-t-on ?",
  seoTitle: "Pare-brise fissuré : que faire ?",
  category: "Impact et fissure",
  description:
    "Fissure sur le pare-brise : d'où elle vient, pourquoi elle ne se répare presque jamais, ce que disent le Code de la route et l'assurance, et quoi faire.",
  lead:
    "Une ligne est apparue sur le verre, parfois sans que l'on ait rien senti. Une fissure ne se rattrape pas comme un impact : elle avance, et finit presque toujours par imposer un remplacement. Voici quoi faire, dans l'ordre, et ce que disent les textes.",
  summary: [
    "Une fissure ne se répare presque jamais : dès qu'elle part de l'éclat, c'est le pare-brise qui se remplace.",
    "Elle s'étend avec les vibrations et les écarts de température : ménagez le verre en attendant.",
    "Le Code de la route (article R316-3) exige des vitres transparentes et résistantes ; l'infraction relève de la 3e classe (68 €) ou de la 4e classe (135 € et trois points) selon le défaut retenu.",
    "Au contrôle technique, une fissure qui déborde d'un cercle de 30 cm dans la zone des essuie-glaces vaut une contre-visite.",
    "Avec la garantie bris de glace, le remplacement est pris en charge, moins la franchise prévue au contrat.",
  ],
  publishedAt: "2026-11-09",
  updatedAt: "2026-11-09",
  readingMinutes: 7,
  body: [
    { type: "h2", text: "D'où vient une fissure ?" },
    {
      type: "p",
      text: "L'assureur Groupama distingue trois origines :",
    },
    {
      type: "ul",
      items: [
        "**Un impact suivi d'un choc** : un gravillon fragilise le verre, puis un nid-de-poule ou un ralentisseur pris un peu vite transforme l'éclat en fissure.",
        "**Un choc thermique** : un chauffage très fort sur un pare-brise gelé, ou une climatisation très froide sur un verre resté au soleil. C'est la cause classique d'une fissure apparue « sans impact ».",
        "**Un épisode météo violent**, comme un orage de grêle.",
      ],
    },
    {
      type: "p",
      text: "Il décrit aussi trois formes : la fissure d'impact, qui rayonne autour d'un point ; la fissure de torsion, en ligne courbe ou en zigzag ; la fissure de pression, droite ou courbée, souvent située sur les bords et provoquée par un choc thermique. Pour comprendre le mécanisme : [chaleur, froid, climatisation : pourquoi un impact devient une fissure](/conseils/pare-brise-chaleur-froid-choc-thermique).",
    },
    { type: "h2", text: "Une fissure se répare-t-elle ?" },
    {
      type: "p",
      text: "Presque jamais. La réparation à la résine comble un éclat, pas une ligne : dès qu'une fissure part de l'impact, les critères de réparation ne sont plus réunis. Les assureurs le disent de la même façon : le remplacement devient inévitable quand une longue fente traverse le pare-brise, quand les impacts se multiplient, ou quand le champ de vision est altéré.",
    },
    {
      type: "p",
      text: "Les kits vendus en magasin ne changent pas ce constat : ils sont faits pour de très petits impacts. [Ce que valent les kits de réparation](/conseils/kit-reparation-impact-pare-brise).",
    },
    { type: "h2", text: "Que faire tout de suite" },
    {
      type: "ol",
      items: [
        "**Photographiez la fissure**, avec un objet à côté pour l'échelle, et notez la date : votre assureur peut vous les demander.",
        "**Ménagez le verre** : pas de dégivrage ni de climatisation à fond vers le pare-brise, pas de lavage haute pression.",
        "**Roulez doucement** sur les ralentisseurs et les routes dégradées, et limitez les trajets.",
        "**Déclarez le bris de glace** : le délai habituel est de cinq jours ouvrés. [Délai et documents](/conseils/declarer-bris-de-glace-delai-documents).",
        "**Faites remplacer le pare-brise** : l'intervention se fait chez vous. [Le déroulé d'un remplacement à domicile](/conseils/remplacement-pare-brise-domicile-deroulement).",
      ],
    },
    { type: "h2", text: "Peut-on rouler avec un pare-brise fissuré ?" },
    {
      type: "p",
      text: "L'article R316-3 du Code de la route impose que toutes les vitres soient « en substance transparente » et « suffisamment résistantes aux incidents prévisibles d'une circulation normale ». Pour le pare-brise, il ajoute qu'il ne doit provoquer « aucune déformation notable des objets vus par transparence » et qu'en cas de bris, il doit « permettre au conducteur de continuer à voir distinctement la route ».",
    },
    {
      type: "p",
      text: "La sanction dépend du défaut retenu. L'article punit ses manquements de l'amende de **3e classe**, sauf ceux qui touchent aux conditions de transparence : ceux-là relèvent de l'article R316-3-1, avec une amende de **4e classe**, une réduction de trois points du permis et une immobilisation possible du véhicule. C'est cette seconde lecture que retient Groupama pour un pare-brise fissuré. En pratique, l'agent apprécie selon l'état du verre et la gêne pour le conducteur.",
    },
    {
      type: "table",
      caption: "Montants des amendes forfaitaires (service-public.gouv.fr)",
      head: ["Contravention", "Amende forfaitaire", "Majorée"],
      rows: [
        ["3e classe (article R316-3)", "68 €", "180 €"],
        ["4e classe (article R316-3-1), avec 3 points", "135 € (90 € minorée)", "375 €"],
      ],
    },
    {
      type: "p",
      text: "Au-delà de l'amende, le vrai sujet est la sécurité : le pare-brise participe à la rigidité de la caisse et, sur de nombreux véhicules, sert d'appui à l'airbag passager. Et au contrôle technique, une fissure peut valoir une contre-visite : [les seuils exacts du contrôle technique](/conseils/pare-brise-fissure-controle-technique).",
    },
    { type: "h2", text: "Qui paie le remplacement ?" },
    {
      type: "p",
      text: "La garantie bris de glace, quand elle figure à votre contrat : elle est en général incluse dans les formules tous risques, et proposée en option dans les contrats au tiers. L'assureur règle le remplacement, moins la franchise prévue. Sans cette garantie, le remplacement est à votre charge : [les prix publiés d'un pare-brise](/conseils/prix-pare-brise-remplacement-reparation).",
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: `On vient remplacer le pare-brise chez vous ou sur votre lieu de travail, ${business.hours.long}. Comptez environ ${commitments.duration} sur place, selon le véhicule ; la caméra d'aide à la conduite est recalibrée après la pose. Envoyez une photo de la fissure : on vous répond avant de se déplacer. [Demander une intervention](/rendez-vous).`,
    },
  ],
  faq: [
    {
      q: "Une petite fissure peut-elle rester stable ?",
      a: "Rarement longtemps. Les vibrations et les écarts de température la font avancer, parfois en quelques jours. Mieux vaut prévoir le remplacement tant qu'elle ne gêne pas encore la vue.",
    },
    {
      q: "Pourquoi mon pare-brise s'est-il fissuré sans impact ?",
      a: "Le plus souvent à cause d'un choc thermique : un dégivrage ou une climatisation trop brutale. Un très petit impact passé inaperçu peut aussi avoir servi de point de départ.",
    },
    {
      q: "Quelle amende pour un pare-brise fissuré ?",
      a: "Le Code de la route prévoit une contravention de 3e classe (68 €) pour un vitrage non conforme, et de 4e classe (135 € et trois points) quand la transparence du pare-brise est en cause. L'agent apprécie selon l'état du verre.",
    },
    {
      q: "Combien de temps faut-il pour remplacer un pare-brise fissuré ?",
      a: `Chez Express PB, environ ${commitments.duration} sur place, selon le véhicule et le recalibrage éventuel de la caméra.`,
    },
  ],
  sources: [
    {
      label: "Légifrance — Code de la route, articles R316-1 à R316-10 (version en vigueur au 9 novembre 2026)",
      url: "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074228/LEGISCTA000006159582/",
    },
    {
      label: "Service-public.gouv.fr — Amende forfaitaire en cas de contravention au code de la route",
      url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F18509",
    },
    {
      label: "Groupama — Que faire en cas de pare-brise fissuré ? (mis à jour le 5 mai 2025)",
      url: "https://www.groupama.fr/assurance-auto/conseils/pare-brise-fissure/",
    },
    {
      label: "FNA — Instruction technique VL, fonction 3 « Visibilité » (contrôle technique)",
      url: "https://fna.fr/wp-content/uploads/2023/05/IT-VL-F3E-VISIBILITE-051119.pdf",
    },
  ],
};
