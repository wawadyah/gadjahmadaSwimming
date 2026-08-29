const fs = require('fs');

function fixBothApi() {
    // ---------------- MANAGER API ----------------
    let managerFile = 'app/api/manager/hasil-acara/category/[id]/route.ts';
    let cMan = fs.readFileSync(managerFile, 'utf8');

    // Add team_key to allResults
    cMan = cMan.replace(
        /institution_type: r\.registration\.athlete\.institution_type,\s*\/\/\s*"SMA".*?\s*\}\)\)/,
        "institution_type: r.registration.athlete.institution_type,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );

    // Add team_key to sementara
    cMan = cMan.replace(
        /waktu: r\.finish_time,\s*is_disqualified: r\.is_disqualified,/,
        "waktu: r.finish_time,\n        team_key: r.team_key,\n        is_disqualified: r.is_disqualified,"
    );

    // Add team_key to final
    cMan = cMan.replace(
        /waktu: r\.finish_time,\s*is_disqualified: r\.is_disqualified,/,
        "waktu: r.finish_time,\n          team_key: r.team_key,\n          is_disqualified: r.is_disqualified,"
    );
    
    // There are 2 final map? Let's use global! Wait, let's just do global replace on 'waktu: r.finish_time,'
    cMan = cMan.replace(/waktu: r\.finish_time,/g, "waktu: r.finish_time,\n        team_key: r.team_key,");
    // Remove the duplicates we might have created above, so let's rollback and just do the global
    cMan = fs.readFileSync(managerFile, 'utf8');
    cMan = cMan.replace(
        /institution_type: r\.registration\.athlete\.institution_type,\s*\/\/\s*"SMA".*?\s*\}\)\)/,
        "institution_type: r.registration.athlete.institution_type,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );
    cMan = cMan.replace(/waktu: r\.finish_time,/g, "waktu: r.finish_time,\n        team_key: r.team_key,");
    fs.writeFileSync(managerFile, cMan, 'utf8');

    // ---------------- ADMIN API ----------------
    let adminFile = 'app/api/admin/hasil-acara/category/[id]/route.ts';
    let cAdm = fs.readFileSync(adminFile, 'utf8');

    // Add team_key to allResults
    cAdm = cAdm.replace(
        /seed_time: r\.registration\.seed_time\s*\}\)\)/,
        "seed_time: r.registration.seed_time,\n        team_key: heat.id + '-' + r.lane_number\n      }))"
    );

    // Add team_key to sementara and final
    cAdm = cAdm.replace(/waktu: r\.finish_time,/g, "waktu: r.finish_time,\n        team_key: r.team_key,");

    fs.writeFileSync(adminFile, cAdm, 'utf8');
}

fixBothApi();
console.log('Both APIs fixed via precise Regex');
