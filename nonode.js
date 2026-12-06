fs = require('fs/promises');

(async()=>{

r = await fs.readFile("tohm-works_17.json", 'utf8');
projects = JSON.parse(r);

const tags = new Set();
projects.forEach(p => 
    p.tags.forEach(t => 
        tags.add(t)
    )
)
console.log([...tags])
// fs.writeFile(filePath, content);


})()
