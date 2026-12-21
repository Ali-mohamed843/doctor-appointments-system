import { cn } from '@/lib/cn'
import { toMinutes } from '@/lib/schedule'
import { fullName } from '@/lib/people'
import { AppointmentBadge, Panel } from '@/components/ui'

export default function TodaySchedule({ appointments, nowMinutes }) {
  const nextId = appointments.find(
    (item) => item.status === 'confirmed' && toMinutes(item.endTime) > nowMinutes,
  )?.id

  return (
    <Panel className="flex min-w-0 flex-[1_1_21rem] flex-col gap-1.5 p-6">
      <h2 className="mb-3 text-[1.1875rem] font-bold">Today&apos;s schedule</h2>
      {appointments.length === 0 && <p className="text-sm text-slate-500">No visits booked for today.</p>}
      {appointments.map((item) => {
        const isNext = item.id === nextId
        const minutesAway = toMinutes(item.startTime) - nowMinutes
        return (
          <div
            key={item.id}
            className={cn(
              'flex gap-4',
              isNext
                ? '-mx-3.5 my-1 rounded-2xl border border-brand-200 bg-brand-50 px-3.5 py-3'
                : 'border-b border-slate-100 py-3 last:border-0',
              item.status === 'completed' && 'opacity-60',
            )}
          >
            <span
              className={cn('w-13 font-bold', isNext ? 'font-extrabold text-brand-700' : 'text-slate-500')}
            >
              {item.startTime}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{fullName(item.patient)}</p>
              <p className={cn('text-small', isNext ? 'text-brand-800' : 'text-slate-500')}>
                {item.reason || 'Visit'}
                {isNext && minutesAway > 0 && ` · in ${minutesAway} min`}
              </p>
            </div>
            <AppointmentBadge appointment={item} className="self-center" />
          </div>
        )
      })}
    </Panel>
  )
}
