import { useI18n } from '../i18n'
import { Link } from './router'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="space-y-3 py-12 text-center">
      <h1 className="text-xl font-semibold">{t('notfound.title')}</h1>
      <Link href="/" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        {t('notfound.back')}
      </Link>
    </div>
  )
}
