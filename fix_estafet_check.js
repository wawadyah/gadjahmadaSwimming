const fs = require('fs');

function updateFile(file) {
    let c = fs.readFileSync(file, 'utf8');
    c = c.replace(/selectedCategoryMeta\?\.stroke\?\.toLowerCase\(\)\.includes\('estafet'\) \|\| selectedCategoryMeta\?\.name\?\.toLowerCase\(\)\.includes\('estafet'\)/g, 
        "(selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i))");
    
    // Also update in wasit
    c = c.replace(/selectedHeat\.category\.stroke\.toLowerCase\(\)\.includes\('estafet'\) \|\| selectedHeat\.category\.name\.toLowerCase\(\)\.includes\('estafet'\)/g,
        "(selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i))");
    
    fs.writeFileSync(file, c, 'utf8');
}

updateFile('app/admin/hasil-acara/page.tsx');
updateFile('app/wasit/input-data/page.tsx');
console.log('Done!');
