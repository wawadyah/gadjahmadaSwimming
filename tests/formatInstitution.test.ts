import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  INSTITUTION_MAP,
  SCHOOL_PREFIXES,
  TYPO_MAP,
  correctTypos,
  normalizeInstitution,
  normalizeInstitutionName,
  normalizeSchoolPrefix,
  normalizeText,
} from '../lib/formatInstitution'

describe('Institution Normalization — Positive Tests', () => {
  it('normalizes all INSTITUTION_MAP aliases across case, whitespace, and edge punctuation', () => {
    for (const [alias, canonical] of Object.entries(INSTITUTION_MAP)) {
      assert.equal(normalizeInstitution(alias), canonical)
      assert.equal(normalizeInstitution(alias.toLowerCase()), canonical)
      assert.equal(normalizeInstitution(`  ${alias.toLowerCase()}  `), canonical)
      assert.equal(normalizeInstitution(`\t${alias}\n`), canonical)
      assert.equal(normalizeInstitution(`.${alias}.`), canonical)
      assert.equal(normalizeInstitution(`${alias},`), canonical)
      assert.equal(normalizeInstitution(canonical), canonical)
    }
    assert.equal(normalizeInstitution('UnY'), 'UNIVERSITAS NEGERI YOGYAKARTA')
    assert.equal(normalizeInstitution('Ugm'), 'UNIVERSITAS GADJAH MADA')
  })

  it('normalizes all SCHOOL_PREFIXES variations while preserving school number and region', () => {
    const cases: Array<[string, string]> = [
      ['SMAN 1 YOGYAKARTA', 'SMA NEGERI 1 YOGYAKARTA'],
      ['SMA N 1 YOGYAKARTA', 'SMA NEGERI 1 YOGYAKARTA'],
      ['SMA NEGERI 1 YOGYAKARTA', 'SMA NEGERI 1 YOGYAKARTA'],
      ['sman 1 wates', 'SMA NEGERI 1 WATES'],
      ['SMKN 2 WATES', 'SMK NEGERI 2 WATES'],
      ['SMK N 1 BANTUL', 'SMK NEGERI 1 BANTUL'],
      ['SMK NEGERI 1 BANTUL', 'SMK NEGERI 1 BANTUL'],
      ['SMPN 3 DEPOK', 'SMP NEGERI 3 DEPOK'],
      ['SMP N 3 DEPOK', 'SMP NEGERI 3 DEPOK'],
      ['SMP NEGERI 3 DEPOK', 'SMP NEGERI 3 DEPOK'],
      ['SDN 1 WATES', 'SD NEGERI 1 WATES'],
      ['SD N 1 WATES', 'SD NEGERI 1 WATES'],
      ['SD NEGERI 1 WATES', 'SD NEGERI 1 WATES'],
      ['MAN 1 YOGYAKARTA', 'MA NEGERI 1 YOGYAKARTA'],
      ['MA N 1 YOGYAKARTA', 'MA NEGERI 1 YOGYAKARTA'],
      ['MA NEGERI 1 YOGYAKARTA', 'MA NEGERI 1 YOGYAKARTA'],
      ['MTSN 1 SLEMAN', 'MTS NEGERI 1 SLEMAN'],
      ['MTS N 1 SLEMAN', 'MTS NEGERI 1 SLEMAN'],
      ['MTS NEGERI 1 SLEMAN', 'MTS NEGERI 1 SLEMAN'],
      ['MIN 1 KULON PROGO', 'MI NEGERI 1 KULON PROGO'],
      ['MI N 1 KULON PROGO', 'MI NEGERI 1 KULON PROGO'],
      ['MI NEGERI 1 KULON PROGO', 'MI NEGERI 1 KULON PROGO'],
      ['  SMAN   1   GAMPING, SLEMAN, DIY. ', 'SMA NEGERI 1 GAMPING, SLEMAN, DIY'],
      ['SMAN 1 (UNGGULAN) YOGYAKARTA', 'SMA NEGERI 1 (UNGGULAN) YOGYAKARTA'],
    ]

    for (const [input, expected] of cases) {
      assert.equal(normalizeInstitution(input), expected)
    }

    // Verify every registered key in SCHOOL_PREFIXES is covered
    for (const [prefix, canonical] of Object.entries(SCHOOL_PREFIXES)) {
      assert.equal(normalizeInstitution(`${prefix} 1 SLEMAN`), `${canonical} 1 SLEMAN`)
    }
  })

  it('corrects registered TYPO_MAP words using word boundaries', () => {
    assert.ok(TYPO_MAP.NEGRI === 'NEGERI')
    assert.equal(normalizeInstitution('SMA NEGRI 1 YOGYAKARTA'), 'SMA NEGERI 1 YOGYAKARTA')
    assert.equal(normalizeInstitution('sma negri 1 yogyakarta'), 'SMA NEGERI 1 YOGYAKARTA')
    assert.equal(normalizeInstitution('SMK NEGRI 2 WATES'), 'SMK NEGERI 2 WATES')
    assert.equal(normalizeInstitution('SMP NEGRI 3 BANTUL'), 'SMP NEGERI 3 BANTUL')
    assert.equal(normalizeInstitution('  SMA   NEGRI   1  '), 'SMA NEGERI 1')
    assert.equal(normalizeInstitution('NEGRI'), 'NEGERI')
    assert.equal(normalizeInstitution('NEGRI-NEGRI'), 'NEGERI-NEGERI')
    assert.equal(normalizeInstitution('NEGRIUS SCHOOL'), 'NEGRIUS SCHOOL')
  })
})

