import { cn } from '@/lib/cn'

export default function StatCard({ label, value, caption, highlight = false }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 rounded-tile border p-5',
        highlight ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white',
      )}
    >
      <span className={cn('text-sm font-semibold', highlight ? 'text-amber-800' : 'text-slate-500')}>
        {label}
      </span>
      <span
        className={cn(
          'text-[2.125rem] leading-none font-extrabold tracking-tight',
          highlight && 'text-amber-900',
        )}
      >
        {value}
      </span>
      {caption && (
        <span className={cn('text-small', highlight ? 'text-amber-800' : 'text-slate-600')}>{caption}</span>
      )}
    </div>
  )
}
