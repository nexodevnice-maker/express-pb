# CURRENT STATE — Express PB

## Origine
Site créé le 2026-12-01 à partir du site RS Impact (même code, même architecture :
Next.js 16, React 19, Tailwind 4, Three.js pour l'intro, Resend, Vercel Blob),
entièrement réadapté au nom d'**Express PB (Express Pare-Brise)**.

## Ce qui a été adapté
- Nom, textes, SEO, données structurées, e-mails : « Express PB ».
- Logo fourni (« EXPRESS VITRAGE », mascotte pare-brise) : wordmark clair/sombre, icônes, e-mail.
- Palette tirée du logo : bleu nuit `#112042`, orange `#ED772F` (accent accessible `#C2410C`).
- Zone : **Île-de-France** (75, 77, 78, 91, 92, 93, 94, 95), 1 266 communes (jeu officiel
  @etalab/decoupage-administratif), carte de couverture et recherche de ville.
- Photo réelle de l'équipe RS Impact retirée (remplacée par l'illustration du pare-brise).
- Toutes les données RS Impact retirées (Kbis, téléphone, e-mail, Google, réseaux, fournisseurs).

## À remplir (par le client)
- `src/config/business.ts` : téléphone/WhatsApp, horaires, e-mail public et admin,
  raison sociale, forme, capital, RCS/SIREN/SIRET, TVA, adresse du siège, directeur
  de publication, assurance RC pro, médiateur, fiche Google.
- `src/data/commitments.ts` : durée d'intervention, garantie, délai moyen ;
  véhicule de prêt et franchise offerte « à confirmer ».
- `src/data/offers.ts` : montants (bonus « jusqu'à … », parrainage) et conditions.
  Barème de la carte de fidélité (10 points / parrainage) repris du modèle : à confirmer.
- `src/data/services.ts` : fournisseurs de vitrages.
- Signature « Votre pare-brise, en express » : proposée, à valider.
- **Écart de nom** : le logo dit « EXPRESS VITRAGE », le nom donné est « Express PB ».
- Pages par ville (`src/data/villes.ts`) : celles du modèle (06/83/13) sont hors zone
  et non publiées ; pages des villes d'Île-de-France à rédiger.
- Vraies photos d'intervention.

## Variables d'environnement (Vercel)
`RESEND_API_KEY`, `LEAD_EMAIL_TO`, `LEAD_EMAIL_FROM`, `BLOB_READ_WRITE_TOKEN`,
`NEXT_PUBLIC_SITE_URL`. Sans elles, le formulaire affiche « pas encore branché ».

## Indexation
Site **non indexable** tant que les mentions légales sont incomplètes (automatique).
