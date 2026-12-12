import type { FocusBlock } from './types'

export function elapsedNow(block: FocusBlock, now: number) {
  let elapsed = block.elapsedSeconds
  if (block.status === 'running' && block.startedAt) {
    const extra = Math.floor((now - Date.parse(block.startedAt)) / 1000)
    if (Number.isFinite(extra) && extra > 0) elapsed += extra
  }
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0
  return Math.min(block.durationSeconds, elapsed)
}

export function remainingSeconds(block: FocusBlock, now: number) {
  return Math.max(0, block.durationSeconds - elapsedNow(block, now))
}

export function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function isActive(block: FocusBlock) {
  return block.status === 'running' || block.status === 'paused'
}
