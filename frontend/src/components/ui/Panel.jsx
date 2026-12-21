import { cn } from '@/lib/cn'

const TONES = {
  paper: 'border border-line bg-paper',
  ink: 'bg-ink text-bone',
  ember: 'bg-ember text-ink',
  plain: '',
}

export default function Panel({ as: Tag = 'section', tone = 'paper', className, children, ...rest }) {
  return (
    <Tag className={cn('rounded-panel', TONES[tone], className)} {...rest}>
      {children}
    </Tag>
  )
}
