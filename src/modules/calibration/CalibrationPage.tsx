import { Tool } from '../../components/Support'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { calibrate } from '../../lib/planning'
import { Link } from '../../shell/router'

export function CalibrationPage() {
  const { t, locale } = useI18n()
  const results = calibrate(useStore().tasks)
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format
  return (
    <Tool title="cal.title" desc="cal.desc">
      {!results.length && <p className="soft">{t('cal.empty')}</p>}
      {results.map(({ demand, count, estimate, actual, difference }) => (
        <section className="panel" key={demand}>
          <div>
            <h2 className="font-semibold">
              {t('today.demand', { level: t(`demand.${demand}`).toLowerCase() })}
            </h2>
            <p className="hint">{t('cal.count', { count })}</p>
          </div>
          <div className="grid grid-cols-[auto_minmax(2rem,1fr)_auto] items-center gap-3 text-sm">
            {[estimate, actual].map((n, i) => (
              <div key={i} className="contents">
                <span>{t(i ? 'cal.actual' : 'cal.estimate')}</span>
                <div className="rounded-full bg-muted">
                  <div
                    className={`h-2 rounded-full ${i ? 'bg-primary' : 'bg-primary/50'}`}
                    style={{ width: `${(100 * n) / Math.max(estimate, actual)}%` }}
                  />
                </div>
                <span className="text-right tabular-nums">
                  {t('focus.minutesCount', { count: format(n) })}
                </span>
              </div>
            ))}
          </div>
          <p className="hint">
            {t(Math.abs(difference) < 0.05 ? 'cal.same' : difference > 0 ? 'cal.more' : 'cal.less', {
              minutes: format(Math.abs(difference)),
            })}
          </p>
        </section>
      ))}
      <Link href="/tarefas" className="text-link">
        {t('nav.tasks')}
      </Link>
    </Tool>
  )
}
