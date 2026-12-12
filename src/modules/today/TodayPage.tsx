import { localDay, suggestActivity, highlight } from '../../lib/planning'
import { Battery, Check, ListTodo, Timer } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import type { MessageKey } from '../../i18n/pt-BR'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { suggestForEnergy, type SuggestionCode } from '../../lib/suggestions'
import { Link } from '../../shell/router'
import { PageHeader } from '../../shell/PageHeader'

const suggestKey: Record<SuggestionCode, MessageKey> = {
  'need-checkin': 'suggest.need-checkin',
  rest: 'suggest.rest',
  'one-step': 'suggest.one-step',
  'focus-block': 'suggest.focus-block',
  'choose-one': 'suggest.choose-one',
}

const demandKey = { low: 'demand.low', medium: 'demand.medium', high: 'demand.high' } as const

export function TodayPage() {
  const { t } = useI18n()
  const { ready, activities, tasks, currentEnergy, activeTimer } = useStore()
  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const suggestion = suggestForEnergy(tasks, currentEnergy?.level ?? null)
  const done = tasks.filter((task) => task.status === 'done').length
  const activity = suggestActivity(activities, localDay())
  const low = suggestion.restRecommended

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <PageHeader title={t('today.title')} />
        {currentEnergy ? (
          <div className="flex items-center gap-2 rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-medium">
            <Battery className="h-4 w-4" aria-hidden />
            <span>{t('today.energy', { level: currentEnergy.level })}</span>
          </div>
        ) : null}
      </div>

      {low ? (
        <div className="rounded-xl border border-secondary bg-secondary/30 p-4" role="status">
          <p className="font-medium">{t('today.lowTitle')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('today.lowBody')}</p>
        </div>
      ) : null}

      {activeTimer ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-sm text-primary">
              <Timer className="mr-2 h-4 w-4" aria-hidden />
              {t('today.active')}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-3">
            <p className="font-medium">{activeTimer.label}</p>
            <Link href="/foco" className="text-sm text-primary underline-offset-4 hover:underline">
              {t('today.viewTimer')}
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('today.total')}</CardTitle>
            <ListTodo className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{tasks.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('today.done')}</CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{done}</p>
          </CardContent>
        </Card>
      </div>

      {!low && activity && (
        <Link href="/atividades" className="soft block">
          <span className="hint block">
            {t(highlight(activity, localDay()) ? 'activity.hint' : 'activity.suggest')}
          </span>
          {t('activity.link', { title: activity.title, step: activity.next })}
        </Link>
      )}
      {!currentEnergy ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('today.checkinTitle')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('today.checkinBody')}</p>
          </CardHeader>
          <CardContent>
            <Link
              href="/energia"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {t('today.checkinAction')}
            </Link>
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-muted-foreground">
            {t('today.suggested')}
          </h2>
          <p className="text-sm text-muted-foreground">{t(suggestKey[suggestion.code])}</p>
          {suggestion.tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('today.noneFit')}</p>
          ) : null}
          <div className="space-y-3">
            {suggestion.tasks.map((task) => (
              <Link key={task.id} href={`/tarefas/${encodeURIComponent(task.id)}`} className="block">
                <Card className="transition-colors hover:bg-accent/10">
                  <CardContent className="p-4">
                    <p className="font-medium">{task.title}</p>
                    <Badge tone={task.demand} className="mt-2">
                      {t('today.demand', { level: t(demandKey[task.demand]).toLowerCase() })}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
      <Link href="/fim-do-dia" className="text-link">
        {t('reflection.title')}
      </Link>
    </div>
  )
}
