import { cn } from '@/lib/cn'
import { formatMonthYear } from '@/lib/dates'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { Panel } from '@/components/ui'

const BAR = {
  completed: 'bg-ink',
  confirmed: 'bg-ember',
  pending: 'bg-honey-deep',
  cancelled: 'bg-mist',
}

const ORDER = ['completed', 'confirmed', 'pending', 'cancelled']

export default function AppointmentsBreakdown({ stats, className }) {
  const total = stats?.monthAppointments ?? 0
  const counts = stats?.byStatus ?? {}
  const label = STATUS_LEGEND.map((key) => `${APPOINTMENT_STATUS[key].label} ${counts[key] ?? 0}`).join(', ')
  const share = (key) => (total ? Math.round(((counts[key] ?? 0) / total) * 100) : 0)

  return (
    <Panel aria-labelledby="by-status" className={cn('flex min-w-0 flex-col gap-4.5 p-6', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="by-status" className="text-xl font-bold">
          By status
        </h2>
        <span className="text-small text-muted">
          {stats ? formatMonthYear(`${stats.month}-01`) : '…'} · {total} total
        </span>
      </div>
      <div role="img" aria-label={label} className="flex h-9 gap-0.5 overflow-hidden rounded-[10px] bg-sand">
        {total > 0 &&
          ORDER.map((key) => (
            <span
              key={key}
              className={cn('origin-left animate-grow-x', BAR[key])}
              style={{ flex: counts[key] ?? 0 }}
            />
          ))}
      </div>
      <table className="w-full border-separate border-spacing-0 text-[0.9375rem]">
        <thead>
          <tr>
            <th scope="col" className="w-3/5 pb-2 text-left text-xs font-semibold text-muted">
              Status
            </th>
            <th scope="col" className="w-1/5 pb-2 text-right text-xs font-semibold text-muted">
              Count
            </th>
            <th scope="col" className="w-1/5 pb-2 text-right text-xs font-semibold text-muted">
              Share
            </th>
          </tr>
        </thead>
        <tbody>
          {ORDER.map((key) => (
            <tr key={key}>
              <th scope="row" className="border-t border-sand py-2 text-left font-medium">
                <span className={cn('mr-2 inline-block size-2.5 rounded-[3px]', BAR[key])} />
                {APPOINTMENT_STATUS[key].label}
              </th>
              <td className="border-t border-sand py-2 text-right font-bold">{counts[key] ?? 0}</td>
              <td className="border-t border-sand py-2 text-right text-stone">{share(key)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}
