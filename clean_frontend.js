const fs = require('fs');

function cleanFrontend() {
    let files = ['app/admin/hasil-acara/page.tsx', 'app/(manager)/hasil-acara/page.tsx'];
    
    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');
        
        // Remove grouping block from IIFE
        // This regex looks for `const isEstafet = ... if (isEstafet) { ... } return displayRows...`
        // We will just replace the whole grouping logic with simple mapping.
        c = c.replace(
            /if \(isEstafet\) \{[\s\S]*?displayRows = Array\.from\(uniqueLanes\.values\(\)\);[\s\S]*?const currCounts = new Map\(\);[\s\S]*?\}\);[\s\S]*?\}/g,
            ""
        );

        // Also athleteName logic can be simplified, but let's just make it use r.institusi if isEstafet (wait, if I fix backend, the backend will return r.institusi = "Universitas Padjadjaran TIM-1", so we don't need athleteName trick for institusi!).
        c = c.replace(
            /const athleteName = \(r as any\)\._teamName \? \(r as any\)\._teamName : r\.nama;/g,
            "const athleteName = r.nama;"
        );
        c = c.replace(
            /const athleteName = \(row as any\)\._teamName \? \(row as any\)\._teamName : row\.nama;/g,
            "const athleteName = row.nama;"
        );

        fs.writeFileSync(file, c, 'utf8');
    }
}

cleanFrontend();
console.log('Frontend cleaned!');
