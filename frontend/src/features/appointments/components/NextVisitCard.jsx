import { useTranslation } from 'react-i18next'
import { joinDetails, joinPlace, specialtyName } from '@/i18n'
import { describeDistance, formatDayNumber, formatMonthShort, formatWeekdayShort } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { Button } from '@/components/ui'

export default function NextVisitCard({ appointment, canReschedule, onCancel }) {
  const { t } = useTranslation()
  const { doctor } = appointment
  const place = joinPlace([doctor.clinicName, doctor.location])
  const details = [specialtyName(doctor.specialty), place].filter(Boolean)

  return (
    <section
      aria-label={t('visits.next')}
      className="relative flex animate-rise flex-wrap items-center gap-8 overflow-hidden rounded-hero bg-ember p-7 text-ink sm:p-9"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute -end-22 -top-22 size-90 animate-spin-slow opacity-35"
      >
        <circle cx="50" cy="50" r="44" fill="none" stroke="#17120E" strokeWidth="0.6" strokeDasharray="2 3" />
        <circle cx="50" cy="50" r="32" fill="none" stroke="#17120E" strokeWidth="0.6" />
      </svg>
      <div className="relative flex size-33 flex-col items-center justify-center rounded-[2rem] bg-ink text-bone">
        <span className="text-sm font-bold tracking-[0.1em] text-ember uppercase">
          {formatWeekdayShort(appointment.date)}
        </span>
        <span className="font-display text-[3.5rem] leading-none font-extrabold">
          {formatDayNumber(appointment.date)}
        </span>
        <span className="text-sm capitalize">{formatMonthShort(appointment.date).toLowerCase()}</span>
      </div>
      <div className="relative flex min-w-0 flex-[1_1_20rem] flex-col gap-2">
        <span className="self-start rounded-full bg-ink px-3 py-1.5 text-small font-bold text-bone">
          {t(`common.appointmentStatus.${appointment.status}.label`)} · {describeDistance(appointment.date)}
        </span>
        <p className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] leading-[1.05] font-bold">
          {t('visits.with', { time: appointment.startTime, doctor: doctorName(doctor) })}
        </p>
        {details.length > 0 && <p className="text-base">{joinDetails(details)}</p>}
      </div>
      {canReschedule && (
        <div className="relative flex flex-wrap gap-2.5">
          <Button to={`/doctors/${doctor.id}?reschedule=${appointment.id}`} size="xl">
            {t('visits.reschedule')}
          </Button>
          {onCancel && (
            <Button variant="secondary" size="xl" onClick={() => onCancel(appointment)}>
              {t('visits.cancelVisit')}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
