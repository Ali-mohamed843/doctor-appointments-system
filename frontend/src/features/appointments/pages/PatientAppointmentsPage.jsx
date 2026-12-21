import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { errorMessage } from '@/lib/api'
import { formatDayMonth } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Button, EmptyState, LoadError, Modal, PageLoader, Panel, PlusIcon, Segmented } from '@/components/ui'
import { useCancelAppointmentMutation, useGetAppointmentsQuery } from '../appointmentsApi'
import { canChange } from '../changeWindow'
import NextVisitCard from '../components/NextVisitCard'
import PatientAppointmentRow from '../components/PatientAppointmentRow'
import StatusMeaningCard from '../components/StatusMeaningCard'

export default function PatientAppointmentsPage() {
  const notify = useToast()
  const user = useSelector(selectCurrentUser)
  const [tab, setTab] = useState('upcoming')
  const [toCancel, setToCancel] = useState(null)
  const { data: settings } = useGetSettingsQuery()
  const windowHours = settings?.cancellationWindowHours ?? 24
  const upcoming = useGetAppointmentsQuery({ scope: 'upcoming' })
  const past = useGetAppointmentsQuery({ scope: 'past' })
  const list = tab === 'upcoming' ? upcoming : past
  const [cancel, { isLoading: cancelling }] = useCancelAppointmentMutation()

  const next = upcoming.data?.[0]
  const tabs = [
    { value: 'upcoming', label: 'Upcoming', count: upcoming.data?.length },
    { value: 'past', label: 'Past', count: past.data?.length },
  ]

  const confirmCancel = async () => {
    const result = await cancel(toCancel.id)
    setToCancel(null)
    notify(
      result.error ? errorMessage(result.error) : 'Appointment cancelled.',
      result.error ? 'error' : 'success',
    )
  }

  const details = [
    { label: 'Name', value: fullName(user) },
    { label: 'Email', value: user?.email },
    { label: 'Phone', value: user?.phone },
  ].filter((item) => item.value)

  return (
    <div className="mx-auto flex w-full max-w-[77.5rem] flex-col gap-10 px-6 pt-14 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="animate-rise font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.045em]">
          Hi {user?.firstName} — here&apos;s
          <br />
          what&apos;s coming up.
        </h1>
        <Button to="/doctors" size="lg" className="nudge">
          <PlusIcon size={18} strokeWidth={2.6} />
          Book a visit
        </Button>
      </div>

      {next && (
        <NextVisitCard
          appointment={next}
          canReschedule={canChange(next, windowHours)}
          onCancel={setToCancel}
        />
      )}

      <div className="flex flex-wrap items-start gap-10">
        <section className="flex min-w-0 flex-[999_1_35rem] flex-col gap-5">
          <Segmented options={tabs} value={tab} onChange={setTab} label="Visits" />

          {list.isLoading ? (
            <PageLoader label="Loading appointments" />
          ) : list.error ? (
            <LoadError error={list.error} onRetry={list.refetch} />
          ) : list.data.length ? (
            <div className="flex flex-col border-t border-ink" role="tabpanel">
              {list.data.map((appointment) => (
                <PatientAppointmentRow
                  key={appointment.id}
                  appointment={appointment}
                  changeable={tab === 'upcoming' && canChange(appointment, windowHours)}
                  onCancel={setToCancel}
                />
              ))}
              {tab === 'upcoming' && (
                <p className="pt-4 text-sm text-muted">
                  You can reschedule or cancel up to {windowHours} hours before a visit.
                </p>
              )}
            </div>
          ) : (
            <EmptyState
              title={tab === 'upcoming' ? 'No upcoming visits' : 'No past visits yet'}
              description={tab === 'upcoming' ? 'Find a doctor and book your first visit.' : undefined}
              action={
                tab === 'upcoming' && (
                  <Button to="/doctors" variant="accent" size="lg">
                    Find a doctor
                  </Button>
                )
              }
            />
          )}
        </section>

        <aside className="flex flex-[1_1_18.75rem] flex-col gap-4">
          <Panel className="flex flex-col gap-3.5 p-6">
            <h2 className="text-lg font-bold">Your details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[0.9375rem]">
              {details.map((item) => (
                <div key={item.label} className="contents">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="min-w-0 truncate">{item.value}</dd>
                </div>
              ))}
            </dl>
            <Link to="/profile" className="self-start font-semibold underline underline-offset-4">
              Edit profile
            </Link>
          </Panel>
          <StatusMeaningCard />
        </aside>
      </div>

      <Modal
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        title="Cancel this visit?"
        description={
          toCancel &&
          `${doctorName(toCancel.doctor)} · ${formatDayMonth(toCancel.date)} at ${toCancel.startTime}. The slot will be released for other patients.`
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setToCancel(null)}>
            Keep it
          </Button>
          <Button variant="danger" loading={cancelling} onClick={confirmCancel}>
            Cancel visit
          </Button>
        </div>
      </Modal>
    </div>
  )
}
