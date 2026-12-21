import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { cn } from '@/lib/cn'

export default function StatusLegend({ className }) {
  return (
    <ul className={cn('flex flex-wrap gap-3.5 text-small font-semibold text-slate-600', className)}>
      {STATUS_LEGEND.map((key) => (
        <li key={key} className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-full', APPOINTMENT_STATUS[key].dot)} />
          {APPOINTMENT_STATUS[key].label}
        </li>
      ))}
    </ul>
  )
}
