async function main() {

    // MARK: Helpers
    const hex = ([a,b,g,r]) => "#" + [r,g,b].map(v => v.toString(16).padStart(2, "0")).join("");
    const fTitle = t => t.replace(/\s([!?:])/g, "&nbsp;$1");

    // MARK: default values
    const DEFAULTLAYOUT = "grand";
    const DEFAULTCATEGORY = "Commandes";
    const DEFAULTAGELIMIT = 16;
    const DEFAULTYEARLIMIT = 2010;
    const DEFAULTRATINGLIMIT = 3;

    // MARK: Fetch
    async function fefetch(path, format, cacheNoStore=true) {
        const r = await fetch(path, cacheNoStore ? {cache: "no-store"} : {});
        if(!r.ok) throw new Error(`file load failed ${path} ${r.status}`);
        if(format === "json"){
            return await r.json();
        } else if(format === "txt") {
            return await r.text();
        } else if(format === "csv") {
            const r2 = await r.text();
            return r2.split("\n").map(row => row.split(","));
        } else if(format === "tsv") {
            const r2 = await r.text();
            return r2.split("\n").map(row => row.split("\t"));
        }
    }

    // fetch colors
    const COLORS_ = await fefetch("./colors.json", "json");
    const C = COLORS_.tohmColors;
    Object.assign(C, {
        darkGrey: "#444", dimGrey: "#666", midGrey: "#888"
    });

    // fetch projects
    const PROJECTS = await fefetch("./tohm-works.json", "json");

    // enrich projects
    async function addTagsFromCsvFile(){
        const csv_ = await fefetch("tohm-works.tsv", "tsv");
        const csv = csv_.map(row => row.map(str => str.replace(/"/g, "")));
        // verifications
        const t1 = PROJECTS.map(p => p.title).sort();
        const t2 = csv.map(row => row[0]).filter(str => str !== "").sort();
        if(t1.length !== t2.length) {
            console.warn("project count mismatch, json:", t1.length, "csv:", t2.length);
            for(const t of t1)
                if(!t2.includes(t)) console.log(t, "not in csv");
            for(const t of t2)
                if(!t1.includes(t)) console.log(t, "not in json");
        }
        // process
        const tags = csv[0];
        const tagsDict = {};
        for(let i = 1; i < csv.length; i++) {
            const row = csv[i];
            const title = row[0];
            tagsDict[title] = [];
            for(let j = 1; j < tags.length; j++)
                if(row[j] !== "")
                    tagsDict[title].push(tags[j])
        }
        PROJECTS.forEach(p => {
            p.tags = tagsDict[p.title];
        })
    }
    await addTagsFromCsvFile();


    // add order
    Object.values(PROJECTS).sort((p1, p2) => p2.year - p1.year).forEach(
        (p, i) => p.order = i
    );

    // put roles in tags
    PROJECTS.forEach(w => {
        if(!w.tags) w.tags = new Set();
        w.tags = new Set(w.tags);
        w.credits.forEach(p => {
            p.roles.forEach(r => {
                w.tags.add(r);
            });
        });
        w.tags = [...w.tags];
    });



    // MARK: HTML

    async function e(name, innerHTML="", parent=document.body, style={}) {
        const elm = document.createElement(name);
        elm.innerHTML = innerHTML;
        Object.assign(elm.style, style);
        if(parent) parent.appendChild(elm);
        return elm;
    };



    // MARK: Images

    let _pictoStar = null;
    async function pictoStar(color=C.pink) {
        const S = 50;
        if(!_pictoStar) {
            const cvs = document.createElement("canvas");
            const s = S / 2;
            cvs.width = cvs.height = S;
            const ctx = cvs.getContext("2d");
            ctx.fillStyle = color;
            ctx.beginPath();
            for(let i = 0; i < 10; i++) {
                const t = Math.PI * 2 * i / 10;
                const r = i % 2 === 0 ? s/2 : s;
                const x = Math.cos(t) * r + s;
                const y = Math.sin(t) * r + s;
                if(i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            _pictoStar = cvs;
        }
        const cvs = document.createElement("canvas");
        cvs.width = cvs.height = S;
        const ctx = cvs.getContext("2d");
        ctx.drawImage(_pictoStar, 0, 0);
        return cvs;
    }

    let _pictoVimeo = null;
    async function pictoVimeo() {
        const S = 32;
        if(!_pictoVimeo) {
            const cvs = document.createElement("canvas");
            cvs.width = cvs.height = S;
            const ctx = cvs.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(S/2, S/2, S/2, 0, Math.PI * 2);
            ctx.fill()
            ctx.fillStyle = "#284dab";
            ctx.font = `bold ${S / 2}px 'Arial'`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("V", S/2, S/2);
            _pictoVimeo = cvs;
        }
        const cvs = document.createElement("canvas");
        cvs.width = cvs.height = S;
        const ctx = cvs.getContext("2d");
        ctx.drawImage(_pictoVimeo, 0, 0);
        return cvs;
    }

    let _pictoYoutube = null;
    async function pictoYoutube() {
        const S = 32;
        if(!_pictoVimeo) {
            const cvs = document.createElement("canvas");
            cvs.width = cvs.height = S;
            const ctx = cvs.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(S/2, S/2, S/2, 0, Math.PI * 2);
            ctx.fill()
            ctx.fillStyle = "#c62828";
            ctx.font = `bold ${S / 2}px 'Arial'`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("Y", S/2, S/2);
            _pictoVimeo = cvs;
        }
        const cvs = document.createElement("canvas");
        cvs.width = cvs.height = S;
        const ctx = cvs.getContext("2d");
        ctx.drawImage(_pictoVimeo, 0, 0);
        return cvs;
    }

    async function _thumbnailFallback(W, H, text="Pas d'aperçu disponible") {
        const cvs = document.createElement("canvas");
        [cvs.width, cvs.height] = [W, H];
        const ctx = cvs.getContext("2d");
        ctx.fillStyle = C.darkGrey;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = C.dimGrey;
        ctx.font = `bold ${H / 20}px 'Arial'`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, W/2, H/2);
        return cvs;
    }

    async function palettize(img, colorCount) {
        if(!img) {
            const c = [C.dimGrey, C.midGrey, C.light];
            const r = [];
            for(let i = 0; i < colorCount; i++)
                r.push(c[i % 3])
            return r;
        }
        const cvs2 = new OffscreenCanvas(img.width, img.height);
        const ctx2 = cvs2.getContext("2d");
        ctx2.drawImage(img, 0, 0);
        const u32 = ([a,b,g,r]) => a<<24 | b<<16 | g<<8 | r;
        const u8 = u => {
            const a = (u >>> 24) & 0xFF;
            const b = (u >>> 16) & 0xFF;
            const g = (u >>> 8) & 0xFF;
            const r =  u & 0xFF;
            return [a, b, g, r];
        }
        const buf32 = new Uint32Array(ctx2.getImageData(0, 0, img.width, img.height).data.buffer);
        const colors = {};
        for(let i = 0; i < buf32.length; i++) {
            const [a, b, g, r] = u8(buf32[i]);
            if(r + g + b < 12) continue; // avoid blacks
            const id = u32([a, b, g, r]);
            if(!colors[id])
                colors[id] = 0;
            colors[id]++;
        }
        if(Object.keys(colors).length === 0)
            colors[0] = 0;
        const colSort =
            Object.entries(colors)
            .sort((p1, p2) => p2[1] - p1[1])
            .map(([color, score]) => color);
        const selectedColors = [u8(Number(colSort[0]))];
        const selectedColorCount = colorCount;
        const minDistSqr = 50 ** 2;
        let h = 0;
        const distSqr = ([,b1,g1,r1],[,b2,g2,r2]) => (r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2;
        for(let i = 0; i < colSort.length; i++) {
            const cand = u8(Number(colSort[i]));               
            if(selectedColors.every(elected => distSqr(elected, cand) > minDistSqr)) {
                selectedColors.push(cand);
                h++;
            }
            if(h === selectedColorCount - 1)
                break;
        }
        while(selectedColors.length < selectedColorCount)
            selectedColors.push(selectedColors[0]);
        return selectedColors;        
    }

    async function pictoPlayFromImage(img, W, H) {
        if(!img)
            return _thumbnailFallback(W, H);
        const cvs = document.createElement("canvas");
        [cvs.width, cvs.height] = [W, H];
        const ctx = cvs.getContext("2d");
        const colors = await palettize(img, 3);
        let c = 0;
        ctx.fillStyle = hex(colors[c++]);
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = hex(colors[c++]);
        const r2 = H/7;
        ctx.beginPath()
        ctx.arc(W/2, H/2, r2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hex(colors[c++]);
        ctx.beginPath();
        const he = r2 * 0.55;
        const wi = he * 0.866;
        const woff = H/2 * 0.04;
        ctx.moveTo(W/2 - wi + woff, H/2 - he);
        ctx.lineTo(W/2 + wi + woff, H/2);
        ctx.lineTo(W/2 - wi + woff, H/2 + he);
        ctx.closePath();
        ctx.fill();
        return cvs;
    }

    async function verticalColorsFromImage(img, W, H, colorCount) {
        if(!img)
            return _thumbnailFallback(W, H);
        const cvs = document.createElement("canvas");
        [cvs.width, cvs.height] = [W, H];
        const ctx = cvs.getContext("2d");
        const colors = await palettize(img, colorCount);
        colors.forEach((c, i) => {
            ctx.fillStyle = hex(c);
            ctx.fillRect(W * i / colors.length, 0, W, H);
        });
        return cvs;
    }

    const YOUTUBETHUMBNAILSSPECS = {
        "default":         [120, 90],
        "mqdefault":      [320, 180],
        "hqdefault":      [480, 360],
        "sddefault":      [640, 480],
        "maxresdefault": [1280, 720]
    }
    async function getYoutubeThumbnail(url, size="default") {
        if(!Object.keys(YOUTUBETHUMBNAILSSPECS).includes(size))
            size = "default";
        try {
            const id = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^&?/]+)/)?.[1];
            const src = `https://img.youtube.com/vi/${id}/${size}.jpg`;
            const img = await new Promise((resolve, reject) => {
                const img_ = new Image();
                img_.crossOrigin = "anonymous";
                img_.onload = () => resolve(img_);
                img_.onerror = () => resolve(null);
                img_.src = src;
            });
            if(!img) throw new Error("youtube thumbnail failed");
            return img;
        } catch {
            const [W, H] = YOUTUBETHUMBNAILSSPECS[size];
            return await _thumbnailFallback(W, H);
        }
    }


    // MARK: iframes

    async function embedYouTube(youtubeId) {
        try {
            const iframe = document.createElement("iframe");
            iframe.src = `https://www.youtube.com/embed/${youtubeId}`;
            iframe.allow = "picture-in-picture; web-share";
            iframe.allowFullscreen = true;
            iframe.loading = "lazy";
            iframe.style.border = "0";
            return iframe;
        } catch {
            return null
        }
    }

    async function embedVimeo(vimeoId) {
        try {
            const iframe = document.createElement("iframe");
            iframe.src = `https://player.vimeo.com/video/${vimeoId}`;
            iframe.allow = "autoplay; fullscreen; picture-in-picture";
            iframe.allowFullscreen = true;
            iframe.loading = "lazy";
            iframe.style.border = "0";
            return iframe;
        } catch {
            return null;
        }
    }

    async function embedViedo(url) {
        try {
            const u = new URL(url);
            if (u.hostname.includes("youtube.com"))
                return await embedYouTube(
                    u.searchParams.get("v") ||
                    u.pathname.match(/(?:embed|shorts)\/([^/?]+)/)?.[1]
                )
            else if(u.hostname === "youtu.be")
                return await embedYouTube(u.pathname.slice(1));
            else if(u.hostname.includes("vimeo.com"))
                return await embedVimeo(u.pathname.match(/\/(\d+)/)?.[1]);
            else
                return null;
        } catch {
            return null;
        }
    }





    // MARK: Catergories

    const tagButtons_Div = document.getElementById("tagButtons_Div");

    const BUTTONSTYLE = {
        // type
        layout: {
            fontFamily: "Roboto", fontSize: "12px", fontWeight: "600",
            borderRadius: "3px", width: "50px",
            border: `1px solid ${C.dark}`
        },
        select: {
            fontFamily: "Roboto", fontSize: "12px", fontWeight: "600",
            borderRadius: "99px",
            padding: "4px 6px",
            border: `1px solid ${C.dark}`
        },
        // state
        active: {
            color: C.dark, backgroundColor: C.yellow,
            textDecoration: "none",
        },
        inactive: {
            color: C.dark, backgroundColor: C.darkGrey,
            textDecoration: "none",
        },
        hover: {
             border: `1px solid ${C.midGrey}`,
        },
        notHover: {
             border: `1px solid ${C.dark}`,
        }
    }

    // MARK: Limits

    const selectStyle = {
        ...BUTTONSTYLE.select,
        ...BUTTONSTYLE.active,
        textAlign: "center"
    };
    const optionStyle = {
        textAlign: "center"
    };

    const category_Sel = await e("select", "", tagButtons_Div,
        selectStyle
    );
    category_Sel.addEventListener("change", () => {display();});
    const CAT = {
        "Commandes": {
            pos: ["Commercial"],
            neg: ["Self Production"]
        },
        "Courts-métrages": {
            pos: ["Short Movie", "Self Production", "Fiction", "Music Video"],
            neg: ["Commercial"]
        },
        "Tout": {
            pos: [
                "Commercial", "Miscellaneous", "Humour", "Self Production", "Festival", "Short Movie", "Fiction", "Music Video",
                "Illustration", "Animation", "Motion Design", "3D", "Diretor Of Photography", "VFX", "Acting", "Photography", "Miscellaneous", "Humour", "Script", "Sound Design", "Production", "Editing", "Music", "Other", "Voice", "Directing", "Mastering", "Mix", "Art Direction", "Storyboard"
            ],
            neg: []
        }
    }
    for(const label of Object.keys(CAT)) {
        const opt = await e("option", label, category_Sel, optionStyle);
        opt.value = label;
    }
    category_Sel.value = DEFAULTCATEGORY;

    const ageLimit_sel = await e("select", "", tagButtons_Div,
        selectStyle
    );
    ageLimit_sel.addEventListener("change", () => {display();});
    for(const [label, value] of  [
        ["Tout (16+)", 16],
        ["12+", 12],
        ["7+", 7],
        ["Tout public", 1]
    ]){
        const opt = await e("option", label, ageLimit_sel, optionStyle);
        opt.value = value;
    }
    ageLimit_sel.value = DEFAULTAGELIMIT;

    // MARK: Year limit

    const yearLimit_sel = await e("select", "", tagButtons_Div,
        selectStyle
    );
    yearLimit_sel.addEventListener("change", () => {display();});
    for(const [label, value] of  [
        ["après 2025", 2025],
        ["après 2020", 2020],
        ["après 2015", 2015],
        ["après 2010", 2010],
        ["Tout", 0],
    ]) {
        const opt = await e("option", label, yearLimit_sel, optionStyle);
        opt.value = value;
    }
    yearLimit_sel.value = DEFAULTYEARLIMIT;

    // MARK: Rating limit

    const ratingLimit_Sel = await e("select", "", tagButtons_Div, 
        selectStyle
    );
    for(const [label, value] of  [
        ["★ Top", 5],
        ["★ Bien", 3],
        ["★ Tout", 0],
    ]) {
        const opt = await e("option", label, ratingLimit_Sel, optionStyle);
        opt.value = value;
    }
    ratingLimit_Sel.value = DEFAULTRATINGLIMIT;



    // MARK: Layouts

    const LAYOUTS = { // Base, filled later with more
        // MARK: Tiny
        "mini": { // the key becomes the button label in UI
            containerStyle: {
                display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "20px",
                justifyContent: "space-between",
                maxWidth: "400px", margin: "30px auto"
            },
            createVideoBloc: async (p, layout) => {
                const videoBloc = await e("span", "", null, {
                    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "7px",
                    fontFamily: "Roboto", fontWeight: "500", fontSize: "14px",
                    order: p.order
                });
                for(let i = 0; i < p.links.length; i++) {
                    let a;
                    if(i === 0)
                        a = await e("a", fTitle(p.title), videoBloc, {
                            color: C.light, fontWeight: "600"
                        });
                    else
                        a = await e("a", `lien ${i + 1}`, videoBloc, {
                            color: C.light, fontWeight: "300"
                        });
                    a.href = p.links[i].url
                }
                return videoBloc;
            }
        },
        // MARK: Small
        "petit": {
            containerStyle: {
                display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "10px"
            },
            createVideoBloc: async (p, layout) => {
                const [W, H] = YOUTUBETHUMBNAILSSPECS["default"];
                const videoBloc = await e("span", "", null, {
                    display: "flex", flexDirection: "column", flexWrap: "wrap", gap: "3px",
                    width: `${W}px`,
                    order: p.order
                });
                const title = await e("span", fTitle(p.title), videoBloc, {
                    display: "flex", alignItems: "flex-end",
                    fontSize: "12px", height: "40px",
                });
                let videoElm;
                if(!p.links) p.links = [];
                if(p.links.length === 0) p.links.push({url: null, description: null, host: null});
                const link = p.links[0]; // only displayed link (others placed in a href)
                if(!link[layout]) link[layout] = {};
                if(link[layout].thumbnail) {
                    videoElm = link[layout].thumbnail;
                } else {
                    videoElm = await getYoutubeThumbnail(link.url, "default");
                    const thumbnail = videoElm;
                    thumbnail.addEventListener("click", async () => {
                        window.open(link.url, "_blank");
                    });
                    link[layout].thumbnail = videoElm;
                }
                Object.assign(videoElm.style, {
                    width: `${W}px`, height: `${H}px`,
                    backgroundColor: "#444", cursor: "pointer"
                });
                videoBloc.appendChild(videoElm);

                if(p.client)
                    await e("span", p.client, videoBloc, {
                        textAlign: "right", color: C.pink,
                        fontFamily: "Roboto", fontWeight: "600", fontSize: "10px"
                    });
                if(p.team)
                    await e("span", p.team, videoBloc, {
                        textAlign: "right", color: C.cyan,
                        fontFamily: "Roboto", fontWeight: "600", fontSize: "10px"
                    });
                if(p.links.length > 1) {
                    const otherLinks = await e("div", "", videoBloc, {
                        display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "3px",
                        fontFamily: "Roboto", fontWeight: "600", fontSize: "10px"
                    });
                    for(let i = 1; i < p.links.length; i++) {
                        const a = await e("a", `vidéo ${i + 1}`, otherLinks, {
                            color: C.dark, backgroundColor: C.midGrey,
                            fontSize: "8px", textDecoration: "none",
                            padding: "0 5px", borderRadius: "10px"
                        });
                        a.href = p.links[i].url;
                    }
                }
                return videoBloc;
            }
        },
        // MARK: Meduim
        "moyen": {
            containerStyle: {
                display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "80px 40px",
                justifyContent: "center",
                marginTop: "30px"
            },
            createVideoBloc: async (p, layout) => {
                const [W, H] = [400, 210];
                const videoBloc = await e("div", "", null, {
                    display: "flex", flexDirection: "column", width: `${W}px`, gap: "7px",
                    order: p.order
                });

                const header = await e("div", "", videoBloc, {
                    display: "flex", flexDirection: "row", flexWrap: "nowrap", gap: "5px",
                    width: `${W}px`, height: "50px"
                });
                const titleYear = await e("div", "", header, {
                    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "7px",
                    alignContent: "flex-end", alignItems: "flex-end",
                    width: "70%"
                })
                const title = await e("div", fTitle(p.title), titleYear, {
                    fontFamily: "Roboto Slab", fontSize: "22px", fontWeight: "700"
                });
                const year = await e("div", p.year, titleYear, {
                    fontFamily: "Roboto", fontSize: "22px", fontWeight: "100", color: C.midGrey
                });
                if (p.client !== null) {
                    const cc = await e("div", "", header, {
                        display: "flex", alignItems: "flex-end", justifyContent: "flex-end",
                        width: "30%", height: "50px"
                    });
                    const client = await e("div", p.client, cc, {
                        fontSize: "14px", fontWeight: "600",
                        textAlign: "center",
                        color: "#fff", backgroundColor: C.pink,
                        padding: "3px 5px", borderRadius: "4px",
                        maxWidth: "100%", minWidth: "40px",
                        boxSizing: "border-box"
                    });
                }

                let videoElm;
                if(!p.links) p.links = [];
                if(p.links.length === 0) p.links.push({url: null, description: null, host: null});
                const link = p.links[0]; // only displayed link (others placed in a href)
                if(!link[layout]) link[layout] = {};
                if(link[layout].iframe) {
                    videoElm = link[layout].iframe;
                } else if(link[layout].thumbnail) {
                    videoElm = link[layout].thumbnail;
                } else {
                    const img = await getYoutubeThumbnail(link.url, "default");
                    videoElm = await verticalColorsFromImage(img, W, H, 5);
                    const thumbnail = videoElm;
                    thumbnail.addEventListener("mouseenter", async () => {
                        const iframe = await embedViedo(link.url);
                        if(!iframe) return; // ça réessaie à chaque nouveau mouseenter si les précédents ont échoué
                        [iframe.width, iframe.height] = [W, H]; // pas style, width et height "directs"
                        link[layout].iframe = iframe;
                        thumbnail.replaceWith(iframe);
                    });
                    link[layout].thumbnail = videoElm;
                }
                Object.assign(videoElm.style, {
                    width: `${W}px`, height: `${H}px`,
                    backgroundColor: C.dark
                });
                videoBloc.appendChild(videoElm);

                const desc = await e("span", p.description, videoBloc, {
                    fontFamily: "Roboto", fontSize: "14px"
                });

                const credits = await e("span", "", videoBloc, {
                    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "2px",
                    fontSize: "10px", fontFamily: "Roboto"
                });
                for(const person of p.credits) {
                    if(person.name) {
                        const name = await e("span", person.name, credits, {
                            color: C.midGrey
                        });
                    }
                    if(person.roles) {
                        for(const f of person.roles) {
                            const fun = await e("span", f, credits, {
                                display: "flex", flexDirection: "column",
                                fontStyle: "italic",
                                color: C.dimGrey
                            });
                        }
                    }
                    if(person.name || person.roles)
                        credits.innerHTML += "&nbsp;"
                }

                if(p.awards){
                    const awards = await e("div", "", videoBloc, {
                        display: "flex", flexDirection: "column"
                    });
                    for(const aw of p.awards) {
                        const elm = await e("span", "", awards, {
                            display: "flex", flexDirection: "row", alignItems: "center", gap: "5px",
                            fontSize: "9px"
                        });
                        const medal = await pictoStar(C.light);elm.appendChild(medal);Object.assign(medal.style, {
                            width: "9px"
                        });
                        const title = await e("span", aw.title, elm, {
                            fontFamily: "Roboto Slab", fontStyle: "italic", fontWeight: "700"
                        });
                        const org = await e("span", aw.organisation, elm, {
                            fontFamily: "Roboto", fontWeight: "300", color: C.pink
                        });
                        const year = await e("span", aw.year, elm, {
                            fontFamily: "Roboto", fontWeight: "100"
                        });
                    }
                }
                if(p.links.length > 1) {
                    const otherLinks = await e("div", "", videoBloc, {
                        display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "5px",
                        fontFamily: "Roboto", fontWeight: "600", fontSize: "10px"
                    });
                    for(let i = 1; i < p.links.length; i++) {
                        const a = await e("a", `vidéo ${i + 1}`, otherLinks, {
                            color: C.dark, backgroundColor: C.midGrey,
                            fontSize: "12px", textDecoration: "none",
                            padding: "0 10px", borderRadius: "10px"
                        });
                        a.href = p.links[i].url;
                    }
                }

                return videoBloc;
            }
        },
        // MARK: Big
        "grand": {
            containerStyle: {
                display: "flex", flexDirection: "column", gap: "80px 40px",
                alignItems: "center", marginTop: "20px",
            },
            createVideoBloc: async (p, layout) => {
                const [W, H] = [1200, 800];
                const videoBloc = await e("div", "", null, {
                    display: "flex", flexDirection: "column", width: `${W}px`, gap: "15px",
                    order: p.order
                });

                let videoElm;
                if(!p.links) p.links = [];
                if(p.links.length === 0) p.links.push({url: null, description: null, host: null});
                const link = p.links[0]; // only displayed link (others placed in a href)
                if(!link[layout]) link[layout] = {};
                if(link[layout].iframe) {
                    videoElm = link[layout].iframe;
                } else if(link[layout].thumbnail) {
                    videoElm = link[layout].thumbnail;
                } else {
                    const img = await getYoutubeThumbnail(link.url, "default");
                    videoElm = await verticalColorsFromImage(img, W, H, 5);
                    const thumbnail = videoElm;
                    thumbnail.addEventListener("mouseenter", async () => {
                        const iframe = await embedViedo(link.url);
                        if(!iframe) return; // ça réessaie à chaque nouveau mouseenter si les précédents ont échoué
                        [iframe.width, iframe.height] = [W, H]; // pas style, width et height "directs"
                        link[layout].iframe = iframe;
                        thumbnail.replaceWith(iframe);
                    });
                    link[layout].thumbnail = videoElm;
                }
                Object.assign(videoElm.style, {
                    width: `${W}px`, height: `${H}px`,
                    backgroundColor: C.dark
                });
                videoBloc.appendChild(videoElm);

                const texts = await e("div", "", videoBloc, {
                    display: "flex", flexDirection: "row", gap: "30px",
                    alignItems: "baseline"
                });

                const A = await e("div", "", texts, {
                    display: "flex", flexDirection: "column", gap: "7px",
                    alignItems: "flex-start",
                });
                const titleYear = await e("div", "", A, {
                    display: "inline",
                    paddingBottom: "10px", marginBottom: "10px", borderBottom: `1px solid ${C.light}`
                });
                const title = await e("div", p.title, titleYear, {
                    display: "inline", whiteSpace: "nowrap",
                    fontWeight: "600", fontSize: "24px",
                    marginRight: "7px"
                });
                const year = await e("div", p.year, titleYear, {
                    display: "inline",
                    fontFamily: "Roboto", fontSize: "20px", fontWeight: "100",
                });
                if(p.awards)
                    for(const aw of p.awards) {
                        const elm = await e("span", "", A, {
                            display: "flex", flexDirection: "row", flexWrap: "nowrap", alignItems: "center", gap: "5px",
                            fontSize: "12px", whiteSpace: "nowrap", marginLeft: "10px"
                        });
                        const medal = await pictoStar();elm.appendChild(medal);Object.assign(medal.style, {
                            width: "16px"
                        });
                        const title = await e("span", aw.title, elm, {
                            fontFamily: "Roboto Slab", fontStyle: "italic", fontWeight: "700"
                        });
                        const org = await e("span", aw.organisation, elm, {
                            fontFamily: "Roboto", fontWeight: "300"
                        });
                        const year = await e("span", aw.year, elm, {
                            fontFamily: "Roboto", fontWeight: "100"
                        });
                    }

                if(p.client) {
                    const client = await e("span", p.client, texts, {
                        fontFamily: "Roboto Slab", fontSize: "12px", fontWeight: "700",
                        color: C.light, backgroundColor: C.pink,
                        borderRadius: "4px",
                        padding: "3px 10px",
                        width: "fit-content",
                    });
                }

                const B = await e("div", "", texts, {
                    display: "flex", flexDirection: "column", gap: "15px",
                    maxWidth: "300px",
                });
                const desc = await e("span", p.description, B, {
                    fontFamily: "Roboto", fontSize: "14px",
                });
                const tags = await e("div", "", B, {
                    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "6px",
                });
                for(const t of p.tags) {
                    const tg = await e("span", t, tags, {
                        fontSize: "10px", fontWeight: "400", fontStyle: "italic",
                        color: C.dark    , backgroundColor: C.darkGrey,
                        padding: "0 13px 2px 10px",
                        borderRadius: "10px",
                    });
                }

                const credits = await e("span", "", texts, {
                    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "15px",
                    fontFamily: "Roboto", fontSize: "10px",
                    margin: "0 30px 0 0"
                });
                for(const person of p.credits) {
                    if(!person.name) continue;
                    const col = await e("div", "", credits, {
                        display: "flex", flexDirection: "column", maxWidth: "160px"
                    });
                    const name = await e("span", person.name, col, {
                        color: C.midGrey
                    });
                    if(person.roles) {
                        for(const f of person.roles) {
                            const fun = await e("span", f, col, {
                                display: "flex", flexDirection: "column",
                                fontStyle: "italic",
                                color: C.dimGrey
                            });
                        }
                    }
                }

                if(p.links.length > 1) {
                    const otherLinks = await e("div", "", texts, {
                        display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "5px",
                        fontFamily: "Roboto", fontWeight: "600", fontSize: "10px"
                    });
                    for(let i = 1; i < p.links.length; i++) {
                        const a = await e("a", `vidéo ${i + 1}`, otherLinks, {
                            color: C.dark, backgroundColor: C.midGrey,
                            fontSize: "12px", textDecoration: "none",
                            padding: "0 10px", borderRadius: "10px"
                        });
                        a.href = p.links[i].url;
                    }
                }

                return videoBloc;
            }
        }
    };



    // MARK: Layouts complete

    const displaySizeButton_Div = document.getElementById("displaySizeButton_Div");

    const videoGrid_Div = document.getElementById("videoGrid_Div");

    // add div
    for(const [k, ly] of Object.entries(LAYOUTS)) {
        ly.active = k === DEFAULTLAYOUT;
        ly.div = await e("div", "", videoGrid_Div, ly.containerStyle);
        ly.div.style.display = ly.active ? "flex" : "none";
    }
    // add buttons
    if(Object.keys(LAYOUTS).length === 4) {
        const labels = Object.keys(LAYOUTS);
        let l = 0;
        for(let i = 0; i < 2; i++) {
            const gp = await e("div", "", displaySizeButton_Div, {
                display: "flex", flexDirection: "row", flexWrap: "wrap"
            });
            for(let i = 0; i < 2; i++) {
                const k = labels[l++];
                LAYOUTS[k].btn = await e("button", k, gp, {});
            }
        }
    } else {
        for(const [k, ly] of Object.entries(LAYOUTS))
            ly.btn = await e("button", k, displaySizeButton_Div, {});
    }
    for(const ly of Object.values(LAYOUTS)) {
        const stateStyle = ly.active ? BUTTONSTYLE.active : BUTTONSTYLE.inactive;
        Object.assign(ly.btn.style, 
            {...BUTTONSTYLE.layout,...stateStyle}
        );
    }

    // button listeners
    for(const [k, v] of Object.entries(LAYOUTS)) {
        v.btn.addEventListener("click", async () => {
            for(const [k2, v2] of Object.entries(LAYOUTS)) {
                v2.active = k === k2;
                Object.assign(v2.btn.style,
                    v2.active ? BUTTONSTYLE.active : BUTTONSTYLE.inactive
                );
            }
            await display(k);
        });
        v.btn.addEventListener("mouseenter", async () => {
            Object.assign(v.btn.style, BUTTONSTYLE.hover);
        });
        v.btn.addEventListener("mouseleave", async () => {
            Object.assign(v.btn.style, BUTTONSTYLE.notHover);
        });
    }

    async function disableButtons() {
        for(const v of Object.values(LAYOUTS))
            v.btn.disabled = true;
    }
    async function enableButtons() {
        for(const v of Object.values(LAYOUTS))
            v.btn.disabled = false;
    }

    // MARK: DISPLAY

    async function display({
        specificLayout=null,
        specificTags=null, // {pos: [], neg: []}
        specificYear=null,
        specificAgeL=null,
        specificRtng=null
    }={}) {
        await disableButtons();
        try {
            // layout
            const availableLayouts = Object.keys(LAYOUTS);
            const layout = specificLayout && availableLayouts.includes(specificLayout)
                ? specificLayout
                : availableLayouts.find(k => LAYOUTS[k].active) ?? availableLayouts[0]
            ;
            for(const [k, ly] of Object.entries(LAYOUTS))
                ly.div.style.display =
                    k === layout ? "flex" : "none";
            // tags and limits
            const tagsPos = new Set(specificTags?.pos ?? CAT[category_Sel.value].pos) ?? CAT[DEFAULTCATEGORY].pos;
            const tagsNeg = new Set(specificTags?.neg ?? CAT[category_Sel.value].neg) ?? CAT[DEFAULTCATEGORY].neg;
            const allTags = !specificTags && category_Sel.value === "Tout";
            const yearLimit    = specificYear ?? Number(yearLimit_sel.value) ?? DEFAULTYEARLIMIT;
            const ageLimit     = specificAgeL ?? Number(ageLimit_sel.value) ?? DEFAULTAGELIMIT;
            const ratingLimit  = specificRtng ?? DEFAULTRATINGLIMIT;
            const isOk = p =>
                allTags || (
                    p.tags.some(t => tagsPos.has(t))
                    && !p.tags.some(t => tagsNeg.has(t))
                )
                && !p.links.some(l => l.ageLimit > ageLimit)
                && p.links.some(l => l.rating >= ratingLimit)
                && (p.year && p.year >= yearLimit)
            const misP = PROJECTS.filter(p => !p[layout] && isOk(p));
            // process
            await Promise.all(
                misP.map(async p => {
                    p[layout] = {};
                    p[layout].div = await LAYOUTS[layout].createVideoBloc(p, layout);
                    LAYOUTS[layout].div.appendChild(p[layout].div);
            }));
            for(const p of PROJECTS) {
                if(p[layout])
                    p[layout].div.style.display =
                        isOk(p) ? "flex" : "none";
            }
        } catch (e) {
            console.error("Error in display()", e);
            throw e;
        } finally {
            await enableButtons();
        }
    }

    await display();

}
main();
