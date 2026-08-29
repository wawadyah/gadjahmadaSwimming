const fs = require('fs');

function fixManagerUI() {
    let file = 'app/(manager)/hasil-acara/page.tsx';
    let c = fs.readFileSync(file, 'utf8');

    // Add isEstafet definition
    c = c.replace(
        "const selectedCategoryMeta = categories.find((c) => c.id === selectedCategoryId)",
        "const selectedCategoryMeta = categories.find((c) => c.id === selectedCategoryId)\n  const isEstafet = selectedCategoryMeta ? (selectedCategoryMeta.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta.name?.toLowerCase().match(/estafet|4x|4 x/i)) : false;"
    );

    // Update table headers
    c = c.replace(
        /<th className='py-3 px-4 w-\[35%\]'>Nama Atlet<\/th>/g,
        "{!isEstafet && <th className='py-3 px-4 w-[35%]'>Nama Atlet</th>}"
    );

    // Update table rows
    c = c.replace(
        /<td className='py-3 px-4 text-xs font-bold text-gray-800'>\{athleteName\}<\/td>/g,
        "{!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}"
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixManagerUI();
console.log('Manager UI fixed');
