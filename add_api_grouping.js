const fs = require('fs');

function groupApi() {
    let adminFile = 'app/api/admin/hasil-acara/category/[id]/route.ts';
    let cAdm = fs.readFileSync(adminFile, 'utf8');

    // Grouping logic in API before creating `sementara`
    cAdm = cAdm.replace(
        "const getSortRank = (r: any) => {",
        `const isEstafet = (category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || category.name.toLowerCase().match(/estafet|4x|4 x/i));
    
    if (isEstafet) {
      const uniqueTeams = new Map();
      const counts = new Map();
      const currCounts = new Map();
      
      allResults.forEach(r => {
        if (!uniqueTeams.has(r.team_key)) {
          uniqueTeams.set(r.team_key, r);
        }
      });
      
      let uniqueRows = Array.from(uniqueTeams.values());
      uniqueRows.forEach(r => counts.set(r.institution, (counts.get(r.institution) || 0) + 1));
      uniqueRows.forEach(r => {
        if ((counts.get(r.institution) || 0) > 1) {
          const idx = (currCounts.get(r.institution) || 0) + 1;
          currCounts.set(r.institution, idx);
          r.institution = \`\${r.institution} TIM-\${idx}\`;
        }
      });
      allResults.splice(0, allResults.length, ...uniqueRows);
    }

    const getSortRank = (r: any) => {`
    );

    fs.writeFileSync(adminFile, cAdm, 'utf8');

    // Manager API
    let manFile = 'app/api/manager/hasil-acara/category/[id]/route.ts';
    let cMan = fs.readFileSync(manFile, 'utf8');

    cMan = cMan.replace(
        "const sementara = [...allResults]",
        `const isEstafet = (category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || category.name.toLowerCase().match(/estafet|4x|4 x/i));
    
    if (isEstafet) {
      const uniqueTeams = new Map();
      const counts = new Map();
      const currCounts = new Map();
      
      allResults.forEach(r => {
        if (!uniqueTeams.has(r.team_key)) {
          uniqueTeams.set(r.team_key, r);
        }
      });
      
      let uniqueRows = Array.from(uniqueTeams.values());
      uniqueRows.forEach(r => counts.set(r.institution, (counts.get(r.institution) || 0) + 1));
      uniqueRows.forEach(r => {
        if ((counts.get(r.institution) || 0) > 1) {
          const idx = (currCounts.get(r.institution) || 0) + 1;
          currCounts.set(r.institution, idx);
          r.institution = \`\${r.institution} TIM-\${idx}\`;
        }
      });
      allResults.splice(0, allResults.length, ...uniqueRows);
    }

    const sementara = [...allResults]`
    );

    fs.writeFileSync(manFile, cMan, 'utf8');
}

groupApi();
console.log('API Grouping Added!');
