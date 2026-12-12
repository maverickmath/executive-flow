import * as RadioGroup from '@radix-ui/react-radio-group'
import { Download, KeyRound, Monitor, Moon, Sun, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { useI18n } from '../../i18n'
import { buildBackup, parseBackup, type BackupFile } from '../../lib/backup'
import { useStore } from '../../lib/store'
import type { AiProvider, ThemeChoice } from '../../lib/types'
import { PageHeader } from '../../shell/PageHeader'

export function SettingsPage() {
  const { t } = useI18n()
  const store = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [provider, setProvider] = useState<AiProvider>(store.preferences.aiProvider)
  const [groqKey, setGroqKey] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  const [pending, setPending] = useState<BackupFile | null>(null)

  const savedKey = provider === 'groq' ? store.preferences.groqApiKey : store.preferences.geminiApiKey
  const draft = provider === 'groq' ? groqKey : geminiKey

  const saveAi = () => {
    store.updatePreferences({
      aiProvider: provider,
      ...(groqKey.trim() ? { groqApiKey: groqKey.trim() } : {}),
      ...(geminiKey.trim() ? { geminiApiKey: geminiKey.trim() } : {}),
    })
    setGroqKey('')
    setGeminiKey('')
    toast(t('settings.saved'))
  }

  const forget = () => {
    store.updatePreferences(provider === 'groq' ? { groqApiKey: '' } : { geminiApiKey: '' })
    if (provider === 'groq') setGroqKey('')
    else setGeminiKey('')
    toast(t('settings.forgotten'))
  }

  const exportData = () => {
    const backup = buildBackup({
      ...store,
      theme: store.preferences.theme,
      aiProvider: store.preferences.aiProvider,
      locale: store.preferences.locale,
    })
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const day = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = t('settings.filename', { day })
    link.click()
    URL.revokeObjectURL(url)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    const parsed = parseBackup(await file.text().catch(() => null))
    if (!parsed.ok) {
      toast(t('settings.importError'))
      return
    }
    setPending(parsed.data)
  }

  const confirmImport = async () => {
    if (!pending) return
    try {
      await store.importBackup(pending)
    } catch {
      toast(t('common.error'))
      return
    }
    setProvider(pending.preferences.aiProvider)
    setPending(null)
    toast(t('settings.imported'))
  }

  const themes: Array<{ id: ThemeChoice; label: string; icon: typeof Sun }> = [
    { id: 'light', label: t('settings.light'), icon: Sun },
    { id: 'dark', label: t('settings.dark'), icon: Moon },
    { id: 'system', label: t('settings.system'), icon: Monitor },
  ]

  return (
    <div className="space-y-6 pb-6">
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.appearance')}</CardTitle>
          <CardDescription>{t('settings.appearanceHint')}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2">
          {themes.map((theme) => (
            <Button
              key={theme.id}
              className="flex-col gap-1 px-1 sm:flex-row sm:gap-2"
              variant={store.preferences.theme === theme.id ? 'default' : 'outline'}
              aria-pressed={store.preferences.theme === theme.id}
              onClick={() => store.updatePreferences({ theme: theme.id })}
            >
              <theme.icon className="h-4 w-4" aria-hidden />
              {theme.label}
            </Button>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.ai')}</CardTitle>
          <CardDescription>{t('settings.aiHint')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t('settings.provider')}</legend>
            <RadioGroup.Root
              value={provider}
              onValueChange={(value) => setProvider(value as AiProvider)}
              className="space-y-2"
            >
              <label className="flex items-center gap-3 rounded-xl border border-transparent bg-muted/40 p-3">
                <RadioGroup.Item
                  value="groq"
                  id="provider-groq"
                  className="flex h-4 w-4 items-center justify-center rounded-full border border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RadioGroup.Indicator className="h-2 w-2 rounded-full bg-primary" />
                </RadioGroup.Item>
                <span>{t('settings.groq')}</span>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-transparent bg-muted/40 p-3">
                <RadioGroup.Item
                  value="gemini"
                  id="provider-gemini"
                  className="flex h-4 w-4 items-center justify-center rounded-full border border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RadioGroup.Indicator className="h-2 w-2 rounded-full bg-primary" />
                </RadioGroup.Item>
                <span>{t('settings.gemini')}</span>
              </label>
            </RadioGroup.Root>
          </fieldset>
          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="api-key">
              {provider === 'groq' ? t('settings.groqKey') : t('settings.geminiKey')}
            </Label>
            <div className="relative">
              <KeyRound
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="api-key"
                type="password"
                autoComplete="off"
                className="pl-9"
                placeholder={savedKey ? t('settings.keySaved') : t('settings.keyPlaceholder')}
                value={draft}
                onChange={(event) =>
                  provider === 'groq' ? setGroqKey(event.target.value) : setGeminiKey(event.target.value)
                }
              />
            </div>
            {savedKey ? (
              <Button variant="ghost" className="px-0 text-muted-foreground" onClick={forget}>
                {t('settings.forget')}
              </Button>
            ) : null}
          </div>
          <Button className="w-full" onClick={saveAi}>
            {t('settings.save')}
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.data')}</CardTitle>
          <CardDescription>{t('settings.dataHint')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" className="flex-1" onClick={exportData}>
            <Download className="h-4 w-4" aria-hidden />
            {t('settings.export')}
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden />
            {t('settings.import')}
          </Button>
          <input
            ref={fileRef}
            type="file"
            aria-label={t('settings.import')}
            accept="application/json"
            className="sr-only"
            onChange={(event) => {
              void onFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.language')}</CardTitle>
          <CardDescription>{t('settings.languageHint')}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{t('settings.languageValue')}</p>
        </CardContent>
      </Card>
      <p className="pt-2 text-center text-xs text-muted-foreground">
        {t('settings.about')} {t('settings.version')}
      </p>
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
      >
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('settings.importTitle')}</DialogTitle>
            <DialogDescription>{t('settings.importBody')}</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPending(null)}>
              {t('task.cancel')}
            </Button>
            <Button onClick={() => void confirmImport()}>{t('settings.importConfirm')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
