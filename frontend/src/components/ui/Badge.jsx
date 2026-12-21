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
  const status = APPOINTMENT_STATUS[appointmentStatusKey(appointment)]
  return <Badge className={cn(status.badge, className)}>{status.label}</Badge>
}

export function UserStatusBadge({ status, className }) {
  const meta = USER_STATUS[status]
  return <Badge className={cn(meta.badge, className)}>{meta.label}</Badge>
}

export function StatusLegendDot({ className }) {
  return <span className={cn('size-2.5 rounded-full', className)} />
}
