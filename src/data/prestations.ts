import { business } from "@/config/business";
import { commitments } from "@/data/commitments";
import type { Block } from "@/data/conseils/types";
import type { FaqItem } from "@/data/faq";
import { suppliers } from "@/data/services";

/**
 * Une page par prestation (ADR-088) : « remplacement pare-brise », « réparation
 * impact », « vitre latérale », « recalibrage ADAS » sont des recherches à part
 * entière, que l'accueil ne pouvait porter qu'en une ligne chacune.
 *
 * Règle : seules les informations confirmées par Express PB (`commitments.ts`,
 * `services.ts`, `faq.ts`) sont des promesses ; le reste est de l'explication
 * générale, sourcée dans les articles « Conseils » vers lesquels la page renvoie.
 * Aucune offre ici (ADR-011), aucun prix (devis personnalisé uniquement).
 */

export type Prestation = {
  slug: string;
  /** Le nom de la prestation, H1 et fil d'Ariane. */
  name: string;
  /** `<title>`, la recherche visée en tête (≤ 60 caractères avec la marque). */
  seoTitle: string;
  /** Meta description (≤ 155 caractères). */
  description: string;
  /** La prestation correspondante dans `services.ts`. */
  serviceId: "remplacement-pare-brise" | "reparation-impact" | "autres-vitrages" | "calibrage-adas";
  lead: string;
  /** Les engagements qui s'appliquent, en une ligne chacun. */
  points: string[];
  body: Block[];
  faq: FaqItem[];
  /** Les articles « Conseils » liés, par leur slug. */
  articles: string[];
  updatedAt: string;
};

