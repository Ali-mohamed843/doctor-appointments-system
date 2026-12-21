import { cn } from '@/lib/cn'

export default function ResultPanel({ icon: Icon, tone = 'brand', title, children, actions }) {
  return (
    <div className="flex flex-col items-start gap-5">
      <span
        className={cn(
          'flex size-18 animate-pop items-center justify-center rounded-full',
          tone === 'brand' ? 'bg-ember text-ink' : 'bg-rose-100 text-rose-800',
        )}
      >
        <Icon size={32} strokeWidth={2.4} />
      </span>
      <h2 className="font-display text-4xl leading-[1.05] font-bold tracking-[-0.03em]">{title}</h2>
      <div className="flex w-full flex-col gap-4 text-[1.0625rem] leading-relaxed text-stone">{children}</div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  )
}
