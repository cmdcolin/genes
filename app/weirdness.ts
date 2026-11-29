import fs from 'fs'
import path from 'path'

const technicalSuffix = /(ase|ine|ide|yl|ol|ate|ose|ene|one|oid)$/

function words(text: string) {
  return text.toLowerCase().match(/[a-z]+/g) ?? []
}

export function weirdnessScorer(names: string[]) {
  const english = new Set(
    fs
      .readFileSync(
        path.join(process.cwd(), 'data', 'english_words.txt'),
        'utf8',
      )
      .split('\n'),
  )
  const frequency = new Map<string, number>()
  for (const name of names) {
    for (const word of new Set(words(name))) {
      frequency.set(word, (frequency.get(word) ?? 0) + 1)
    }
  }
  const rarity = (word: string) =>
    Math.log(names.length / (frequency.get(word) ?? 1))
  const plainness = (word: string) =>
    english.has(word) && !technicalSuffix.test(word) ? 1 : 0.25

  return (name: string) => {
    const meaningful = words(name).filter(word => word.length > 2)
    const looksLikeId = /\d/.test(name) && meaningful.length < 2
    return meaningful.length === 0 || looksLikeId
      ? 0
      : meaningful.reduce(
          (sum, word) => sum + rarity(word) * plainness(word),
          0,
        ) /
          meaningful.length -
          0.3 * Math.max(0, meaningful.length - 3)
  }
}
