import { doctorName } from '@/lib/people'
import { Avatar, ClockIcon, PhoneIcon, PinIcon } from '@/components/ui'
import { summarizeWorkingDays } from '../workingDays'

export default function DoctorProfileCard({ doctor }) {
  const stats = [
    [doctor.rating ? doctor.rating.toFixed(1) : 'New', 'Rating'],
    [`${doctor.experienceYears} yrs`, 'Experience'],
    [doctor.fee, 'EGP / visit'],
  ]
  const days = summarizeWorkingDays(doctor.workingDays)

  return (
    <section className="min-w-0 flex-[1_1_19rem] overflow-hidden rounded-hero border border-slate-200 bg-white">
      <div className="relative h-24 bg-mint">
        <svg
          aria-hidden="true"
          className="absolute top-0 right-0"
          width="200"
          height="96"
          viewBox="0 0 200 96"
        >
          <circle cx="170" cy="10" r="70" fill="var(--color-mint-deep)" />
        </svg>
      </div>
      <div className="relative -mt-10 flex flex-col gap-4 px-6 pb-6.5">
        <Avatar person={doctor} size="xl" />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{doctorName(doctor)}</h1>
          <p className="mt-1 font-medium text-slate-500">
            {doctor.specialty?.name}
            {doctor.clinicName && ` · ${doctor.clinicName}`}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {stats.map(([value, label]) => (
            <div key={label} className="rounded-field bg-canvas px-1 py-3">
              <dd className="text-lg font-extrabold">{value}</dd>
              <dt className="text-xs text-slate-500">{label}</dt>
            </div>
          ))}
        </dl>
        {doctor.bio && <p className="text-sm leading-relaxed text-slate-600">{doctor.bio}</p>}
        <ul className="flex flex-col gap-2.5 text-sm text-slate-700">
          {doctor.location && (
            <li className="flex items-center gap-2.5">
              <PinIcon size={18} className="text-brand-700" />
              {doctor.location}
            </li>
          )}
          <li className="flex items-center gap-2.5">
            <ClockIcon size={18} className="text-brand-700" />
            {days ? `${days} · ${doctor.slotMinutes}-min visits` : 'No working hours yet'}
          </li>
          {doctor.phone && (
            <li className="flex items-center gap-2.5">
              <PhoneIcon size={18} className="text-brand-700" />
              {doctor.phone}
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}
