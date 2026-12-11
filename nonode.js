const fs = require('fs');

const PROJETCS = JSON.parse(fs.readFileSync('tohm-works.json', 'utf8'));

let actors = "Marco Lungo, Charles Mouron, Giulia Crescenzi, Christian Denisart, Patrice Bussy, Thibaud Pedraja"
actors = actors.split(",")

actors.forEach(a => {
    console.log("{")
    console.log(`    "name": "${a}",`)
    console.log(`    "roles": ["Acting"]`)
    console.log("},")
})

// fs.writeFileSync('tohm-works.json', JSON.stringify(PROJETCS, null, 4), "utf8");
