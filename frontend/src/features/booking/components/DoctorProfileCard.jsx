import { useTranslation } from 'react-i18next'
import { joinDetails, specialtyName } from '@/i18n'
import { doctorName } from '@/lib/people'
import { Avatar } from '@/components/ui'
import { formatFee } from '@/features/doctors/format'

export default function DoctorProfileCard({ doctor }) {
  const { t } = useTranslation()
  const stats = [
    [t('booking.rating'), doctor.rating ? `★ ${doctor.rating.toFixed(1)}` : t('common.new')],
    [t('profile.doctor.experience'), t('profile.doctor.years', { count: doctor.experienceYears })],
    [t('profile.doctor.fee'), formatFee(doctor.fee)],
  ]
  const place = joinDetails([doctor.clinicName, doctor.location])

  return (
    <section className="flex animate-rise flex-wrap items-end gap-8 border-b border-line pb-8">
      <Avatar person={doctor} size="hero" />
      <div className="flex min-w-0 flex-[1_1_26.25rem] flex-col gap-2.5">
        {doctor.specialty?.name && (
          <span className="self-start rounded-full bg-ink px-3 py-1.5 text-small font-bold text-bone">
            {specialtyName(doctor.specialty)}
          </span>
        )}
        <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.25rem)] leading-none font-extrabold tracking-[-0.045em]">
          {doctorName(doctor)}
        </h1>
        {place && <p className="text-[1.0625rem] text-stone">{place}</p>}
      </div>
      <dl className="flex flex-wrap gap-8">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-small font-semibold text-muted">{label}</dt>
            <dd className="mt-1 font-display text-[2rem] font-bold tracking-normal">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
