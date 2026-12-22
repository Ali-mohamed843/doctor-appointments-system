import { useTranslation } from 'react-i18next'
import { joinDetails, specialtyName } from '@/i18n'
import {
  addDays,
  formatDayNumber,
  formatMonthShort,
  formatWeekdayShort,
  parseISODate,
  today,
} from '@/lib/dates'
import { doctorName, initials } from '@/lib/people'
import { CheckIcon } from '@/components/ui'
import { formatFee } from '@/features/doctors/format'

const sampleDoctor = (t) => ({
  firstName: t('landing.sample.firstName'),
  lastName: t('landing.sample.lastName'),
  specialty: { name: 'Cardiology' },
  clinicName: t('landing.sample.clinic'),
  rating: 4.9,
  fee: 450,
  experienceYears: 12,
})

const SLOTS = [
  ['10:00', 'open'],
  ['10:30', 'taken'],
  ['11:00', 'picked'],
  ['14:30', 'open'],
  ['15:00', 'open'],
  ['16:30', 'open'],
]

const SLOT_STYLES = {
  open: 'border border-line',
  taken: 'border border-line text-faint line-through',
  picked: 'bg-ink text-bone',
}

export default function HeroVisual({ doctor }) {
  const { t } = useTranslation()
  const shown = doctor ?? sampleDoctor(t)
  const day = addDays(parseISODate(today()), 3)
  const month = formatMonthShort(day)
  const dayLabel = `${formatWeekdayShort(day)} ${formatDayNumber(day)} ${month[0]}${month.slice(1).toLowerCase()}`
  const place = joinDetails([specialtyName(shown.specialty), shown.clinicName])

  return (
    <div
      aria-hidden="true"
      className="relative flex min-h-[32.5rem] min-w-0 flex-[1_1_27.5rem] animate-rise flex-col justify-center gap-5 overflow-hidden rounded-hero bg-ink dots px-8 py-10 stagger-2"
    >
      <div className="absolute -end-27.5 -top-30 size-80 rounded-full bg-ember opacity-90" />
      <div className="relative flex w-[min(21.25rem,100%)] animate-floaty flex-col gap-3.5 self-start rounded-tile bg-paper p-5 text-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)]">
        <div className="flex items-center gap-3.5">
          <span className="flex size-13 items-center justify-center rounded-2xl bg-ember-soft font-display text-[1.1875rem] font-extrabold tracking-normal text-ember-ink">
            {initials(shown)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[1.0625rem] font-bold">{doctorName(shown)}</p>
            <p className="truncate text-sm text-muted">{place}</p>
          </div>
          {shown.rating && <span className="text-sm font-bold">★ {shown.rating.toFixed(1)}</span>}
        </div>
        <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">{dayLabel}</p>
        <div className="grid grid-cols-3 gap-2 text-center text-sm font-semibold">
          {SLOTS.map(([time, state]) => (
            <span key={time} className={`rounded-xl py-2.5 ${SLOT_STYLES[state]}`}>
              {time}
            </span>
          ))}
        </div>
      </div>
      <div className="relative flex w-[min(18.75rem,100%)] animate-toast items-center gap-3 self-end rounded-[20px] bg-ember px-4.5 py-4 text-ink">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-ember">
          <CheckIcon size={18} strokeWidth={3} />
        </span>
        <div>
          <p className="font-bold">{t('landing.sample.confirmed')}</p>
          <p className="text-sm">
            {dayLabel} · 11:00 · {t('landing.sample.emailSent')}
          </p>
        </div>
      </div>
      <div className="relative flex flex-wrap gap-2.5 self-start text-sm font-medium text-bone">
        <span className="rounded-full border border-bone/25 px-3.5 py-2">
          {t('landing.sample.perVisit', { fee: formatFee(shown.fee) })}
        </span>
        <span className="rounded-full border border-bone/25 px-3.5 py-2">
          {t('landing.sample.experience', { count: shown.experienceYears })}
        </span>
      </div>
    </div>
  )
}
