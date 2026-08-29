const fs = require('fs');

function fixCaseSensitivity() {
    let files = [
        'app/api/admin/hasil-acara/category/[id]/route.ts',
        'app/api/manager/hasil-acara/category/[id]/route.ts'
    ];

    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');

        // Replace the counting logic
        c = c.replace(
            /uniqueRows\.forEach\(r => \{\s*\/\/[^\n]+\n\s*r\.institution = r\.institution\.replace\(\/\\s\+TIM\[-\\s\]\?\\d\+\$\/i, ''\)\.trim\(\);\s*counts\.set\(r\.institution, \(counts\.get\(r\.institution\) \|\| 0\) \+ 1\);\s*\}\);\s*uniqueRows\.forEach\(r => \{\s*if \(\(counts\.get\(r\.institution\) \|\| 0\) > 1\) \{\s*const idx = \(currCounts\.get\(r\.institution\) \|\| 0\) \+ 1;\s*currCounts\.set\(r\.institution, idx\);\s*r\.institution = `\$\{r\.institution\} TIM-\$\{idx\}`;/,
            `uniqueRows.forEach(r => {
        // Hapus embel-embel "TIM 1", "TIM-2", "Tim X" dari nama aslinya jika sudah terlanjur ada di database
        r.institution = r.institution.replace(/\\s+TIM[-\\s]?\\d+$/i, '').trim();
        const key = r.institution.toUpperCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      });
      uniqueRows.forEach(r => {
        const key = r.institution.toUpperCase();
        if ((counts.get(key) || 0) > 1) {
          const idx = (currCounts.get(key) || 0) + 1;
          currCounts.set(key, idx);
          r.institution = \`\${r.institution} TIM-\${idx}\`;`
        );

        fs.writeFileSync(file, c, 'utf8');
    }
}

fixCaseSensitivity();
console.log('Case sensitivity fixed!');
