const allResults = [
  { team_key: 'A', institution: 'Universitas Padjajaran' },
  { team_key: 'B', institution: 'Universitas Padjajaran' },
  { team_key: 'C', institution: 'Universitas Padjajaran' },
];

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
    r.institution = `${r.institution} TIM-${idx}`;
  }
});

console.log(uniqueRows);
