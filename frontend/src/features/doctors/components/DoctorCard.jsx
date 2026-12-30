import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { joinDetails, joinPlace, specialtyName } from '@/i18n'
import { formatRelativeDay } from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { usePrefetch } from '@/routes/usePrefetch'
import { Avatar } from '@/components/ui'
import { formatFee } from '../format'
import RatingBadge from './RatingBadge'

export default function DoctorCard({ doctor }) {
  const { t } = useTranslation()
  const bookUrl = `/doctors/${doctor.id}`
  const prefetch = usePrefetch(bookUrl)
  const place = joinPlace([doctor.clinicName, doctor.location])
  const next = doctor.nextAvailable

  return (
    <article
      {...prefetch}
      className="flex lift animate-rise flex-wrap items-center gap-5 rounded-[28px] border border-line bg-paper p-5"
    >
      <Avatar person={doctor} size="xl" />
      <div className="flex min-w-0 flex-[1_1_13.75rem] flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold">{doctorName(doctor)}</h2>
          {doctor.specialty?.name && (
            <span className="rounded-full border border-line bg-bone px-2.5 py-1 text-small font-semibold">
              {specialtyName(doctor.specialty)}
            </span>
          )}
        </div>
        <p className="text-[0.9375rem] text-stone">
          {joinDetails([place, t('profile.doctor.years', { count: doctor.experienceYears })])}
        </p>
        <RatingBadge rating={doctor.rating} />
      </div>
      <div className="flex flex-[1_1_13.75rem] flex-col gap-2">
        {next ? (
          <>
            <span className="text-xs font-bold tracking-[0.08em] text-muted uppercase">
              {t('doctors.nextFree', { day: formatRelativeDay(next.date) })}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <Link to={bookUrl} className="rounded-xl border border-ink px-3.5 py-2.5 text-sm font-semibold">
                {next.time}
              </Link>
            </div>
          </>
        ) : (
          <span className="text-sm font-semibold text-muted">{t('doctors.fullyBooked')}</span>
        )}
      </div>
      <div className="ms-auto flex flex-col items-end gap-2">
        <span className="font-display text-2xl font-bold tracking-normal">{formatFee(doctor.fee)}</span>
        <Link
          to={bookUrl}
          className="rounded-full bg-ink px-5 py-3 text-[0.9375rem] font-semibold text-bone hover:text-bone"
        >
          {t('doctors.book')}
        </Link>
      </div>
    </article>
  )
}
