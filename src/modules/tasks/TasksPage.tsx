import { ChevronRight, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { useI18n } from '../../i18n'
import { parseMinutes } from '../../lib/minutes'
import { useStore } from '../../lib/store'
import type { Demand } from '../../lib/types'
import { Link } from '../../shell/router'
import { PageHeader } from '../../shell/PageHeader'

const demands: Demand[] = ['low', 'medium', 'high']
const demandKey = { low: 'demand.low', medium: 'demand.medium', high: 'demand.high' } as const

export function TasksPage() {
  const { t } = useI18n()
  const { ready, tasks, addTask } = useStore()
  const [title, setTitle] = useState('')
  const [demand, setDemand] = useState<Demand>('low')
  const [estimate, setEstimate] = useState('')
  const [saving, setSaving] = useState(false)

  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const active = tasks
    .filter((task) => task.status !== 'done')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const done = tasks
    .filter((task) => task.status === 'done')
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const next = title.trim()
    if (!next || saving) return
    setSaving(true)
    try {
      await addTask({ title: next, demand, estimateMinutes: parseMinutes(estimate) })
      setTitle('')
      setEstimate('')
      setDemand('low')
      toast(t('tasks.created'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('tasks.title')} subtitle={t('tasks.subtitle')} />
      <Card>
        <CardContent className="p-4">
          <form onSubmit={onSubmit} className="space-y-3">
            <Label htmlFor="task-title" className="sr-only">
              {t('tasks.placeholder')}
            </Label>
            <Input
              id="task-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('tasks.placeholder')}
            />
            <div>
              <p id="demand-label" className="mb-2 text-sm font-medium">
                {t('tasks.demand')}
              </p>
              <div role="group" aria-labelledby="demand-label" className="grid grid-cols-3 gap-2">
                {demands.map((level) => (
                  <Button
                    key={level}
                    type="button"
                    variant={demand === level ? 'default' : 'outline'}
                    aria-pressed={demand === level}
                    onClick={() => setDemand(level)}
                  >
                    {t(demandKey[level])}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="task-estimate">{t('tasks.estimate')}</Label>
              <Input
                id="task-estimate"
                inputMode="numeric"
                value={estimate}
                onChange={(event) => setEstimate(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">{t('tasks.estimateHint')}</p>
            </div>
            <Button type="submit" className="w-full" disabled={!title.trim() || saving}>
              <Plus className="h-5 w-5" aria-hidden />
              {t('tasks.add')}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {active.map((task) => (
          <Link key={task.id} href={`/tarefas/${encodeURIComponent(task.id)}`} className="block">
            <Card className="transition-colors hover:bg-accent/10">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="space-y-2">
                  <p className="font-medium">{task.title}</p>
                  <Badge tone={task.demand}>{t(demandKey[task.demand])}</Badge>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden />
              </CardContent>
            </Card>
          </Link>
        ))}
        {active.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t('tasks.empty')}</p>
        ) : null}
      </div>

      {done.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">{t('tasks.completed')}</h2>
          {done.map((task) => (
            <Link key={task.id} href={`/tarefas/${encodeURIComponent(task.id)}`} className="block">
              <Card className="border-transparent bg-muted/40">
                <CardContent className="p-4">
                  <p className="font-medium text-muted-foreground line-through">{task.title}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  )
}
