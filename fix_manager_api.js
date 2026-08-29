const fs = require('fs');

function fixManagerApi() {
    let file = 'app/api/manager/hasil-acara/category/[id]/route.ts';
    let c = fs.readFileSync(file, 'utf8');

    // 1. Add team_key to allResults
    c = c.replace(
        'age: r.registration.athlete.age,\n        seed_time: r.registration.seed_time',
        "age: r.registration.athlete.age,\n        seed_time: r.registration.seed_time,\n        team_key: heat.id + '-' + r.lane_number"
    );

    // 2. Add team_key to sementara
    c = c.replace(
        'original_waktu: r.original_time,\n        is_disqualified: r.is_disqualified,',
        "team_key: r.team_key,\n        original_waktu: r.original_time,\n        is_disqualified: r.is_disqualified,"
    );

    // 3. Add team_key to final
    c = c.replace(
        'original_waktu: r.original_time,\n          is_disqualified: r.is_disqualified,',
        "team_key: r.team_key,\n          original_waktu: r.original_time,\n          is_disqualified: r.is_disqualified,"
    );

    fs.writeFileSync(file, c, 'utf8');
}

fixManagerApi();
console.log('Manager API fixed');
