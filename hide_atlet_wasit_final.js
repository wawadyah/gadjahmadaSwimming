const fs = require('fs');

function fixWasitUI() {
    let file = 'app/wasit/input-data/page.tsx';
    let c = fs.readFileSync(file, 'utf8');

    // Add isEstafet to Wasit page body (just before return)
    // Wait, the page is rendered as:
    // return (\n      <div className="flex min-h-screen bg-[#F4F9F9]">
    
    // Check if we already injected it
    if (!c.includes('const isEstafetRender = selectedHeat')) {
        c = c.replace(
            /return \(\s*<div className="flex min-h-screen bg-\[\#F4F9F9\]">/,
            `const isEstafetRender = selectedHeat ? (selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i)) : false;
    return (
      <div className="flex min-h-screen bg-[#F4F9F9]">`
        );
    }

    // Update table header
    // In Wasit we already have {!isEstafet && <th className="py-3.5 px-4 text-left">Atlet</th>}
    // But `isEstafet` is not defined at that scope. Let's change it to `isEstafetRender`.
    c = c.replace(
        /\{!isEstafet && <th className="py-3\.5 px-4 text-left">Atlet<\/th>\}/,
        '{!isEstafetRender && <th className="py-3.5 px-4 text-left">Atlet</th>}'
    );

    // Update table row
    // In Wasit we already have {!isEstafet && <td className="py-3 px-4 text-xs font-semibold text-gray-800">{athleteName}</td>}
    // Change it to isEstafetRender
    c = c.replace(
        /\{!isEstafet && <td className="py-3 px-4 text-xs font-semibold text-gray-800">\{athleteName\}<\/td>\}/,
        '{!isEstafetRender && <td className="py-3 px-4 text-xs font-semibold text-gray-800">{athleteName}</td>}'
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixWasitUI();
console.log('Wasit UI fixed');
