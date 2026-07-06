'use client'
import React, { useEffect, useState } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'

interface ModalRingkasanPembayaranKolektifProps {
  isOpen: boolean
  onClose: () => void
  onRefresh: () => void
  onOpenPaymentModal: (grandTotal: number, totalAthletes: number, registrationIds: string[]) => void
  // ↑ FIX: tambah registrationIds agar ModalPaymentPage bisa kirim ke API
}

interface GroupedAthlete {
  athlete_id: string
  athlete_name: string
  gender: string
  categories: {
    registration_id: string
    category_name: string
    seed_time: string
    fee_amount: number
  }[]
  subtotal_athlete: number
}

export default function ModalRingkasanPembayaranKolektif({
  isOpen,
  onClose,
  onRefresh,
  onOpenPaymentModal,
}: ModalRingkasanPembayaranKolektifProps) {
  const [loading, setLoading]       = useState(false)
  const [groupedData, setGroupedData] = useState<GroupedAthlete[]>([])
  const [totals, setTotals]         = useState({
    totalAthletes: 0,
    totalCategories: 0,
    grandTotal: 0,
  })

  // ── Kumpulkan semua registration_id yang belum dibayar ─────────────────────
  const allRegistrationIds = groupedData.flatMap((a) =>
    a.categories.map((c) => c.registration_id)
  )

  const fetchAndGroupRegistrations = async () => {
    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/registrations')
      if (!res.ok) return

      const result = await res.json()
      const rawRegistrations: any[] = result.data || []

      // Hanya registrasi yang belum punya payment sama sekali
      const pendingRegs = rawRegistrations.filter((reg) => reg.payment === null)

      const athleteMap: Record<string, GroupedAthlete> = {}
      let totalCatsCount = 0
      let cumulativeFee  = 0

      pendingRegs.forEach((reg) => {
        if (!reg.athlete || !reg.category) return

        const athId   = reg.athlete.id
        const fee     = parseFloat(reg.fee_amount || 0)

        if (!athleteMap[athId]) {
          athleteMap[athId] = {
            athlete_id:        athId,
            athlete_name:      reg.athlete.full_name,
            gender:            reg.athlete.gender || 'MALE',
            categories:        [],
            subtotal_athlete:  0,
          }
        }

        athleteMap[athId].categories.push({
          registration_id: reg.id,          // ← field `id` dari API registrations
          category_name:   reg.category.name,
          seed_time:       reg.seed_time || '00:00:00',
          fee_amount:      fee,
        })

        athleteMap[athId].subtotal_athlete += fee
        totalCatsCount++
        cumulativeFee += fee
      })

      const groupedArray = Object.values(athleteMap)
      setGroupedData(groupedArray)
      setTotals({
        totalAthletes:   groupedArray.length,
        totalCategories: totalCatsCount,
        grandTotal:      cumulativeFee,
      })
    } catch (error) {
      console.error('Gagal memuat ringkasan pendaftaran:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) fetchAndGroupRegistrations()
  }, [isOpen])

  // ── Hapus 1 nomor lomba dari keranjang ────────────────────────────────────
  const handleDeleteItem = async (registrationId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus nomor lomba ini dari keranjang?')) return
    try {
      const res = await fetchWithAuth(`/api/registrations/${registrationId}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchAndGroupRegistrations() // refresh internal modal
        onRefresh()                        // refresh tabel di page induk
      } else {
        const err = await res.json()
        alert(err.message || 'Gagal menghapus nomor lomba')
      }
    } catch {
      alert('Terjadi kesalahan saat menghapus nomor lomba')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[440px] rounded-2xl p-6 shadow-xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-150">

        {/* Tombol tutup */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-gray-800 hover:text-black font-black text-sm p-1 cursor-pointer transition-colors"
        >
          ✕
        </button>

        <div className="flex flex-col">
          <h3 className="text-md font-bold text-[#1D3E3E] tracking-tight">Ringkasan Pendaftaran</h3>
          <span className="text-sm font-black text-gray-900 mt-1 tracking-tight">#ID-1A0001</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-gray-400 font-medium">
            Memuat ringkasan pendaftaran tim...
          </div>
        ) : groupedData.length === 0 ? (
          <div className="py-14 text-center flex flex-col items-center justify-center gap-y-2">
            <p className="text-xs font-semibold text-gray-400">Keranjang pendaftaran kosong.</p>
          </div>
        ) : (
          <>
            {/* Metadata */}
            <div className="flex flex-col gap-y-1.5 text-xs font-semibold text-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Atlet Mendaftar</span>
                <span className="text-gray-900 font-medium">{totals.totalAthletes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
                <span className="text-gray-900 font-medium">{totals.totalCategories}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-400 font-medium">Waktu Pengiriman Dokumen</span>
                <span className="text-gray-400 font-medium">01/06/26 14:34</span>
              </div>
            </div>

            {/* List atlet (scrollable) */}
            <div className="max-h-[260px] overflow-y-auto flex flex-col gap-y-3 pr-1 custom-scrollbar">
              {groupedData.map((item) => (
                <div
                  key={item.athlete_id}
                  className="bg-[#E6F3F3]/40 border border-[#b2dddd]/30 rounded-xl p-4 flex flex-col text-xs"
                >
                  <div className="font-bold text-gray-800 mb-2 tracking-wide">
                    {item.athlete_name} — {item.gender === 'FEMALE' ? 'Putri' : 'Putra'}
                  </div>

                  <div className="flex flex-col gap-y-2 mb-3">
                    {item.categories.map((cat) => (
                      <div
                        key={cat.registration_id}
                        className="flex justify-between items-center text-gray-700 font-semibold"
                      >
                        <span className="text-gray-800 truncate max-w-[160px]">{cat.category_name}</span>
                        <div className="flex items-center gap-x-3.5">
                          <span className="tabular-nums font-medium text-gray-600">Rp{cat.fee_amount.toLocaleString('id-ID')}</span>
                          <div className="flex items-center gap-x-1 text-gray-600">
                            {/* Hapus */}
                            <button
                              onClick={() => handleDeleteItem(cat.registration_id)}
                              className="hover:text-red-600 cursor-pointer p-0.5 transition-colors"
                              title="Hapus nomor lomba"
                            >
                              <Icon icon="lucide:x" width="14" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between font-bold text-gray-800 pt-2 border-t border-dashed border-gray-300">
                    <span>Pembayaran</span>
                    <span className="tabular-nums">Rp{item.subtotal_athlete.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="flex justify-between items-center py-4 border-t border-gray-100 mt-2">
              <span className="text-xs font-bold text-gray-800">Total Pembayaran</span>
              <span className="text-md font-black text-gray-900 tracking-tight">
                Rp{totals.grandTotal.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Tombol bayar — kirim juga registrationIds */}
            <div className="flex justify-end w-full mt-1">
          <button
            onClick={() => {
              // 💡 EVALUASI DI SINI: Ambil ID langsung dari state groupedData terbaru
              const currentRegistrationIds = groupedData.flatMap((a) =>
                a.categories.map((c) => c.registration_id)
              )

              if (currentRegistrationIds.length === 0) {
                alert('Tidak ada nomor lomba yang tersedia untuk dibayar.')
                return
              }

              onClose()
              // Kirim ID riil yang baru saja dikumpulkan
              onOpenPaymentModal(totals.grandTotal, totals.totalAthletes, currentRegistrationIds)
            }}
            className="bg-[#128181] hover:bg-[#0E6565] text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition-all active:scale-98 cursor-pointer"
          >
            Bayar Pendaftaran
          </button>
        </div>
          </>
        )}
      </div>
    </div>
  )
}
