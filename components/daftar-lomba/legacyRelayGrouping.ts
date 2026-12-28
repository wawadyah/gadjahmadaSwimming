export interface LegacyRelayRegistrationInput {
  id: string
  seed_time: string
  status: string
  participation_type?: 'OFFICIAL' | 'SPARING'
  payment: { status: string } | null
  category: {
    id: string
    event_number_id?: string | null
    name: string
    stroke: string
  }
  athlete?: {
    id: string
    full_name: string
    gender: 'MALE' | 'FEMALE'
    institution: string
    institution_type?: string
  }
}

export interface LegacyRelayTeamGroup {
  key: string
  teamName: string
  eventName: string
  categoryId: string
  eventNumberId: string | null
  institution: string
  seedTime: string
  participationType: 'OFFICIAL' | 'SPARING'
  paymentStatus: string
  registrationIds: string[]
  members: Array<{
    registrationId: string
    athleteId: string
    fullName: string
    gender: 'MALE' | 'FEMALE'
    institution: string
    seedTime: string
    paymentStatus: string
  }>
}

export function isEstafetCategory(category?: { stroke?: string; name?: string } | null): boolean {
  if (!category) return false
  const text = `${category.stroke || ''} ${category.name || ''}`.toLowerCase()
  return text.includes('estafet') || text.includes('4x') || text.includes('4 x')
}

function cleanEventDisplayName(rawName: string): string {
  if (!rawName) return 'Estafet'
  return rawName.includes('(') ? rawName.split('(')[0].trim() : rawName.trim()
}

function resolveGroupPaymentStatus(statuses: Array<string | undefined>): string {
  if (statuses.length === 0) return 'UNPAID'
  if (statuses.every((s) => s === 'SUCCESS' || s === 'VERIFIED' || s === 'PAID')) {
    return 'PAID'
  }
  if (statuses.some((s) => s === 'PENDING' || s === 'PENDING_VERIFICATION')) {
    return 'PENDING'
  }
  if (statuses.some((s) => s === 'REJECTED' || s === 'FAILED')) {
    return 'REJECTED'
  }
  return 'UNPAID'
}

/**
 * Mengelompokkan registrasi estafet legacy (Registration) milik manager menjadi tim-tim estafet
 * (maksimal 4 anggota per tim) dengan penamaan konsisten "<Institusi> Tim-<n>".
 * Mengembalikan daftar tim beserta peta registrationId -> teamName.
 */
export function groupLegacyRelayRegistrations(
  registrations: LegacyRelayRegistrationInput[]
): {
  teams: LegacyRelayTeamGroup[]
  teamNameByRegId: Record<string, string>
} {
  const estafetRegs = registrations.filter(
    (r) => r.athlete && isEstafetCategory(r.category)
  )

  // Kelompokkan per (eventKey, normalizedInstitution)
  const buckets = new Map<string, LegacyRelayRegistrationInput[]>()
  for (const reg of estafetRegs) {
    const eventKey = reg.category.event_number_id || reg.category.id
    const instKey = (reg.athlete?.institution || 'Institusi').trim().toUpperCase()
    const bucketKey = `${eventKey}::${instKey}`
    const arr = buckets.get(bucketKey) || []
    arr.push(reg)
    buckets.set(bucketKey, arr)
  }

  const teams: LegacyRelayTeamGroup[] = []
  const teamNameByRegId: Record<string, string> = {}

  for (const [bucketKey, regs] of buckets.entries()) {
    // Sub-kelompokkan berdasarkan seed_time yang sama terlebih dahulu (tim legacy yang didaftarkan serentak
    // biasanya berbagi seed_time identik seperti 01:51.09), lalu sisa atlet di-chunk per 4 orang.
    const bySeed = new Map<string, LegacyRelayRegistrationInput[]>()
    for (const r of regs) {
      const sKey = (r.seed_time || '').trim()
      const arr = bySeed.get(sKey) || []
      arr.push(r)
      bySeed.set(sKey, arr)
    }

    const rawChunks: LegacyRelayRegistrationInput[][] = []
    const singles: LegacyRelayRegistrationInput[] = []

    for (const group of bySeed.values()) {
      if (group.length >= 2) {
        for (let i = 0; i < group.length; i += 4) {
          rawChunks.push(group.slice(i, i + 4))
        }
      } else {
        singles.push(...group)
      }
    }

    // Gabungkan singletons per 4 atlet
    if (singles.length > 0) {
      singles.sort((a, b) => (a.seed_time || '').localeCompare(b.seed_time || ''))
      for (let i = 0; i < singles.length; i += 4) {
        rawChunks.push(singles.slice(i, i + 4))
      }
    }

    const displayInstitution = (regs[0].athlete?.institution || 'Tim Estafet').trim()
    const eventName = cleanEventDisplayName(regs[0].category.name)
    const totalChunks = rawChunks.length

    rawChunks.forEach((chunk, idx) => {
      const teamName =
        totalChunks > 1
          ? `${displayInstitution} Tim-${idx + 1}`
          : `${displayInstitution} Tim-1`

      const participationType: 'OFFICIAL' | 'SPARING' = chunk.some(
        (r) => r.participation_type === 'SPARING'
      )
        ? 'SPARING'
        : 'OFFICIAL'

      const paymentStatus = resolveGroupPaymentStatus(
        chunk.map((r) => r.payment?.status)
      )

      const registrationIds = chunk.map((r) => r.id)
      registrationIds.forEach((rid) => {
        teamNameByRegId[rid] = teamName
      })

      teams.push({
        key: `${bucketKey}::${idx + 1}`,
        teamName,
        eventName,
        categoryId: chunk[0].category.id,
        eventNumberId: chunk[0].category.event_number_id ?? null,
        institution: displayInstitution,
        seedTime: chunk[0].seed_time || '00:00:00:00',
        participationType,
        paymentStatus,
        registrationIds,
        members: chunk.map((r) => ({
          registrationId: r.id,
          athleteId: r.athlete!.id,
          fullName: r.athlete!.full_name,
          gender: r.athlete!.gender,
          institution: r.athlete!.institution,
          seedTime: r.seed_time,
          paymentStatus: r.payment?.status || 'UNPAID',
        })),
      })
    })
  }

  return { teams, teamNameByRegId }
}
