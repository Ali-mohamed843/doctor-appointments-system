import { LoadError, PageHeader } from '@/components/ui'
import { useGetAdminStatsQuery } from '../adminApi'
import AdminStats from '../components/AdminStats'
import AppointmentsBreakdown from '../components/AppointmentsBreakdown'
import SpecialtiesPanel from '../components/SpecialtiesPanel'
import UsersPanel from '../components/UsersPanel'

export default function AdminOverviewPage() {
  const { data: stats, error, refetch } = useGetAdminStatsQuery()

  return (
    <>
      <PageHeader eyebrow="Admin" title="Control center" />
      {error ? <LoadError error={error} onRetry={refetch} /> : <AdminStats stats={stats} />}
      <UsersPanel />
      <div className="flex flex-wrap items-start gap-6">
        <SpecialtiesPanel className="flex-[1_1_20rem]" />
        <AppointmentsBreakdown stats={stats} className="flex-[999_1_26rem]" />
      </div>
    </>
  )
}
