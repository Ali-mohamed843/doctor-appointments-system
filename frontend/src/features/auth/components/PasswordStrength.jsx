import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { CheckIcon } from '@/components/ui'
import { PASSWORD_RULES } from '../schemas'

const TONES = ['bg-rose-600', 'bg-rose-600', 'bg-honey-deep', 'bg-honey-deep', 'bg-ink']

export default function PasswordStrength({ value = '' }) {
  const { t } = useTranslation()
  const results = PASSWORD_RULES.map((rule) => ({ label: rule.label, passed: rule.test(value) }))
  const score = results.filter((result) => result.passed).length

  return (
    <div className="flex flex-col gap-2 short:gap-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {results.map((result, index) => (
          <span
            key={result.label}
            className={cn(
              'h-1 rounded-full transition-colors duration-250',
              index < score ? TONES[score] : 'bg-sand',
            )}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-small font-semibold">
        {results.map((result) => (
          <li
            key={result.label}
            className={cn('flex items-center gap-1.5', result.passed ? 'text-ink' : 'text-faint')}
          >
            <span
              className={cn(
                'flex size-4 items-center justify-center rounded-full',
                result.passed ? 'bg-ember text-ink' : 'bg-sand text-faint',
              )}
            >
              <CheckIcon size={10} strokeWidth={3.5} />
            </span>
            {t(result.label)}
          </li>
        ))}
      </ul>
    </div>
  )
}
