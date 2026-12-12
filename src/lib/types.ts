import type { Entries } from './schema'

export type Task = Entries['tasks']
export type Demand = Task['demand']
export type TaskStatus = Task['status']
export type Step = Task['steps'][number]
export type EnergyLog = Entries['energy']
export type EnergyLevel = EnergyLog['level']
export type FocusBlock = Entries['timers']
export type TimerStatus = FocusBlock['status']
export type ScratchNote = Entries['notes']
export type Resolution = Entries['resolutions']
export type Activity = Entries['activities']
export type AiProvider = 'groq' | 'gemini'
export type ThemeChoice = 'light' | 'dark' | 'system'
export type Locale = 'pt-BR'
export type Preferences = {
  theme: ThemeChoice
  aiProvider: AiProvider
  geminiApiKey: string
  groqApiKey: string
  locale: Locale
}
