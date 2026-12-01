import { areasIn } from "@/config/business";
import type { Article } from "./types";

export const essuieGlaces: Article = {
  slug: "essuie-glaces-uses-pare-brise-raye",
  title: "Essuie-glaces usés, pare-brise rayé : quand changer les balais",
  seoTitle: "Essuie-glaces usés : quand changer les balais",
  category: "Sécurité",
  description:
    "Traces, bruit, sauts : les signes qui disent de changer ses balais, au moins une fois par an selon Bosch et Valeo, avant qu'ils ne rayent le pare-brise.",
  lead:
    "Des balais fatigués ne se contentent pas de mal essuyer : en mauvais état, ils peuvent rayer le pare-brise pour de bon. Les surveiller et les changer à temps protège à la fois la vue et le verre.",
  publishedAt: "2026-11-06",
  updatedAt: "2026-11-06",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Au moins une fois par an" },
    {
      type: "p",
      text: "Les fabricants sont d'accord : Valeo recommande d'**inspecter les balais tous les six mois et de les remplacer au moins une fois par an** ; Bosch conseille de les changer tous les 6 à 12 mois, ou dès qu'ils perdent en efficacité. Même peu utilisés, ils s'usent : chaleur, gel, neige et ultraviolets abîment le caoutchouc.",
    },
    {
      type: "p",
      text: "Quand le soleil tape fort une bonne partie de l'année, un coup d'œil au printemps et à l'automne n'est pas de trop.",
    },
    { type: "h2", text: "Les signes qui ne trompent pas" },
    {
      type: "ul",
      items: [
        "**Des traces ou des stries** qui restent après le passage, même sur un pare-brise propre.",
        "**Du bruit** : grincement, couinement, sifflement.",
        "**Des sauts** : le balai broute au lieu de glisser.",
        "**Un caoutchouc coupé, gondolé ou durci.**",
        "**Des zones mal essuyées**, qui gênent la vue sous la pluie.",
      ],
    },
    {
      type: "p",
      text: "Bosch conseille de vérifier ses balais **une fois par mois** : les traces, la régularité du mouvement, l'état de la lame en caoutchouc, et les rayures sur la vitre.",
    },
    { type: "h2", text: "Quand le balai raye le verre" },
    {
      type: "p",
      text: "C'est le risque qu'on oublie : selon Bosch, des essuie-glaces en mauvais état peuvent **rayer le pare-brise de manière irrémédiable**. Une rayure ne se traite pas comme un impact, qu'on remplit de résine : si elle gêne la vue, faites-la regarder, pour savoir si le pare-brise doit être remplacé.",
    },
    { type: "h2", text: "Ce que regarde le contrôle technique" },
    {
      type: "table",
      head: ["Défaut constaté", "Niveau de défaillance"],
      rows: [
        ["Essuie-glace inopérant ou manquant", "Majeure : contre-visite"],
        ["Balai défectueux", "Mineure"],
        ["Balai manquant ou manifestement défectueux", "Majeure : contre-visite"],
        ["Lave-glace qui fonctionne mal", "Mineure"],
        ["Lave-glace inopérant", "Majeure : contre-visite"],
      ],
      caption: "Extraits de l'annexe I de l'arrêté du 18 juin 1991 sur le contrôle technique des véhicules légers.",
    },
    {
      type: "p",
      text: "Un essuie-glace en état de marche et un lave-glace font d'ailleurs partie des équipements obligatoires d'une voiture. Pour les impacts et les fissures, les seuils sont ici : [pare-brise fissuré et contrôle technique](/conseils/pare-brise-fissure-controle-technique).",
    },
    { type: "h2", text: "Faire durer ses balais" },
    {
      type: "ul",
      items: [
        "**Les nettoyer** régulièrement avec un chiffon humide, et le pare-brise avec.",
        "**En hiver, ne pas les actionner sur un pare-brise gelé** : le caoutchouc se fend. Attendez que le verre soit dégivré.",
        "**Ne pas forcer un balai collé par le gel**, et relever les bras la veille d'une nuit froide.",
        "**Un lave-glace antigel** en hiver : un réservoir gelé ne sert à rien.",
      ],
    },
    {
      type: "p",
      text: "Pour dégager la vue par temps froid, voir aussi [buée et givre : les bons gestes](/conseils/buee-givre-pare-brise).",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: `Rayure, impact ou fissure : envoyez une photo sur WhatsApp, on vous dit quoi faire. Réparation et remplacement à domicile ou sur votre lieu de travail, ${areasIn}. [Demander une intervention](/rendez-vous)`,
    },
  ],
  faq: [
    {
      q: "Tous les combien faut-il changer ses essuie-glaces ?",
      a: "Au moins une fois par an selon les fabricants : Valeo recommande une inspection tous les six mois et un remplacement au moins annuel, Bosch un changement tous les 6 à 12 mois. Plus tôt s'ils laissent des traces, font du bruit ou broutent.",
    },
    {
      q: "Des essuie-glaces usés peuvent-ils rayer le pare-brise ?",
      a: "Oui : Bosch prévient que des essuie-glaces en mauvais état peuvent rayer le pare-brise de manière irrémédiable. D'où l'intérêt de les vérifier chaque mois.",
    },
    {
      q: "Un essuie-glace défectueux fait-il rater le contrôle technique ?",
      a: "Un essuie-glace inopérant ou manquant est une défaillance majeure, qui impose une contre-visite. Un balai simplement défectueux est une défaillance mineure.",
    },
  ],
  sources: [
    { label: "Valeo Service — Balais à inspecter tous les six mois, à remplacer au moins une fois par an", url: "https://www.valeoservice.fr/fr/newsroom/en-cas-de-mauvais-temps-faites-confiance-valeo-pour-vous-aider-arriver-bon-port" },
    { label: "Valeo Service — Balais Silencio : l'usure due à la chaleur, au gel et aux UV", url: "https://www.valeoservice.fr/fr/voiture-de-tourisme/essuyage/valeo-silencio" },
    { label: "Bosch Car Service — Changez vos essuie-glaces", url: "https://www.boschcarservice.com/fr/fr/services/vitrage/remplacement-essuie-glaces/" },
    { label: "Bosch — Balais d'essuie-glace : contrôle mensuel et risque de rayure", url: "https://www.boschaftermarket.com/fr/fr/pieces/produits/balais-dessuie-glaces/" },
    { label: "Bosch Car Service — Entretien des essuie-glaces en hiver", url: "https://www.boschcarservice.com/lu/fr/nos-services/entretien-essuie-glace/" },
    { label: "Légifrance — Arrêté du 18 juin 1991, annexe I (contrôle technique des véhicules légers)", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053003556/2026-04-28" },
    { label: "Sécurité routière — Équipements obligatoires en voiture", url: "https://www.securite-routiere.gouv.fr/reglementation-liee-aux-modes-de-deplacements/en-voiture/equipements-obligatoires-en-voiture" },
    { label: "Touring — Hiver : comment dégivrer efficacement votre pare-brise", url: "https://www.touring.be/fr/articles/comment-degivrer-votre-pare-brise" },
  ],
};
