const fs = require('fs');

const PROJETCS = JSON.parse(fs.readFileSync('tohm-works.json', 'utf8'));

const names = new Set();
const roles = new Set(["Other"]);

PROJETCS.forEach(p => {
    p.credits.forEach(c => {
        if(c.name === "TBNT, Anthony Dubuis, Mathias Millioud, Philippe Khodara") {
            names.add('TBNT');
            names.add('Anthony Dubuis');
            names.add('Mathias Millioud');
            names.add('Philippe Khodara');
        } else if(c.name !== undefined && c.name !== '') {
            names.add(c.name);
        }
        c.roles.forEach(r => roles.add(r));
    });
})

const credits3D = [[""]];
let i = 0;
names.forEach(n => credits3D[0].push(n))
roles.forEach(r => credits3D.push([r]))

PROJETCS.forEach(proj => {
    proj.credits.forEach(person => {
        const roles = person.roles;
        for(let row = 1; row < credits3D.length; row++) {
            const role = credits3D[row][0];
            for(let col = 1; col < credits3D[0].length; col++) {
                const name = credits3D[0][col];
                if(roles.includes(role)) {
                    credits3D[row][col] = "v";
                } else {
                    credits3D[row][col] = "";
                }
            }
        }
    })
})


const credits3DJson = JSON.stringify(credits3D, null, 4);
// fs.writeFileSync('tohm-works-credits3D.json', credits3DJson , "utf8");
