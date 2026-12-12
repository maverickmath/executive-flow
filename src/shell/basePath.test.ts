import { describe, expect, it } from 'vitest'
import { resolvePath } from '../modules/registry'
import { appPath, normalizeBase, publicAsset, publicHref } from './basePath'

const pages = '/executive-flow/'

describe('base do deploy', () => {
  it('normaliza vazio, raiz e prefixo sem barra final', () => {
    expect(normalizeBase(undefined)).toBe('/')
    expect(normalizeBase('')).toBe('/')
    expect(normalizeBase('/')).toBe('/')
    expect(normalizeBase('executive-flow')).toBe('/executive-flow/')
    expect(normalizeBase('/executive-flow')).toBe('/executive-flow/')
    expect(normalizeBase('/executive-flow/')).toBe('/executive-flow/')
  })

  it('remove o subcaminho e preserva a rota interna', () => {
    expect(appPath('/executive-flow', pages)).toBe('/')
    expect(appPath('/executive-flow/', pages)).toBe('/')
    expect(appPath('/executive-flow/hoje', pages)).toBe('/hoje')
    expect(appPath('/executive-flow/hoje/', pages)).toBe('/hoje')
    expect(appPath('/executive-flow/tarefas/abc', pages)).toBe('/tarefas/abc')
    expect(appPath('/executive-flow/tarefas/a%2Fb', pages)).toBe('/tarefas/a%2Fb')
    expect(appPath('/hoje', '/')).toBe('/hoje')
    expect(appPath('/hoje/', '/')).toBe('/hoje')
    expect(appPath('/', '/')).toBe('/')
  })

  it('não confunde um prefixo parecido', () => {
    expect(appPath('/executive-flow-outro/hoje', pages)).toBe('/executive-flow-outro/hoje')
  })

  it('monta links e arquivos na raiz e no subcaminho', () => {
    expect(publicHref('/', '/')).toBe('/')
    expect(publicHref('/hoje', '/')).toBe('/hoje')
    expect(publicHref('/tarefas/abc', '/')).toBe('/tarefas/abc')
    expect(publicHref('/', pages)).toBe('/executive-flow/')
    expect(publicHref('/hoje', pages)).toBe('/executive-flow/hoje')
    expect(publicHref('/tarefas/abc', '/executive-flow')).toBe('/executive-flow/tarefas/abc')
    expect(publicAsset('favicon.svg', '/')).toBe('/favicon.svg')
    expect(publicAsset('/favicon.svg', pages)).toBe('/executive-flow/favicon.svg')
    expect(publicAsset('icon-192.png', pages)).toBe('/executive-flow/icon-192.png')
  })

  it('ida e volta entre a rota do app e a URL publicada', () => {
    for (const route of ['/', '/hoje', '/tarefas/abc', '/fim-do-dia']) {
      expect(appPath(publicHref(route, pages), pages)).toBe(route)
      expect(appPath(publicHref(route, '/'), '/')).toBe(route)
    }
  })

  it('resolve rotas internas depois de tirar o subcaminho', () => {
    expect(resolvePath(appPath('/executive-flow/', pages)).kind).toBe('home')
    expect(resolvePath(appPath('/executive-flow', pages)).kind).toBe('home')
    expect(resolvePath(appPath('/executive-flow/hoje', pages))).toMatchObject({
      kind: 'module',
      module: { id: 'today' },
    })
    expect(resolvePath(appPath('/executive-flow/tarefas/abc', pages))).toEqual({
      kind: 'task',
      id: 'abc',
    })
    expect(resolvePath(appPath('/executive-flow/tarefas/a%2Fb', pages))).toEqual({
      kind: 'task',
      id: 'a/b',
    })
    expect(resolvePath(appPath('/hoje', '/'))).toMatchObject({ kind: 'module', module: { id: 'today' } })
    expect(resolvePath(appPath('/executive-flow/nao-existe', pages)).kind).toBe('notfound')
  })
})
