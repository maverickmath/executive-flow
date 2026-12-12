import type { EnergyLevel, Task } from './types'

export type SuggestionCode = 'need-checkin' | 'rest' | 'one-step' | 'focus-block' | 'choose-one'

export type Suggestion = {
  level: EnergyLevel | null
  restRecommended: boolean
  code: SuggestionCode
  tasks: Task[]
}

const MAX = 3

function pendingNewest(tasks: Task[]) {
  return tasks
    .filter((task) => task.status === 'pending')
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function suggestForEnergy(tasks: Task[], level: number | null): Suggestion {
  const pending = pendingNewest(tasks)
  if (level == null || level < 1 || level > 5) {
    return { level: null, restRecommended: false, code: 'need-checkin', tasks: [] }
  }
  const energy = level as EnergyLevel
  if (energy <= 2) {
    return {
      level: energy,
      restRecommended: true,
      code: 'rest',
      tasks: pending.filter((task) => task.demand === 'low').slice(0, MAX),
    }
  }
  if (energy === 3) {
    return {
      level: energy,
      restRecommended: false,
      code: 'one-step',
      tasks: pending.filter((task) => task.demand !== 'high').slice(0, MAX),
    }
  }
  if (energy === 4) {
    return { level: energy, restRecommended: false, code: 'focus-block', tasks: pending.slice(0, MAX) }
  }
  return { level: energy, restRecommended: false, code: 'choose-one', tasks: pending.slice(0, MAX) }
}

export function suggestOne(tasks: Task[], level: EnergyLevel | null, minutes: number) {
  const fits = tasks.filter((task) => task.estimateMinutes !== null && task.estimateMinutes <= minutes)
  return suggestForEnergy(fits, level).tasks[0]
}
