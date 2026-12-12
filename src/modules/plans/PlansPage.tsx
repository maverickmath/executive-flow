import { toast } from 'sonner'
import { Field, Remove, Tool } from '../../components/Support'
import { Reminder } from '../../components/Reminder'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { createId } from '../../lib/id'
import { localDay } from '../../lib/planning'
import { Link } from '../../shell/router'

export function PlansPage() {
  const { t } = useI18n()
  const { plans, resolutions, save } = useStore()
  return (
    <Tool title="plan.title" desc="plan.desc">
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget,
            data = new FormData(form)
          const [when, then, reason] = ['when', 'then', 'reason'].map((k) => String(data.get(k)).trim())
          if (!when || !then || !reason) return
          await save('plans', { id: createId(), when, then, reason })
          form.reset()
        }}
      >
        <Field name="when" required label={t('plan.when')} />
        <Field name="then" required label={t('plan.then')} />
        <Field name="reason" required label={t('plan.reason')} />
        <Button type="submit">{t('plan.save')}</Button>
      </form>
      {plans.map((plan) => {
        const rule = t('plan.rule', { when: plan.when, then: plan.then })
        return (
          <section className="panel" key={plan.id}>
            <h2 className="font-semibold">{rule}</h2>
            <p>{plan.reason}</p>
            <div className="actions">
              {resolutions.some((r) => r.planId === plan.id) ? (
                <Link className="text-link" href="/resolucoes">
                  {t('review.title')}
                </Link>
              ) : (
                <Button
                  variant="outline"
                  onClick={async () => {
                    await save('resolutions', {
                      id: `plan-${plan.id}`,
                      planId: plan.id,
                      rule,
                      reason: plan.reason,
                      stage: 0,
                      due: localDay(),
                    })
                    toast(t('plan.sent'))
                  }}
                >
                  {t('plan.review')}
                </Button>
              )}
              <Remove name="plans" id={plan.id} />
            </div>
            <Reminder title={rule} reason={plan.reason} />
          </section>
        )
      })}
    </Tool>
  )
}
