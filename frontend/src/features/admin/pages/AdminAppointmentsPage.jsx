import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { isolate, specialtyName } from '@/i18n'
import { formatDayMonth, formatShortDate } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import {
  AppointmentBadge,
  Button,
  EmptyState,
  LoadError,
  PageHeader,
  PageLoader,
  Segmented,
} from '@/components/ui'
import { STATUS_LEGEND } from '@/lib/status'
import { useGetAdminStatsQuery } from '../adminApi'
import AppointmentsBreakdown from '../components/AppointmentsBreakdown'
import WeekAhead from '../components/WeekAhead'

const HEAD =
  'border-b border-line px-3 py-3.5 text-start text-xs font-bold tracking-[0.08em] text-muted uppercase'
const CELL = 'border-b border-sand px-3 py-3'

function listParams(status, day) {
  if (status) return day ? { status, date: day } : { status }
  return day ? { scope: 'upcoming', date: day } : {}
}

export default function AdminAppointmentsPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState('')
  const [day, setDay] = useState('')
  const { data: stats } = useGetAdminStatsQuery()
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(listParams(status, day))

  const filters = [
    { value: '', label: t('admin.appointments.any') },
    ...STATUS_LEGEND.map((value) => ({ value, label: t(`common.appointmentStatus.${value}.label`) })),
  ]

  return (
    <>
      <PageHeader
        eyebrow={t('admin.eyebrow')}
        title={t('admin.appointments.title')}
        description={t('admin.appointments.description')}
      />
      <div className="flex flex-wrap items-stretch gap-6">
        <AppointmentsBreakdown stats={stats} className="flex-[1_1_22rem]" />
        <WeekAhead week={stats?.week} selected={day} onSelect={setDay} className="flex-[1_1_22rem]" />
      </div>
      <section aria-labelledby="bookings" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-h-11 flex-wrap items-center gap-3">
            <h2 id="bookings" aria-live="polite" className="text-xl font-bold">
              {day ? formatDayMonth(day) : t('admin.appointments.all')}
            </h2>
            {day && (
              <Button variant="secondary" size="sm" onClick={() => setDay('')}>
                {t('admin.appointments.showAll')}
              </Button>
            )}
          </div>
          <Segmented
            variant="compact"
            label={t('admin.appointments.filter')}
            value={status}
            onChange={setStatus}
            options={filters}
          />
        </div>
        {isLoading ? (
          <PageLoader />
        ) : error ? (
          <LoadError error={error} onRetry={refetch} />
        ) : data.length ? (
          <div className="overflow-x-auto rounded-3xl border border-line bg-paper">
            <table className="w-full min-w-[45rem] border-separate border-spacing-0 text-[0.9375rem]">
              <thead>
                <tr>
                  <th scope="col" className={`${HEAD} ps-5`}>
                    {t('admin.appointments.when')}
                  </th>
                  <th scope="col" className={HEAD}>
                    {t('common.roles.patient')}
                  </th>
                  <th scope="col" className={HEAD}>
                    {t('common.roles.doctor')}
                  </th>
                  <th scope="col" className={HEAD}>
                    {t('admin.appointments.reason')}
                  </th>
                  <th scope="col" className={`${HEAD} pe-5`}>
                    {t('admin.breakdown.status')}
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:hover>*]:bg-bone/60 [&_tr:last-child>*]:border-0">
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className={`${CELL} ps-5 font-semibold whitespace-nowrap`}>
                      {formatShortDate(item.date)} · {item.startTime}
                    </td>
                    <td className={CELL}>{fullName(item.patient)}</td>
                    <td className={CELL}>
                      <p className="font-semibold">{doctorName(item.doctor)}</p>
                      <p className="text-small text-muted">{specialtyName(item.doctor?.specialty)}</p>
                    </td>
                    <td className={`${CELL} text-stone`}>{isolate(item.reason) || '—'}</td>
                    <td className={`${CELL} pe-5`}>
                      <AppointmentBadge appointment={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={t(day ? 'admin.appointments.emptyDay' : 'admin.appointments.empty')} />
        )}
      </section>
    </>
  )
}
