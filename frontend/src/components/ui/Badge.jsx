import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { APPOINTMENT_STATUS, USER_STATUS, appointmentStatusKey } from '@/lib/status'

export function Badge({ className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-small leading-none font-bold whitespace-nowrap',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function AppointmentBadge({ appointment, className }) {
  const { t } = useTranslation()
  const key = appointmentStatusKey(appointment)
  const status = APPOINTMENT_STATUS[key]
  return <Badge className={cn(status.badge, className)}>{t(`common.appointmentStatus.${key}.label`)}</Badge>
}

export function UserStatusBadge({ status, className }) {
  const { t } = useTranslation()
  return (
    <Badge className={cn(USER_STATUS[status].badge, className)}>{t(`common.userStatus.${status}`)}</Badge>
  )
}

export function StatusLegendDot({ className }) {
  return <span className={cn('size-2.5 rounded-full', className)} />
}
