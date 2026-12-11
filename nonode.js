(async() => {
const fs = require('fs/promises');
const content = await fs.readFile('ouais.txt', 'utf8');
fs.writeFile("ouais-copy.txt", content);
})();
