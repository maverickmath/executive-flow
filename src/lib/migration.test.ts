import { it, expect } from 'vitest'
import { openDB } from 'idb'
import { getDb, readAll, replaceRecords } from './db'
import { buildBackup, parseBackup } from './backup'
import { defaultPreferences } from './preferences'
import { names, type Records } from './schema'

const day = '2026-05-10'
const stamp = day + 'T14:00:00.000Z'
const original: Pick<Records, 'tasks' | 'notes' | 'energy' | 'timers'> = {
  tasks: [
    {
      id: 't',
      title: 'Revisar',
      steps: [{ id: 'a', title: 'Abrir', order: 0, done: true }],
      status: 'pending',
      demand: 'medium',
      estimateMinutes: 10,
      actualMinutes: null,
      createdAt: stamp,
      updatedAt: stamp,
      completedAt: null,
    },
  ],
  energy: [{ id: 'e', level: 2, loggedAt: stamp }],
  notes: [{ id: 'n', text: 'Olá', createdAt: stamp, archivedAt: null }],
  timers: [
    {
      id: 'b',
      label: 'Ler',
      durationSeconds: 600,
      elapsedSeconds: 20,
      status: 'paused',
      startedAt: null,
      updatedAt: stamp,
      createdAt: stamp,
    },
  ],
}
const records: Records = {
  ...original,
  tasks: [
    {
      ...original.tasks[0],
      reason: 'Relembrar',
      steps: [...original.tasks[0].steps, { id: 'b', title: 'Ler', order: 1, done: false, parentId: 'a' }],
    },
  ],
  timers: [{ ...original.timers[0], research: { value: 'Tempo' } }],
  notes: [{ ...original.notes[0], requester: 'Bia', agreement: 'Amanhã' }],
  resolutions: [{ id: 'r', rule: 'Pausa', reason: 'Respirar', due: day, stage: 2, planId: 'p' }],
  activities: [
    {
      id: 'a',
      title: 'Leitura',
      next: 'Pág. 2',
      history: [{ day, step: 'Pág. 1' }],
      start: day,
      days: 2,
      important: true,
    },
  ],
  plans: [{ id: 'p', when: 'almoçar', then: 'pausar', reason: 'Respirar' }],
  contexts: [{ id: 'c', action: 'Descanso', place: 'Casa', pinned: true }],
  reflections: [{ id: day, stayed: 'Ler', wait: 'Escrever', extra: '' }],
  drafts: [{ id: 'message', text: 'Oi' }],
  rituals: [{ id: 'switch', steps: ['Parar', 'Respirar'] }],
}

it('abre IndexedDB v1 sem perder as quatro coleções e restaura os dois formatos', async () => {
  const legacy = await openDB('apoio-executivo', 1, {
    upgrade(db) {
      for (const name of Object.keys(original)) db.createObjectStore(name, { keyPath: 'id' })
    },
  })
  for (const [name, rows] of Object.entries(original)) await legacy.put(name, rows[0])
  legacy.close()
  expect((await getDb()).version).toBe(2)
  const migrated = await readAll()
  expect(migrated).toMatchObject(original)
  expect(migrated.resolutions).toEqual([])
  expect(Object.keys(migrated).sort()).toEqual([...names].sort())
  const prefs = { ...defaultPreferences, groqApiKey: 'secret-g', geminiApiKey: 'secret-m' }
  const exported = buildBackup({ ...records, ...prefs })
  const json = JSON.stringify(exported)
  expect(json).not.toMatch(/apiKey|secret-/i)
  const result = parseBackup(json)
  expect(result).toEqual({ ok: true, data: exported })
  if (!result.ok) throw Error(result.error)
  await replaceRecords(result.data)
  expect(await readAll()).toEqual(records)
  const old = parseBackup(
    JSON.stringify({
      version: 1,
      app: 'apoio-executivo',
      preferences: prefs,
      exportedAt: stamp,
      ...original,
    }),
  )
  expect(old.ok).toBe(true)
  if (!old.ok) throw Error(old.error)
  expect(JSON.stringify(old)).not.toContain('secret-')
  await replaceRecords(old.data)
  expect(await readAll()).toEqual(migrated)
})
it('recusa coleções ausentes em v2, ids repetidos, árvores partidas e datas inválidas', () => {
  const file = buildBackup({ ...records, ...defaultPreferences })
  for (const bad of [
    { drafts: undefined },
    { plans: [...records.plans, ...records.plans] },
    { tasks: [{ ...records.tasks[0], steps: records.tasks[0].steps.slice(1) }] },
    { reflections: [{ ...records.reflections[0], id: '2026-02-30' }] },
    { activities: [{ ...records.activities[0], days: 0 }] },
  ]) {
    expect(parseBackup({ ...file, ...bad }).ok).toBe(false)
  }
})
