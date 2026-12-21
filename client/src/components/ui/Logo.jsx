import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { PlusIcon } from './icons'

export default function Logo({ to = '/', inverse = false, badge, className }) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center gap-2.5',
        inverse ? 'text-white hover:text-white' : 'text-ink hover:text-ink',
        className,
      )}
    >
      <span
        className={cn(
          'flex size-9 items-center justify-center rounded-[11px]',
          inverse ? 'bg-white text-brand-700' : 'bg-brand-700 text-white',
        )}
      >
        <PlusIcon size={18} strokeWidth={2.6} />
      </span>
      <span className="text-[1.2rem] font-extrabold tracking-tight">CareSlot</span>
      {badge}
    </Link>
  )
}
