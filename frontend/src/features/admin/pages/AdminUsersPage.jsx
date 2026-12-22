import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/ui'
import { useGetAdminStatsQuery } from '../adminApi'
import UsersPanel from '../components/UsersPanel'

export default function AdminUsersPage() {
  const { t } = useTranslation()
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
          stats ? t('admin.users.needApproval', { count: stats.pendingApprovals }) : t('admin.eyebrow')
        }
        title={t('admin.users.title')}
        description={t('admin.users.description')}
      />
      <UsersPanel full counts={counts} />
    </>
  )
}
