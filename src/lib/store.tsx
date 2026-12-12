import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { deleteTask, putEnergy, putNote, putTask, putTimer, readAll, replaceRecords } from './db'
import { createId } from './id'
import { hasAiKey, loadPreferences, savePreferences } from './preferences'
import type { BackupFile } from './backup'
import { elapsedNow, isActive } from './timerMath'
import type { Demand, EnergyLevel, EnergyLog, FocusBlock, Preferences, ScratchNote, Step, Task } from './types'

type Records = {
  tasks: Task[]
  energy: EnergyLog[]
  timers: FocusBlock[]
  notes: ScratchNote[]
}

type StoreValue = Records & {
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
  addStep: (taskId: string, title: string) => Promise<void>
  addSteps: (taskId: string, titles: string[]) => Promise<void>
  toggleStep: (taskId: string, stepId: string) => Promise<void>
  logEnergy: (level: EnergyLevel) => Promise<void>
  createTimer: (label: string, minutes: number) => Promise<void>
  pauseTimer: (id: string) => Promise<void>
  resumeTimer: (id: string) => Promise<void>
  resetTimer: (id: string) => Promise<void>
  finishTimer: (id: string) => Promise<void>
  addNote: (text: string) => Promise<void>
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
  return (
    blocks
      .filter(isActive)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
  )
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
  const [records, setRecords] = useState<Records>({ tasks: [], energy: [], timers: [], notes: [] })
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark =
        preferences.theme === 'dark' || (preferences.theme === 'system' && media.matches)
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
    readAll()
      .then(async (loaded) => {
        const now = Date.now()
        const timers = settleRunning(loaded.timers, now)
        const changed = timers.filter((block, index) => block !== loaded.timers[index])
        await Promise.all(changed.map((block) => putTimer(block)))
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
    const updateTask = async (id: string, recipe: (task: Task) => Task) => {
      const current = records.tasks.find((task) => task.id === id)
      if (!current) return
      const next = recipe(current)
      await putTask(next)
      setRecords((prev) => ({ ...prev, tasks: prev.tasks.map((task) => (task.id === id ? next : task)) }))
    }

    const updateTimer = async (id: string, recipe: (block: FocusBlock) => FocusBlock) => {
      const current = records.timers.find((block) => block.id === id)
      if (!current) return
      const next = recipe(current)
      await putTimer(next)
      setRecords((prev) => ({
        ...prev,
        timers: prev.timers.map((block) => (block.id === id ? next : block)),
      }))
    }

    return {
      ...records,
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
        await putTask(task)
        setRecords((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }))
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
      removeTask: async (id) => {
        await deleteTask(id)
        setRecords((prev) => ({ ...prev, tasks: prev.tasks.filter((task) => task.id !== id) }))
      },
      addStep: (taskId, title) =>
        updateTask(taskId, (task) => {
          const step: Step = { id: createId(), title: title.trim(), done: false, order: task.steps.length }
          return { ...task, steps: [...task.steps, step], updatedAt: nowIso() }
        }),
      addSteps: (taskId, titles) =>
        updateTask(taskId, (task) => {
          const extra = titles.map((title, index) => ({
            id: createId(),
            title,
            done: false,
            order: task.steps.length + index,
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
        await putEnergy(log)
        setRecords((prev) => ({ ...prev, energy: [...prev.energy, log] }))
      },
      createTimer: async (label, minutes) => {
        const stamp = nowIso()
        const block: FocusBlock = {
          id: createId(),
          label: label.trim(),
          durationSeconds: Math.round(minutes * 60),
          elapsedSeconds: 0,
          status: 'running',
          startedAt: stamp,
          createdAt: stamp,
          updatedAt: stamp,
        }
        await putTimer(block)
        setRecords((prev) => ({ ...prev, timers: [block, ...prev.timers] }))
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
      addNote: async (text) => {
        const note: ScratchNote = { id: createId(), text: text.trim(), createdAt: nowIso(), archivedAt: null }
        await putNote(note)
        setRecords((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
      },
      archiveNote: async (id) => {
        const current = records.notes.find((note) => note.id === id)
        if (!current) return
        const next = { ...current, archivedAt: nowIso() }
        await putNote(next)
        setRecords((prev) => ({ ...prev, notes: prev.notes.map((note) => (note.id === id ? next : note)) }))
      },
      updatePreferences: (patch) => {
        setPreferences((current) => {
          const next = { ...current, ...patch }
          savePreferences(next)
          return next
        })
      },
      importBackup: async (backup) => {
        await replaceRecords(backup)
        setRecords({
          tasks: backup.tasks,
          energy: backup.energy,
          timers: backup.timers,
          notes: backup.notes,
        })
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
  }, [error, preferences, ready, records])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
