import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { cn } from '@/lib/cn'
import { formatRelativeDay } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { AppointmentBadge, PageLoader, Panel } from '@/components/ui'

export default function UpcomingAppointments({ className }) {
  const { t } = useTranslation()
  const { data: recent = [], isLoading } = useGetAppointmentsQuery({ scope: 'upcoming', limit: 6 })

  return (
    <Panel aria-labelledby="coming-up" className={cn('flex min-w-0 flex-col gap-2 p-6', className)}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="coming-up" className="text-xl font-bold">
          {t('admin.overview.upcoming')}
        </h2>
        <Link to="/admin/appointments" className="text-sm font-semibold underline underline-offset-4">
          {t('admin.overview.allAppointments')}
        </Link>
      </div>
      {isLoading && <PageLoader />}
      {!isLoading && recent.length === 0 && (
        <p className="py-2 text-[0.9375rem] text-stone">{t('admin.overview.none')}</p>
      )}
      {recent.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sand py-3 text-[0.9375rem]"
        >
          <span className="w-30 shrink-0 font-semibold">
            {formatRelativeDay(item.date)} <span className="text-muted">{item.startTime}</span>
          </span>
          <span className="min-w-0 flex-1 truncate">
            <strong>{fullName(item.patient)}</strong>
            <span className="text-stone">
              {' '}
              {t('admin.overview.with', { doctor: doctorName(item.doctor) })}
            </span>
          </span>
          <AppointmentBadge appointment={item} />
        </div>
      ))}
    </Panel>
  )
}
