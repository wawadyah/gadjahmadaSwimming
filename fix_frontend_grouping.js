const fs = require('fs');

function fixFrontend() {
    let files = ['app/admin/hasil-acara/page.tsx', 'app/(manager)/hasil-acara/page.tsx'];
    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');
        
        c = c.replace(/r\.waktu \+ '-' \+ r\.institusi/g, 'r.team_key');
        
        fs.writeFileSync(file, c, 'utf8');
    }
}

fixFrontend();
console.log('Frontend grouping fixed');
