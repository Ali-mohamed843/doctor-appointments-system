import { useTranslation } from 'react-i18next'
import { isolate } from '@/i18n'
import { formatDayNumber, formatMonthShort, today } from '@/lib/dates'
import { fullName } from '@/lib/people'
import { AppointmentBadge, Avatar, Button } from '@/components/ui'

export default function DoctorAppointmentRow({ appointment, busy, onStatus, onNote }) {
  const { t } = useTranslation()
  const { patient, status } = appointment
  const isDue = appointment.date <= today()

  return (
    <article className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-sm border-b border-line px-3 py-5.5 transition duration-250 hover:translate-x-1.5 hover:bg-paper rtl:hover:-translate-x-1.5">
      <div className="w-23 shrink-0 rtl:w-31">
        <p className="font-display text-[1.625rem] leading-none font-bold">
          {formatDayNumber(appointment.date)}{' '}
          <span className="text-lg capitalize">{formatMonthShort(appointment.date).toLowerCase()}</span>
        </p>
        <p className="mt-1 text-sm text-muted">
          {appointment.startTime} – {appointment.endTime}
        </p>
      </div>
      <div className="flex min-w-0 flex-[1_1_13.75rem] items-center gap-3">
        <Avatar person={patient} size="sm" />
        <div className="min-w-0">
          <h3 className="truncate text-[1.0625rem] font-bold">{fullName(patient)}</h3>
          <p className="truncate text-sm text-stone">{isolate(appointment.reason) || t('doctor.visit')}</p>
          {appointment.doctorNote && (
            <p className="mt-2 rounded-[10px] bg-sand px-3 py-2 text-small text-stone">
              {t('doctor.appointments.yourNote', { note: appointment.doctorNote })}
            </p>
          )}
        </div>
      </div>
      <AppointmentBadge appointment={appointment} />
      <div className="flex flex-wrap gap-2">
        {status === 'pending' && (
          <>
            <Button size="sm" disabled={busy} onClick={() => onStatus(appointment, 'confirmed')}>
              {t('doctor.confirm')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => onStatus(appointment, 'cancelled')}
            >
              {t('doctor.decline')}
            </Button>
          </>
        )}
        {status === 'confirmed' && isDue && (
          <Button
            size="sm"
            variant="accent"
            disabled={busy}
            onClick={() => onStatus(appointment, 'completed')}
          >
            {t('doctor.appointments.complete')}
          </Button>
        )}
        {status === 'confirmed' && !isDue && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => onStatus(appointment, 'cancelled')}
          >
            {t('common.actions.cancel')}
          </Button>
        )}
        {status !== 'cancelled' && (
          <Button size="sm" variant="link" onClick={() => onNote(appointment)}>
            {appointment.doctorNote ? t('doctor.note.edit') : t('doctor.note.add')}
          </Button>
        )}
      </div>
    </article>
  )
}
