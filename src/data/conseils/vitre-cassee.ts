import type { Article } from "./types";

export const vitreCassee: Article = {
  slug: "vitre-voiture-cassee-que-faire",
  title: "Vitre de voiture cassée : que faire, et quelle assurance joue ?",
  seoTitle: "Vitre de voiture cassée : que faire ?",
  category: "Vitrages",
  description:
    "Vitre forcée, vandalisme ou gravillon : photos, plainte, déclaration, garantie bris de glace ou vol, remplacement. Les étapes dans l'ordre.",
  lead:
    "Des éclats de verre sur le siège, une vitre latérale qui a disparu : que ce soit une effraction, du vandalisme ou un simple gravillon, les bons réflexes sont les mêmes, et leur ordre compte pour votre assurance.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 5,
  body: [
    { type: "h2", text: "1. Photographiez avant de toucher à quoi que ce soit" },
    {
      type: "p",
      text: "Prenez la vitre, l'habitacle et le véhicule sous plusieurs angles. Ces photos appuient votre déclaration à l'assureur et, le cas échéant, votre plainte.",
    },
    { type: "h2", text: "2. Portez plainte s'il y a effraction ou vandalisme" },
    {
      type: "p",
      text: "Une vitre cassée pour voler, ou cassée sans raison, se signale aux forces de l'ordre. La plainte se dépose dans n'importe quel commissariat ou gendarmerie, et l'on reçoit un récépissé. Pour une atteinte aux biens dont l'auteur est inconnu, une plainte en ligne est aussi possible. Le dépôt de plainte est gratuit ; sans auteur identifié, elle est déposée « contre X ».",
    },
    {
      type: "p",
      text: "Les assureurs demandent en général de porter plainte rapidement, sous 48 heures environ après la découverte des faits. Vérifiez le délai prévu par votre contrat.",
    },
    { type: "h2", text: "3. Déclarez le sinistre à votre assureur" },
    {
      type: "p",
      text: "Le délai courant est de 5 jours ouvrés après la découverte du dommage, et la déclaration doit en principe précéder la réparation. Joignez les photos et, s'il y en a un, le récépissé de plainte.",
    },
    { type: "h2", text: "Bris de glace, vol ou vandalisme : quelle garantie ?" },
    {
      type: "table",
      head: ["Situation", "Garantie qui joue en général", "À savoir"],
      rows: [
        ["Gravillon, projection, casse accidentelle", "Bris de glace", "Couvre les dommages limités aux parties vitrées"],
        ["Vitre forcée pour voler ou tenter de voler", "Vol", "Plainte demandée ; franchise propre à cette garantie"],
        ["Vitre cassée sans vol", "Vandalisme", "Plainte demandée ; franchise propre à cette garantie"],
        ["Grêle sur tout le véhicule", "Dommages au véhicule", "Selon les garanties du contrat"],
      ],
      caption: "Selon les guides de la MAIF et d'Ornikar ; seules les conditions de votre contrat font foi.",
    },
    {
      type: "p",
      text: "Ces sinistres sont en général sans malus, selon votre contrat, mais chaque garantie a sa propre franchise : une vitre cassée lors d'un vol ne coûte pas forcément la même chose qu'un pare-brise impacté par un gravillon. Pour le bris de glace : [comment l'assurance prend en charge le pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge).",
    },
    { type: "h2", text: "4. Protégez l'habitacle" },
    {
      type: "p",
      text: "Retirez avec précaution les éclats restés sur les sièges et dans les joints de la portière. Si vous ne pouvez pas garer le véhicule à l'abri, fermez l'ouverture avec un film plastique transparent en attendant l'intervention.",
    },
    { type: "h2", text: "5. Faites remplacer la vitre" },
    {
      type: "p",
      text: "Une vitre latérale est le plus souvent en verre trempé : elle éclate en petits morceaux et ne peut pas être retravaillée, elle se remplace. Pourquoi : [verre feuilleté ou trempé](/conseils/verre-feuillete-ou-trempe-voiture). Comme pour un pare-brise, vous restez libre de choisir votre réparateur : [ce que dit la loi](/conseils/libre-choix-reparateur-pare-brise).",
    },
    {
      type: "callout",
      title: "Vous n'avez pas à rouler vitre ouverte",
      text: "On vient remplacer la vitre là où le véhicule est garé, chez vous ou au travail. Voir [vitre latérale, lunette arrière et optiques](/prestations/vitre-laterale-lunette-arriere).",
    },
  ],
  faq: [
    {
      q: "Peut-on rouler avec une vitre latérale cassée ?",
      a: "Mieux vaut l'éviter : la vitre ne protège plus l'habitacle, et des éclats restent souvent dans le joint de la portière. Avec une intervention à domicile, vous n'avez pas à vous déplacer.",
    },
    {
      q: "Le bris de glace couvre-t-il une vitre cassée lors d'un vol ?",
      a: "En général, non : une vitre brisée lors d'un vol ou d'une tentative de vol relève de la garantie vol, et du vandalisme quand rien n'a été volé. Le bris de glace couvre les dommages accidentels du vitrage. Vérifiez votre contrat.",
    },
    {
      q: "Peut-on porter plainte en ligne pour une vitre cassée ?",
      a: "Oui, pour une atteinte aux biens comme une dégradation, quand vous ne connaissez pas l'auteur. Sinon, la plainte se dépose au commissariat ou à la gendarmerie.",
    },
  ],
  sources: [
    { label: "Service-public.gouv.fr — Porter plainte", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F1435" },
    {
      label: "MAIF — Vitre de voiture cassée et assurance auto : quelle indemnisation ?",
      url: "https://www.maif.fr/vehicule-mobilite/guide-assurance-auto/vitre-voiture-cassee",
    },
    {
      label: "Ornikar — Vitre cassée : comment fonctionne l'assurance auto ?",
      url: "https://www.ornikar.com/assurance-auto/sinistre/circonstances/vitre-cassee-voiture",
    },
    { label: "Wikipédia — Verre trempé", url: "https://fr.wikipedia.org/wiki/Verre_tremp%C3%A9" },
  ],
};
