export type Demand = 'low' | 'medium' | 'high'
export type TaskStatus = 'pending' | 'done'
export type TimerStatus = 'idle' | 'running' | 'paused' | 'done'
export type AiProvider = 'groq' | 'gemini'
export type ThemeChoice = 'light' | 'dark' | 'system'
export type Locale = 'pt-BR'
export type EnergyLevel = 1 | 2 | 3 | 4 | 5

export type Step = {
  id: string
  title: string
  done: boolean
  order: number
}

export type Task = {
  id: string
  title: string
  demand: Demand
  status: TaskStatus
  steps: Step[]
  estimateMinutes: number | null
  actualMinutes: number | null
  createdAt: string
  updatedAt: string
  completedAt: string | null
}

export type EnergyLog = {
  id: string
  level: EnergyLevel
  loggedAt: string
}

export type FocusBlock = {
  id: string
  label: string
  durationSeconds: number
  elapsedSeconds: number
  status: TimerStatus
  startedAt: string | null
  createdAt: string
  updatedAt: string
}

export type ScratchNote = {
  id: string
  text: string
  createdAt: string
  archivedAt: string | null
}

export type Preferences = {
  theme: ThemeChoice
  aiProvider: AiProvider
  geminiApiKey: string
  groqApiKey: string
  locale: Locale
}
