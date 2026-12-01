import type { Article } from "./types";

export const libreChoix: Article = {
  slug: "libre-choix-reparateur-pare-brise",
  title: "Libre choix du réparateur de pare-brise : ce que dit la loi",
  category: "Assurance",
  description:
    "Article L211-5-1 du Code des assurances : votre assureur ne peut pas vous imposer son réparateur de pare-brise. Ce que la loi garantit, comment l'utiliser.",
  lead:
    "« Votre assureur vous oriente vers son réseau » : c'est souvent la première chose qu'on entend en déclarant un bris de glace. Mais depuis 2014, la loi est claire : c'est vous qui choisissez qui répare votre véhicule.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Le texte : article L211-5-1 du Code des assurances" },
    {
      type: "p",
      text: "Introduit par la loi n° 2014-344 du 17 mars 2014 relative à la consommation, dite loi Hamon, l'article L211-5-1 du Code des assurances prévoit que tout contrat d'assurance auto mentionne la faculté pour l'assuré, en cas de dommage garanti par le contrat, **de choisir le réparateur professionnel auquel il souhaite recourir**. Cette information doit aussi vous être donnée lors de la déclaration du sinistre.",
    },
    {
      type: "callout",
      title: "En clair",
      text: "Votre assureur peut vous proposer un réparateur de son réseau. Il ne peut pas vous l'imposer, et il ne peut pas refuser de prendre en charge un bris de glace garanti au motif que vous avez choisi un autre professionnel.",
    },
    { type: "h2", text: "Réseau agréé ou réparateur indépendant : la différence" },
    {
      type: "p",
      text: "Les assureurs passent des accords avec des réseaux de réparateurs dits « agréés » : tarifs négociés, gestion simplifiée. Choisir un réparateur hors réseau reste votre droit. Dans tous les cas, l'assureur règle les frais nécessaires à la remise en état du vitrage, dans les limites de votre contrat.",
    },
    {
      type: "ul",
      items: [
        "**Vous choisissez le professionnel** : proximité, intervention à domicile, disponibilité, recalibrage ADAS sur place.",
        "**La prise en charge suit votre contrat** : garantie bris de glace, franchise, plafonds éventuels.",
        "**Le réparateur gère la facture** avec l'assureur, le plus souvent sans avance de frais de votre part.",
      ],
    },
    { type: "h2", text: "Comment faire valoir ce droit" },
    {
      type: "ol",
      items: [
        "Déclarez le bris de glace à votre assureur, en indiquant que vous avez choisi votre réparateur.",
        "Donnez au réparateur votre attestation et votre numéro de contrat : il vérifie la garantie avec vous.",
        "Le réparateur intervient et transmet la facture à l'assureur.",
      ],
    },
    {
      type: "p",
      text: "Si l'on vous dit au téléphone que vous « devez » passer par le réseau, rappelez simplement l'article L211-5-1. Le reste de la prise en charge est expliqué dans [bris de glace : comment l'assurance prend en charge votre pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge).",
    },
    { type: "h2", text: "Express PB, toutes assurances" },
    {
      type: "p",
      text: "Express PB intervient quel que soit votre assureur, à domicile ou sur votre lieu de travail, dans sa zone d'intervention (à remplir). Nous vérifions votre garantie avec vous avant de fixer le rendez-vous. [Demander une intervention](/rendez-vous)",
    },
  ],
  faq: [
    {
      q: "Mon assureur peut-il refuser de payer si je ne passe pas par son réseau ?",
      a: "Non, pas pour ce seul motif : la loi garantit le libre choix du réparateur. La prise en charge reste encadrée par votre contrat (garantie, franchise, plafonds) et par les frais nécessaires à la remise en état.",
    },
    {
      q: "Le libre choix vaut-il aussi pour les vitres latérales et la lunette arrière ?",
      a: "Oui : l'article vise tout dommage garanti par votre contrat auto. Si vos vitres latérales et votre lunette arrière sont couvertes par la garantie bris de glace, vous choisissez aussi qui les remplace.",
    },
  ],
  sources: [
    {
      label: "Assemblée nationale — Réponse à la question écrite n° 3490 (JO du 14 mars 2023), citant l'article L211-5-1",
      url: "https://questions.assemblee-nationale.fr/dyn/16/questions/QANR5L16QE3490.pdf",
    },
  ],
};
