import type { AiProvider, Locale, Preferences, ThemeChoice } from './types'

export const PREF_KEY = 'apoio-preferences'

export const defaultPreferences: Preferences = {
  theme: 'system',
  aiProvider: 'groq',
  geminiApiKey: '',
  groqApiKey: '',
  locale: 'pt-BR',
}

function asTheme(value: unknown): ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
}

function asProvider(value: unknown): AiProvider {
  return value === 'gemini' || value === 'groq' ? value : 'groq'
}

function asLocale(value: unknown): Locale {
  return value === 'pt-BR' ? value : 'pt-BR'
}

export function sanitizePreferences(value: unknown): Preferences {
  const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  return {
    theme: asTheme(raw.theme),
    aiProvider: asProvider(raw.aiProvider),
    geminiApiKey: typeof raw.geminiApiKey === 'string' ? raw.geminiApiKey : '',
    groqApiKey: typeof raw.groqApiKey === 'string' ? raw.groqApiKey : '',
    locale: asLocale(raw.locale),
  }
}

export function loadPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(PREF_KEY)
    if (!raw) return { ...defaultPreferences }
    return sanitizePreferences(JSON.parse(raw))
  } catch {
    return { ...defaultPreferences }
  }
}

export function savePreferences(preferences: Preferences) {
  localStorage.setItem(PREF_KEY, JSON.stringify(preferences))
}

export function providerKey(preferences: Preferences) {
  return preferences.aiProvider === 'gemini' ? preferences.geminiApiKey : preferences.groqApiKey
}

export function hasAiKey(preferences: Preferences) {
  return providerKey(preferences).trim().length > 0
}
