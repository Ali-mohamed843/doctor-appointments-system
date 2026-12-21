import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { useGetDoctorStatsQuery } from '@/features/availability/availabilityApi'
import { useGetAdminStatsQuery } from '@/features/admin/adminApi'

export function useNavBadges(role) {
  const upcoming = useGetAppointmentsQuery({ scope: 'upcoming' }, { skip: role !== 'patient' })
  const doctorStats = useGetDoctorStatsQuery(undefined, { skip: role !== 'doctor' })
  const adminStats = useGetAdminStatsQuery(undefined, { skip: role !== 'admin' })

  return {
    upcoming: { count: upcoming.data?.length ?? 0, className: 'bg-brand-700' },
    pending: { count: doctorStats.data?.pending ?? 0, className: 'bg-amber-600' },
    approvals: { count: adminStats.data?.pendingApprovals ?? 0, className: 'bg-amber-600' },
  }
}
