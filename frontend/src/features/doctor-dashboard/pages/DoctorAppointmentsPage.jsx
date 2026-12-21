import { useState } from 'react'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { cn } from '@/lib/cn'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { EmptyState, LoadError, PageHeader, PageLoader, Segmented } from '@/components/ui'
import { useAppointmentActions } from '../useAppointmentActions'
import DoctorAppointmentRow from '../components/DoctorAppointmentRow'
import NoteModal from '../components/NoteModal'

const VIEWS = {
  pending: {
    label: 'Requests',
    params: { scope: 'upcoming', status: 'pending' },
    empty: 'No pending requests',
  },
  upcoming: { label: 'Upcoming', params: { scope: 'upcoming' }, empty: 'Nothing booked yet' },
  past: { label: 'Past', params: { scope: 'past' }, empty: 'No past appointments' },
}

export default function DoctorAppointmentsPage() {
  const [view, setView] = useState('upcoming')
  const [noteFor, setNoteFor] = useState(null)
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(VIEWS[view].params)
  const { setStatus, busyId } = useAppointmentActions()

  return (
    <>
      <PageHeader
        eyebrow="Your workspace"
        title="Appointments"
        description="Confirm requests, complete visits and leave notes for patients."
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Appointment view"
          value={view}
          onChange={setView}
          options={Object.entries(VIEWS).map(([value, option]) => ({ value, label: option.label }))}
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-small text-stone">
          {STATUS_LEGEND.map((key) => (
            <span key={key} className="flex items-center gap-2">
              <span className={cn('size-2.5 rounded-full', APPOINTMENT_STATUS[key].dot)} />
              {APPOINTMENT_STATUS[key].label}
            </span>
          ))}
        </div>
      </div>
      {isLoading ? (
        <PageLoader label="Loading appointments" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length ? (
        <div className="flex flex-col border-t border-ink" role="tabpanel">
          {data.map((appointment) => (
            <DoctorAppointmentRow
              key={appointment.id}
              appointment={appointment}
              busy={busyId === appointment.id}
              onStatus={(item, status) => setStatus(item, status)}
              onNote={setNoteFor}
            />
          ))}
        </div>
      ) : (
        <EmptyState title={VIEWS[view].empty} />
      )}
      <NoteModal appointment={noteFor} onClose={() => setNoteFor(null)} />
    </>
  )
}
