import { useState } from 'react'
import { toast } from 'sonner'
import { useI18n } from '../i18n'
import { calendar } from '../lib/calendar'
import { localDay } from '../lib/planning'
import { Field } from './Support'
import { Button } from './ui/button'

export function Reminder({
  title,
  reason,
  onSave,
}: {
  title: string
  reason: string
  onSave?: (reason: string) => Promise<void>
}) {
  const { t } = useI18n()
  const [why, setWhy] = useState(reason)
  const [when, setWhen] = useState('')
  function download() {
    const start = new Date(when)
    if (
      !Number.isFinite(start.getTime()) ||
      localDay(start) + 'T' + start.toTimeString().slice(0, 5) !== when
    ) {
      toast(t('calendar.invalid'))
      return
    }
    const file = new Blob([calendar(title, why.trim(), start)], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.download = t('calendar.file')
    link.href = URL.createObjectURL(file)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <details className="rounded-xl border border-border px-4">
      <summary className="disclosure">{t('calendar.title')}</summary>
      <form
        className="space-y-3 pb-4"
        onSubmit={(e) => {
          e.preventDefault()
          download()
        }}
      >
        {onSave && (
          <Field label={t('calendar.reason')} value={why} onChange={(e) => setWhy(e.target.value)} required />
        )}
        {onSave && why.trim() !== reason && (
          <Button
            variant="outline"
            onClick={async () => {
              await onSave(why.trim())
              toast(t('common.saved'))
            }}
          >
            {t('common.save')}
          </Button>
        )}
        <Field
          label={t('calendar.date')}
          type="datetime-local"
          value={when}
          required
          onChange={(e) => setWhen(e.target.value)}
        />
        <p className="hint">{t('calendar.hint')}</p>
        <Button type="submit" disabled={!when || !why.trim()}>
          {t('calendar.save')}
        </Button>
      </form>
    </details>
  )
}
