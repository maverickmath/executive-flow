import { describe, it, expect } from 'vitest'
import { calibrate, review, childrenOf, activityDue, suggestActivity, highlight, plusDays } from './planning'
import { suggestOne } from './suggestions'
import { validTree } from './schema'
import { calendar } from './calendar'
import type { Activity, Task } from './types'

const day = '2028-02-28'
const task: Task = {
  id: 'a',
  createdAt: day,
  updatedAt: day,
  completedAt: null,
  demand: 'low',
  title: 'Ler',
  status: 'pending',
  steps: [],
  estimateMinutes: 5,
  actualMinutes: 10,
}

describe('resoluções', () => {
  it('avança em dias de calendário e limita o intervalo', () => {
    let card = { id: 'r', rule: 'Pausar', reason: 'Alongar', stage: 0, due: day }
    for (const days of [1, 3, 7, 14, 30, 30]) {
      const from = card.due
      card = review(card, true, from)
      expect(card.due).toBe(plusDays(from, days))
    }
    expect(review(card, false, '2028-12-31')).toMatchObject({
      stage: 0,
      due: '2029-01-01',
      reason: 'Alongar',
    })
  })
  it('conta a partir da revisão, inclusive no ano bissexto', () => {
    expect(
      review({ id: 'r', rule: 'Ler', reason: 'Descansar', stage: 0, due: '2027-01-01' }, true, day).due,
    ).toBe('2028-02-29')
  })
})

it('compara somente pares completos, por demanda, nas duas direções', () => {
  expect(
    calibrate([
      task,
      { ...task, actualMinutes: 6 },
      { ...task, estimateMinutes: null },
      { ...task, actualMinutes: null },
      { ...task, demand: 'high', actualMinutes: 2 },
    ]),
  ).toEqual([
    { demand: 'low', count: 2, estimate: 5, actual: 8, difference: 3 },
    { demand: 'high', count: 1, estimate: 5, actual: 2, difference: -3 },
  ])
  expect(calibrate([])).toEqual([])
})
it('filtra antes de limitar a sugestão por energia e ignora durações desconhecidas', () => {
  const later = { ...task, id: 'b', createdAt: '2029-01-01' }
  const big = { ...later, estimateMinutes: 60 }
  const list: Task[] = [
    task,
    big,
    big,
    big,
    { ...later, demand: 'high' },
    { ...later, estimateMinutes: null },
    { ...later, status: 'done' },
  ]
  expect(suggestOne(list, 2, 5)).toBe(task)
  expect(suggestOne(list, 5, 5)?.demand).toBe('high')
  expect(suggestOne(list, 5, 4)).toBeUndefined()
  expect(suggestOne(list, null, 60)).toBeUndefined()
})

it('sugere o passo no ritmo escolhido e destaca só o que foi marcado e passou da data', () => {
  const regular: Activity = {
    id: 'a',
    title: 'Estudar',
    next: 'Ler',
    days: 3,
    start: day,
    important: true,
    history: [{ day, step: 'Abrir' }],
  }
  const quiet = { ...regular, id: 'b', important: false, history: [] }
  expect(activityDue(regular)).toBe('2028-03-02')
  expect(suggestActivity([regular], '2028-03-01')).toBeUndefined()
  expect(highlight(regular, '2028-03-02')).toBe(false)
  expect(highlight(quiet, '2028-03-03')).toBe(false)
  expect(highlight(regular, '2028-03-03')).toBe(true)
  expect(suggestActivity([quiet, regular], '2028-03-03')).toBe(regular)
})
it('mantém os passos antigos na raiz e só mostra filhos diretos na ordem', () => {
  const root = { id: 'a', title: 'Ler', order: 0, done: false }
  const child = { ...root, id: 'b', parentId: 'a' }
  const grandchild = { ...root, id: 'c', parentId: 'b' }
  const steps = [grandchild, child, root]
  expect(validTree(steps)).toBe(true)
  expect(childrenOf(steps)).toEqual([root])
  expect(childrenOf(steps, 'a')).toEqual([child])
  expect(childrenOf(steps, 'b')).toEqual([grandchild])
  expect(validTree([child])).toBe(false)
  expect(validTree([child, { ...root, parentId: 'b' }])).toBe(false)
  expect(validTree([root, root])).toBe(false)
})

it('gera evento UTC com alarme, CRLF, escape de TEXT e dobra em até 75 octetos UTF-8', () => {
  const raw = calendar(
    'Ler; olhar, fazer\\rever',
    'Respirar\r\nEND:VEVENT\n' + '🌱á'.repeat(26),
    new Date('2026-04-03T23:30:00-03:00'),
  )
  expect(raw).toMatch(/^BEGIN:VCALENDAR\r\nVERSION:2.0/)
  expect(raw.endsWith('END:VCALENDAR\r\n')).toBe(true)
  expect(raw).toContain('DTSTART:20260404T023000Z')
  expect(raw).toContain('SUMMARY:Ler\\; olhar\\, fazer\\\\rever')
  expect(raw).toContain('BEGIN:VALARM')
  expect(raw.replace(/\r\n /g, '')).toContain('DESCRIPTION:Respirar\\nEND:VEVENT\\n' + '🌱á'.repeat(26))
  expect(raw.split('\r\nEND:VEVENT')).toHaveLength(2)
  expect(raw).not.toMatch(/[^\r]\n/)
  for (const line of raw.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
})
