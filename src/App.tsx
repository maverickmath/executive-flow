import { Component, type ReactNode } from 'react'
import { Toaster } from 'sonner'
import { ptBR } from './i18n/pt-BR'
import { I18nProvider } from './i18n'
import { StoreProvider } from './lib/store'
import { AppShell } from './shell/AppShell'
import { Router } from './shell/router'

class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="mx-auto max-w-md space-y-4 px-6 py-16 text-center">
          <p>{ptBR['shell.broken']}</p>
          <button
            type="button"
            className="rounded-xl bg-primary px-4 py-2 text-primary-foreground"
            onClick={() => window.location.reload()}
          >
            {ptBR['shell.reload']}
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <I18nProvider>
          <Router>
            <AppShell />
            <Toaster
              containerAriaLabel={ptBR['app.alerts']}
              position="top-center"
              visibleToasts={1}
              duration={2400}
              toastOptions={{
                style: {
                  background: 'hsl(var(--card))',
                  color: 'hsl(var(--foreground))',
                  borderColor: 'hsl(var(--border))',
                },
              }}
            />
          </Router>
        </I18nProvider>
      </StoreProvider>
    </AppErrorBoundary>
  )
}
