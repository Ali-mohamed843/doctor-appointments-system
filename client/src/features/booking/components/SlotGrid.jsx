import { cn } from '@/lib/cn'

const LEGEND = [
  ['Open', 'border border-slate-300'],
  ['Selected', 'bg-brand-700'],
  ['Booked by someone else', 'bg-slate-100'],
]

export default function SlotGrid({ slots, selected, onSelect, currentTime }) {
  return (
    <div className="flex flex-col gap-2.5">
      {slots.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
          {slots.map((slot) => {
            const active = slot.time === selected
            const taken = !slot.available
            return (
              <button
                key={slot.time}
                type="button"
                disabled={taken}
                aria-pressed={active}
                aria-label={`${slot.time}${taken ? ', booked' : ''}${slot.time === currentTime ? ', your current time' : ''}`}
                onClick={() => onSelect(slot.time)}
                className={cn(
                  'min-h-12 rounded-control text-[0.9375rem] font-bold transition-colors',
                  active && 'border-2 border-brand-700 bg-brand-700 text-white',
                  !active &&
                    taken &&
                    'cursor-not-allowed border border-slate-100 bg-slate-100 text-slate-500 line-through',
                  !active && !taken && 'border border-slate-300 bg-white hover:border-brand-700',
                  slot.time === currentTime && !active && 'ring-2 ring-amber-300',
                )}
              >
                {slot.time}
              </button>
            )
          })}
        </div>
      ) : (
        <p className="rounded-field bg-canvas px-4 py-6 text-center text-sm text-slate-600">
          No more open times on this day. Try another date.
        </p>
      )}
      <div className="flex flex-wrap gap-4.5 text-small text-slate-600">
        {LEGEND.map(([label, swatch]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn('size-3 rounded', swatch)} />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
