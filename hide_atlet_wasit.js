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

    // Update table row (we need to be careful with Wasit's row rendering structure)
    // Wait, Wasit row looks like:
    /*
      <td className="py-3.5 px-4">
        <div className="text-xs font-bold text-gray-800">{athleteName}</div>
        {r.is_sparing && (
          <span className="inline-block mt-1 px-1.5 py-0.5 bg-orange-100 text-orange-600 text-[9px] font-bold rounded">
            Sparing
          </span>
        )}
      </td>
    */
    c = c.replace(
        /<td className="py-3\.5 px-4">[\s\S]*?<div className="text-xs font-bold text-gray-800">\{athleteName\}<\/div>[\s\S]*?<\/td>/,
        `{!isEstafet && (
                              <td className="py-3.5 px-4">
                                <div className="text-xs font-bold text-gray-800">{athleteName}</div>
                                {r.is_sparing && (
                                  <span className="inline-block mt-1 px-1.5 py-0.5 bg-orange-100 text-orange-600 text-[9px] font-bold rounded">
                                    Sparing
                                  </span>
                                )}
                              </td>
                            )}`
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixWasitUI();
console.log('Wasit UI fixed');
