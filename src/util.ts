export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Cevap karşılaştırması için: küçük harf (Türkçe), boşluk ve noktalama farklarını yok say */
export function normalizeAnswer(s: string) {
  return s
    .toLocaleLowerCase('tr')
    .replace(/[.,;:!?'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function percent(correct: number, total: number) {
  return total === 0 ? 0 : Math.round((correct / total) * 100)
}
