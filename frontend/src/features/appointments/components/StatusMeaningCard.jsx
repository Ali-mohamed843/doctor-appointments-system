import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { Panel } from '@/components/ui'

export default function StatusMeaningCard() {
  const { t } = useTranslation()

  return (
    <Panel tone="ink" className="flex flex-col gap-3 p-6">
      <h2 className="text-lg font-bold">{t('visits.labels')}</h2>
      <dl className="flex flex-col gap-2.5 text-sm text-mist">
        {STATUS_LEGEND.map((key) => (
          <div key={key} className="flex gap-2">
            <dt className={cn('w-23 shrink-0 font-bold', APPOINTMENT_STATUS[key].text)}>
              {t(`common.appointmentStatus.${key}.label`)}
            </dt>
            <dd>{t(`common.appointmentStatus.${key}.meaning`)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
