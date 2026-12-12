import { describe, expect, it } from 'vitest'
import { buildBackup, parseBackup } from './backup'
import type { Task } from './types'

const task: Task = {
  id: 't1',
  title: 'Lavar a xícara',
  demand: 'low',
  status: 'pending',
  steps: [{ id: 's1', title: 'Abrir a torneira', done: false, order: 0 }],
  estimateMinutes: 10,
  actualMinutes: null,
  createdAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
  completedAt: null,
}

describe('backup', () => {
  it('faz a volta sem incluir chave de API', () => {
    const file = buildBackup({
      resolutions: [],
      activities: [],
      plans: [],
      rituals: [],
      reflections: [],
      contexts: [],
      drafts: [],
      tasks: [task],
      energy: [{ id: 'e1', level: 2, loggedAt: '2026-01-01T12:00:00.000Z' }],
      timers: [],
      notes: [
        { id: 'n1', text: 'ligar para a Ana', createdAt: '2026-01-01T12:00:00.000Z', archivedAt: null },
      ],
      theme: 'dark',
      aiProvider: 'gemini',
      locale: 'pt-BR',
      exportedAt: '2026-01-02T00:00:00.000Z',
    })
    expect(JSON.stringify(file)).not.toContain('apiKey')
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.data.tasks).toEqual([task])
      expect(parsed.data.preferences.theme).toBe('dark')
      expect(parsed.data.notes[0]?.text).toBe('ligar para a Ana')
    }
  })

  it('rejeita JSON inválido e versão desconhecida', () => {
    expect(parseBackup('{')).toEqual({ ok: false, error: 'not-json' })
    const version = parseBackup({ version: 3, app: 'apoio-executivo' })
    const shape = parseBackup({ version: 1, app: 'outro' })
    expect(version.ok).toBe(false)
    expect(shape.ok).toBe(false)
    if (!version.ok) expect(version.error).toBe('unsupported-version')
    if (!shape.ok) expect(shape.error).toBe('wrong-shape')
  })
})
