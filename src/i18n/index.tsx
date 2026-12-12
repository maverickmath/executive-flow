import { createContext, useContext, type ReactNode } from 'react'
import { useStore } from '../lib/store'
import { ptBR, type MessageKey } from './pt-BR'

export type { MessageKey }

/**
 * Para adicionar um idioma: crie um objeto com todas as chaves de `MessageKey`,
 * inclua o código em `Locale` (`src/lib/types.ts`) e registre aqui.
 */
const dictionaries: Record<string, { [K in MessageKey]: string }> = {
  'pt-BR': ptBR,
}

type I18nValue = {
  locale: string
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nValue | null>(null)

export function translate(messages: { [K in MessageKey]: string }, key: MessageKey, vars?: Record<string, string | number>) {
  const template = messages[key]
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (token, name: string) => {
    const value = vars[name]
    return value == null ? token : String(value)
  })
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { preferences } = useStore()
  const messages = dictionaries[preferences.locale] ?? ptBR
  const value: I18nValue = {
    locale: preferences.locale,
    t: (key, vars) => translate(messages, key, vars),
  }
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used within I18nProvider')
  return value
}
