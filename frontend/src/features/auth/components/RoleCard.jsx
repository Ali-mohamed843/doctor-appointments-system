import { cn } from '@/lib/cn'

export default function RoleCard({ selected, onSelect, title, text }) {
  return (
    <button
      type="button"
      role="radio"
      onClick={onSelect}
      aria-checked={selected}
      className={cn(
        'flex min-h-12 items-center gap-3 rounded-control bg-transparent px-3.5 py-2 text-left transition-colors short:min-h-11',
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
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
        <span className="font-semibold">{title}</span>
        <span className="text-small text-muted">{text}</span>
      </span>
    </button>
  )
}
