const fs = require('fs');

function fixInterfaces() {
    let files = ['app/admin/hasil-acara/page.tsx', 'app/(manager)/hasil-acara/page.tsx'];
    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');
        
        // FinalRow
        c = c.replace(
            /interface FinalRow \{/,
            "interface FinalRow {\n  team_key?: string"
        );
        
        // SementaraRow
        c = c.replace(
            /interface SementaraRow \{/,
            "interface SementaraRow {\n  team_key?: string"
        );
        
        // In Manager page, I used `(r as any).team_key` maybe? No I used `r.team_key`. Let's just rely on the interface.
        
        fs.writeFileSync(file, c, 'utf8');
    }
}

fixInterfaces();
console.log('Interfaces fixed');
