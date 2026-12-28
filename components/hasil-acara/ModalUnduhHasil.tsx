'use client'

import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatSeedTime } from '@/lib/formatTime'
import { prependCoverPage } from '@/lib/pdfCover'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'

interface SementaraRow {
  rank: number | null
  rank_heat?: number | null
  rank_overall?: number | null
  rank_jenjang?: number | null
  lintasan: number
  nama: string
  kategori: string
  institusi: string
  usia?: number
  seed_time?: string | null
  waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalRow {
  rank: number | null
  nama: string
  institusi: string
  usia?: number
  seed_time?: string | null
  waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalGroup {
  kategori: string
  rows: FinalRow[]
}

interface DetailData {
  category: {
    id: string
    name: string
    stroke: string
    distance_meters: number
    gender: string
    is_final: boolean
  }
  sementara: SementaraRow[]
  final: FinalGroup[]
}

interface ModalUnduhHasilProps {
  isOpen: boolean
  onClose: () => void
  activeTab: 'sementara' | 'final'
  detailData: DetailData | null
}

export default function ModalUnduhHasil({ 
  isOpen, 
  onClose, 
  activeTab,
  detailData
}: ModalUnduhHasilProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const downloadLockRef = useRef(false)

  // Tentukan nama file dinamis berdasarkan nomor lomba yang sedang aktif
  const genderLabel = detailData?.category.gender === 'MALE' ? 'Putra' : detailData?.category.gender === 'FEMALE' ? 'Putri' : 'Mix'
  const fileName = detailData 
    ? `Hasil_${activeTab === 'final' ? 'Final' : 'Sementara'}_${detailData.category.distance_meters}m_${detailData.category.stroke}_${genderLabel}.pdf`
    : 'Hasil_Perlombaan.pdf'

  const handleDownloadPdf = async () => {
    if (!detailData || downloadLockRef.current || isDownloading) return
    downloadLockRef.current = true
    setIsDownloading(true)

    try {
      const doc = new jsPDF()
      await prependCoverPage(doc, 'buku-hasil')
      const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'numeric', year: 'numeric' })

      // Header Judul Dokumen
      doc.setFont('Helvetica', 'bold')
      doc.setFontSize(20)
      doc.setTextColor(25, 129, 130) // Warna Teal Brand #198182
      doc.text('BUKU ACARA PERLOMBAAN', 14, 20)

      doc.setFont('Helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)
      doc.text(`Dicetak pada: ${today}`, 14, 26)

      // Garis Pembatas Header
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.5)
      doc.line(14, 30, 196, 30)

      // Sub-Header Informasi Kategori Lomba
      doc.setFont('Helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(25, 129, 130)
      doc.text(`${detailData.category.distance_meters}m ${detailData.category.stroke} (${genderLabel})`, 14, 38)

      // Tag Status (Sementara / Final)
      doc.setFontSize(10)
      doc.setFont('Helvetica', 'bold')
      if (activeTab === 'final') {
        doc.setTextColor(243, 156, 18) // Orange untuk Final
        doc.text('• HASIL FINAL', 14, 44)
      } else {
        doc.setTextColor(46, 204, 113) // Hijau untuk Sementara
        doc.text('• HASIL SEMENTARA', 14, 44)
      }

      let currentY = 48

      // KONDISI 1: JIKA YANG DIUNDUH ADALAH TAB HASIL FINAL
      if (activeTab === 'final') {
        if (detailData.final.length === 0) {
          doc.setFont('Helvetica', 'italic')
          doc.setTextColor(150, 150, 150)
          doc.text('Belum ada data hasil final.', 14, currentY + 10)
        } else {
            detailData.final.forEach((group) => {
              doc.setFont('Helvetica', 'bold')
              doc.setFontSize(11)
              doc.setTextColor(50, 50, 50)
              doc.text(`— ${group.kategori}`, 14, currentY + 6)
              currentY += 10
  
              const tableRows = group.rows.map(row => {
                let statusStr = 'OK'
                if (row.is_dns) statusStr = 'DNS'
                else if (row.is_disqualified) statusStr = 'DSQ'
                else if (row.is_sparing) statusStr = 'SP'

                return [
                  row.rank != null ? row.rank.toString() : '-',
                  row.nama,
                  row.institusi,
                  (row.usia !== null && row.usia !== undefined) ? row.usia.toString() : '-',
                  formatSeedTime(row.seed_time),
                  row.waktu ?? '—',
                  statusStr
                ]
              })
  
              autoTable(doc, {
                startY: currentY,
                head: [['Rank', 'Nama Atlet', 'Institusi', 'Usia', 'Seed Time', 'Finish Time', 'Status']],
                body: tableRows,
                theme: 'striped',
                headStyles: { fillColor: [138, 43, 226], fontStyle: 'bold', halign: 'left' },
                columnStyles: {
                  0: { halign: 'center', cellWidth: 12 },
                  1: { cellWidth: 45 },
                  2: { cellWidth: 50 },
                  3: { halign: 'center', cellWidth: 12 },
                  4: { halign: 'center', cellWidth: 20 },
                  5: { halign: 'center', cellWidth: 23 },
                  6: { halign: 'center', cellWidth: 20 }
                },
                styles: { font: 'Helvetica', fontSize: 9, cellPadding: 3 },
                didDrawPage: (data) => {
                  currentY = data.cursor ? data.cursor.y : currentY
                }
              })
            currentY += 8
          })
        }
      } 
      // KONDISI 2: JIKA YANG DIUNDUH ADALAH TAB HASIL SEMENTARA
      else {
        if (detailData.sementara.length === 0) {
          doc.setFont('Helvetica', 'italic')
          doc.setTextColor(150, 150, 150)
          doc.text('Belum ada data hasil sementara.', 14, currentY + 10)
        } else {
          doc.setFont('Helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(50, 50, 50)
          doc.text('• Seluruh Lintasan', 14, currentY + 6)
          currentY += 10

          const tableRows = detailData.sementara.map(row => {
            let statusStr = 'OK'
            if (row.is_dns) statusStr = 'DNS'
            else if (row.is_disqualified) statusStr = 'DSQ'
            else if (row.is_sparing) statusStr = 'SP'

            return [
              row.lintasan.toString(),
              row.nama,
              row.institusi,
              (row.usia !== null && row.usia !== undefined) ? row.usia.toString() : '-',
              formatSeedTime(row.seed_time),
              row.waktu ?? '—',
              statusStr
            ]
          })

          autoTable(doc, {
            startY: currentY,
            head: [['Lintasan', 'Nama Atlet', 'Institusi', 'Usia', 'Seed Time', 'Finish Time', 'Status']],
            body: tableRows,
            theme: 'striped',
            headStyles: { fillColor: [25, 129, 130], fontStyle: 'bold' },
            columnStyles: {
              0: { halign: 'center', cellWidth: 15 },
              1: { cellWidth: 45 },
              2: { cellWidth: 50 },
              3: { halign: 'center', cellWidth: 12 },
              4: { halign: 'center', cellWidth: 20 },
              5: { halign: 'center', cellWidth: 23 },
              6: { halign: 'center', cellWidth: 20 }
            },
            styles: { font: 'Helvetica', fontSize: 9, cellPadding: 3 },
            didDrawPage: (data) => {
              currentY = data.cursor ? data.cursor.y : currentY
            }
          })
        }
      }

      // Jalankan download file ke browser user
      doc.save(fileName)
      notify.success('Berkas hasil perlombaan berhasil diunduh!')
      onClose()
    } catch (error) {
      console.error('Gagal membuat PDF:', error)
      notify.error('Gagal menyusun berkas PDF hasil perlombaan.')
    } finally {
      downloadLockRef.current = false
      setIsDownloading(false)
    }
  }

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isDownloading) onClose()
      }}
      title="Unduh Hasil Perlombaan"
      size="sm"
      disableBackdropDismiss={isDownloading}
    >
      <div className="flex flex-col items-center text-center gap-y-5 py-2">
        <div className="w-14 h-14 bg-[#E8F8F0] rounded-full flex items-center justify-center text-[#198182] text-3xl">
          <Icon icon="material-symbols:picture-as-pdf-outline-rounded" />
        </div>

        <h3 className="text-[15px] font-bold text-gray-900 leading-relaxed px-2">
          Anda yakin ingin mengunduh berkas <br />
          <span className="text-[#198182] block mt-1 break-all">&ldquo;{fileName}&rdquo;</span>?
        </h3>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full mt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isDownloading}
            className="flex-1 min-h-11 border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6]/50 font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-x-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            Tidak, Batalkan <Icon icon="material-symbols:cancel-outline-rounded" className="text-sm" />
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloading || !detailData}
            aria-busy={isDownloading}
            className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center transition-colors shadow-sm cursor-pointer disabled:opacity-50 gap-x-1.5"
          >
            {isDownloading ? 'Menyusun...' : 'Ya, Download'}
            {!isDownloading && <Icon icon="material-symbols:download-rounded" className="text-sm" />}
          </button>
        </div>
      </div>
    </AppDialog>
  )
}