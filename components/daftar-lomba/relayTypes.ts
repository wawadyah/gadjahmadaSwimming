export type RelayTeamStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED_LOCKED'
  | 'REJECTED'
  | 'REPLACEMENT_REQUESTED'

export type RelayPaymentStatus =
  | 'UNPAID'
  | 'PENDING_VERIFICATION'
  | 'PAID'
  | 'REJECTED'

export type RelayMemberStatus =
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'EXPIRED'
  | 'REMOVED'

export interface RelayEventNumberDTO {
  id: string
  event_number: number
  name: string
  stroke: string
  distance_meters: number
  gender: string
}

export interface RelayTeamMemberDTO {
  id: string
  relay_team_id: string
  event_number_id: string
  athlete_id: string
  gender_snapshot: 'MALE' | 'FEMALE' | 'MIXED'
  requested_by_id: string
  confirmed_by_id: string | null
  membership_status: RelayMemberStatus
  expires_at: string | null
  confirmed_at: string | null
  can_manage?: boolean
  athlete: {
    id: string
    full_name: string
    gender: 'MALE' | 'FEMALE' | 'MIXED'
    age: number
    institution: string
    institution_type: string
  }
}

export interface RelayPaymentDTO {
  id: string
  invoice_number: string
  amount: string | number
  status: RelayPaymentStatus
  screenshot_path: string
  rejection_reason: string | null
  submitted_at: string
  verified_at: string | null
}

export interface RelayTeamDTO {
  id: string
  event_number_id: string
  coordinator_user_id: string
  team_name: string
  invite_code: string
  participation_type: 'OFFICIAL' | 'SPARING'
  team_status: RelayTeamStatus
  payment_status: RelayPaymentStatus
  seed_time: string
  rejection_reason: string | null
  submitted_at: string | null
  official_fee?: number
  event_number: RelayEventNumberDTO
  coordinator: {
    id: string
    name: string
  }
  payment?: RelayPaymentDTO | null
  members: RelayTeamMemberDTO[]
}
