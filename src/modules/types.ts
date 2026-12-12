import type { LucideIcon } from 'lucide-react'
import type { ComponentType } from 'react'
import type { MessageKey } from '../i18n/pt-BR'

export type ToolModule = {
  id: string
  path: string
  titleKey: MessageKey
  navKey: MessageKey
  descriptionKey: MessageKey
  icon: LucideIcon
  nav: boolean
  group?: 'main' | 'shortcuts' | 'switch' | 'plan' | 'reflect'
  order: number
  Component: ComponentType
}