describe('Institution Normalization — Negative & False-Positive Tests', () => {
  it('never alters private/other universities or partial alias phrases', () => {
    const negativeUniversities = [
      'UNIVERSITAS MUHAMMADIYAH YOGYAKARTA',
      'UNIVERSITAS AHMAD DAHLAN',
      'UNIVERSITAS ATMA JAYA YOGYAKARTA',
      'INSTITUT SENI INDONESIA',
      'INSTITUT TEKNOLOGI NASIONAL',
      'UNIVERSITAS ISLAM INDONESIA',
      'UNIVERSITAS SANATA DHARMA',
      'UNIVERSITAS PGRI YOGYAKARTA',
      'UNIVERSITAS MERCU BUANA',
      'UNIVERSITAS KRISTEN DUTA WACANA',
      'UGM YOGYAKARTA',
      'UGM UNIVERSITY',
      'UNIVERSITAS UGM',
      'PROGRAM STUDI UI',
      'UI DESIGN SCHOOL',
      'ITS ENGINEERING',
      'IPB FARM',
      'AKPOL INDONESIA',
      'UPNVYK STUDENT COMMUNITY',
    ]

    for (const name of negativeUniversities) {
      assert.equal(normalizeInstitution(name), name)
    }
  })

  it('never turns private schools, yayasan, pesantren, or international schools into state schools', () => {
    const negativeSchools = [
      'SMA MUHAMMADIYAH 1 YOGYAKARTA',
      'SMA KRISTEN 1 YOGYAKARTA',
      'SMA KATOLIK YOGYAKARTA',
      'SMA BOPKRI 1 YOGYAKARTA',
      'SMA ISLAM TERPADU',
      'SMK MUHAMMADIYAH 1 WATES',
      'SMK KESEHATAN',
      'SMK PENERBANGAN',
      'SMK FARMASI',
      'SMP MUHAMMADIYAH 1 YOGYAKARTA',
      'SMP ISLAM TERPADU',
      'SMP KRISTEN',
      'SD MUHAMMADIYAH 1 WATES',
      'SD KANISIUS',
      'SD ISLAM TERPADU',
      'MA MUHAMMADIYAH',
      'MTS MUHAMMADIYAH',
      'MI MUHAMMADIYAH',
      'PONDOK PESANTREN DARUSSALAM',
      'YAYASAN PENDIDIKAN HARAPAN',
      'LEMBAGA KURSUS BAHASA INGGRIS',
      'MANAGEMENT SCHOOL',
      'SMANJAYA',
      'SMANJUNG',
      'MINIMUM SCHOOL',
    ]

    for (const name of negativeSchools) {
      assert.equal(normalizeInstitution(name), name)
    }
  })

  it('prevents substring collisions', () => {
    const collisions = [
      'UGMANIA',
      'UNYIELD',
      'UI DESIGN',
      'IPB FARM',
      'ITS ENGINEERING',
      'SMANJAYA',
      'MANAGEMENT',
      'MINIMUM',
      'NEGRIUS SCHOOL',
    ]

    for (const name of collisions) {
      assert.equal(normalizeInstitution(name), name)
    }
  })

  it('preserves unknown institutions with basic normalization only', () => {
    const unknowns = [
      'UNIVERSITAS X',
      'AKADEMI Y',
      'POLITEKNIK Z',
      'SEKOLAH TINGGI ILMU EKONOMI ABC',
      'INSTITUT TEKNOLOGI ABC',
      'GLOBAL SCHOOL',
      'INTERNATIONAL SCHOOL',
      'ST. LOUIS HIGH SCHOOL',
    ]

    for (const name of unknowns) {
      assert.equal(normalizeInstitution(name.toLowerCase()), name)
    }
  })
})

