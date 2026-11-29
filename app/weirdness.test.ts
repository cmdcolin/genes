import { describe, expect, it } from 'vitest'
import { isUnnamed, stableShuffleKey, weirdnessScorer } from './weirdness'

const names = [
  'tinman',
  'Kinase Associated Protein Phosphatase',
  'serine/threonine protein kinase',
  'protein kinase domain containing',
  'zinc finger protein',
  'arginase',
  'zgc:92242',
  'DUF1902 domain-containing protein',
  'Similarity',
  'lonely guy',
]
const english = new Set(['tinman', 'lonely', 'guy', 'similarity', 'finger'])
const score = weirdnessScorer(names, english)

describe('weirdnessScorer', () => {
  it('ranks plain English names above technical ones', () => {
    expect(score('tin', 'tinman')).toBeGreaterThan(
      score('KAPP', 'Kinase Associated Protein Phosphatase'),
    )
    expect(score('LOG1', 'lonely guy')).toBeGreaterThan(
      score('znf1', 'zinc finger protein'),
    )
  })

  it('discounts dictionary words with chemical suffixes', () => {
    expect(score('tin', 'tinman')).toBeGreaterThan(score('arg', 'arginase'))
  })

  it('scores identifiers and sequence-named genes as zero', () => {
    expect(score('zgc:92242', 'zgc:92242')).toBe(0)
    expect(score('W09H1.4', 'DUF1902 domain-containing protein')).toBe(0)
    expect(score('Y110A7A.15', 'Similarity')).toBe(0)
    expect(score('x', '')).toBe(0)
  })
})

describe('stableShuffleKey', () => {
  it('is deterministic and spreads similar inputs apart', () => {
    expect(stableShuffleKey('abc')).toBe(stableShuffleKey('abc'))
    expect(stableShuffleKey('abc')).not.toBe(stableShuffleKey('abd'))
  })
})

describe('isUnnamed', () => {
  it('flags placeholder IDs and sequence-named genes', () => {
    expect(isUnnamed('zgc:92242', 'zgc:92242')).toBe(true)
    expect(
      isUnnamed('si:ch211-215j19.5p', 'si:ch211-215j19.5, pseudogene'),
    ).toBe(true)
    expect(isUnnamed('F15D3.4', 'SERPIN domain-containing protein')).toBe(true)
    expect(isUnnamed('Mut1446', 'Mut1446')).toBe(true)
    expect(isUnnamed('anon-72ABe', 'anon-72ABe')).toBe(true)
  })

  it('keeps real names, including ones without a full name', () => {
    expect(isUnnamed('tin', 'tinman')).toBe(false)
    expect(isUnnamed('amanda', 'amanda')).toBe(false)
    expect(isUnnamed('FLU', '')).toBe(false)
    expect(isUnnamed('mot-28', 'mottled 28')).toBe(false)
    expect(isUnnamed('HTB', 'Histone H2B')).toBe(false)
  })
})
