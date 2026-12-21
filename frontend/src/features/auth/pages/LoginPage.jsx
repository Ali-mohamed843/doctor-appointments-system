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
    notify('A new confirmation link is on its way.')
  }

  const unverified = error?.data?.code === 'EMAIL_NOT_VERIFIED'

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5.5">
      <AuthHeading title="Welcome back">
        New to CareSlot?{' '}
        <Link to="/register" className="font-bold">
          Create an account
        </Link>
      </AuthHeading>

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
              Send a new confirmation link
            </button>
          )}
        </Alert>
      )}

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <div className="flex flex-col gap-2">
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link to="/forgot-password" className="self-end text-sm font-bold">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" size="lg" block loading={isLoading}>
        Log in
      </Button>
    </form>
  )
}
