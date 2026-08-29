const fs = require('fs');

function fixOrderBy() {
    let files = [
        'app/api/admin/hasil-acara/category/[id]/route.ts',
        'app/api/manager/hasil-acara/category/[id]/route.ts'
    ];

    for (let file of files) {
        let c = fs.readFileSync(file, 'utf8');

        // Add orderBy to heats
        c = c.replace(
            /where: \{ category_id: categoryId \},\s*include: \{/g,
            `where: { category_id: categoryId },
      orderBy: { heat_number: 'asc' },
      include: {`
        );
        c = c.replace(
            /where: \{ category_id: \{ in: relatedCategoryIds \} \},\s*include: \{/g,
            `where: { category_id: { in: relatedCategoryIds } },
      orderBy: { heat_number: 'asc' },
      include: {`
        );

        // Add orderBy to results
        c = c.replace(
            /results: \{\s*include: \{/g,
            `results: {
          orderBy: { lane_number: 'asc' },
          include: {`
        );

        fs.writeFileSync(file, c, 'utf8');
    }
}

fixOrderBy();
console.log('OrderBy added to API findMany!');
