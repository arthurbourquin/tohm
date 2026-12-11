# Structure

- html page: `tohm-works.html` needs
    - script: `tohm-works.js` needs
        - json data (general): `tohm-works.json`
        - csv data (tags): `tohm-works.csv`
- explainations here in `tohm-works.md`





# Enrich JS object with `.csv` tags

```js
const rawCsv = fs.readFileSync("tohm-works.csv", 'utf8')

async function setTags(PROJECTS, rawCsv) {
    const csv = rawCsv.split("\n").map(row => row.split(","));
    // verifications
    const t1 = PROJECTS.map(p => p.title).sort();
    const t2 = csv.map(row => row[0]).filter(str => str !== "").sort();
    if(t1.length !== t2.length)
        console.warn("project count mismatch");
    for(let i = 0; i < t1.length; i++)
        if(t1[i] !== t2[i])
            console.warn("project mismatch", t1[i], t2[i])
    // process
    const tags = csv[0];
    const tagsDict = {};
    for(let i = 1; i < csv.length; i++) {
        const row = csv[i];
        const key = row[0];
        tagsDict[key] = [];
        for(let j = 1; j < tags.length; j++)
            if(row[j] !== "")
                tagsDict[key].push(tags[j])
    }
    PROJECTS.forEach(p => {
        p.tags = tagsDict[p.title];
    })
}

setTags(json, rawCsv);
```