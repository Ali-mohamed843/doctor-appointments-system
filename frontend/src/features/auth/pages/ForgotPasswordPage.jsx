import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router'
import { errorMessage } from '@/lib/api'
import { Alert, ArrowLeftIcon, Button, MailIcon, TextField } from '@/components/ui'
import { useForgotPasswordMutation } from '../authApi'
import { emailOnlySchema } from '../schemas'
import AuthHeading from '../components/AuthHeading'
import ResultPanel from '../components/ResultPanel'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [requestReset, { isLoading, isSuccess, error }] = useForgotPasswordMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  if (isSuccess) {
    return (
      <ResultPanel
        icon={MailIcon}
        title={t('auth.inbox')}
        actions={
          <Button to="/login" size="lg">
            {t('auth.backToSignIn')}
          </Button>
        }
      >
        <p>{t('auth.forgot.sent')}</p>
      </ResultPanel>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(({ email }) => requestReset(email))}
      noValidate
      className="flex flex-col gap-6"
    >
      <Link
        to="/login"
        className="-ms-1 flex min-h-11 items-center gap-2 self-start rounded-full px-1 text-[0.9375rem] font-semibold text-stone hover:text-ink"
      >
        <ArrowLeftIcon size={18} />
        {t('auth.backToSignIn')}
      </Link>
      <AuthHeading title={t('auth.forgot.title')}>{t('auth.forgot.description')}</AuthHeading>
      {error && <Alert tone="error">{errorMessage(error)}</Alert>}
      <TextField
        label={t('auth.fields.email')}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" size="xl" block loading={isLoading}>
        {t('auth.forgot.submit')}
      </Button>
    </form>
  )
}
