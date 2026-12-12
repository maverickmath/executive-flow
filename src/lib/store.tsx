import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { settleResearch, editTask, saveEntries, removeEntry, readAll, replaceRecords } from './db'
import { recordsFrom, type Collection, type Entries, type Records } from './schema'
import { createId } from './id'
import { hasAiKey, loadPreferences, savePreferences } from './preferences'
import type { BackupFile } from './backup'
import { elapsedNow, isActive } from './timerMath'
import type { Demand, EnergyLevel, EnergyLog, FocusBlock, Preferences, Task } from './types'

type StoreValue = Records & {
  save: <K extends Collection>(name: K, ...items: Entries[K][]) => Promise<void>
  remove: (name: Collection, id: string) => Promise<void>
  blocked: boolean
  ready: boolean
  error: boolean
  preferences: Preferences
  currentEnergy: EnergyLog | null
  activeTimer: FocusBlock | null
  aiReady: boolean
  addTask: (input: { title: string; demand: Demand; estimateMinutes: number | null }) => Promise<void>
  setTaskStatus: (id: string, status: Task['status']) => Promise<void>
  setActualMinutes: (id: string, minutes: number) => Promise<void>
  removeTask: (id: string) => Promise<void>
  setReason: (taskId: string, reason: string) => Promise<void>
  addSteps: (taskId: string, titles: string[], parentId?: string) => Promise<void>
  toggleStep: (taskId: string, stepId: string) => Promise<void>
  logEnergy: (level: EnergyLevel) => Promise<void>
  createTimer: (label: string, minutes: number, research?: FocusBlock['research']) => Promise<void>
  pauseTimer: (id: string) => Promise<void>
  resumeTimer: (id: string) => Promise<void>
  resetTimer: (id: string) => Promise<void>
  finishTimer: (id: string) => Promise<void>
  resolveResearch: (timer: FocusBlock, text?: string) => Promise<void>
  addNote: (text: string, requester?: string, agreement?: string) => Promise<void>
  archiveNote: (id: string) => Promise<void>
  updatePreferences: (patch: Partial<Preferences>) => void
  importBackup: (backup: BackupFile) => Promise<void>
}

const StoreContext = createContext<StoreValue | null>(null)

function nowIso() {
  return new Date().toISOString()
}

function latestEnergy(logs: EnergyLog[]) {
  return logs.slice().sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))[0] ?? null
}

function activeBlock(blocks: FocusBlock[]) {
  return blocks.filter(isActive).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
}

