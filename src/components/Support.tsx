import { useState, type ComponentProps, type ReactNode } from 'react'
import { useI18n, type MessageKey } from '../i18n'
import { useStore } from '../lib/store'
import type { Collection } from '../lib/schema'
import { PageHeader } from '../shell/PageHeader'
import { Button } from './ui/button'
import { Input } from './ui/input'

export function Tool({
  title,
  desc,
  children,
}: {
  title: MessageKey
  desc: MessageKey
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="space-y-5">
      <PageHeader title={t(title)} subtitle={t(desc)} />
      {children}
    </div>
  )
}

export function Field({ label, ...props }: ComponentProps<typeof Input> & { label: string }) {
  return (
    <label className="block min-w-0 space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      <Input pattern={props.required && !props.type ? '.*\\S.*' : undefined} {...props} />
    </label>
  )
}

export function Remove({ name, id, onRemoved }: { name: Collection; id: string; onRemoved?: () => void }) {
  const { t } = useI18n()
  const { remove } = useStore()
  const [asking, setAsking] = useState(false)
  return asking ? (
    <div className="actions">
      <Button size="sm" variant="outline" onClick={() => setAsking(false)}>
        {t('task.cancel')}
      </Button>
      <Button
        size="sm"
        variant="destructive"
        onClick={async () => {
          await remove(name, id)
          onRemoved?.()
        }}
      >
        {t('common.confirm')}
      </Button>
    </div>
  ) : (
    <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAsking(true)}>
      {t('common.remove')}
    </Button>
  )
}
