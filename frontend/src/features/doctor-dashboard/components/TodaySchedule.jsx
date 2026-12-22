import { useTranslation } from 'react-i18next'
import { isolate } from '@/i18n'
import { cn } from '@/lib/cn'
import { toMinutes } from '@/lib/schedule'
import { fullName } from '@/lib/people'
import { APPOINTMENT_STATUS, appointmentStatusKey } from '@/lib/status'
import { Badge, Panel } from '@/components/ui'

const LOOKS = {
  done: {
    card: 'bg-dust text-muted',
    tag: 'bg-ink text-bone',
    dot: 'bg-faint',
    time: 'text-faint',
  },
  now: {
    card: 'bg-ember text-ink',
    tag: 'bg-ink text-bone',
    dot: 'bg-ember animate-live',
    time: 'text-ink',
  },
  next: {
    card: 'bg-bone text-ink',
    tag: '',
    dot: 'bg-ink',
    time: 'text-ink',
  },
}

function lookFor(item, nowMinutes) {
  if (item.status === 'completed') return 'done'
  if (
    item.status === 'confirmed' &&
    toMinutes(item.startTime) <= nowMinutes &&
    toMinutes(item.endTime) > nowMinutes
  ) {
    return 'now'
  }
  return 'next'
}

export default function TodaySchedule({ appointments, nowMinutes, busyId, onComplete, className }) {
  const { t } = useTranslation()
  const nextId = appointments.find(
    (item) => item.status === 'confirmed' && toMinutes(item.startTime) > nowMinutes,
  )?.id

  return (
    <Panel aria-labelledby="schedule-title" className={cn('flex min-w-0 flex-col gap-1.5 p-6', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="schedule-title" className="text-xl font-bold">
          {t('doctor.schedule.title')}
        </h2>
        <span className="text-small text-muted">
          {t('doctor.schedule.visits', { count: appointments.length })}
        </span>
      </div>
      {appointments.length === 0 && (
        <p className="rounded-[18px] border-[1.5px] border-dashed border-mist px-4 py-6 text-center text-[0.9375rem] text-stone">
          {t('doctor.schedule.empty')}
        </p>
      )}
      {appointments.map((item) => {
        const look = lookFor(item, nowMinutes)
        const style = LOOKS[look]
        const statusKey = appointmentStatusKey(item)
        const minutesAway = toMinutes(item.startTime) - nowMinutes
        return (
          <div key={item.id} className="flex items-stretch gap-4">
            <span className={cn('w-13 shrink-0 pt-3.5 text-[0.9375rem] font-bold', style.time)}>
              {item.startTime}
            </span>
            <div className="flex w-3.5 shrink-0 flex-col items-center">
              <span className={cn('mt-[18px] size-3 rounded-full', style.dot)} />
              <span className="w-0.5 flex-1 bg-line" />
            </div>
            <div
              className={cn(
                'my-1 flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] px-4 py-3.5',
                style.card,
              )}
            >
              <div className="min-w-0 flex-[1_1_11rem]">
                <p className="truncate font-bold">{fullName(item.patient)}</p>
                <p className="truncate text-small opacity-80">
                  {isolate(item.reason) || t('doctor.visit')}
                  {item.id === nextId &&
                    minutesAway > 0 &&
                    ` · ${t('doctor.schedule.inMinutes', { count: minutesAway })}`}
                </p>
              </div>
              <Badge className={cn('px-2.5 py-1 text-xs', style.tag || APPOINTMENT_STATUS[statusKey].badge)}>
                {look === 'now' ? t('doctor.schedule.now') : t(`common.appointmentStatus.${statusKey}.label`)}
              </Badge>
              {look === 'now' && onComplete && (
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => onComplete(item)}
                  className="min-h-9 rounded-xl border border-current px-3.5 text-small font-semibold disabled:opacity-60"
                >
                  {t('doctor.schedule.done')}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </Panel>
  )
}