function settleRunning(blocks: FocusBlock[], now: number) {
  return blocks.map((block) => {
    if (block.status !== 'running') return block
    if (elapsedNow(block, now) < block.durationSeconds) return block
    return {
      ...block,
      elapsedSeconds: block.durationSeconds,
      status: 'done' as const,
      startedAt: null,
      updatedAt: nowIso(),
    }
  })
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences())
  const [records, setRecords] = useState<Records>(() => recordsFrom(() => []))
  const [blocked, setBlocked] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = preferences.theme === 'dark' || (preferences.theme === 'system' && media.matches)
      root.classList.remove('light', 'dark')
      root.classList.add(dark ? 'dark' : 'light')
      const theme = document.querySelector('meta[name="theme-color"]')
      theme?.setAttribute('content', dark ? '#1a1e20' : '#f2efe9')
    }
    apply()
    if (preferences.theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [preferences.theme])

  useEffect(() => {
    let cancelled = false
    readAll(() => setBlocked(true))
      .then(async (loaded) => {
        const now = Date.now()
        const timers = settleRunning(loaded.timers, now)
        const changed = timers.filter((block, index) => block !== loaded.timers[index])
        await Promise.all(changed.map((block) => saveEntries('timers', block)))
        if (cancelled) return
        setRecords({ ...loaded, timers })
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<StoreValue>(() => {
    const save: StoreValue['save'] = async (name, ...items) => {
      await saveEntries(name, ...items)
      const ids = new Set(items.map((item) => item.id))
      setRecords((prev) => ({
        ...prev,
        [name]: [...items, ...prev[name].filter((item) => !ids.has(item.id))],
      }))
    }
    const remove: StoreValue['remove'] = async (name, id) => {
      await removeEntry(name, id)
      setRecords((prev) => ({ ...prev, [name]: prev[name].filter((item) => item.id !== id) }))
    }

    const updateTask = async (id: string, recipe: (task: Task) => Task) => {
      const next = await editTask(id, recipe)
      if (next)
        setRecords((prev) => ({ ...prev, tasks: prev.tasks.map((task) => (task.id === id ? next : task)) }))
    }

    const updateTimer = async (id: string, recipe: (block: FocusBlock) => FocusBlock) => {
      const current = records.timers.find((block) => block.id === id)
      if (!current) return
      const next = recipe(current)
      await save('timers', next)
    }

    return {
      ...records,
      save,
      remove,
      blocked,
      ready,
      error,
      preferences,
      currentEnergy: latestEnergy(records.energy),
      activeTimer: activeBlock(records.timers),
      aiReady: hasAiKey(preferences),
      addTask: async ({ title, demand, estimateMinutes }) => {
        const stamp = nowIso()
        const task: Task = {
          id: createId(),
          title: title.trim(),
          demand,
          status: 'pending',
          steps: [],
          estimateMinutes,
          actualMinutes: null,
          createdAt: stamp,
          updatedAt: stamp,
          completedAt: null,
        }
        await save('tasks', task)
      },
      setTaskStatus: (id, status) =>
        updateTask(id, (task) => ({
          ...task,
          status,
          completedAt: status === 'done' ? nowIso() : null,
          updatedAt: nowIso(),
        })),
      setActualMinutes: (id, minutes) =>
        updateTask(id, (task) => ({ ...task, actualMinutes: minutes, updatedAt: nowIso() })),
      removeTask: (id) => remove('tasks', id),
      setReason: (id, reason) => updateTask(id, (task) => ({ ...task, reason, updatedAt: nowIso() })),
      addSteps: (taskId, titles, parentId) =>
        updateTask(taskId, (task) => {
          if (parentId && !task.steps.some((step) => step.id === parentId)) return task
          const extra = titles.map((title, index) => ({
            id: createId(),
            title,
            done: false,
            order: task.steps.length + index,
            parentId,
          }))
          return { ...task, steps: [...task.steps, ...extra], updatedAt: nowIso() }
        }),
      toggleStep: (taskId, stepId) =>
        updateTask(taskId, (task) => ({
          ...task,
          updatedAt: nowIso(),
          steps: task.steps.map((step) => (step.id === stepId ? { ...step, done: !step.done } : step)),
        })),
      logEnergy: async (level) => {
        const log: EnergyLog = { id: createId(), level, loggedAt: nowIso() }
        await save('energy', log)
      },
      createTimer: async (label, minutes, research) => {
        const stamp = nowIso()
        const block: FocusBlock = {
          id: createId(),
          label: label.trim(),
          research,
          durationSeconds: Math.round(minutes * 60),
          elapsedSeconds: 0,
          status: 'running',
          startedAt: stamp,
          createdAt: stamp,
          updatedAt: stamp,
        }
        await save('timers', block)
      },
      pauseTimer: (id) =>
        updateTimer(id, (block) => {
          const elapsed = elapsedNow(block, Date.now())
          const finished = elapsed >= block.durationSeconds
          return {
            ...block,
            elapsedSeconds: elapsed,
            status: finished ? 'done' : 'paused',
            startedAt: null,
            updatedAt: nowIso(),
          }
        }),
      resumeTimer: (id) =>
        updateTimer(id, (block) => {
          if (block.elapsedSeconds >= block.durationSeconds) {
            return { ...block, status: 'done', startedAt: null, updatedAt: nowIso() }
          }
          return { ...block, status: 'running', startedAt: nowIso(), updatedAt: nowIso() }
        }),
      resetTimer: (id) =>
        updateTimer(id, (block) => ({
          ...block,
          elapsedSeconds: 0,
          status: 'paused',
          startedAt: null,
          updatedAt: nowIso(),
        })),
      finishTimer: (id) =>
        updateTimer(id, (block) => ({
          ...block,
          elapsedSeconds: elapsedNow(block, Date.now()),
          status: 'done',
          startedAt: null,
          updatedAt: nowIso(),
        })),
      resolveResearch: async (timer, text) => {
        if (!timer.research || timer.research.outcome) return
        const next: FocusBlock = {
          ...timer,
          research: { ...timer.research, outcome: text ? 'later' : 'chosen' },
        }
        const note = text ? { id: createId(), text, createdAt: nowIso(), archivedAt: null } : undefined
        await settleResearch(next, note)
        setRecords((prev) => ({
          ...prev,
          timers: prev.timers.map((b) => (b.id === timer.id ? next : b)),
          notes: note ? [note, ...prev.notes] : prev.notes,
        }))
      },
      addNote: async (text, requester, agreement) => {
        await save('notes', {
          id: createId(),
          text: text.trim(),
          requester,
          agreement,
          createdAt: nowIso(),
          archivedAt: null,
        })
      },
      archiveNote: async (id) => {
        const current = records.notes.find((note) => note.id === id)
        if (!current) return
        const next = { ...current, archivedAt: nowIso() }
        await save('notes', next)
      },
      updatePreferences: (patch) => {
        setPreferences((current) => {
          const next = { ...current, ...patch }
          savePreferences(next)
          return next
        })
      },
      importBackup: async (backup) => {
        const data = recordsFrom((name) => backup[name])
        data.timers = settleRunning(data.timers, Date.now())
        await replaceRecords(data)
        setRecords(data)
        setPreferences((current) => {
          const next = {
            ...current,
            theme: backup.preferences.theme,
            aiProvider: backup.preferences.aiProvider,
            locale: backup.preferences.locale,
          }
          savePreferences(next)
          return next
        })
      },
    }
  }, [blocked, error, preferences, ready, records])

  const { activeTimer, finishTimer } = value
  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return
    let timeout: number
    function check(block: FocusBlock) {
      window.clearTimeout(timeout)
      const seconds = block.durationSeconds - elapsedNow(block, Date.now())
      if (seconds <= 0) void finishTimer(block.id)
      else timeout = window.setTimeout(() => check(block), Math.min(seconds, 86400) * 1000)
    }
    const refresh = () => check(activeTimer)
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [activeTimer, finishTimer])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
