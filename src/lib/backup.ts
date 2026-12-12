import type { Demand, EnergyLevel, EnergyLog, FocusBlock, ScratchNote, Step, Task, TaskStatus, TimerStatus } from './types'
import { sanitizePreferences } from './preferences'

export const BACKUP_VERSION = 1

export type BackupFile = {
  version: 1
  exportedAt: string
  app: 'apoio-executivo'
  tasks: Task[]
  energy: EnergyLog[]
  timers: FocusBlock[]
  notes: ScratchNote[]
  preferences: {
    theme: 'light' | 'dark' | 'system'
    aiProvider: 'groq' | 'gemini'
    locale: 'pt-BR'
  }
}

export type BackupError = 'not-json' | 'wrong-shape' | 'unsupported-version'

export function buildBackup(input: {
  tasks: Task[]
  energy: EnergyLog[]
  timers: FocusBlock[]
  notes: ScratchNote[]
  theme: BackupFile['preferences']['theme']
  aiProvider: BackupFile['preferences']['aiProvider']
  locale: BackupFile['preferences']['locale']
  exportedAt?: string
}): BackupFile {
  return {
    version: BACKUP_VERSION,
    exportedAt: input.exportedAt ?? new Date().toISOString(),
    app: 'apoio-executivo',
    tasks: input.tasks,
    energy: input.energy,
    timers: input.timers,
    notes: input.notes,
    preferences: {
      theme: input.theme,
      aiProvider: input.aiProvider,
      locale: input.locale,
    },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDemand(value: unknown): value is Demand {
  return value === 'low' || value === 'medium' || value === 'high'
}

function isStatus(value: unknown): value is TaskStatus {
  return value === 'pending' || value === 'done'
}

function isTimerStatus(value: unknown): value is TimerStatus {
  return value === 'idle' || value === 'running' || value === 'paused' || value === 'done'
}

function isLevel(value: unknown): value is EnergyLevel {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5
}

function asString(value: unknown) {
  return typeof value === 'string' ? value : null
}

function asNullableString(value: unknown) {
  if (value == null) return null
  return typeof value === 'string' ? value : null
}

function asMinutes(value: unknown) {
  if (value == null) return null
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null
  return Math.round(value)
}

function asStep(value: unknown, index: number): Step | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const title = asString(value.title)
  if (!id || !title) return null
  const order = typeof value.order === 'number' && Number.isFinite(value.order) ? value.order : index
  return { id, title, done: value.done === true, order }
}

function asTask(value: unknown): Task | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const title = asString(value.title)
  const createdAt = asString(value.createdAt)
  if (!id || !title || !createdAt || !isDemand(value.demand) || !isStatus(value.status)) return null
  const updatedAt = asString(value.updatedAt) ?? createdAt
  if (!Array.isArray(value.steps)) return null
  const steps: Step[] = []
  for (const [index, step] of value.steps.entries()) {
    const parsed = asStep(step, index)
    if (!parsed) return null
    steps.push(parsed)
  }
  return {
    id,
    title,
    demand: value.demand,
    status: value.status,
    steps,
    estimateMinutes: asMinutes(value.estimateMinutes),
    actualMinutes: asMinutes(value.actualMinutes),
    createdAt,
    updatedAt,
    completedAt: asNullableString(value.completedAt),
  }
}

function asEnergy(value: unknown): EnergyLog | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const loggedAt = asString(value.loggedAt)
  if (!id || !loggedAt || !isLevel(value.level)) return null
  return { id, level: value.level, loggedAt }
}

function asTimer(value: unknown): FocusBlock | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const label = asString(value.label)
  const createdAt = asString(value.createdAt)
  if (!id || !label || !createdAt || !isTimerStatus(value.status)) return null
  const updatedAt = asString(value.updatedAt) ?? createdAt
  if (typeof value.durationSeconds !== 'number' || value.durationSeconds <= 0) return null
  if (typeof value.elapsedSeconds !== 'number' || value.elapsedSeconds < 0) return null
  return {
    id,
    label,
    durationSeconds: Math.round(value.durationSeconds),
    elapsedSeconds: Math.round(value.elapsedSeconds),
    status: value.status,
    startedAt: asNullableString(value.startedAt),
    createdAt,
    updatedAt,
  }
}

function asNote(value: unknown): ScratchNote | null {
  if (!isRecord(value)) return null
  const id = asString(value.id)
  const text = asString(value.text)
  const createdAt = asString(value.createdAt)
  if (!id || text == null || !createdAt) return null
  return { id, text, createdAt, archivedAt: asNullableString(value.archivedAt) }
}

function mapAll<T>(values: unknown, parse: (value: unknown) => T | null): T[] | null {
  if (!Array.isArray(values)) return null
  const parsed: T[] = []
  for (const value of values) {
    const item = parse(value)
    if (!item) return null
    parsed.push(item)
  }
  return parsed
}

function uniqueIds(ids: string[]) {
  return new Set(ids).size === ids.length
}

export function parseBackup(raw: unknown): { ok: true; data: BackupFile } | { ok: false; error: BackupError } {
  let value = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw)
    } catch {
      return { ok: false, error: 'not-json' }
    }
  }
  if (!isRecord(value)) return { ok: false, error: 'wrong-shape' }
  if (value.version !== BACKUP_VERSION) return { ok: false, error: 'unsupported-version' }
  if (value.app !== 'apoio-executivo') return { ok: false, error: 'wrong-shape' }
  const tasks = mapAll(value.tasks, asTask)
  const energy = mapAll(value.energy, asEnergy)
  const timers = mapAll(value.timers, asTimer)
  const notes = mapAll(value.notes, asNote)
  if (!tasks || !energy || !timers || !notes) return { ok: false, error: 'wrong-shape' }
  const ids = [
    ...tasks.map((item) => `t:${item.id}`),
    ...energy.map((item) => `e:${item.id}`),
    ...timers.map((item) => `f:${item.id}`),
    ...notes.map((item) => `n:${item.id}`),
  ]
  if (!uniqueIds(ids)) return { ok: false, error: 'wrong-shape' }
  const preferences = sanitizePreferences(value.preferences)
  const exportedAt = asString(value.exportedAt) ?? new Date().toISOString()
  return {
    ok: true,
    data: {
      version: 1,
      exportedAt,
      app: 'apoio-executivo',
      tasks,
      energy,
      timers,
      notes,
      preferences: {
        theme: preferences.theme,
        aiProvider: preferences.aiProvider,
        locale: preferences.locale,
      },
    },
  }
}
