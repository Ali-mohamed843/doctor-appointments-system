import { useId } from 'react'
import { cn } from '@/lib/cn'

function controlClass(error, extra) {
  return cn(
    'min-h-13 w-full rounded-field border bg-paper px-4 py-3 text-base text-ink outline-none transition placeholder:text-faint focus:border-ink focus:ring-2 focus:ring-ember focus:ring-offset-2 focus:ring-offset-bone disabled:bg-sand disabled:text-muted',
    error ? 'border-rose-600 bg-rose-50' : 'border-line',
    extra,
  )
}

function FieldShell({ id, label, hint, error, optional, hideLabel, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-semibold', hideLabel && 'sr-only')}>
        {label}
        {optional && <span className="font-medium text-muted"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-small font-medium text-rose-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-small text-muted">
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
