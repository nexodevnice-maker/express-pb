# Faux magasin Blob — mesurer sans toucher au vrai (ADR-086)

Les tests répétés ne passent **jamais** par le vrai magasin (LESSONS_LEARNED, 2026-11-01).
Ces scripts construisent une copie du site branchée sur un faux Vercel Blob en mémoire,
qui note chaque opération, puis rejouent l'espace client connecté.

Prérequis : `npm ci`, Playwright et Chromium (déjà présents dans l'environnement Claude Code cloud).

```bash
S=scripts/test-blob
$S/prepare.sh /tmp/rs-avant <commit>    # une version donnée
$S/prepare.sh /tmp/rs-apres WORKTREE    # l'arbre de travail actuel
$S/run.sh /tmp/rs-apres 3102            # opérations par écran et par action
```

- `blob-mock.mjs` : `list`, `get`, `put`, `del`, `rename`, `head` en mémoire ; journal dans `$BLOB_MOCK_LOG`.
- `seed.mjs` : un client avec demandes, filleul, inscrit, points, récompense, réception ; affiche un jeton de session valide pour le faux jeton Blob.
- `measure.js` : demande de code anonyme, 6 écrans de l'espace, création du code de parrainage (écriture puis réaffichage).
- `compare.js` : compare le texte affiché par deux versions, écran par écran (non-régression).

Le faux magasin n'entre jamais dans le build de production : l'alias est ajouté dans la **copie** uniquement.
