import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { formatDayMonth, formatDayNumber, formatWeekdayShort } from '@/lib/dates'
import { APPOINTMENT_STATUS } from '@/lib/status'
import { Panel } from '@/components/ui'

const STACK = ['pending', 'confirmed']
const LEGEND = ['confirmed', 'pending']

const visitsOn = (day) => day.pending + day.confirmed

export default function WeekAhead({ week = [], selected, onSelect, className }) {
  const { t } = useTranslation()
  const total = week.reduce((sum, day) => sum + visitsOn(day), 0)
  const waiting = week.reduce((sum, day) => sum + day.pending, 0)
  const busiest = Math.max(1, ...week.map(visitsOn))

  const summary = () => {
    if (total === 0) return t('admin.week.empty')
    if (waiting === 0) return t('admin.week.allConfirmed')
    return t('admin.week.waiting', { count: waiting })
  }

  return (
    <Panel aria-labelledby="week-ahead" className={cn('flex min-w-0 flex-col gap-4 p-6', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="week-ahead" className="text-xl font-bold">
          {t('admin.week.title')}
        </h2>
        <span className="text-small text-muted">
          {week.length ? t('admin.week.total', { count: total }) : '…'}
        </span>
      </div>
      <div className="grid min-h-46 flex-1 grid-cols-7 gap-1">
        {week.map((day, index) => {
          const active = day.date === selected
          const visits = visitsOn(day)
          return (
            <button
              key={day.date}
              type="button"
              aria-pressed={active}
              aria-label={t('admin.week.day', {
                day: formatDayMonth(day.date),
                confirmed: day.confirmed,
                pending: day.pending,
              })}
              onClick={() => onSelect(active ? '' : day.date)}
              className={cn(
                'flex min-w-0 flex-col items-center gap-1 rounded-2xl py-2.5 transition-colors',
                active ? 'bg-ink text-bone' : 'hover:bg-bone',
              )}
            >
              <span className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-sm font-bold">{visits}</span>
                {visits > 0 ? (
                  <span
                    className="flex w-7 max-w-4/5 origin-bottom animate-grow-y flex-col gap-0.5 overflow-hidden rounded-lg"
                    style={{ height: `${(visits / busiest) * 6}rem`, animationDelay: `${index * 0.05}s` }}
                  >
                    {STACK.filter((status) => day[status] > 0).map((status) => (
                      <span
                        key={status}
                        className={cn('min-h-1', APPOINTMENT_STATUS[status].dot)}
                        style={{ flex: day[status] }}
                      />
                    ))}
                  </span>
                ) : (
                  <span className="h-1 w-7 max-w-4/5 rounded-full bg-mist" />
                )}
              </span>
              <span className="text-xs font-semibold max-sm:rtl:text-[0.625rem]">
                {index === 0 ? t('common.dates.today') : formatWeekdayShort(day.date)}
              </span>
              <span className="text-[0.9375rem] font-bold">{formatDayNumber(day.date)}</span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-sand pt-3 text-small">
        <p className="font-semibold">{week.length > 0 && summary()}</p>
        <ul className="flex gap-4 text-stone">
          {LEGEND.map((status) => (
            <li key={status} className="flex items-center gap-2">
              <span className={cn('size-2.5 rounded-[3px]', APPOINTMENT_STATUS[status].dot)} />
              {t(`common.appointmentStatus.${status}.label`)}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
