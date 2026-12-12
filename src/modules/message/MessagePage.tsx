import { useState } from 'react'
import { toast } from 'sonner'
import { Remove, Tool } from '../../components/Support'
import { Button } from '../../components/ui/button'
import { Textarea } from '../../components/ui/textarea'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { rewrite } from '../../lib/ai'
import { providerKey } from '../../lib/preferences'

export function MessagePage() {
  const { t } = useI18n()
  const { aiReady, preferences, drafts, save } = useStore()
  const [text, setText] = useState(drafts[0]?.text ?? '')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState('')
  const [choosing, setChoosing] = useState(!text)
  function edit(next: string) {
    setText(next)
    setVersion('')
  }
  async function revise() {
    setBusy(true)
    try {
      setVersion(await rewrite(preferences.aiProvider, providerKey(preferences), text))
    } catch {
      toast(t('message.fail'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Tool title="message.title" desc="message.desc">
      <div className="panel">
        {!choosing ? (
          <Button variant="outline" disabled={busy} onClick={() => setChoosing(true)}>
            {t('message.new')}
          </Button>
        ) : (
          <div className="actions">
            {(['ask', 'refuse', 'late', 'align'] as const).map((k) => (
              <Button
                key={k}
                variant="outline"
                disabled={busy}
                onClick={() => {
                  edit(t(`message.${k}Text`))
                  setChoosing(false)
                }}
              >
                {t(`message.${k}`)}
              </Button>
            ))}
          </div>
        )}
        <label className="block space-y-2 text-sm font-medium">
          <span>{t('message.edit')}</span>
          <Textarea rows={5} value={text} readOnly={busy} onChange={(e) => edit(e.target.value)} />
        </label>
        <div className="actions">
          <Button
            disabled={!text.trim()}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text)
                toast(t('message.copied'))
              } catch {
                toast(t('message.manual'))
              }
            }}
          >
            {t('message.copy')}
          </Button>
          <Button
            variant="outline"
            disabled={!text.trim() || busy}
            onClick={async () => {
              await save('drafts', { id: 'message', text })
              toast(t('common.saved'))
            }}
          >
            {t('common.save')}
          </Button>
          {drafts[0] && !busy && (
            <Remove
              name="drafts"
              id="message"
              onRemoved={() => {
                edit('')
                setChoosing(true)
              }}
            />
          )}
        </div>
        {aiReady && (
          <div className="space-y-2 border-t border-border pt-3">
            <p className="hint">{t('message.privacy')}</p>
            <Button variant="secondary" disabled={!text.trim() || busy} onClick={revise}>
              {t(busy ? 'message.busy' : 'message.ai')}
            </Button>
            {version && (
              <div className="soft space-y-3">
                <p className="whitespace-pre-wrap">{version}</p>
                <Button onClick={() => edit(version)}>{t('message.accept')}</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Tool>
  )
}
