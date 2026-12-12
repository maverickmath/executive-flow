import { useState } from 'react'
import { Field, Tool } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { useRouter } from '../../shell/router'

export function RitualPage() {
  const { t } = useI18n()
  const { save, rituals, activeTimer, createTimer } = useStore()
  const { navigate } = useRouter()
  const steps = rituals[0]?.steps ?? [t('ritual.first'), t('ritual.second'), t('ritual.third')]
  const [index, setIndex] = useState(0)
  const [editing, setEditing] = useState(false)
  return (
    <Tool title="ritual.title" desc="ritual.desc">
      {editing ? (
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault()
            const steps = new FormData(e.currentTarget).getAll('step').map((s) => String(s).trim())
            if (!steps[0] || !steps[1]) return
            await save('rituals', { id: 'switch', steps: steps.filter(Boolean) })
            setIndex(0)
            setEditing(false)
          }}
        >
          {[0, 1, 2].map((n) => (
            <Field
              key={n}
              name="step"
              label={n === 2 ? t('ritual.optional') : t('ritual.field', { index: n + 1 })}
              defaultValue={steps[n]}
              required={n !== 2}
            />
          ))}
          <div className="actions">
            <Button type="submit">{t('common.save')}</Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              {t('task.cancel')}
            </Button>
          </div>
        </form>
      ) : (
        <>
          <section aria-live="polite" className="soft space-y-6">
            {index < steps.length ? (
              <>
                <p className="hint">{t('ritual.step', { index: index + 1, total: steps.length })}</p>
                <h2 className="text-xl font-medium">{steps[index]}</h2>
                <div className="actions">
                  {index > 0 && (
                    <Button variant="outline" onClick={() => setIndex(index - 1)}>
                      {t('common.back')}
                    </Button>
                  )}
                  <Button onClick={() => setIndex(index + 1)}>
                    {t(index === steps.length - 1 ? 'ritual.end' : 'common.next')}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2>{t('ritual.done')}</h2>
                <div className="actions">
                  <Button
                    onClick={async () => {
                      if (!activeTimer) await createTimer(t('ritual.label'), 5)
                      navigate('/foco')
                    }}
                  >
                    {t(activeTimer ? 'today.viewTimer' : 'ritual.focus')}
                  </Button>
                  <Button variant="ghost" onClick={() => setIndex(0)}>
                    {t('ritual.again')}
                  </Button>
                </div>
              </>
            )}
          </section>
          <Button variant="ghost" onClick={() => setEditing(true)}>
            {t('ritual.edit')}
          </Button>
        </>
      )}
    </Tool>
  )
}
