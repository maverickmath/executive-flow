export function parseMinutes(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  const minutes = Math.round(parsed)
  return minutes > 0 && Number.isSafeInteger(minutes * 60) ? minutes : null
}
