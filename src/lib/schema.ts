import * as v from 'valibot'

const text = v.string()
const required = v.pipe(
  text,
  v.check((s) => !!s.trim()),
)
const positive = v.pipe(v.number(), v.safeInteger(), v.minValue(1))
// v1 rounded positive estimates below half a minute to zero.
const minutes = v.nullable(
  v.union([
    positive,
    v.pipe(
      v.literal(0),
      v.transform(() => null),
    ),
  ]),
)
const count = v.pipe(v.number(), v.safeInteger(), v.minValue(0))
const stamp = v.pipe(
  text,
  v.check((s) => Number.isFinite(Date.parse(s))),
)
const day = v.pipe(
  text,
  v.isoDate(),
  v.check((s) => {
    const date = new Date(s)
    return Number.isFinite(date.getTime()) && date.toISOString().startsWith(s)
  }),
)
const base = { id: required }
const optional = v.optional(text)
const step = v.object({
  ...base,
  title: required,
  done: v.boolean(),
  order: v.number(),
  parentId: v.optional(required),
})

// Every path must lead to a root, including in files with out-of-order nodes.
export function validTree(steps: v.InferOutput<typeof step>[]) {
  const parents = new Map(steps.map((s) => [s.id, s.parentId]))
  if (parents.size !== steps.length) return false
  const checked = new Set<string>()
  for (const step of steps) {
    let id: string | undefined = step.id
    const path = new Set<string>()
    while (id && !checked.has(id)) {
      if (path.has(id) || !parents.has(id)) return false
      path.add(id)
      id = parents.get(id)
    }
    path.forEach((key) => checked.add(key))
  }
  return true
}

export const collections = {
  tasks: v.object({
    ...base,
    title: required,
    demand: v.picklist(['low', 'medium', 'high']),
    status: v.picklist(['pending', 'done']),
    steps: v.pipe(v.array(step), v.check(validTree)),
    estimateMinutes: minutes,
    actualMinutes: minutes,
    createdAt: stamp,
    updatedAt: stamp,
    completedAt: v.nullable(stamp),
    reason: optional,
  }),
  energy: v.object({ ...base, level: v.picklist([1, 2, 3, 4, 5]), loggedAt: stamp }),
  notes: v.object({
    ...base,
    text,
    createdAt: stamp,
    archivedAt: v.nullable(stamp),
    requester: optional,
    agreement: optional,
  }),
  timers: v.object({
    ...base,
    label: required,
    durationSeconds: positive,
    elapsedSeconds: count,
    status: v.picklist(['idle', 'running', 'paused', 'done']),
    startedAt: v.nullable(stamp),
    createdAt: stamp,
    updatedAt: stamp,
    research: v.optional(v.object({ value: text, outcome: v.optional(v.picklist(['chosen', 'later'])) })),
  }),
  resolutions: v.object({
    ...base,
    rule: required,
    reason: required,
    due: day,
    stage: count,
    planId: optional,
  }),
  activities: v.object({
    ...base,
    title: required,
    next: required,
    days: v.pipe(positive, v.maxValue(3650)),
    important: v.boolean(),
    start: day,
    history: v.array(v.object({ day, step: required })),
  }),
  plans: v.object({ ...base, when: required, then: required, reason: required }),
  rituals: v.object({
    id: v.literal('switch'),
    steps: v.pipe(v.array(required), v.minLength(2), v.maxLength(3)),
  }),
  reflections: v.object({ id: day, stayed: required, wait: required, extra: text }),
  contexts: v.object({ ...base, place: required, action: required, pinned: v.boolean() }),
  drafts: v.object({ id: v.literal('message'), text: required }),
}

export type Collection = keyof typeof collections
export type Entries = { [K in Collection]: v.InferOutput<(typeof collections)[K]> }
export type Records = { [K in Collection]: Entries[K][] }
export const names = Object.keys(collections) as Collection[]

// Map over the same exhaustive key list for the database and JSON.
export function recordsFrom(read: <K extends Collection>(name: K) => Records[K]): Records {
  return Object.fromEntries(names.map((name) => [name, read(name)])) as Records
}
