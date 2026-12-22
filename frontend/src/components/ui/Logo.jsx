import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export function LogoMark({ inverse = false, size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="10" fill={inverse ? '#F4EFE6' : '#17120E'} />
      <path
        d="M21 11.5a7 7 0 1 0 0 9"
        stroke={inverse ? '#17120E' : '#F4EFE6'}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="22" cy="16" r="2.6" fill="#FF6A3D" />
    </svg>
  )
}

export default function Logo({ to = '/', inverse = false, badge, className }) {
  const { t } = useTranslation()

  return (
    <Link
      to={to}
      dir="ltr"
      aria-label={t('common.logoHome')}
      className={cn(
        'flex items-center gap-2.5 font-display text-2xl font-extrabold',
        inverse ? 'text-bone hover:text-bone' : 'text-ink hover:text-ink',
        className,
      )}
    >
      <LogoMark inverse={inverse} />
      careslot
      {badge}
    </Link>
  )
}
