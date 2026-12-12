import { describe, expect, it } from 'vitest'
import { appPath } from '../shell/basePath'
import { modules, resolvePath } from './registry'

describe('módulos', () => {
  it('não repete id nem caminho', () => {
    expect(new Set(modules.map((item) => item.id)).size).toBe(modules.length)
    expect(new Set(modules.map((item) => item.path)).size).toBe(modules.length)
  })

  it('resolve a coleção, uma ferramenta e o detalhe de tarefa', () => {
    expect(resolvePath('/').kind).toBe('home')
    expect(resolvePath('/foco')).toMatchObject({ kind: 'module', module: { id: 'focus' } })
    expect(resolvePath('/tarefas/abc')).toEqual({ kind: 'task', id: 'abc' })
    expect(resolvePath('/nao-existe').kind).toBe('notfound')
  })

  it('resolve as mesmas rotas sob /executive-flow/', () => {
    const base = '/executive-flow/'
    expect(resolvePath(appPath('/executive-flow/', base)).kind).toBe('home')
    expect(resolvePath(appPath('/executive-flow/foco', base))).toMatchObject({ kind: 'module', module: { id: 'focus' } })
    expect(resolvePath(appPath('/executive-flow/tarefas/abc', base))).toEqual({ kind: 'task', id: 'abc' })
  })
})
