import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { EnergyLog, FocusBlock, ScratchNote, Task } from './types'

interface ApoioSchema extends DBSchema {
  tasks: { key: string; value: Task }
  energy: { key: string; value: EnergyLog }
  timers: { key: string; value: FocusBlock }
  notes: { key: string; value: ScratchNote }
}

const DB_NAME = 'apoio-executivo'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<ApoioSchema>> | null = null

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<ApoioSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('tasks')) db.createObjectStore('tasks', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('energy')) db.createObjectStore('energy', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('timers')) db.createObjectStore('timers', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', { keyPath: 'id' })
      },
    })
  }
  return dbPromise
}

export async function readAll() {
  const db = await getDb()
  const [tasks, energy, timers, notes] = await Promise.all([
    db.getAll('tasks'),
    db.getAll('energy'),
    db.getAll('timers'),
    db.getAll('notes'),
  ])
  return { tasks, energy, timers, notes }
}

export async function putTask(task: Task) {
  const db = await getDb()
  await db.put('tasks', task)
}

export async function deleteTask(id: string) {
  const db = await getDb()
  await db.delete('tasks', id)
}

export async function putEnergy(log: EnergyLog) {
  const db = await getDb()
  await db.put('energy', log)
}

export async function putTimer(block: FocusBlock) {
  const db = await getDb()
  await db.put('timers', block)
}

export async function putNote(note: ScratchNote) {
  const db = await getDb()
  await db.put('notes', note)
}

export async function replaceRecords(data: {
  tasks: Task[]
  energy: EnergyLog[]
  timers: FocusBlock[]
  notes: ScratchNote[]
}) {
  const db = await getDb()
  const tx = db.transaction(['tasks', 'energy', 'timers', 'notes'], 'readwrite')
  tx.objectStore('tasks').clear()
  tx.objectStore('energy').clear()
  tx.objectStore('timers').clear()
  tx.objectStore('notes').clear()
  for (const item of data.tasks) tx.objectStore('tasks').put(item)
  for (const item of data.energy) tx.objectStore('energy').put(item)
  for (const item of data.timers) tx.objectStore('timers').put(item)
  for (const item of data.notes) tx.objectStore('notes').put(item)
  await tx.done
}
