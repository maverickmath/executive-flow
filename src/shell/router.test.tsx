import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider } from '../i18n'
import { replaceRecords } from '../lib/db'
import { recordsFrom } from '../lib/schema'
import { StoreProvider } from '../lib/store'
import { resolvePath } from '../modules/registry'
import { AppShell } from './AppShell'
import { appPath, publicAsset, publicHref } from './basePath'
import { Link, Router, useRouter } from './router'

const pages = '/executive-flow/'

function destination(pathname: string) {
  const resolved = resolvePath(pathname)
  if (resolved.kind === 'task') return `tarefa ${resolved.id}`
  if (resolved.kind === 'module') return resolved.module.id
  return resolved.kind
}

function Probe() {
  const { path, asset } = useRouter()
  return (
    <>
      <p>caminho {path}</p>
      <p>destino {destination(path)}</p>
      <img alt="marca" src={asset('favicon.svg')} />
      <Link href="/hoje">Hoje</Link>
      <Link href="/tarefas/abc">Tarefa</Link>
      <Link href="/">Início</Link>
    </>
  )
}

function renderShell(base?: string) {
  return render(
    <StoreProvider>
      <I18nProvider>
        <Router base={base}>
          <AppShell />
        </Router>
      </I18nProvider>
    </StoreProvider>,
  )
}

beforeEach(async () => {
  localStorage.clear()
  await replaceRecords(recordsFrom(() => []))
})

afterEach(() => {
  cleanup()
})

describe('roteador com subcaminho', () => {
  it('lê um refresh em rota interna e prefixa links e ícone', async () => {
    window.history.replaceState(null, '', '/executive-flow/tarefas/abc')
    render(
      <Router base={pages}>
        <Probe />
      </Router>,
    )
    expect(screen.getByText('caminho /tarefas/abc')).toBeInTheDocument()
    expect(screen.getByText('destino tarefa abc')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('href', '/executive-flow/hoje')
    expect(screen.getByRole('link', { name: 'Tarefa' })).toHaveAttribute('href', '/executive-flow/tarefas/abc')
    expect(screen.getByRole('link', { name: 'Tarefa' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/executive-flow/')
    expect(screen.getByRole('img', { name: 'marca' })).toHaveAttribute('src', '/executive-flow/favicon.svg')
  })

  it('navega e volta sem perder o prefixo', async () => {
    window.history.replaceState(null, '', '/executive-flow/')
    const user = userEvent.setup()
    render(
      <Router base={pages}>
        <Probe />
      </Router>,
    )
    expect(screen.getByText('destino home')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Hoje' }))
    expect(window.location.pathname).toBe('/executive-flow/hoje')
    expect(screen.getByText('destino today')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('aria-current', 'page')
    window.history.back()
    await waitFor(() => expect(screen.getByText('destino home')).toBeInTheDocument())
    expect(window.location.pathname).toBe('/executive-flow/')
  })

  it('trata /executive-flow sem barra como o início', () => {
    window.history.replaceState(null, '', '/executive-flow')
    render(
      <Router base={pages}>
        <Probe />
      </Router>,
    )
    expect(screen.getByText('destino home')).toBeInTheDocument()
  })

  it('mantém a raiz quando a base do build é /', () => {
    const base = '/'
    window.history.replaceState(null, '', publicHref('/hoje', base))
    render(
      <Router base={base}>
        <Probe />
      </Router>,
    )
    expect(screen.getByText('caminho /hoje')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tarefa' })).toHaveAttribute('href', '/tarefas/abc')
    expect(screen.getByRole('img', { name: 'marca' })).toHaveAttribute('src', publicAsset('favicon.svg', base))
  })

  it('usa a base do Vite quando nenhuma base é passada', () => {
    const base = import.meta.env.BASE_URL
    window.history.replaceState(null, '', publicHref('/foco', base))
    render(
      <Router>
        <Probe />
      </Router>,
    )
    expect(screen.getByText(`caminho ${appPath(publicHref('/foco', base), base)}`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('href', publicHref('/hoje', base))
  })
})

describe('casca no GitHub Pages', () => {
  it('abre Hoje no subcaminho, troca para Tarefas e resolve o detalhe', async () => {
    window.history.replaceState(null, '', '/executive-flow/hoje')
    const user = userEvent.setup()
    renderShell(pages)
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeVisible()
    for (const img of document.querySelectorAll('img')) {
      expect(img).toHaveAttribute('src', '/executive-flow/favicon.svg')
    }
    const tarefas = screen.getAllByRole('link', { name: 'Tarefas' })[0]
    expect(tarefas).toHaveAttribute('href', '/executive-flow/tarefas')
    expect(screen.getAllByRole('link', { name: 'Hoje' })[0]).toHaveAttribute('aria-current', 'page')
    await user.click(tarefas)
    expect(window.location.pathname).toBe('/executive-flow/tarefas')
    expect(await screen.findByText('Nenhuma tarefa ativa. Pode ficar assim.')).toBeVisible()

    cleanup()
    window.history.replaceState(null, '', '/executive-flow/tarefas/abc')
    renderShell(pages)
    expect(await screen.findByText('Não encontrei essa tarefa.')).toBeVisible()
    expect(screen.queryByText('Essa página não existe.')).not.toBeInTheDocument()

    cleanup()
    window.history.replaceState(null, '', '/executive-flow')
    renderShell(pages)
    expect(await screen.findByRole('heading', { name: 'O que ajuda agora?' })).toBeVisible()
  })
})
