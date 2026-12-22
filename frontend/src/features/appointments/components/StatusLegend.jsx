import { useTranslation } from 'react-i18next'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { cn } from '@/lib/cn'

export default function StatusLegend({ className }) {
  const { t } = useTranslation()

  return (
    <ul className={cn('flex flex-wrap gap-4 text-small font-semibold text-stone', className)}>
      {STATUS_LEGEND.map((key) => (
        <li key={key} className="flex items-center gap-2">
          <span className={cn('size-2.5 rounded-full', APPOINTMENT_STATUS[key].dot)} />
          {t(`common.appointmentStatus.${key}.label`)}
        </li>
      ))}
    </ul>
  )
}
