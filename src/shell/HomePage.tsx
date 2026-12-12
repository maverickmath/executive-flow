import { ArrowRight, ChevronDown, Leaf, Timer } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { modules } from '../modules/registry'
import { Link } from './router'
import { Button } from '../components/ui/button'

function Collection() {
  const { t } = useI18n()
  const { activeTimer, timers, contexts, save } = useStore()
  const card = contexts.find((c) => c.pinned)
  return (
    <div className="space-y-5">
      {card && (
        <div className="soft flex flex-wrap items-center justify-between gap-2">
          <Link href="/contextos">
            <span className="block text-sm font-medium text-primary">{card.place}</span>
            {card.action}
          </Link>
          <Button size="sm" variant="ghost" onClick={() => save('contexts', { ...card, pinned: false })}>
            {t('context.hide')}
          </Button>
        </div>
      )}
      {activeTimer && (
        <Link href="/foco" className="text-link">
          <Timer size={18} />
          {t('home.timer')}
        </Link>
      )}
      {!activeTimer && timers.some((b) => b.status === 'done' && b.research && !b.research.outcome) && (
        <Link href="/foco" className="text-link">
          <Timer size={18} />
          {t('research.return')}
        </Link>
      )}
      <section className="space-y-3">
        <h2 className="hint font-medium">{t('home.daily')}</h2>
        <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3">
          {modules
            .filter((tool) => tool.nav)
            .map((tool) => (
              <li key={tool.id}>
                <Link
                  href={tool.path}
                  className="flex h-full items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/50 sm:p-4"
                >
                  <span className="rounded-xl bg-primary/10 p-2.5 text-primary">
                    <tool.icon size={20} aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{t(tool.titleKey)}</span>
                    <span className="hint">{t(tool.descriptionKey)}</span>
                  </span>
                </Link>
              </li>
            ))}
        </ul>
      </section>
      <div className="divide-y divide-border border-y border-border">
        {(['plan', 'switch', 'reflect', 'shortcuts'] as const).map((group) => {
          const tools = modules.filter((tool) => tool.group === group)
          return (
            <details className="group" key={group}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5">
                <span>
                  <span className="block font-medium">{t(`home.${group}`)}</span>
                  <span className="hint group-open:hidden">
                    {tools.map((tool) => t(tool.titleKey)).join(t('home.separator'))}
                  </span>
                </span>
                <ChevronDown aria-hidden size={19} className="shrink-0 text-primary group-open:rotate-180" />
              </summary>
              <ul className="pb-3">
                {tools.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.path}
                      className="flex items-center gap-3 rounded-xl p-3 hover:bg-primary/5"
                    >
                      <tool.icon size={20} className="shrink-0 text-primary" aria-hidden />
                      <span>
                        <span className="block font-medium">{t(tool.titleKey)}</span>
                        <span className="hint">{t(tool.descriptionKey)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </div>
      <p className="hint">{t('app.promise')}</p>
    </div>
  )
}

export function HomePage() {
  const { t } = useI18n()
  const { currentEnergy } = useStore()
  const [expanded, setExpanded] = useState(false)
  if (currentEnergy && currentEnergy.level <= 2)
    return (
      <div className="space-y-5">
        <section className="soft space-y-3 py-9">
          <Leaf aria-hidden className="text-primary" />
          <h1 className="text-2xl font-semibold">{t('home.rest')}</h1>
          <p className="hint">{t('home.low')}</p>
        </section>
        <Button variant="outline" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {t('home.more')}
          <ChevronDown size={16} aria-hidden />
        </Button>
        {expanded && (
          <>
            <Link className="text-link block w-full" href="/agora">
              {t('now.title')}
            </Link>
            <Collection />
          </>
        )}
      </div>
    )
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">{t('home.title')}</h1>
        <p className="hint mt-1">{t('app.tagline')}</p>
      </header>
      <Link
        href="/agora"
        className="relative isolate block overflow-hidden rounded-2xl border border-primary/20 bg-primary/[.07] p-5 hover:bg-primary/10 sm:p-6"
      >
        <svg
          aria-hidden
          viewBox="0 0 240 150"
          className="absolute bottom-0 right-0 -z-10 w-[38%] max-w-40 text-primary"
        >
          <circle cx="149" cy="62" r="36" fill="#e7ad57" opacity=".8" />
          <path d="M0 150Q84 20 240 123V150Z" fill="currentColor" opacity=".19" />
          <path d="M58 150Q136 92 240 75V150Z" fill="currentColor" opacity=".4" />
          <path d="M129 150Q176 111 240 114V150Z" fill="currentColor" opacity=".65" />
          <path
            d="M51 43q10 -1 15 6q4 -10 14 -11M83 22q8 0 11 5q3 -7 11 -8"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="flex items-center gap-2 text-lg font-semibold text-primary">
          {t('now.title')}
          <ArrowRight size={19} aria-hidden />
        </span>
        <span className="mt-1 block max-w-[61%] text-sm">{t('now.desc')}</span>
      </Link>
      <Collection />
    </div>
  )
}
