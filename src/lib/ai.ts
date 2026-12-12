import { ptBR } from '../i18n/pt-BR'
import type { AiProvider } from './types'

export class AiError extends Error {
  constructor(message = 'ai-failed') {
    super(message)
    this.name = 'AiError'
  }
}

export function breakdownPrompt(title: string) {
  return ptBR['task.prompt'] + title
}

export async function rewrite(provider: AiProvider, apiKey: string, draft: string) {
  if (!apiKey.trim() || !draft.trim()) throw new AiError()
  const ask = provider === 'gemini' ? askGemini : askGroq
  return (await ask(apiKey.trim(), ptBR['message.prompt'] + draft)).trim()
}

export function parseStepList(raw: string) {
  const start = raw.indexOf('[')
  const end = raw.lastIndexOf(']')
  if (start === -1 || end <= start) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw.slice(start, end + 1))
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []
  const steps: string[] = []
  for (const item of parsed) {
    if (typeof item !== 'string') continue
    const title = item.replace(/^\s*\d+[.)\s-]+/, '').trim()
    if (title.length < 2) continue
    steps.push(title.slice(0, 200))
    if (steps.length === 6) break
  }
  return steps
}

function fail(message?: string): never {
  throw new AiError(message)
}

export async function breakDownTask(options: { provider: AiProvider; apiKey: string; title: string }) {
  const key = options.apiKey.trim()
  if (!key) throw new AiError()
  const prompt = breakdownPrompt(options.title)
  const text = options.provider === 'gemini' ? await askGemini(key, prompt) : await askGroq(key, prompt)
  const steps = parseStepList(text)
  if (steps.length === 0) throw new AiError()
  return steps
}

async function askGemini(apiKey: string, prompt: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    },
  )
  if (!response.ok) fail()
  const body = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
  }
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('\n') ?? ''
  if (!text.trim()) fail()
  return text
}

async function askGroq(apiKey: string, prompt: string) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.4,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!response.ok) fail()
  const body = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const text = body.choices?.[0]?.message?.content ?? ''
  if (!text.trim()) fail()
  return text
}
