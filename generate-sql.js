const TARGET_CATEGORIES = [
  { label: 'Gaya Bebas 50m Putri (SMA)',                         stroke: 'Gaya Bebas',                    distance_meters: 50,  gender: 'FEMALE', jenjang: 'SMA' },
  { label: 'Gaya Bebas 200m Putra (PERGURUAN TINGGI)',          stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Ganti Perorangan 200m Putra (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putra (SMA)',                          stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 200m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (SMA)',                      stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (SMA)',              stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Ganti Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 50m Putra (SMA)',                         stroke: 'Gaya Bebas',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Kupu-Kupu 50m Putra (SMA)',                     stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Dada 200m Putri (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'SMA' },
  { label: 'Gaya Bebas 100m Putra (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Kupu-Kupu 50m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Ganti Perorangan 200m Putri (PERGURUAN TINGGI)',     stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 200m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 100m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putri (PERGURUAN TINGGI)',             stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 200m Putra (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 50m Putri (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: '4 x 50 M Gaya Ganti Estafet Mix (SMA)',              stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'SMA' }
];

console.log('TRUNCATE "SwimmingCategory" CASCADE;');
TARGET_CATEGORIES.forEach((cat, i) => {
  const name = `Lomba ${i + 1} - ${cat.label}`;
  const stroke = cat.stroke;
  const dist = cat.distance_meters;
  const gender = cat.gender;
  const fee = 200000.00;
  const edu = cat.jenjang === 'SMA' ? 'SMA' : 'PERGURUAN_TINGGI';
  const maxp = 24;
  console.log(`INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, education_level, registration_fee, max_participants, result_visible, created_at) VALUES (gen_random_uuid(), '${name}', '${stroke}', ${dist}, '${gender}', '${edu}', ${fee}, ${maxp}, false, NOW());`);
});
