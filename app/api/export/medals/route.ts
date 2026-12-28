import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import * as XLSX from 'xlsx'
import { RACE_RESULT_PARTICIPANT_INCLUDE } from '@/lib/raceResultMapper'
import { computeMedalTally } from '@/lib/medalTally'
import { getCompetitionRules, toMedalTallyOptions } from '@/lib/competitionRules'
import { mergeSiblingCategoriesWithHeats } from '@/lib/eventSiblings'

export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }
    const [allCategories, rules] = await Promise.all([
      prisma.swimmingCategory.findMany({
        where: {
          event_books: {
            some: { type: 'RESULT_BOOK', is_final: true },
          },
        },
        include: {
          race_heats: {
            where: { status: 'FINISHED' },
            include: {
              results: {
                include: RACE_RESULT_PARTICIPANT_INCLUDE,
              },
            },
          },
        },
      }),
      getCompetitionRules(),
    ])

    const mergedCategories = mergeSiblingCategoriesWithHeats(allCategories)

    const { bestSwimmer, bestInstitution } = computeMedalTally(
      mergedCategories.map((category) => ({
        id: category.id,
        name: category.name,
        stroke: category.stroke,
        results: category.race_heats.flatMap((h) => h.results),
      })),
      toMedalTallyOptions(rules)
    )

    const excelData: unknown[][] = []

    const appendSection = (
      title: string,
      obj: Record<string, { name: string; institution?: string; emas: number; silver: number; perunggu: number; total: number }>,
      isInst: boolean
    ) => {
      excelData.push([title])
      if (isInst) {
        excelData.push(['institusi', 'medali gold', 'medali silver', 'medali bronze', 'total'])
      } else {
        excelData.push(['nama atlet', 'institusi', 'medali gold', 'medali silver', 'medali bronze', 'total'])
      }

      const arr = Object.values(obj)
      arr.sort((a, b) => {
        if (b.emas !== a.emas) return b.emas - a.emas
        if (b.silver !== a.silver) return b.silver - a.silver
        if (b.perunggu !== a.perunggu) return b.perunggu - a.perunggu
        return 0
      })

      for (const r of arr) {
        if (isInst) {
          excelData.push([r.name, r.emas, r.silver, r.perunggu, r.total])
        } else {
          excelData.push([r.name, r.institution ?? '', r.emas, r.silver, r.perunggu, r.total])
        }
      }

      excelData.push([])
      excelData.push([])
    }

    appendSection('Perenang Terbaik Putra - SMA', bestSwimmer.SMA.MALE, false)
    appendSection('Perenang Terbaik Putri - SMA', bestSwimmer.SMA.FEMALE, false)
    appendSection('Perenang Terbaik Putra - Universitas', bestSwimmer['PERGURUAN TINGGI'].MALE, false)
    appendSection('Perenang Terbaik Putri - Universitas', bestSwimmer['PERGURUAN TINGGI'].FEMALE, false)
    appendSection('SMA TERBAIK', bestInstitution.SMA, true)
    appendSection('UNIVERSITAS TERBAIK', bestInstitution['PERGURUAN TINGGI'], true)

    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.aoa_to_sheet(excelData)

    worksheet['!cols'] = [
      { wch: 30 },
      { wch: 35 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 10 },
    ]

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Rekap Medali')

    const buf = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="Rekap_Medali_GSC.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
