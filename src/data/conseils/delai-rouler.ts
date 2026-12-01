import { commitments } from "@/data/commitments";
import type { Article } from "./types";

export const delaiRouler: Article = {
  slug: "rouler-apres-remplacement-pare-brise-delai",
  /* Titre élargi le 2026-11-09 (ADR-120) : « combien de temps pour changer un
     pare brise » (390 recherches par mois) et « temps changement pare brise »
     (260) posent d'abord la question de la durée ; le délai avant de rouler suit. */
  title: "Changer un pare-brise : combien de temps, et quand reprendre la route ?",
  seoTitle: "Changer un pare-brise : combien de temps ?",
  category: "Intervention",
  description:
    "Durée d'un remplacement de pare-brise, puis délai avant de reprendre le volant : durcissement de la colle, airbags, température, premières heures.",
  lead:
    "Deux durées comptent quand on fait changer son pare-brise : le temps de l'intervention, puis celui pendant lequel il ne faut pas rouler. Le pare-brise neuf a l'air parfaitement en place, mais la colle qui le tient doit d'abord durcir.",
  summary: [
    `Chez Express PB, un remplacement de pare-brise prend environ ${commitments.duration} sur place, selon le véhicule et le recalibrage éventuel de la caméra.`,
    "Ensuite, il faut attendre avant de rouler : le délai est fixé par le fabricant de la colle, en général quelques heures.",
    "Le durcissement complet du joint demande 24 à 48 h : pas de lavage haute pression d'ici là.",
    "Le technicien vous indique l'heure à partir de laquelle vous pouvez reprendre le volant.",
  ],
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-09",
  readingMinutes: 5,
  body: [
    { type: "h2", text: "Combien de temps dure le remplacement ?" },
    {
      type: "p",
      text: `Chez Express PB, comptez environ **${commitments.duration} sur place**, selon le véhicule. Ce temps comprend la dépose de l'ancien pare-brise, la préparation du cadre, le collage du nouveau et, quand le véhicule a une caméra d'aide à la conduite, son recalibrage. L'intervention se fait chez vous ou sur votre lieu de travail : vous n'avez pas de trajet à ajouter. Le déroulé, étape par étape : [remplacement de pare-brise à domicile](/conseils/remplacement-pare-brise-domicile-deroulement).`,
    },
    {
      type: "p",
      text: "Une réparation d'impact est bien plus courte : une trentaine de minutes, selon le comparateur Vroomly. [Impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement).",
    },
    { type: "h2", text: "Le pare-brise est collé, pas seulement posé" },
    {
      type: "p",
      text: "Un pare-brise moderne est collé à la carrosserie par un cordon de mastic, le plus souvent un polyuréthane. Tant que ce mastic n'a pas assez durci, le pare-brise n'est pas maintenu comme il doit l'être. C'est encore plus vrai sur un véhicule équipé d'airbags : le pare-brise doit pouvoir encaisser leur déploiement, et les fabricants de colle prévoient pour ces véhicules un délai plus long.",
    },
    { type: "h2", text: "Deux délais à ne pas confondre" },
    {
      type: "table",
      head: ["", "Ce que c'est", "Ordre de grandeur"],
      rows: [
        [
          "Délai avant de rouler",
          "L'attente minimale fixée par le fabricant de la colle avant de reprendre le volant",
          "Quelques heures, selon le produit et la présence d'airbags",
        ],
        [
          "Durcissement complet",
          "Le temps pour que le joint atteigne sa résistance finale",
          "24 à 48 h",
        ],
      ],
      caption: "Ordres de grandeur relevés dans la documentation des mastics de pare-brise ; seule la fiche du produit utilisé fait foi.",
    },
    {
      type: "p",
      text: "À titre d'exemple, une documentation professionnelle cite pour un mastic à séchage rapide 2 heures sans airbag et 6 heures avec airbags, et 2 h 30 à 3 h pour une formule standard. On ne roule jamais avant le délai du fabricant, même si le joint paraît sec en surface.",
    },
    { type: "h2", text: "Ce qui allonge ou raccourcit l'attente" },
    {
      type: "ul",
      items: [
        "**La température** : le mastic durcit le mieux entre 10 et 25 °C environ. Par temps froid, il durcit plus lentement.",
        "**L'humidité** : un air ni trop sec ni trop humide, autour de 40 à 70 %, favorise un durcissement homogène.",
        "**Le produit** : chaque colle a sa fiche technique, avec ses propres délais.",
      ],
    },
    { type: "h2", text: "Les premiers jours" },
    {
      type: "p",
      text: "Tant que le joint n'a pas atteint sa résistance finale, évitez ce qui le sollicite inutilement, et suivez les consignes laissées par le technicien. Si votre véhicule a une caméra d'aide à la conduite, elle est recalibrée après la pose : voir [le recalibrage ADAS](/conseils/recalibrage-camera-adas-pare-brise).",
    },
    {
      type: "callout",
      title: "À domicile, l'attente ne vous coûte rien",
      text: "Le pare-brise est remplacé là où votre véhicule est garé, chez vous ou au travail : vous n'avez pas à attendre dans un atelier. Le déroulé complet : [remplacement de pare-brise à domicile](/conseils/remplacement-pare-brise-domicile-deroulement).",
    },
  ],
  faq: [
    {
      q: "Puis-je laver ma voiture juste après un changement de pare-brise ?",
      a: "Mieux vaut attendre que la colle ait complètement durci, en général 24 à 48 h selon le produit, et suivre les consignes du technicien.",
    },
    {
      q: "Pourquoi le délai est-il plus long avec des airbags ?",
      a: "Le pare-brise sert d'appui à certains airbags quand ils se déploient : le joint doit être assez résistant pour le supporter. Les fabricants de colle donnent donc un délai spécifique pour les véhicules qui en sont équipés.",
    },
  ],
  sources: [
    {
      label: "Pièces et Pneus — Mastics polyuréthanes pour joints de pare-brise : application et séchage",
      url: "https://blog.piecesetpneus.com/?p=156111",
    },
    {
      label: "Vroomly — Impact sur le pare-brise : réparation et prix (19 juillet 2023)",
      url: "https://www.vroomly.com/blog/impact-sur-le-pare-brise-reparation-et-prix/",
    },
  ],
};
