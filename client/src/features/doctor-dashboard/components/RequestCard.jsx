import { useState } from 'react'
import { formatRelativeDay } from '@/lib/dates'
import { fullName } from '@/lib/people'
import { AppointmentBadge, Avatar, Button } from '@/components/ui'

export default function RequestCard({ appointment, busy, onDecide }) {
  const [note, setNote] = useState('')
  const patient = appointment.patient

  return (
    <div className="flex flex-col gap-3 rounded-[1.25rem] border border-slate-200 p-4">
      <div className="flex flex-wrap items-center gap-3.5">
        <Avatar person={patient} size="sm" tone="bg-slate-100 text-slate-700" className="size-11" />
        <div className="min-w-0 flex-[1_1_10rem]">
          <p className="font-bold">{fullName(patient)}</p>
          <p className="text-small text-slate-500">
            {formatRelativeDay(appointment.date)} · {appointment.startTime}
            {appointment.reason && ` · ${appointment.reason}`}
          </p>
        </div>
        <AppointmentBadge appointment={appointment} />
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="flex flex-[1_1_12.5rem]">
          <span className="sr-only">Note for {fullName(patient)}</span>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            placeholder="Add a note for the patient (optional)"
            className="min-h-11 min-w-0 flex-1 rounded-control border border-slate-300 px-3.5 text-sm outline-none focus:border-brand-700 focus:ring-4 focus:ring-brand-100"
          />
        </label>
        <Button variant="danger" disabled={busy} onClick={() => onDecide(appointment, 'cancelled', note)}>
          Reject
        </Button>
        <Button disabled={busy} onClick={() => onDecide(appointment, 'confirmed', note)}>
          Approve
        </Button>
      </div>
    </div>
  )
}
