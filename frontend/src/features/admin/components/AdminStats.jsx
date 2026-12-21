import { StatCard } from '@/components/ui'

const number = (value) => (value === undefined ? '—' : new Intl.NumberFormat('en-US').format(value))

export default function AdminStats({ stats }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
      <StatCard
        tone="ink"
        label="Appointments"
        value={number(stats?.monthAppointments)}
        caption="this month"
      />
      <StatCard label="Patients" value={number(stats?.patients)} caption="registered" className="stagger-1" />
      <StatCard
        label="Doctors"
        value={number(stats?.doctors)}
        caption="approved or blocked"
        className="stagger-2"
      />
      <StatCard
        tone="ember"
        label="Need your approval"
        value={number(stats?.pendingApprovals)}
        caption="doctor accounts"
        className="stagger-3"
      />
    </div>
  )
}
