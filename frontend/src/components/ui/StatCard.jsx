import { cn } from '@/lib/cn'

const TONES = {
  paper: { box: 'border border-line bg-paper', label: 'text-stone', caption: 'text-muted' },
  ember: { box: 'bg-ember text-ink', label: 'text-ink', caption: 'text-ink' },
  ink: { box: 'bg-ink text-bone', label: 'text-mist', caption: 'text-mist' },
}

export default function StatCard({
  label,
  value,
  suffix,
  caption,
  tone = 'paper',
  highlight = false,
  children,
  className,
}) {
  const look = TONES[highlight ? 'ember' : tone]
  return (
    <div className={cn('flex animate-rise flex-col gap-2.5 rounded-tile p-5', look.box, className)}>
      <span className={cn('text-sm font-semibold', look.label)}>{label}</span>
      <span className="font-display text-5xl leading-none font-extrabold">
        {value}
        {suffix && <span className="text-[1.375rem] text-muted"> {suffix}</span>}
      </span>
      {caption && <span className={cn('text-small', look.caption)}>{caption}</span>}
      {children}
    </div>
  )
}
