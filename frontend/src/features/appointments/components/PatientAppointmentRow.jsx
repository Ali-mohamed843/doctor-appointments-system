import { useTranslation } from 'react-i18next'
import { joinDetails, specialtyName } from '@/i18n'
import { formatDayNumber, formatMonthShort } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { Link } from 'react-router'
import { AppointmentBadge } from '@/components/ui'

export default function PatientAppointmentRow({ appointment, changeable, onCancel }) {
  const { t } = useTranslation()
  const { doctor } = appointment
  const meta = joinDetails([specialtyName(doctor.specialty), doctor.clinicName || doctor.location])

  return (
    <article className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-sm border-b border-line px-3 py-5.5 transition duration-250 hover:translate-x-1.5 hover:bg-paper motion-reduce:hover:translate-x-0 rtl:hover:-translate-x-1.5">
      <div className="w-23 shrink-0 rtl:w-31">
        <p className="font-display text-[1.625rem] leading-none font-bold">
          {formatDayNumber(appointment.date)}{' '}
          <span className="capitalize rtl:text-lg">{formatMonthShort(appointment.date).toLowerCase()}</span>
        </p>
        <p className="mt-1 text-sm text-muted">{appointment.startTime}</p>
      </div>
      <div className="min-w-0 flex-[1_1_13.75rem]">
        <h3 className="text-[1.0625rem] font-bold">{doctorName(doctor)}</h3>
        {meta && <p className="text-sm text-stone">{meta}</p>}
        {appointment.doctorNote && (
          <p className="mt-2 rounded-xl border border-line bg-bone px-3 py-2 text-small text-stone">
            {t('visits.doctorNote', { note: appointment.doctorNote })}
          </p>
        )}
      </div>
      <AppointmentBadge appointment={appointment} />
      {changeable ? (
        <div className="flex gap-4 text-sm font-semibold">
          <Link
            to={`/doctors/${doctor.id}?reschedule=${appointment.id}`}
            className="underline underline-offset-4"
          >
            {t('visits.reschedule')}
          </Link>
          <button
            type="button"
            onClick={() => onCancel(appointment)}
            className="underline underline-offset-4 hover:text-rose-700"
          >
            {t('common.actions.cancel')}
          </button>
        </div>
      ) : (
        appointment.status !== 'pending' &&
        appointment.status !== 'confirmed' && (
          <Link to={`/doctors/${doctor.id}`} className="text-sm font-semibold underline underline-offset-4">
            {t('visits.bookAgain')}
          </Link>
        )
      )}
    </article>
  )
}
