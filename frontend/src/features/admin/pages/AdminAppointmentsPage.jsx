import { useState } from 'react'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { formatShortDate } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { AppointmentBadge, EmptyState, LoadError, PageHeader, PageLoader, Segmented } from '@/components/ui'
import { useGetAdminStatsQuery } from '../adminApi'
import AppointmentsBreakdown from '../components/AppointmentsBreakdown'

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const HEAD =
  'border-b border-line px-3 py-3.5 text-left text-xs font-bold tracking-[0.08em] text-muted uppercase'
const CELL = 'border-b border-sand px-3 py-3'

export default function AdminAppointmentsPage() {
  const [status, setStatus] = useState('')
  const { data: stats } = useGetAdminStatsQuery()
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(status ? { status } : {})

  return (
    <>
      <PageHeader eyebrow="Admin" title="Appointments" description="Every booking across all doctors." />
      <AppointmentsBreakdown stats={stats} className="max-w-xl" />
      <section aria-labelledby="bookings" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="bookings" className="text-xl font-bold">
            All bookings
          </h2>
          <Segmented
            variant="compact"
            label="Filter by status"
            value={status}
            onChange={setStatus}
            options={FILTERS}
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
                  <th scope="col" className={`${HEAD} pl-5`}>
                    When
                  </th>
                  <th scope="col" className={HEAD}>
                    Patient
                  </th>
                  <th scope="col" className={HEAD}>
                    Doctor
                  </th>
                  <th scope="col" className={HEAD}>
                    Reason
                  </th>
                  <th scope="col" className={`${HEAD} pr-5`}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:hover>*]:bg-bone/60 [&_tr:last-child>*]:border-0">
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className={`${CELL} pl-5 font-semibold whitespace-nowrap`}>
                      {formatShortDate(item.date)} · {item.startTime}
                    </td>
                    <td className={CELL}>{fullName(item.patient)}</td>
                    <td className={CELL}>
                      <p className="font-semibold">{doctorName(item.doctor)}</p>
                      <p className="text-small text-muted">{item.doctor?.specialty?.name}</p>
                    </td>
                    <td className={`${CELL} text-stone`}>{item.reason || '—'}</td>
                    <td className={`${CELL} pr-5`}>
                      <AppointmentBadge appointment={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No appointments with this status" />
        )}
      </section>
    </>
  )
}
