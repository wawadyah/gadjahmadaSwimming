const fs = require('fs');

function fixAdminUI() {
    let file = 'app/admin/hasil-acara/page.tsx';
    let c = fs.readFileSync(file, 'utf8');

    // Add isEstafet definition
    c = c.replace(
        "const selectedCategoryMeta = terkurasiList.find(c => c.id === selectedCategoryId)",
        "const selectedCategoryMeta = terkurasiList.find(c => c.id === selectedCategoryId)\n  const isEstafet = selectedCategoryMeta ? (selectedCategoryMeta.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta.name?.toLowerCase().match(/estafet|4x|4 x/i)) : false;"
    );

    // Update table headers
    c = c.replace(
        /<th className='py-3 px-4'>Atlet<\/th>/,
        "{!isEstafet && <th className='py-3 px-4'>Atlet</th>}"
    );
    c = c.replace(
        /<th className='py-3 px-4'>Atlet<\/th>/,
        "{!isEstafet && <th className='py-3 px-4'>Atlet</th>}"
    );

    // Update table rows
    c = c.replace(
        /<td className='py-3 px-4 text-xs font-bold text-gray-800'>\{athleteName\}<\/td>/,
        "{!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}"
    );
    c = c.replace(
        /<td className='py-3 px-4 text-xs font-bold text-gray-800'>\{athleteName\}<\/td>/,
        "{!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}"
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixAdminUI();
console.log('Admin UI fixed');
