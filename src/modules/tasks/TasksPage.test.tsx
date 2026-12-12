import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider } from '../../i18n'
import { getDb } from '../../lib/db'
import { StoreProvider } from '../../lib/store'
import { Router } from '../../shell/router'
import { TasksPage } from './TasksPage'

function renderTasks() {
  window.history.pushState(null, '', '/tarefas')
  return render(
    <StoreProvider>
      <I18nProvider>
        <Router>
          <TasksPage />
        </Router>
      </I18nProvider>
    </StoreProvider>,
  )
}

beforeEach(async () => {
  localStorage.clear()
  const db = await getDb()
  const tx = db.transaction(['tasks', 'energy', 'timers', 'notes'], 'readwrite')
  tx.objectStore('tasks').clear()
  tx.objectStore('energy').clear()
  tx.objectStore('timers').clear()
  tx.objectStore('notes').clear()
  await tx.done
})

describe('Tarefas', () => {
  it('mostra o vazio e guarda uma tarefa sem IA', async () => {
    const user = userEvent.setup()
    renderTasks()
    expect(await screen.findByText('Nenhuma tarefa ativa. Pode ficar assim.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('O que precisa ser feito?'), 'Regar a planta')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(await screen.findByText('Regar a planta')).toBeInTheDocument()
    expect(screen.queryByText('Nenhuma tarefa ativa. Pode ficar assim.')).not.toBeInTheDocument()
  })
})
