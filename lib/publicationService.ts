import crypto from 'node:crypto'
import { prisma } from '@/lib/prisma'
import type { Prisma } from '@/prisma/generated'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'
import {
  computeDetailedStandings,
  deduplicateParticipantResults,
  isEstafetCategory,
  type DetailedStandingsResult,
} from '@/lib/medalTally'
import {
  computeRaceRankings,
  parseSwimTimeToCentiseconds,
} from '@/lib/ranking'
import {
  getCompetitionRules,
  toMedalTallyOptions,
  type CompetitionRules,
} from '@/lib/competitionRules'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import { sortCategories } from '@/lib/sortRundown'
import { mergeSiblingCategoriesWithHeats } from '@/lib/eventSiblings'

export const DEFAULT_PUBLICATION_SLUG = 'gsc-2026'

export interface PublicEventResultRow {
  rank: number | null
  participantName: string
  institution: string
  jenjang: string
  finishTime: string | null
  status: 'NO' | 'DQ' | 'SP' | 'DNS'
  members?: string[]
}

export interface PublicEventSection {
  eventNumber: number | null
  categoryName: string
  stroke: string
  distanceMeters: number
  gender: string
  isRelay: boolean
  results: PublicEventResultRow[]
}

export interface PublicSnapshotPayload {
  schemaVersion: 1
  eventName: string
  eventLocation: string
  generatedAt: string
  finalizedCategoriesCount: number
  rules: Pick<
    CompetitionRules,
    'quorum_enabled' | 'quorum_min_participants' | 'include_dq_in_quorum'
  >
  standings: DetailedStandingsResult
  events: PublicEventSection[]
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`
  }
  const obj = value as Record<string, unknown>
  const keys = Object.keys(obj).sort()
  const parts: string[] = []
  for (const key of keys) {
    if (obj[key] === undefined) continue
    parts.push(`${JSON.stringify(key)}:${stableStringify(obj[key])}`)
  }
  return `{${parts.join(',')}}`
}

export function computeSha256(value: unknown): string {
  return crypto
    .createHash('sha256')
    .update(typeof value === 'string' ? value : stableStringify(value))
    .digest('hex')
}

/**
 * Strips internal database UUIDs (`athleteId`, `categoryId`) from standings
 * before storing inside a public `PublicationSnapshot` payload.
 */
export function sanitizeStandingsForPublic(
  standings: DetailedStandingsResult
): DetailedStandingsResult {
  const athleteKeyMap = new Map<string, string>()
  const getOpaqueAthleteKey = (rawId: string) => {
    let key = athleteKeyMap.get(rawId)
    if (!key) {
      key = `ath-${athleteKeyMap.size + 1}`
      athleteKeyMap.set(rawId, key)
    }
    return key
  }

  const categoryKeyMap = new Map<string, string>()
  const getOpaqueCategoryKey = (rawId: string) => {
    let key = categoryKeyMap.get(rawId)
    if (!key) {
      key = `ev-${categoryKeyMap.size + 1}`
      categoryKeyMap.set(rawId, key)
    }
    return key
  }

  const sanitizeIndAchievement = (
    item: DetailedStandingsResult['individuals'][number]['achievements'][number]
  ) => ({
    ...item,
    categoryId: getOpaqueCategoryKey(item.categoryId),
    athleteId: getOpaqueAthleteKey(item.athleteId),
  })

  const sanitizeRelayAchievement = (
    item: DetailedStandingsResult['relays'][number]['events'][number]
  ) => ({
    ...item,
    categoryId: getOpaqueCategoryKey(item.categoryId),
  })

  const contingents: DetailedStandingsResult['contingents'] = {}
  for (const [inst, detail] of Object.entries(standings.contingents)) {
    contingents[inst] = {
      ...detail,
      individual: {
        emas: detail.individual.emas.map(sanitizeIndAchievement),
        silver: detail.individual.silver.map(sanitizeIndAchievement),
        perunggu: detail.individual.perunggu.map(sanitizeIndAchievement),
      },
      relay: {
        emas: detail.relay.emas.map(sanitizeRelayAchievement),
        silver: detail.relay.silver.map(sanitizeRelayAchievement),
        perunggu: detail.relay.perunggu.map(sanitizeRelayAchievement),
      },
    }
  }

  return {
    institutions: standings.institutions,
    institutionsByJenjang: standings.institutionsByJenjang,
    individuals: standings.individuals.map((row) => ({
      ...row,
      athleteId: getOpaqueAthleteKey(row.athleteId),
      achievements: row.achievements.map(sanitizeIndAchievement),
    })),
    relays: standings.relays.map((row) => ({
      ...row,
      events: row.events.map(sanitizeRelayAchievement),
    })),
    contingents,
  }
}

export async function buildCurrentPublicationSnapshotData(): Promise<{
  payload: PublicSnapshotPayload
  rulesSnapshot: Pick<
    CompetitionRules,
    'quorum_enabled' | 'quorum_min_participants' | 'include_dq_in_quorum'
  >
  payloadSha256: string
  sourceFingerprint: string
}> {
  const [finalCategories, rules, eventConfig] = await Promise.all([
    prisma.swimmingCategory.findMany({
      where: {
        event_books: {
          some: { type: 'RESULT_BOOK', is_final: true },
        },
      },
      include: {
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: {
          orderBy: { heat_number: 'asc' },
          include: {
            results: {
              orderBy: { lane_number: 'asc' },
              include: RACE_RESULT_PARTICIPANT_INCLUDE,
            },
          },
        },
      },
      orderBy: [{ distance_meters: 'asc' }, { gender: 'asc' }],
    }),
    getCompetitionRules(),
    prisma.eventConfig.findFirst({
      select: { event_name: true, location: true },
    }),
  ])

  const rulesSnapshot = {
    quorum_enabled: rules.quorum_enabled,
    quorum_min_participants: rules.quorum_min_participants,
    include_dq_in_quorum: rules.include_dq_in_quorum,
  }

  const mergedFinalCategories = mergeSiblingCategoriesWithHeats(finalCategories)

  const rawStandings = computeDetailedStandings(
    mergedFinalCategories.map((cat) => ({
      id: cat.id,
      event_number: cat.event_number?.event_number ?? null,
      name: cat.event_number?.name ?? cat.name,
      stroke: cat.stroke,
      distance_meters: cat.distance_meters,
      gender: cat.gender,
      results: cat.race_heats.flatMap((h) => h.results),
    })),
    toMedalTallyOptions(rules)
  )

  const sanitizedStandings = sanitizeStandingsForPublic(rawStandings)

  const unsortedEvents = mergedFinalCategories.map((cat) => {
    const isRelay = isEstafetCategory(cat.stroke, cat.name)
    const flattenedWithHeat = cat.race_heats.flatMap((h) =>
      h.results.map((res) => ({
        ...res,
        _heat_number: h.heat_number,
      }))
    )
    const dedupedRaw = deduplicateParticipantResults(flattenedWithHeat, isRelay)
    const ranked = computeRaceRankings(
      dedupedRaw.map((res) => {
        const p = mapRaceResultParticipant(res)
        return {
          id: res.id,
          event_id: cat.event_number?.event_number ?? cat.id,
          heat_id: res.heat_id,
          heat_number: res._heat_number,
          lane_number: res.lane_number,
          jenjang: p.institution_type,
          gender: cat.gender,
          finish_time: res.finish_time,
          is_disqualified: res.is_disqualified,
          is_sparing: res.is_sparing,
          is_dns: res.is_dns,
          participantName: p.team_name ? p.team_name : toTitleCase(p.athlete_name),
          institution: p.team_name ? p.institution : normalizeInstitutionName(p.institution),
          members:
            isRelay && p.relay_members && p.relay_members.length > 0
              ? p.relay_members.map((m) => toTitleCase(m.full_name))
              : undefined,
        }
      })
    )

    const sortedRows: PublicEventResultRow[] = [...ranked]
      .sort((a, b) => {
        if ((a.jenjang || '') !== (b.jenjang || '')) {
          return (a.jenjang || '').localeCompare(b.jenjang || '')
        }
        const aNonComp = a.resolved_status !== 'NO' ? 1 : 0
        const bNonComp = b.resolved_status !== 'NO' ? 1 : 0
        if (aNonComp !== bNonComp) return aNonComp - bNonComp
        const csA = parseSwimTimeToCentiseconds(a.finish_time) ?? Number.MAX_SAFE_INTEGER
        const csB = parseSwimTimeToCentiseconds(b.finish_time) ?? Number.MAX_SAFE_INTEGER
        return csA - csB
      })
      .map((r) => ({
        rank: r.rank_jenjang,
        participantName: r.participantName,
        institution: r.institution,
        jenjang: r.jenjang || 'SMA',
        finishTime: r.finish_time,
        status: r.resolved_status,
        ...(r.members ? { members: r.members } : {}),
      }))

    const genderLabel =
      cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Campuran'
    return {
      eventNumber: cat.event_number?.event_number ?? null,
      categoryName: `${cat.distance_meters}m ${cat.stroke} ${genderLabel}`,
      stroke: cat.stroke,
      distanceMeters: cat.distance_meters,
      gender: cat.gender,
      isRelay,
      results: sortedRows,
    }
  })

  const events: PublicEventSection[] = sortCategories(
    unsortedEvents.map((e) => ({
      ...e,
      distance_meters: e.distanceMeters,
    }))
  ).map(({ distance_meters: _unused, ...rest }) => {
    void _unused
    return rest
  })

  const sourceFingerprint = computeSha256({
    rules: rulesSnapshot,
    standings: sanitizedStandings,
    events,
  })

  const payload: PublicSnapshotPayload = {
    schemaVersion: 1,
    eventName: eventConfig?.event_name || 'Gadjah Mada Swimming Championship 2026',
    eventLocation: eventConfig?.location || 'Yogyakarta',
    generatedAt: new Date().toISOString(),
    finalizedCategoriesCount: mergedFinalCategories.length,
    rules: rulesSnapshot,
    standings: sanitizedStandings,
    events,
  }

  const payloadSha256 = computeSha256(payload)

  return {
    payload,
    rulesSnapshot,
    payloadSha256,
    sourceFingerprint,
  }
}

export async function createDraftPublicationVersion(input: {
  slug?: string
  title?: string
  actorId: string
  releaseNotes?: string | null
}) {
  const slug = (input.slug || DEFAULT_PUBLICATION_SLUG).trim().toLowerCase()
  const title = (input.title || 'Buku Hasil & Klasemen Resmi GSC 2026').trim()
  const built = await buildCurrentPublicationSnapshotData()

  return prisma.$transaction(async (tx) => {
    let publication = await tx.publication.findUnique({
      where: { public_slug: slug },
    })

    if (!publication) {
      publication = await tx.publication.create({
        data: {
          public_slug: slug,
          title,
          created_by: input.actorId,
        },
      })
    }

    const latest = await tx.publicationVersion.findFirst({
      where: { publication_id: publication.id },
      orderBy: { version_number: 'desc' },
      select: { version_number: true },
    })
    const nextVersionNumber = (latest?.version_number ?? 0) + 1
    const slugTag = slug.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 12) || 'GSC'
    const publicationCode = `PUB-${slugTag}-V${nextVersionNumber}`

    const version = await tx.publicationVersion.create({
      data: {
        publication_id: publication.id,
        version_number: nextVersionNumber,
        publication_code: publicationCode,
        status: 'DRAFT',
        release_notes: input.releaseNotes?.trim() || null,
        created_by: input.actorId,
        snapshot: {
          create: {
            schema_version: 1,
            rules_snapshot_json: built.rulesSnapshot as Prisma.InputJsonValue,
            payload_json: built.payload as unknown as Prisma.InputJsonValue,
            payload_sha256: built.payloadSha256,
            source_fingerprint: built.sourceFingerprint,
          },
        },
      },
      include: {
        publication: true,
        snapshot: true,
        approvals: true,
      },
    })

    return version
  })
}

export type PublicationTransitionAction =
  | 'SUBMIT_REVIEW'
  | 'REQUEST_CHANGES'
  | 'APPROVE_PUBLISH'

export async function transitionPublicationVersion(input: {
  versionId: string
  actorId: string
  action: PublicationTransitionAction
  notes?: string | null
}) {
  return prisma.$transaction(async (tx) => {
    const version = await tx.publicationVersion.findUnique({
      where: { id: input.versionId },
      include: { snapshot: true },
    })
    if (!version) {
      throw new Error('NOT_FOUND: Versi publikasi tidak ditemukan.')
    }
    if (!version.snapshot) {
      throw new Error('INVALID_STATE: Snapshot publikasi tidak ditemukan.')
    }
    if (version.status === 'PUBLISHED' || version.status === 'SUPERSEDED') {
      throw new Error('IMMUTABLE: Versi yang sudah diterbitkan bersifat immutable.')
    }

    // Verify stored checksum before any review/publish transition
    const recomputedHash = computeSha256(version.snapshot.payload_json)
    if (recomputedHash !== version.snapshot.payload_sha256) {
      throw new Error('CHECKSUM_MISMATCH: Integritas snapshot tidak cocok dengan checksum SHA-256.')
    }

    if (input.action === 'SUBMIT_REVIEW') {
      if (version.status !== 'DRAFT') {
        throw new Error('INVALID_TRANSITION: Hanya versi DRAFT yang dapat diajukan untuk review.')
      }
      const updated = await tx.publicationVersion.update({
        where: { id: version.id },
        data: { status: 'IN_REVIEW' },
        include: { snapshot: true, approvals: true },
      })
      await tx.publicationApproval.create({
        data: {
          publication_version_id: version.id,
          actor_id: input.actorId,
          action: 'SUBMIT_REVIEW',
          notes: input.notes?.trim() || null,
        },
      })
      return updated
    }

    if (input.action === 'REQUEST_CHANGES') {
      if (version.status !== 'IN_REVIEW') {
        throw new Error('INVALID_TRANSITION: Hanya versi IN_REVIEW yang dapat dikembalikan ke DRAFT.')
      }
      const updated = await tx.publicationVersion.update({
        where: { id: version.id },
        data: { status: 'DRAFT' },
        include: { snapshot: true, approvals: true },
      })
      await tx.publicationApproval.create({
        data: {
          publication_version_id: version.id,
          actor_id: input.actorId,
          action: 'REQUEST_CHANGES',
          notes: input.notes?.trim() || null,
        },
      })
      return updated
    }

    // APPROVE_PUBLISH: only allowed from IN_REVIEW (explicit approval workflow!)
    if (version.status !== 'IN_REVIEW') {
      throw new Error(
        'INVALID_TRANSITION: Publikasi wajib melalui tahap IN_REVIEW sebelum disetujui dan diterbitkan.'
      )
    }

    const now = new Date()

    // Supersede any existing PUBLISHED version for the same publication atomically
    const existingPublished = await tx.publicationVersion.findFirst({
      where: {
        publication_id: version.publication_id,
        status: 'PUBLISHED',
      },
    })

    if (existingPublished) {
      await tx.publicationVersion.update({
        where: { id: existingPublished.id },
        data: {
          status: 'SUPERSEDED',
          superseded_at: now,
        },
      })
      await tx.publicationApproval.create({
        data: {
          publication_version_id: existingPublished.id,
          actor_id: input.actorId,
          action: 'SUPERSEDE',
          notes: `Digantikan oleh versi ${version.publication_code}`,
        },
      })
    }

    const published = await tx.publicationVersion.update({
      where: { id: version.id },
      data: {
        status: 'PUBLISHED',
        published_by: input.actorId,
        published_at: now,
      },
      include: { snapshot: true, approvals: true },
    })

    await tx.publicationApproval.create({
      data: {
        publication_version_id: version.id,
        actor_id: input.actorId,
        action: 'APPROVE_PUBLISH',
        notes: input.notes?.trim() || 'Disetujui dan diterbitkan oleh SUPER_ADMIN',
      },
    })

    return published
  })
}

/**
 * Public read-only loader. Strictly serves `PUBLISHED` (or explicitly requested
 * archived `SUPERSEDED` version). Never leaks `DRAFT`, `IN_REVIEW`, or operational data.
 */
export async function getPublicPublication(slug: string, versionNumber?: number) {
  const publication = await prisma.publication.findUnique({
    where: { public_slug: slug.trim().toLowerCase() },
  })
  if (!publication) return null

  const version =
    versionNumber !== undefined
      ? await prisma.publicationVersion.findFirst({
          where: {
            publication_id: publication.id,
            version_number: versionNumber,
            status: { in: ['PUBLISHED', 'SUPERSEDED'] },
          },
          include: { snapshot: true },
        })
      : await prisma.publicationVersion.findFirst({
          where: {
            publication_id: publication.id,
            status: 'PUBLISHED',
          },
          include: { snapshot: true },
        })

  if (!version || !version.snapshot) return null

  const verifiedChecksum =
    computeSha256(version.snapshot.payload_json) === version.snapshot.payload_sha256

  const archiveVersions = await prisma.publicationVersion.findMany({
    where: {
      publication_id: publication.id,
      status: { in: ['PUBLISHED', 'SUPERSEDED'] },
    },
    orderBy: { version_number: 'desc' },
    select: {
      version_number: true,
      publication_code: true,
      status: true,
      published_at: true,
      superseded_at: true,
      release_notes: true,
    },
  })

  return {
    publication: {
      slug: publication.public_slug,
      title: publication.title,
    },
    version: {
      version_number: version.version_number,
      publication_code: version.publication_code,
      status: version.status,
      release_notes: version.release_notes,
      published_at: version.published_at?.toISOString() ?? null,
      superseded_at: version.superseded_at?.toISOString() ?? null,
    },
    integrity: {
      payload_sha256: version.snapshot.payload_sha256,
      source_fingerprint: version.snapshot.source_fingerprint,
      checksum_verified: verifiedChecksum,
    },
    rules_snapshot: version.snapshot.rules_snapshot_json,
    snapshot: version.snapshot.payload_json as unknown as PublicSnapshotPayload,
    archive_versions: archiveVersions.map((v) => ({
      version_number: v.version_number,
      publication_code: v.publication_code,
      status: v.status,
      release_notes: v.release_notes,
      published_at: v.published_at?.toISOString() ?? null,
      superseded_at: v.superseded_at?.toISOString() ?? null,
    })),
  }
}
