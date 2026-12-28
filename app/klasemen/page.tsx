'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { KlasemenPanel } from '@/components/standings/KlasemenPanel'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import { generateBukuHasilPdfFromSnapshot } from '@/lib/pdfStandings'
import type { PublicSnapshotPayload } from '@/lib/publicationService'
import { notify } from '@/lib/toast'

interface ArchiveVersionItem {
  version_number: number
  publication_code: string
  status: 'PUBLISHED' | 'SUPERSEDED'
  release_notes: string | null
  published_at: string | null
  superseded_at: string | null
}

interface PublicPublicationData {
  publication: {
    slug: string
    title: string
  }
  version: ArchiveVersionItem
  integrity: {
    payload_sha256: string
    source_fingerprint: string
    checksum_verified: boolean
  }
  rules_snapshot: {
    quorum_enabled: boolean
    quorum_min_participants: number
    include_dq_in_quorum: boolean
  }
  snapshot: PublicSnapshotPayload
  archive_versions: ArchiveVersionItem[]
}

export default function PublicKlasemenPage() {
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null)
  const [data, setData] = useState<PublicPublicationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notPublished, setNotPublished] = useState(false)
  const [exportingPdf, setExportingPdf] = useState(false)

  const handleSelectVersion = (nextVersion: number | null) => {
    setLoading(true)
    setNotPublished(false)
    setSelectedVersion(nextVersion)
  }

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      try {
        const query = selectedVersion ? `?version=${selectedVersion}` : ''
        const res = await fetch(`/api/public/publications/gsc-2026${query}`)
        if (cancelled) return
        if (res.status === 404) {
          setData(null)
          setNotPublished(true)
          return
        }
        if (!res.ok) throw new Error('Gagal memuat klasemen publik.')
        const json = await res.json()
        if (!cancelled) {
          setNotPublished(false)
          setData(json.data as PublicPublicationData)
        }
      } catch {
        if (!cancelled) {
          notify.error('Gagal memuat klasemen resmi.')
          setData(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [selectedVersion])

  const handleDownloadPdf = async () => {
    if (!data || exportingPdf) return
    try {
      setExportingPdf(true)
      await generateBukuHasilPdfFromSnapshot(data.snapshot, data.version.publication_code, {
        payloadSha256: data.integrity.payload_sha256,
        sourceFingerprint: data.integrity.source_fingerprint,
      })
      notify.success(`Buku Hasil ${data.version.publication_code} berhasil diunduh.`)
    } catch {
      notify.error('Gagal menghasilkan PDF Buku Hasil.')
    } finally {
      setExportingPdf(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F9F9] flex flex-col">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <Image
              src="/logo_gsc.png"
              alt="Logo GSC 2026"
              width={40}
              height={40}
              className="object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold text-[#124747] truncate">
                GSC 2026
              </p>
              <p className="text-[11px] font-medium text-gray-500 truncate">
                Klasemen & Buku Hasil Resmi
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            {data && (
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportingPdf}
                className="h-10 px-4 rounded-xl bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Icon
                  icon={exportingPdf ? 'mdi:loading' : 'mdi:file-pdf-box'}
                  className={`text-base ${exportingPdf ? 'animate-spin motion-reduce:animate-none' : ''}`}
                />
                <span>{exportingPdf ? 'Menyusun PDF...' : 'Unduh Buku Hasil PDF'}</span>
              </button>
            )}
            <Link
              href="/login"
              className="h-10 px-3.5 rounded-xl border border-gray-200 bg-white hover:border-[#198182] hover:text-[#198182] text-xs font-bold text-gray-700 inline-flex items-center gap-1.5 transition-colors"
            >
              <Icon icon="mdi:login" className="text-base" />
              <span className="hidden sm:inline">Masuk</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {loading ? (
          <div className="flex flex-col gap-5">
            <CardSkeleton minHeightClass="min-h-[112px]" lines={2} label="Memuat klasemen publik..." />
            <div className="gsc-card p-6">
              <TableSkeleton rows={6} columns={6} label="Memuat rincian medali..." />
            </div>
          </div>
        ) : notPublished || !data ? (
          <div className="gsc-card p-10 text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-3xl">
              <Icon icon="mdi:trophy-outline" />
            </div>
            <h1 className="text-lg font-extrabold text-[#124747]">
              Klasemen Resmi Belum Diterbitkan
            </h1>
            <p className="text-xs text-gray-500 max-w-md leading-relaxed">
              Panitia belum menerbitkan snapshot klasemen resmi untuk edisi ini. Silakan periksa kembali setelah hasil perlombaan disahkan dan dipublikasikan.
            </p>
          </div>
        ) : (
          <>
            {/* Superseded Archive Warning */}
            {data.version.status === 'SUPERSEDED' && (
              <div className="bg-[#FFF9E6] border border-[#FDEBD0] rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-amber-900 font-semibold">
                  <Icon icon="mdi:archive-clock-outline" className="text-lg text-[#F39C12] shrink-0" />
                  <span>
                    Anda sedang melihat arsip versi <strong>{data.version.publication_code}</strong> (sudah digantikan versi terbaru).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectVersion(null)}
                  className="h-9 px-3.5 rounded-lg bg-[#198182] text-white text-xs font-bold cursor-pointer hover:bg-[#124747] transition-colors"
                >
                  Lihat Versi Terbaru
                </button>
              </div>
            )}

            {/* Publication Metadata Card */}
            <section className="gsc-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#E8F8F0] text-[#198182] text-[11px] font-extrabold">
                    {data.version.publication_code}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[11px] font-semibold">
                    {data.rules_snapshot.quorum_enabled
                      ? `Kuorum Aktif (Min. ${data.rules_snapshot.quorum_min_participants} peserta · DQ ${
                          data.rules_snapshot.include_dq_in_quorum ? 'termasuk' : 'tidak termasuk'
                        })`
                      : 'Kuorum Nonaktif'}
                  </span>
                  {data.integrity.checksum_verified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E8F8F0] text-[#2ECC71] text-[10px] font-bold">
                      <Icon icon="mdi:shield-check-outline" /> Snapshot Terverifikasi
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#124747] tracking-tight">
                  {data.snapshot.eventName}
                </h1>
                <p className="text-xs text-gray-500">
                  Diterbitkan:{' '}
                  {data.version.published_at
                    ? new Date(data.version.published_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                  {data.version.release_notes ? ` · ${data.version.release_notes}` : ''}
                </p>
              </div>

              {data.archive_versions.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <label htmlFor="pub-version-select" className="text-xs font-bold text-gray-600">
                    Versi:
                  </label>
                  <select
                    id="pub-version-select"
                    value={data.version.version_number}
                    onChange={(e) => handleSelectVersion(Number(e.target.value))}
                    className="h-10 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-800 focus:outline-none focus:border-[#198182] cursor-pointer"
                  >
                    {data.archive_versions.map((v) => (
                      <option key={v.version_number} value={v.version_number}>
                        {v.publication_code} ({v.status === 'PUBLISHED' ? 'Terbaru' : 'Arsip'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* Unified Klasemen + Contingent Side Drawer (Reads Strictly from Snapshot) */}
            <section className="gsc-card p-5 sm:p-6">
              <KlasemenPanel
                snapshotOverride={{
                  lastUpdated: data.version.published_at ?? data.snapshot.generatedAt,
                  finalizedCategoriesCount: data.snapshot.finalizedCategoriesCount,
                  standings: data.snapshot.standings,
                }}
              />
            </section>
          </>
        )}
      </main>
    </div>
  )
}
