'use client'
import React, { useEffect, useState, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'
import { notify } from '@/lib/toast'
import { AppDialog, ConfirmDialog } from '@/components/ui/overlays'
import { CardSkeleton } from '@/components/ui/loading'
import { RelayTeamDTO } from './relayTypes'

interface ModalRingkasanPembayaranKolektifProps {
  isOpen: boolean
  isRegistrationOpen?: boolean
  onClose: () => void
  onRefresh: () => void
  onOpenPaymentModal: (
    grandTotal: number,
    totalAthletes: number,
    registrationIds: string[],
    relayTeamIds?: string[],
    individualSubtotal?: number
  ) => void
}

interface GroupedAthlete {
  athlete_id: string
  athlete_name: string
  institution: string
  categories: {
    registration_id: string
    category_name: string
    seed_time: string
    participation_type?: 'OFFICIAL' | 'SPARING'
    fee_amount: number
  }[]
  subtotal_athlete: number
}

interface PendingRelayItem {
  team_id: string
  team_name: string
  event_label: string
  participation_type: 'OFFICIAL' | 'SPARING'
  payment_status: RelayTeamDTO['payment_status']
  rejection_reason: string | null
  members: string[]
  fee_amount: number
}

export default function ModalRingkasanPembayaranKolektif({
  isOpen,
  isRegistrationOpen = true,
  onClose,
  onRefresh,
  onOpenPaymentModal,
}: ModalRingkasanPembayaranKolektifProps) {
  const [loading, setLoading] = useState(false)
  const [groupedData, setGroupedData] = useState<GroupedAthlete[]>([])
  const [relayItems, setRelayItems] = useState<PendingRelayItem[]>([])
  const [totals, setTotals] = useState({
    totalAthletes: 0,
    totalCategories: 0,
    individualSubtotal: 0,
    relaySubtotal: 0,
    grandTotal: 0,
  })
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const deleteLockRef = useRef(false)

  const fetchAndGroupRegistrations = async () => {
    try {
      setLoading(true)
      const [resReg, resRelay, resMe] = await Promise.all([
        fetchWithAuth('/api/registrations'),
        fetchWithAuth('/api/relay-teams'),
        fetchWithAuth('/api/auth/me'),
      ])

      let currentUserId: string | null = null
      if (resMe.ok) {
        const meJson = await resMe.json().catch(() => ({}))
        currentUserId = meJson?.data?.id || null
      }

      const athleteMap: Record<string, GroupedAthlete> = {}
      let totalCatsCount = 0
      let individualFee = 0

      if (resReg.ok) {
        const result = await resReg.json()
        const rawRegistrations = (result.data || []) as Array<{
          id: string
          fee_amount?: string | number
          seed_time?: string
          participation_type?: 'OFFICIAL' | 'SPARING'
          payment: unknown | null
          athlete?: { id: string; full_name: string; institution?: string }
          category?: { name: string }
        }>
        const pendingRegs = rawRegistrations.filter((reg) => reg.payment === null)

        pendingRegs.forEach((reg) => {
          if (!reg.athlete || !reg.category) return
          const athId = reg.athlete.id
          const fee = parseFloat(String(reg.fee_amount || 0))

          if (!athleteMap[athId]) {
            athleteMap[athId] = {
              athlete_id: athId,
              athlete_name: reg.athlete.full_name,
              institution: reg.athlete.institution || '-',
              categories: [],
              subtotal_athlete: 0,
            }
          }

          athleteMap[athId].categories.push({
            registration_id: reg.id,
            category_name: reg.category.name,
            seed_time: reg.seed_time || '00:00:00',
            participation_type: reg.participation_type || 'OFFICIAL',
            fee_amount: fee,
          })

          athleteMap[athId].subtotal_athlete += fee
          totalCatsCount++
          individualFee += fee
        })
      }

      const payableRelays: PendingRelayItem[] = []
      let relayFeeTotal = 0

      if (resRelay.ok && currentUserId) {
        const relayJson = await resRelay.json().catch(() => ({}))
        const allTeams = (relayJson.data || []) as RelayTeamDTO[]
        for (const team of allTeams) {
          const isCoord = team.coordinator_user_id === currentUserId
          const isLocked = team.team_status === 'APPROVED_LOCKED'
          const needsPayment =
            team.payment_status === 'UNPAID' || team.payment_status === 'REJECTED'

          if (isCoord && isLocked && needsPayment) {
            const fee = Number(team.official_fee ?? team.payment?.amount ?? 250000)
            const confirmedMembers = team.members
              .filter((m) => m.membership_status === 'CONFIRMED')
              .map((m) => m.athlete.full_name)

            payableRelays.push({
              team_id: team.id,
              team_name: team.team_name,
              event_label: `No. ${team.event_number.event_number} — ${team.event_number.name}`,
              participation_type: team.participation_type,
              payment_status: team.payment_status,
              rejection_reason: team.payment?.rejection_reason ?? null,
              members: confirmedMembers,
              fee_amount: fee,
            })
            relayFeeTotal += fee
          }
        }
      }

      const groupedArray = Object.values(athleteMap)
      setGroupedData(groupedArray)
      setRelayItems(payableRelays)
      setTotals({
        totalAthletes: groupedArray.length + payableRelays.length * 4,
        totalCategories: totalCatsCount + payableRelays.length,
        individualSubtotal: individualFee,
        relaySubtotal: relayFeeTotal,
        grandTotal: individualFee + relayFeeTotal,
      })
    } catch (error) {
      console.error('Gagal memuat ringkasan pendaftaran:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      void Promise.resolve().then(() => fetchAndGroupRegistrations())
    }
  }, [isOpen])

  const handleConfirmDelete = async () => {
    if (!deleteTargetId || deleteLockRef.current || deleting) return
    deleteLockRef.current = true
    setDeleting(true)
    try {
      const res = await fetchWithAuth(`/api/registrations/${deleteTargetId}`, { method: 'DELETE' })
      if (res.ok) {
        notify.success('Nomor lomba berhasil dihapus dari keranjang.')
        setDeleteTargetId(null)
        await fetchAndGroupRegistrations()
        onRefresh()
      } else {
        const err = await res.json().catch(() => ({}))
        notify.error(err.message || 'Gagal menghapus nomor lomba')
      }
    } catch {
      notify.error('Terjadi kesalahan saat menghapus nomor lomba')
    } finally {
      deleteLockRef.current = false
      setDeleting(false)
    }
  }

  const isEmpty = groupedData.length === 0 && relayItems.length === 0
  const hasOnlyRejectedRelay =
    groupedData.length === 0 &&
    relayItems.length > 0 &&
    relayItems.every((r) => r.payment_status === 'REJECTED')
  const canProceedPay = isRegistrationOpen || hasOnlyRejectedRelay

  return (
    <>
      <AppDialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open && !deleting) onClose()
        }}
        title="Ringkasan Pendaftaran"
        description="Nomor individu dan tim estafet terkunci yang siap dibayar."
        size="sm"
        disableBackdropDismiss={deleting}
      >
        <div className="flex flex-col gap-y-4">
          {loading ? (
            <div className="py-4 space-y-3">
              <CardSkeleton lines={3} />
              <CardSkeleton lines={3} />
            </div>
          ) : isEmpty ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-y-2">
              <Icon icon="mdi:cart-outline" className="text-3xl text-gray-300" />
              <p className="text-xs font-semibold text-gray-500">
                Belum ada pendaftaran yang menunggu pembayaran.
              </p>
              <p className="text-[11px] text-gray-400 max-w-xs">
                Pilih nomor lomba individu atau kunci tim estafet sebagai koordinator agar tagihan muncul di sini.
              </p>
            </div>
          ) : (
            <>
              {/* Metadata */}
              <div className="flex flex-col gap-y-1.5 text-xs font-semibold text-gray-700 bg-[#F4F9F9] rounded-xl p-3 border border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Nomor Individu</span>
                  <span className="text-gray-900 font-bold tabular-nums">
                    {groupedData.reduce((acc, a) => acc + a.categories.length, 0)} nomor
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Tim Estafet (Koordinator)</span>
                  <span className="text-gray-900 font-bold tabular-nums">
                    {relayItems.length} tim
                  </span>
                </div>
              </div>

              {/* Scrollable item list */}
              <div className="max-h-[290px] overflow-y-auto flex flex-col gap-y-3 pr-1 custom-scrollbar">
                {/* Individual items */}
                {groupedData.map((item) => (
                  <div
                    key={item.athlete_id}
                    className="bg-[#E6F3F3]/40 border border-[#b2dddd]/40 rounded-xl p-4 flex flex-col text-xs"
                  >
                    <div className="font-bold text-gray-800 mb-2 tracking-wide">
                      {item.athlete_name} — {item.institution}
                    </div>

                    <div className="flex flex-col gap-y-2 mb-3">
                      {item.categories.map((cat) => (
                        <div
                          key={cat.registration_id}
                          className="flex justify-between items-center text-gray-700 font-semibold gap-2"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-gray-800 truncate max-w-[140px]">
                              {cat.category_name}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                cat.participation_type === 'SPARING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-teal-50 text-[#198182]'
                              }`}
                            >
                              {cat.participation_type === 'SPARING' ? 'Sparing' : 'Official'}
                            </span>
                          </div>
                          <div className="flex items-center gap-x-2 shrink-0">
                            <span className="tabular-nums font-medium text-gray-600">
                              Rp{cat.fee_amount.toLocaleString('id-ID')}
                            </span>
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(cat.registration_id)}
                              className="hover:text-red-600 cursor-pointer p-1.5 min-w-8 min-h-8 inline-flex items-center justify-center rounded-md hover:bg-red-50 transition-colors"
                              title="Hapus nomor lomba"
                              aria-label={`Hapus ${cat.category_name}`}
                            >
                              <Icon icon="lucide:x" width="14" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between font-bold text-gray-800 pt-2 border-t border-dashed border-gray-300">
                      <span>Subtotal Atlet</span>
                      <span className="tabular-nums">
                        Rp{item.subtotal_athlete.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Relay Team items (coordinator-only, locked) */}
                {relayItems.map((team) => (
                  <div
                    key={team.team_id}
                    className="bg-blue-50/50 border border-blue-200/70 rounded-xl p-4 flex flex-col gap-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#124747] text-white">
                            Tim Estafet
                          </span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              team.participation_type === 'SPARING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-teal-100 text-[#124747]'
                            }`}
                          >
                            {team.participation_type === 'SPARING' ? 'Sparing' : 'Official'}
                          </span>
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Terkunci
                          </span>
                        </div>
                        <div className="font-bold text-gray-900 mt-1.5 truncate">
                          {team.team_name}
                        </div>
                        <div className="text-[11px] text-gray-600">
                          {team.event_label}
                        </div>
                      </div>
                    </div>

                    {team.members.length > 0 && (
                      <p className="text-[10px] text-gray-500 leading-relaxed">
                        Anggota: {team.members.join(', ')}
                      </p>
                    )}

                    {team.payment_status === 'REJECTED' && team.rejection_reason && (
                      <div className="bg-red-50 border border-red-200 text-red-700 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg">
                        Bayar ditolak sebelumnya: {team.rejection_reason}
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-dashed border-blue-200">
                      <span>Tarif Tim Estafet</span>
                      <span className="tabular-nums text-[#1A40C4]">
                        Rp{team.fee_amount.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center py-3 border-t border-gray-100 mt-1">
                <span className="text-xs font-bold text-gray-800">Total Pembayaran</span>
                <span className="text-base font-black text-[#1A40C4] tracking-tight tabular-nums">
                  Rp{totals.grandTotal.toLocaleString('id-ID')}
                </span>
              </div>

              {!canProceedPay && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold px-3 py-2 rounded-xl">
                  Pendaftaran telah ditutup sehingga pembayaran baru tidak dapat diajukan.
                </div>
              )}

              {/* Tombol bayar */}
              <div className="flex justify-end w-full">
                <button
                  type="button"
                  disabled={!canProceedPay}
                  onClick={() => {
                    const currentRegistrationIds = groupedData.flatMap((a) =>
                      a.categories.map((c) => c.registration_id)
                    )
                    const currentRelayTeamIds = relayItems.map((r) => r.team_id)

                    if (
                      currentRegistrationIds.length === 0 &&
                      currentRelayTeamIds.length === 0
                    ) {
                      notify.warning('Tidak ada pendaftaran yang tersedia untuk dibayar.')
                      return
                    }

                    onClose()
                    onOpenPaymentModal(
                      totals.grandTotal,
                      totals.totalAthletes,
                      currentRegistrationIds,
                      currentRelayTeamIds,
                      totals.individualSubtotal
                    )
                  }}
                  className="w-full sm:w-auto min-h-11 bg-[#128181] hover:bg-[#0E6565] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all active:scale-98 cursor-pointer"
                >
                  Bayar Pendaftaran
                </button>
              </div>
            </>
          )}
        </div>
      </AppDialog>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTargetId(null)
        }}
        title="Hapus Nomor Lomba?"
        description="Nomor lomba ini akan dihapus dari keranjang pendaftaran dan tidak akan ikut dibayar."
        confirmLabel="Hapus Nomor"
        cancelLabel="Batal"
        variant="destructive"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
