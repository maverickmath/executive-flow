import { useState } from 'react'
import { toast } from 'sonner'
import { Field, Remove, Tool } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { activityDue, displayDay, highlight, localDay, suggestActivity } from '../../lib/planning'
import { createId } from '../../lib/id'
import type { Activity } from '../../lib/types'

function ActivityForm({ item, close }: { item?: Activity; close: () => void }) {
  const { t } = useI18n()
  const { save } = useStore()
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const title = String(data.get('title')).trim(),
          next = String(data.get('next')).trim()
        if (!title || !next) return
        await save('activities', {
          id: createId(),
          start: localDay(),
          history: [],
          ...item,
          title,
          next,
          important: data.has('important'),
          days: Number(data.get('days')),
        })
        close()
      }}
    >
      <Field label={t('activity.name')} name="title" required defaultValue={item?.title} />
      <Field label={t('activity.next')} name="next" required defaultValue={item?.next} />
      <Field
        label={t('activity.days')}
        name="days"
        type="number"
        min={1}
        max={3650}
        required
        defaultValue={item?.days ?? 3}
      />
      <label className="flex items-center gap-3 py-2 text-sm">
        <input
          type="checkbox"
          name="important"
          className="h-5 w-5 shrink-0 accent-primary"
          defaultChecked={item?.important}
        />
        {t('activity.important')}
      </label>
      <div className="actions">
        <Button type="submit">{t('activity.save')}</Button>
        {item && (
          <Button variant="ghost" onClick={close}>
            {t('task.cancel')}
          </Button>
        )}
      </div>
    </form>
  )
}

function ActivityCard({ item, suggested }: { item: Activity; suggested: boolean }) {
  const { t } = useI18n()
  const { save } = useStore()
  const [mode, setMode] = useState<'edit' | 'record' | null>(null)
  const close = () => setMode(null)
  return (
    <section className={suggested ? 'soft space-y-3' : 'panel'}>
      {suggested && <p className="text-sm font-medium text-primary">{t('activity.suggest')}</p>}
      {mode === 'edit' ? (
        <ActivityForm item={item} close={close} />
      ) : (
        <>
          <div>
            <h2 className="text-lg font-semibold">{item.title}</h2>
            <p>{item.next}</p>
          </div>
          <p className="hint">
            {t(item.days === 1 ? 'activity.daily' : 'activity.due', {
              days: item.days,
              date: displayDay(activityDue(item)),
            })}
          </p>
          {highlight(item, localDay()) && <p className="text-sm text-primary">{t('activity.hint')}</p>}
          {mode === 'record' ? (
            <form
              className="space-y-3"
              onSubmit={async (e) => {
                e.preventDefault()
                const next = String(new FormData(e.currentTarget).get('next')).trim()
                if (!next) return
                await save('activities', {
                  ...item,
                  next,
                  history: [{ day: localDay(), step: item.next }, ...item.history],
                })
                close()
                toast(t('common.saved'))
              }}
            >
              <Field label={t('activity.after')} name="next" defaultValue={item.next} required />
              <div className="actions">
                <Button type="submit">{t('common.save')}</Button>
                <Button variant="ghost" onClick={close}>
                  {t('task.cancel')}
                </Button>
              </div>
            </form>
          ) : (
            <div className="actions">
              <Button variant={suggested ? 'default' : 'outline'} onClick={() => setMode('record')}>
                {t('activity.record')}
              </Button>
              <Button variant="ghost" onClick={() => setMode('edit')}>
                {t('common.edit')}
              </Button>
              <Remove name="activities" id={item.id} />
            </div>
          )}
          {item.history.length > 0 && (
            <details>
              <summary className="disclosure">{t('activity.history')}</summary>
              {item.history.map((h, i) => (
                <p key={i} className="hint">
                  {t('activity.link', { title: displayDay(h.day), step: h.step })}
                </p>
              ))}
            </details>
          )}
        </>
      )}
    </section>
  )
}

export function ActivitiesPage() {
  const { t } = useI18n()
  const { activities } = useStore()
  const [adding, setAdding] = useState(false)
  const suggestion = suggestActivity(activities, localDay())
  return (
    <Tool title="activity.title" desc="activity.desc">
      {!activities.length || adding ? (
        <div className="panel">
          <ActivityForm close={() => setAdding(false)} />
        </div>
      ) : null}
      {activities.length > 0 && (
        <Button variant="outline" onClick={() => setAdding(!adding)}>
          {t(adding ? 'task.cancel' : 'activity.new')}
        </Button>
      )}
      {activities
        .slice()
        .sort((a, b) => Number(b === suggestion) - Number(a === suggestion))
        .map((item) => (
          <ActivityCard key={item.id} item={item} suggested={suggestion === item} />
        ))}
    </Tool>
  )
}
