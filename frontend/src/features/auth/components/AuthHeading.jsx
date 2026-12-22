import { cn } from '@/lib/cn'

export default function AuthHeading({ title, compact = false, children }) {
  return (
    <div className="flex flex-col gap-2">
      <h2
        className={cn(
          'font-display leading-tight font-bold tracking-[-0.03em]',
          compact ? 'text-[2rem] short:text-[1.625rem]' : 'text-4xl',
        )}
      >
        {title}
      </h2>
      {children && <p className="leading-relaxed text-stone">{children}</p>}
    </div>
  )
}
