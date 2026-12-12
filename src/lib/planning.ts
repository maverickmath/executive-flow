import type { Activity, Demand, Resolution, Step, Task } from './types'

export function localDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

// A calendar day is independent of the length of a local DST transition.
export function plusDays(day: string, days: number) {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
export function displayDay(day: string) {
  return new Date(day).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const intervals = [1, 3, 7, 14, 30]
export function review(card: Resolution, remembered: boolean, day: string): Resolution {
  const index = remembered ? Math.min(card.stage, intervals.length - 1) : 0
  return { ...card, stage: remembered ? index + 1 : 0, due: plusDays(day, intervals[index]) }
}

export function activityDue(a: Activity) {
  return a.history.length ? plusDays(a.history[0].day, a.days) : a.start
}
export function highlight(a: Activity, day: string) {
  return a.important && activityDue(a) < day
}
export function suggestActivity(activities: Activity[], day: string) {
  return activities
    .filter((a) => activityDue(a) <= day)
    .sort(
      (a, b) =>
        Number(highlight(b, day)) - Number(highlight(a, day)) || activityDue(a).localeCompare(activityDue(b)),
    )[0]
}
export function calibrate(tasks: Task[]) {
  const groups: Demand[] = ['low', 'medium', 'high']
  return groups.flatMap((demand) => {
    const pairs = tasks.filter((task) => task.demand === demand && task.estimateMinutes && task.actualMinutes)
    if (!pairs.length) return []
    const estimate = pairs.reduce((sum, t) => sum + Number(t.estimateMinutes), 0) / pairs.length
    const actual = pairs.reduce((sum, t) => sum + Number(t.actualMinutes), 0) / pairs.length
    return [{ demand, count: pairs.length, estimate, actual, difference: actual - estimate }]
  })
}
export function childrenOf(steps: Step[], parentId?: string) {
  return steps.filter((s) => s.parentId === parentId).sort((a, b) => a.order - b.order)
}
