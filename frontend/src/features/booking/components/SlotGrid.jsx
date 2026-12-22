import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

export default function SlotGrid({ slots, selected, onSelect, currentTime }) {
  const { t } = useTranslation()

  if (!slots.length) {
    return (
      <p className="rounded-[18px] border border-dashed border-mist px-4 py-6 text-center text-sm text-stone">
        {t('booking.noTimes')}
      </p>
    )
  }

  return (
    <div
      role="group"
      aria-label={t('booking.time')}
      className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2"
    >
      {slots.map((slot) => {
        const active = slot.time === selected
        const taken = !slot.available
        const current = slot.time === currentTime
        return (
          <button
            key={slot.time}
            type="button"
            disabled={taken}
            aria-pressed={active}
            aria-label={[slot.time, taken && t('booking.booked'), current && t('booking.currentTime')]
              .filter(Boolean)
              .join(t('common.comma'))}
            onClick={() => onSelect(slot.time)}
            className={cn(
              'min-h-12 nudge rounded-control border text-[0.9375rem] font-semibold transition-colors',
              active && 'border-ember bg-ember text-ink',
              !active && taken && 'cursor-not-allowed border-dust text-faint line-through',
              !active && !taken && 'border-ink hover:bg-ink hover:text-bone',
              current && !active && 'ring-2 ring-honey-deep ring-offset-2 ring-offset-paper',
            )}
          >
            {slot.time}
          </button>
        )
      })}
    </div>
  )
}
