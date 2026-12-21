import { doctorName } from '@/lib/people'
import { AppointmentBadge, Avatar, Button } from '@/components/ui'
import DateTile from './DateTile'

export default function PatientAppointmentRow({ appointment, changeable, onCancel }) {
  const { doctor } = appointment
  return (
    <article className="flex flex-wrap items-center gap-5 rounded-tile border border-slate-200 bg-white p-5">
      <DateTile date={appointment.date} />
      <Avatar person={doctor} />
      <div className="min-w-0 flex-[1_1_13.75rem]">
        <h3 className="text-base font-bold">{doctorName(doctor)}</h3>
        <p className="text-sm text-slate-500">
          {doctor.specialty?.name} · {appointment.startTime} – {appointment.endTime}
        </p>
        {appointment.doctorNote && (
          <p className="mt-2 rounded-[10px] bg-canvas px-3 py-2 text-small text-slate-700">
            Doctor&apos;s note: {appointment.doctorNote}
          </p>
        )}
      </div>
      <AppointmentBadge appointment={appointment} className="px-3 py-1.5 text-small" />
      {changeable && (
        <div className="flex gap-2">
          <Button to={`/doctors/${doctor.id}?reschedule=${appointment.id}`} variant="secondary">
            Reschedule
          </Button>
          <Button variant="danger" onClick={() => onCancel(appointment)}>
            Cancel
          </Button>
        </div>
      )}
    </article>
  )
}
