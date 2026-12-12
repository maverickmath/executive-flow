import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, it, expect, vi } from 'vitest'
import { I18nProvider } from '../i18n'
import { ptBR as m } from '../i18n/pt-BR'
import { readAll, saveEntries, replaceRecords } from '../lib/db'
import { recordsFrom } from '../lib/schema'
import { StoreProvider } from '../lib/store'
import { defaultPreferences, PREF_KEY } from '../lib/preferences'
import { Router } from '../shell/router'
import { AppShell } from '../shell/AppShell'

function open(path: string) {
  window.history.replaceState(null, '', path)
  render(
    <StoreProvider>
      <I18nProvider>
        <Router>
          <AppShell />
        </Router>
      </I18nProvider>
    </StoreProvider>,
  )
  return userEvent.setup()
}
const button = (name: string | RegExp) => screen.findByRole('button', { name })
beforeEach(async () => {
  localStorage.clear()
  await replaceRecords(recordsFrom(() => []))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([1, 2] as const)('recolhe toda a coleção no nível %i e mantém a escolha de abrir', async (level) => {
  await saveEntries('energy', { id: 'e', level, loggedAt: new Date().toISOString() })
  await saveEntries('contexts', { id: 'c', place: 'Casa', action: 'Descansar', pinned: true })
  const user = open('/')
  const more = await button(m['home.more'])
  const main = within(screen.getByRole('main'))
  expect(main.queryByText(m['nav.tasks'])).toBeNull()
  expect(main.queryByText('Casa')).toBeNull()
  expect(screen.getByRole('navigation').querySelectorAll('a')).toHaveLength(5)
  await user.click(more)
  expect(main.getByText(m['nav.tasks'])).toBeVisible()
  expect(main.getByText('Casa')).toBeVisible()
  await user.click(more)
  expect(main.queryByText(m['nav.tasks'])).toBeNull()
})

it('transforma o plano em carta uma vez e só revela o motivo sob pedido', async () => {
  const user = open('/planos')
  await user.type(await screen.findByLabelText(m['plan.when']), 'sentar')
  await user.type(screen.getByLabelText(m['plan.then']), 'respirar')
  await user.type(screen.getByLabelText(m['plan.reason']), 'Conforto')
  await user.click(await button(m['plan.save']))
  await user.click(await button(m['plan.review']))
  await user.click(await screen.findByRole('link', { name: m['review.title'] }))
  expect(screen.queryByText('Conforto')).toBeNull()
  await user.click(await button(m['review.reveal']))
  expect(screen.getByText('Conforto')).toBeVisible()
  await user.click(await button(/Lembrei/))
  expect(await screen.findByText(m['review.empty'])).toBeVisible()
  expect((await readAll()).resolutions).toMatchObject([{ stage: 1, reason: 'Conforto' }])
})

it('abre um nível da tarefa, insere neto e volta sem expor os demais níveis', async () => {
  const stamp = new Date().toISOString()
  const root = { id: 'a', title: 'Separar', order: 0, done: false }
  await saveEntries('tasks', {
    id: 't',
    title: 'Organizar',
    createdAt: stamp,
    updatedAt: stamp,
    completedAt: null,
    status: 'pending',
    demand: 'low',
    estimateMinutes: null,
    actualMinutes: null,
    steps: [
      root,
      { ...root, id: 'b', title: 'Pegar pasta', parentId: 'a' },
      { ...root, id: 'c', title: 'Arquivar', order: 1 },
    ],
  })
  const user = open('/tarefas/t')
  await user.click(await button(/Abrir passos de Separar/))
  expect(screen.queryByText('Arquivar')).toBeNull()
  await user.click(await button(/Abrir passos de Pegar pasta/))
  await user.type(screen.getByLabelText(m['task.stepPlaceholder']), 'Abrir gaveta')
  await user.click(await button(m['task.addStep']))
  await user.click(await button('Abrir gaveta'))
  await user.click(await button(m['tree.up']))
  expect(screen.queryByText('Abrir gaveta')).toBeNull()
  await user.click(await button(m['tree.up']))
  expect(screen.getByText('Arquivar')).toBeVisible()
  expect(screen.queryByText('Pegar pasta')).toBeNull()
  expect((await readAll()).tasks[0].steps[3]).toMatchObject({ done: true, parentId: 'b' })
})

it('preserva a pergunta ao encerrar o limite e anotá-la depois de recarregar', async () => {
  const user = open('/foco')
  await user.click(await button(m['research.title']))
  await user.type(screen.getByLabelText(m['research.question']), 'Qual caminho?')
  await user.type(screen.getByLabelText(m['research.value']), 'Menos trânsito')
  await user.click(await button(m['focus.start']))
  await user.click(await button(m['focus.finish']))
  await button(m['research.later'])
  cleanup()
  const next = open('/foco')
  await next.click(await button(m['research.later']))
  await waitFor(() => expect(screen.queryByText(m['research.end'])).toBeNull())
  const data = await readAll()
  expect(data.notes[0].text).toContain('Qual caminho?')
  expect(data.timers[0].research).toMatchObject({ outcome: 'later', value: 'Menos trânsito' })
})

it('salva uma única reflexão por data e permite ajustar a resposta', async () => {
  const user = open('/fim-do-dia')
  await user.type(await screen.findByLabelText(m['reflection.stayed']), 'Café')
  const field = screen.getByLabelText(m['reflection.wait'])
  await user.type(field, 'Leitura')
  await user.click(await button(m['reflection.save']))
  await button(m['reflection.update'])
  await user.clear(field)
  await user.type(field, 'Mercado')
  await user.click(await button(m['reflection.update']))
  await waitFor(async () =>
    expect((await readAll()).reflections).toMatchObject([{ wait: 'Mercado', extra: '' }]),
  )
})

it.each(['groq', 'gemini'])('mantém o texto local se a reformulação por %s falhar', async (aiProvider) => {
  localStorage.setItem(
    PREF_KEY,
    JSON.stringify({ ...defaultPreferences, aiProvider, groqApiKey: 'a', geminiApiKey: 'b' }),
  )
  const request = vi.fn().mockRejectedValue(new Error())
  vi.stubGlobal('fetch', request)
  const user = open('/rascunho')
  await user.click(await button(m['message.refuse']))
  expect(request).not.toHaveBeenCalled()
  await user.click(await button(m['message.ai']))
  expect(request).toHaveBeenCalledOnce()
  expect(request.mock.calls[0][0]).toContain(aiProvider === 'groq' ? 'groq.com' : 'googleapis.com')
  expect(screen.getByLabelText(m['message.edit'])).toHaveValue(m['message.refuseText'])
  await user.click(await button(m['common.save']))
  await waitFor(async () => expect((await readAll()).drafts[0]?.text).toBe(m['message.refuseText']))
})

it('edita o ritual para dois passos e inicia o bloco curto', async () => {
  const user = open('/troca')
  await user.click(await button(m['ritual.edit']))
  await user.clear(screen.getByLabelText(m['ritual.optional']))
  await user.click(await button(m['common.save']))
  await user.click(await button(m['common.next']))
  await user.click(await button(m['ritual.end']))
  await user.click(await button(m['ritual.focus']))
  expect(await screen.findByText('05:00')).toBeVisible()
  const data = await readAll()
  expect(data.rituals[0].steps).toHaveLength(2)
  expect(data.timers[0].durationSeconds).toBe(300)
})

it('troca o contexto visível e pode ocultá-lo sem apagar os cartões', async () => {
  const user = open('/contextos')
  for (const place of ['Sala', 'Varanda']) {
    await user.type(await screen.findByLabelText(m['context.place']), place)
    await user.type(screen.getByLabelText(m['context.action']), 'Ler')
    await user.click(await button(m['context.new']))
    await screen.findByText(place)
  }
  await user.click(await screen.findByText(m['notfound.back']))
  const main = within(screen.getByRole('main'))
  expect(main.queryByText('Sala')).toBeNull()
  expect(main.getByText('Varanda')).toBeVisible()
  await user.click(await button(m['context.hide']))
  await waitFor(() => expect(main.queryByText('Varanda')).toBeNull())
  expect((await readAll()).contexts).toHaveLength(2)
})

it('envia só o nó aberto à IA e insere um nível sem perder o passo manual', async () => {
  const stamp = new Date().toISOString()
  await saveEntries('tasks', {
    id: 't',
    title: 'Projeto privado',
    createdAt: stamp,
    updatedAt: stamp,
    completedAt: null,
    status: 'pending',
    demand: 'low',
    estimateMinutes: 5,
    actualMinutes: null,
    steps: [
      { id: 'a', title: 'Preparar pasta', order: 0, done: false },
      { id: 'b', parentId: 'a', title: 'Passo manual', order: 1, done: false },
    ],
  })
  localStorage.setItem(PREF_KEY, JSON.stringify({ ...defaultPreferences, groqApiKey: 'a' }))
  const request = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content: '["Abrir gaveta"]' } }] }),
  })
  vi.stubGlobal('fetch', request)
  const user = open('/tarefas/t')
  await user.click(await button(/Abrir passos de Preparar pasta/))
  await user.click(await button(m['task.breakDown']))
  expect(await screen.findByText('Abrir gaveta')).toBeVisible()
  expect(screen.getByText('Passo manual')).toBeVisible()
  expect(request.mock.calls[0][1].body).toContain('Preparar pasta')
  expect(request.mock.calls[0][1].body).not.toContain('Projeto privado')
  expect((await readAll()).tasks[0].steps[2].parentId).toBe('a')
})
