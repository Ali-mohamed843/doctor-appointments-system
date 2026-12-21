import { cn } from '@/lib/cn'
import { formatDayNumber, formatMonthShort } from '@/lib/dates'

export default function DateTile({ date, className }) {
  return (
    <div className={cn('w-17 shrink-0 rounded-2xl border border-line bg-bone py-2.5 text-center', className)}>
      <p className="text-xs font-bold tracking-[0.08em] text-muted">{formatMonthShort(date)}</p>
      <p className="font-display text-[1.75rem] leading-tight font-bold">{formatDayNumber(date)}</p>
    </div>
  )
}
