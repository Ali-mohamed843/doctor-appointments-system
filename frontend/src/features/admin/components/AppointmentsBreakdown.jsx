import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { formatMonthYear } from '@/lib/dates'
import { STATUS_LEGEND } from '@/lib/status'
import { Panel } from '@/components/ui'

const BAR = {
  completed: 'bg-ink',
  confirmed: 'bg-ember',
  pending: 'bg-honey-deep',
  cancelled: 'bg-mist',
}

const ORDER = ['completed', 'confirmed', 'pending', 'cancelled']

export default function AppointmentsBreakdown({ stats, className }) {
  const { t } = useTranslation()
  const statusLabel = (key) => t(`common.appointmentStatus.${key}.label`)
  const total = stats?.monthAppointments ?? 0
  const counts = stats?.byStatus ?? {}
  const label = STATUS_LEGEND.map((key) => `${statusLabel(key)} ${counts[key] ?? 0}`).join(t('common.comma'))
  const share = (key) => (total ? Math.round(((counts[key] ?? 0) / total) * 100) : 0)

  return (
    <Panel aria-labelledby="by-status" className={cn('flex min-w-0 flex-col gap-4.5 p-6', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="by-status" className="text-xl font-bold">
          {t('admin.breakdown.title')}
        </h2>
        <span className="text-small text-muted">
          {stats ? formatMonthYear(`${stats.month}-01`) : '…'} ·{' '}
          {t('admin.breakdown.total', { count: total })}
        </span>
      </div>
      <div role="img" aria-label={label} className="flex h-9 gap-0.5 overflow-hidden rounded-[10px] bg-sand">
        {total > 0 &&
          ORDER.map((key) => (
            <span
              key={key}
              className={cn('origin-left animate-grow-x rtl:origin-right', BAR[key])}
              style={{ flex: counts[key] ?? 0 }}
            />
          ))}
      </div>
      <table className="w-full border-separate border-spacing-0 text-[0.9375rem]">
        <thead>
          <tr>
            <th scope="col" className="w-3/5 pb-2 text-start text-xs font-semibold text-muted">
              {t('admin.breakdown.status')}
            </th>
            <th scope="col" className="w-1/5 pb-2 text-end text-xs font-semibold text-muted">
              {t('admin.breakdown.count')}
            </th>
            <th scope="col" className="w-1/5 pb-2 text-end text-xs font-semibold text-muted">
              {t('admin.breakdown.share')}
            </th>
          </tr>
        </thead>
        <tbody>
          {ORDER.map((key) => (
            <tr key={key}>
              <th scope="row" className="border-t border-sand py-2 text-start font-medium">
                <span className={cn('me-2 inline-block size-2.5 rounded-[3px]', BAR[key])} />
                {statusLabel(key)}
              </th>
              <td className="border-t border-sand py-2 text-end font-bold">{counts[key] ?? 0}</td>
              <td className="border-t border-sand py-2 text-end text-stone">{share(key)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}
