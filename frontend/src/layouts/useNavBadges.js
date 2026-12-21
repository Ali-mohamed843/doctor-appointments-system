import { useGetDoctorStatsQuery } from '@/features/availability/availabilityApi'
import { useGetAdminStatsQuery } from '@/features/admin/adminApi'

export function useNavBadges(role) {
  const doctorStats = useGetDoctorStatsQuery(undefined, { skip: role !== 'doctor' })
  const adminStats = useGetAdminStatsQuery(undefined, { skip: role !== 'admin' })

  return {
    pending: doctorStats.data?.pending ?? 0,
    approvals: adminStats.data?.pendingApprovals ?? 0,
  }
}
