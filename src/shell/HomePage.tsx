import { Timer } from 'lucide-react'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { modules } from '../modules/registry'
import { Link } from './router'

export function HomePage() {
  const { t } = useI18n()
  const { ready, currentEnergy, activeTimer } = useStore()
  const low = (currentEnergy?.level ?? 5) <= 2 && currentEnergy !== null

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t('app.name')}</h1>
        <p className="text-base text-foreground">{t('app.tagline')}</p>
        <p className="text-sm text-muted-foreground">{t('app.promise')}</p>
      </header>
      {ready && low ? (
        <div className="rounded-xl border border-secondary bg-secondary/30 p-4" role="status">
          <p className="text-sm">{t('home.low')}</p>
          <Link href="/energia" className="mt-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
            {t('home.openEnergy')}
          </Link>
        </div>
      ) : null}
      {ready && activeTimer ? (
        <Link href="/foco" className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          <Timer className="h-4 w-4 text-primary" aria-hidden />
          {t('home.timer')}
        </Link>
      ) : null}
      <section className="space-y-3" aria-label={t('app.tools')}>
        <h2 className="text-sm font-medium text-muted-foreground">{t('app.tools')}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {modules.map((tool) => (
            <li key={tool.id}>
              <Link href={tool.path} className="flex h-full gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-accent/10">
                <tool.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block font-medium">{t(tool.titleKey)}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t(tool.descriptionKey)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
