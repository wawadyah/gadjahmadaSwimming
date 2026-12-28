import { prisma } from '@/lib/prisma'
import type { MedalTallyOptions } from '@/lib/medalTally'

export interface CompetitionRules {
  quorum_enabled: boolean
  quorum_min_participants: number
  include_dq_in_quorum: boolean
  rules_updated_by: string | null
  rules_updated_at: string | null
}

export const DEFAULT_COMPETITION_RULES: CompetitionRules = {
  quorum_enabled: true,
  quorum_min_participants: 4,
  include_dq_in_quorum: true,
  rules_updated_by: null,
  rules_updated_at: null,
}

export function toMedalTallyOptions(rules: Pick<
  CompetitionRules,
  'quorum_enabled' | 'quorum_min_participants' | 'include_dq_in_quorum'
>): MedalTallyOptions {
  return {
    quorumEnabled: rules.quorum_enabled,
    minValidParticipants: rules.quorum_min_participants,
    includeDqInQuorum: rules.include_dq_in_quorum,
  }
}

/**
 * Single source of truth for active competition rules stored in `event_config`.
 * Falls back safely to `DEFAULT_COMPETITION_RULES` if no EventConfig row exists yet.
 */
export async function getCompetitionRules(): Promise<CompetitionRules> {
  const config = await prisma.eventConfig.findFirst({
    select: {
      quorum_enabled: true,
      quorum_min_participants: true,
      include_dq_in_quorum: true,
      rules_updated_by: true,
      rules_updated_at: true,
    },
  })

  if (!config) {
    return { ...DEFAULT_COMPETITION_RULES }
  }

  return {
    quorum_enabled: config.quorum_enabled,
    quorum_min_participants: config.quorum_min_participants,
    include_dq_in_quorum: config.include_dq_in_quorum,
    rules_updated_by: config.rules_updated_by ?? null,
    rules_updated_at: config.rules_updated_at ? config.rules_updated_at.toISOString() : null,
  }
}
