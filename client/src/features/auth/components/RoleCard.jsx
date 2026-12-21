import { cn } from '@/lib/cn'

export default function RoleCard({ selected, onSelect, icon: Icon, title, text }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors',
        selected
          ? 'border-brand-700 bg-brand-50 text-brand-700'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
      )}
    >
      <Icon size={22} className="shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="font-bold">{title}</span>
        <span className="text-small text-slate-500">{text}</span>
      </span>
    </button>
  )
}
