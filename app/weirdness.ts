const technicalSuffix = /(ase|ine|ide|yl|ol|ate|ose|ene|one|oid)$/
const sequenceName = /^[A-Za-z0-9]+\.\d+[a-z]?$/
const placeholderPrefix = /^(si|zgc|wu|im|xx):/

function words(text: string) {
  return text.toLowerCase().match(/[a-z]+/g) ?? []
}

export function weirdnessScorer(names: string[], english: Set<string>) {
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

  return (symbol: string, name: string) => {
    const meaningful = words(name).filter(word => word.length > 2)
    const looksLikeId =
      sequenceName.test(symbol) || (/\d/.test(name) && meaningful.length < 2)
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

export function isUnnamed(symbol: string, name: string) {
  const remainder = name.split(symbol).join(' ')
  return (
    sequenceName.test(symbol) ||
    placeholderPrefix.test(symbol) ||
    (/[\d:]/.test(symbol) && !/[a-z]{3,}/i.test(remainder))
  )
}

export function stableShuffleKey(text: string) {
  let hash = 2166136261
  for (let idx = 0; idx < text.length; idx++) {
    hash = Math.imul(hash ^ text.charCodeAt(idx), 16777619)
  }
  return hash >>> 0
}
