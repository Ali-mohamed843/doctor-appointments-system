import { cn } from '@/lib/cn'
import { errorMessage } from '@/lib/api'
import Button from './Button'
import Spinner from './Spinner'
import { AlertIcon, CheckIcon } from './icons'

const ALERT_TONES = {
  info: 'border-brand-200 bg-brand-50 text-brand-800',
  success: 'border-brand-200 bg-brand-50 text-brand-800',
  warning: 'border-amber-200 bg-amber-100 text-amber-800',
  error: 'border-rose-200 bg-rose-50 text-rose-800',
}

export function Alert({ tone = 'info', children, className }) {
  const Icon = tone === 'success' ? CheckIcon : AlertIcon
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-field border px-4 py-3.5 text-sm font-semibold',
        ALERT_TONES[tone],
        className,
      )}
    >
      <Icon size={20} strokeWidth={2.4} className="mt-px shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-48 items-center justify-center gap-3 text-slate-500">
      <Spinner />
      <span className="text-sm font-semibold">{label}…</span>
    </div>
  )
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-panel border border-rose-200 bg-rose-50 p-8 text-center text-rose-800">
      <AlertIcon size={28} />
      <p className="font-semibold">{errorMessage(error, 'We could not load this right now.')}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-600',
        className,
      )}
    >
      <p className="text-base font-bold text-ink">{title}</p>
      {description && <p className="max-w-md text-sm">{description}</p>}
      {action}
    </div>
  )
}
