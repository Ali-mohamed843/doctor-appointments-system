import { cn } from '@/lib/cn'
import { CheckIcon } from '@/components/ui'
import { PASSWORD_RULES } from '../schemas'

const TONES = ['bg-rose-600', 'bg-rose-600', 'bg-amber-600', 'bg-amber-600', 'bg-brand-700']

export default function PasswordStrength({ value = '' }) {
  const results = PASSWORD_RULES.map((rule) => ({ label: rule.label, passed: rule.test(value) }))
  const score = results.filter((result) => result.passed).length

  return (
    <div className="flex flex-col gap-2.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {results.map((result, index) => (
          <span
            key={result.label}
            className={cn('h-1.5 rounded-full', index < score ? TONES[score] : 'bg-slate-200')}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-small font-semibold">
        {results.map((result) => (
          <li
            key={result.label}
            className={cn('flex items-center gap-1.5', result.passed ? 'text-brand-700' : 'text-slate-500')}
          >
            <CheckIcon size={14} strokeWidth={3} />
            {result.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
