const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'app/admin/hasil-acara/page.tsx');
let c = fs.readFileSync(file, 'utf8');

c = c.replace(/uniqueLanes\.has\(r\.lintasan\)/g, "uniqueLanes.has(r.rank + '-' + r.institusi)");
c = c.replace(/uniqueLanes\.set\(r\.lintasan/g, "uniqueLanes.set(r.rank + '-' + r.institusi");

fs.writeFileSync(file, c, 'utf8');
console.log('Done!');
