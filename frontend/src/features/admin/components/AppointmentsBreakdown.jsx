import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { cn } from '@/lib/cn'
import { formatMonthYear, formatRelativeDay } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { AppointmentBadge, Panel } from '@/components/ui'

export default function AppointmentsBreakdown({ stats, className }) {
  const { data: recent = [] } = useGetAppointmentsQuery({ scope: 'upcoming', limit: 5 })
  const total = stats?.monthAppointments ?? 0
  const counts = stats?.byStatus ?? {}
  const label = STATUS_LEGEND.map((key) => `${APPOINTMENT_STATUS[key].label} ${counts[key] ?? 0}`).join(', ')

  return (
    <Panel id="appointments" className={cn('flex min-w-0 flex-col gap-4.5 p-5.5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[1.1875rem] font-bold">
          All appointments · {stats ? formatMonthYear(`${stats.month}-01`) : '…'}
        </h2>
        <span className="text-small font-semibold text-slate-500">{total} total</span>
      </div>
      <div
        role="img"
        aria-label={label}
        className="flex h-4 gap-[3px] overflow-hidden rounded-full bg-slate-100"
      >
        {total > 0 &&
          STATUS_LEGEND.map((key) => (
            <span
              key={key}
              className={APPOINTMENT_STATUS[key].dot}
              style={{ width: `${((counts[key] ?? 0) / total) * 100}%` }}
            />
          ))}
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUS_LEGEND.map((key) => (
          <div key={key} className="flex flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-small font-semibold text-slate-600">
              <span className={cn('size-2.5 rounded-[3px]', APPOINTMENT_STATUS[key].dot)} />
              {APPOINTMENT_STATUS[key].label}
            </dt>
            <dd className="text-[1.375rem] font-extrabold">{counts[key] ?? 0}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col border-t border-slate-100 pt-2">
        <p className="py-2 text-xs font-bold tracking-[0.06em] text-slate-500 uppercase">Coming up</p>
        {recent.length === 0 && <p className="py-2 text-sm text-slate-500">No upcoming appointments.</p>}
        {recent.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0"
          >
            <span className="w-28 shrink-0 font-semibold text-slate-500">
              {formatRelativeDay(item.date)} {item.startTime}
            </span>
            <span className="min-w-0 flex-1 truncate">
              <strong>{fullName(item.patient)}</strong> with {doctorName(item.doctor)}
            </span>
            <AppointmentBadge appointment={item} />
          </div>
        ))}
      </div>
    </Panel>
  )
}
