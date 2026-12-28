'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
} from '@/components/admin/ui'
import { ConfirmDialog } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import { generateBukuHasilPdfFromSnapshot } from '@/lib/pdfStandings'
import type { PublicSnapshotPayload } from '@/lib/publicationService'
import { notify } from '@/lib/toast'

type TabKey = 'RULES' | 'PUBLICATION' | 'AUDIT'

interface RulesState {
  quorum_enabled: boolean
  quorum_min_participants: number
  include_dq_in_quorum: boolean
  rules_updated_at: string | null
}

interface PublicationVersionRow {
  id: string
  version_number: number
  publication_code: string
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'SUPERSEDED' | 'ARCHIVED'
  release_notes: string | null
  published_at: string | null
  superseded_at: string | null
  created_at: string
  snapshot: {
    payload_sha256: string
    source_fingerprint: string
    generated_at: string
    rules_snapshot_json: {
      quorum_enabled: boolean
      quorum_min_participants: number
      include_dq_in_quorum: boolean
    }
    payload_json: PublicSnapshotPayload
  } | null
}

interface AuditLogRow {
  id: string
  race_result_id: string | null
  category_id: string | null
  actor_id: string
  actor_role: string
  action_type: string
  old_value_json: Record<string, unknown> | null
  new_value_json: Record<string, unknown> | null
  reason: string | null
  created_at: string
}

const STATUS_STYLE: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: 'Draft', cls: 'bg-gray-100 text-gray-700' },
  IN_REVIEW: { label: 'Dalam Review', cls: 'bg-[#FFF9E6] text-[#B45309]' },
  PUBLISHED: { label: 'Published (Aktif)', cls: 'bg-[#E8F8F0] text-[#198182]' },
  SUPERSEDED: { label: 'Superseded (Arsip)', cls: 'bg-slate-100 text-slate-600' },
  ARCHIVED: { label: 'Diarsipkan', cls: 'bg-gray-100 text-gray-500' },
}

export default function SuperadminCompetitionSettingsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('RULES')
  const [loading, setLoading] = useState(true)

  // Rules state
  const [rules, setRules] = useState<RulesState>({
    quorum_enabled: true,
    quorum_min_participants: 4,
    include_dq_in_quorum: true,
    rules_updated_at: null,
  })
  const [ruleReason, setRuleReason] = useState('')
  const [savingRules, setSavingRules] = useState(false)

  // Publications state
  const [versions, setVersions] = useState<PublicationVersionRow[]>([])
  const [hasDrift, setHasDrift] = useState(false)
  const [finalizedCount, setFinalizedCount] = useState(0)
  const [releaseNotes, setReleaseNotes] = useState('')
  const [creatingDraft, setCreatingDraft] = useState(false)
  const [busyVersionId, setBusyVersionId] = useState<string | null>(null)
  const [publishConfirmTarget, setPublishConfirmTarget] =
    useState<PublicationVersionRow | null>(null)

  // Audit state
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([])
  const lockRef = useRef(false)

  const loadAll = useCallback(async () => {
    const [rulesRes, pubRes, auditRes] = await Promise.all([
      fetchWithAuth('/api/superadmin/competition-rules', { method: 'GET' }),
      fetchWithAuth('/api/superadmin/publications', { method: 'GET' }),
      fetchWithAuth('/api/superadmin/audit-logs?limit=50', { method: 'GET' }),
    ])

    if (rulesRes.ok) {
      const rJson = await rulesRes.json()
      if (rJson.data) setRules(rJson.data)
    }
    if (pubRes.ok) {
      const pJson = await pubRes.json()
      setVersions(pJson.data?.publication?.versions ?? [])
      setHasDrift(Boolean(pJson.data?.hasOperationalDrift))
      setFinalizedCount(Number(pJson.data?.currentFinalizedCategoriesCount ?? 0))
    }
    if (auditRes.ok) {
      const aJson = await auditRes.json()
      setAuditLogs(aJson.data ?? [])
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      try {
        await loadAll()
      } catch {
        if (!cancelled) notify.error('Gagal memuat pengaturan kompetisi.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [loadAll])

  const handleSaveRules = async () => {
    if (lockRef.current || savingRules) return
    lockRef.current = true
    setSavingRules(true)
    try {
      const res = await fetchWithAuth('/api/superadmin/competition-rules', {
        method: 'PUT',
        body: JSON.stringify({
          quorum_enabled: rules.quorum_enabled,
          quorum_min_participants: Number(rules.quorum_min_participants),
          include_dq_in_quorum: rules.include_dq_in_quorum,
          reason: ruleReason.trim() || undefined,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.message || 'Gagal menyimpan aturan kompetisi.')
      notify.success('Aturan kompetisi berhasil diperbarui dan dicatat ke audit log.')
      setRuleReason('')
      await loadAll()
    } catch (err: unknown) {
      notify.error(err instanceof Error ? err.message : 'Gagal menyimpan aturan.')
    } finally {
      lockRef.current = false
      setSavingRules(false)
    }
  }

  const handleCreateDraft = async () => {
    if (lockRef.current || creatingDraft) return
    lockRef.current = true
    setCreatingDraft(true)
    try {
      const res = await fetchWithAuth('/api/superadmin/publications', {
        method: 'POST',
        body: JSON.stringify({ release_notes: releaseNotes.trim() || undefined }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.message || 'Gagal membuat draft publikasi.')
      notify.success(json.message || 'Draft publikasi berhasil dibuat.')
      setReleaseNotes('')
      await loadAll()
    } catch (err: unknown) {
      notify.error(err instanceof Error ? err.message : 'Gagal membuat draft.')
    } finally {
      lockRef.current = false
      setCreatingDraft(false)
    }
  }

  const handleTransition = async (
    versionId: string,
    action: 'SUBMIT_REVIEW' | 'REQUEST_CHANGES' | 'APPROVE_PUBLISH'
  ) => {
    if (lockRef.current || busyVersionId) return
    lockRef.current = true
    setBusyVersionId(versionId)
    try {
      const res = await fetchWithAuth(
        `/api/superadmin/publications/${versionId}/transition`,
        {
          method: 'POST',
          body: JSON.stringify({ action }),
        }
      )
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.message || 'Gagal mengubah status publikasi.')
      notify.success(json.message || 'Status publikasi diperbarui.')
      setPublishConfirmTarget(null)
      await loadAll()
    } catch (err: unknown) {
      notify.error(err instanceof Error ? err.message : 'Gagal memproses transisi.')
    } finally {
      lockRef.current = false
      setBusyVersionId(null)
    }
  }

  const publishedVersion = versions.find((v) => v.status === 'PUBLISHED')

  return (
    <AdminPageLayout>
      <AdminPageHeader
        title="Aturan Kompetisi & Publikasi"
        showLogo={false}
        actions={
          <Link
            href="/klasemen"
            target="_blank"
            className="h-10 px-4 rounded-xl border border-[#198182] bg-white text-[#198182] hover:bg-[#E6F3F3] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Icon icon="mdi:open-in-new" className="text-base" />
            <span>Portal Klasemen Publik</span>
          </Link>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AdminStatCard
          label="Status Kuorum Aktif"
          value={
            rules.quorum_enabled
              ? `Min. ${rules.quorum_min_participants} Peserta`
              : 'Nonaktif'
          }
          icon="mdi:scale-balance"
          tone="info"
          meta={`DQ ${rules.include_dq_in_quorum ? 'dihitung' : 'tidak dihitung'} dalam kuorum`}
        />
        <AdminStatCard
          label="Publikasi Aktif"
          value={publishedVersion ? publishedVersion.publication_code : 'Belum Ada'}
          icon="mdi:publish"
          tone={hasDrift ? 'warning' : 'success'}
          actionRequired={hasDrift}
          meta={
            hasDrift
              ? 'Ada perubahan hasil final sejak publikasi terakhir'
              : `${finalizedCount} nomor berstatus final`
          }
        />
        <AdminStatCard
          label="Catatan Audit Trail"
          value={auditLogs.length}
          icon="mdi:history"
          tone="neutral"
          meta="50 aktivitas terbaru tersimpan"
        />
      </div>

      {/* Main Card */}
      <div className="gsc-card p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center gap-6 border-b border-gray-200 overflow-x-auto no-scrollbar">
          {(
            [
              { key: 'RULES', label: 'Aturan Kompetisi' },
              { key: 'PUBLICATION', label: `Publikasi Snapshot (${versions.length})` },
              { key: 'AUDIT', label: 'Audit Trail' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`text-sm font-bold pb-3 border-b-[3px] whitespace-nowrap cursor-pointer ${
                activeTab === t.key
                  ? 'text-[#198182] border-[#198182]'
                  : 'text-gray-400 border-transparent hover:text-gray-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <CardSkeleton minHeightClass="min-h-[240px]" lines={4} label="Memuat data..." />
        ) : activeTab === 'RULES' ? (
          <div className="flex flex-col gap-5 max-w-2xl">
            <div className="bg-[#F4F9F9] border border-gray-200/80 rounded-xl p-4 text-xs text-gray-600 leading-relaxed">
              <p className="font-bold text-[#124747] mb-1">
                Interpretasi Aturan Kuorum & Status Lomba:
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  <strong>SP (Sparing Partner)</strong> dan <strong>DNS (Did Not Start)</strong> selalu dikecualikan dari hitungan kuorum maupun perolehan medali.
                </li>
                <li>
                  <strong>DQ (Disqualified)</strong> tidak pernah memperoleh medali; opsi di bawah menentukan apakah peserta DQ tetap dihitung sebagai peserta yang start dalam kuorum.
                </li>
                <li>
                  Perubahan aturan langsung berlaku pada klasemen operasional dan dicatat ke <code>ResultAuditLog</code>, namun <strong>tidak mengubah</strong> snapshot publikasi yang sudah diterbitkan.
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3.5">
              <div>
                <p className="text-xs font-bold text-gray-800">Aktifkan Aturan Kuorum Medali</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Jika nonaktif, seluruh nomor final tetap menghasilkan medali tanpa batas minimum peserta.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={rules.quorum_enabled}
                aria-label="Toggle aturan kuorum"
                onClick={() =>
                  setRules((prev) => ({ ...prev, quorum_enabled: !prev.quorum_enabled }))
                }
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                  rules.quorum_enabled ? 'bg-[#198182]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                    rules.quorum_enabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quorum-min-input"
                className="text-xs font-bold text-[#124747]"
              >
                Minimal Peserta Valid per Jenjang (Kuorum)
              </label>
              <input
                id="quorum-min-input"
                type="number"
                min={1}
                max={32}
                disabled={!rules.quorum_enabled}
                value={rules.quorum_min_participants}
                onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                onChange={(e) =>
                  setRules((prev) => ({
                    ...prev,
                    quorum_min_participants: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="h-10 w-40 px-3.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-800 focus:outline-none focus:border-[#198182] disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3.5">
              <div>
                <p className="text-xs font-bold text-gray-800">
                  Hitung Peserta DQ ke dalam Kuorum
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Peserta DQ tetap tidak mendapat medali, tetapi keikutsertaannya dapat dihitung untuk memenuhi kuorum.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                disabled={!rules.quorum_enabled}
                aria-checked={rules.include_dq_in_quorum}
                aria-label="Toggle DQ dalam kuorum"
                onClick={() =>
                  setRules((prev) => ({
                    ...prev,
                    include_dq_in_quorum: !prev.include_dq_in_quorum,
                  }))
                }
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 disabled:opacity-40 ${
                  rules.include_dq_in_quorum ? 'bg-[#198182]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                    rules.include_dq_in_quorum ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rule-reason" className="text-xs font-bold text-[#124747]">
                Alasan Perubahan (Tercatat di Audit Trail)
              </label>
              <input
                id="rule-reason"
                type="text"
                value={ruleReason}
                onChange={(e) => setRuleReason(e.target.value)}
                placeholder="Contoh: Penyesuaian kuorum minimal 3 peserta sesuai technical meeting"
                className="h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#198182]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveRules}
                disabled={savingRules}
                className="h-10 px-5 rounded-xl bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={savingRules ? 'mdi:loading' : 'fluent:save-24-filled'}
                  className={savingRules ? 'animate-spin motion-reduce:animate-none' : ''}
                />
                <span>{savingRules ? 'Menyimpan...' : 'Simpan Aturan Kompetisi'}</span>
              </button>
            </div>
          </div>
        ) : activeTab === 'PUBLICATION' ? (
          <div className="flex flex-col gap-5">
            {hasDrift && (
              <div className="bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl px-4 py-3 text-xs text-amber-900 font-semibold flex items-center gap-2.5">
                <Icon icon="mdi:alert-outline" className="text-lg text-[#F39C12] shrink-0" />
                <span>
                  Hasil final operasional atau aturan kompetisi telah berubah sejak publikasi aktif terakhir. Buat Draft baru untuk menerbitkan versi revisi.
                </span>
              </div>
            )}

            {/* Create Draft Bar */}
            <div className="bg-[#F4F9F9] border border-gray-200/80 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <input
                type="text"
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                placeholder="Catatan versi rilis (contoh: Publikasi awal hasil hari pertama)..."
                className="flex-1 h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#198182]"
              />
              <button
                type="button"
                onClick={handleCreateDraft}
                disabled={creatingDraft}
                className="h-10 px-4 rounded-xl bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Icon icon="mdi:camera-plus-outline" className="text-base" />
                <span>{creatingDraft ? 'Membuat Draft...' : 'Buat Draft Snapshot'}</span>
              </button>
            </div>

            {versions.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">
                Belum ada versi publikasi. Klik &quot;Buat Draft Snapshot&quot; untuk membekukan hasil final saat ini.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {versions.map((v) => {
                  const st = STATUS_STYLE[v.status] ?? STATUS_STYLE.DRAFT
                  const isBusy = busyVersionId === v.id
                  return (
                    <div
                      key={v.id}
                      className="rounded-xl border border-gray-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#124747]">
                            {v.publication_code}
                          </span>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${st.cls}`}>
                            {st.label}
                          </span>
                          {v.snapshot && (
                            <span className="font-mono text-[10px] text-gray-400">
                              SHA-256: {v.snapshot.payload_sha256.slice(0, 12)}...
                            </span>
                          )}
                        </div>
                        {v.release_notes && (
                          <p className="text-xs text-gray-700 font-medium">{v.release_notes}</p>
                        )}
                        <p className="text-[11px] text-gray-500">
                          Dibuat: {new Date(v.created_at).toLocaleString('id-ID')}
                          {v.published_at
                            ? ` · Diterbitkan: ${new Date(v.published_at).toLocaleString('id-ID')}`
                            : ''}
                          {v.snapshot
                            ? ` · Kuorum: ${
                                v.snapshot.rules_snapshot_json.quorum_enabled
                                  ? `Min. ${v.snapshot.rules_snapshot_json.quorum_min_participants}`
                                  : 'Nonaktif'
                              }`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {v.snapshot && (
                          <button
                            type="button"
                            onClick={() =>
                              generateBukuHasilPdfFromSnapshot(
                                v.snapshot!.payload_json,
                                v.publication_code
                              )
                            }
                            className="h-9 px-3 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#198182] hover:text-[#198182] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Icon icon="mdi:file-pdf-box" className="text-base" />
                            <span>PDF</span>
                          </button>
                        )}
                        {v.status === 'DRAFT' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTransition(v.id, 'SUBMIT_REVIEW')}
                            className="h-9 px-3.5 rounded-lg bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            Ajukan Review
                          </button>
                        )}
                        {v.status === 'IN_REVIEW' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleTransition(v.id, 'REQUEST_CHANGES')}
                              className="h-9 px-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              Kembalikan ke Draft
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setPublishConfirmTarget(v)}
                              className="h-9 px-3.5 rounded-lg bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              Setujui & Terbitkan
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : auditLogs.length === 0 ? (
          <TableSkeleton rows={0} columns={4} label="Belum ada catatan audit." />
        ) : (
          <div className="overflow-auto max-h-[55vh] custom-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-gray-50 border-b border-gray-100 text-[11px] font-bold uppercase text-gray-500">
                <tr>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Aksi</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Alasan / Ringkasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/60">
                    <td className="py-3 px-4 whitespace-nowrap text-gray-600 tabular-nums">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F3F3] text-[#124747] font-mono text-[10px] font-bold">
                        {log.action_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-700">{log.actor_role}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {log.reason || JSON.stringify(log.new_value_json ?? {})}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(publishConfirmTarget)}
        onOpenChange={(open) => {
          if (!open && !busyVersionId) setPublishConfirmTarget(null)
        }}
        variant="default"
        title={`Terbitkan ${publishConfirmTarget?.publication_code ?? ''}?`}
        description="Versi ini akan langsung tampil di portal Klasemen Publik tanpa login dan menggantikan versi PUBLISHED sebelumnya (versi lama menjadi SUPERSEDED dan tetap tersimpan di arsip)."
        confirmLabel="Ya, Terbitkan Resmi"
        cancelLabel="Batal"
        loading={Boolean(busyVersionId)}
        onConfirm={async () => {
          if (!publishConfirmTarget) return
          await handleTransition(publishConfirmTarget.id, 'APPROVE_PUBLISH')
        }}
      />
    </AdminPageLayout>
  )
}
