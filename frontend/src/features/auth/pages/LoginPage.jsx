import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router'
import { errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'
import { Alert, Button, TextField } from '@/components/ui'
import { useLoginMutation, useResendVerificationMutation } from '../authApi'
import { loginSchema } from '../schemas'
import { ROLE_HOME } from '../session'
import AuthHeading from '../components/AuthHeading'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const notify = useToast()
  const [login, { error, isLoading }] = useLoginMutation()
  const [resend, { isLoading: resending }] = useResendVerificationMutation()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = async (values) => {
    const result = await login(values)
    if (result.error) return
    const target = location.state?.from?.pathname
    navigate(target && target !== '/login' ? target : ROLE_HOME[result.data.user.role], { replace: true })
  }

  const resendLink = async () => {
    await resend(getValues('email'))
    notify(t('auth.login.resent'))
  }

  const unverified = error?.data?.code === 'EMAIL_NOT_VERIFIED'

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <AuthHeading title={t('auth.login.title')} />

      {error && (
        <Alert tone={unverified ? 'warning' : 'error'}>
          <p>{errorMessage(error)}</p>
          {unverified && (
            <button
              type="button"
              onClick={resendLink}
              disabled={resending}
              className="mt-1 font-bold underline"
            >
              {t('auth.login.resend')}
            </button>
          )}
        </Alert>
      )}

      <TextField
        label={t('auth.fields.email')}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <div className="relative">
        <TextField
          label={t('auth.fields.password')}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link to="/forgot-password" className="absolute end-0 top-0 text-sm font-medium">
          {t('auth.login.forgot')}
        </Link>
      </div>

      <Button type="submit" size="xl" block loading={isLoading}>
        {t('auth.signIn')}
      </Button>
    </form>
  )
}
