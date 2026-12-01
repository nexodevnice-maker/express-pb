# Express PB — site Next.js (nexodev)

Site d'**Express PB (Express Pare-Brise)**, remplacement et réparation de pare-brise **à domicile** en **Île-de-France**.
Construit le 2026-12-01 à partir du site RS Impact (même architecture, mêmes fonctionnalités), entièrement réadapté.

## État et sources de vérité
- `docs/00_PILOTAGE/CURRENT_STATE.md` : état courant et liste de tout ce qui reste **« à remplir »**.
- `src/config/business.ts` : NAP unique (nom, téléphone, horaires, zone, mentions légales). `PLACEHOLDER = "À remplir"`.
- `src/data/offers.ts` : offres (montants à confirmer), `src/data/commitments.ts` : engagements (à confirmer).

## Règles non négociables
1. **Ne rien inventer** : prix, délais, villes, avis, chiffres, numéros → « À remplir ».
2. **Nom = « Express PB »** partout. Le logo fourni porte « EXPRESS VITRAGE » : écart de nom à confirmer avec le client.
3. **NAP unique** dans `src/config/business.ts`.
4. **Preuves réelles uniquement** : aucune photo de RS Impact, aucune image IA présentée comme réelle.
5. **Aucune fonctionnalité simulée** : formulaires réels (Server Action + Zod + Resend) ou marqués non branchés.
6. Mobile-first, accessibilité AA, `prefers-reduced-motion`.
7. Pas de secret dans le code ; `.env.example` sans valeurs.

## Commandes
`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
