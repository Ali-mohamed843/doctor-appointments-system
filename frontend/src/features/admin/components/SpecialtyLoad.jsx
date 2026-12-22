import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { specialtyName } from '@/i18n'
import { cn } from '@/lib/cn'
import { Panel } from '@/components/ui'

export default function SpecialtyLoad({ className }) {
  const { t } = useTranslation()
  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const sorted = [...specialties].sort((a, b) => (b.doctorCount ?? 0) - (a.doctorCount ?? 0))
  const max = Math.max(1, ...sorted.map((item) => item.doctorCount ?? 0))

  if (sorted.length === 0) return null

  return (
    <Panel
      tone="ink"
      aria-labelledby="by-specialty"
      className={cn('flex min-w-0 flex-col gap-3.5 p-6', className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="by-specialty" className="text-xl font-bold">
          {t('admin.overview.bySpecialty')}
        </h2>
        <Link
          to="/admin/specialties"
          className="text-sm font-semibold text-bone underline underline-offset-4 hover:text-ember"
        >
          {t('admin.overview.manage')}
        </Link>
      </div>
      {sorted.map((item, index) => (
        <div key={item.id} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm">
            <span>{specialtyName(item)}</span>
            <b>{item.doctorCount ?? 0}</b>
          </div>
          <div className="h-2 rounded-full bg-bone/10">
            <div
              className={cn(
                'h-full origin-left animate-grow-x rounded-full rtl:origin-right',
                index === 0 ? 'bg-ember' : 'bg-bone',
              )}
              style={{ width: `${((item.doctorCount ?? 0) / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </Panel>
  )
}
