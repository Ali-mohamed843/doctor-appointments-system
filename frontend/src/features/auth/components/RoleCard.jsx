import { cn } from '@/lib/cn'

export default function RoleCard({ selected, onSelect, title, text }) {
  return (
    <button
      type="button"
      role="radio"
      onClick={onSelect}
      aria-checked={selected}
      className={cn(
        'flex items-center gap-3 rounded-2xl bg-transparent p-3.5 text-left transition-colors',
        selected ? 'border-2 border-ink' : 'border border-line hover:border-ink',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-[18px] shrink-0 items-center justify-center rounded-full border-2',
          selected ? 'border-ember' : 'border-mist',
        )}
      >
        {selected && <span className="size-2 rounded-full bg-ember" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-small text-muted">{text}</span>
      </span>
    </button>
  )
}
