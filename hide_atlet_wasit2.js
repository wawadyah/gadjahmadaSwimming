const fs = require('fs');

function fixWasitUI() {
    let file = 'app/wasit/input-data/page.tsx';
    let c = fs.readFileSync(file, 'utf8');

    // Add isEstafet to Wasit page body
    c = c.replace(
        "return (\n    <div className=",
        "const isEstafet = selectedHeat ? (selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i)) : false;\n\n  return (\n    <div className="
    );

    // Update table header
    c = c.replace(
        '<th className="py-3.5 px-4 text-left">Atlet</th>',
        '{!isEstafet && <th className="py-3.5 px-4 text-left">Atlet</th>}'
    );

    // Update table row
    c = c.replace(
        '<td className="py-3 px-4 text-xs font-semibold text-gray-800">\n                                  {athleteName}\n                                </td>',
        '{!isEstafet && <td className="py-3 px-4 text-xs font-semibold text-gray-800">{athleteName}</td>}'
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixWasitUI();
console.log('Wasit UI fixed');
