import { areasIn } from "@/config/business";
import type { Article } from "./types";

export const bueeGivre: Article = {
  slug: "buee-givre-pare-brise",
  title: "Buée et givre : dégager son pare-brise vite, sans l'abîmer",
  seoTitle: "Buée et givre sur le pare-brise : bons gestes",
  category: "Sécurité",
  description:
    "Air extérieur, climatisation, grattoir en plastique, jamais d'eau chaude : chasser la buée et le givre du pare-brise sans le rayer ni le fissurer.",
  lead:
    "Un matin froid dans l'arrière-pays, une soirée pluvieuse sur la Côte : la buée et le givre tombent toujours quand on est pressé. Quelques gestes suffisent à retrouver la vue sans rayer ni fissurer le verre.",
  publishedAt: "2026-11-06",
  updatedAt: "2026-11-06",
  readingMinutes: 3,
  body: [
    { type: "h2", text: "Avant de partir : tout dégager" },
    {
      type: "p",
      text: "La Sécurité routière demande de nettoyer le pare-brise, les vitres et les rétroviseurs avant le départ, **à l'intérieur comme à l'extérieur**, et de vérifier l'efficacité des essuie-glaces. Un trou gratté dans le givre ne suffit pas : il faut voir de tous les côtés.",
    },
    { type: "h2", text: "Le givre : dégivrage, grattoir en plastique, patience" },
    {
      type: "ul",
      items: [
        "**Démarrez et lancez le dégivrage** du véhicule, sans pousser d'emblée le chauffage au maximum sur un verre glacé.",
        "**Un grattoir en plastique**, jamais un objet qui rayerait le verre.",
        "**Un dégivrant prévu pour les vitres**, en bombe.",
        "**Jamais d'eau chaude** : l'écart de température peut fissurer le pare-brise, surtout s'il porte un impact (voir [le choc thermique](/conseils/pare-brise-chaleur-froid-choc-thermique)).",
        "**Pas d'essuie-glaces sur la glace** : le caoutchouc se fend, et un balai collé par le gel s'abîme si on le force.",
      ],
    },
    {
      type: "p",
      text: "La veille d'une nuit de gel, un carton ou une bâche sur le pare-brise, bras d'essuie-glaces relevés, évite de gratter le lendemain.",
    },
    { type: "h2", text: "La buée : de l'air sec, dirigé sur le verre" },
    {
      type: "p",
      text: "La buée, c'est l'humidité de l'habitacle qui se dépose sur un verre plus froid. Pour la chasser vite :",
    },
    {
      type: "ol",
      items: [
        "**Coupez le recyclage de l'air** : l'air extérieur, plus sec, remplace l'air humide de l'habitacle.",
        "**Mettez la climatisation**, même en hiver : elle assèche l'air.",
        "**Soufflerie au maximum, dirigée vers le pare-brise**, avec la touche de désembuage si le véhicule en a une.",
        "**Entrouvrez une vitre** si la buée résiste, pour évacuer l'air humide.",
      ],
    },
    { type: "h3", text: "Pour qu'elle revienne moins" },
    {
      type: "p",
      text: "Nettoyez régulièrement l'intérieur du pare-brise : la poussière et les traces retiennent les gouttelettes, et un verre propre s'embue moins vite.",
    },
    {
      type: "callout",
      title: "Un impact sur le pare-brise ? Prudence en hiver",
      text: "Le froid du matin, puis l'air chaud du dégivrage : un pare-brise impacté travaille, et l'éclat peut se transformer en fissure. Mieux vaut le faire réparer avant les grands froids : [réparation d'impact à domicile](/prestations/reparation-impact-pare-brise).",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: `Un impact ou une fissure après un matin de gel ? Envoyez une photo sur WhatsApp. Express PB intervient à domicile ou sur votre lieu de travail, ${areasIn}. [Demander une intervention](/rendez-vous)`,
    },
  ],
  faq: [
    {
      q: "Faut-il mettre la climatisation pour enlever la buée en hiver ?",
      a: "Oui : la climatisation assèche l'air. Avec le recyclage coupé et la soufflerie dirigée vers le pare-brise, la buée part plus vite.",
    },
    {
      q: "Peut-on dégivrer son pare-brise à l'eau chaude ?",
      a: "Non : l'écart de température peut fissurer le verre, surtout s'il porte un impact. Un grattoir en plastique, le dégivrage du véhicule ou une bombe dégivrante font le travail.",
    },
    {
      q: "Pourquoi ne pas lancer les essuie-glaces sur le givre ?",
      a: "Le caoutchouc des balais se fend sur la glace, et un balai collé par le gel s'abîme si on le force. Attendez que le verre soit dégivré.",
    },
  ],
  sources: [
    { label: "Sécurité routière — Guide de bonne conduite, 50 conseils", url: "https://www.securite-routiere.gouv.fr/sites/default/files/2019-01/sric_depliant_bonneconduite_2004_05_09_cle5aa11d.pdf" },
    { label: "Touring — Comment désembuer un pare-brise ?", url: "https://www.touring.be/fr/articles/tuto-lutter-contre-pare-brise-embue" },
    { label: "Touring — Hiver : comment dégivrer efficacement votre pare-brise", url: "https://www.touring.be/fr/articles/comment-degivrer-votre-pare-brise" },
    { label: "Touring — Automne : 4 indispensables pour voir et être vu", url: "https://www.touring.be/fr/articles/automne-4-indispensables-pour-voir-et-etre-vu" },
    { label: "Protégez-vous — 8 conseils pour éliminer la buée dans votre pare-brise", url: "https://www.protegez-vous.ca/automobile/buee-parebrise" },
    { label: "Bosch Car Service — Entretien des essuie-glaces en hiver", url: "https://www.boschcarservice.com/lu/fr/nos-services/entretien-essuie-glace/" },
  ],
};
