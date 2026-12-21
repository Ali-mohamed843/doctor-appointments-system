import { useState } from 'react'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { errorMessage } from '@/lib/api'
import { formatDayMonth } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Button,
  EmptyState,
  LoadError,
  Modal,
  PageHeader,
  PageLoader,
  PlusIcon,
  Segmented,
} from '@/components/ui'
import { useCancelAppointmentMutation, useGetAppointmentsQuery } from '../appointmentsApi'
import { canChange } from '../changeWindow'
import NextVisitCard from '../components/NextVisitCard'
import PatientAppointmentRow from '../components/PatientAppointmentRow'
import StatusLegend from '../components/StatusLegend'

const TABS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
]

export default function PatientAppointmentsPage() {
  const notify = useToast()
  const [tab, setTab] = useState('upcoming')
  const [toCancel, setToCancel] = useState(null)
  const { data: settings } = useGetSettingsQuery()
  const windowHours = settings?.cancellationWindowHours ?? 24
  const upcoming = useGetAppointmentsQuery({ scope: 'upcoming' })
  const list = useGetAppointmentsQuery({ scope: tab })
  const [cancel, { isLoading: cancelling }] = useCancelAppointmentMutation()

  const next = upcoming.data?.[0]

  const confirmCancel = async () => {
    const result = await cancel(toCancel.id)
    setToCancel(null)
    notify(
      result.error ? errorMessage(result.error) : 'Appointment cancelled.',
      result.error ? 'error' : 'success',
    )
  }

  return (
    <>
      <PageHeader
        title="My appointments"
        actions={
          <Button to="/doctors" size="lg" className="text-base">
            <PlusIcon size={18} strokeWidth={2.6} />
            New appointment
          </Button>
        }
      />

      {next && <NextVisitCard appointment={next} canReschedule={canChange(next, windowHours)} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented options={TABS} value={tab} onChange={setTab} label="Appointment time" />
        <StatusLegend />
      </div>

      {list.isLoading ? (
        <PageLoader label="Loading appointments" />
      ) : list.error ? (
        <LoadError error={list.error} onRetry={list.refetch} />
      ) : list.data.length ? (
        <div className="flex flex-col gap-3.5" role="tabpanel">
          {list.data.map((appointment) => (
            <PatientAppointmentRow
              key={appointment.id}
              appointment={appointment}
              changeable={tab === 'upcoming' && canChange(appointment, windowHours)}
              onCancel={setToCancel}
            />
          ))}
          {tab === 'upcoming' && (
            <p className="text-small text-slate-500">
              You can reschedule or cancel up to {windowHours} hours before a visit.
            </p>
          )}
        </div>
      ) : (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments yet'}
          description={tab === 'upcoming' ? 'Find a doctor and book your first visit.' : undefined}
          action={tab === 'upcoming' && <Button to="/doctors">Find a doctor</Button>}
        />
      )}

      <Modal
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        title="Cancel this appointment?"
        description={
          toCancel &&
          `${doctorName(toCancel.doctor)} · ${formatDayMonth(toCancel.date)} at ${toCancel.startTime}. The slot will be released for other patients.`
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setToCancel(null)}>
            Keep it
          </Button>
          <Button variant="danger" loading={cancelling} onClick={confirmCancel}>
            Cancel appointment
          </Button>
        </div>
      </Modal>
    </>
  )
}
