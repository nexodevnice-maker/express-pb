import type { Article } from "./types";

export const controleTechnique: Article = {
  slug: "pare-brise-fissure-controle-technique",
  title: "Pare-brise fissuré : peut-on rouler, et passe-t-il le contrôle technique ?",
  seoTitle: "Pare-brise fissuré : rouler et contrôle technique",
  category: "Impact et fissure",
  description:
    "Fissure, impact de 30 ou 50 mm, zone des essuie-glaces : les seuils exacts du contrôle technique pour le pare-brise, et ce que dit le Code de la route.",
  lead:
    "Rouler quelques jours avec une fissure, beaucoup le font. Mais un pare-brise abîmé peut valoir une contre-visite au contrôle technique, et le Code de la route exige des vitres transparentes. Voici les règles précises, sans exagération.",
  summary: [
    "Un impact de 30 à 50 mm dans la zone des essuie-glaces, ou une fissure qui déborde d'un cercle de 300 mm, vaut une contre-visite.",
    "Au-delà de 50 mm, ou avec plusieurs défauts qui réduisent fortement la visibilité, la défaillance est critique.",
    "Hors de la zone des essuie-glaces, un impact de plus de 30 mm est un défaut mineur, sans contre-visite.",
    "Le Code de la route (article R316-3) exige des vitres transparentes et résistantes : un pare-brise fissuré peut être relevé lors d'un contrôle routier.",
  ],
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-09",
  readingMinutes: 5,
  body: [
    { type: "h2", text: "Ce que regarde le contrôleur" },
    {
      type: "p",
      text: "Au contrôle technique, le pare-brise est examiné depuis le poste de conduite. Deux zones comptent : **le champ de vision du conducteur**, et **la zone balayée par les essuie-glaces**. Les défauts sont classés en trois niveaux : mineur (rien à refaire), majeur (contre-visite obligatoire) et critique (contre-visite, avec une circulation limitée au jour du contrôle).",
    },
    {
      type: "table",
      caption: "Seuils de l'instruction technique du contrôle technique des véhicules légers (point 3.2.1)",
      head: ["Défaut", "Où", "Niveau"],
      rows: [
        ["Impact de plus de 30 mm", "Hors de la zone des essuie-glaces", "Mineur"],
        ["Impact entre 30 et 50 mm", "Dans la zone des essuie-glaces", "Majeur : contre-visite"],
        ["Fissure qui déborde d'un cercle de 300 mm", "Dans la zone des essuie-glaces", "Majeur : contre-visite"],
        ["Impact de plus de 50 mm", "Visibilité fortement réduite", "Critique"],
        ["Plusieurs impacts entre 30 et 50 mm", "Visibilité fortement réduite", "Critique"],
        ["Plusieurs fissures débordant d'un cercle de 300 mm", "Visibilité fortement réduite", "Critique"],
      ],
    },
    {
      type: "p",
      text: "Le contrôleur vérifie aussi que le pare-brise est bien fixé, en appuyant dessus depuis l'habitacle : un vitrage ou un joint décollé est un défaut majeur. Un film ou une bande qui gêne la vue en dehors des 10 cm du haut du pare-brise, ou une transmission lumineuse inférieure à 70 %, l'est aussi.",
    },
    {
      type: "callout",
      title: "Avant un contrôle technique",
      text: "Un impact qui se répare aujourd'hui vous évite peut-être une contre-visite demain. Si votre contrôle approche, faites regarder l'éclat avant : [voir si votre impact est réparable](/conseils/impact-pare-brise-reparable-ou-remplacement).",
    },
    { type: "h2", text: "Peut-on rouler avec un pare-brise fissuré ?" },
    {
      type: "p",
      text: "Le Code de la route (article R316-3) impose que toutes les vitres soient en substance transparente et suffisamment résistantes aux incidents prévisibles d'une circulation normale. Un pare-brise qui ne répond plus à ces exigences met le véhicule en infraction.",
    },
    {
      type: "p",
      text: "Concrètement, une fissure qui gêne la vue du conducteur peut être relevée lors d'un contrôle routier. Au-delà de l'amende, le vrai risque est ailleurs : le pare-brise participe à la rigidité de la caisse et, sur de nombreux véhicules, sert d'appui à l'airbag passager. Une fissure qui s'étend fragilise tout cela.",
    },
    { type: "h3", text: "Ce que nous conseillons" },
    {
      type: "ul",
      items: [
        "**Petit impact hors champ de vision** : faites-le réparer rapidement, avant qu'il ne fissure.",
        "**Fissure ou impact devant le conducteur** : prévoyez le remplacement, et limitez les trajets en attendant.",
        "**Pare-brise qui bouge ou joint décollé** : ne roulez pas, faites intervenir un professionnel.",
      ],
    },
    { type: "h2", text: "Le remplacement chez vous" },
    {
      type: "p",
      text: "Avec une garantie bris de glace, le remplacement est réglé directement par votre assurance. Express PB intervient à domicile ou sur votre lieu de travail, 7 jours sur 7, et recalibre la caméra d'aide à la conduite quand le véhicule en a une. Le déroulé complet : [remplacement de pare-brise à domicile, comment ça se passe](/conseils/remplacement-pare-brise-domicile-deroulement).",
    },
  ],
  faq: [
    {
      q: "Une petite fissure fait-elle échouer le contrôle technique ?",
      a: "Pas forcément. Une fissure dans la zone des essuie-glaces devient un défaut majeur quand elle déborde d'un cercle de 300 mm. Une fissure plus courte, ou hors de cette zone, est notée en défaut mineur, sans contre-visite.",
    },
    {
      q: "Un impact hors de la zone des essuie-glaces pose-t-il problème ?",
      a: "Au contrôle technique, un impact de plus de 30 mm hors de la zone balayée est un défaut mineur : il est signalé, sans contre-visite. Mieux vaut pourtant le réparer, avant qu'il ne fissure.",
    },
  ],
  sources: [
    {
      label: "FNA — Instruction technique VL, fonction 3 « Visibilité » (contrôle technique)",
      url: "https://fna.fr/wp-content/uploads/2023/05/IT-VL-F3E-VISIBILITE-051119.pdf",
    },
    {
      label: "Code de la route, article R316-3 (reproduction OPPBTP)",
      url: "https://content.preventionbtp.fr/pdf/droit_de_la_prevention/article-r316-3-du-code-de-la-route-manoeuvre-direction-et-visibilite.pdf",
    },
  ],
};
