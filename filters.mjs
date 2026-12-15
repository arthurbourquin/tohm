// Catégories : un projet passe s'il a au moins un tag "pos" et aucun tag "neg". null = pas de filtre.
export const CATEGORIES = {
    "Commandes": {pos: ["Commercial"], neg: ["Self Production"]},
    "Courts-métrages": {pos: ["Short Movie", "Self Production", "Fiction", "Music Video"], neg: ["Commercial"]},
    "Tout": null,
};

export function isOk(p, {category, age, year, rating}) {
    const cat = CATEGORIES[category];
    const tagOk = !cat || (p.tags.some(t => cat.pos.includes(t)) && !p.tags.some(t => cat.neg.includes(t)));
    return tagOk
        && !p.links.some(l => l.ageLimit > age)
        && p.links.some(l => l.rating >= rating)
        && p.year >= year;
}