export const prestations: Prestation[] = [
  {
    slug: "remplacement-pare-brise",
    name: "Remplacement de pare-brise à domicile",
    seoTitle: "Remplacement de pare-brise à domicile",
    description:
      "Pare-brise fissuré ou impact trop grand : remplacement chez vous ou au travail, recalibrage ADAS, pièces et pose garanties. Réglé par votre assurance.",
    serviceId: "remplacement-pare-brise",
    lead:
      "Une fissure, un impact trop grand ou placé devant les yeux du conducteur : le pare-brise se remplace. On vient chez vous ou sur votre lieu de travail avec le vitrage et le matériel, et la caméra d'aide à la conduite est recalibrée après la pose.",
    points: [
      `Environ ${commitments.duration} sur place, selon le véhicule`,
      `Pièces et pose garanties ${commitments.warranty}`,
      `Intervention en moyenne sous ${commitments.delay}`,
      "Véhicule de prêt pendant l'intervention",
    ],
    body: [
      { type: "h2", text: "Quand faut-il remplacer le pare-brise ?" },
      {
        type: "p",
        text: "Beaucoup d'impacts se réparent. Le remplacement devient nécessaire dans les cas suivants, couramment retenus par les professionnels du vitrage et les assureurs :",
      },
      {
        type: "ul",
        items: [
          "**Une fissure** est partie de l'éclat : elle ne se répare pas.",
          "**L'impact est trop grand**, au-delà d'environ 2,5 cm, à peu près une pièce de 2 €.",
          "**Il est dans le champ de vision** du conducteur, où une réparation laisserait une trace gênante.",
          "**Il est près du bord**, à moins de 5 cm du joint, là où le verre travaille le plus.",
          "**Les impacts se multiplient** : au-delà de trois, le remplacement s'impose en général.",
        ],
      },
      {
        type: "p",
        text: "Le détail de ces critères, et ce que regarde le contrôle technique : [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement), [pare-brise fissuré et contrôle technique](/conseils/pare-brise-fissure-controle-technique).",
      },
      { type: "h2", text: "Comment se passe le remplacement chez vous" },
      {
        type: "ol",
        items: [
          "**Vous décrivez le dégât** : une photo sur WhatsApp ou le formulaire de demande suffit. On vous dit si un remplacement est nécessaire.",
          "**On vérifie votre assurance et on fixe le créneau** qui vous arrange, chez vous ou au travail.",
          "**On vient avec le pare-brise adapté à votre véhicule** : l'ancien est déposé, le cadre préparé, le nouveau collé.",
          "**La caméra d'aide à la conduite est recalibrée** quand votre véhicule en a une : par nous quand c'est possible, par un spécialiste partenaire pour les cas plus complexes.",
          "**On vous indique quand reprendre le volant** : la colle doit atteindre une résistance suffisante avant de rouler.",
        ],
      },
      {
        type: "callout",
        title: "Avant de reprendre le volant",
        text: "Le délai dépend de la colle, de la température et de l'humidité. Ce qu'il faut savoir sur les premières heures : [combien de temps avant de rouler](/conseils/rouler-apres-remplacement-pare-brise-delai).",
      },
      { type: "h2", text: "Le vitrage posé" },
      {
        type: "p",
        text: `Nous travaillons avec les fournisseurs professionnels ${suppliers}. Le pare-brise est choisi pour votre véhicule, avec ses équipements : capteur de pluie, caméra, chauffage, affichage tête haute ou version acoustique quand votre modèle en a. Il est conforme aux exigences d'homologation applicables. Pour lire ce qui est gravé dans le coin du verre : [homologation et équipements du pare-brise](/conseils/homologation-equipements-pare-brise).`,
      },
      { type: "h2", text: "Ce que vous payez" },
      {
        type: "p",
        text: "Si la garantie bris de glace figure à votre contrat, votre assurance nous règle directement : vous n'avancez rien. Si certains frais ne sont pas couverts, on vous les précise avant l'intervention. Sans cette garantie, le remplacement reste possible, à votre charge, sur devis personnalisé. Tout est expliqué sur la page [Assurance et prix](/assurance).",
      },
    ],
    faq: [
      {
        q: "Combien de temps dure un remplacement de pare-brise ?",
        a: `Comptez environ ${commitments.duration} sur place, selon le véhicule et le recalibrage éventuel de la caméra.`,
      },
      {
        q: "Peut-on rouler juste après le remplacement ?",
        a: "Pas immédiatement : la colle doit d'abord atteindre une résistance suffisante. Le délai dépend du produit, de la température et de l'humidité ; le technicien vous l'indique à la fin de l'intervention.",
      },
      {
        q: "Où pouvez-vous intervenir ?",
        a: "Chez vous ou sur votre lieu de travail. Dites-nous où le véhicule est stationné : on vérifie avec vous, avant de venir, que l'intervention peut s'y faire.",
      },
    ],
    articles: [
      "impact-pare-brise-reparable-ou-remplacement",
      "remplacement-pare-brise-domicile-deroulement",
      "rouler-apres-remplacement-pare-brise-delai",
      "pare-brise-fissure-que-faire",
      "prix-pare-brise-remplacement-reparation",
      "pare-brise-athermique-chauffant-acoustique",
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "reparation-impact-pare-brise",
    name: "Réparation d'impact de pare-brise",
    seoTitle: "Réparation d'impact de pare-brise à domicile",
    description:
      "Un éclat de gravillon pris tôt se répare souvent : la résine comble l'impact, votre pare-brise est conservé. Chez vous ou au travail, 7 j/7.",
    serviceId: "reparation-impact",
    lead:
      "Un éclat de gravillon traité tôt se répare souvent : une résine comble l'impact et l'empêche de s'étendre. Votre pare-brise est conservé, et on intervient chez vous ou au travail.",
    points: [
      "Votre pare-brise d'origine est conservé",
      "Une photo suffit pour savoir si l'impact se répare",
      `${business.hours.long}`,
      "Chez vous ou sur votre lieu de travail",
    ],
    body: [
      { type: "h2", text: "Un impact se répare quand…" },
      {
        type: "ul",
        items: [
          "**il est petit** : moins de 2,5 cm environ, la taille d'une pièce de 2 € ;",
          "**il n'est pas devant les yeux du conducteur** : la réparation laisse une légère trace ;",
          "**il est loin du bord** : à plus de 5 cm du joint ;",
          "**aucune fissure n'en est partie**.",
        ],
      },
      {
        type: "p",
        text: "Ces critères sont détaillés, sources à l'appui, dans [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement). En cas de doute, la photo tranche : on vous répond avant de se déplacer.",
      },
      { type: "h2", text: "Comment se passe la réparation" },
      {
        type: "p",
        text: "L'impact est nettoyé, puis une résine transparente y est injectée pour combler l'éclat et les micro-fissures autour. Une fois durcie, la surface est lissée. Le verre retrouve sa solidité à cet endroit et l'impact ne s'étend plus ; une légère trace peut rester visible.",
      },
      { type: "h2", text: "Pourquoi ne pas attendre" },
      {
        type: "p",
        text: "Un impact fragilise le verre. Les vibrations de la route et surtout les écarts de température le font travailler : un éclat réparable aujourd'hui peut devenir une fissure, et alors seul le remplacement est possible. Les bons gestes dans les premières heures : [que faire après un impact](/conseils/que-faire-apres-impact-pare-brise).",
      },
      {
        type: "callout",
        title: "Le plus simple : une photo",
        text: "Photographiez l'impact de près, avec une pièce de monnaie à côté, et de loin, pour voir où il se trouve. Envoyez-la sur WhatsApp ou par le [formulaire de demande](/rendez-vous).",
      },
      { type: "h2", text: "Et si l'impact ne se répare pas ?" },
      {
        type: "p",
        text: "Le pare-brise se remplace, toujours chez vous ou au travail : voir le [remplacement de pare-brise à domicile](/prestations/remplacement-pare-brise).",
      },
    ],
    faq: [
      {
        q: "Comment savoir si mon impact est réparable ?",
        a: "Envoyez-nous une photo sur WhatsApp, de près avec une pièce de monnaie pour l'échelle, et de loin pour voir sa position. On vous répond avant de se déplacer.",
      },
      {
        q: "La réparation se voit-elle ?",
        a: "Une légère trace peut rester visible à l'endroit de l'impact. C'est pour cela qu'un impact situé devant les yeux du conducteur se traite en général par un remplacement.",
      },
      {
        q: "Est-ce que mon assurance paie la réparation ?",
        a: "Si la garantie bris de glace figure à votre contrat, la réparation d'un impact est en général prise en charge par votre assurance, selon votre contrat. Les détails sont sur la page Assurance et prix.",
      },
    ],
    articles: [
      "impact-pare-brise-reparable-ou-remplacement",
      "petit-impact-micro-impact-pare-brise",
      "que-faire-apres-impact-pare-brise",
      "pare-brise-chaleur-froid-choc-thermique",
      "prix-pare-brise-remplacement-reparation",
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "vitre-laterale-lunette-arriere",
    name: "Vitre latérale, lunette arrière et optiques",
    seoTitle: "Vitre de voiture cassée : remplacement à domicile",
    description:
      "Vitre latérale forcée, lunette arrière éclatée, optique de phare fendue : remplacement sur place, chez vous ou au travail, toutes marques.",
    serviceId: "autres-vitrages",
    lead:
      "Vitre forcée lors d'une effraction, lunette arrière éclatée, optique de phare avant ou arrière fendue : on remplace ces vitrages sur place, comme un pare-brise, chez vous ou sur votre lieu de travail.",
    points: [
      "Vitres latérales, custodes, lunette arrière",
      "Optiques de phare avant et arrière",
      "Toutes marques : voitures, SUV et 4x4, utilitaires",
      "Chez vous ou sur votre lieu de travail",
    ],
    body: [
      { type: "h2", text: "Une vitre latérale ne se répare pas, elle se remplace" },
      {
        type: "p",
        text: "Contrairement au pare-brise, en verre feuilleté, les vitres latérales sont le plus souvent en verre trempé : sous un choc, elles éclatent en une multitude de petits morceaux peu coupants. Un verre trempé ne peut plus être retravaillé : il se remplace. La différence entre les deux verres : [feuilleté ou trempé](/conseils/verre-feuillete-ou-trempe-voiture).",
      },
      { type: "h2", text: "Après une effraction ou un acte de vandalisme" },
      {
        type: "ol",
        items: [
          "**Photographiez les dégâts** avant de toucher à quoi que ce soit.",
          "**Portez plainte** au commissariat ou à la gendarmerie, ou en ligne pour une atteinte aux biens dont l'auteur est inconnu.",
          "**Déclarez le sinistre à votre assureur** dans les délais de votre contrat, avec le récépissé de plainte.",
          "**Protégez l'habitacle** en attendant l'intervention, et retirez les éclats de verre des sièges et des joints.",
        ],
      },
      {
        type: "p",
        text: "Une vitre cassée lors d'une tentative de vol ou d'un acte de vandalisme relève en général de la garantie vol ou vandalisme, et non du bris de glace : les franchises peuvent différer. Tout le détail : [vitre de voiture cassée, que faire](/conseils/vitre-voiture-cassee-que-faire).",
      },
      { type: "h2", text: "La lunette arrière" },
      {
        type: "p",
        text: "La lunette arrière n'est pas soumise à l'obligation du verre feuilleté et peut être en verre trempé. Elle porte souvent le dégivrage, parfois l'antenne : la lunette de remplacement est choisie pour votre véhicule, avec ses équipements. Plus de détails : [lunette arrière cassée](/conseils/lunette-arriere-cassee).",
      },
      { type: "h2", text: "Les optiques de phare" },
      {
        type: "p",
        text: "Une optique de phare avant ou arrière fendue laisse entrer l'eau et réduit l'éclairage. Nous la remplaçons sur place, comme un vitrage.",
      },
    ],
    faq: [
      {
        q: "Peut-on réparer une vitre latérale ?",
        a: "Non, dans la grande majorité des cas : les vitres latérales sont en verre trempé, qui éclate en petits morceaux et ne peut pas être retravaillé. Elles se remplacent.",
      },
      {
        q: "Quelle assurance joue quand ma vitre a été cassée pour voler ?",
        a: "En général la garantie vol ou vandalisme de votre contrat, avec un dépôt de plainte. Le bris de glace couvre les dégâts accidentels du vitrage, comme un gravillon. Vérifiez les conditions et la franchise de votre contrat.",
      },
      {
        q: "Vous remplacez aussi les optiques de phare ?",
        a: "Oui : les optiques avant et arrière, sur place, comme les autres vitrages.",
      },
    ],
    articles: [
      "vitre-voiture-cassee-que-faire",
      "lunette-arriere-cassee",
      "vitre-de-custode-voiture",
      "verre-feuillete-ou-trempe-voiture",
      "bris-de-glace-assurance-prise-en-charge",
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "recalibrage-adas",
    name: "Recalibrage de caméra ADAS",
    seoTitle: "Recalibrage de caméra ADAS après pare-brise",
    description:
      "Après un remplacement de pare-brise, la caméra d'aide à la conduite est recalibrée : freinage d'urgence et maintien de voie restent fiables.",
    serviceId: "calibrage-adas",
    lead:
      "Sur la plupart des voitures récentes, une caméra fixée derrière le pare-brise pilote le freinage d'urgence, l'alerte de franchissement de ligne ou la lecture des panneaux. Après un remplacement, elle est recalibrée.",
    points: [
      "Recalibrage après chaque remplacement qui le demande",
      "Fait par nous quand c'est possible",
      "Par un spécialiste partenaire pour les cas plus complexes",
      "Toutes marques",
    ],
    body: [
      { type: "h2", text: "Pourquoi recalibrer la caméra" },
      {
        type: "p",
        text: "La caméra regarde la route à travers le pare-brise, sous un angle réglé au millimètre. Un nouveau pare-brise, même parfaitement posé, change très légèrement cette position : sans recalibrage, les aides à la conduite peuvent mal estimer les distances ou les lignes. Le détail technique, calibrage statique ou dynamique : [recalibrage ADAS après un changement de pare-brise](/conseils/recalibrage-camera-adas-pare-brise).",
      },
      { type: "h2", text: "Votre voiture a-t-elle une caméra ?" },
      {
        type: "p",
        text: "Regardez derrière le rétroviseur intérieur, côté pare-brise : un boîtier avec une petite lentille signale une caméra. Si votre voiture freine seule devant un obstacle, vous alerte quand vous franchissez une ligne ou affiche les limitations de vitesse, elle en a très probablement une. Indiquez-le dans votre demande : le pare-brise et le recalibrage sont prévus ensemble.",
      },
      { type: "h2", text: "Chez Express PB" },
      {
        type: "p",
        text: "Le recalibrage est fait par nous-mêmes quand c'est possible ; pour les cas plus complexes, un spécialiste partenaire s'en charge. Dans tous les cas, vous le savez avant l'intervention.",
      },
    ],
    faq: [
      {
        q: "Le recalibrage est-il obligatoire après un changement de pare-brise ?",
        a: "Dès que la caméra est fixée au pare-brise, il est nécessaire pour que les aides à la conduite restent fiables. Les constructeurs le prévoient dans leurs procédures de remplacement.",
      },
      {
        q: "Qui fait le recalibrage ?",
        a: "Nous le faisons nous-mêmes quand c'est possible ; pour les interventions plus complexes, nous faisons appel à un spécialiste partenaire.",
      },
    ],
    articles: [
      "recalibrage-camera-adas-pare-brise",
      "homologation-equipements-pare-brise",
      "remplacement-pare-brise-domicile-deroulement",
    ],
    updatedAt: "2026-11-03",
  },
];

export const prestationPath = (p: Prestation) => `/prestations/${p.slug}`;

export function getPrestation(slug: string): Prestation | undefined {
  return prestations.find((p) => p.slug === slug);
}
