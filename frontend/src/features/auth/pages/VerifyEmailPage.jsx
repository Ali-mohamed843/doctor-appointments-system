import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { AlertIcon, Button, CheckIcon, PageLoader, TextField } from '@/components/ui'
import { useResendVerificationMutation, useVerifyEmailMutation } from '../authApi'
import { emailOnlySchema } from '../schemas'
import ResultPanel from '../components/ResultPanel'

function ResendForm() {
  const { t } = useTranslation()
  const [resend, { isLoading, isSuccess }] = useResendVerificationMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  if (isSuccess)
    return (
      <p className="rounded-[18px] bg-brand-50 px-4.5 py-3.5 font-semibold text-ember-ink">
        {t('auth.verify.resent')}
      </p>
    )

  return (
    <form
      onSubmit={handleSubmit(({ email }) => resend(email))}
      noValidate
      className="flex w-full flex-col gap-3 text-start"
    >
      <TextField
        label={t('auth.fields.email')}
        type="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" size="lg" loading={isLoading}>
        {t('auth.verify.resend')}
      </Button>
    </form>
  )
}

export default function VerifyEmailPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [verify, { data, error, isSuccess, isError }] = useVerifyEmailMutation()
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verify(token)
  }, [token, verify])

  if (token && !isSuccess && !isError) return <PageLoader label={t('auth.verify.confirming')} />

  if (isSuccess) {
    const pendingDoctor = data.role === 'doctor' && data.status === 'pending'
    return (
      <ResultPanel
        icon={CheckIcon}
        title={t('auth.verify.title')}
        actions={
          <Button to="/login" size="lg">
            {t('auth.signIn')}
          </Button>
        }
      >
        <p>{pendingDoctor ? t('auth.verify.pendingDoctor') : t('auth.verify.active')}</p>
      </ResultPanel>
    )
  }

  return (
    <ResultPanel icon={AlertIcon} tone="rose" title={t('auth.verify.invalid')}>
      <p>{token ? errorMessage(error) : t('auth.verify.needsLink')}</p>
      <ResendForm />
    </ResultPanel>
  )
}
