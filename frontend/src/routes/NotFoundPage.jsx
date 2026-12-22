import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <section className="mx-auto flex max-w-[77.5rem] animate-rise flex-col items-start gap-6 px-6 py-28">
      <p className="eyebrow text-ember-deep">{t('common.notFound.code')}</p>
      <h1 className="max-w-3xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
        {t('common.notFound.titleStart')}{' '}
        <span className="font-medium text-ember-deep italic">{t('common.notFound.titleAccent')}</span>.
      </h1>
      <p className="max-w-lg text-[1.0625rem] leading-relaxed text-stone">
        {t('common.notFound.description')}
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button to="/" size="lg">
          {t('common.actions.backHome')}
        </Button>
        <Button to="/doctors" variant="secondary" size="lg">
          {t('common.nav.findDoctor')}
        </Button>
      </div>
    </section>
  )
}
