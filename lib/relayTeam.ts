import { randomInt } from 'crypto'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { ParticipationType, Prisma, RelayTeamStatus } from '@/prisma/generated'

// 32 unambiguous uppercase alphanumeric characters (excludes 0, O, I, 1)
const INVITE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const RELAY_INVITATION_TTL_HOURS = 24
export const RELAY_INVITATION_TTL_MS = RELAY_INVITATION_TTL_HOURS * 60 * 60 * 1000

/**
 * Generates a cryptographically random 8-character alphanumeric invite code
 * avoiding visually ambiguous characters (0, O, I, 1).
 */
export function generateInviteCode(length = 8): string {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += INVITE_CODE_ALPHABET[randomInt(0, INVITE_CODE_ALPHABET.length)]
  }
  return code
}

/**
 * Checks whether an EventNumber represents a relay (estafet) event.
 */
export function isEstafetEventNumber(eventNumber: {
  stroke: string
  name: string
}): boolean {
  const strokeLower = eventNumber.stroke.toLowerCase()
  const nameLower = eventNumber.name.toLowerCase()
  return (
    strokeLower.includes('estafet') ||
    nameLower.includes('estafet') ||
    strokeLower.includes('4x') ||
    strokeLower.includes('4 x')
  )
}

/**
 * Computes relay participation type strictly from normalized member institutions.
 * All members from one institution => OFFICIAL; mixed institutions => SPARING.
 */
export function computeRelayParticipationType(
  institutions: Array<string | null | undefined>
): ParticipationType {
  const normalized = institutions
    .map((inst) => normalizeInstitutionName(inst))
    .filter((inst) => inst.length > 0)

  if (normalized.length === 0) return 'OFFICIAL'
  return new Set(normalized).size === 1 ? 'OFFICIAL' : 'SPARING'
}

/**
 * Validates relay seed_time format (e.g. "00:01:52:40" or "01:52.40").
 */
export function isValidRelaySeedTime(seedTime: string): boolean {
  if (typeof seedTime !== 'string') return false
  const trimmed = seedTime.trim()
  if (trimmed.length === 0 || trimmed.length > 20) return false
  return /^(\d{2}:){2,3}\d{2}$|^\d{2}:\d{2}\.\d{2}$/.test(trimmed)
}

/**
 * Computes exact 24-hour reservation expiration timestamp.
 */
export function computeRelayInviteExpiry(fromDate = new Date()): Date {
  return new Date(fromDate.getTime() + RELAY_INVITATION_TTL_MS)
}

/**
 * Returns true if the relay team is still open to member invitations/changes.
 */
export function isTeamAcceptingMembers(status: RelayTeamStatus): boolean {
  return status === 'DRAFT' || status === 'REJECTED'
}

/**
 * Marks stale PENDING_CONFIRMATION reservations as EXPIRED inside a transaction
 * so the PostgreSQL partial unique index releases the athlete's slot.
 */
export async function expireStaleRelayReservations(
  tx: Prisma.TransactionClient,
  filter: { relayTeamId?: string; athleteId?: string; eventNumberId?: string } = {},
  now = new Date()
): Promise<number> {
  const res = await tx.relayTeamMember.updateMany({
    where: {
      membership_status: 'PENDING_CONFIRMATION',
      expires_at: { lt: now },
      ...(filter.relayTeamId ? { relay_team_id: filter.relayTeamId } : {}),
      ...(filter.athleteId ? { athlete_id: filter.athleteId } : {}),
      ...(filter.eventNumberId ? { event_number_id: filter.eventNumberId } : {}),
    },
    data: {
      membership_status: 'EXPIRED',
    },
  })
  return res.count
}

/**
 * Recomputes and persists RelayTeam.participation_type from CONFIRMED members
 * (falling back to active PENDING_CONFIRMATION if none confirmed yet).
 */
export async function recomputeTeamParticipationType(
  tx: Prisma.TransactionClient,
  relayTeamId: string
): Promise<ParticipationType> {
  const members = await tx.relayTeamMember.findMany({
    where: {
      relay_team_id: relayTeamId,
      membership_status: { in: ['CONFIRMED', 'PENDING_CONFIRMATION'] },
    },
    select: {
      membership_status: true,
      athlete: { select: { institution: true } },
    },
  })

  const confirmed = members.filter((m) => m.membership_status === 'CONFIRMED')
  const source = confirmed.length > 0 ? confirmed : members
  const participationType = computeRelayParticipationType(
    source.map((m) => m.athlete.institution)
  )

  await tx.relayTeam.update({
    where: { id: relayTeamId },
    data: { participation_type: participationType },
  })

  return participationType
}
