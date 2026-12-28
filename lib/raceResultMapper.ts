import { normalizeInstitutionName } from '@/lib/formatInstitution'

export const RACE_RESULT_PARTICIPANT_INCLUDE = {
  registration: {
    select: {
      bib_number: true,
      seed_time: true,
      athlete: {
        select: {
          id: true,
          full_name: true,
          student_id: true,
          institution: true,
          institution_type: true,
          age: true,
          gender: true,
        },
      },
    },
  },
  relay_team: {
    select: {
      id: true,
      team_name: true,
      invite_code: true,
      seed_time: true,
      participation_type: true,
      members: {
        where: { membership_status: 'CONFIRMED' as const },
        orderBy: { created_at: 'asc' as const },
        select: {
          athlete: {
            select: {
              id: true,
              full_name: true,
              student_id: true,
              institution: true,
              institution_type: true,
              age: true,
              gender: true,
            },
          },
        },
      },
    },
  },
}

export interface RaceResultParticipantInput {
  registration?: {
    bib_number?: string | null
    seed_time?: string
    athlete: {
      id: string
      full_name: string
      student_id: string
      institution: string
      institution_type: string
      age: number
      gender: string
    }
  } | null
  relay_team?: {
    id: string
    team_name: string
    invite_code: string
    seed_time: string
    participation_type: string
    members: Array<{
      athlete: {
        id: string
        full_name: string
        student_id: string
        institution: string
        institution_type: string
        age: number
        gender: string
      }
    }>
  } | null
}

function normalizeEduType(raw: string | null | undefined): string {
  const upper = (raw || '').toUpperCase()
  if (upper === 'PT' || upper === 'PERGURUAN_TINGGI' || upper === 'PERGURUAN TINGGI') {
    return 'PERGURUAN TINGGI'
  }
  return 'SMA'
}

export function mapRaceResultParticipant(r: RaceResultParticipantInput) {
  if (r.registration) {
    const a = r.registration.athlete
    return {
      athlete_id: a.id,
      athlete_name: a.full_name,
      team_name: null as string | null,
      relay_team_id: null as string | null,
      relay_members: [] as Array<{
        id: string
        full_name: string
        gender: string
        institution: string
        institution_type: string
        age: number
        student_id: string
      }>,
      institution: a.institution,
      institution_type: a.institution_type,
      student_id: a.student_id,
      age: a.age,
      gender: a.gender,
      bib_number: r.registration.bib_number ?? null,
      seed_time: r.registration.seed_time || '00:00:00:00',
    }
  }

  if (r.relay_team) {
    const team = r.relay_team
    const members = team.members.map((m) => m.athlete)
    const memberNames = members.map((m) => m.full_name)
    const uniqueInstitutions = Array.from(
      new Set(members.map((m) => normalizeInstitutionName(m.institution)).filter(Boolean))
    )
    const uniqueEduTypes = Array.from(
      new Set(members.map((m) => normalizeEduType(m.institution_type)))
    )

    const institutionLabel =
      uniqueInstitutions.length > 0 ? uniqueInstitutions.join(' / ') : '-'
    const institutionType =
      uniqueEduTypes.length === 1 ? uniqueEduTypes[0] : 'CAMPURAN'

    return {
      athlete_id: team.id,
      athlete_name:
        memberNames.length > 0
          ? `${team.team_name} (${memberNames.join(', ')})`
          : team.team_name,
      team_name: team.team_name,
      relay_team_id: team.id,
      relay_members: members.map((m) => ({
        id: m.id,
        full_name: m.full_name,
        gender: m.gender,
        institution: m.institution,
        institution_type: m.institution_type,
        age: m.age,
        student_id: m.student_id,
      })),
      institution: institutionLabel,
      institution_type: institutionType,
      student_id: team.invite_code,
      age: members[0]?.age ?? 0,
      gender: 'MIXED',
      bib_number: team.invite_code,
      seed_time: team.seed_time || '00:00:00:00',
    }
  }

  return {
    athlete_id: '',
    athlete_name: 'Peserta Tidak Diketahui',
    team_name: null as string | null,
    relay_team_id: null as string | null,
    relay_members: [] as Array<{
      id: string
      full_name: string
      gender: string
      institution: string
      institution_type: string
      age: number
      student_id: string
    }>,
    institution: '-',
    institution_type: 'SMA',
    student_id: '-',
    age: 0,
    gender: 'MIXED',
    bib_number: null as string | null,
    seed_time: '00:00:00:00',
  }
}
