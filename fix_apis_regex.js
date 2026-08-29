const fs = require('fs');

function fixBothApi() {
    // ---------------- MANAGER API ----------------
    let managerFile = 'app/api/manager/hasil-acara/category/[id]/route.ts';
    let cMan = fs.readFileSync(managerFile, 'utf8');

    // Add team_key to allResults
    cMan = cMan.replace(
        /institution_type: r\.registration\.athlete\.institution_type,[\s\S]*?\}\)\)/,
        "institution_type: r.registration.athlete.institution_type,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );

    // Add team_key to sementara
    cMan = cMan.replace(
        /is_disqualified: r\.is_disqualified,/,
        "team_key: r.team_key,\n        is_disqualified: r.is_disqualified,"
    );

    // Add team_key to final (second occurrence)
    // Actually we can just do global replace but be careful.
    cMan = cMan.replace(
        /is_disqualified: r\.is_disqualified,/g,
        "team_key: r.team_key,\n        is_disqualified: r.is_disqualified,"
    );
    // Since this /g will replace both! Wait, it will replace ALL!
    // That's perfect because both sementara and final use the same!

    fs.writeFileSync(managerFile, cMan, 'utf8');

    // ---------------- ADMIN API ----------------
    let adminFile = 'app/api/admin/hasil-acara/category/[id]/route.ts';
    let cAdm = fs.readFileSync(adminFile, 'utf8');

    // Add team_key to allResults
    cAdm = cAdm.replace(
        /seed_time: r\.registration\.seed_time[\s\S]*?\}\)\)/,
        "seed_time: r.registration.seed_time,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );

    // Add team_key to sementara and final
    cAdm = cAdm.replace(
        /is_disqualified: r\.is_disqualified,/g,
        "team_key: r.team_key,\n        is_disqualified: r.is_disqualified,"
    );

    fs.writeFileSync(adminFile, cAdm, 'utf8');
}

fixBothApi();
console.log('Both APIs fixed via Regex');
