const fs = require('fs');

const f = fs.readFileSync('tohm-works.csv', 'utf8');
const csv = f.split("\n").map(row => row.split(","));

for(let i = 0; i < csv.length; i++)
    for(let j = 0; j < csv[i].length; j++)
        csv[i][j] = `"${csv[i][j]}"`;

const rawCsv = csv.map(row => row.join(",")).join("\n");
// fs.writeFileSync('tohm-works.csv', rawCsv , "utf8");
