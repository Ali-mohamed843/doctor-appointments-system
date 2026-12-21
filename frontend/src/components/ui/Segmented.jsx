import { cn } from '@/lib/cn'

const STYLES = {
  tabs: {
    list: 'inline-flex flex-wrap gap-1.5 self-start rounded-full bg-sand p-1.5',
    item: 'min-h-11 rounded-full px-5 text-[0.9375rem] font-semibold',
    on: 'bg-ink text-bone',
    off: 'text-ink hover:bg-ink/5',
  },
  compact: {
    list: 'inline-flex flex-wrap gap-1 self-start rounded-control bg-sand p-1',
    item: 'min-h-10 rounded-[10px] px-3.5 text-sm font-semibold',
    on: 'bg-ink text-bone',
    off: 'text-ink hover:bg-ink/5',
  },
  pills: {
    list: 'flex flex-wrap gap-2',
    item: 'nudge min-h-11 rounded-full border px-4.5 text-[0.9375rem] font-semibold',
    on: 'border-ink bg-ink text-bone',
    off: 'border-line bg-paper text-ink hover:border-ink',
  },
  chips: {
    list: 'flex flex-wrap gap-1.5',
    item: 'min-h-10 rounded-[10px] border px-3.5 text-sm font-semibold',
    on: 'border-ink bg-ink text-bone',
    off: 'border-line bg-paper text-ink hover:border-ink',
  },
}

export default function Segmented({ options, value, onChange, variant = 'tabs', label }) {
  const style = STYLES[variant]
  const isTabs = variant === 'tabs'

  return (
    <div role={isTabs ? 'tablist' : 'group'} aria-label={label} className={style.list}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role={isTabs ? 'tab' : undefined}
            aria-selected={isTabs ? selected : undefined}
            aria-pressed={isTabs ? undefined : selected}
            onClick={() => onChange(option.value)}
            className={cn(style.item, 'transition-colors duration-250', selected ? style.on : style.off)}
          >
            {option.label}
            {option.count !== undefined && <span className="ml-1"> · {option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
