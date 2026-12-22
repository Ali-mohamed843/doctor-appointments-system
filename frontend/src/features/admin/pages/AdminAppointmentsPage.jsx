import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { isolate, specialtyName } from '@/i18n'
import { formatShortDate } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { AppointmentBadge, EmptyState, LoadError, PageHeader, PageLoader, Segmented } from '@/components/ui'
import { STATUS_LEGEND } from '@/lib/status'
import { useGetAdminStatsQuery } from '../adminApi'
import AppointmentsBreakdown from '../components/AppointmentsBreakdown'

const HEAD =
  'border-b border-line px-3 py-3.5 text-start text-xs font-bold tracking-[0.08em] text-muted uppercase'
const CELL = 'border-b border-sand px-3 py-3'

export default function AdminAppointmentsPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState('')
  const { data: stats } = useGetAdminStatsQuery()
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(status ? { status } : {})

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
      <AppointmentsBreakdown stats={stats} className="max-w-xl" />
      <section aria-labelledby="bookings" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="bookings" className="text-xl font-bold">
            {t('admin.appointments.all')}
          </h2>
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
          <EmptyState title={t('admin.appointments.empty')} />
        )}
      </section>
    </>
  )
}
