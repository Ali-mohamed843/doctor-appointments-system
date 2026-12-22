import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { errorMessage } from '@/lib/api'
import Button from './Button'
import Spinner from './Spinner'
import { AlertIcon, CheckIcon } from './icons'

const ALERT_TONES = {
  info: 'border-line bg-paper text-ink',
  success: 'border-ember-soft bg-brand-50 text-ember-ink',
  warning: 'border-honey-deep/40 bg-honey text-honey-ink',
  error: 'border-rose-200 bg-rose-50 text-rose-800',
}

export function Alert({ tone = 'info', children, className }) {
  const Icon = tone === 'success' ? CheckIcon : AlertIcon
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-[18px] border px-4 py-3.5 text-sm font-semibold',
        ALERT_TONES[tone],
        className,
      )}
    >
      <Icon size={20} strokeWidth={2.4} className="mt-px shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function PageLoader({ label }) {
  const { t } = useTranslation()
  const text = label ?? t('common.status.loading')

  return (
    <div className="flex min-h-48 items-center justify-center gap-3 text-muted">
      <Spinner size={28} label={text} className="text-ink" />
      <span className="text-[0.9375rem] font-semibold">{text}…</span>
    </div>
  )
}

export function LoadError({ error, onRetry }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col items-center gap-4 rounded-panel border border-rose-200 bg-rose-50 p-8 text-center text-rose-800">
      <AlertIcon size={28} />
      <p className="font-semibold">{errorMessage(error, t('common.errors.load'))}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {t('common.actions.tryAgain')}
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-panel border-[1.5px] border-dashed border-mist p-12 text-center text-stone',
        className,
      )}
    >
      <p className="font-display text-2xl font-bold text-ink">{title}</p>
      {description && <p className="max-w-md text-[0.9375rem] leading-relaxed">{description}</p>}
      {action}
    </div>
  )
}
