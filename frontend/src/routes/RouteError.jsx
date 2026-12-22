import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button, Logo } from '@/components/ui'

export default function RouteError() {
  const { t } = useTranslation()
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <div className="flex min-h-screen flex-col bg-bone px-6 py-8">
      <Logo />
      <div className="mx-auto flex w-full max-w-[77.5rem] flex-1 animate-rise flex-col items-start justify-center gap-6">
        <p className="eyebrow text-ember-deep">
          {notFound ? t('common.notFound.code') : t('common.notFound.broke')}
        </p>
        <h1 className="max-w-3xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
          {notFound ? t('common.notFound.routeTitle') : t('common.notFound.errorTitle')}
          <span className="text-ember">.</span>
        </h1>
        <p className="max-w-lg text-[1.0625rem] leading-relaxed text-stone">
          {notFound ? t('common.notFound.routeDescription') : t('common.notFound.errorDescription')}
        </p>
        <Button to="/" size="lg">
          {t('common.actions.backHome')}
        </Button>
      </div>
    </div>
  )
}
