import { describe, expect, it } from 'vitest'
import { translate } from './index'
import { ptBR } from './pt-BR'

describe('tradução', () => {
  it('substitui variáveis', () => {
    expect(translate(ptBR, 'today.energy', { level: 3 })).toBe('Energia: 3/5')
  })
})
