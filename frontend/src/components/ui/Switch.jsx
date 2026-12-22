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
        'flex h-7 w-12 shrink-0 rounded-full p-[3px] transition-colors duration-250',
        checked ? 'bg-ember' : 'bg-mist',
      )}
    >
      <span
        className={cn(
          'size-[22px] rounded-full bg-bone transition-transform duration-250 ease-in-out',
          checked && 'translate-x-5 rtl:-translate-x-5',
        )}
      />
    </button>
  )
}
