import { useTranslation } from 'react-i18next'
import { formatMonthYear } from '@/lib/dates'
import { LoadError, PageHeader } from '@/components/ui'
import { useGetAdminStatsQuery } from '../adminApi'
import AdminStats from '../components/AdminStats'
import ApprovalQueue from '../components/ApprovalQueue'
import AppointmentsBreakdown from '../components/AppointmentsBreakdown'
import SpecialtyLoad from '../components/SpecialtyLoad'
import UpcomingAppointments from '../components/UpcomingAppointments'

export default function AdminOverviewPage() {
  const { t } = useTranslation()
  const { data: stats, error, refetch } = useGetAdminStatsQuery()

  return (
    <>
      <PageHeader
        eyebrow={stats ? formatMonthYear(`${stats.month}-01`) : t('admin.eyebrow')}
        title={t('admin.overview.title')}
      />
      {error ? <LoadError error={error} onRetry={refetch} /> : <AdminStats stats={stats} />}
      <div className="flex flex-wrap items-stretch gap-6">
        <UpcomingAppointments className="flex-[999_1_30rem]" />
        <AppointmentsBreakdown stats={stats} className="flex-[1_1_18.75rem]" />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <ApprovalQueue className="flex-[1_1_22.5rem]" />
        <SpecialtyLoad className="flex-[1_1_22.5rem]" />
      </div>
    </>
  )
}
