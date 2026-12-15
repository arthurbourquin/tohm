// Lancer : node --test
import test from "node:test";
import assert from "node:assert/strict";
import {isOk} from "./filters.mjs";

const film = (tags, ageLimit, rating, year = 2020) => ({tags, year, links: [{ageLimit, rating}]});
const all = {category: "Tout", age: 16, year: 0, rating: 0};

test("« Tout » garde les filtres d'âge, d'étoiles et d'année", () => {
    assert.equal(isOk(film(["Fiction"], 16, 5), {...all, age: 1}), false);
    assert.equal(isOk(film(["Fiction"], 0, 2), {...all, rating: 3}), false);
    assert.equal(isOk(film(["Fiction"], 0, 5, 2012), {...all, year: 2015}), false);
    assert.equal(isOk(film(["Fiction"], 0, 5), all), true);
});

test("catégories : tag positif requis, tag négatif exclut", () => {
    const f = {...all, category: "Commandes"};
    assert.equal(isOk(film(["Commercial"], 0, 5), f), true);
    assert.equal(isOk(film(["Commercial", "Self Production"], 0, 5), f), false);
    assert.equal(isOk(film(["Fiction"], 0, 5), f), false);
});

test("recherche : sans accents ni majuscules, tous les mots, en ignorant catégorie/étoiles/année mais pas l'âge", () => {
    const p = {title: "Un Éte Étouffant", year: 2018, client: null, tags: ["Fiction"],
        credits: [{name: "Arthur Bourquin", roles: ["Animation"]}], links: [{ageLimit: 16, rating: 1}]};
    const f = {...all, category: "Commandes", rating: 5, year: 2025};
    assert.equal(isOk(p, {...f, query: "ete bourquin"}), true);
    assert.equal(isOk(p, {...f, query: "ete benoit"}), false);
    assert.equal(isOk(p, {...f, query: "ete", age: 12}), false);
    assert.equal(isOk(p, {...f, query: "   "}), false); // recherche vide : les filtres reviennent
});
