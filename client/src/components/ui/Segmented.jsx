import { cn } from '@/lib/cn'

const STYLES = {
  tabs: {
    list: 'inline-flex rounded-field bg-slate-200 p-1',
    item: 'min-h-11 rounded-[11px] px-4.5 text-sm font-bold',
    on: 'bg-white text-ink shadow-tab',
    off: 'text-slate-600 hover:text-ink',
  },
  pills: {
    list: 'flex flex-wrap gap-2.5',
    item: 'min-h-11 rounded-full border px-4 text-sm font-semibold',
    on: 'border-brand-700 bg-brand-700 text-white',
    off: 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
  },
  chips: {
    list: 'flex flex-wrap gap-1.5',
    item: 'min-h-10 rounded-[10px] border px-3.5 text-sm font-bold',
    on: 'border-ink bg-ink text-white',
    off: 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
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
            className={cn(style.item, 'transition-colors', selected ? style.on : style.off)}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn('ml-1.5 text-xs', selected ? 'opacity-80' : 'text-slate-500')}>
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
