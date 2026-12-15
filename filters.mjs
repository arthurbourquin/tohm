// Catégories : un projet passe s'il a au moins un tag "pos" et aucun tag "neg". null = pas de filtre.
export const CAT = {
    "Commandes": {pos: ["Commercial"], neg: ["Self Production"]},
    "Courts-métrages": {pos: ["Short Movie", "Self Production", "Fiction", "Music Video"], neg: ["Commercial"]},
    "Tout": null,
};

// minuscules sans accents : "Éte" et "ete" se trouvent l'un l'autre
const norm = s => String(s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// tous les mots cherchés doivent apparaître quelque part dans le projet (titre, client, description, personnes, rôles, tags, prix, année)
export function matchesSearch(p, query) {
    const words = norm(query).split(/\s+/).filter(Boolean);
    const text = norm([
        p.title, p.year, p.client, p.pitch, p.description, ...[].concat(p.team ?? []), ...p.tags,
        ...p.credits.flatMap(c => [c.name, ...(c.roles ?? [])]),
        ...(p.awards ?? []).flatMap(aw => [...[].concat(aw.title), aw.organisation]),
    ].join(" "));
    return words.every(w => text.includes(w));
}

// avec une recherche, seuls la recherche et l'âge comptent : on retrouve un film même hors de la catégorie choisie
export function isOk(p, {category, age, year, rating, query = ""}) {
    const ageOk = !p.links.some(l => l.ageLimit > age);
    if (query.trim()) return ageOk && matchesSearch(p, query);
    const cat = CAT[category];
    const tagOk = !cat || (p.tags.some(t => cat.pos.includes(t)) && !p.tags.some(t => cat.neg.includes(t)));
    return tagOk
        && ageOk
        && p.links.some(l => l.rating >= rating)
        && p.year >= year;
}
