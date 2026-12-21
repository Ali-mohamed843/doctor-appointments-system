import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import Spinner from './Spinner'

const VARIANTS = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 hover:text-white disabled:bg-slate-400',
  secondary: 'border border-slate-300 bg-white text-ink hover:bg-slate-50 hover:text-ink',
  danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-700',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-ink',
  dark: 'bg-ink text-white hover:bg-slate-800 hover:text-white',
  inverse: 'bg-white text-brand-700 hover:bg-brand-50 hover:text-brand-800',
  dashed: 'border border-dashed border-brand-300 text-brand-700 hover:bg-brand-50',
  link: 'px-0 text-brand-700 hover:text-brand-800',
}

const SIZES = {
  sm: 'min-h-9 rounded-control px-3.5 text-small',
  md: 'min-h-11 rounded-control px-4 text-sm',
  lg: 'min-h-13 rounded-field px-6 text-base',
}

export default function Button({
  to,
  variant = 'primary',
  size = 'md',
  loading = false,
  block = false,
  type = 'button',
  disabled,
  className,
  children,
  ...rest
}) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-70',
    VARIANTS[variant],
    SIZES[size],
    block && 'w-full',
    className,
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Spinner size={16} />}
      {children}
    </button>
  )
}
