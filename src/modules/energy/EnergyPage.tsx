import { useState } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import type { MessageKey } from '../../i18n/pt-BR'
import { useI18n } from '../../i18n'
import { formatWhen } from '../../lib/format'
import { useStore } from '../../lib/store'
import type { EnergyLevel } from '../../lib/types'
import { PageHeader } from '../../shell/PageHeader'

const levels: EnergyLevel[] = [1, 2, 3, 4, 5]

const labelKey: Record<EnergyLevel, MessageKey> = {
  1: 'energy.level.1',
  2: 'energy.level.2',
  3: 'energy.level.3',
  4: 'energy.level.4',
  5: 'energy.level.5',
}

const adviceKey: Record<EnergyLevel, MessageKey> = {
  1: 'advice.1',
  2: 'advice.2',
  3: 'advice.3',
  4: 'advice.4',
  5: 'advice.5',
}

const opacity: Record<EnergyLevel, number> = { 1: 1, 2: 0.45, 3: 0.65, 4: 0.85, 5: 1 }

export function EnergyPage() {
  const { t } = useI18n()
  const { ready, energy, currentEnergy, logEnergy } = useStore()
  const [saving, setSaving] = useState(false)
  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>

  const recent = energy
    .slice()
    .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt))
    .slice(-10)
  const advice = currentEnergy ? t(adviceKey[currentEnergy.level]) : t('advice.none')

  const onLog = async (level: EnergyLevel) => {
    if (saving) return
    if (currentEnergy?.level === level && Date.now() - Date.parse(currentEnergy.loggedAt) < 60_000) return
    setSaving(true)
    try {
      await logEnergy(level)
      toast(t('energy.logged'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('energy.title')} subtitle={t('energy.subtitle')} />
      <Card>
        <CardHeader>
          <CardTitle>{t('energy.question')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2">
            {levels.map((level) => {
              const selected = currentEnergy?.level === level
              return (
                <button
                  key={level}
                  type="button"
                  disabled={saving}
                  aria-pressed={selected}
                  aria-label={t('energy.of', { level, label: t(labelKey[level]) })}
                  onClick={() => onLog(level)}
                  className={`flex h-24 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-background text-foreground hover:bg-accent/20 disabled:opacity-60 ${selected ? 'bg-primary/10 ring-2 ring-primary' : ''}`}
                >
                  <span className="text-3xl" style={{ opacity: opacity[level] }} aria-hidden>
                    {t(level === 1 ? 'energy.emptyIcon' : 'energy.full')}
                  </span>
                  <span className="text-xs font-medium">{t(labelKey[level])}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-6 rounded-lg bg-muted/60 p-4 text-center text-sm italic text-muted-foreground">
            {t('energy.quote', { advice })}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('energy.history')}</CardTitle>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              {t('energy.empty')}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex h-32 items-end gap-2" aria-hidden>
                {recent.map((log) => (
                  <div key={log.id} className="flex h-full w-6 min-w-0 items-end">
                    <div
                      className="w-full rounded-t-md bg-primary/80"
                      style={{ height: `${Math.max(12, (log.level / 5) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {recent
                  .slice()
                  .reverse()
                  .map((log) => (
                    <li key={log.id}>
                      {t('energy.entry', {
                        date: formatWhen(log.loggedAt),
                        label: t(labelKey[log.level]),
                        level: log.level,
                      })}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
