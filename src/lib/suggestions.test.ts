import { describe, expect, it } from 'vitest'
import { suggestForEnergy } from './suggestions'
import type { Task } from './types'

function task(partial: Pick<Task, 'id' | 'title' | 'demand' | 'status' | 'createdAt'>): Task {
  return {
    steps: [],
    estimateMinutes: null,
    actualMinutes: null,
    updatedAt: partial.createdAt,
    completedAt: null,
    ...partial,
  }
}

const tasks = [
  task({ id: '1', title: 'Água', demand: 'low', status: 'pending', createdAt: '2026-01-01T00:00:00.000Z' }),
  task({ id: '2', title: 'Relatório', demand: 'high', status: 'pending', createdAt: '2026-01-03T00:00:00.000Z' }),
  task({ id: '3', title: 'E-mail', demand: 'medium', status: 'pending', createdAt: '2026-01-02T00:00:00.000Z' }),
  task({ id: '4', title: 'Feita', demand: 'low', status: 'done', createdAt: '2026-01-04T00:00:00.000Z' }),
]

describe('suggestForEnergy', () => {
  it('pede um check-in quando não há energia', () => {
    const result = suggestForEnergy(tasks, null)
    expect(result.code).toBe('need-checkin')
    expect(result.tasks).toEqual([])
    expect(result.restRecommended).toBe(false)
  })

  it('em dia de pouca energia só sugere demanda baixa e recomenda descanso', () => {
    const result = suggestForEnergy(tasks, 1)
    expect(result.restRecommended).toBe(true)
    expect(result.code).toBe('rest')
    expect(result.tasks.map((item) => item.id)).toEqual(['1'])
  })

  it('com energia média deixa de fora a demanda alta', () => {
    const result = suggestForEnergy(tasks, 3)
    expect(result.tasks.map((item) => item.title)).toEqual(['E-mail', 'Água'])
  })

  it('com energia alta oferece qualquer tarefa pendente, a mais recente primeiro', () => {
    const result = suggestForEnergy(tasks, 5)
    expect(result.code).toBe('choose-one')
    expect(result.tasks.map((item) => item.id)).toEqual(['2', '3', '1'])
  })

  it('ignora tarefas concluídas', () => {
    const result = suggestForEnergy(tasks, 4)
    expect(result.tasks.some((item) => item.status === 'done')).toBe(false)
  })
})
