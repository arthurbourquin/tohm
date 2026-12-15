import {CATEGORIES, isOk} from "./filters.mjs";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const title = s => esc(s).replace(/\s([!?:])/g, "&nbsp;$1"); // espace insécable avant ! ? :

async function load(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error(`${path} : ${r.status}`);
    return path.endsWith(".json") ? r.json() : r.text();
}

// URL YouTube ou Vimeo -> {host, id}, sinon null
function video(url) {
    try {
        const u = new URL(url);
        if (u.hostname.includes("youtube.com"))
            return {host: "youtube", id: u.searchParams.get("v") || u.pathname.match(/(?:embed|shorts)\/([^/?]+)/)?.[1]};
        if (u.hostname === "youtu.be") return {host: "youtube", id: u.pathname.slice(1)};
        if (u.hostname.includes("vimeo.com")) return {host: "vimeo", id: u.pathname.match(/\/(\d+)/)?.[1]};
    } catch {}
    return null;
}

// attributs d'un bouton qui ouvre le lecteur intégré, ou null si la vidéo n'est pas lisible ici
function playAttrs(url, label) {
    const v = video(url);
    return v?.id ? `data-host="${v.host}" data-id="${esc(v.id)}" data-title="${esc(label)}"` : null;
}

function media(p) {
    const v = video(p.links[0]?.url);
    const attrs = playAttrs(p.links[0]?.url, p.title);
    if (!attrs) return `<div class="thumb none">Vidéo bientôt disponible</div>`;
    const yt = `https://i.ytimg.com/vi/${esc(v.id)}`;
    const img = v.host === "youtube"
        // pas de version HD : YouTube renvoie une image grise de 120 px (avec un 404), on prend alors la version 480 px
        ? `<img loading="lazy" alt="" src="${yt}/maxresdefault.jpg" onload="if(this.naturalWidth<200)this.src='${yt}/hqdefault.jpg'" onerror="this.onerror=null;this.src='${yt}/hqdefault.jpg'">`
        : `<span class="host">Vimeo</span>`;
    return `<button class="thumb" ${attrs} aria-label="Lire ${esc(p.title)}">${img}<span class="play"></span></button>`;
}

function card(p) {
    const first = playAttrs(p.links[0]?.url, p.title);
    const name = first ? `<button class="name" ${first}>${title(p.title)}</button>` : title(p.title);
    const more = p.links.slice(1)
        .map((l, i) => [playAttrs(l.url, `${p.title}, vidéo ${i + 2}`), i + 2])
        .filter(([a]) => a)
        .map(([a, n]) => `<button ${a}>vidéo ${n}</button>`).join("");
    const awards = (p.awards ?? []).map(a =>
        `<li><b>${esc([].concat(a.title).join(", "))}</b> ${esc(a.organisation)} ${esc(a.year)}</li>`).join("");
    const credits = p.credits.filter(c => c.name).map(c =>
        `<li><b>${esc(c.name)}</b> ${esc((c.roles ?? []).join(", "))}</li>`).join("");
    const who = [p.client, ...[].concat(p.team ?? [])].filter(Boolean);
    return `<article class="card">
        ${media(p)}
        <div class="info">
            <div class="head">
                <h2>${name} <span class="year">${esc(p.year)}</span></h2>
                ${who.map(w => `<span class="client">${esc(w)}</span>`).join("")}
                ${awards ? `<ul class="awards">${awards}</ul>` : ""}
            </div>
            <div class="body">
                ${p.description ? `<p class="desc">${esc(p.description)}</p>` : ""}
                <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
                ${more ? `<div class="more">${more}</div>` : ""}
            </div>
            ${credits ? `<ul class="credits">${credits}</ul>` : ""}
        </div>
    </article>`;
}

async function main() {
    const [projects, tsv] = await Promise.all([load("./tohm-works.json"), load("./tohm-works.tsv")]);

    // tags du TSV (colonne 1 = titre, une colonne par tag, case non vide = tag présent)
    const rows = tsv.split("\n").map(r => r.split("\t").map(s => s.trim()));
    const header = rows[0];
    const tagsOf = Object.fromEntries(rows.slice(1).filter(r => r[0])
        .map(r => [r[0], header.filter((h, j) => j > 0 && r[j])]));
    for (const p of projects) {
        if (!tagsOf[p.title]) console.warn(p.title, "absent du TSV");
        p.links ??= [];
        // les rôles des crédits servent aussi de tags
        p.tags = [...new Set([...(tagsOf[p.title] ?? []), ...p.credits.flatMap(c => c.roles ?? [])])];
    }
    projects.sort((a, b) => b.year - a.year);

    const grid = $("grid");
    grid.innerHTML = projects.map(card).join("");
    const cards = [...grid.children];

    $("cats").insertAdjacentHTML("beforeend", Object.keys(CATEGORIES).map((k, i) =>
        `<label><input type="radio" name="category" value="${esc(k)}"${i ? "" : " checked"}><span>${esc(k)}</span></label>`).join(""));
    const form = $("filters").elements;

    function update() {
        const f = {category: form.category.value, age: +form.age.value, year: +form.year.value, rating: +form.rating.value};
        let n = 0;
        projects.forEach((p, i) => { const ok = isOk(p, f); cards[i].hidden = !ok; n += ok; });
        $("count").textContent = n === 0 ? "Aucune vidéo pour ces filtres" : `${n} vidéo${n > 1 ? "s" : ""}`;
    }
    $("filters").addEventListener("change", update);
    update();

    for (const b of document.querySelectorAll("#layouts button"))
        b.addEventListener("click", () => {
            grid.dataset.layout = b.dataset.layout;
            for (const o of b.parentElement.children) o.setAttribute("aria-pressed", o === b);
        });

    // toutes les vidéos se lisent dans le lecteur du site, chargé seulement au clic
    const player = $("player"), frame = $("frame");
    grid.addEventListener("click", e => {
        const b = e.target.closest("button[data-id]");
        if (!b) return;
        const {host, id, title} = b.dataset;
        frame.src = host === "youtube"
            ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
            : `https://player.vimeo.com/video/${id}?autoplay=1`;
        frame.title = title;
        $("player-title").textContent = title;
        player.showModal();
    });
    player.addEventListener("close", () => frame.src = "about:blank"); // coupe le son à la fermeture
    player.addEventListener("click", e => { if (e.target === player) player.close(); });
    $("player-close").addEventListener("click", () => player.close());
}

main().catch(e => {
    console.error(e);
    document.getElementById("count").textContent = "Impossible de charger les vidéos.";
});
