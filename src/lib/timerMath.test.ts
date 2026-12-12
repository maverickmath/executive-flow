import { describe, expect, it } from 'vitest'
import { elapsedNow, formatClock, remainingSeconds } from './timerMath'
import type { FocusBlock } from './types'

const block: FocusBlock = {
  id: 'b1',
  label: 'Ler',
  durationSeconds: 60,
  elapsedSeconds: 10,
  status: 'running',
  startedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('timer', () => {
  it('soma o tempo desde o início e não passa da duração', () => {
    const now = Date.parse('2026-01-01T00:00:20.000Z')
    expect(elapsedNow(block, now)).toBe(30)
    expect(remainingSeconds(block, now)).toBe(30)
    expect(elapsedNow(block, Date.parse('2026-01-01T00:02:00.000Z'))).toBe(60)
  })

  it('não conta tempo extra quando está pausado', () => {
    const paused = { ...block, status: 'paused' as const }
    expect(elapsedNow(paused, Date.parse('2026-01-01T00:10:00.000Z'))).toBe(10)
  })

  it('formata o relógio', () => {
    expect(formatClock(65)).toBe('01:05')
  })
})
