import { doctorName } from '@/lib/people'
import { Avatar, Button } from '@/components/ui'
import { formatFee, formatNextAvailable } from '../format'
import RatingBadge from './RatingBadge'

export default function DoctorCard({ doctor }) {
  return (
    <article className="flex lift flex-col gap-4.5 rounded-3xl border border-slate-200 bg-white p-5.5">
      <div className="flex items-center gap-3.5">
        <Avatar person={doctor} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[1.0625rem] font-bold">{doctorName(doctor)}</h2>
          <p className="text-sm text-slate-500">
            {doctor.specialty?.name} · {doctor.experienceYears} yrs
          </p>
        </div>
        <RatingBadge rating={doctor.rating} />
      </div>
      <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
        {doctor.bio || 'Profile coming soon.'}
      </p>
      <div className="mt-auto flex items-center justify-between rounded-field bg-canvas px-3.5 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-brand-700">
          <span
            className={
              doctor.nextAvailable ? 'size-2 rounded-full bg-brand-500' : 'size-2 rounded-full bg-slate-400'
            }
          />
          {formatNextAvailable(doctor.nextAvailable)}
        </span>
        <span className="font-bold">{formatFee(doctor.fee)}</span>
      </div>
      <Button to={`/doctors/${doctor.id}`} size="lg" className="text-[0.9375rem]">
        View availability
      </Button>
    </article>
  )
}
