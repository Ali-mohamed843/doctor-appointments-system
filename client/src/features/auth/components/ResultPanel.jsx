import { cn } from '@/lib/cn'

export default function ResultPanel({ icon: Icon, tone = 'brand', title, children, actions }) {
  return (
    <div className="flex flex-col items-center gap-5.5 text-center">
      <span
        className={cn(
          'flex size-24 items-center justify-center rounded-[1.875rem]',
          tone === 'brand' ? 'bg-brand-100 text-brand-700' : 'bg-rose-100 text-rose-700',
        )}
      >
        <Icon size={46} strokeWidth={1.8} />
      </span>
      <h2 className="text-[2rem] leading-tight font-extrabold tracking-tight">{title}</h2>
      <div className="flex flex-col gap-4 text-[1.0625rem] leading-relaxed text-slate-600">{children}</div>
      {actions && <div className="flex flex-wrap justify-center gap-2.5">{actions}</div>}
    </div>
  )
}
