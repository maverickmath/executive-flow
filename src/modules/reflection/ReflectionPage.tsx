import { toast } from 'sonner'
import { Tool, Field, Remove } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { displayDay, localDay } from '../../lib/planning'

export function ReflectionPage() {
  const { t } = useI18n()
  const { reflections, save } = useStore()
  const id = localDay()
  const today = reflections.find((r) => r.id === id)
  const history = reflections.filter((r) => r !== today).sort((a, b) => b.id.localeCompare(a.id))
  return (
    <Tool title="reflection.title" desc="reflection.desc">
      <form
        key={id}
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const [stayed, wait, extra] = ['stayed', 'wait', 'extra'].map((k) => String(data.get(k)).trim())
          if (!stayed || !wait) return
          await save('reflections', { id, stayed, wait, extra })
          toast(t('common.saved'))
        }}
      >
        <h2 className="font-medium">{displayDay(id)}</h2>
        {(['stayed', 'wait', 'extra'] as const).map((k) => (
          <Field
            key={k}
            name={k}
            label={t(`reflection.${k}`)}
            defaultValue={today?.[k]}
            required={k !== 'extra'}
            maxLength={160}
          />
        ))}
        <Button type="submit">{t(today ? 'reflection.update' : 'reflection.save')}</Button>
      </form>
      {history.length > 0 && (
        <section>
          <h2 className="hint mb-2">{t('reflection.history')}</h2>
          {history.map((day) => (
            <details key={day.id} className="space-y-2 border-t border-border">
              <summary className="disclosure">{displayDay(day.id)}</summary>
              {(['stayed', 'wait', 'extra'] as const).map(
                (k) =>
                  day[k] && (
                    <p key={k}>
                      <span className="hint block">{t(`reflection.${k}`)}</span>
                      {day[k]}
                    </p>
                  ),
              )}
              <Remove id={day.id} name="reflections" />
            </details>
          ))}
        </section>
      )}
    </Tool>
  )
}
