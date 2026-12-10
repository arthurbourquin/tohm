const path = require('path');
const fs = require('fs');

const fr = path.join('tohm-works.json');
const fw = path.join('tohm-works_99.json');
const content = fs.readFileSync(fr, 'utf8');

const JJ = JSON.parse(content);

const TAGS = new Set();
const ROLES = new Set();
JJ.forEach(w => {
    if(w.tags)
        w.tags.forEach(t => TAGS.add(t));
    if(w.credits)
        w.credits.forEach(c => c.roles.forEach(r => ROLES.add(r)));
});

console.log("")
console.log([...TAGS])
console.log("")
console.log([...ROLES])
console.log("")
// fs.writeFileSync(fw, rawOut, "utf8");