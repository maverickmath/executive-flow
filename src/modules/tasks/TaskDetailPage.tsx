import { Reminder } from '../../components/Reminder'
import { childrenOf } from '../../lib/planning'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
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
import { AiError, breakDownTask } from '../../lib/ai'
import { parseMinutes } from '../../lib/minutes'
import { providerKey } from '../../lib/preferences'
import { useStore } from '../../lib/store'
import { Link, useRouter } from '../../shell/router'

export function TaskDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate } = useRouter()
  const {
    ready,
    tasks,
    preferences,
    aiReady,
    setTaskStatus,
    setActualMinutes,
    setReason,
    addSteps,
    toggleStep,
    removeTask,
  } = useStore()
  const [parentId, setParent] = useState<string>()
  const [step, setStep] = useState('')
  const [actual, setActual] = useState('')
  const [breaking, setBreaking] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!ready) return <p className="text-sm text-muted-foreground">{t('shell.loading')}</p>
  const task = tasks.find((item) => item.id === id)
  if (!task) return <p className="mt-8 text-center text-muted-foreground">{t('task.missing')}</p>

  const done = task.status === 'done'
  const parent = task.steps.find((s) => s.id === parentId)
  const steps = childrenOf(task.steps, parentId)
  const counts = new Map<string, number>()
  for (const { parentId } of task.steps) {
    if (parentId) counts.set(parentId, (counts.get(parentId) ?? 0) + 1)
  }
  function openNode(id?: string) {
    setParent(id)
    setStep('')
  }

  const onAddStep = async (event: FormEvent) => {
    event.preventDefault()
    const title = step.trim()
    if (!title) return
    await addSteps(task.id, [title], parentId)
    setStep('')
  }

  const onBreakDown = async () => {
    setBreaking(true)
    try {
      const titles = await breakDownTask({
        provider: preferences.aiProvider,
        apiKey: providerKey(preferences),
        title: parent?.title ?? task.title,
      })
      await addSteps(task.id, titles, parentId)
      toast(t('task.stepsToast'))
    } catch (error) {
      if (error instanceof AiError || error instanceof Error) toast(t('task.aiFail'))
    } finally {
      setBreaking(false)
    }
  }

  const onToggleStatus = async () => {
    const next = done ? 'pending' : 'done'
    await setTaskStatus(task.id, next)
    toast(next === 'done' ? t('task.doneToast') : t('task.reopenToast'))
  }

  const onActual = async (event: FormEvent) => {
    event.preventDefault()
    const minutes = parseMinutes(actual)
    if (!minutes) return
    await setActualMinutes(task.id, minutes)
    setActual('')
  }

  const onDelete = async () => {
    await removeTask(task.id)
    toast(t('task.deleted'))
    navigate('/tarefas')
  }

  return (
    <div className="space-y-6 pb-4">
      <Button variant="ghost" className="-ml-3 pl-2" onClick={() => navigate('/tarefas')}>
        <ArrowLeft className="h-5 w-5" aria-hidden />
        {t('task.back')}
      </Button>
      <h1 className={`text-2xl font-bold tracking-tight ${done ? 'text-muted-foreground line-through' : ''}`}>
        {task.title}
      </h1>
      {(task.estimateMinutes || task.actualMinutes) && (
        <p className="text-sm text-muted-foreground">
          {task.estimateMinutes ? (
            <span>{t('task.predicted', { estimate: task.estimateMinutes })} </span>
          ) : null}
          {task.actualMinutes ? <span>{t('task.took', { actual: task.actualMinutes })}</span> : null}
        </p>
      )}
      <Button className="w-full" variant={done ? 'outline' : 'default'} onClick={onToggleStatus}>
        <Check className="h-5 w-5" aria-hidden />
        {done ? t('task.markUndone') : t('task.markDone')}
      </Button>
      {done && task.estimateMinutes && !task.actualMinutes ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('task.actualTitle')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('task.actualBody')}</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onActual} className="flex gap-2">
              <Label htmlFor="actual" className="sr-only">
                {t('task.actualLabel')}
              </Label>
              <Input
                id="actual"
                inputMode="numeric"
                placeholder={t('task.actualLabel')}
                value={actual}
                onChange={(event) => setActual(event.target.value)}
              />
              <Button type="submit">{t('task.saveActual')}</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
      <Card>
        <CardHeader>
          {parent && (
            <div className="actions">
              <Button variant="outline" onClick={() => openNode(parent.parentId)}>
                <ArrowLeft size={16} />
                {t('tree.up')}
              </Button>
              {parent.parentId && (
                <Button variant="ghost" onClick={() => openNode()}>
                  {t('tree.root')}
                </Button>
              )}
            </div>
          )}
          <CardTitle className="leading-snug" aria-live="polite">
            {parent?.title ?? t('task.steps')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('task.stepsEmpty')}</p>
          ) : null}
          <ul className="space-y-2">
            {steps.map((item) => {
              const count = counts.get(item.id) ?? 0
              return (
                <li className="flex items-center gap-1" key={item.id}>
                  <button
                    type="button"
                    aria-pressed={item.done}
                    onClick={() => toggleStep(task.id, item.id)}
                    className="flex min-w-0 flex-1 items-start gap-3 rounded-xl p-3 text-left hover:bg-accent/10"
                  >
                    <span
                      aria-hidden
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${item.done ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}
                    >
                      {item.done ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                    <span
                      className={`text-base leading-snug ${item.done ? 'text-muted-foreground line-through' : ''}`}
                    >
                      {item.title}
                    </span>
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t('tree.open', { title: item.title })}
                    onClick={() => openNode(item.id)}
                  >
                    {t(count === 0 ? 'tree.expand' : count === 1 ? 'tree.one' : 'tree.count', { count })}
                  </Button>
                </li>
              )
            })}
          </ul>
          <form onSubmit={onAddStep} className="flex flex-col gap-2 sm:flex-row">
            <Label htmlFor="new-step" className="sr-only">
              {t('task.stepPlaceholder')}
            </Label>
            <Input
              id="new-step"
              value={step}
              onChange={(event) => setStep(event.target.value)}
              placeholder={t('task.stepPlaceholder')}
            />
            <Button type="submit" variant="secondary" className="shrink-0" disabled={!step.trim()}>
              {t('task.addStep')}
            </Button>
          </form>
          {aiReady ? (
            <Button variant="secondary" className="w-full" onClick={onBreakDown} disabled={breaking}>
              <Sparkles className="h-4 w-4" aria-hidden />
              {breaking ? t('task.breaking') : t('task.breakDown')}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">{t('task.noAi')}</p>
          )}
        </CardContent>
      </Card>
      <Reminder
        title={task.title}
        reason={task.reason ?? ''}
        onSave={(reason) => setReason(task.id, reason)}
      />
      {task.actualMinutes && (
        <Link href="/previsoes" className="text-link block">
          {t('cal.title')}
        </Link>
      )}
      <Button variant="ghost" className="text-muted-foreground" onClick={() => setConfirmDelete(true)}>
        {t('task.delete')}
      </Button>
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent closeLabel={t('common.close')}>
          <DialogHeader>
            <DialogTitle>{t('task.deleteTitle')}</DialogTitle>
            <DialogDescription>{t('task.deleteBody')}</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              {t('task.cancel')}
            </Button>
            <Button variant="destructive" onClick={onDelete}>
              {t('task.deleteConfirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
