import type jsPDF from 'jspdf'
import type autoTableType from 'jspdf-autotable'
import { assignStandingsRanks, type DetailedStandingsResult } from '@/lib/medalTally'
import type { PublicSnapshotPayload } from '@/lib/publicationService'
import { prependCoverPage } from '@/lib/pdfCover'

const GSC_TEAL: [number, number, number] = [25, 129, 130]
const GSC_DARK: [number, number, number] = [18, 71, 71]

/**
 * Appends official Standings pages (Klasemen Instansi, Klasemen Individu, Klasemen Estafet)
 * at the end of Buku Hasil PDF directly from a pre-computed `DetailedStandingsResult` snapshot.
 * Never recalculates medals or rankings independently.
 */
export function appendStandingsPagesToPdf(
  doc: jsPDF,
  autoTable: typeof autoTableType,
  standings: DetailedStandingsResult,
  generatedAtIso?: string
): void {
  const pageWidth = doc.internal.pageSize.getWidth()
  const timestampText = generatedAtIso
    ? new Date(generatedAtIso).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleDateString('id-ID')

  const drawSectionHeader = (title: string, subtitle: string) => {
    doc.addPage()
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(...GSC_TEAL)
    doc.text(title, pageWidth / 2, 16, { align: 'center' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    doc.setTextColor(100, 100, 100)
    doc.text(subtitle, pageWidth / 2, 22, { align: 'center' })
    return 29
  }

  // 1. Klasemen Instansi (Gabungan Individu + Estafet)
  let currentY = drawSectionHeader(
    'KLASEMEN PEROLEHAN MEDALI INSTANSI',
    `Peringkat Resmi: Emas -> Perak -> Perunggu (Individu + Estafet) | Snapshot: ${timestampText}`
  )

  const renderInstitutionTable = (
    label: string,
    rows: DetailedStandingsResult['institutions']
  ) => {
    if (rows.length === 0) return
    if (currentY > 250) {
      doc.addPage()
      currentY = 16
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...GSC_DARK)
    doc.text(label, 14, currentY)
    currentY += 4

    autoTable(doc, {
      startY: currentY,
      showHead: 'everyPage',
      head: [['Rank', 'Kontingen / Instansi', 'Emas', 'Perak', 'Perunggu', 'Total']],
      body: rows.map((r) => [
        String(r.rank).padStart(2, '0'),
        r.name,
        String(r.emas),
        String(r.silver),
        String(r.perunggu),
        String(r.total),
      ]),
      theme: 'striped',
      headStyles: { fillColor: GSC_TEAL, halign: 'center', fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 16, fontStyle: 'bold' },
        1: { cellWidth: 96 },
        2: { halign: 'center', cellWidth: 18 },
        3: { halign: 'center', cellWidth: 18 },
        4: { halign: 'center', cellWidth: 18 },
        5: { halign: 'center', cellWidth: 16, fontStyle: 'bold' },
      },
    })
    currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  }

  if (
    standings.institutionsByJenjang.SMA.length === 0 &&
    standings.institutionsByJenjang['PERGURUAN TINGGI'].length === 0
  ) {
    doc.setFontSize(10)
    doc.setTextColor(120, 120, 120)
    doc.text('Belum ada perolehan medali instansi yang memenuhi syarat.', pageWidth / 2, currentY + 6, {
      align: 'center',
    })
  } else {
    renderInstitutionTable('Klasemen Instansi — SMA Sederajat', standings.institutionsByJenjang.SMA)
    renderInstitutionTable(
      'Klasemen Instansi — Perguruan Tinggi',
      standings.institutionsByJenjang['PERGURUAN TINGGI']
    )
  }

  // 2. Klasemen Individu (Dipisah SMA & Perguruan Tinggi)
  currentY = drawSectionHeader(
    'KLASEMEN PEROLEHAN MEDALI INDIVIDU',
    `Khusus Nomor Individu — Terpisah SMA & Perguruan Tinggi | Snapshot: ${timestampText}`
  )

  const renderIndividualTable = (label: string, jenjang: 'SMA' | 'PERGURUAN TINGGI') => {
    const rows = assignStandingsRanks(
      standings.individuals.filter((r) => r.jenjang === jenjang)
    )
    if (rows.length === 0) return
    if (currentY > 245) {
      doc.addPage()
      currentY = 16
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...GSC_DARK)
    doc.text(label, 14, currentY)
    currentY += 4

    autoTable(doc, {
      startY: currentY,
      showHead: 'everyPage',
      head: [['Rank', 'Nama Atlet', 'Kontingen', 'Gender', 'Emas', 'Perak', 'Perunggu', 'Total']],
      body: rows.map((r) => [
        String(r.rank).padStart(2, '0'),
        r.name,
        r.institution,
        r.gender === 'MALE' ? 'Putra' : 'Putri',
        String(r.emas),
        String(r.silver),
        String(r.perunggu),
        String(r.total),
      ]),
      theme: 'striped',
      headStyles: { fillColor: GSC_TEAL, halign: 'center', fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 2.2 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 13, fontStyle: 'bold' },
        1: { cellWidth: 44 },
        2: { cellWidth: 53 },
        3: { halign: 'center', cellWidth: 14 },
        4: { halign: 'center', cellWidth: 14 },
        5: { halign: 'center', cellWidth: 14 },
        6: { halign: 'center', cellWidth: 16 },
        7: { halign: 'center', cellWidth: 14, fontStyle: 'bold' },
      },
    })
    currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  }

  if (standings.individuals.length === 0) {
    doc.setFontSize(10)
    doc.setTextColor(120, 120, 120)
    doc.text('Belum ada perolehan medali individu.', pageWidth / 2, currentY + 6, {
      align: 'center',
    })
  } else {
    renderIndividualTable('Klasemen Individu — SMA Sederajat', 'SMA')
    renderIndividualTable('Klasemen Individu — Perguruan Tinggi', 'PERGURUAN TINGGI')
  }

  // 3. Klasemen Estafet (Dipisah SMA & Perguruan Tinggi; 1 Tim = 1 Medali + Daftar Anggota)
  if (standings.relays.length > 0) {
    currentY = drawSectionHeader(
      'KLASEMEN PEROLEHAN MEDALI ESTAFET',
      `1 Tim Estafet = 1 Medali — Terpisah SMA & Perguruan Tinggi | Snapshot: ${timestampText}`
    )

    const renderRelayTable = (label: string, jenjang: 'SMA' | 'PERGURUAN TINGGI') => {
      const scoped = standings.relays
        .map((r) => {
          const evs = r.events.filter((e) => e.jenjang === jenjang)
          if (evs.length === 0) return null
          const emas = evs.filter((e) => e.medal === 'emas').length
          const silver = evs.filter((e) => e.medal === 'silver').length
          const perunggu = evs.filter((e) => e.medal === 'perunggu').length
          return { ...r, emas, silver, perunggu, total: emas + silver + perunggu, events: evs }
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
      const rows = assignStandingsRanks(scoped)
      if (rows.length === 0) return
      if (currentY > 245) {
        doc.addPage()
        currentY = 16
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...GSC_DARK)
      doc.text(label, 14, currentY)
      currentY += 4

      autoTable(doc, {
        startY: currentY,
        showHead: 'everyPage',
        head: [['Rank', 'Kontingen', 'Emas', 'Perak', 'Perunggu', 'Total', 'Nomor & Anggota Tim']],
        body: rows.map((r) => [
          String(r.rank).padStart(2, '0'),
          r.name,
          String(r.emas),
          String(r.silver),
          String(r.perunggu),
          String(r.total),
          r.events
            .map(
              (ev) =>
                `[${ev.medal.toUpperCase()}] ${ev.eventName} (${ev.members.join(', ')})`
            )
            .join('\n'),
        ]),
        theme: 'striped',
        headStyles: { fillColor: GSC_TEAL, halign: 'center', fontSize: 8.5 },
        styles: { fontSize: 7.8, cellPadding: 2.2, valign: 'top' },
        columnStyles: {
          0: { halign: 'center', cellWidth: 12, fontStyle: 'bold' },
          1: { cellWidth: 40 },
          2: { halign: 'center', cellWidth: 12 },
          3: { halign: 'center', cellWidth: 12 },
          4: { halign: 'center', cellWidth: 14 },
          5: { halign: 'center', cellWidth: 12, fontStyle: 'bold' },
          6: { cellWidth: 80 },
        },
      })
      currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
    }

    renderRelayTable('Klasemen Estafet — SMA Sederajat', 'SMA')
    renderRelayTable('Klasemen Estafet — Perguruan Tinggi', 'PERGURUAN TINGGI')
  }
}

/**
 * Builds deterministic integrity header lines embedded in Buku Hasil PDF so
 * downloaded PDFs can be cross-checked against the immutable PublicationSnapshot SHA-256.
 */
export function buildPdfIntegritySummary(
  snapshot: PublicSnapshotPayload,
  publicationCode: string,
  integrity?: { payloadSha256?: string; sourceFingerprint?: string }
): string[] {
  const quorumSummary = snapshot.rules.quorum_enabled
    ? `Aturan Kuorum Aktif (Min. ${snapshot.rules.quorum_min_participants} peserta, DQ ${
        snapshot.rules.include_dq_in_quorum ? 'dihitung' : 'tidak dihitung'
      } kuorum)`
    : 'Aturan Kuorum Nonaktif'

  const lines = [`${snapshot.eventName} — ${publicationCode}`, quorumSummary]
  if (integrity?.payloadSha256) {
    lines.push(`SHA-256 Snapshot: ${integrity.payloadSha256}`)
  }
  return lines
}

/**
 * Generates the official Buku Hasil PDF directly from an immutable `PublicSnapshotPayload`
 * (Cover -> Event Results -> Klasemen Instansi -> Klasemen Individu -> Klasemen Estafet).
 * Guarantees 100% parity between the Public Web Portal and the Official PDF.
 */
export async function generateBukuHasilPdfFromSnapshot(
  snapshot: PublicSnapshotPayload,
  publicationCode: string,
  integrity?: { payloadSha256?: string; sourceFingerprint?: string }
): Promise<void> {
  const { jsPDF: JsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default

  const doc = new JsPDF('p', 'mm', 'a4')
  await prependCoverPage(doc, 'buku-hasil')
  const pageWidth = doc.internal.pageSize.getWidth()
  let currentY = 16

  const headerLines = buildPdfIntegritySummary(snapshot, publicationCode, integrity)

  // Info header snapshot on first content page
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...GSC_DARK)
  doc.text(headerLines[0], pageWidth / 2, currentY, { align: 'center' })
  currentY += 6
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  doc.text(headerLines[1], pageWidth / 2, currentY, { align: 'center' })
  if (headerLines[2]) {
    currentY += 5
    doc.setFontSize(7.5)
    doc.text(headerLines[2], pageWidth / 2, currentY, { align: 'center' })
  }
  currentY += 10

  // Event Results sequentially
  snapshot.events.forEach((ev, evIdx) => {
    if (evIdx > 0 || currentY > 240) {
      doc.addPage()
      currentY = 16
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(...GSC_TEAL)
    const evTitle = ev.eventNumber
      ? `No. ${ev.eventNumber} — ${ev.categoryName}`
      : ev.categoryName
    doc.text(evTitle, pageWidth / 2, currentY, { align: 'center' })
    currentY += 7

    const byJenjang = new Map<string, typeof ev.results>()
    for (const r of ev.results) {
      const list = byJenjang.get(r.jenjang) ?? []
      list.push(r)
      byJenjang.set(r.jenjang, list)
    }

    for (const [jenjang, rows] of byJenjang.entries()) {
      if (currentY > 250) {
        doc.addPage()
        currentY = 16
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10.5)
      doc.setTextColor(...GSC_DARK)
      doc.text(
        `Jenjang: ${jenjang === 'PERGURUAN_TINGGI' ? 'Perguruan Tinggi' : jenjang}`,
        14,
        currentY
      )
      currentY += 4

      autoTable(doc, {
        startY: currentY,
        showHead: 'everyPage',
        head: [['Rank', ev.isRelay ? 'Tim & Anggota' : 'Nama Atlet', 'Kontingen', 'Waktu / Status']],
        body: rows.map((r) => [
          r.rank ? String(r.rank) : '-',
          r.members && r.members.length > 0
            ? `${r.participantName}\n(${r.members.join(', ')})`
            : r.participantName,
          r.institution,
          r.status !== 'NO' ? r.status : r.finishTime || '-',
        ]),
        theme: 'striped',
        headStyles: { fillColor: GSC_TEAL, fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 2.2, valign: 'top' },
        columnStyles: {
          0: { halign: 'center', cellWidth: 16, fontStyle: 'bold' },
          1: { cellWidth: 74 },
          2: { cellWidth: 62 },
          3: { halign: 'center', cellWidth: 30, fontStyle: 'bold', textColor: GSC_TEAL },
        },
      })
      currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
    }
  })

  // Standings pages directly from the exact same snapshot
  appendStandingsPagesToPdf(doc, autoTable, snapshot.standings, snapshot.generatedAt)

  doc.save(`Buku_Hasil_${publicationCode}.pdf`)
}
