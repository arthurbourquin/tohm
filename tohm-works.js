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
        // d'abord la petite image 320 px (rapide), remplacée en HD par upgradeThumbnails() une fois la page chargée
        ? `<img loading="lazy" alt="" src="${yt}/mqdefault.jpg" data-hd="${yt}">`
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

// MARK: Sticks
// repris de arthurbourquin.ch/Tohm.html : dans le bandeau, une grille de bâtons dont le bout se tend vers le curseur
function bandSticks(band_Div) {
    const cvs = document.createElement("canvas");
    band_Div.prepend(cvs);
    const ctx = cvs.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const spacing = 50;
    const STICKS = [];
    let cursor = {x: -1e4, y: -1e4}; // loin = bâtons au repos

    function setSticks() {
        const [w, h] = [band_Div.clientWidth, band_Div.clientHeight];
        [cvs.width, cvs.height] = [w * dpr, h * dpr];
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        STICKS.length = 0;
        for (let x = 0; x < Math.floor(w / spacing) + 1; x++)
            for (let y = 0; y < Math.floor(h / spacing) + 1; y++)
                STICKS.push({o: {x: x * spacing + spacing / 2, y: y * spacing + spacing / 2}, p: {x: 0, y: 0}});
        drawSticks();
    }

    function drawSticks() {
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        ctx.strokeStyle = ctx.fillStyle = "#7a4b38"; // son brun, comme sur sa page
        ctx.lineWidth = 1.5;
        for (const stick of STICKS) {
            const dx = stick.o.x - cursor.x, dy = stick.o.y - cursor.y;
            const w = Math.exp(-(dx * dx + dy * dy) / 5000); // 1 sous le curseur, ~0 au-delà de ~150 px
            stick.p.x = stick.o.x * (1 - w) + cursor.x * w;
            stick.p.y = stick.o.y * (1 - w) + cursor.y * w;
            ctx.beginPath();
            ctx.moveTo(stick.o.x, stick.o.y);
            ctx.lineTo(stick.p.x, stick.p.y);
            ctx.stroke();
            // rond creux : on efface le trait sous le rond, puis on dessine son contour
            ctx.globalCompositeOperation = "destination-out";
            ctx.beginPath();
            ctx.arc(stick.p.x, stick.p.y, 3, 0, 2 * Math.PI);
            ctx.fill();
            ctx.globalCompositeOperation = "source-over";
            ctx.stroke();
        }
    }

    band_Div.addEventListener("pointermove", e => {
        const r = band_Div.getBoundingClientRect();
        cursor = {x: e.clientX - r.left, y: e.clientY - r.top};
        drawSticks();
    });
    band_Div.addEventListener("pointerleave", () => {
        cursor = {x: -1e4, y: -1e4};
        drawSticks();
    });
    new ResizeObserver(setSticks).observe(band_Div); // la hauteur du bandeau change quand il passe à la ligne
}
bandSticks($("control_Div"));

// MARK: HD thumbnails
// une fois la page chargée, télécharge en arrière-plan les miniatures en meilleure qualité, 3 à la fois,
// puis remplace chaque petite image dès que sa version HD est prête
const HDSIZES = ["maxresdefault", "sddefault", "hqdefault"]; // 1280, 640, 480 px : la meilleure qui existe
function loadImg(src) {
    return new Promise(resolve => {
        const img = new Image();
        img.fetchPriority = "low"; // ne passe pas devant ce que la page charge
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}
async function bestThumbnail(base) {
    for (const size of HDSIZES) {
        const img = await loadImg(`${base}/${size}.jpg`);
        // image absente : YouTube renvoie une image grise de 120 px (avec un 404)
        if (img && img.naturalWidth > 320) return img.src;
    }
    return null;
}
async function upgradeThumbnails(thumbs_Img) {
    if (navigator.connection?.saveData) return; // mode économie de données : on garde les petites images
    const queue = [...thumbs_Img];
    async function worker() {
        for (let img; (img = queue.shift());) {
            const src = await bestThumbnail(img.dataset.hd);
            if (src) img.src = src; // déjà en cache : le remplacement est instantané
        }
    }
    await Promise.all([worker(), worker(), worker()]);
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
        const limits = {category: f.category.value, age: +f.age.value, year: +f.year.value, rating: +f.rating.value, query: f.query.value};
        const searching = limits.query.trim() !== "";
        filters_Form.classList.toggle("searching", searching);
        let n = 0;
        PROJECTS.forEach((p, i) => {
            const ok = isOk(p, limits);
            cards[i].hidden = !ok;
            n += ok;
        });
        count_P.textContent = searching
            ? (n === 0 ? `Aucun résultat pour « ${limits.query.trim()} »` : `${n} résultat${n > 1 ? "s" : ""} pour « ${limits.query.trim()} »`)
            : (n === 0 ? "Aucune vidéo pour ces filtres" : `${n} vidéo${n > 1 ? "s" : ""}`);
    }
    filters_Form.addEventListener("input", display); // "input" : à chaque lettre tapée et à chaque tag cliqué
    filters_Form.addEventListener("submit", e => e.preventDefault()); // Entrée dans la recherche ne recharge pas la page
    display();

    // les cartes visibles d'abord, puis les autres
    const thumbs_Img = [...videoGrid_Div.querySelectorAll("img[data-hd]")]
        .sort((a, b) => a.closest(".card").hidden - b.closest(".card").hidden);
    if (document.readyState === "complete") upgradeThumbnails(thumbs_Img);
    else window.addEventListener("load", () => upgradeThumbnails(thumbs_Img), {once: true});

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
