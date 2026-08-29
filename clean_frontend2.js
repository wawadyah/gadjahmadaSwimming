const fs = require('fs');

function cleanFrontend() {
    let files = ['app/admin/hasil-acara/page.tsx', 'app/(manager)/hasil-acara/page.tsx'];
    
    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');
        
        // Block 1 (Admin Sementara)
        c = c.replace(
            /if \(isEstafet\) \{[\s\S]*?const currCounts = new Map\(\);\s*displayRows\.forEach\(r => \{[\s\S]*?\}\);\s*\}/,
            ""
        );
        // Clean any duplicate if it replaced only the first one
        c = c.replace(
            /if \(isEstafet\) \{[\s\S]*?const currCounts = new Map\(\);\s*displayRows\.forEach\(r => \{[\s\S]*?\}\);\s*\}/,
            ""
        );

        // Manager / Admin Final might have `r.team_key` instead of `r.lintasan`.
        c = c.replace(
            /if \(isEstafet\) \{[\s\S]*?const currCounts = new Map\(\);\s*displayRows\.forEach\([a-zA-Z0-9_]+ => \{[\s\S]*?\}\);\s*\}/g,
            ""
        );

        c = c.replace(/const athleteName = \(r as any\)\._teamName \? \(r as any\)\._teamName : r\.nama;/g, 'const athleteName = r.nama;');
        c = c.replace(/const athleteName = \(row as any\)\._teamName \? \(row as any\)\._teamName : row\.nama;/g, 'const athleteName = row.nama;');
        c = c.replace(/\{renderMedal\(isEstafet \? \(\(sementaraPage - 1\) \* itemsPerSementaraPage \+ i \+ 1\) : r\.rank, false\)\}/g, '{renderMedal(r.rank, false)}');
        
        fs.writeFileSync(file, c, 'utf8');
    }
}

cleanFrontend();
console.log('Frontend cleaned!');
