import { useTranslation } from 'react-i18next'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { Alert, Button, CheckIcon, TextField } from '@/components/ui'
import { useResetPasswordMutation } from '../authApi'
import { resetPasswordSchema } from '../schemas'
import AuthHeading from '../components/AuthHeading'
import PasswordStrength from '../components/PasswordStrength'
import ResultPanel from '../components/ResultPanel'

export default function ResetPasswordPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [resetPassword, { isLoading, isSuccess, error }] = useResetPasswordMutation()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const password = useWatch({ control, name: 'password' })

  const onSubmit = async ({ password }) => {
    const result = await resetPassword({ token, password })
    if (result.error) applyServerErrors(result.error, setError)
  }

  if (isSuccess) {
    return (
      <ResultPanel
        icon={CheckIcon}
        title={t('auth.reset.savedTitle')}
        actions={
          <Button to="/login" size="lg">
            {t('auth.signIn')}
          </Button>
        }
      >
        <p>{t('auth.reset.saved')}</p>
      </ResultPanel>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <AuthHeading title={t('auth.reset.title')} />
      {!token && <Alert tone="error">{t('auth.reset.needsLink')}</Alert>}
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <div className="flex flex-col gap-2.5">
        <TextField
          label={t('auth.fields.newPassword')}
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength value={password} />
      </div>
      <TextField
        label={t('auth.fields.confirmPassword')}
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" size="xl" block loading={isLoading} disabled={!token}>
        {t('auth.reset.submit')}
      </Button>
    </form>
  )
}
