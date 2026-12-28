import * as fs from 'fs';
import { prisma } from './lib/prisma';

function compareTime(a: string | null, b: string | null): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a.localeCompare(b);
}

async function main() {
  const allCategories = await prisma.swimmingCategory.findMany({
    include: {
      race_heats: {
        where: { status: 'FINISHED' },
        include: {
          results: {
            include: {
              registration: {
                include: {
                  athlete: true
                }
              }
            }
          }
        }
      }
    }
  });

  // Tally stores:
  // Best Swimmer: jenjang -> gender -> athleteId -> { name, institution, gold, silver, bronze, total }
  // Best Institution: jenjang -> institution -> { gold, silver, bronze, total }

  const bestSwimmer: any = {
    'SMA': { 'MALE': {}, 'FEMALE': {} },
    'PERGURUAN TINGGI': { 'MALE': {}, 'FEMALE': {} }
  };

  const bestInstitution: any = {
    'SMA': {},
    'PERGURUAN TINGGI': {}
  };

  // Group everything to compute medals
  for (const category of allCategories) {
    const isEstafet = category.stroke.toLowerCase().includes('estafet') || category.name.toLowerCase().includes('estafet');
    
    // Collect all results for this category (across all heats)
    const categoryResults = category.race_heats.flatMap(h => h.results);
    
    // Group by jenjang (institution_type)
    const jenjangMap = new Map<string, typeof categoryResults>();
    for (const r of categoryResults) {
      // Pastikan ada registrasi dan atlet
      if (!r.registration || !r.registration.athlete) continue;
      
      const jenjang = r.registration.athlete.institution_type?.toUpperCase() || 'LAINNYA';
      if (!jenjangMap.has(jenjang)) jenjangMap.set(jenjang, []);
      jenjangMap.get(jenjang)!.push(r);
    }

    // Process each jenjang
    for (const [jenjang, results] of jenjangMap.entries()) {
      if (jenjang !== 'SMA' && jenjang !== 'PERGURUAN TINGGI') continue;

      // Cek jumlah peserta (kurang dari 3 -> skip tally medali)
      if (results.length < 3) continue;

      // Filter valid times (No DQ, SP, DNS)
      const validResults = results.filter(r => !r.is_disqualified && !r.is_sparing && !r.is_dns && r.finish_time);
      
      // Sort by finish time
      validResults.sort((a, b) => compareTime(a.finish_time, b.finish_time));

      // Asign Emas, Perak, Perunggu
      // Peringkat 1: Emas, 2: Perak, 3: Perunggu
      const medalWinners = validResults.slice(0, 3);
      const medals = ['emas', 'silver', 'perunggu'];

      medalWinners.forEach((r, idx) => {
        if (!r.registration?.athlete) return;
        const medalType = medals[idx];
        const athlete = r.registration.athlete;
        const gender = athlete.gender === 'MALE' ? 'MALE' : 'FEMALE';
        const inst = athlete.institution || 'Unknown';

        // 1. Tally Institusi (Individu & Estafet)
        if (!bestInstitution[jenjang][inst]) {
          bestInstitution[jenjang][inst] = { name: inst, emas: 0, silver: 0, perunggu: 0, total: 0 };
        }
        bestInstitution[jenjang][inst][medalType]++;
        bestInstitution[jenjang][inst].total++;

        // 2. Tally Perenang Terbaik (Hanya Individu)
        if (!isEstafet) {
          const athleteId = athlete.id;
          if (!bestSwimmer[jenjang][gender][athleteId]) {
            bestSwimmer[jenjang][gender][athleteId] = {
              name: athlete.full_name,
              institution: inst,
              emas: 0, silver: 0, perunggu: 0, total: 0
            };
          }
          bestSwimmer[jenjang][gender][athleteId][medalType]++;
          bestSwimmer[jenjang][gender][athleteId].total++;
        }
      });
    }
  }

  // Generate CSV function
  const objToCSV = (obj: any, isInst: boolean) => {
    let rows = isInst 
      ? ['institusi | medali emas | silver | perunggu | total perolehan medali']
      : ['nama atlet | institusi | medali emas | silver | perunggu | total perolehan medali'];
    
    // Convert to array and sort by Emas -> Silver -> Perunggu
    const arr = Object.values(obj) as any[];
    arr.sort((a, b) => {
      if (b.emas !== a.emas) return b.emas - a.emas;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.perunggu !== a.perunggu) return b.perunggu - a.perunggu;
      return 0;
    });

    for (const r of arr) {
      if (isInst) {
        rows.push(`${r.name} | ${r.emas} | ${r.silver} | ${r.perunggu} | ${r.total}`);
      } else {
        rows.push(`${r.name} | ${r.institution} | ${r.emas} | ${r.silver} | ${r.perunggu} | ${r.total}`);
      }
    }
    return rows.join('\n');
  };

  // Write to files
  const output = [
    '=== PERENANG TERBAIK SMA PUTRA ===',
    objToCSV(bestSwimmer['SMA']['MALE'], false),
    '\n=== PERENANG TERBAIK SMA PUTRI ===',
    objToCSV(bestSwimmer['SMA']['FEMALE'], false),
    '\n=== PERENANG TERBAIK PT PUTRA ===',
    objToCSV(bestSwimmer['PERGURUAN TINGGI']['MALE'], false),
    '\n=== PERENANG TERBAIK PT PUTRI ===',
    objToCSV(bestSwimmer['PERGURUAN TINGGI']['FEMALE'], false),
    '\n=== SMA TERBAIK ===',
    objToCSV(bestInstitution['SMA'], true),
    '\n=== PT TERBAIK ===',
    objToCSV(bestInstitution['PERGURUAN TINGGI'], true)
  ].join('\n');

  fs.writeFileSync('Rekap_Medali.txt', output);
  console.log('Rekap berhasil dibuat: Rekap_Medali.txt');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
