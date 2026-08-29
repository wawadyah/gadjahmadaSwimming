const fs = require('fs');

function sanitizeApi() {
    let files = [
        'app/api/admin/hasil-acara/category/[id]/route.ts',
        'app/api/manager/hasil-acara/category/[id]/route.ts'
    ];

    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');

        // Add sanitization before grouping
        c = c.replace(
            /uniqueRows\.forEach\(r => counts\.set\(r\.institution, \(counts\.get\(r\.institution\) \|\| 0\) \+ 1\)\);/,
            `uniqueRows.forEach(r => {
        // Hapus embel-embel "TIM 1", "TIM-2", "Tim X" dari nama aslinya jika sudah terlanjur ada di database
        r.institution = r.institution.replace(/\\s+TIM[-\\s]?\\d+$/i, '').trim();
        counts.set(r.institution, (counts.get(r.institution) || 0) + 1);
      });`
        );

        fs.writeFileSync(file, c, 'utf8');
    }
}

sanitizeApi();
console.log('Sanitization added!');
