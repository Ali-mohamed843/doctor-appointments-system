import { useTranslation } from 'react-i18next'
import { changeLanguage } from '@/i18n'
import { LANGUAGES } from '@/i18n/languages'
import { cn } from '@/lib/cn'
import { useToast } from '@/lib/toast'
import { GlobeIcon } from './icons'

export default function LanguageSwitch({ inverse = false, compact = false, className }) {
  const { t, i18n } = useTranslation()
  const notify = useToast()
  const next = i18n.language === 'ar' ? 'en' : 'ar'
  const { label, short, dir } = LANGUAGES[next]

  const switchLanguage = () => changeLanguage(next).catch(() => notify(t('common.errors.network'), 'error'))

  return (
    <button
      type="button"
      onClick={switchLanguage}
      aria-label={`${t('common.language.switch')}: ${label}`}
      className={cn(
        'flex min-h-10 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-semibold transition-colors',
        inverse ? 'text-bone hover:bg-bone/10' : 'text-ink hover:bg-ink/5',
        className,
      )}
    >
      <GlobeIcon size={18} />
      <span lang={next} dir={dir} className={cn(compact && 'max-sm:hidden')}>
        {label}
      </span>
      {compact && (
        <span lang={next} className="sm:hidden">
          {short}
        </span>
      )}
    </button>
  )
}
