import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

export default function Spinner({ size = 20, label, className }) {
  const { t } = useTranslation()

  return (
    <svg
      role="status"
      aria-label={label ?? t('common.status.loading')}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn('shrink-0 animate-spin', className)}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path
        d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
        stroke="var(--color-ember)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
