import { cn } from '@/lib/cn'
import { initials, toneFor } from '@/lib/people'

const SIZES = {
  xs: 'size-9 rounded-control text-small',
  sm: 'size-10 rounded-control text-sm',
  md: 'size-12 rounded-2xl text-base',
  lg: 'size-15 rounded-2xl text-xl',
  xl: 'size-20 rounded-3xl border-4 border-white text-2xl',
}

export default function Avatar({ person, size = 'md', tone, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center font-extrabold',
        SIZES[size],
        tone ?? toneFor(person?.id ?? person?.email),
        className,
      )}
    >
      {initials(person)}
    </span>
  )
}
