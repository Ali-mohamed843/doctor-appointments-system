import { useId } from 'react'
import { cn } from '@/lib/cn'

const CONTROL_SIZES = {
  md: 'min-h-13 rounded-field py-3',
  sm: 'min-h-11 rounded-control py-2 short:min-h-10 short:py-1',
}

function controlClass(error, extra, size = 'md') {
  return cn(
    CONTROL_SIZES[size],
    'w-full border bg-paper px-4 text-base text-ink outline-none transition placeholder:text-faint focus:border-ink focus:ring-2 focus:ring-ember focus:ring-offset-2 focus:ring-offset-bone disabled:bg-sand disabled:text-muted',
    error ? 'border-rose-600 bg-rose-50' : 'border-line',
    extra,
  )
}

function FieldShell({ id, label, hint, error, optional, hideLabel, className, size, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', size === 'sm' && 'short:gap-1', className)}>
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

export function TextField({
  label,
  hint,
  error,
  optional,
  hideLabel,
  className,
  inputClassName,
  size,
  ...props
}) {
  const id = useId()
  return (
    <FieldShell {...{ id, label, hint, error, optional, hideLabel, className, size }}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={controlClass(error, inputClassName, size)}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({
  label,
  hint,
  error,
  optional,
  hideLabel,
  className,
  size,
  children,
  ...props
}) {
  const id = useId()
  return (
    <FieldShell {...{ id, label, hint, error, optional, hideLabel, className, size }}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={controlClass(error, undefined, size)}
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
