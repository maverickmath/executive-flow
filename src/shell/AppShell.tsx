import { Home, Settings, StickyNote } from 'lucide-react'
import { cn } from '../lib/cn'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { modules, resolvePath } from '../modules/registry'
import { TaskDetailPage } from '../modules/tasks/TaskDetailPage'
import { Button } from '../components/ui/button'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { Link, useRouter } from './router'

function NavLink({
  href,
  label,
  icon: Icon,
  compact,
}: {
  href: string
  label: string
  icon: typeof StickyNote
  compact?: boolean
}) {
  const { path } = useRouter()
  const active = path === href || (href !== '/' && path.startsWith(`${href}/`))
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center rounded-xl text-sm transition-colors',
        compact ? 'h-12 w-14 flex-col justify-center gap-1' : 'gap-3 px-3 py-2.5',
        active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      <Icon className={compact ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={active ? 2.5 : 2} aria-hidden />
      <span className={compact ? 'text-[11px] font-medium' : 'font-medium'}>{label}</span>
    </Link>
  )
}

export function AppShell() {
  const { t } = useI18n()
  const { path, asset } = useRouter()
  const { error, ready, blocked } = useStore()
  const resolved = resolvePath(path)
  const nav = [
    { href: '/', label: t('nav.home'), icon: Home },
    ...modules
      .filter((tool) => tool.nav)
      .map((tool) => ({ href: tool.path, label: t(tool.navKey), icon: tool.icon })),
  ]

  let page = <NotFoundPage />
  if (resolved.kind === 'home') page = <HomePage />
  else if (resolved.kind === 'task') page = <TaskDetailPage key={resolved.id} id={resolved.id} />
  else if (resolved.kind === 'module') page = <resolved.module.Component />

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-6xl">
      <aside className="sticky top-0 hidden h-[100dvh] w-60 shrink-0 flex-col gap-1 border-r border-border px-3 py-6 overflow-y-auto md:flex">
        <p className="flex items-center gap-2 px-3 pb-5 text-lg font-semibold">
          <img src={asset('favicon.svg')} alt="" width={28} />
          {t('app.name')}
        </p>
        {nav.map((item) => (
          <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} />
        ))}
        <div className="mt-auto space-y-1">
          {modules
            .filter((tool) => tool.group === 'shortcuts')
            .map((tool) => (
              <NavLink key={tool.id} href={tool.path} label={t(tool.navKey)} icon={tool.icon} />
            ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between px-4 py-3 md:justify-end md:px-8">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:hidden">
            <img src={asset('favicon.svg')} alt="" width={26} />
            {t('app.name')}
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/anotar"
              ariaLabel={t('nav.notesAria')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent/25 hover:text-foreground"
            >
              <StickyNote className="h-5 w-5" />
            </Link>
            <Link
              href="/ajustes"
              ariaLabel={t('nav.settingsAria')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent/25 hover:text-foreground"
            >
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </header>
        <main className="flex-1 px-4 pb-32 md:px-8 md:pb-16">
          <div className="mx-auto w-full max-w-2xl">
            {error ? (
              <div className="space-y-3 py-12 text-center">
                <p>{t('shell.error')}</p>
                <Button onClick={() => window.location.reload()}>{t('shell.reload')}</Button>
              </div>
            ) : ready ? (
              page
            ) : (
              <p className="hint">{t(blocked ? 'shell.blocked' : 'shell.loading')}</p>
            )}
          </div>
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          <div className="mx-auto flex h-16 max-w-md items-stretch justify-around px-1">
            {nav.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} compact />
            ))}
          </div>
        </nav>
      </div>
    </div>
  )
}
