import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import Spinner from './Spinner'

const VARIANTS = {
  primary: 'bg-ink text-bone hover:bg-slate-800 hover:text-bone disabled:bg-slate-500',
  accent: 'bg-ember text-ink font-bold hover:bg-brand-400 hover:text-ink',
  secondary: 'border-[1.5px] border-ink bg-transparent text-ink hover:bg-ink/5 hover:text-ink',
  outline: 'border border-line bg-transparent text-ink hover:border-ink hover:text-ink',
  danger: 'border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 hover:text-rose-800',
  ghost: 'text-stone hover:bg-sand hover:text-ink',
  dark: 'bg-ink text-bone hover:bg-slate-800 hover:text-bone',
  inverse: 'bg-bone text-ink hover:bg-paper hover:text-ink',
  dashed: 'border-[1.5px] border-dashed border-mist text-ink hover:border-ink hover:text-ink',
  link: 'px-0 text-ink underline underline-offset-4 hover:text-ember-deep',
}

const SIZES = {
  sm: 'min-h-9 rounded-[10px] px-3.5 text-small',
  md: 'min-h-11 rounded-control px-4.5 text-[0.9375rem]',
  lg: 'min-h-13 rounded-full px-6 text-[0.9375rem]',
  xl: 'min-h-14 rounded-[18px] px-7 text-[1.0625rem]',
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
    'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant],
    SIZES[size],
    variant === 'link' && 'min-h-0 rounded-none',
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
      {loading && <Spinner size={16} className={variant === 'accent' ? '[&>path]:stroke-ink' : undefined} />}
      {children}
    </button>
  )
}
