'use client'

import React from 'react'
import { Icon } from '@iconify/react'
import { AppDrawer } from '@/components/ui/overlays'
import type {
  ContingentDetail,
  IndividualMedalAchievement,
  MedalType,
  RankedIndividualRow,
  RankedRelayRow,
  RelayMedalAchievement,
} from '@/lib/medalTally'

export type StandingsDrawerSelection =
  | { mode: 'INSTANSI'; contingent: ContingentDetail }
  | { mode: 'INDIVIDU'; athlete: RankedIndividualRow }
  | { mode: 'ESTAFET'; relay: RankedRelayRow }

interface ContingentDetailDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selection?: StandingsDrawerSelection | null
  contingent?: ContingentDetail | null
}

const MEDAL_META: Record<
  MedalType,
  {
    label: string
    badgeClass: string
    dotClass: string
    borderClass: string
  }
> = {
  emas: {
    label: 'EMAS',
    badgeClass: 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40',
    dotClass: 'bg-[#F59E0B]',
    borderClass: 'border-l-[#F59E0B]',
  },
  silver: {
    label: 'PERAK',
    badgeClass: 'bg-slate-100 text-slate-700 border border-slate-300',
    dotClass: 'bg-slate-400',
    borderClass: 'border-l-slate-400',
  },
  perunggu: {
    label: 'PERUNGGU',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-300',
    dotClass: 'bg-amber-600',
    borderClass: 'border-l-amber-600',
  },
}

