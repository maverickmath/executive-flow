import { useState } from 'react'
import { Field, Remove, Tool } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { createId } from '../../lib/id'
import { displayDay, localDay, review } from '../../lib/planning'
import { useStore } from '../../lib/store'

export function ResolutionsPage() {
  const { t } = useI18n()
  const { save, resolutions } = useStore()
  const [revealed, setRevealed] = useState('')
  const today = localDay()
  const sorted = resolutions.slice().sort((a, b) => a.due.localeCompare(b.due))
  const card = sorted.find((c) => c.due <= today)
  return (
    <Tool title="review.title" desc="review.desc">
      {card ? (
        <section key={card.id} className="soft space-y-4" aria-live="polite">
          <h2 className="text-xl font-semibold">{card.rule}</h2>
          <p className="hint">{t('review.why')}</p>
          {revealed !== card.id ? (
            <Button onClick={() => setRevealed(card.id)}>{t('review.reveal')}</Button>
          ) : (
            <>
              <p>{card.reason}</p>
              <div className="actions">
                <Button onClick={() => save('resolutions', review(card, true, today))}>
                  {t('review.next', { day: displayDay(review(card, true, today).due) })}
                </Button>
                <Button variant="outline" onClick={() => save('resolutions', review(card, false, today))}>
                  {t('review.again')}
                </Button>
              </div>
            </>
          )}
        </section>
      ) : (
        <div role="status" className="soft">
          <p>{t('review.empty')}</p>
          {sorted[0] && <p className="hint">{t('review.due', { day: displayDay(sorted[0].due) })}</p>}
        </div>
      )}
      <details open={!resolutions.length} className="panel">
        <summary className="disclosure">{t('review.new')}</summary>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            const data = new FormData(form)
            const rule = String(data.get('rule')).trim(),
              reason = String(data.get('reason')).trim()
            if (!rule || !reason) return
            await save('resolutions', { id: createId(), rule, reason, stage: 0, due: localDay() })
            form.reset()
            form.closest('details')!.open = false
          }}
        >
          <Field label={t('review.rule')} name="rule" required />
          <Field label={t('review.why')} name="reason" required />
          <Button type="submit">{t('review.add')}</Button>
        </form>
      </details>
      <p className="hint">{t('review.schedule')}</p>
      {sorted.length > 0 && (
        <details>
          <summary className="disclosure">{t('review.saved')}</summary>
          {sorted.map((item) => (
            <div
              className="flex items-center justify-between gap-2 border-t border-border py-3"
              key={item.id}
            >
              <div>
                {item.rule}
                <p className="hint">{t('review.due', { day: displayDay(item.due) })}</p>
              </div>
              <Remove name="resolutions" id={item.id} />
            </div>
          ))}
        </details>
      )}
    </Tool>
  )
}
