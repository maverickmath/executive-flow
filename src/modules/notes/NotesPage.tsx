import { Field } from '../../components/Support'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { useI18n } from '../../i18n'
import { formatWhen } from '../../lib/format'
import { useStore } from '../../lib/store'
import { PageHeader } from '../../shell/PageHeader'

export function NotesPage() {
  const { t } = useI18n()
  const { ready, notes, addNote, archiveNote } = useStore()
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const open = notes.filter((note) => !note.archivedAt).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = text.trim()
    if (!next || saving) return
    setSaving(true)
    try {
      const form = event.currentTarget,
        data = new FormData(form)
      await addNote(
        next.slice(0, 4000),
        String(data.get('requester')).trim(),
        String(data.get('agreement')).trim(),
      )
      form.reset()
      setText('')
      toast(t('notes.saved'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('notes.title')} subtitle={t('notes.subtitle')} />
      <Card>
        <CardContent className="p-4">
          <form onSubmit={onSubmit} className="space-y-3">
            <Label htmlFor="note" className="sr-only">
              {t('notes.placeholder')}
            </Label>
            <Textarea
              id="note"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t('notes.placeholder')}
            />
            <details>
              <summary className="disclosure">{t('notes.context')}</summary>
              <div className="space-y-3">
                <Field label={t('notes.requester')} name="requester" />
                <Field label={t('notes.agreement')} name="agreement" />
              </div>
            </details>
            <Button type="submit" className="w-full" disabled={!text.trim() || saving}>
              {t('notes.save')}
            </Button>
          </form>
        </CardContent>
      </Card>
      {open.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">{t('notes.empty')}</p>
      ) : null}
      <ul className="space-y-3">
        {open.map((note) => (
          <li key={note.id}>
            <Card>
              <CardContent className="space-y-3 p-4">
                <p className="whitespace-pre-wrap text-base">{note.text}</p>
                {note.requester && <p className="hint">{t('notes.by', { name: note.requester })}</p>}
                {note.agreement && <p className="hint">{t('notes.deal', { text: note.agreement })}</p>}
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">{formatWhen(note.createdAt)}</p>
                  <Button variant="ghost" size="sm" onClick={() => archiveNote(note.id)}>
                    {t('notes.used')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
