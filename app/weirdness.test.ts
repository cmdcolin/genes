import { describe, expect, it } from 'vitest'
import { stableShuffleKey, weirdnessScorer } from './weirdness'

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
