const fs = require('fs');
const file = 'app/admin/hasil-acara/page.tsx';
let c = fs.readFileSync(file, 'utf8');

// For sementara, replace rank + '-' + institusi with r.lintasan
// It's the first one. We can just replace the first occurrence.
const parts = c.split('const uniqueLanes = new Map();');
if (parts.length === 4) {
    // parts[1] is sementara
    parts[1] = parts[1].replace(/uniqueLanes\.has\(r\.rank \+ '-' \+ r\.institusi\)/g, "uniqueLanes.has(r.lintasan)");
    parts[1] = parts[1].replace(/uniqueLanes\.set\(r\.rank \+ '-' \+ r\.institusi/g, "uniqueLanes.set(r.lintasan");
    
    // parts[2] is main final
    parts[2] = parts[2].replace(/uniqueLanes\.has\(r\.rank \+ '-' \+ r\.institusi\)/g, "uniqueLanes.has(r.waktu + '-' + r.institusi)");
    parts[2] = parts[2].replace(/uniqueLanes\.set\(r\.rank \+ '-' \+ r\.institusi/g, "uniqueLanes.set(r.waktu + '-' + r.institusi");
    
    // parts[3] is modal final (actually wait, my previous script changed uniqueIds to uniqueLanes?)
    // Wait, let's just replace all 'r.rank + '-' + r.institusi' globally in parts[3]
    parts[3] = parts[3].replace(/uniqueLanes\.has\(r\.rank \+ '-' \+ r\.institusi\)/g, "uniqueLanes.has(r.waktu + '-' + r.institusi)");
    parts[3] = parts[3].replace(/uniqueLanes\.set\(r\.rank \+ '-' \+ r\.institusi/g, "uniqueLanes.set(r.waktu + '-' + r.institusi");
    
    c = parts.join('const uniqueLanes = new Map();');
    fs.writeFileSync(file, c, 'utf8');
    console.log('Fixed!');
} else {
    console.log('Error: parts.length is', parts.length);
}
