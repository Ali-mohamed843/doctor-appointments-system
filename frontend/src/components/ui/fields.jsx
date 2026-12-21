import { useId } from 'react'
import { cn } from '@/lib/cn'

function controlClass(error, extra) {
  return cn(
    'w-full rounded-control border bg-white px-3.5 py-3 font-medium text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50',
    error ? 'border-rose-600 bg-rose-50' : 'border-slate-300',
    extra,
  )
}

function FieldShell({ id, label, hint, error, optional, hideLabel, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-semibold', hideLabel && 'sr-only')}>
        {label}
        {optional && <span className="font-medium text-slate-500"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-small font-medium text-rose-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-small text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export function TextField({ label, hint, error, optional, hideLabel, className, inputClassName, ...props }) {
  const id = useId()
  return (
    <FieldShell {...{ id, label, hint, error, optional, hideLabel, className }}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={controlClass(error, inputClassName)}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({ label, hint, error, optional, hideLabel, className, children, ...props }) {
  const id = useId()
  return (
    <FieldShell {...{ id, label, hint, error, optional, hideLabel, className }}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={controlClass(error)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  )
}

export function TextAreaField({ label, hint, error, optional, hideLabel, className, rows = 3, ...props }) {
  const id = useId()
  return (
    <FieldShell {...{ id, label, hint, error, optional, hideLabel, className }}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={controlClass(error, 'resize-y')}
        {...props}
      />
    </FieldShell>
  )
}
