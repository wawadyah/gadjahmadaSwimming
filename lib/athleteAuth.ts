import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyJwt } from '@/lib/jwt'
import { AthletePermission, AthleteRelationType, Prisma } from '@/prisma/generated'

export type EffectiveAthleteAccess = AthletePermission | null

export interface AthleteRelationshipAccessInput {
  user_id: string
  permission: AthletePermission
  is_active: boolean
}

export interface ResolveAthleteAccessParams {
  managerId: string
  userId: string
  relationships: AthleteRelationshipAccessInput[]
}

/**
 * Resolves a user's effective permission for an athlete.
 * Legacy rule: Athlete.manager_id is the primary legacy owner and always
 * retains OWNER access (even if its AthleteRelationship row is inactive),
 * until an official ownership-transfer mechanism is introduced.
 */
export function resolveAthleteAccess({
  managerId,
  userId,
  relationships,
}: ResolveAthleteAccessParams): EffectiveAthleteAccess {
  if (!userId) return null
  if (managerId === userId) return 'OWNER'

  const activeRelation = relationships.find(
    (rel) => rel.user_id === userId && rel.is_active
  )
  return activeRelation ? activeRelation.permission : null
}

export function canViewAthlete(access: EffectiveAthleteAccess): boolean {
  return access !== null
}

export function canManageAthlete(access: EffectiveAthleteAccess): boolean {
  return access === 'OWNER' || access === 'MANAGE'
}

export function canDeleteAthlete(access: EffectiveAthleteAccess): boolean {
  return access === 'OWNER'
}

/**
 * Looks up an athlete and computes the effective permission for userId.
 */
export async function getAthleteAccess(
  athleteId: string,
  userId: string
): Promise<{
  exists: boolean
  access: EffectiveAthleteAccess
  managerId?: string
}> {
  const athlete = await prisma.athlete.findUnique({
    where: { id: athleteId },
    select: {
      id: true,
      manager_id: true,
      relationships: {
        where: { user_id: userId, is_active: true },
        select: {
          user_id: true,
          permission: true,
          is_active: true,
        },
      },
    },
  })

  if (!athlete) {
    return { exists: false, access: null }
  }

  return {
    exists: true,
    managerId: athlete.manager_id,
    access: resolveAthleteAccess({
      managerId: athlete.manager_id,
      userId,
      relationships: athlete.relationships,
    }),
  }
}

/**
 * Verifies JWT from Authorization Bearer header or auth_token cookie.
 * Never trusts client-supplied x-user-role or x-user-id headers.
 */
export function resolveRequestUser(
  req: NextRequest
): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''

  if (!token) return null

  try {
    const decoded = verifyJwt<{ id?: string; role?: string }>(token)
    if (!decoded?.id || !decoded?.role) return null
    return { id: decoded.id, role: decoded.role }
  } catch {
    return null
  }
}

export interface UpsertRelationshipParams {
  actorUserId: string
  actorRole: string
  athleteId: string
  targetUserId: string
  relationshipType: AthleteRelationType
  permission: AthletePermission
  isActive?: boolean
}

/**
 * Safely creates or updates an AthleteRelationship using upsert inside a transaction,
 * handling concurrent P2002 races and enforcing OWNER-only authorization + anti-escalation.
 */
export async function upsertAthleteRelationship(
  params: UpsertRelationshipParams
) {
  const {
    actorUserId,
    actorRole,
    athleteId,
    targetUserId,
    relationshipType,
    permission,
    isActive = true,
  } = params

  const isAdmin = actorRole === 'ADMIN' || actorRole === 'SUPER_ADMIN'
  const { exists, access, managerId } = await getAthleteAccess(athleteId, actorUserId)

  if (!exists || !managerId) {
    throw new Error('ATHLETE_NOT_FOUND')
  }

  if (!isAdmin && access !== 'OWNER') {
    throw new Error('FORBIDDEN_OWNER_REQUIRED')
  }

  if (permission === 'OWNER' && targetUserId !== managerId && !isAdmin) {
    throw new Error('FORBIDDEN_SECONDARY_OWNER')
  }

  const runUpsert = () =>
    prisma.$transaction(async (tx) => {
      return tx.athleteRelationship.upsert({
        where: {
          athlete_id_user_id: {
            athlete_id: athleteId,
            user_id: targetUserId,
          },
        },
        update: {
          relationship_type: relationshipType,
          permission,
          is_active: isActive,
        },
        create: {
          athlete_id: athleteId,
          user_id: targetUserId,
          relationship_type: relationshipType,
          permission,
          is_active: isActive,
        },
      })
    })

  try {
    return await runUpsert()
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return await runUpsert()
    }
    throw error
  }
}

/**
 * Redacts sensitive personal/document fields when caller only has VIEW permission.
 * OWNER, MANAGE, and ADMIN/SUPER_ADMIN receive full details needed by existing UI.
 */
export function sanitizeAthleteForAccess<
  T extends {
    student_id?: string | null
    institution_address?: string | null
    postal_code?: string | null
    manager?: { id: string; name: string; phone?: string | null } | null
    documents?: Array<{ file_path?: string | null } & Record<string, unknown>>
  }
>(athlete: T, access: EffectiveAthleteAccess, role: string): T {
  if (
    role === 'ADMIN' ||
    role === 'SUPER_ADMIN' ||
    access === 'OWNER' ||
    access === 'MANAGE'
  ) {
    return athlete
  }

  return {
    ...athlete,
    student_id: null,
    institution_address: null,
    postal_code: null,
    ...(athlete.manager
      ? {
          manager: {
            id: athlete.manager.id,
            name: athlete.manager.name,
            phone: null,
          },
        }
      : {}),
    ...(Array.isArray(athlete.documents)
      ? {
          documents: athlete.documents.map((doc) => ({
            ...doc,
            file_path: null,
          })),
        }
      : {}),
  }
}
