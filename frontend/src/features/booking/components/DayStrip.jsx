import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { formatDayNumber, formatWeekdayShort } from '@/lib/dates'

function dayNote(day, t) {
  if (day.tooFar) return t('booking.tooFar')
  if (day.off) return t('booking.closed')
  const free = day.slots.filter((slot) => slot.available).length
  return free ? t('booking.free', { count: free }) : t('booking.full')
}

export default function DayStrip({ days, selected, onSelect }) {
  const { t } = useTranslation()

  return (
    <div role="group" aria-label={t('booking.day')} className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {days.map((day) => {
        const active = day.date === selected
        const disabled = day.off
        return (
          <button
            key={day.date}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onSelect(day.date)}
            className={cn(
              'flex min-h-20 nudge flex-col items-center justify-center gap-0.5 rounded-[18px] border transition-colors',
              active && 'border-ink bg-ink text-bone',
              !active && disabled && 'cursor-not-allowed border-line text-faint',
              !active && !disabled && 'border-line hover:border-ink',
            )}
          >
            <span className="text-xs font-semibold tracking-[0.06em] uppercase max-sm:rtl:text-[0.625rem]">
              {formatWeekdayShort(day.date)}
            </span>
            <span className="font-display text-[1.625rem] leading-tight font-bold tracking-normal">
              {formatDayNumber(day.date)}
            </span>
            <span className="hidden text-[0.6875rem] font-semibold opacity-75 sm:block">
              {dayNote(day, t)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
