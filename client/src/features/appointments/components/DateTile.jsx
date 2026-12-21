import { cn } from '@/lib/cn'
import { formatDayNumber, formatMonthShort } from '@/lib/dates'

export default function DateTile({ date, className }) {
  return (
    <div className={cn('w-17 shrink-0 rounded-2xl bg-canvas py-2.5 text-center', className)}>
      <p className="text-xs font-bold text-slate-500">{formatMonthShort(date)}</p>
      <p className="text-[1.625rem] leading-tight font-extrabold">{formatDayNumber(date)}</p>
    </div>
  )
}
