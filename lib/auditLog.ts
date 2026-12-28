import { prisma } from '@/lib/prisma'
import type { Prisma } from '@/prisma/generated'

export type ResultAuditActionType =
  | 'TIME_REVISED'
  | 'STATUS_CHANGED'
  | 'RESULT_REVISED'
  | 'CATEGORY_CURATED'
  | 'CATEGORY_FINALIZED'
  | 'FINAL_ANNULLED'
  | 'COMPETITION_RULES_UPDATED'

export interface RecordResultAuditInput {
  raceResultId?: string | null
  categoryId?: string | null
  actorId: string
  actorRole: string
  actionType: ResultAuditActionType
  oldValue?: Prisma.InputJsonValue | null
  newValue?: Prisma.InputJsonValue | null
  reason?: string | null
}

/**
 * Append-only audit log writer for competition results, finalizations,
 * annulments, and competition rule changes.
 */
export async function recordResultAudit(
  input: RecordResultAuditInput,
  db: Pick<typeof prisma, 'resultAuditLog'> = prisma
) {
  return db.resultAuditLog.create({
    data: {
      race_result_id: input.raceResultId ?? null,
      category_id: input.categoryId ?? null,
      actor_id: input.actorId,
      actor_role: input.actorRole,
      action_type: input.actionType,
      old_value_json: input.oldValue ?? undefined,
      new_value_json: input.newValue ?? undefined,
      reason: input.reason ?? null,
    },
  })
}
