import { ReflectionPage } from './reflection/ReflectionPage'
import { CalibrationPage } from './calibration/CalibrationPage'
import { MessagePage } from './message/MessagePage'
import { ContextsPage } from './contexts/ContextsPage'
import { RitualPage } from './ritual/RitualPage'
import { ResolutionsPage } from './resolutions/ResolutionsPage'
import { PlansPage } from './plans/PlansPage'
import { ActivitiesPage } from './activities/ActivitiesPage'
import { NowPage } from './now/NowPage'
import {
  Battery,
  Moon,
  ChartNoAxesColumn,
  MessageCircle,
  MapPin,
  Footprints,
  Layers,
  Signpost,
  Repeat2,
  CircleDot,
  ListTodo,
  Settings,
  StickyNote,
  SunMedium,
  Timer,
} from 'lucide-react'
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
    group: 'shortcuts',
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
    group: 'shortcuts',
    path: '/ajustes',
    titleKey: 'nav.settings',
    navKey: 'nav.settings',
    descriptionKey: 'module.settings.desc',
    icon: Settings,
    nav: false,
    order: 6,
    Component: SettingsPage,
  },
  {
    id: 'now',
    path: '/agora',
    titleKey: 'now.title',
    navKey: 'now.title',
    descriptionKey: 'now.desc',
    icon: CircleDot,
    nav: false,
    order: 7,
    group: 'main',
    Component: NowPage,
  },
  {
    id: 'activities',
    path: '/atividades',
    titleKey: 'activity.title',
    navKey: 'activity.title',
    descriptionKey: 'activity.desc',
    icon: Repeat2,
    nav: false,
    order: 8,
    group: 'plan',
    Component: ActivitiesPage,
  },
  {
    id: 'plans',
    path: '/planos',
    titleKey: 'plan.title',
    navKey: 'plan.title',
    descriptionKey: 'plan.desc',
    icon: Signpost,
    nav: false,
    order: 9,
    group: 'plan',
    Component: PlansPage,
  },
  {
    id: 'resolutions',
    path: '/resolucoes',
    titleKey: 'review.title',
    navKey: 'review.title',
    descriptionKey: 'review.desc',
    icon: Layers,
    nav: false,
    order: 10,
    group: 'plan',
    Component: ResolutionsPage,
  },
  {
    id: 'ritual',
    path: '/troca',
    titleKey: 'ritual.title',
    navKey: 'ritual.title',
    descriptionKey: 'ritual.desc',
    icon: Footprints,
    nav: false,
    order: 11,
    group: 'switch',
    Component: RitualPage,
  },
  {
    id: 'contexts',
    path: '/contextos',
    titleKey: 'context.title',
    navKey: 'context.title',
    descriptionKey: 'context.desc',
    icon: MapPin,
    nav: false,
    order: 12,
    group: 'switch',
    Component: ContextsPage,
  },
  {
    id: 'message',
    path: '/rascunho',
    titleKey: 'message.title',
    navKey: 'message.title',
    descriptionKey: 'message.desc',
    icon: MessageCircle,
    nav: false,
    order: 13,
    group: 'switch',
    Component: MessagePage,
  },
  {
    id: 'calibration',
    path: '/previsoes',
    titleKey: 'cal.title',
    navKey: 'cal.title',
    descriptionKey: 'cal.desc',
    icon: ChartNoAxesColumn,
    nav: false,
    order: 14,
    group: 'reflect',
    Component: CalibrationPage,
  },
  {
    id: 'reflection',
    path: '/fim-do-dia',
    titleKey: 'reflection.title',
    navKey: 'reflection.title',
    descriptionKey: 'reflection.desc',
    icon: Moon,
    nav: false,
    order: 15,
    group: 'reflect',
    Component: ReflectionPage,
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
  if (task?.[1]) {
    try {
      return { kind: 'task', id: decodeURIComponent(task[1]) }
    } catch {
      return { kind: 'notfound' }
    }
  }
  const module = modules.find((item) => item.path === path)
  if (module) return { kind: 'module', module }
  return { kind: 'notfound' }
}
