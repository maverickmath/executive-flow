import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { useI18n } from '../../i18n'
import { parseMinutes } from '../../lib/minutes'
import { useStore } from '../../lib/store'
import { formatClock, remainingSeconds } from '../../lib/timerMath'
import { PageHeader } from '../../shell/PageHeader'

export function TimerPage() {
  const { t } = useI18n()
  const {
    resolveResearch,
    ready,
    timers,
    activeTimer,
    createTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    finishTimer,
  } = useStore()
  const [research, setResearch] = useState(false)
  const [value, setValue] = useState('')
  const [label, setLabel] = useState('')
  const [minutes, setMinutes] = useState('25')
  const [now, setNow] = useState(() => Date.now())
  const [watching, setWatching] = useState(false)

  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return
    setWatching(true)
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [activeTimer])

  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const pending = timers.find((b) => b.status === 'done' && b.research && !b.research.outcome)
  const decide = async (outcome: 'later' | 'chosen') => {
    if (!pending?.research) return
    const { value } = pending.research
    const note = value ? t('research.note', { question: pending.label, value }) : pending.label
    await resolveResearch(pending, outcome === 'later' ? note : undefined)
    if (outcome === 'later') toast(t('notes.saved'))
  }

  const recent = timers
    .filter((block) => block.status === 'done')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)

  const start = async () => {
    const parsed = parseMinutes(minutes)
    if (!parsed) return
    if (research && !label.trim()) return
    await createTimer(
      label.trim() || t('focus.defaultLabel'),
      parsed,
      research ? { value: value.trim() } : undefined,
    )
    setLabel('')
    setValue('')
    setResearch(false)
    setMinutes('25')
    setWatching(true)
    toast(t('focus.created'))
  }

  const remaining = activeTimer ? remainingSeconds(activeTimer, now) : 0
  const progress = activeTimer ? Math.min(1, 1 - remaining / activeTimer.durationSeconds) : 0
  const radius = 120
  const circumference = 2 * Math.PI * radius
  const offset = circumference - progress * circumference

  return (
    <div className="space-y-6">
      <PageHeader title={t('focus.title')} subtitle={t('focus.subtitle')} />
      {watching && !activeTimer && !pending ? (
        <p className="text-sm text-muted-foreground">{t('focus.done')}</p>
      ) : null}
      {activeTimer ? (
        <div className="flex flex-col items-center py-4">
          {activeTimer.research && (
            <div className="text-center">
              <h2 className="font-semibold">
                {t('research.time', { minutes: activeTimer.durationSeconds / 60 })}
              </h2>
              <p className="hint">{activeTimer.research.value}</p>
            </div>
          )}
          <div className="relative flex aspect-square w-full max-w-[280px] items-center justify-center">
            <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
              <circle cx="150" cy="150" r={radius} className="stroke-muted" strokeWidth="16" fill="none" />
              <circle
                cx="150"
                cy="150"
                r={radius}
                className="stroke-primary"
                strokeWidth="16"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
              />
            </svg>
            <div className="z-10 max-w-[68%] text-center">
              <p className="font-mono text-5xl font-bold tracking-tighter tabular-nums">
                {formatClock(remaining)}
              </p>
            </div>
          </div>
          <p className="text-center">{activeTimer.label}</p>
          <div className="mt-8 flex items-center gap-3">
            {activeTimer.status === 'running' ? (
              <Button
                size="lg"
                variant="secondary"
                className="h-20 w-20 rounded-full"
                aria-label={t('focus.pause')}
                onClick={() => pauseTimer(activeTimer.id)}
              >
                <Pause className="h-8 w-8" />
              </Button>
            ) : (
              <Button
                size="lg"
                className="h-20 w-20 rounded-full"
                aria-label={t('focus.resume')}
                onClick={() => resumeTimer(activeTimer.id)}
              >
                <Play className="h-8 w-8" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="h-14 w-14 rounded-full"
              aria-label={t('focus.reset')}
              onClick={() => resetTimer(activeTimer.id)}
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
          <Button
            variant="ghost"
            className="mt-4 text-muted-foreground"
            onClick={() => {
              setWatching(true)
              void finishTimer(activeTimer.id)
            }}
          >
            {t('focus.finish')}
          </Button>
        </div>
      ) : (
        <>
          {pending && (
            <section className="soft space-y-3" role="status">
              <h2 className="text-lg font-semibold">{t('research.end')}</h2>
              <p>{pending.label}</p>
              <p className="hint">{pending.research?.value}</p>
              <div className="actions">
                <Button onClick={() => decide('chosen')}>{t('research.choose')}</Button>
                <Button variant="outline" onClick={() => decide('later')}>
                  {t('research.later')}
                </Button>
              </div>
            </section>
          )}
          <Card>
            <CardContent className="space-y-4 p-4">
              <div className="actions">
                <Button
                  variant={research ? 'outline' : 'default'}
                  aria-pressed={!research}
                  onClick={() => {
                    setResearch(false)
                    setMinutes('25')
                  }}
                >
                  {t('focus.new')}
                </Button>
                <Button
                  variant={research ? 'default' : 'outline'}
                  aria-pressed={research}
                  onClick={() => {
                    setResearch(true)
                    setMinutes('10')
                  }}
                >
                  {t('research.title')}
                </Button>
              </div>
              {research && <p className="hint">{t('research.desc')}</p>}
              <div className="space-y-2">
                <Label htmlFor="focus-label" className={research ? undefined : 'sr-only'}>
                  {t(research ? 'research.question' : 'focus.placeholder')}
                </Label>
                <Input
                  id="focus-label"
                  value={label}
                  onChange={(event) => setLabel(event.target.value)}
                  placeholder={research ? undefined : t('focus.placeholder')}
                />
              </div>
              {research && (
                <>
                  <label className="block space-y-2 text-sm font-medium">
                    <span>{t('research.value')}</span>
                    <Input value={value} onChange={(e) => setValue(e.target.value)} />
                  </label>
                  <Label className="block" htmlFor="focus-minutes">
                    {t('research.limit')}
                  </Label>
                </>
              )}
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  {!research && (
                    <Label htmlFor="focus-minutes" className="sr-only">
                      {t('focus.minutes')}
                    </Label>
                  )}
                  <Input
                    id="focus-minutes"
                    inputMode="numeric"
                    min={1}
                    value={minutes}
                    onChange={(event) => setMinutes(event.target.value)}
                    className="pr-12"
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    {t('focus.minutes')}
                  </span>
                </div>
                <Button onClick={start} disabled={!parseMinutes(minutes) || (research && !label.trim())}>
                  {t('focus.start')}
                </Button>
              </div>
            </CardContent>
          </Card>
          {recent.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">{t('focus.recent')}</h2>
              {recent.map((block) => (
                <Card key={block.id} className="bg-muted/40">
                  <CardContent className="flex items-center justify-between gap-3 p-3">
                    <div>
                      <p className="font-medium">{block.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {t('focus.minutesCount', { count: Math.round(block.durationSeconds / 60) })}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setResearch(!!block.research)
                        setValue(block.research?.value ?? '')
                        setLabel(block.label)
                        setMinutes(String(Math.round(block.durationSeconds / 60)))
                      }}
                    >
                      {t('focus.reuse')}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </section>
          ) : null}
        </>
      )}
    </div>
  )
}
