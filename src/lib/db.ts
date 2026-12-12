import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { names, type Collection, type Entries, type Records } from './schema'

type ApoioSchema = DBSchema & { [K in Collection]: { key: string; value: Entries[K] } }
let dbPromise: Promise<IDBPDatabase<ApoioSchema>> | null = null

export function getDb(onBlocked?: () => void) {
  if (!dbPromise) {
    dbPromise = openDB<ApoioSchema>('apoio-executivo', 2, {
      blocked: onBlocked,
      upgrade(db) {
        // v1 records already match: absent parentId means top-level step.
        for (const name of names) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' })
        }
      },
      blocking(_, __, event) {
        ;(event.target as IDBDatabase).close()
        dbPromise = null
      },
    })
  }
  return dbPromise
}

export async function readAll(onBlocked?: () => void): Promise<Records> {
  const db = await getDb(onBlocked)
  const tx = db.transaction(names)
  const pairs = await Promise.all(names.map(async (name) => [name, await tx.objectStore(name).getAll()]))
  return Object.fromEntries(pairs) as Records
}

export async function saveEntries<K extends Collection>(name: K, ...items: Entries[K][]) {
  const db = await getDb()
  const tx = db.transaction(name, 'readwrite')
  await Promise.all([...items.map((item) => tx.store.put(item)), tx.done])
}

export async function removeEntry(name: Collection, id: string) {
  const db = await getDb()
  await db.delete(name, id)
}

export async function editTask(id: string, recipe: (task: Entries['tasks']) => Entries['tasks']) {
  const db = await getDb()
  const tx = db.transaction('tasks', 'readwrite')
  const current = await tx.store.get(id)
  if (!current) return
  const next = recipe(current)
  await tx.store.put(next)
  await tx.done
  return next
}

export async function replaceRecords(data: Records) {
  const db = await getDb()
  const tx = db.transaction(names, 'readwrite')
  const requests = names.flatMap((name) => {
    const store = tx.objectStore(name)
    return [store.clear(), ...data[name].map((item) => store.put(item))]
  })
  await Promise.all([...requests, tx.done])
}

// A saved question and its outcome should always survive together.
export async function settleResearch(timer: Entries['timers'], note?: Entries['notes']) {
  const db = await getDb()
  const tx = db.transaction(['timers', 'notes'], 'readwrite')
  await Promise.all([tx.objectStore('timers').put(timer), note && tx.objectStore('notes').put(note), tx.done])
}
