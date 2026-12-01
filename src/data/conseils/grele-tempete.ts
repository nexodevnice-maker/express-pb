import type { Article } from "./types";

export const greleTempete: Article = {
  slug: "grele-tempete-pare-brise-assurance",
  title: "Grêle, tempête, branche tombée : quelle assurance pour le pare-brise ?",
  seoTitle: "Pare-brise cassé par la grêle : quelle assurance ?",
  category: "Assurance",
  description:
    "Grêle, tempête, chute de branche : bris de glace, dommages au véhicule ou catastrophe naturelle ? La garantie qui joue, les délais, les démarches.",
  lead:
    "Un orage de grêle, un coup de vent qui fait tomber une branche : le pare-brise est étoilé ou fendu, parfois la carrosserie aussi. Selon l'étendue des dégâts et l'événement, ce n'est pas la même garantie qui joue, ni le même délai pour déclarer.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Seul le vitrage est touché : le bris de glace" },
    {
      type: "p",
      text: "La garantie bris de glace couvre les dommages limités aux parties vitrées du véhicule : un pare-brise impacté ou fendu, une vitre ou une lunette cassée. Elle n'est pas comprise dans une assurance au tiers simple ; elle est en option dans les formules intermédiaires et incluse dans les formules tous risques. Le bris de glace se déclare en général dans les 5 jours ouvrés qui suivent sa découverte.",
    },
    { type: "h2", text: "La carrosserie est touchée aussi : les dommages au véhicule" },
    {
      type: "p",
      text: "Quand la grêle abîme tout le véhicule, vitres comprises, c'est en général la garantie dommages au véhicule, celle des contrats tous risques, qui intervient. Les conditions et la franchise ne sont pas les mêmes qu'en bris de glace : vérifiez votre contrat.",
    },
    { type: "h2", text: "L'événement est reconnu catastrophe naturelle" },
    {
      type: "p",
      text: "La garantie catastrophes naturelles ne s'applique que si l'événement a été reconnu par un arrêté ministériel publié au Journal officiel. Le délai de déclaration court alors à partir de cette publication : 10 jours. Gardez les références de l'arrêté et, si possible, des relevés météorologiques de votre secteur.",
    },
    {
      type: "table",
      head: ["Dégâts", "Garantie qui joue en général", "Délai courant"],
      rows: [
        ["Vitrage seul (pare-brise, vitre, lunette)", "Bris de glace", "5 jours ouvrés"],
        ["Vitrage et carrosserie (grêle sur tout le véhicule)", "Dommages au véhicule", "Selon le contrat"],
        ["Événement reconnu par arrêté", "Catastrophes naturelles", "10 jours après l'arrêté"],
      ],
      caption: "Selon les guides de la MAIF et d'Ornikar ; seules les conditions de votre contrat font foi.",
    },
    { type: "h2", text: "Les bons gestes, quel que soit le cas" },
    {
      type: "ul",
      items: [
        "**Photographiez** le véhicule et chaque vitrage abîmé avant toute réparation.",
        "**Ne roulez pas** avec un pare-brise fendu dans le champ de vision : voir [pare-brise fissuré et contrôle technique](/conseils/pare-brise-fissure-controle-technique).",
        "**Évitez les chocs de température** sur un pare-brise impacté par la grêle : voir [chaleur, froid et fissures](/conseils/pare-brise-chaleur-froid-choc-thermique).",
        "**Choisissez votre réparateur** : votre assureur ne peut pas vous l'imposer ([ce que dit la loi](/conseils/libre-choix-reparateur-pare-brise)).",
      ],
    },
    {
      type: "callout",
      title: "Après un orage",
      text: "Envoyez une photo du pare-brise sur WhatsApp : on vous dit s'il se répare ou se remplace, et on vient chez vous ou au travail. Voir le [remplacement de pare-brise](/prestations/remplacement-pare-brise).",
    },
  ],
  faq: [
    {
      q: "La grêle sur le pare-brise est-elle couverte par le bris de glace ?",
      a: "Quand seul le vitrage est abîmé, c'est en général la garantie bris de glace qui joue. Si la carrosserie est touchée aussi, c'est le plus souvent la garantie dommages au véhicule. Vérifiez les conditions de votre contrat.",
    },
    {
      q: "Quel délai pour déclarer un pare-brise cassé après une catastrophe naturelle ?",
      a: "10 jours à partir de la publication de l'arrêté de catastrophe naturelle au Journal officiel. Pour un bris de glace classique, le délai courant est de 5 jours ouvrés.",
    },
  ],
  sources: [
    {
      label: "MAIF — Vitre de voiture cassée et assurance auto : quelle indemnisation ?",
      url: "https://www.maif.fr/vehicule-mobilite/guide-assurance-auto/vitre-voiture-cassee",
    },
    {
      label: "Ornikar — Vitre cassée : comment fonctionne l'assurance auto ?",
      url: "https://www.ornikar.com/assurance-auto/sinistre/circonstances/vitre-cassee-voiture",
    },
  ],
};
