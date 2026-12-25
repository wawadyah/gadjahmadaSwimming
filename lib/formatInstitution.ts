/**
 * Centralized Institution & Educational Institution Name Normalization.
 *
 * Principle: NORMALIZE ONLY WHEN THE MATCH IS UNAMBIGUOUS.
 * Pure, deterministic, idempotent, zero external dependencies.
 */

export const INSTITUTION_MAP: Readonly<Record<string, string>> = {
  UGM: 'UNIVERSITAS GADJAH MADA',
  UNESA: 'UNIVERSITAS NEGERI SURABAYA',
  UNY: 'UNIVERSITAS NEGERI YOGYAKARTA',
  UNNES: 'UNIVERSITAS NEGERI SEMARANG',
  UNPAD: 'UNIVERSITAS PADJADJARAN',
  UNDIP: 'UNIVERSITAS DIPONEGORO',
  UNAIR: 'UNIVERSITAS AIRLANGGA',
  UI: 'UNIVERSITAS INDONESIA',
  UPNVYK: 'UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA',
  IPB: 'INSTITUT PERTANIAN BOGOR',
  ITS: 'INSTITUT TEKNOLOGI SEPULUH NOPEMBER',
  AKPOL: 'AKADEMI KEPOLISIAN',
}

export const TYPO_MAP: Readonly<Record<string, string>> = {
  NEGRI: 'NEGERI',
}

export const SCHOOL_PREFIXES: Readonly<Record<string, string>> = {
  'SMA NEGERI': 'SMA NEGERI',
  'SMA N': 'SMA NEGERI',
  SMAN: 'SMA NEGERI',

  'SMK NEGERI': 'SMK NEGERI',
  'SMK N': 'SMK NEGERI',
  SMKN: 'SMK NEGERI',

  'SMP NEGERI': 'SMP NEGERI',
  'SMP N': 'SMP NEGERI',
  SMPN: 'SMP NEGERI',

  'SD NEGERI': 'SD NEGERI',
  'SD N': 'SD NEGERI',
  SDN: 'SD NEGERI',

  'MA NEGERI': 'MA NEGERI',
  'MA N': 'MA NEGERI',
  MAN: 'MA NEGERI',

  'MTS NEGERI': 'MTS NEGERI',
  'MTS N': 'MTS NEGERI',
  MTSN: 'MTS NEGERI',

  'MI NEGERI': 'MI NEGERI',
  'MI N': 'MI NEGERI',
  MIN: 'MI NEGERI',
}

// Pre-compile typo regexes once using strict word boundaries
const TYPO_RULES: ReadonlyArray<{ pattern: RegExp; replacement: string }> = Object.entries(
  TYPO_MAP
).map(([typo, correction]) => ({
  pattern: new RegExp(`\\b${typo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'),
  replacement: correction,
}))

// Pre-sort school prefixes longest-first and pre-compile start-anchored boundary regexes
const SORTED_SCHOOL_PREFIXES: ReadonlyArray<{
  pattern: RegExp
  canonical: string
}> = Object.entries(SCHOOL_PREFIXES)
  .sort(([a], [b]) => b.length - a.length)
  .map(([prefix, canonical]) => ({
    pattern: new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$)`),
    canonical,
  }))

const EDGE_PUNCTUATION_REGEX = /^[.,;:!?'"\s]+|[.,;:!?'"\s]+$/g
const MULTI_SPACE_REGEX = /\s+/g

/**
 * Basic normalization: type guard, trim, collapse whitespace, uppercase,
 * and strip leading/trailing edge punctuation while preserving internal punctuation.
 */
export function normalizeText(input: unknown): string {
  if (typeof input !== 'string') return ''
  const collapsed = input.replace(MULTI_SPACE_REGEX, ' ').trim().toUpperCase()
  if (!collapsed) return ''
  return collapsed.replace(EDGE_PUNCTUATION_REGEX, '').replace(MULTI_SPACE_REGEX, ' ').trim()
}

/**
 * Correct registered whole-word typos without substring replacement.
 */
export function correctTypos(text: string): string {
  if (!text) return ''
  let result = text
  for (const rule of TYPO_RULES) {
    result = result.replace(rule.pattern, rule.replacement)
  }
  return result
}

/**
 * Normalize registered state school prefixes using longest-prefix + word-boundary matching.
 */
export function normalizeSchoolPrefix(text: string): string {
  if (!text) return ''
  for (const { pattern, canonical } of SORTED_SCHOOL_PREFIXES) {
    if (pattern.test(text)) {
      return text.replace(pattern, canonical)
    }
  }
  return text
}

/**
 * Main normalization pipeline:
 * raw -> type validation -> null/empty -> trim/uppercase/collapse/edge-punctuation
 * -> typo correction -> exact institution alias -> longest school prefix -> result.
 */
export function normalizeInstitution(input: unknown): string {
  const base = normalizeText(input)
  if (!base) return ''

  const typoCorrected = correctTypos(base)

  if (Object.prototype.hasOwnProperty.call(INSTITUTION_MAP, typoCorrected)) {
    return INSTITUTION_MAP[typoCorrected]
  }

  return normalizeSchoolPrefix(typoCorrected)
}

/**
 * Backward-compatible display helper used across UI/export modules.
 * Returns '-' when input normalizes to an empty string.
 */
export function normalizeInstitutionName(name: unknown): string {
  const normalized = normalizeInstitution(name)
  return normalized || '-'
}
