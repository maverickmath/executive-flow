import { Battery, ListTodo, Settings, StickyNote, SunMedium, Timer } from 'lucide-react'
import { EnergyPage } from './energy/EnergyPage'
import { NotesPage } from './notes/NotesPage'
import { SettingsPage } from './settings/SettingsPage'
import { TasksPage } from './tasks/TasksPage'
import { TimerPage } from './timer/TimerPage'
import { TodayPage } from './today/TodayPage'
import type { ToolModule } from './types'

/**
 * Cada ferramenta é um módulo desta lista.
 * Para acrescentar uma: crie a pasta, exporte a página e inclua um item aqui.
 */
export const modules: ToolModule[] = [
  {
    id: 'today',
    path: '/hoje',
    titleKey: 'nav.today',
    navKey: 'nav.today',
    descriptionKey: 'module.today.desc',
    icon: SunMedium,
    nav: true,
    order: 1,
    Component: TodayPage,
  },
  {
    id: 'tasks',
    path: '/tarefas',
    titleKey: 'nav.tasks',
    navKey: 'nav.tasks',
    descriptionKey: 'module.tasks.desc',
    icon: ListTodo,
    nav: true,
    order: 2,
    Component: TasksPage,
  },
  {
    id: 'focus',
    path: '/foco',
    titleKey: 'nav.focus',
    navKey: 'nav.focus',
    descriptionKey: 'module.focus.desc',
    icon: Timer,
    nav: true,
    order: 3,
    Component: TimerPage,
  },
  {
    id: 'energy',
    path: '/energia',
    titleKey: 'nav.energy',
    navKey: 'nav.energy',
    descriptionKey: 'module.energy.desc',
    icon: Battery,
    nav: true,
    order: 4,
    Component: EnergyPage,
  },
  {
    id: 'notes',
    path: '/anotar',
    titleKey: 'notes.title',
    navKey: 'nav.notes',
    descriptionKey: 'module.notes.desc',
    icon: StickyNote,
    nav: false,
    order: 5,
    Component: NotesPage,
  },
  {
    id: 'settings',
    path: '/ajustes',
    titleKey: 'nav.settings',
    navKey: 'nav.settings',
    descriptionKey: 'module.settings.desc',
    icon: Settings,
    nav: false,
    order: 6,
    Component: SettingsPage,
  },
]

export type Resolved =
  | { kind: 'home' }
  | { kind: 'module'; module: ToolModule }
  | { kind: 'task'; id: string }
  | { kind: 'notfound' }

export function resolvePath(path: string): Resolved {
  if (path === '/') return { kind: 'home' }
  const task = path.match(/^\/tarefas\/([^/]+)$/)
  if (task?.[1]) return { kind: 'task', id: decodeURIComponent(task[1]) }
  const module = modules.find((item) => item.path === path)
  if (module) return { kind: 'module', module }
  return { kind: 'notfound' }
}
