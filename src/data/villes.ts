import { business } from "@/config/business";
import { communes } from "@/data/communes";
import type { FaqItem } from "@/data/faq";

/**
 * Pages « pare-brise à <ville> » (ADR-087).
 *
 * Règle : chaque page dit quelque chose de vrai et de propre à sa ville —
 * quartiers, communes voisines, axes routiers. Ce sont des faits géographiques,
 * pas des promesses : aucun délai, prix ou chiffre propre à une ville n'est
 * annoncé (Express PB ne les a pas donnés). Les engagements viennent de
 * `commitments.ts`, comme partout ailleurs.
 *
 * Une ville n'entre ici que si Express PB y intervient : c'est le cas de toutes
 * les communes du 06, du 83 et du 13 (ADR-074). L'ordre : la proximité du
 * siège de Vence d'abord, puis le Var, puis les Bouches-du-Rhône.
 */

export type Ville = {
  slug: string;
  name: string;
  /** « à Nice », « au Cannet » : la préposition change avec l'article. */
  at: string;
  dept: "06" | "83" | "13";
  deptLabel: string;
  /** Deux à trois phrases propres à la ville. */
  intro: string;
  /** Quartiers et lieux-dits où l'on se rend, tels qu'on les nomme sur place. */
  quartiers: string[];
  /** Communes voisines, toutes desservies elles aussi. */
  voisines: string[];
  /** Le contexte de circulation, d'où viennent la plupart des impacts. */
  route: string;
  /**
   * L'impact sur le pare-brise, vu de cette ville (ADR-120) : où il se prend,
   * ce qui l'aggrave ici, où on vient le réparer. Des repères géographiques,
   * jamais un prix, un délai ou un chiffre.
   */
  impact: string;
  /** Une question que l'on pose vraiment dans cette ville. */
  faq: FaqItem[];
  /** Date du dernier changement de contenu de la page, pour le plan du site (ADR-088). */
  updatedAt?: string;
};

const DEPT = { "06": "Alpes-Maritimes", "83": "Var", "13": "Bouches-du-Rhône" } as const;

/**
 * Pages villes du modèle (Nice, 06/83/13). ⚠️ Zone d'Express PB non fournie :
 * elles ne sont publiées que si `business.zoneProvided` est vrai, et leur
 * contenu devra être réécrit pour la vraie zone.
 */
