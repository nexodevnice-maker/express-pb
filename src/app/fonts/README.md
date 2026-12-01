# Saira, allégée pour le site (ADR-111)

Deux fichiers tirés de **Saira** (Google Fonts, v23, sous-ensemble « latin »),
version variable d'origine en largeur (`wdth` 50–125) et en graisse (`wght` 100–900), 99 Ko :

| Fichier | Largeur | Graisses | Poids | Usage |
|---|---|---|---|---|
| `saira-112-latin.woff2` | 112 % seulement | 400–800 | 39 Ko | titres du site (préchargé) |
| `saira-100-112-latin.woff2` | 100 % à 112 % | 400–800 | 56 Ko | Express Gestion, espace client, consigne de l'intro (jamais préchargé) |

Fabriqués avec fontTools 4.55.3 (`fontTools.varLib.instancer`), sans rien
redessiner : à 112 %, le dessin est exactement celui de la police d'origine.

Pour les refaire (si une graisse hors 400–800 ou une autre largeur devient
nécessaire), repartir du fichier latin de Google Fonts et relancer
`instantiateVariableFont` avec les axes voulus.

**Licence** : SIL Open Font License 1.1 (https://openfontlicense.org).
Copyright 2020 The Saira Project Authors (https://github.com/Omnibus-Type/Saira).
Aucun nom réservé : la version dérivée garde le nom « Saira ».
