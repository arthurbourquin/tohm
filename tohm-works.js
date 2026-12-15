// Page des réalisations.
// 1. charge tohm-works.json (projets) et tohm-works.tsv (tags)
// 2. crée une carte HTML par projet, une seule fois
// 3. les filtres (tags radio du HTML) masquent / affichent les cartes, sans rien recréer
// 4. la taille d'affichage (mini, petit, moyen, grand) ne change que l'attribut data-layout : tout le reste est en CSS
// 5. un clic sur une vidéo l'ouvre dans le lecteur du site (<dialog>)

import {CAT, isOk} from "./filters.mjs";

// MARK: Helpers
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); // texte -> HTML sûr
const fTitle = t => esc(t).replace(/\s([!?:])/g, "&nbsp;$1"); // espace insécable avant ! ? :

async function fefetch(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error(`file load failed ${path} ${r.status}`);
    return path.endsWith(".json") ? r.json() : r.text();
}

// MARK: Videos
// URL YouTube ou Vimeo -> {host, id}, sinon null
function videoFromUrl(url) {
    try {
        const u = new URL(url);
        if (u.hostname.includes("youtube.com"))
            return {host: "youtube", id: u.searchParams.get("v") || u.pathname.match(/(?:embed|shorts)\/([^/?]+)/)?.[1]};
        if (u.hostname === "youtu.be") return {host: "youtube", id: u.pathname.slice(1)};
        if (u.hostname.includes("vimeo.com")) return {host: "vimeo", id: u.pathname.match(/\/(\d+)/)?.[1]};
    } catch {}
    return null;
}

// attributs d'un bouton qui ouvre le lecteur, ou null si la vidéo n'est pas lisible ici
function playAttrs(url, label) {
    const v = videoFromUrl(url);
    return v?.id ? `data-host="${v.host}" data-id="${esc(v.id)}" data-title="${esc(label)}"` : null;
}

// MARK: Card
function thumbnail(p) {
    const v = videoFromUrl(p.links[0]?.url);
    const attrs = playAttrs(p.links[0]?.url, p.title);
    if (!attrs) return `<div class="thumb none">Vidéo bientôt disponible</div>`;
    const yt = `https://i.ytimg.com/vi/${esc(v.id)}`;
    const img = v.host === "youtube"
        // pas de version HD : YouTube renvoie une image grise de 120 px (avec un 404), on prend alors la version 480 px
        ? `<img loading="lazy" alt="" src="${yt}/maxresdefault.jpg" onload="if(this.naturalWidth<200)this.src='${yt}/hqdefault.jpg'" onerror="this.onerror=null;this.src='${yt}/hqdefault.jpg'">`
        : `<span class="host">Vimeo</span>`; // Vimeo ne donne pas de miniature sans son API
    return `<button class="thumb" ${attrs} aria-label="Lire ${esc(p.title)}">${img}<span class="play"></span></button>`;
}

// toutes les infos sont toujours dans la carte ; le CSS de chaque layout masque ce qu'il ne montre pas
function card(p) {
    const first = playAttrs(p.links[0]?.url, p.title);
    const title = first ? `<button class="name" ${first}>${fTitle(p.title)}</button>` : fTitle(p.title);
    const otherLinks = p.links.slice(1)
        .map((l, i) => [playAttrs(l.url, `${p.title}, vidéo ${i + 2}`), i + 2])
        .filter(([a]) => a)
        .map(([a, n]) => `<button ${a}>vidéo ${n}</button>`).join("");
    const awards = (p.awards ?? []).map(aw =>
        `<li><b>${esc([].concat(aw.title).join(", "))}</b> ${esc(aw.organisation)} ${esc(aw.year)}</li>`).join("");
    const credits = p.credits.filter(c => c.name).map(c =>
        `<li><b>${esc(c.name)}</b> ${esc((c.roles ?? []).join(", "))}</li>`).join("");
    const clients = [p.client, ...[].concat(p.team ?? [])].filter(Boolean);
    return `<article class="card">
        ${thumbnail(p)}
        <div class="info">
            <div class="head">
                <h2>${title} <span class="year">${esc(p.year)}</span></h2>
                ${clients.map(c => `<span class="client">${esc(c)}</span>`).join("")}
                ${awards ? `<ul class="awards">${awards}</ul>` : ""}
            </div>
            <div class="body">
                ${p.description ? `<p class="desc">${esc(p.description)}</p>` : ""}
                <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
                ${otherLinks ? `<div class="more">${otherLinks}</div>` : ""}
            </div>
            ${credits ? `<ul class="credits">${credits}</ul>` : ""}
        </div>
    </article>`;
}

