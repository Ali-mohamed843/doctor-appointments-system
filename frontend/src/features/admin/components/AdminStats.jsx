import { StatCard } from '@/components/ui'

const number = (value) => (value === undefined ? '—' : new Intl.NumberFormat('en-US').format(value))

export default function AdminStats({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <StatCard label="Patients" value={number(stats?.patients)} />
      <StatCard label="Doctors" value={number(stats?.doctors)} />
      <StatCard label="Awaiting approval" value={number(stats?.pendingApprovals)} highlight />
      <StatCard label="Appointments this month" value={number(stats?.monthAppointments)} />
    </div>
  )
}
