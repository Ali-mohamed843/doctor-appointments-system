import { useState } from 'react'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { useGetDoctorStatsQuery } from '@/features/availability/availabilityApi'
import { formatDayMonth, today } from '@/lib/dates'
import {
  Alert,
  Button,
  EmptyState,
  LoadError,
  PageHeader,
  PageLoader,
  Panel,
  StatCard,
} from '@/components/ui'
import { useAppointmentActions } from '../useAppointmentActions'
import RequestCard from '../components/RequestCard'
import TodaySchedule from '../components/TodaySchedule'

function currentMinutes() {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

export default function DoctorDashboardPage() {
  const user = useSelector(selectCurrentUser)
  const [nowMinutes] = useState(currentMinutes)
  const stats = useGetDoctorStatsQuery()
  const schedule = useGetAppointmentsQuery({ date: today() })
  const requests = useGetAppointmentsQuery({ scope: 'upcoming', status: 'pending' })
  const { setStatus, busyId } = useAppointmentActions()

  const todays = (schedule.data ?? []).filter((item) => item.status !== 'cancelled')

  return (
    <>
      <PageHeader
        eyebrow={formatDayMonth(today())}
        title={`Welcome back, Dr. ${user.firstName}`}
        actions={
          <Button to="/doctor/availability" variant="secondary" size="lg" className="text-base">
            Edit availability
          </Button>
        }
      />

      {user.status === 'pending' && (
        <Alert tone="warning">
          Your profile is waiting for admin approval. Set your availability now so patients can book you as
          soon as you go live.
        </Alert>
      )}

      {stats.error ? (
        <LoadError error={stats.error} onRetry={stats.refetch} />
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            label="Today"
            value={stats.data?.today ?? '—'}
            caption={
              stats.data?.nextToday ? `appointments · next at ${stats.data.nextToday}` : 'appointments'
            }
          />
          <StatCard
            label="Pending requests"
            value={stats.data?.pending ?? '—'}
            caption="waiting for your answer"
            highlight
          />
          <StatCard
            label="Next 7 days"
            value={stats.data?.weekBooked ?? '—'}
            caption={`booked of ${stats.data?.weekCapacity ?? 0} open slots`}
          />
          <StatCard label="Completed" value={stats.data?.completed ?? '—'} caption="visits since joining" />
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        {schedule.isLoading ? (
          <Panel className="flex-[1_1_21rem] p-6">
            <PageLoader />
          </Panel>
        ) : (
          <TodaySchedule appointments={todays} nowMinutes={nowMinutes} />
        )}

        <Panel className="flex min-w-0 flex-[999_1_26rem] flex-col gap-3.5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[1.1875rem] font-bold">Appointment requests</h2>
            <span className="text-small font-semibold text-slate-500">Approve, reject, or add a note</span>
          </div>
          {requests.isLoading ? (
            <PageLoader />
          ) : requests.error ? (
            <LoadError error={requests.error} onRetry={requests.refetch} />
          ) : requests.data.length ? (
            requests.data.map((appointment) => (
              <RequestCard
                key={appointment.id}
                appointment={appointment}
                busy={busyId === appointment.id}
                onDecide={setStatus}
              />
            ))
          ) : (
            <EmptyState
              title="You're all caught up"
              description="New booking requests will show up here."
              className="p-8"
            />
          )}
        </Panel>
      </div>
    </>
  )
}
