import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { useGetDoctorStatsQuery } from '@/features/availability/availabilityApi'
import { formatDayMonth, greeting, today } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { Alert, Button, LoadError, PageHeader, PageLoader, Panel, StatCard } from '@/components/ui'
import { useAppointmentActions } from '../useAppointmentActions'
import RequestCard from '../components/RequestCard'
import TodaySchedule from '../components/TodaySchedule'

function currentMinutes() {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

function BookedTile({ booked, capacity }) {
  const { t } = useTranslation()
  const share = capacity ? Math.min(100, Math.round((booked / capacity) * 100)) : 0
  return (
    <StatCard
      label={t('doctor.today.booked')}
      value={booked ?? '—'}
      suffix={capacity !== undefined ? `/ ${capacity}` : undefined}
      className="stagger-2"
    >
      <div className="h-1.5 rounded-full bg-sand">
        <div
          className="h-full origin-left animate-grow-x rounded-full bg-ink rtl:origin-right"
          style={{ width: `${share}%` }}
        />
      </div>
    </StatCard>
  )
}

export default function DoctorDashboardPage() {
  const { t } = useTranslation()
  const user = useSelector(selectCurrentUser)
  const [nowMinutes] = useState(currentMinutes)
  const stats = useGetDoctorStatsQuery()
  const schedule = useGetAppointmentsQuery({ date: today() })
  const requests = useGetAppointmentsQuery({ scope: 'upcoming', status: 'pending' })
  const { setStatus, busyId } = useAppointmentActions()

  const todays = (schedule.data ?? []).filter((item) => item.status !== 'cancelled')
  const doneToday = todays.filter((item) => item.status === 'completed').length
  const pendingCount = requests.data?.length ?? stats.data?.pending ?? 0

  return (
    <>
      <PageHeader
        eyebrow={formatDayMonth(today())}
        title={t('doctor.today.title', {
          greeting: greeting(),
          doctor: doctorName({ firstName: user.firstName }),
        })}
        actions={<Button to="/doctor/availability">{t('doctor.today.timeOff')}</Button>}
      />

      {user.status === 'pending' && <Alert tone="warning">{t('doctor.today.approval')}</Alert>}

      {stats.error ? (
        <LoadError error={stats.error} onRetry={stats.refetch} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
          <StatCard
            tone="ember"
            label={t('doctor.today.visits')}
            value={stats.data?.today ?? '—'}
            caption={[
              t('doctor.today.done', { count: doneToday }),
              stats.data?.nextToday && t('doctor.today.nextAt', { time: stats.data.nextToday }),
            ]
              .filter(Boolean)
              .join(' · ')}
          />
          <StatCard
            label={t('doctor.today.waiting')}
            value={stats.data?.pending ?? '—'}
            caption={t('doctor.today.answer')}
            className="stagger-1"
          />
          <BookedTile booked={stats.data?.weekBooked} capacity={stats.data?.weekCapacity} />
          <StatCard
            tone="ink"
            label={t('doctor.today.completed')}
            value={stats.data?.completed ?? '—'}
            caption={t('doctor.today.since')}
            className="stagger-3"
          />
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        {schedule.isLoading ? (
          <Panel className="flex-[999_1_28.75rem] p-6">
            <PageLoader />
          </Panel>
        ) : (
          <TodaySchedule
            appointments={todays}
            nowMinutes={nowMinutes}
            busyId={busyId}
            onComplete={(item) => setStatus(item, 'completed')}
            className="flex-[999_1_28.75rem]"
          />
        )}

        <section aria-labelledby="requests-title" className="flex min-w-0 flex-[1_1_18.75rem] flex-col gap-3">
          <h2 id="requests-title" className="text-xl font-bold">
            {t('doctor.today.requests')} <span className="text-ember-deep">· {pendingCount}</span>
          </h2>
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
            <div className="animate-slide rounded-[22px] bg-ember p-6 text-[1.0625rem] font-bold">
              {t('doctor.today.caughtUp')}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
