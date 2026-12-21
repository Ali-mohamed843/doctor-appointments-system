import { cn } from '@/lib/cn'
import { initials, toneFor } from '@/lib/people'

const SIZES = {
  xs: 'size-9 rounded-[10px] text-small',
  sm: 'size-10 rounded-xl text-sm',
  md: 'size-13 rounded-2xl text-lg',
  lg: 'size-16 rounded-[20px] text-[1.375rem]',
  xl: 'size-22 rounded-3xl text-[1.75rem]',
  hero: 'size-37 rounded-[40px] text-[3.25rem]',
}

export default function Avatar({ person, size = 'md', tone, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center font-display font-extrabold tracking-normal',
        SIZES[size],
        tone ?? toneFor(person?.id ?? person?.email),
        className,
      )}
    >
      {initials(person)}
    </span>
  )
}
