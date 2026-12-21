import { PageHeader } from '@/components/ui'
import { useGetAdminStatsQuery } from '../adminApi'
import UsersPanel from '../components/UsersPanel'

export default function AdminUsersPage() {
  const { data: stats } = useGetAdminStatsQuery()
  const counts = stats
    ? {
        doctor: stats.doctors + stats.pendingApprovals,
        patient: stats.patients,
        pending: stats.pendingApprovals,
      }
    : {}

  return (
    <>
      <PageHeader
        eyebrow={
          stats
            ? `${stats.pendingApprovals} ${stats.pendingApprovals === 1 ? 'doctor needs' : 'doctors need'} approval`
            : 'Admin'
        }
        title="Users"
        description="Approve new doctors, block accounts and manage doctor profiles."
      />
      <UsersPanel full counts={counts} />
    </>
  )
}
