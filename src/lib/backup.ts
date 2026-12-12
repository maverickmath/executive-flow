import * as v from 'valibot'
import { sanitizePreferences } from './preferences'
import { collections, names, recordsFrom, type Records } from './schema'
import type { Preferences } from './types'

export const BACKUP_VERSION = 2
type PublicPreferences = Pick<Preferences, 'theme' | 'aiProvider' | 'locale'>
export type BackupFile = Records & {
  version: typeof BACKUP_VERSION
  exportedAt: string
  app: 'apoio-executivo'
  preferences: PublicPreferences
}
export type BackupError = 'not-json' | 'wrong-shape' | 'unsupported-version'

export function buildBackup(input: Records & PublicPreferences & { exportedAt?: string }): BackupFile {
  return {
    version: BACKUP_VERSION,
    exportedAt: input.exportedAt ?? new Date().toISOString(),
    app: 'apoio-executivo',
    ...recordsFrom((name) => input[name]),
    preferences: { theme: input.theme, aiProvider: input.aiProvider, locale: input.locale },
  }
}

const header = v.looseObject({ version: v.number(), app: v.literal('apoio-executivo') })
const legacy = ['tasks', 'energy', 'notes', 'timers']
const invalid = { ok: false, error: 'wrong-shape' } as const

export function parseBackup(
  raw: unknown,
): { ok: true; data: BackupFile } | { ok: false; error: BackupError } {
  let value = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw)
    } catch {
      return { ok: false, error: 'not-json' }
    }
  }
  const result = v.safeParse(header, value)
  if (!result.success) return invalid
  const file = result.output
  if (file.version !== 1 && file.version !== BACKUP_VERSION)
    return { ok: false, error: 'unsupported-version' }
  const pairs = []
  for (const name of names) {
    const input = file.version === 1 && !legacy.includes(name) ? [] : file[name]
    const parsed = v.safeParse(v.array(collections[name]), input)
    if (!parsed.success) return invalid
    const items = parsed.output
    if (new Set(items.map((item) => item.id)).size !== items.length) return invalid
    pairs.push([name, items])
  }
  const records = Object.fromEntries(pairs) as Records
  if (records.contexts.filter((c) => c.pinned).length > 1) return invalid
  return {
    ok: true,
    data: buildBackup({
      ...records,
      ...sanitizePreferences(file.preferences),
      exportedAt: typeof file.exportedAt === 'string' ? file.exportedAt : undefined,
    }),
  }
}
