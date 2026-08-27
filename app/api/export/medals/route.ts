import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';
import { normalizeInstitutionName } from '@/lib/formatInstitution';
import { toTitleCase } from '@/lib/formatName';

function compareTime(a: string | null, b: string | null): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a.localeCompare(b);
}

export async function GET() {
  try {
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

    const bestSwimmer: any = {
      'SMA': { 'MALE': {}, 'FEMALE': {} },
      'PERGURUAN TINGGI': { 'MALE': {}, 'FEMALE': {} }
    };

    const bestInstitution: any = {
      'SMA': {},
      'PERGURUAN TINGGI': {}
    };

    for (const category of allCategories) {
      const isEstafet = category.stroke.toLowerCase().includes('estafet') || category.name.toLowerCase().includes('estafet');
      const categoryResults = category.race_heats.flatMap(h => h.results);
      
      const jenjangMap = new Map<string, typeof categoryResults>();
      for (const r of categoryResults) {
        if (!r.registration || !r.registration.athlete) continue;
        const jenjang = r.registration.athlete.institution_type?.toUpperCase() || 'LAINNYA';
        if (!jenjangMap.has(jenjang)) jenjangMap.set(jenjang, []);
        jenjangMap.get(jenjang)!.push(r);
      }

      for (const [jenjang, results] of jenjangMap.entries()) {
        if (jenjang !== 'SMA' && jenjang !== 'PERGURUAN TINGGI') continue;

        // Valid participants are those who are not sparring and not DNS
        const validParticipants = results.filter(r => !r.is_sparing && !r.is_dns);
        if (validParticipants.length <= 3) continue;

        const validResults = validParticipants.filter(r => !r.is_disqualified && r.finish_time);
        validResults.sort((a, b) => compareTime(a.finish_time, b.finish_time));

        const medalWinners = validResults.slice(0, 3);
        const medals = ['emas', 'silver', 'perunggu'];

        medalWinners.forEach((r, idx) => {
          const medalType = medals[idx];
          const athlete = r.registration.athlete;
          const gender = athlete.gender === 'MALE' ? 'MALE' : 'FEMALE';
          const inst = normalizeInstitutionName(athlete.institution) || 'Unknown';

          if (!bestInstitution[jenjang][inst]) {
            bestInstitution[jenjang][inst] = { name: inst, emas: 0, silver: 0, perunggu: 0, total: 0 };
          }
          bestInstitution[jenjang][inst][medalType]++;
          bestInstitution[jenjang][inst].total++;

          if (!isEstafet) {
            const athleteId = athlete.id;
            if (!bestSwimmer[jenjang][gender][athleteId]) {
              bestSwimmer[jenjang][gender][athleteId] = {
                name: toTitleCase(athlete.full_name),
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

    const excelData: any[][] = [];

    const appendSection = (title: string, obj: any, isInst: boolean) => {
      excelData.push([title]);
      if (isInst) {
        excelData.push(['institusi', 'medali gold', 'medali silver', 'medali bronze', 'total']);
      } else {
        excelData.push(['nama atlet', 'institusi', 'medali gold', 'medali silver', 'medali bronze', 'total']);
      }

      const arr = Object.values(obj) as any[];
      arr.sort((a, b) => {
        if (b.emas !== a.emas) return b.emas - a.emas;
        if (b.silver !== a.silver) return b.silver - a.silver;
        if (b.perunggu !== a.perunggu) return b.perunggu - a.perunggu;
        return 0;
      });

      for (const r of arr) {
        if (isInst) {
          excelData.push([r.name, r.emas, r.silver, r.perunggu, r.total]);
        } else {
          excelData.push([r.name, r.institution, r.emas, r.silver, r.perunggu, r.total]);
        }
      }
      
      // Blank row separator
      excelData.push([]);
      excelData.push([]);
    };

    appendSection('Perenang Terbaik Putra - SMA', bestSwimmer['SMA']['MALE'], false);
    appendSection('Perenang Terbaik Putri - SMA', bestSwimmer['SMA']['FEMALE'], false);
    appendSection('Perenang Terbaik Putra - Universitas', bestSwimmer['PERGURUAN TINGGI']['MALE'], false);
    appendSection('Perenang Terbaik Putri - Universitas', bestSwimmer['PERGURUAN TINGGI']['FEMALE'], false);
    appendSection('SMA TERBAIK', bestInstitution['SMA'], true);
    appendSection('UNIVERSITAS TERBAIK', bestInstitution['PERGURUAN TINGGI'], true);

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(excelData);

    worksheet['!cols'] = [
      { wch: 30 }, // A: nama atlet / institusi
      { wch: 35 }, // B: institusi / medali gold
      { wch: 15 }, // C: medali gold / medali silver
      { wch: 15 }, // D: medali silver / medali bronze
      { wch: 15 }, // E: medali bronze / total
      { wch: 10 }, // F: total
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Rekap Medali');

    const buf = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="Rekap_Medali_GSC.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    });

  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