async function main() {

    // MARK: Fetch
    const [PROJECTS, tsv] = await Promise.all([fefetch("./tohm-works.json"), fefetch("./tohm-works.tsv")]);

    // MARK: Tags
    // TSV : colonne 1 = titre, une colonne par tag, case non vide = tag présent
    const rows = tsv.split("\n").map(row => row.split("\t").map(s => s.trim()));
    const tags = rows[0];
    const tagsDict = Object.fromEntries(rows.slice(1).filter(row => row[0])
        .map(row => [row[0], tags.filter((t, j) => j > 0 && row[j])]));
    for (const p of PROJECTS) {
        if (!tagsDict[p.title]) console.warn(p.title, "not in tsv");
        p.links ??= [];
        // les rôles des crédits servent aussi de tags
        p.tags = [...new Set([...(tagsDict[p.title] ?? []), ...p.credits.flatMap(c => c.roles ?? [])])];
    }
    PROJECTS.sort((p1, p2) => p2.year - p1.year);

    // MARK: Cards
    const videoGrid_Div = $("videoGrid_Div");
    videoGrid_Div.innerHTML = PROJECTS.map(card).join("");
    const cards = [...videoGrid_Div.children]; // cards[i] est la carte de PROJECTS[i]

    // MARK: Filters
    // les valeurs par défaut sont les tags "checked" dans tohm-works.html ; la 1re catégorie de CAT est cochée
    $("category_Fs").insertAdjacentHTML("beforeend", Object.keys(CAT).map((k, i) =>
        `<label><input type="radio" name="category" value="${esc(k)}"${i ? "" : " checked"}><span>${esc(k)}</span></label>`).join(""));
    const filters_Form = $("filters_Form");
    const count_P = $("count_P");

    function display() {
        const f = filters_Form.elements;
        const limits = {category: f.category.value, age: +f.age.value, year: +f.year.value, rating: +f.rating.value};
        let n = 0;
        PROJECTS.forEach((p, i) => {
            const ok = isOk(p, limits);
            cards[i].hidden = !ok;
            n += ok;
        });
        count_P.textContent = n === 0 ? "Aucune vidéo pour ces filtres" : `${n} vidéo${n > 1 ? "s" : ""}`;
    }
    filters_Form.addEventListener("change", display);
    display();

    // MARK: Layouts
    // le nom du layout est dans data-layout du bouton ; ses styles sont dans [data-layout=...] du CSS
    for (const btn of $("displaySizeButton_Div").children)
        btn.addEventListener("click", () => {
            videoGrid_Div.dataset.layout = btn.dataset.layout;
            for (const b of btn.parentElement.children) b.setAttribute("aria-pressed", b === btn);
        });

    // MARK: Player
    // toutes les vidéos se lisent dans le lecteur du site ; l'iframe ne se charge qu'au clic
    const player_Dlg = $("player_Dlg");
    const player_Ifr = $("player_Ifr");
    videoGrid_Div.addEventListener("click", e => {
        const btn = e.target.closest("button[data-id]");
        if (!btn) return;
        const {host, id, title} = btn.dataset;
        player_Ifr.src = host === "youtube"
            ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
            : `https://player.vimeo.com/video/${id}?autoplay=1`;
        player_Ifr.title = title;
        $("playerTitle_H3").textContent = title;
        player_Dlg.showModal();
    });
    player_Dlg.addEventListener("close", () => player_Ifr.src = "about:blank"); // coupe le son à la fermeture
    player_Dlg.addEventListener("click", e => { if (e.target === player_Dlg) player_Dlg.close(); }); // clic à côté
    $("playerClose_Btn").addEventListener("click", () => player_Dlg.close());
}

main().catch(e => {
    console.error(e);
    $("count_P").textContent = "Impossible de charger les vidéos.";
});
