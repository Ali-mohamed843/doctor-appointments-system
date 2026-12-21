import { cn } from '@/lib/cn'

export default function Panel({ as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag className={cn('rounded-panel border border-slate-200 bg-white', className)} {...rest}>
      {children}
    </Tag>
  )
}
