import { useState } from 'react'
import { Field, Remove, Tool } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { createId } from '../../lib/id'
import type { Entries } from '../../lib/schema'
import { Link } from '../../shell/router'

export function ContextsPage() {
  const { t } = useI18n()
  const { save, contexts } = useStore()
  const [place, setPlace] = useState('')
  const [action, setAction] = useState('')
  const pin = (item: Entries['contexts']) =>
    save(
      'contexts',
      item,
      ...contexts.filter((c) => c.pinned && c.id !== item.id).map((c) => ({ ...c, pinned: false })),
    )
  return (
    <Tool title="context.title" desc="context.desc">
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!place.trim() || !action.trim()) return
          await pin({ id: createId(), place: place.trim(), action: action.trim(), pinned: true })
          setPlace('')
          setAction('')
        }}
      >
        <Field
          label={t('context.place')}
          name="place"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          required
        />
        <Field
          label={t('context.action')}
          name="action"
          value={action}
          onChange={(e) => setAction(e.target.value)}
          required
        />
        <Button type="submit">{t('context.new')}</Button>
      </form>
      {contexts.map((item) => (
        <section key={item.id} className={item.pinned ? 'soft space-y-3' : 'panel'}>
          <h2 className="font-semibold">{item.place}</h2>
          <p>{item.action}</p>
          <div className="actions">
            <Button variant="outline" onClick={() => pin({ ...item, pinned: !item.pinned })}>
              {t(item.pinned ? 'context.hide' : 'context.show')}
            </Button>
            <Remove name="contexts" id={item.id} />
          </div>
        </section>
      ))}
      <Link href="/" className="text-link">
        {t('notfound.back')}
      </Link>
    </Tool>
  )
}
