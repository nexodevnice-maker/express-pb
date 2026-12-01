import { adas } from "./adas";
import { athermiqueChauffant } from "./athermique-chauffant";
import { assurance } from "./assurance";
import { bueeGivre } from "./buee-givre";
import { chocThermique } from "./choc-thermique";
import { controleTechnique } from "./controle-technique";
import { custode } from "./custode";
import { declarationSinistre } from "./declaration-sinistre";
import { distanceGravillons } from "./distance-gravillons";
import { delaiRouler } from "./delai-rouler";
import { domicile } from "./domicile";
import { essuieGlaces } from "./essuie-glaces";
import { feuilleteTrempe } from "./feuillete-trempe";
import { fissureQueFaire } from "./fissure-que-faire";
import { greleTempete } from "./grele-tempete";
import { homologation } from "./homologation";
import { impactReparable } from "./impact-reparable";
import { kitReparation } from "./kit-reparation";
import { libreChoix } from "./libre-choix";
import { lunetteArriere } from "./lunette-arriere";
import { petitImpact } from "./petit-impact";
import { premiersGestes } from "./premiers-gestes";
import { prixPareBrise } from "./prix-pare-brise";
import { queCollerPareBrise } from "./que-coller-pare-brise";
import { vitreCassee } from "./vitre-cassee";
import { vitresTeintees } from "./vitres-teintees";
import type { Article } from "./types";

export type { Article, Block } from "./types";

/**
 * Les articles « Conseils » (ADR-087, complétés par ADR-088), du plus utile au
 * moins urgent pour un conducteur qui vient d'avoir un impact.
 */
export const articles: Article[] = [
  impactReparable,
  premiersGestes,
  petitImpact,
  fissureQueFaire,
  kitReparation,
  controleTechnique,
  chocThermique,
  bueeGivre,
  assurance,
  prixPareBrise,
  declarationSinistre,
  libreChoix,
  greleTempete,
  vitreCassee,
  lunetteArriere,
  custode,
  feuilleteTrempe,
  athermiqueChauffant,
  vitresTeintees,
  domicile,
  delaiRouler,
  adas,
  distanceGravillons,
  essuieGlaces,
  queCollerPareBrise,
  homologation,
];

/** L'ordre des rubriques sur l'index du blog. */
export const CATEGORIES: Article["category"][] = ["Impact et fissure", "Assurance", "Vitrages", "Intervention", "Sécurité"];

export const articlePath = (a: Article) => `/conseils/${a.slug}`;

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}
