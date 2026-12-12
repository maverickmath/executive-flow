import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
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
  const { ready, timers, activeTimer, createTimer, pauseTimer, resumeTimer, resetTimer, finishTimer } = useStore()
  const [label, setLabel] = useState('')
  const [minutes, setMinutes] = useState('25')
  const [now, setNow] = useState(() => Date.now())
  const [notice, setNotice] = useState(false)

  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [activeTimer])

  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return
    if (remainingSeconds(activeTimer, now) > 0) return
    setNotice(true)
    void finishTimer(activeTimer.id)
  }, [activeTimer, finishTimer, now])

  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const recent = timers
    .filter((block) => block.status === 'done')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)

  const start = async () => {
    const parsed = parseMinutes(minutes)
    if (!parsed) return
    await createTimer(label.trim() || t('focus.defaultLabel'), parsed)
    setNotice(false)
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
      {notice && !activeTimer ? <p className="text-sm text-muted-foreground">{t('focus.done')}</p> : null}
      {activeTimer ? (
        <div className="flex flex-col items-center py-4">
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
            <div className="z-10 text-center">
              <p className="font-mono text-5xl font-bold tracking-tighter tabular-nums">{formatClock(remaining)}</p>
              <p className="mt-2 text-base text-muted-foreground">{activeTimer.label}</p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-3">
            {activeTimer.status === 'running' ? (
              <Button size="lg" variant="secondary" className="h-20 w-20 rounded-full" aria-label={t('focus.pause')} onClick={() => pauseTimer(activeTimer.id)}>
                <Pause className="h-8 w-8" />
              </Button>
            ) : (
              <Button size="lg" className="h-20 w-20 rounded-full" aria-label={t('focus.resume')} onClick={() => resumeTimer(activeTimer.id)}>
                <Play className="h-8 w-8" />
              </Button>
            )}
            <Button size="icon" variant="ghost" className="h-14 w-14 rounded-full" aria-label={t('focus.reset')} onClick={() => resetTimer(activeTimer.id)}>
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
          <Button variant="ghost" className="mt-4 text-muted-foreground" onClick={() => { setNotice(true); void finishTimer(activeTimer.id) }}>
            {t('focus.finish')}
          </Button>
        </div>
      ) : (
        <>
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
              <Timer className="h-14 w-14 text-muted-foreground/40" aria-hidden />
              <h2 className="text-lg font-medium">{t('focus.noneTitle')}</h2>
              <p className="text-sm text-muted-foreground">{t('focus.noneBody')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4 p-4">
              <h2 className="text-sm font-medium text-muted-foreground">{t('focus.new')}</h2>
              <div className="space-y-2">
                <Label htmlFor="focus-label" className="sr-only">
                  {t('focus.placeholder')}
                </Label>
                <Input id="focus-label" value={label} onChange={(event) => setLabel(event.target.value)} placeholder={t('focus.placeholder')} />
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Label htmlFor="focus-minutes" className="sr-only">
                    {t('focus.minutes')}
                  </Label>
                  <Input id="focus-minutes" inputMode="numeric" min={1} value={minutes} onChange={(event) => setMinutes(event.target.value)} className="pr-12" />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{t('focus.minutes')}</span>
                </div>
                <Button onClick={start} disabled={!parseMinutes(minutes)}>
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
                      <p className="text-xs text-muted-foreground">{t('focus.minutesCount', { count: Math.round(block.durationSeconds / 60) })}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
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
