# Structure

- `index.html` : page d'accueil (logo, particules, lien vers les réalisations)
- `tohm-works.html` : page des réalisations, avec tout le CSS et les tags de filtre
    - `tohm-works.js` : charge les données, crée les cartes, gère filtres, layouts et lecteur
        - `tohm-works.json` : les projets (titre, année, client, description, liens, prix, crédits)
        - `tohm-works.tsv` : les tags de chaque projet (une colonne par tag, case non vide = tag présent)
    - `filters.mjs` : `CAT` (les catégories), `isOk` (la règle de filtrage) et `matchesSearch` (la recherche)
- `filters.test.mjs` : tests du filtre
- `colors.json` : palettes de référence (non chargé par le site)


# Nommage

- éléments HTML : `nom_Type`, même nom pour l'id et la variable (`videoGrid_Div`, `filters_Form`, `player_Dlg`)
    - `_Div` div, `_Form` form, `_Fs` fieldset, `_Btn` bouton, `_Dlg` dialog, `_Ifr` iframe, `_P` paragraphe, `_H3` titre
- constantes en majuscules : `PROJECTS`, `CAT`, `PART`
- `p` = un projet, `// MARK:` = une section du code


# Tester en local

Le site charge ses données avec `fetch`, il faut donc un petit serveur (ouvrir le fichier directement ne marche pas) :

    python3 -m http.server 8000

puis ouvrir `http://localhost:8000/tohm-works.html`.

Tests du filtre (Node 18+) :

    node --test


# Comment faire

**Ajouter une vidéo** : ajouter le projet dans `tohm-works.json` (copier un projet existant) et une ligne avec exactement le même titre dans `tohm-works.tsv`. Chaque lien a une `url` (YouTube ou Vimeo), un `ageLimit` et un `rating` de 0 à 5. Un titre absent du TSV est signalé dans la console.

**Ajouter un tag** : ajouter une colonne dans `tohm-works.tsv`. Les rôles des crédits (Animation, Script…) sont aussi des tags, sans rien faire.

**Ajouter une catégorie** : ajouter une entrée dans `CAT` de `filters.mjs` : `pos` = au moins un de ces tags, `neg` = aucun de ces tags, `null` = tout. Le tag apparaît tout seul dans la page. La première catégorie de `CAT` est celle cochée au chargement.

**Changer un filtre par défaut** (âge, année, sélection) : déplacer l'attribut `checked` sur un autre tag dans `tohm-works.html`.

**Ajouter des valeurs de filtre** : copier une ligne `<label><input type="radio" ...>` dans le `<fieldset>` voulu de `tohm-works.html`.

**Modifier un layout** (mini, petit, moyen, grand) : c'est uniquement du CSS, dans les blocs `[data-layout=...]` de `tohm-works.html`. Chaque carte contient toujours toutes les infos ; un layout masque ce qu'il ne montre pas.

**Changer ce que la recherche parcourt** : la liste des champs dans `matchesSearch` de `filters.mjs`. Pendant une recherche, seul le filtre d'âge reste actif.

**Changer les couleurs** : les variables `:root` en haut du CSS de `tohm-works.html`.


# GitHub

`https://arthurbourquin.github.io/tohm/tohm-works.html`
