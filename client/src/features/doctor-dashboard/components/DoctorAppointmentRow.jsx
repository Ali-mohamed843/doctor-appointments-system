import { DateTile } from '@/features/appointments/components'
import { today } from '@/lib/dates'
import { fullName } from '@/lib/people'
import { AppointmentBadge, Avatar, Button } from '@/components/ui'

export default function DoctorAppointmentRow({ appointment, busy, onStatus, onNote }) {
  const { patient, status } = appointment
  const isDue = appointment.date <= today()

  return (
    <article className="flex flex-wrap items-center gap-5 rounded-tile border border-slate-200 bg-white p-5">
      <DateTile date={appointment.date} />
      <Avatar person={patient} />
      <div className="min-w-0 flex-[1_1_13.75rem]">
        <h3 className="text-base font-bold">{fullName(patient)}</h3>
        <p className="text-sm text-slate-500">
          {appointment.startTime} – {appointment.endTime}
          {appointment.reason && ` · ${appointment.reason}`}
        </p>
        {appointment.doctorNote && (
          <p className="mt-2 rounded-[10px] bg-canvas px-3 py-2 text-small text-slate-700">
            Your note: {appointment.doctorNote}
          </p>
        )}
      </div>
      <AppointmentBadge appointment={appointment} className="px-3 py-1.5 text-small" />
      <div className="flex flex-wrap gap-2">
        {status === 'pending' && (
          <>
            <Button variant="danger" disabled={busy} onClick={() => onStatus(appointment, 'cancelled')}>
              Reject
            </Button>
            <Button disabled={busy} onClick={() => onStatus(appointment, 'confirmed')}>
              Approve
            </Button>
          </>
        )}
        {status === 'confirmed' && isDue && (
          <Button disabled={busy} onClick={() => onStatus(appointment, 'completed')}>
            Mark completed
          </Button>
        )}
        {status === 'confirmed' && !isDue && (
          <Button variant="danger" disabled={busy} onClick={() => onStatus(appointment, 'cancelled')}>
            Cancel
          </Button>
        )}
        {status !== 'cancelled' && (
          <Button variant="secondary" onClick={() => onNote(appointment)}>
            {appointment.doctorNote ? 'Edit note' : 'Add note'}
          </Button>
        )}
      </div>
    </article>
  )
}