export const allVilles: Ville[] = [
  {
    slug: "nice",
    name: "Nice",
    at: "à Nice",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "À Nice, trouver un créneau en atelier puis y laisser sa voiture coûte souvent une demi-journée. Express PB fait l'inverse : on vient là où votre véhicule est garé, devant chez vous ou sur le parking de votre travail, et on remplace ou on répare le pare-brise sur place.",
    quartiers: [
      "Vieux-Nice et le port",
      "Cimiez",
      "Libération et Saint-Maurice",
      "Saint-Roch et Riquier",
      "Mont-Boron",
      "Fabron et Magnan",
      "Saint-Isidore et Lingostière",
      "L'Arénas et la plaine du Var",
      "Nice-Nord et Las Planas",
    ],
    voisines: ["Saint-Laurent-du-Var", "Villefranche-sur-Mer", "La Trinité", "Saint-André-de-la-Roche", "Falicon", "Aspremont", "Colomars"],
    route:
      "Entre l'A8, la voie Mathis et la Promenade des Anglais, les gravillons projetés par les véhicules qui précèdent sont la première cause d'impact. Un éclat pris sur la voie rapide s'aggrave vite avec les écarts de température : mieux vaut le faire regarder tôt.",
    impact:
      "À Nice, un impact se prend surtout là où l'on roule vite derrière d'autres véhicules : l'A8, la voie Mathis, la route de Grenoble vers la plaine du Var. L'été, un pare-brise garé en plein soleil sur le port ou le long de la Promenade, puis refroidi d'un coup par la climatisation, travaille fort : c'est souvent là qu'un éclat resté petit pendant des semaines part en fissure. Tant qu'il tient sous une pièce de 2 € et qu'il n'est pas devant vos yeux, on le répare sur place : dans votre rue, sur votre parking de résidence ou celui de votre bureau, à l'Arénas comme à Cimiez.",
    faq: [
      {
        q: "Intervenez-vous partout à Nice, y compris dans les quartiers où le stationnement est difficile ?",
        a: "Oui, dans tous les quartiers de Nice. Dites-nous où le véhicule est stationné (rue, parking de résidence, parking d'entreprise) : on vérifie avec vous, avant de venir, que l'intervention peut s'y faire.",
      },
    ],
  },
  {
    slug: "vence",
    name: "Vence",
    at: "à Vence",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Vence, c'est chez nous : le siège d'Express PB y est installé. Que vous habitiez la cité historique ou les hauteurs, on intervient chez vous pour réparer un impact ou remplacer votre pare-brise, sans que vous ayez à descendre sur la côte.",
    quartiers: ["La cité historique", "Le centre-ville", "Les quartiers résidentiels des hauteurs", "Le col de Vence et la route des crêtes"],
    voisines: ["Saint-Paul-de-Vence", "Tourrettes-sur-Loup", "Saint-Jeannet", "La Gaude", "Cagnes-sur-Mer", "La Colle-sur-Loup", "Coursegoules"],
    route:
      "Routes de montagne, lacets et gravillons sur les routes de l'arrière-pays : les impacts y sont fréquents, et un pare-brise fragilisé souffre des écarts de température entre la côte et les hauteurs.",
    impact:
      "À Vence, les impacts viennent souvent des routes de l'arrière-pays : la route de Grasse par Tourrettes-sur-Loup, la montée du col de Vence, la descente vers Cagnes. Les nuits y sont plus fraîches que sur le littoral : un éclat pris en journée peut s'étendre au petit matin, quand on dégivre ou qu'on chauffe l'habitacle. Notre siège est sur place : on vient réparer l'impact chez vous, sans que vous ayez à descendre sur la côte.",
    faq: [
      {
        q: "Vous êtes basés à Vence : intervenez-vous aussi dans les villages autour ?",
        a: "Oui. Saint-Paul-de-Vence, Tourrettes-sur-Loup, Saint-Jeannet, La Gaude, Coursegoules et toutes les communes du 06 : on se déplace chez vous ou sur votre lieu de travail.",
      },
    ],
  },
  {
    slug: "cagnes-sur-mer",
    name: "Cagnes-sur-Mer",
    at: "à Cagnes-sur-Mer",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Du Haut-de-Cagnes au Cros-de-Cagnes, on vient réparer ou remplacer votre pare-brise là où vous êtes. Vous n'avez ni atelier à trouver ni voiture à déposer : l'intervention se fait devant chez vous ou au travail.",
    quartiers: ["Le Haut-de-Cagnes", "Le Cros-de-Cagnes", "Le centre-ville", "Le quartier de l'hippodrome", "Les collines"],
    voisines: ["Villeneuve-Loubet", "Saint-Laurent-du-Var", "La Colle-sur-Loup", "Saint-Paul-de-Vence", "Vence", "La Gaude"],
    route:
      "Entre le bord de mer et l'A8 toute proche, Cagnes est un carrefour de circulation. Les éclats de gravillons y sont courants : un impact traité tôt se répare souvent, là où une fissure impose le remplacement.",
    impact:
      "À Cagnes-sur-Mer, on roule entre l'A8, l'avenue de Nice et le bord de mer : des axes chargés, où un gravillon part vite. Un impact se répare quand il est petit, loin du bord et hors du champ de vision ; devant le conducteur ou déjà fissuré, c'est le pare-brise qu'on change. Envoyez la photo : on vous répond avant de venir, au Cros-de-Cagnes, au Haut-de-Cagnes ou sur le parking de votre travail.",
    faq: [
      {
        q: "Pouvez-vous intervenir à Cagnes-sur-Mer pendant que je suis au travail ?",
        a: "Oui. Si votre employeur l'accepte, on intervient sur le parking de votre entreprise : vous gardez votre journée, on s'occupe du pare-brise.",
      },
    ],
  },
  {
    slug: "saint-laurent-du-var",
    name: "Saint-Laurent-du-Var",
    at: "à Saint-Laurent-du-Var",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "À l'embouchure du Var, entre Nice et Cagnes, Saint-Laurent-du-Var est à deux pas de notre siège de Vence. On vient y réparer votre impact ou remplacer votre pare-brise, à domicile ou sur votre lieu de travail.",
    quartiers: ["Le centre-ville", "Le port", "Cap 3000 et le bord de mer", "Les Pugets", "Montaleigne", "Les collines"],
    voisines: ["Nice", "Cagnes-sur-Mer", "Saint-Jeannet", "La Gaude"],
    route:
      "Entre l'A8, la sortie de Nice et les grands axes vers l'aéroport, le trafic est dense et les projections de gravillons fréquentes. Un éclat dans le champ de vision du conducteur se traite sans attendre.",
    impact:
      "À Saint-Laurent-du-Var, l'échangeur de l'A8, la route du bord de mer et les accès à Cap 3000 concentrent le trafic, poids lourds compris. C'est dans ces files serrées qu'un gravillon atteint le pare-brise. Sur un parking découvert, le verre chauffe au soleil : mieux vaut faire regarder l'éclat avant l'été. On le répare là où la voiture est garée, y compris sur le parking de votre entreprise.",
    faq: [
      {
        q: "Intervenez-vous à Saint-Laurent-du-Var le week-end ?",
        a: "Oui : Express PB est disponible 7 jours sur 7, de 8 h à 20 h. Le créneau se fixe ensemble, selon la disponibilité des pièces.",
      },
    ],
  },
  {
    slug: "antibes",
    name: "Antibes",
    at: "à Antibes",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "À Antibes comme à Juan-les-Pins, on se déplace pour remplacer ou réparer votre pare-brise : chez vous, à la marina, ou sur votre lieu de travail à Sophia Antipolis. Vous continuez votre journée, on s'occupe du vitrage.",
    quartiers: ["Le Vieil Antibes", "Juan-les-Pins", "Le Cap d'Antibes", "La Fontonne", "Les Semboules", "Sophia Antipolis (partie antiboise)"],
    voisines: ["Vallauris", "Biot", "Villeneuve-Loubet", "Valbonne", "Golfe-Juan"],
    route:
      "Entre l'A8, la route du bord de mer et les trajets quotidiens vers Sophia Antipolis, beaucoup de kilomètres et autant d'occasions de prendre un gravillon. Un impact se répare tant qu'il est petit et loin des bords.",
    impact:
      "Entre Antibes et Sophia Antipolis, beaucoup font chaque jour la route de Grasse ou l'A8 : c'est sur ces trajets que l'on prend un éclat. Bonne nouvelle pour ceux qui travaillent à la technopole : une réparation d'impact se fait sur le parking de l'entreprise, pendant la journée, si elle l'accepte. À Juan-les-Pins, à la Fontonne ou au Cap, on vient devant chez vous.",
    faq: [
      {
        q: "Pouvez-vous intervenir sur mon lieu de travail à Sophia Antipolis ?",
        a: "Oui, si votre entreprise l'accepte : on intervient sur le parking pendant votre journée. Dites-le-nous à la demande, on vérifie l'accès avec vous.",
      },
    ],
  },
  {
    slug: "cannes",
    name: "Cannes",
    at: "à Cannes",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "De la Croisette à La Bocca, on vient réparer un impact ou remplacer votre pare-brise sur place. Pas de centre à rejoindre dans la circulation cannoise : on intervient devant chez vous ou sur le parking de votre travail.",
    quartiers: ["Le Suquet", "La Croisette et le centre", "La Bocca", "La Californie", "La Croix-des-Gardes", "Ranguin", "La Frayère"],
    voisines: ["Le Cannet", "Mandelieu-la-Napoule", "Mougins", "Vallauris"],
    route:
      "Entre l'A8, la pénétrante vers Grasse et le bord de mer, les axes cannois sont chargés toute l'année. Les gravillons projetés restent la cause la plus courante des impacts.",
    impact:
      "À Cannes, l'A8, le boulevard du Midi et la pénétrante vers Grasse voient passer beaucoup d'utilitaires et de véhicules de chantier. Un impact pris là se répare tant qu'il est petit ; il s'aggrave vite quand la voiture dort dehors, au soleil de La Bocca ou de la Croisette. On vient le réparer sur place, dans votre rue ou sur votre parking, sans vous faire traverser la ville.",
    faq: [
      {
        q: "Intervenez-vous à Cannes La Bocca ?",
        a: "Oui, comme dans tous les quartiers de Cannes. La Bocca, Ranguin, La Frayère, le Suquet : on se déplace partout.",
      },
    ],
  },
  {
    slug: "le-cannet",
    name: "Le Cannet",
    at: "au Cannet",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Sur les hauteurs de Cannes, Le Cannet est desservi comme toutes les communes du 06 : on vient chez vous réparer votre impact ou poser un pare-brise neuf, sans que vous ayez à descendre en ville.",
    quartiers: ["Le centre et la rue Saint-Sauveur", "Rocheville", "Les quartiers résidentiels des collines"],
    voisines: ["Cannes", "Mougins", "Vallauris", "Mandelieu-la-Napoule"],
    route:
      "Entre l'A8 et les routes en pente vers Cannes, un pare-brise impacté souffre des vibrations et des écarts de température. Un éclat se répare d'autant mieux qu'il est traité tôt.",
    impact:
      "Au Cannet, les rues en pente et les ralentisseurs font travailler un pare-brise déjà touché : chaque secousse tire sur l'éclat. Plus il est traité tôt, plus il a de chances de se réparer plutôt que d'imposer un remplacement. On monte jusqu'à Rocheville et dans les collines : l'injection de résine se fait devant chez vous.",
    faq: [
      {
        q: "Combien de temps dure un remplacement de pare-brise au Cannet ?",
        a: "Comme partout : 2 à 3 h, selon le véhicule et le recalibrage éventuel de la caméra d'aide à la conduite. On intervient chez vous, vous n'avez rien à déplacer.",
      },
    ],
  },
  {
    slug: "grasse",
    name: "Grasse",
    at: "à Grasse",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "À Grasse et dans ses hameaux, on se déplace pour réparer ou remplacer votre pare-brise. Plascassier, Magagnosc, le Plan de Grasse : vous restez chez vous, on vient avec le matériel.",
    quartiers: ["Le centre historique", "Saint-Jacques", "Le Plan de Grasse", "Plascassier", "Magagnosc", "Saint-Antoine"],
    voisines: ["Mouans-Sartoux", "Peymeinade", "Châteauneuf-Grasse", "Auribeau-sur-Siagne", "Pégomas", "Cabris"],
    route:
      "Entre la pénétrante Cannes-Grasse et les routes qui montent vers l'arrière-pays, les gravillons et les écarts de température mettent les pare-brise à l'épreuve. Un impact non traité peut s'étendre en fissure.",
    impact:
      "À Grasse, on change d'altitude en quelques minutes : de la pénétrante au centre historique, puis vers Magagnosc ou la route Napoléon. Ces écarts de température, ajoutés aux gravillons des routes de l'arrière-pays, expliquent qu'un impact y devienne vite une fissure. S'il est encore petit et loin du bord, on le répare chez vous, au Plan de Grasse comme à Plascassier.",
    faq: [
      {
        q: "Vous déplacez-vous dans les hameaux de Grasse ?",
        a: "Oui : Plascassier, Magagnosc, le Plan de Grasse, Saint-Antoine et tout le territoire de Grasse, comme le reste du 06.",
      },
    ],
  },
  {
    slug: "menton",
    name: "Menton",
    at: "à Menton",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Jusqu'à la frontière italienne, Menton est dans notre zone. On vient réparer votre impact ou remplacer votre pare-brise chez vous, de Garavan à Careï, sans que vous ayez à prendre l'autoroute.",
    quartiers: ["Le centre-ville", "La vieille ville", "Garavan", "Careï", "Le Borrigo"],
    voisines: ["Roquebrune-Cap-Martin", "Gorbio", "Sainte-Agnès", "Castellar"],
    route:
      "Entre l'A8, ses tunnels et ses viaducs, et les corniches vers Monaco, les trajets sont nombreux et les gravillons aussi. Un éclat dans le champ de vision se fait regarder sans attendre.",
    impact:
      "À Menton, un impact se prend souvent sur l'A8, entre tunnels et viaducs, où les camions sont nombreux vers l'Italie. Le bord de mer ajoute le sel et le soleil : un éclat ouvert s'encrasse, et se répare moins bien. Protégez-le d'un ruban adhésif transparent et envoyez-nous la photo : on vient le réparer à Garavan, à Careï ou au Borrigo.",
    faq: [
      {
        q: "Menton est loin de Vence : intervenez-vous vraiment chez moi ?",
        a: "Oui. Toutes les communes du 06 sont dans notre zone d'intervention, Menton comme les autres. Le créneau se fixe ensemble, en moyenne sous 48 h selon les pièces.",
      },
    ],
  },
  /* ── Ajoutées le 2026-11-03 (ADR-088) : villes de plus de 10 000 habitants
        ou voisines du siège, chacune avec ses propres repères. ───────────── */
  {
    slug: "carros",
    name: "Carros",
    at: "à Carros",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Carros est à quelques kilomètres de notre siège de Vence. Au village, à Carros-le-Neuf ou dans la zone industrielle, on vient réparer votre impact ou remplacer votre pare-brise là où votre véhicule est garé.",
    quartiers: ["Le vieux village", "Carros-le-Neuf", "La zone industrielle", "Les quartiers résidentiels"],
    voisines: ["Gattières", "Le Broc", "Saint-Jeannet", "La Gaude", "Vence", "Colomars"],
    route:
      "La route de la vallée du Var et le trafic de la zone industrielle, poids lourds compris, projettent beaucoup de gravillons. Un éclat pris sur ces axes se répare tant qu'il reste petit.",
    impact:
      "À Carros, le va-et-vient des poids lourds de la zone industrielle et la route de la vallée du Var projettent beaucoup de gravillons. Si vous y travaillez, une réparation d'impact se fait sur le parking de l'entreprise, pendant votre journée, avec son accord. Au village ou à Carros-le-Neuf, on passe chez vous : Vence est juste à côté.",
    faq: [
      {
        q: "Intervenez-vous dans la zone industrielle de Carros ?",
        a: "Oui, sur le parking de votre entreprise si elle l'accepte : vous gardez votre journée de travail, on s'occupe du pare-brise.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "villeneuve-loubet",
    name: "Villeneuve-Loubet",
    at: "à Villeneuve-Loubet",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Entre Cagnes-sur-Mer et Antibes, Villeneuve-Loubet est sur notre route de tous les jours. Du vieux village à la Marina Baie des Anges, on intervient chez vous ou au travail.",
    quartiers: ["Le vieux village", "La Marina Baie des Anges", "Le bord de mer", "Les collines"],
    voisines: ["Cagnes-sur-Mer", "Antibes", "Biot", "La Colle-sur-Loup", "Roquefort-les-Pins"],
    route:
      "L'A8 et la route du bord de mer entre Nice et Antibes traversent la commune : beaucoup de trafic, beaucoup de gravillons. Un impact se fait regarder avant que la chaleur ne le fasse fissurer.",
    impact:
      "À Villeneuve-Loubet, l'A8 et la route du bord de mer se longent sur quelques kilomètres : un éclat s'y prend à l'aller comme au retour. Les parkings découverts de la Marina et du bord de mer chauffent fort en été, ce qui n'arrange pas un pare-brise touché. Photo à l'appui, on vous dit si l'impact se répare, puis on vient le faire sur place.",
    faq: [
      {
        q: "Intervenez-vous à la Marina Baie des Anges ?",
        a: "Oui. Indiquez-nous où le véhicule est stationné (parking de résidence, place extérieure) : on vérifie avec vous, avant de venir, que l'intervention peut s'y faire.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "mougins",
    name: "Mougins",
    at: "à Mougins",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Au vieux village, à Mougins-le-Haut ou près de Sophia Antipolis, on vient réparer ou remplacer votre pare-brise sur place. Vous n'avez pas à descendre à Cannes pour trouver un atelier.",
    quartiers: ["Le vieux village", "Mougins-le-Haut", "Tournamy", "Saint-Basile", "Le Val de Mougins"],
    voisines: ["Le Cannet", "Cannes", "Mouans-Sartoux", "Valbonne", "Vallauris", "Grasse"],
    route:
      "La pénétrante Cannes-Grasse, l'A8 toute proche et les trajets vers Sophia Antipolis font de Mougins une commune où l'on roule beaucoup. Un éclat sur ces axes rapides se traite sans attendre.",
    impact:
      "À Mougins, la pénétrante Cannes-Grasse et les accès à l'A8 se prennent à bonne allure : c'est là qu'un gravillon marque le pare-brise. Si vous travaillez à Sophia Antipolis ou dans un parc d'activités, l'impact se répare sur le parking, pendant vos heures de bureau, avec l'accord de l'entreprise. À Mougins-le-Haut ou au Val de Mougins, on vient chez vous.",
    faq: [
      {
        q: "Pouvez-vous intervenir sur le parking de mon entreprise à Sophia Antipolis ?",
        a: "Oui, si votre entreprise l'accepte. Sophia Antipolis s'étend sur plusieurs communes, dont Mougins, Valbonne, Biot, Antibes et Vallauris : toutes sont desservies.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "vallauris",
    name: "Vallauris",
    at: "à Vallauris",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "Des hauteurs de Vallauris au port de Golfe-Juan, on vient réparer votre impact ou remplacer votre pare-brise chez vous. Pas d'atelier à chercher entre Cannes et Antibes.",
    quartiers: ["Le centre de Vallauris", "Golfe-Juan", "Le port de Golfe-Juan", "Les collines"],
    voisines: ["Antibes", "Cannes", "Le Cannet", "Mougins", "Valbonne"],
    route:
      "Entre le bord de mer de Golfe-Juan, la route vers Cannes et Antibes et la montée vers les hauteurs, les trajets courts s'enchaînent. Un impact placé près du bord se fissure vite : faites-le voir tôt.",
    impact:
      "À Vallauris et à Golfe-Juan, les trajets sont courts mais répétés, entre le bord de mer et la montée vers les collines. Un impact près du bord du pare-brise est le plus fragile : c'est là que le verre travaille le plus, et les rues en pente n'aident pas. Envoyez une photo avec une pièce de monnaie à côté : on vous dit s'il se répare, et on vient le faire devant chez vous.",
    faq: [
      {
        q: "Intervenez-vous à Golfe-Juan ?",
        a: "Oui : Golfe-Juan fait partie de la commune de Vallauris, et toutes les communes du 06 sont dans notre zone d'intervention.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "mandelieu-la-napoule",
    name: "Mandelieu-la-Napoule",
    at: "à Mandelieu-la-Napoule",
    dept: "06",
    deptLabel: DEPT["06"],
    intro:
      "À l'ouest de Cannes, au pied de l'Estérel, on vient à Mandelieu-la-Napoule réparer votre impact ou remplacer votre pare-brise. Au centre, à La Napoule ou à Capitou, l'intervention se fait sur place.",
    quartiers: ["Le centre de Mandelieu", "La Napoule", "Capitou", "Minelle", "Le bord de mer"],
    voisines: ["Cannes", "Théoule-sur-Mer", "Pégomas", "La Roquette-sur-Siagne"],
    route:
      "L'A8 passe à Mandelieu juste avant de franchir l'Estérel, et la route du bord de mer file vers Théoule : deux axes très fréquentés où les gravillons ne manquent pas.",
    impact:
      "À Mandelieu-la-Napoule, l'A8 aborde la montée de l'Estérel : les camions y roulent en file, et les gravillons volent. Un éclat pris sur ce tronçon se répare s'il est petit et hors du champ de vision ; sinon, le pare-brise se remplace, chez vous aussi. De Capitou à La Napoule, on intervient là où la voiture est garée.",
    faq: [
      {
        q: "Intervenez-vous à Théoule-sur-Mer ?",
        a: "Oui. Théoule-sur-Mer, comme toutes les communes du 06, fait partie de notre zone d'intervention.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "frejus",
    name: "Fréjus",
    at: "à Fréjus",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "Dans le Var, Fréjus fait partie de notre zone d'intervention. De Fréjus-Plage à Saint-Aygulf, on vient remplacer ou réparer votre pare-brise à domicile ou sur votre lieu de travail.",
    quartiers: ["Le centre historique", "Fréjus-Plage", "Port-Fréjus", "Saint-Aygulf", "La Tour de Mare"],
    voisines: ["Saint-Raphaël", "Puget-sur-Argens", "Roquebrune-sur-Argens", "Les Adrets-de-l'Estérel"],
    route:
      "Entre l'A8 et la route du littoral, la circulation estivale multiplie les trajets et les projections de gravillons. Un impact traité tôt évite souvent le remplacement.",
    impact:
      "À Fréjus, la circulation gonfle en été entre l'A8, la DN7 et le bord de mer : plus de véhicules, plus de gravillons, et un soleil qui chauffe le verre toute la journée. C'est cette combinaison qui transforme un petit éclat en fissure. Faites-le regarder avant les grosses chaleurs : on vient le réparer à Fréjus-Plage, à Saint-Aygulf ou à la Tour de Mare.",
    faq: [
      {
        q: "Intervenez-vous à Saint-Aygulf ?",
        a: "Oui : Saint-Aygulf fait partie de Fréjus, et toutes les communes du Var sont dans notre zone.",
      },
    ],
  },
  {
    slug: "saint-raphael",
    name: "Saint-Raphaël",
    at: "à Saint-Raphaël",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "Au pied de l'Estérel, on se déplace à Saint-Raphaël pour réparer votre impact ou remplacer votre pare-brise. Boulouris, Agay, Valescure : l'intervention se fait chez vous.",
    quartiers: ["Le centre-ville", "Boulouris", "Agay", "Le Dramont", "Valescure", "Santa Lucia"],
    voisines: ["Fréjus", "Puget-sur-Argens", "Les Adrets-de-l'Estérel"],
    route:
      "La corniche de l'Estérel et l'A8 voient passer beaucoup de véhicules, et les routes sinueuses du massif n'épargnent pas les pare-brise. Un éclat se répare tant qu'il reste petit et loin des bords.",
    impact:
      "À Saint-Raphaël, les routes de l'Estérel sont étroites et bordées de roche : les éclats de pierre et les gravillons y sont courants. Un impact se répare quand il reste petit et loin du joint ; sur une route sinueuse, les vibrations le font vite évoluer. De Valescure à Agay, on vient le traiter sur place.",
    faq: [
      {
        q: "Vous déplacez-vous jusqu'à Agay ?",
        a: "Oui. Agay, le Dramont, Boulouris et tout Saint-Raphaël sont dans notre zone d'intervention, comme tout le Var.",
      },
    ],
  },
  {
    slug: "toulon",
    name: "Toulon",
    at: "à Toulon",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "À Toulon, du Mourillon au Pont-du-Las, on vient réparer ou remplacer votre pare-brise là où est votre véhicule. Vous n'avez pas à traverser la ville pour rejoindre un atelier.",
    quartiers: ["Le centre et la Haute Ville", "Le Mourillon", "Le Pont-du-Las", "Saint-Jean-du-Var", "La Rode", "Le Cap Brun"],
    voisines: ["La Seyne-sur-Mer", "La Valette-du-Var", "La Garde", "Six-Fours-les-Plages", "Ollioules"],
    route:
      "Entre l'A50 vers Marseille, l'A57 vers l'est et la traversée de la ville, les Toulonnais roulent beaucoup. Les gravillons projetés restent la première cause d'impact.",
    impact:
      "À Toulon, le tunnel, l'A50 et l'A57 se parcourent pare-chocs contre pare-chocs aux heures de pointe : la distance manque, et un gravillon projeté par le véhicule de devant arrive droit sur le pare-brise. Tant que l'éclat est petit et hors de votre champ de vision, une réparation suffit. On la fait au Mourillon, au Pont-du-Las ou sur le parking de votre travail.",
    faq: [
      {
        q: "Intervenez-vous à La Seyne-sur-Mer et à La Valette-du-Var ?",
        a: "Oui. Toutes les communes du Var sont desservies : La Seyne, La Valette, La Garde, Six-Fours et les autres.",
      },
    ],
  },
  {
    slug: "la-seyne-sur-mer",
    name: "La Seyne-sur-Mer",
    at: "à La Seyne-sur-Mer",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "De l'autre côté de la rade de Toulon, on vient à La Seyne-sur-Mer réparer votre impact ou remplacer votre pare-brise. Tamaris, Les Sablettes, Mar Vivo : vous restez où vous êtes.",
    quartiers: ["Le centre-ville", "Tamaris", "Les Sablettes", "Mar Vivo", "Balaguier", "Berthe"],
    voisines: ["Toulon", "Six-Fours-les-Plages", "Saint-Mandrier-sur-Mer", "Ollioules", "Sanary-sur-Mer"],
    route:
      "L'A50 relie La Seyne à Toulon et à Marseille, et la circulation vers la presqu'île de Saint-Mandrier est dense en saison. Un éclat pris sur la voie rapide se répare s'il reste petit.",
    impact:
      "À La Seyne-sur-Mer, l'A50 et les accès au port voient passer beaucoup de camions. Un impact pris là mérite un coup d'œil rapide : l'air marin et la poussière encrassent l'éclat, et la résine tient mieux sur un impact propre. Collez un ruban adhésif transparent dessus et envoyez-nous la photo : on vient aux Sablettes, à Tamaris ou à Berthe.",
    faq: [
      {
        q: "Intervenez-vous aux Sablettes et à Tamaris ?",
        a: "Oui. Tous les quartiers de La Seyne-sur-Mer sont desservis, comme toutes les communes du Var.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "hyeres",
    name: "Hyères",
    at: "à Hyères",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "Du centre-ville à la presqu'île de Giens, on vient à Hyères réparer votre impact ou remplacer votre pare-brise, à domicile ou sur votre lieu de travail.",
    quartiers: ["Le centre-ville et la vieille ville", "L'Ayguade", "Le port", "Costebelle", "La Capte", "La presqu'île de Giens"],
    voisines: ["La Crau", "Carqueiranne", "La Londe-les-Maures", "Le Pradet", "La Garde"],
    route:
      "L'A570 relie Hyères à Toulon et à l'A57, et la route de la presqu'île est très fréquentée l'été. Entre chaleur et gravillons, un impact a vite fait de s'étendre.",
    impact:
      "À Hyères, la route de la presqu'île de Giens et l'A570 sont chargées dès les beaux jours, et les parkings de bord de mer laissent les voitures en plein soleil. Un pare-brise touché supporte mal ce régime : un éclat peut s'étendre en une après-midi de chaleur. S'il est encore petit, on le répare à domicile, de Costebelle à l'Ayguade.",
    faq: [
      {
        q: "Intervenez-vous sur la presqu'île de Giens ?",
        a: "Oui : Giens fait partie de la commune d'Hyères. Indiquez-nous où le véhicule est stationné, on vérifie avec vous l'accès avant de venir.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "draguignan",
    name: "Draguignan",
    at: "à Draguignan",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "Dans le centre-Var, Draguignan et les villages de la Dracénie font partie de notre zone. On vient réparer ou remplacer votre pare-brise chez vous ou au travail.",
    quartiers: ["Le centre historique", "Le centre-ville", "Les quartiers résidentiels", "Les zones d'activités"],
    voisines: ["Trans-en-Provence", "Les Arcs", "Flayosc", "Figanières", "Lorgues", "Le Muy"],
    route:
      "La route qui rejoint l'A8 au Muy et les routes de l'arrière-pays varois, souvent gravillonnées, sont les premières causes d'impact. Les écarts de température entre matin et après-midi font le reste.",
    impact:
      "Autour de Draguignan, les routes de l'arrière-pays varois sont souvent gravillonnées : après des travaux de chaussée, les impacts se multiplient. L'écart de température entre le matin et l'après-midi fait ensuite travailler l'éclat. On vient le réparer chez vous ou sur votre lieu de travail avant qu'il ne fissure.",
    faq: [
      {
        q: "Intervenez-vous dans les villages autour de Draguignan ?",
        a: "Oui. Trans-en-Provence, Les Arcs, Flayosc, Lorgues et toutes les communes du Var sont dans notre zone d'intervention.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  /* ── Ajoutée le 2026-11-09 (ADR-120) : recherche mesurée (« pare brise
        brignoles », 140 recherches par mois). ─────────────────────────────── */
  {
    slug: "brignoles",
    name: "Brignoles",
    at: "à Brignoles",
    dept: "83",
    deptLabel: DEPT["83"],
    intro:
      "Au cœur du Var, Brignoles fait partie de notre zone d'intervention. Du centre ancien à la zone d'activités de Nicopolis, on vient réparer un impact ou remplacer votre pare-brise là où votre véhicule est garé, chez vous ou au travail.",
    quartiers: ["Le centre ancien", "La zone d'activités de Nicopolis", "La zone industrielle des Consacs", "Les quartiers résidentiels"],
    voisines: ["Le Val", "Tourves", "La Celle", "Camps-la-Source", "Cabasse", "Flassans-sur-Issole", "Garéoult"],
    route:
      "Brignoles est sur l'A8, à mi-chemin entre Aix-en-Provence et Fréjus, et sur l'ancienne nationale 7. Beaucoup de trajets longs et de poids lourds : un éclat pris sur l'autoroute se fait regarder avant qu'il ne s'étende.",
    impact:
      "À Brignoles, la plupart des trajets passent par l'A8 ou la DN7 : c'est à vitesse soutenue, derrière un camion, que l'on prend un gravillon. Dans le centre Var, les matins sont plus froids que sur le littoral : un impact laissé tel quel peut fissurer au dégivrage. Tant qu'il est petit et loin du bord, on le répare sur place, chez vous ou sur le parking de votre entreprise à Nicopolis.",
    faq: [
      {
        q: "Vous déplacez-vous jusqu'à Brignoles et dans les villages autour ?",
        a: "Oui. Brignoles, Le Val, Tourves, La Celle, Camps-la-Source et toutes les communes du Var sont dans notre zone d'intervention. Le créneau se fixe ensemble, selon la disponibilité des pièces.",
      },
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "marseille",
    name: "Marseille",
    at: "à Marseille",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Dans les seize arrondissements de Marseille, on se déplace pour remplacer ou réparer votre pare-brise. Du Vieux-Port aux quartiers nord, l'intervention se fait chez vous ou sur votre lieu de travail.",
    quartiers: ["Le Vieux-Port et le centre", "La Joliette", "Castellane et le Prado", "La Pointe-Rouge", "Les quartiers nord", "Les quartiers est"],
    voisines: ["Aubagne", "Allauch", "Plan-de-Cuques", "Les Pennes-Mirabeau", "Septèmes-les-Vallons", "Cassis"],
    route:
      "Entre l'A7, l'A50 et l'A55, Marseille est traversée par des axes très chargés. Les projections de gravillons y sont fréquentes, et un impact dans le champ de vision se traite sans attendre.",
    impact:
      "À Marseille, l'A7, l'A50, l'A55 et la L2 se roulent serré : la distance de sécurité se réduit, et les gravillons arrivent sur le pare-brise. Un impact dans le champ de vision du conducteur ne se répare pas, il impose le remplacement ; ailleurs sur le verre, s'il est petit, la résine suffit. On intervient dans tous les arrondissements, là où le véhicule peut stationner.",
    faq: [
      {
        q: "Intervenez-vous dans tous les arrondissements de Marseille ?",
        a: "Oui, du 1er au 16e arrondissement, comme dans toutes les communes des Bouches-du-Rhône.",
      },
    ],
  },
  {
    slug: "aix-en-provence",
    name: "Aix-en-Provence",
    at: "à Aix-en-Provence",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "À Aix-en-Provence et dans ses villages, on vient réparer votre impact ou remplacer votre pare-brise. Les Milles, Puyricard, Luynes, le Jas de Bouffan : vous restez où vous êtes.",
    quartiers: ["Le centre et le cours Mirabeau", "Le Jas de Bouffan", "Les Milles", "Puyricard", "Luynes", "Encagnane"],
    voisines: ["Venelles", "Éguilles", "Le Tholonet", "Meyreuil", "Bouc-Bel-Air", "Gardanne"],
    route:
      "Au croisement de l'A8 et de l'A51, Aix voit passer beaucoup de trajets quotidiens. Un éclat pris sur l'autoroute se répare tant qu'il est petit : au-delà, le remplacement s'impose.",
    impact:
      "À Aix-en-Provence, l'A8 et l'A51 portent les trajets quotidiens vers Marseille, les Milles ou la Duranne : c'est à vitesse d'autoroute que l'on prend un éclat. L'hiver y est plus froid que sur la côte : un impact laissé tel quel peut fissurer un matin de gel, au moment du dégivrage. On vient le réparer sur le parking de votre entreprise ou devant chez vous.",
    faq: [
      {
        q: "Intervenez-vous dans la zone d'activité des Milles ?",
        a: "Oui. Les Milles font partie d'Aix-en-Provence : on peut intervenir sur le parking de votre entreprise, si elle l'accepte.",
      },
    ],
  },
  {
    slug: "aubagne",
    name: "Aubagne",
    at: "à Aubagne",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "À l'est de Marseille, on vient à Aubagne réparer votre impact ou remplacer votre pare-brise. Au centre-ville comme dans la zone des Paluds, l'intervention se fait là où est votre véhicule.",
    quartiers: ["Le centre-ville", "La zone d'activités des Paluds", "Le Charrel", "La Tourtelle", "Les quartiers résidentiels"],
    voisines: ["Marseille", "La Penne-sur-Huveaune", "Gémenos", "Roquevaire", "Carnoux-en-Provence", "Cuges-les-Pins"],
    route:
      "L'A50 vers Toulon et l'A52 vers Aix se croisent à Aubagne : un trafic de poids lourds et de trajets quotidiens qui projette beaucoup de gravillons.",
    impact:
      "À Aubagne, l'échangeur entre l'A50 et l'A52 et la zone des Paluds concentrent les poids lourds : les éclats de gravillons y sont fréquents. Si vous travaillez aux Paluds, la réparation d'un impact se fait sur le parking, pendant la journée, avec l'accord de votre entreprise. Sinon, on vient à votre domicile.",
    faq: [
      {
        q: "Intervenez-vous dans la zone des Paluds ?",
        a: "Oui, sur le parking de votre entreprise si elle l'accepte : on remplace ou on répare le pare-brise pendant votre journée de travail.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "la-ciotat",
    name: "La Ciotat",
    at: "à La Ciotat",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Entre Cassis et le Var, on vient à La Ciotat réparer votre impact ou remplacer votre pare-brise. Du Vieux-Port au Liouquet, vous n'avez pas à prendre la route pour Marseille.",
    quartiers: ["Le centre-ville et le Vieux-Port", "Saint-Jean", "Le Liouquet", "La zone d'activités Athélia"],
    voisines: ["Ceyreste", "Cassis", "Roquefort-la-Bédoule", "Carnoux-en-Provence"],
    route:
      "L'A50 relie La Ciotat à Marseille et à Toulon, et la route du littoral est très fréquentée l'été. Un éclat pris sur l'autoroute se répare tant qu'il reste petit et loin du bord.",
    impact:
      "À La Ciotat, on prend surtout un impact sur l'A50, vers Marseille ou vers Toulon. Le mistral, lui, pousse sable et poussière sur le verre : un éclat ouvert s'encrasse vite, ce qui gêne la réparation. Protégez-le et envoyez-nous une photo : on intervient au centre, à Saint-Jean ou dans la zone Athélia.",
    faq: [
      {
        q: "Intervenez-vous dans la zone Athélia ?",
        a: "Oui, sur le parking de votre entreprise si elle l'accepte, comme partout dans les Bouches-du-Rhône.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "martigues",
    name: "Martigues",
    at: "à Martigues",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Autour de l'étang de Berre, Martigues fait partie de notre zone. De l'Île à Ferrières, de Jonquières à Carro, on vient réparer ou remplacer votre pare-brise chez vous ou au travail.",
    quartiers: ["L'Île", "Ferrières", "Jonquières", "Lavéra", "Carro", "La Couronne"],
    voisines: ["Port-de-Bouc", "Châteauneuf-les-Martigues", "Saint-Mitre-les-Remparts", "Sausset-les-Pins"],
    route:
      "L'A55 et son viaduc, les accès à la zone industrielle et la route de la Côte Bleue : beaucoup de trajets et de poids lourds, donc beaucoup d'éclats sur les pare-brise.",
    impact:
      "À Martigues, les camions de Lavéra et de la zone industrielle partagent l'A55 avec les trajets du quotidien : les projections sont fréquentes. Le mistral ajoute sable et sel sur un pare-brise déjà touché. Un impact petit et loin du bord se répare sur place, à Ferrières, à Jonquières ou à Carro.",
    faq: [
      {
        q: "Intervenez-vous à Carro et à La Couronne ?",
        a: "Oui : ces quartiers font partie de Martigues, et toutes les communes des Bouches-du-Rhône sont desservies.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  {
    slug: "salon-de-provence",
    name: "Salon-de-Provence",
    at: "à Salon-de-Provence",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Au nord des Bouches-du-Rhône, on vient à Salon-de-Provence réparer votre impact ou remplacer votre pare-brise. Centre historique, Canourgues ou Monaque : l'intervention se fait sur place.",
    quartiers: ["Le centre historique", "Les Canourgues", "La Monaque", "Les quartiers résidentiels"],
    voisines: ["Pélissanne", "Lançon-Provence", "Grans", "Eyguières", "Miramas"],
    route:
      "Entre l'A7 et l'A54, Salon est un carrefour autoroutier : longs trajets, camions et gravillons. Un impact pris sur l'autoroute se fait regarder avant qu'il ne s'étende.",
    impact:
      "À Salon-de-Provence, le croisement de l'A7 et de l'A54 amène un trafic de transit important, camions en tête. Un éclat pris sur l'autoroute s'étend vite avec les écarts de température entre la nuit et la journée. On vient le réparer chez vous avant que le remplacement ne s'impose.",
    faq: [
      {
        q: "Intervenez-vous à Pélissanne et à Lançon-Provence ?",
        a: "Oui. Toutes les communes des Bouches-du-Rhône sont dans notre zone d'intervention.",
      },
    ],
    updatedAt: "2026-11-03",
  },
  /* ── Ajoutées le 2026-11-09 (ADR-120) : recherches mesurées (« pare brise
        arles » 170, « pare brise istres » 140, « pare brise vitrolles » 70
        recherches par mois, Google Ads via DataForSEO). ───────────────────── */
  {
    slug: "arles",
    name: "Arles",
    at: "à Arles",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "À l'ouest des Bouches-du-Rhône, Arles est la commune la plus étendue de France métropolitaine : de Trinquetaille à Salin-de-Giraud, on vient réparer un impact ou remplacer votre pare-brise chez vous, sans que vous ayez à rejoindre un atelier.",
    quartiers: ["Le centre ancien et la Roquette", "Trinquetaille", "Barriol", "Griffeuille", "Montplaisir", "Trébon", "Pont-de-Crau", "Raphèle-lès-Arles", "Mas-Thibert", "Salin-de-Giraud"],
    voisines: ["Tarascon", "Fontvieille", "Saint-Martin-de-Crau", "Port-Saint-Louis-du-Rhône", "Les Saintes-Maries-de-la-Mer", "Paradou"],
    route:
      "L'A54 et la N113 traversent Arles entre Nîmes et Salon-de-Provence, avec un trafic de camions soutenu. Les longues lignes droites de la Crau et de la Camargue se roulent vite : un gravillon y frappe fort.",
    impact:
      "À Arles, on prend surtout un impact sur la N113 et l'A54, où les poids lourds sont nombreux, ou sur les longues lignes droites de Camargue. Le mistral pousse ensuite sable et poussière dans l'éclat : il s'encrasse, et se répare moins bien. Collez un ruban adhésif transparent dessus et envoyez-nous une photo : s'il est petit et hors du champ de vision, on vient le réparer sur place, à Trinquetaille, à Barriol ou à Raphèle.",
    faq: [
      {
        q: "Intervenez-vous dans les villages d'Arles, comme Raphèle ou Salin-de-Giraud ?",
        a: "Oui. Raphèle-lès-Arles, Pont-de-Crau, Mas-Thibert, Salin-de-Giraud et tout le territoire d'Arles sont desservis, comme l'ensemble des Bouches-du-Rhône. Dites-nous où le véhicule est stationné : on fixe le créneau avec vous.",
      },
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "istres",
    name: "Istres",
    at: "à Istres",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Entre l'étang de Berre et l'étang de l'Olivier, Istres est dans notre zone. Du centre ancien au Prépaou, de Rassuen à Entressen, on vient réparer ou remplacer votre pare-brise à domicile ou sur votre lieu de travail.",
    quartiers: ["Le centre ancien", "Le Prépaou", "Rassuen", "Entressen", "Trigance", "Les Heures Claires", "Bardin", "Les Bellons"],
    voisines: ["Fos-sur-Mer", "Miramas", "Saint-Mitre-les-Remparts", "Saint-Martin-de-Crau", "Berre-l'Étang"],
    route:
      "La N569 relie Istres à Miramas et à Fos-sur-Mer : c'est l'axe des trajets quotidiens vers la zone industrialo-portuaire, partagé avec de nombreux camions.",
    impact:
      "À Istres, un impact se prend le plus souvent sur la N569, entre Miramas et Fos, derrière un poids lourd. En bordure de Crau, le mistral et la poussière encrassent vite un éclat ouvert. Plus tôt il est protégé et montré, plus il a de chances d'être réparé plutôt que de coûter un pare-brise : on vient le faire chez vous, au Prépaou, à Rassuen ou à Entressen.",
    faq: [
      {
        q: "Intervenez-vous à Entressen et à Rassuen ?",
        a: "Oui : ces quartiers font partie d'Istres, et toutes les communes des Bouches-du-Rhône sont dans notre zone d'intervention.",
      },
    ],
    updatedAt: "2026-11-09",
  },
  {
    slug: "vitrolles",
    name: "Vitrolles",
    at: "à Vitrolles",
    dept: "13",
    deptLabel: DEPT["13"],
    intro:
      "Entre le plateau de l'Arbois et l'étang de Berre, Vitrolles est au centre de l'agglomération d'Aix-Marseille. On vient y réparer un impact ou remplacer votre pare-brise chez vous, ou sur le parking de votre entreprise aux Estroublans ou à l'Anjoly.",
    quartiers: ["Le vieux village", "Les Pins", "La Frescoule", "Le Liourat", "La zone industrielle des Estroublans", "L'Anjoly"],
    voisines: ["Marignane", "Rognac", "Les Pennes-Mirabeau", "Cabriès", "Saint-Victoret", "Berre-l'Étang"],
    route:
      "L'A7 longe Vitrolles entre Marseille et Salon-de-Provence, doublée par la D113 et la D9 vers Aix. Zones d'activités, poids lourds et trajets vers l'aéroport voisin : la circulation ne s'arrête jamais.",
    impact:
      "À Vitrolles, l'A7 et les voies qui desservent les zones des Estroublans et de l'Anjoly voient défiler les camions : c'est derrière eux que l'on prend un gravillon. Si vous y travaillez, une réparation d'impact se fait sur le parking de l'entreprise, pendant la journée, avec son accord. Aux Pins, à la Frescoule ou au village, on vient à votre domicile.",
    faq: [
      {
        q: "Pouvez-vous intervenir sur mon lieu de travail, dans la zone des Estroublans ?",
        a: "Oui, si votre entreprise l'accepte : on intervient sur le parking pendant votre journée de travail. Indiquez-le à la demande, on vérifie l'accès avec vous.",
      },
    ],
    updatedAt: "2026-11-09",
  },
];

/**
 * Les villes publiées : seulement celles de la zone d'Express PB. Les pages du
 * modèle (06/83/13) sont hors zone : aucune n'est publiée tant que les pages
 * des villes d'Île-de-France ne sont pas rédigées.
 */
export const villes: Ville[] = business.zoneProvided
  ? allVilles.filter((v) => business.areas.some((a) => a.code === v.dept))
  : [];

export const villePath = (v: Ville) => `/pare-brise/${v.slug}`;

export function getVille(slug: string): Ville | undefined {
  return villes.find((v) => v.slug === slug);
}

/** Les codes postaux de la ville, d'après la liste officielle des communes. */
export function postalCodes(v: Ville): string[] {
  return communes.find((c) => c.name === v.name)?.codes ?? [];
}

/** Une voisine qui a sa propre page devient un lien. */
export function villeByName(name: string): Ville | undefined {
  return villes.find((v) => v.name === name);
}
