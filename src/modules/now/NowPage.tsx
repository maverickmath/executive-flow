import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { Field, Tool } from '../../components/Support'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { suggestOne } from '../../lib/suggestions'
import { childrenOf } from '../../lib/planning'
import { parseMinutes } from '../../lib/minutes'
import { Link } from '../../shell/router'

export function NowPage() {
  const { t } = useI18n()
  const { currentEnergy, logEnergy, tasks } = useStore()
  const [time, setTime] = useState('')
  const [minutes, setMinutes] = useState<number | null>(null)
  const level = currentEnergy?.level
  const task = level && minutes ? suggestOne(tasks, level, minutes) : undefined
  const step = task && childrenOf(task.steps).find((s) => !s.done)
  return (
    <Tool title="now.title" desc="now.desc">
      {!level ? (
        <section className="panel">
          <h2>{t('now.choose')}</h2>
          <div className="actions">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <Button key={n} variant="outline" onClick={() => logEnergy(n)}>
                {t(`energy.level.${n}`)}
              </Button>
            ))}
          </div>
        </section>
      ) : !minutes ? (
        <section className="panel">
          <h2 className="text-lg font-semibold">{t('now.time')}</h2>
          <div className="actions">
            {[5, 15, 30, 60].map((n) => (
              <Button key={n} variant="outline" onClick={() => setMinutes(n)}>
                {t('focus.minutesCount', { count: n })}
              </Button>
            ))}
          </div>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              setMinutes(parseMinutes(time))
            }}
          >
            <Field
              label={t('now.custom')}
              type="number"
              min={1}
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <Button type="submit" disabled={!parseMinutes(time)}>
              {t('now.show')}
            </Button>
          </form>
          <Link href="/energia" className="text-link">
            {t('today.energy', { level })}
          </Link>
        </section>
      ) : (
        <section className="soft space-y-4" aria-live="polite">
          {task ? (
            <>
              <h2 className="text-xl font-semibold">{task.title}</h2>
              {step && <p>{step.title}</p>}
              <p className="hint">{t('task.predicted', { estimate: task.estimateMinutes! })}</p>
              <Link className="text-link" href={`/tarefas/${encodeURIComponent(task.id)}`}>
                {t('now.open')}
              </Link>
            </>
          ) : (
            <p>{t('now.empty')}</p>
          )}
          <Button variant="outline" className="block" onClick={() => setMinutes(null)}>
            {t('now.change')}
          </Button>
        </section>
      )}
    </Tool>
  )
}
