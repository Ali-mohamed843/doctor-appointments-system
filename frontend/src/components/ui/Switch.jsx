import { cn } from '@/lib/cn'

export default function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex h-7 w-12 shrink-0 rounded-full p-[3px] transition-colors',
        checked ? 'justify-end bg-brand-700' : 'justify-start bg-slate-300',
      )}
    >
      <span className="size-[22px] rounded-full bg-white shadow" />
    </button>
  )
}
