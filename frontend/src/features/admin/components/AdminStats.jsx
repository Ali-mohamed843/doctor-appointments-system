import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/i18n'
import { StatCard } from '@/components/ui'

const number = (value) => (value === undefined ? '—' : formatNumber(value))

export default function AdminStats({ stats }) {
  const { t } = useTranslation()

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
      <StatCard
        tone="ink"
        label={t('admin.stats.appointments')}
        value={number(stats?.monthAppointments)}
        caption={t('admin.stats.thisMonth')}
      />
      <StatCard
        label={t('admin.stats.patients')}
        value={number(stats?.patients)}
        caption={t('admin.stats.registered')}
        className="stagger-1"
      />
      <StatCard
        label={t('admin.stats.doctors')}
        value={number(stats?.doctors)}
        caption={t('admin.stats.approvedOrBlocked')}
        className="stagger-2"
      />
      <StatCard
        tone="ember"
        label={t('admin.stats.approval')}
        value={number(stats?.pendingApprovals)}
        caption={t('admin.stats.accounts')}
        className="stagger-3"
      />
    </div>
  )
}