function IndividualMedalGroup({
  medal,
  items,
  hideAthleteName = false,
}: {
  medal: MedalType
  items: IndividualMedalAchievement[]
  hideAthleteName?: boolean
}) {
  if (items.length === 0) return null
  const meta = MEDAL_META[medal]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wide ${meta.badgeClass}`}
        >
          <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
          {meta.label} ({items.length})
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item, idx) => (
          <div
            key={`${item.categoryId}-${item.athleteId}-${idx}`}
            className={`rounded-xl border border-gray-100 border-l-4 ${meta.borderClass} bg-[#F9FCFC] px-3.5 py-2.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#124747] leading-snug">
                {item.eventName}
              </p>
              <span className="text-[11px] font-mono font-bold text-[#198182] shrink-0 tabular-nums">
                {item.finishTime}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-gray-600">
              {!hideAthleteName && (
                <>
                  <span className="font-semibold text-gray-800">{item.athleteName}</span>
                  <span className="text-gray-300">·</span>
                </>
              )}
              <span>
                {item.jenjang === 'PERGURUAN TINGGI' ? 'Perguruan Tinggi' : 'SMA'} ·{' '}
                {item.gender === 'MALE' ? 'Putra' : 'Putri'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RelayMedalGroup({
  medal,
  items,
}: {
  medal: MedalType
  items: RelayMedalAchievement[]
}) {
  if (items.length === 0) return null
  const meta = MEDAL_META[medal]

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, idx) => (
        <div
          key={`${item.categoryId}-${item.teamName}-${idx}`}
          className={`rounded-xl border border-gray-100 border-l-4 ${meta.borderClass} bg-[#F4F9F9] px-3.5 py-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-[#E6F3F3] text-[#198182] text-[10px] font-extrabold uppercase tracking-wide">
                ESTAFET
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#198182] tabular-nums">
              {item.finishTime}
            </span>
          </div>

          <p className="mt-1.5 text-xs font-bold text-[#124747] leading-snug">
            {item.eventName}
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {item.teamName} · {item.jenjang === 'PERGURUAN TINGGI' ? 'Perguruan Tinggi' : 'SMA'}
          </p>

          <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 border-t border-gray-200/70 pt-2">
            {item.members.map((member, mIdx) => (
              <li
                key={`${member}-${mIdx}`}
                className="flex items-center gap-1.5 text-[11px] font-medium text-gray-700"
              >
                <Icon icon="mdi:account-outline" className="text-[#198182] text-xs shrink-0" />
                <span className="truncate">{member}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function MedalSummaryBoxes({
  emas,
  silver,
  perunggu,
}: {
  emas: number
  silver: number
  perunggu: number
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <div className="rounded-xl bg-[#FEF3C7]/60 border border-[#F59E0B]/30 px-3 py-2.5 text-center">
        <div className="text-[10px] font-bold uppercase text-[#B45309]">Emas</div>
        <div className="text-xl font-extrabold text-[#92400E] tabular-nums mt-0.5">
          {emas}
        </div>
      </div>
      <div className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-2.5 text-center">
        <div className="text-[10px] font-bold uppercase text-slate-600">Perak</div>
        <div className="text-xl font-extrabold text-slate-800 tabular-nums mt-0.5">
          {silver}
        </div>
      </div>
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-center">
        <div className="text-[10px] font-bold uppercase text-amber-800">Perunggu</div>
        <div className="text-xl font-extrabold text-amber-900 tabular-nums mt-0.5">
          {perunggu}
        </div>
      </div>
    </div>
  )
}

export function ContingentDetailDrawer({
  open,
  onOpenChange,
  selection,
  contingent,
}: ContingentDetailDrawerProps) {
  const resolved: StandingsDrawerSelection | null =
    selection ?? (contingent ? { mode: 'INSTANSI', contingent } : null)

  let drawerTitle: React.ReactNode = 'Detail Klasemen'
  let drawerDescription: string | undefined

  if (resolved?.mode === 'INSTANSI') {
    const c = resolved.contingent
    drawerTitle = (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {c.rank > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-[#E6F3F3] text-[#198182] text-[11px] font-extrabold tabular-nums">
              Rank {String(c.rank).padStart(2, '0')}
            </span>
          )}
          <span className="text-[11px] font-semibold text-gray-500">
            Total {c.total} Medali
          </span>
        </div>
        <span className="text-base md:text-lg font-extrabold text-[#124747] leading-tight">
          {c.institution}
        </span>
      </div>
    )
    drawerDescription =
      'Rincian perolehan medali kontingen dari hasil pertandingan yang telah difinalisasi.'
  } else if (resolved?.mode === 'INDIVIDU') {
    const a = resolved.athlete
    drawerTitle = (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {a.rank > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-[#E6F3F3] text-[#198182] text-[11px] font-extrabold tabular-nums">
              Rank {String(a.rank).padStart(2, '0')}
            </span>
          )}
          <span className="text-[11px] font-semibold text-gray-500">
            Total {a.total} Medali Individu
          </span>
        </div>
        <span className="text-base md:text-lg font-extrabold text-[#124747] leading-tight">
          {a.name}
        </span>
      </div>
    )
    drawerDescription = `${a.institution} · ${
      a.jenjang === 'PERGURUAN TINGGI' ? 'Perguruan Tinggi' : 'SMA'
    } · ${a.gender === 'MALE' ? 'Putra' : 'Putri'}`
  } else if (resolved?.mode === 'ESTAFET') {
    const r = resolved.relay
    drawerTitle = (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {r.rank > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-[#E6F3F3] text-[#198182] text-[11px] font-extrabold tabular-nums">
              Rank {String(r.rank).padStart(2, '0')}
            </span>
          )}
          <span className="text-[11px] font-semibold text-gray-500">
            Total {r.total} Medali Estafet
          </span>
        </div>
        <span className="text-base md:text-lg font-extrabold text-[#124747] leading-tight">
          {r.name}
        </span>
      </div>
    )
    drawerDescription =
      'Rincian perolehan medali estafet dan daftar atlet yang bertanding.'
  }

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      side="right"
      size="lg"
      title={drawerTitle}
      description={drawerDescription}
    >
      {!resolved ? null : resolved.mode === 'INSTANSI' ? (
        resolved.contingent.total === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center text-gray-400 gap-2">
            <Icon icon="mdi:medal-outline" className="text-4xl text-gray-300" />
            <p className="text-xs font-semibold text-gray-500">
              Kontingen ini belum memiliki perolehan medali final.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pb-4">
            <MedalSummaryBoxes
              emas={resolved.contingent.emas}
              silver={resolved.contingent.silver}
              perunggu={resolved.contingent.perunggu}
            />

            {/* Prestasi Individu */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#198182] flex items-center gap-1.5">
                  <Icon icon="mdi:swim" className="text-base" />
                  Prestasi Individu
                </h3>
                <span className="text-[11px] font-semibold text-gray-500 tabular-nums">
                  {resolved.contingent.individual.emas.length +
                    resolved.contingent.individual.silver.length +
                    resolved.contingent.individual.perunggu.length}{' '}
                  medali
                </span>
              </div>

              {resolved.contingent.individual.emas.length +
                resolved.contingent.individual.silver.length +
                resolved.contingent.individual.perunggu.length >
              0 ? (
                <div className="flex flex-col gap-4">
                  <IndividualMedalGroup medal="emas" items={resolved.contingent.individual.emas} />
                  <IndividualMedalGroup medal="silver" items={resolved.contingent.individual.silver} />
                  <IndividualMedalGroup medal="perunggu" items={resolved.contingent.individual.perunggu} />
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic py-2">
                  Belum ada medali pada nomor individu.
                </p>
              )}
            </section>

            {/* Prestasi Estafet */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#198182] flex items-center gap-1.5">
                  <Icon icon="mdi:account-group-outline" className="text-base" />
                  Prestasi Estafet
                </h3>
                <span className="text-[11px] font-semibold text-gray-500 tabular-nums">
                  {resolved.contingent.relay.emas.length +
                    resolved.contingent.relay.silver.length +
                    resolved.contingent.relay.perunggu.length}{' '}
                  medali
                </span>
              </div>

              {resolved.contingent.relay.emas.length +
                resolved.contingent.relay.silver.length +
                resolved.contingent.relay.perunggu.length >
              0 ? (
                <div className="flex flex-col gap-3">
                  <RelayMedalGroup medal="emas" items={resolved.contingent.relay.emas} />
                  <RelayMedalGroup medal="silver" items={resolved.contingent.relay.silver} />
                  <RelayMedalGroup medal="perunggu" items={resolved.contingent.relay.perunggu} />
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic py-2">
                  Belum ada medali pada nomor estafet.
                </p>
              )}
            </section>
          </div>
        )
      ) : resolved.mode === 'INDIVIDU' ? (
        (() => {
          const ath = resolved.athlete
          const emasItems = ath.achievements.filter((x) => x.medal === 'emas')
          const silverItems = ath.achievements.filter((x) => x.medal === 'silver')
          const perungguItems = ath.achievements.filter((x) => x.medal === 'perunggu')
          return (
            <div className="flex flex-col gap-6 pb-4">
              <MedalSummaryBoxes
                emas={ath.emas}
                silver={ath.silver}
                perunggu={ath.perunggu}
              />

              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#198182] flex items-center gap-1.5">
                    <Icon icon="mdi:swim" className="text-base" />
                    Prestasi Individu
                  </h3>
                  <span className="text-[11px] font-semibold text-gray-500 tabular-nums">
                    {ath.achievements.length} medali
                  </span>
                </div>

                {ath.achievements.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    <IndividualMedalGroup medal="emas" items={emasItems} hideAthleteName />
                    <IndividualMedalGroup medal="silver" items={silverItems} hideAthleteName />
                    <IndividualMedalGroup medal="perunggu" items={perungguItems} hideAthleteName />
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic py-2">
                    Belum ada medali pada nomor individu.
                  </p>
                )}
              </section>
            </div>
          )
        })()
      ) : (
        (() => {
          const rel = resolved.relay
          const emasItems = rel.events.filter((x) => x.medal === 'emas')
          const silverItems = rel.events.filter((x) => x.medal === 'silver')
          const perungguItems = rel.events.filter((x) => x.medal === 'perunggu')
          return (
            <div className="flex flex-col gap-6 pb-4">
              <MedalSummaryBoxes
                emas={rel.emas}
                silver={rel.silver}
                perunggu={rel.perunggu}
              />

              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#198182] flex items-center gap-1.5">
                    <Icon icon="mdi:account-group-outline" className="text-base" />
                    Prestasi Estafet
                  </h3>
                  <span className="text-[11px] font-semibold text-gray-500 tabular-nums">
                    {rel.events.length} medali
                  </span>
                </div>

                {rel.events.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    <RelayMedalGroup medal="emas" items={emasItems} />
                    <RelayMedalGroup medal="silver" items={silverItems} />
                    <RelayMedalGroup medal="perunggu" items={perungguItems} />
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic py-2">
                    Belum ada medali pada nomor estafet.
                  </p>
                )}
              </section>
            </div>
          )
        })()
      )}
    </AppDrawer>
  )
}
