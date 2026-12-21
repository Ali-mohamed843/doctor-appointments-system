import { useState } from 'react'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { formatShortDate } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import {
  AppointmentBadge,
  EmptyState,
  LoadError,
  PageHeader,
  PageLoader,
  Panel,
  Segmented,
} from '@/components/ui'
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
  'border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-bold tracking-[0.06em] text-slate-500 uppercase'
const CELL = 'border-b border-slate-100 px-4 py-3.5'

export default function AdminAppointmentsPage() {
  const [status, setStatus] = useState('')
  const { data: stats } = useGetAdminStatsQuery()
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(status ? { status } : {})

  return (
    <>
      <PageHeader eyebrow="Admin" title="Appointments" description="Every booking across all doctors." />
      <AppointmentsBreakdown stats={stats} />
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
          <h2 className="text-[1.1875rem] font-bold">All bookings</h2>
          <Segmented
            variant="chips"
            label="Filter by status"
            value={status}
            onChange={setStatus}
            options={FILTERS}
          />
        </div>
        {isLoading ? (
          <PageLoader />
        ) : error ? (
          <div className="p-6">
            <LoadError error={error} onRetry={refetch} />
          </div>
        ) : data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[45rem] border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th scope="col" className={`${HEAD} pl-6`}>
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
                  <th scope="col" className={`${HEAD} pr-6`}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:hover_td]:bg-slate-50 [&_tr:last-child>*]:border-0">
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className={`${CELL} pl-6 font-semibold whitespace-nowrap`}>
                      {formatShortDate(item.date)} · {item.startTime}
                    </td>
                    <td className={CELL}>{fullName(item.patient)}</td>
                    <td className={CELL}>
                      <p className="font-semibold">{doctorName(item.doctor)}</p>
                      <p className="text-small text-slate-500">{item.doctor?.specialty?.name}</p>
                    </td>
                    <td className={`${CELL} text-slate-600`}>{item.reason || '—'}</td>
                    <td className={`${CELL} pr-6`}>
                      <AppointmentBadge appointment={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No appointments with this status" className="m-6" />
        )}
      </Panel>
    </>
  )
}
