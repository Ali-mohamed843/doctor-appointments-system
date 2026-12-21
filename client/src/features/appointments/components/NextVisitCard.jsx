import { describeDistance, formatDayNumber, formatMonthShort, formatWeekdayShort } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { APPOINTMENT_STATUS } from '@/lib/status'
import { Button } from '@/components/ui'

export default function NextVisitCard({ appointment, canReschedule }) {
  const { doctor } = appointment
  return (
    <section className="relative flex flex-wrap items-center gap-7 overflow-hidden rounded-hero bg-brand-700 p-7 text-white">
      <svg
        aria-hidden="true"
        className="absolute -top-15 -right-10"
        width="300"
        height="300"
        viewBox="0 0 300 300"
      >
        <circle cx="150" cy="150" r="140" fill="none" stroke="var(--color-brand-500)" strokeWidth="28" />
      </svg>
      <div className="relative flex h-25 w-23 flex-col items-center justify-center rounded-[1.375rem] bg-white text-brand-700">
        <span className="text-small font-bold uppercase">{formatWeekdayShort(appointment.date)}</span>
        <span className="text-4xl leading-none font-extrabold">{formatDayNumber(appointment.date)}</span>
        <span className="text-small font-bold">{formatMonthShort(appointment.date)}</span>
      </div>
      <div className="relative flex flex-[1_1_16rem] flex-col gap-2">
        <span className="text-small font-bold tracking-[0.08em] text-brand-100 uppercase">
          Next visit · {describeDistance(appointment.date)}
        </span>
        <span className="text-2xl font-extrabold tracking-tight">
          {doctorName(doctor)} · {doctor.specialty?.name}
        </span>
        <span className="text-brand-100">
          {appointment.startTime} – {appointment.endTime}
          {doctor.location && ` · ${doctor.location}`}
        </span>
      </div>
      <div className="relative flex flex-wrap gap-2.5">
        <span className="flex items-center gap-2 rounded-control bg-brand-800 px-3.5 py-2.5 text-sm font-bold text-brand-100">
          <span className="size-2 rounded-full bg-brand-400" />
          {APPOINTMENT_STATUS[appointment.status].label}
        </span>
        {canReschedule && (
          <Button
            to={`/doctors/${doctor.id}?reschedule=${appointment.id}`}
            variant="inverse"
            className="text-ink"
          >
            Reschedule
          </Button>
        )}
      </div>
    </section>
  )
}
