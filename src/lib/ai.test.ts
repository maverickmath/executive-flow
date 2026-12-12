import { describe, expect, it } from 'vitest'
import { parseStepList } from './ai'

describe('parseStepList', () => {
  it('lê um array JSON mesmo com texto em volta', () => {
    const raw = 'Claro:\n["Abrir o arquivo", "Ler o primeiro parágrafo", "3. Parar"]'
    expect(parseStepList(raw)).toEqual(['Abrir o arquivo', 'Ler o primeiro parágrafo', 'Parar'])
  })

  it('devolve lista vazia quando não há JSON', () => {
    expect(parseStepList('não consegui')).toEqual([])
  })
})
