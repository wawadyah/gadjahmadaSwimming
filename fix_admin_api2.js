const fs = require('fs');

function fixAdminApi() {
    let file = 'app/api/admin/hasil-acara/category/[id]/route.ts';
    let c = fs.readFileSync(file, 'utf8');

    // 1. Add team_key to allResults
    c = c.replace(
        /seed_time: r\.registration\.seed_time\s*\}\)\)/,
        "seed_time: r.registration.seed_time,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );

    // 2. Add team_key to sementara
    c = c.replace(
        /original_waktu: r\.original_time,\s*is_disqualified: r\.is_disqualified,/,
        "team_key: r.team_key,\n        original_waktu: r.original_time,\n        is_disqualified: r.is_disqualified,"
    );

    // 3. Add team_key to final
    c = c.replace(
        /original_waktu: r\.original_time,\s*is_disqualified: r\.is_disqualified,/, // Second occurrence will NOT be replaced if we don't use /g, wait, in previous script it replaced first occurrence! So we still need to replace it again if we want to replace the final one!
        "team_key: r.team_key,\n          original_waktu: r.original_time,\n          is_disqualified: r.is_disqualified,"
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixAdminApi();
console.log('Admin API fixed via Regex');
