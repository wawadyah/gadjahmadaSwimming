const fs = require('fs');

function fixWasitUI() {
    let file = 'app/wasit/input-data/page.tsx';
    let c = fs.readFileSync(file, 'utf8');

    // Update table row
    c = c.replace(
        /<td className="py-3 px-4 text-xs font-semibold text-gray-800">\s*\{athleteName\}\s*<\/td>/,
        '{!isEstafet && <td className="py-3 px-4 text-xs font-semibold text-gray-800">{athleteName}</td>}'
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixWasitUI();
console.log('Wasit UI row fixed');
