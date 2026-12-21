import { cn } from '@/lib/cn'
import { formatDayNumber, formatWeekdayShort } from '@/lib/dates'

function dayNote(day) {
  if (day.off) return 'Off'
  const free = day.slots.filter((slot) => slot.available).length
  return free ? `${free} free` : 'Full'
}

export default function DayStrip({ days, selected, onSelect }) {
  return (
    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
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
              'flex min-h-16 flex-col items-center justify-center rounded-2xl border py-3 transition-colors',
              active && 'border-brand-700 bg-brand-700 text-white',
              !active && disabled && 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400',
              !active && !disabled && 'border-slate-200 bg-white hover:border-brand-300',
            )}
          >
            <span className="text-xs font-semibold opacity-85">{formatWeekdayShort(day.date)}</span>
            <span className="text-lg font-extrabold">{formatDayNumber(day.date)}</span>
            <span className="text-[0.6875rem] font-semibold opacity-85">{dayNote(day)}</span>
          </button>
        )
      })}
    </div>
  )
}
