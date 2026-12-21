import { useState } from 'react'
import { formatRelativeDay } from '@/lib/dates'
import { fullName } from '@/lib/people'
import { Avatar, Button } from '@/components/ui'

export default function RequestCard({ appointment, busy, onDecide }) {
  const [note, setNote] = useState('')
  const patient = appointment.patient

  return (
    <article className="flex animate-slide flex-col gap-3 rounded-[22px] border border-line bg-paper p-4.5">
      <div className="flex items-center gap-3">
        <Avatar person={patient} size="sm" tone="bg-honey text-honey-ink" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{fullName(patient)}</p>
          <p className="text-small text-muted">
            {formatRelativeDay(appointment.date)} · {appointment.startTime}
          </p>
        </div>
      </div>
      {appointment.reason && <p className="text-sm text-stone">&ldquo;{appointment.reason}&rdquo;</p>}
      <label className="flex">
        <span className="sr-only">Note for {fullName(patient)}</span>
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
          placeholder="Add a note for the patient (optional)"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-bone px-3.5 text-sm outline-none placeholder:text-faint focus:border-ink"
        />
      </label>
      <div className="flex gap-2">
        <Button className="flex-1" disabled={busy} onClick={() => onDecide(appointment, 'confirmed', note)}>
          Confirm
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          disabled={busy}
          onClick={() => onDecide(appointment, 'cancelled', note)}
        >
          Decline
        </Button>
      </div>
    </article>
  )
}
