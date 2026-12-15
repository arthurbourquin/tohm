# Structure

- `index.html` : page d'accueil (logo, animation, lien vers les réalisations)
- `tohm-works.html` : page des réalisations, styles compris
    - `tohm-works.js` : charge les données, affiche les cartes, gère filtres et tailles d'affichage
        - `tohm-works.json` : les projets (titre, année, client, description, liens, prix, crédits)
        - `tohm-works.tsv` : les tags de chaque projet (une colonne par tag, case non vide = tag présent)
    - `filters.mjs` : la règle de filtrage (catégorie, âge, étoiles, année)
- `filters.test.mjs` : tests du filtre, à lancer avec `node --test`
- `colors.json` : palettes de couleurs de référence (non chargé par le site)

Un titre doit être identique dans le JSON et le TSV. Chaque lien a un `ageLimit` et un `rating` (0 à 5).

# GitHub

`https://arthurbourquin.github.io/tohm/tohm-works.html`
