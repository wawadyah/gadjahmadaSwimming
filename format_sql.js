const fs = require('fs');
const lines = fs.readFileSync('local_pg_dump.txt', 'utf8').split('\n').filter(l => l.includes('INSERT INTO'));
fs.writeFileSync('seed_categories_52.sql', 'TRUNCATE "SwimmingCategory" CASCADE;\n' + lines.join('\n'));