describe('Institution Normalization — Edge Cases, Idempotency & Property Tests', () => {
  it('safely handles null, undefined, empty, whitespace-only, and invalid types', () => {
    const invalidInputs: unknown[] = [null, undefined, '', '   ', '\t\n', 123, true, false, [], {}, { name: 'UGM' }]
    for (const val of invalidInputs) {
      assert.equal(normalizeInstitution(val), '')
      assert.equal(normalizeText(val), '')
      assert.equal(normalizeInstitutionName(val), '-')
    }
  })

  it('is strictly idempotent across all input categories', () => {
    const samples = [
      'SMAN 1 YOGYAKARTA',
      'ugm',
      'SMA MUHAMMADIYAH 1 YOGYAKARTA',
      '  sman   1  wates. ',
      'UNIVERSITAS X',
      'SMA NEGRI 2 SLEMAN',
      'MANAGEMENT SCHOOL',
      '',
    ]

    for (const sample of samples) {
      const first = normalizeInstitution(sample)
      const second = normalizeInstitution(first)
      const third = normalizeInstitution(second)
      assert.equal(first, second)
      assert.equal(second, third)
    }
  })

  it('satisfies property-based invariants over generated inputs', () => {
    const prefixes = ['SMAN', 'SMKN', 'SMPN', 'SDN', 'MAN', 'MTSN', 'MIN', 'SMA SWASTA', 'GLOBAL']
    const suffixes = ['1 YOGYAKARTA', '2 SLEMAN', '3 BANTUL', 'JAYA', 'INTERNASIONAL']

    for (let i = 0; i < prefixes.length; i++) {
      for (let j = 0; j < suffixes.length; j++) {
        const raw = `  ${prefixes[i].toLowerCase()}   ${suffixes[j].toLowerCase()}  `
        const first = normalizeInstitution(raw)
        const second = normalizeInstitution(first)

        // Determinism & idempotency
        assert.equal(first, second)
        assert.equal(normalizeInstitution(raw), first)

        // Number & suffix preservation
        const numMatch = suffixes[j].match(/\d+/)
        if (numMatch) {
          assert.ok(first.includes(numMatch[0]), `Expected "${first}" to preserve number ${numMatch[0]}`)
        }

        // Helper functions remain pure & consistent
        assert.equal(correctTypos(normalizeText(raw)), normalizeText(correctTypos(normalizeText(raw))))
        assert.equal(normalizeSchoolPrefix(first), first)
      }
    }
  })
})
